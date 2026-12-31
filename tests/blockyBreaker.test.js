import test from 'node:test';
import assert from 'node:assert/strict';
import { createWorld, BALL_RADIUS, PADDLE, START_LIVES, MAX_LIVES, MAX_BALLS, CLEAR_SECONDS } from '../src/mods/blocky-breaker/logic/world.js';
import { STAGES, FIELD, buildStage } from '../src/mods/blocky-breaker/logic/stages.js';
import { KINDS, POWERS, PADDLES } from '../src/mods/blocky-breaker/logic/blocks.js';
import { landingX } from '../src/mods/blocky-breaker/logic/autopilot.js';
import { createGame } from '../src/mods/blocky-breaker/server/game.js';

/** A running world holding only the given blocks, with its one ball placed by hand. */
function setUp(bricks, ball, options) {
  const world = createWorld({ seed: 5, ...options });
  world.start();
  world.launch();
  world.state.bricks = bricks.map((b, id) => ({ id, size: 1, hp: KINDS[b.kind].hp, hitAt: -9, ...b }));
  Object.assign(world.state.balls[0], ball);
  world.drainEvents();
  return world;
}
const FAR = { kind: 'diamond', x: 0.5, y: 17 }; // keeps the stage from being cleared
const types = world => world.drainEvents().map(e => e.type);

test('every stage is drawn inside the field, clear of the paddle, with something to break', () => {
  assert.equal(STAGES.length, 9);
  assert.deepEqual(STAGES.flatMap((s, i) => (s.boss ? [i] : [])), [8], 'the Goliath is last');
  STAGES.forEach((stage, i) => {
    const bricks = buildStage(i);
    assert.ok(bricks.some(b => KINDS[b.kind].hp !== Infinity), stage.name);
    for (const b of bricks) {
      assert.ok(b.x - b.size / 2 >= 0 && b.x + b.size / 2 <= FIELD.width, `${stage.name}: ${b.x}`);
      assert.ok(b.y + b.size / 2 <= FIELD.height - 2 * BALL_RADIUS && b.y > 6, `${stage.name}: ${b.y}`);
    }
  });
});

test('the ball waits on the paddle, follows it, and goes up when launched', () => {
  const world = createWorld();
  world.start();
  world.aim(3);
  world.advance(0.25);
  assert.equal(world.state.phase, 'ready');
  assert.equal(world.state.balls[0].x, 3);
  assert.equal(world.launch(), true);
  assert.equal(world.launch(), false, 'only once');
  assert.ok(world.state.balls[0].vy > 0);
});

test('a ball turns back from a solid block, breaks it, and scores', () => {
  const world = setUp([{ kind: 'dirt', x: 6, y: 10 }, FAR], { x: 6, y: 8.5, vx: 0, vy: 1 });
  world.advance(0.2);
  assert.ok(world.state.balls[0].vy < 0);
  assert.ok(!world.state.bricks.some(b => b.kind === 'dirt'));
  assert.equal(world.state.score, KINDS.dirt.points);
});

test('a ball crossing the seam between two blocks bounces off them as one flat face', () => {
  const world = setUp([{ kind: 'diamond', x: 5.5, y: 10 }, { kind: 'diamond', x: 6.5, y: 10 }, FAR], { x: 5.6, y: 8.8, vx: 0.6, vy: 0.8 });
  world.advance(0.2);
  const ball = world.state.balls[0];
  assert.ok(Math.abs(ball.vx - 0.6) < 1e-6 && Math.abs(ball.vy + 0.8) < 1e-6, `${ball.vx}, ${ball.vy}`);
});

test('glass shatters without turning the ball', () => {
  const world = setUp([{ kind: 'glass_blue', x: 6, y: 9 }, FAR], { x: 6, y: 7.8, vx: 0, vy: 1 });
  world.advance(0.2);
  assert.equal(world.state.balls[0].vy, 1);
  assert.equal(world.state.bricks.length, 1);
});

