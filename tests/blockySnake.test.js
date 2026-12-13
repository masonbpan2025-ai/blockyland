import test from 'node:test';
import assert from 'node:assert/strict';
import { createSnakeLogic, BOARD_SIZES, SPEEDS, MAX_QUEUED_TURNS } from '../src/mods/blocky-snake/logic/snakeLogic.js';
import { chooseDirection, bfsPath } from '../src/mods/blocky-snake/logic/snakeAI.js';
import { createGame } from '../src/mods/blocky-snake/server/game.js';
import { VIEWS, nextView, steerFor, headingOf, viewPose } from '../src/mods/blocky-snake/client/cameraRig.js';

const STD = BOARD_SIZES.standard;
const cells = s => new Set(s.snake.map(c => `${c.x},${c.y}`));

test('a run starts with three cells near the centre-left, facing right, and one apple off the snake', () => {
  const g = createSnakeLogic({ ...STD, seed: 3 });
  const s = g.snapshot();
  assert.equal(s.width, 17); assert.equal(s.height, 15);
  assert.equal(s.snake.length, 3);
  assert.equal(s.dir, 'right');
  assert.equal(s.phase, 'ready');
  assert.ok(s.snake[0].x < s.width / 2, 'the head is in the left half');
  assert.equal(s.snake[0].y, Math.floor(s.height / 2));
  assert.deepEqual(s.snake.map(c => c.x), [s.snake[0].x, s.snake[0].x - 1, s.snake[0].x - 2], 'the body trails to the left');
  assert.ok(s.apple && !cells(s).has(`${s.apple.x},${s.apple.y}`));
});

test('the snake waits until steered, then moves one cell a tick', () => {
  const g = createSnakeLogic({ ...STD, speed: SPEEDS.normal });
  const head = g.snapshot().snake[0];
  g.advance(1);
  assert.deepEqual(g.snapshot().snake[0], head, 'nothing moves in the ready phase');
  assert.equal(g.turn('left'), false, 'reversing into the neck does not start it');
  assert.equal(g.turn('up'), true);
  g.advance(SPEEDS.normal);
  assert.deepEqual(g.snapshot().snake[0], { x: head.x, y: head.y - 1 });
});

test('a 180-degree reversal is refused and two quick turns both happen, in order, without dying', () => {
  for (const [first, second] of [['up', 'left'], ['down', 'left'], ['up', 'right']]) {
    const g = createSnakeLogic({ ...STD, seed: 1 });
    g.go();
    assert.equal(g.turn('left'), false, 'left is straight back into the neck');
    assert.equal(g.turn(first), true);
    assert.equal(g.turn(second), true, `${first} then ${second} within one tick is buffered`);
    const head = g.snapshot().snake[0];
    g.step();
    assert.equal(g.snapshot().dir, first);
    g.step();
    assert.equal(g.snapshot().dir, second);
    assert.equal(g.phase, 'playing', `${first} then ${second} does not kill the snake`);
    const now = g.snapshot().snake[0];
    assert.equal(Math.abs(now.x - head.x) + Math.abs(now.y - head.y), 2);
  }
});

test('the buffer holds at most two turns and refuses a reversal of the last queued one', () => {
  const g = createSnakeLogic({ ...STD });
  g.go();
  assert.equal(g.turn('up'), true);
  assert.equal(g.turn('down'), false, 'down reverses the queued up');
  assert.equal(g.turn('right'), true);
  assert.equal(g.turn('up'), false, 'a third turn waits for nothing: the queue is full');
  assert.equal(g.snapshot().queue.length, MAX_QUEUED_TURNS);
});

test('eating scores one, grows by one and immediately places exactly one new apple on a free cell', () => {
  const g = createSnakeLogic({ ...STD, seed: 9 });
  g.go();
  const before = g.snapshot();
  let ate = null;
  for (let i = 0; i < 40 && !ate; i++) ate = g.step().ate;
  const s = g.snapshot();
  assert.ok(ate, 'the first apple sits ahead of the snake on its row');
  assert.equal(s.score, 1);
  assert.equal(s.snake.length, before.snake.length + 1);
  assert.ok(s.apple, 'a new apple is placed at once');
  assert.ok(!cells(s).has(`${s.apple.x},${s.apple.y}`), 'never on the snake');
  assert.ok(s.apple.x >= 0 && s.apple.y >= 0 && s.apple.x < s.width && s.apple.y < s.height, 'never outside the walls');
});

test('apples never land on the snake or outside the board, over many spawns', () => {
  const g = createGame({ seed: 77, size: 'small' });
  g.input(0, { type: 'button', id: 'agent', on: true });
  for (let frame = 0; frame < 20000 && g.phase === 'playing'; frame++) {
    g.update(1 / 30);
    const s = g.snapshot();
    if (!s.apple) break;
    assert.ok(!cells(s).has(`${s.apple.x},${s.apple.y}`));
    assert.ok(s.apple.x >= 0 && s.apple.y >= 0 && s.apple.x < s.width && s.apple.y < s.height);
  }
});

test('hitting the wall ends the run; so does running into the body', () => {
  const wall = createSnakeLogic({ ...STD });
  wall.go();
  let died = null;
  for (let i = 0; i < 40 && !died; i++) died = wall.step().died;
  assert.equal(died, 'wall');
  assert.equal(wall.phase, 'over');
  assert.equal(wall.snapshot().death.cause, 'wall');

  // A snake of five curled into a U, heading left: turning down drives the head into its own body.
  const self = createSnakeLogic({ ...STD, seed: 2 });
  self.restore({ snake: [{ x: 1, y: 1 }, { x: 2, y: 1 }, { x: 2, y: 2 }, { x: 1, y: 2 }, { x: 0, y: 2 }], dir: 'left', phase: 'playing' });
  assert.equal(self.turn('down'), true);
  assert.equal(self.step().died, 'self');
  assert.equal(self.phase, 'over');
  assert.equal(self.snapshot().death.cause, 'self');
});

test('moving into the cell the tail is leaving is allowed', () => {
  const g = createSnakeLogic({ width: 6, height: 6, seed: 1 });
  g.go();
  // Steer a length-3 snake around a 2x2 loop: it chases its own tail forever.
  const loop = ['down', 'left', 'up', 'right'];
  for (let i = 0; i < 12; i++) { g.turn(loop[i % 4]); g.step(); }
  assert.notEqual(g.phase, 'over');
});

test('eating the apple on the last free cell is a win, and the board then has no apple', () => {
  const g = createSnakeLogic({ width: 5, height: 5, seed: 1 });
  // A path through all 25 cells, row by row. The snake lies on all of it but the first cell: its head at (1,0),
  // travelling left, next to the one free cell (0,0), where the apple must be.
  const path = [];
  for (let y = 0; y < 5; y++) for (let i = 0; i < 5; i++) path.push({ x: y % 2 === 0 ? i : 4 - i, y });
  const free = path[0], body = path.slice(1);
  const restored = g.restore({ snake: body, dir: 'left', phase: 'playing', score: 21 });
  assert.deepEqual(restored.apple, free, 'the only free cell gets the apple');
  const events = g.step();
  assert.ok(events.won);
  assert.equal(g.phase, 'won');
  assert.equal(g.snapshot().snake.length, 25);
  assert.equal(g.snapshot().apple, null);
});

test('a restored position is validated', () => {
  const g = createSnakeLogic({ width: 6, height: 6 });
  assert.throws(() => g.restore({ snake: [{ x: 0, y: 0 }, { x: 2, y: 0 }] }), /connected/);
  assert.throws(() => g.restore({ snake: [{ x: 0, y: 0 }, { x: -1, y: 0 }] }), /inside/);
  assert.throws(() => g.restore({ snake: [{ x: 0, y: 0 }, { x: 1, y: 0 }], apple: { x: 1, y: 0 } }), /free cell/);
});

test('the AI Agent keeps eating on a small board instead of looping for ever', () => {
  const g = createGame({ seed: 4, size: 'small' });
  g.input(0, { type: 'button', id: 'agent', on: true });
  for (let i = 0; i < 30 * 60 * 20 && g.phase === 'playing'; i++) g.update(1 / 30);
  const s = g.snapshot();
  const cellsOnBoard = s.width * s.height;
  assert.ok(s.phase === 'won' || s.phase === 'over' || s.score > cellsOnBoard * 0.6, `phase ${s.phase}, score ${s.score}`);
  assert.ok(s.score >= cellsOnBoard * 0.4, `the agent fills much of the board: score ${s.score} of ${cellsOnBoard - 3}`);
});

test('restart resets length, position, score and the apple', () => {
  const g = createGame({ seed: 5 });
  g.input(0, { type: 'button', id: 'agent', on: true });
  for (let i = 0; i < 600; i++) g.update(1 / 30);
  assert.ok(g.snapshot().score > 0);
  g.input(0, { type: 'button', id: 'agent', on: false });
  g.input(0, { type: 'button', id: 'start' });
  const s = g.snapshot();
  assert.equal(s.score, 0);
  assert.equal(s.snake.length, 3);
  assert.equal(s.phase, 'ready');
  assert.equal(s.dir, 'right');
  assert.ok(s.apple);
});

test('the AI Agent eats many apples on the standard board without dying early', () => {
  const g = createGame({ seed: 11 });
  g.input(0, { type: 'button', id: 'agent', on: true });
  for (let i = 0; i < 30 * 60 * 3 && g.phase === 'playing'; i++) g.update(1 / 30);
  assert.ok(g.snapshot().score >= 40, `score ${g.snapshot().score}`);
});