test('obsidian turns a plain ball for ever, and gives way to a fireball and to TNT', () => {
  const plain = setUp([{ kind: 'obsidian', x: 6, y: 10 }, FAR], { x: 6, y: 8.5, vx: 0, vy: 1 });
  plain.advance(0.2);
  assert.ok(plain.state.balls[0].vy < 0);
  assert.equal(plain.state.bricks.length, 2);

  const fire = setUp([{ kind: 'obsidian', x: 6, y: 10 }, FAR], { x: 6, y: 8.5, vx: 0, vy: 1 });
  fire.apply('fire');
  fire.advance(0.2);
  assert.equal(fire.state.balls[0].vy, 1, 'a fireball goes through');
  assert.equal(fire.state.bricks.length, 1);

  const tnt = setUp([{ kind: 'tnt', x: 6, y: 10 }, { kind: 'obsidian', x: 7, y: 10 }, FAR], { x: 6, y: 8.5, vx: 0, vy: 1 });
  tnt.advance(0.25); tnt.advance(0.1);
  assert.deepEqual(tnt.state.bricks.map(b => b.kind), ['diamond']);
});

test('TNT sets off TNT', () => {
  const row = [2, 3, 4, 5, 6].map(x => ({ kind: 'tnt', x, y: 10 }));
  const world = setUp([...row, FAR], { x: 2, y: 8.8, vx: 0, vy: 1 });
  for (let i = 0; i < 6; i++) world.advance(0.2);
  assert.equal(types(world).filter(t => t === 'explode').length, 5);
  assert.equal(world.state.bricks.length, 1);
});

test('where the ball lands on the paddle chooses the way it leaves', () => {
  for (const [offset, sign] of [[-1, -1], [0, 0], [1, 1]]) {
    const world = setUp([FAR], { x: 6 + offset, y: 2, vx: 0, vy: -1 });
    world.advance(0.15);
    const ball = world.state.balls[0];
    assert.ok(ball.vy > 0);
    assert.equal(Math.sign(Math.round(ball.vx * 1000)), sign);
  }
});

test('missing the last ball costs a life; losing them all ends the run', () => {
  const world = createWorld();
  world.start();
  for (let lives = START_LIVES; lives > 0; lives--) {
    assert.equal(world.state.lives, lives);
    world.launch();
    Object.assign(world.state.balls[0], { x: 1, y: 0.2, vx: 0, vy: -1 });
    world.advance(0.25);
  }
  assert.equal(world.state.phase, 'over');
  assert.equal(world.state.lives, 0);
});

test('power-ups do what they say', () => {
  const world = setUp([{ kind: 'dirt', x: 3, y: 12 }, FAR], { x: 6, y: 5, vx: 0, vy: 1 });
  world.apply('multi');
  assert.equal(world.state.balls.length, 3);
  world.apply('multi'); world.apply('multi');
  assert.equal(world.state.balls.length, MAX_BALLS, 'capped');
  const before = world.speedOf(world.state.balls[0]);
  world.apply('slow');
  assert.ok(world.speedOf(world.state.balls[0]) < before);
  for (let i = 0; i < 9; i++) world.apply('heart');
  assert.equal(world.state.lives, MAX_LIVES);
  world.apply('bolt');
  assert.equal(types(world).filter(t => t === 'bolt').length, 2, 'lightning strikes the blocks there are');

  const wide = setUp([FAR], { x: 6, y: 5, vx: 0, vy: 1 });
  wide.apply('wide');
  wide.advance(0.25);
  assert.ok(Math.abs(wide.state.paddle.width - PADDLES.diamond.width * 1.5) < 1e-9);
  assert.equal(Math.round(wide.state.effects.wide), POWERS.wide.seconds);
});

test('a capsule is caught by the paddle', () => {
  const world = setUp([FAR], { x: 6, y: 5, vx: 0, vy: 1 });
  world.state.capsules.push({ id: 99, x: 6, y: 2, power: 'heart' });
  world.advance(0.25);
  assert.equal(world.state.capsules.length, 0);
  assert.equal(world.state.lives, START_LIVES + 1);
});