test('a steering key takes control back from the AI Agent', () => {
  const g = createGame({ seed: 1 });
  g.input(0, { type: 'button', id: 'agent', on: true });
  assert.equal(g.snapshot().agent, true);
  g.input(0, { type: 'turn', dir: 'up' });
  assert.equal(g.snapshot().agent, false);
  assert.ok(g.drainEvents().some(e => e.type === 'agent' && e.on === false));
});

test('settings change the speed and the board size', () => {
  const g = createGame({});
  g.input(0, { type: 'settings', size: 'large', speed: 'fast' });
  const s = g.snapshot();
  assert.equal(s.width, BOARD_SIZES.large.width);
  assert.equal(s.speed, SPEEDS.fast);
  assert.equal(s.size, 'large');
  assert.equal(s.speedName, 'fast');
});

test('BFS finds a path around the body', () => {
  const grid = { width: 5, height: 5, cells: new Uint8Array(25) };
  for (let y = 0; y < 4; y++) grid.cells[y * 5 + 2] = 1;
  const path = bfsPath(grid, { x: 0, y: 0 }, { x: 4, y: 0 });
  assert.ok(path);
  assert.deepEqual(path.at(-1), { x: 4, y: 0 });
  assert.ok(path.every(c => !(c.x === 2 && c.y < 4)));
});

// --- the camera views (client/cameraRig.js) ------------------------------------------------------------------

test('the views cycle top, third person, first person and back', () => {
  assert.deepEqual([...VIEWS], ['top', 'third', 'first']);
  assert.equal(nextView('top'), 'third');
  assert.equal(nextView('third'), 'first');
  assert.equal(nextView('first'), 'top');
  assert.equal(nextView('nonsense'), 'top');
});

test('top view: a key names a direction; behind or inside the head, left and right turn from the heading', () => {
  for (const key of ['up', 'down', 'left', 'right']) assert.equal(steerFor('top', key, 'up'), key);
  const turns = { right: ['up', 'down'], up: ['left', 'right'], left: ['down', 'up'], down: ['right', 'left'] };
  for (const view of ['third', 'first']) {
    for (const [heading, [left, right]] of Object.entries(turns)) {
      assert.equal(steerFor(view, 'left', heading), left, `${view}: left from ${heading}`);
      assert.equal(steerFor(view, 'right', heading), right, `${view}: right from ${heading}`);
      assert.equal(steerFor(view, 'up', heading), heading, 'forward keeps the heading');
      assert.equal(steerFor(view, 'down', heading), null, 'back does nothing: no reversal');
    }
  }
});

test('first person: forward starts a waiting snake, and two quick lefts make a safe U-turn', () => {
  const g = createSnakeLogic({ ...STD, seed: 1 });
  const press = key => { const dir = steerFor('first', key, headingOf(g.snapshot())); return dir ? g.turn(dir) : false; };
  assert.equal(press('down'), false, 'back does nothing');
  assert.equal(g.phase, 'ready');
  assert.equal(press('up'), true, 'forward starts it');
  assert.equal(g.phase, 'playing');
  const head = g.snapshot().snake[0];
  // Two lefts within one tick: the second turns from the QUEUED heading (up), so it is left, not a reversal.
  assert.equal(press('left'), true);
  assert.equal(press('left'), true);
  assert.deepEqual(g.snapshot().queue, ['up', 'left']);
  g.step(); g.step();
  assert.equal(g.phase, 'playing', 'the U-turn does not run into the neck');
  assert.equal(g.snapshot().dir, 'left');
  assert.deepEqual(g.snapshot().snake[0], { x: head.x - 1, y: head.y - 1 });
});

test('the chase camera is behind and above the head, over the wall; the first-person eye is at the head, looking ahead', () => {
  const head = { x: 8.5, y: 21, z: 7.5 };
  for (const [dir, yaw] of Object.entries({ right: 0, up: Math.PI / 2, left: Math.PI, down: -Math.PI / 2 })) {
    const forward = { right: [1, 0], up: [0, -1], left: [-1, 0], down: [0, 1] }[dir];
    const along = p => (p[0] - head.x) * forward[0] + (p[2] - head.z) * forward[1];
    const third = viewPose('third', head, yaw);
    assert.ok(along(third.eye) < -3, `${dir}: the chase camera is behind the head`);
    assert.ok(third.eye[1] > head.y + 2, `${dir}: and above the 2-block wall`);
    assert.ok(along(third.target) > 0, `${dir}: looking ahead of the head`);
    const first = viewPose('first', head, yaw);
    assert.ok(Math.hypot(first.eye[0] - head.x, first.eye[2] - head.z) < 0.5, `${dir}: the eye is at the head`);
    assert.ok(first.eye[1] > head.y + 0.4 && first.eye[1] < head.y + 1, `${dir}: at the eyes' height`);
    assert.ok(along(first.target) > 4, `${dir}: looking where it goes`);
    assert.ok(first.fov > third.fov, 'the first-person lens is wider');
  }
});