test('clearing a stage leads to the next one', () => {
  const world = setUp([{ kind: 'dirt', x: 6, y: 10 }, { kind: 'obsidian', x: 1, y: 10 }], { x: 6, y: 8.5, vx: 0, vy: 1 });
  world.advance(0.2);
  assert.equal(world.state.phase, 'cleared', 'obsidian need not be broken');
  for (let t = 0; t < CLEAR_SECONDS + 0.2; t += 0.1) world.advance(0.1);
  assert.equal(world.state.stage, 1);
  assert.equal(world.state.phase, 'ready');
});

test('the Goliath sways, loses health with its blocks, grows angry at half, and a boulder shortens the paddle', () => {
  const world = createWorld();
  world.start({ stage: 8 });
  world.launch();
  const { boss } = world.state;
  world.state.balls[0].y = 4;
  world.state.balls[0].vy = 0.9;
  world.advance(0.1);
  assert.notEqual(boss.offset, 0);
  assert.equal(world.state.bricks[0].x, world.state.bricks[0].homeX + boss.offset);
  while (!boss.enraged) world.apply('bolt');
  assert.ok(boss.hp <= boss.max / 2 && types(world).includes('roar'));
  world.state.boulders.push({ id: 500, x: world.state.paddle.x, y: PADDLE.y + 0.9, vx: 0, vy: -5, size: 0.8, gone: false });
  world.advance(0.1);
  assert.ok(world.state.effects.stun > 3);
  while (boss.hp > 0) world.apply('bolt');
  world.advance(0.05);
  assert.equal(world.state.phase, 'won');
});

test('pausing holds everything and resuming carries on, also before the launch', () => {
  const game = createGame();
  game.input(0, { type: 'button', id: 'start' });
  assert.equal(game.input(0, { type: 'button', id: 'pause' }), true);
  game.input(0, { type: 'button', id: 'resume' });
  assert.equal(game.phase, 'ready');
  game.input(0, { type: 'button', id: 'launch' });
  game.update(0.1);
  game.input(0, { type: 'button', id: 'pause' });
  const held = JSON.stringify(game.snapshot());
  game.update(0.2);
  assert.equal(JSON.stringify(game.snapshot()), held);
});

test('bad input is refused', () => {
  const game = createGame();
  for (const intent of [null, 7, {}, { type: 'aim', x: 'left' }, { type: 'aim', x: NaN }, { type: 'paddle', name: 'toString' }, { type: 'button', id: 'win' }]) {
    assert.equal(game.input(0, intent), false, JSON.stringify(intent));
  }
  assert.equal(game.input(1, { type: 'aim', x: 3 }), false, 'there is one player');
});

test('the same seed and inputs play the same game', () => {
  const run = () => {
    const game = createGame({ seed: 12, autopilot: true });
    game.input(0, { type: 'button', id: 'start' });
    for (let i = 0; i < 1200; i++) game.update(1 / 60);
    return JSON.stringify(game.snapshot());
  };
  assert.equal(run(), run());
});

test('a landing place is folded back at the walls', () => {
  assert.ok(Math.abs(landingX({ x: 6, y: 5, vx: 0, vy: -1 }) - 6) < 1e-9);
  assert.equal(landingX({ x: 6, y: 5, vx: 0, vy: 1 }), null);
  const x = landingX({ x: 11, y: 5, vx: 0.8, vy: -0.6 });
  assert.ok(x > BALL_RADIUS && x < FIELD.width - BALL_RADIUS);
});

for (let stage = 0; stage < STAGES.length; stage++) {
  test(`the autopilot can finish stage ${stage + 1}, ${STAGES[stage].name}`, () => {
    const game = createGame({ seed: 3, autopilot: true });
    game.input(0, { type: 'button', id: 'start', stage });
    let seconds = 0;
    for (; seconds < 600 && !['cleared', 'won'].includes(game.phase); seconds += 0.05) {
      game.state.lives = 3;
      game.update(0.05);
      for (const b of game.state.balls) assert.ok(Number.isFinite(b.x) && b.x >= 0 && b.x <= FIELD.width && b.y <= FIELD.height, 'a ball left the field');
    }
    assert.ok(['cleared', 'won'].includes(game.phase), `${game.state.bricks.length} blocks left`);
    console.log(`# stage ${stage + 1}: ${Math.round(seconds)} s`);
  });
}
