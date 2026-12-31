// Blocky Breaker's rules: the paddle, the balls, the blocks, the power-ups and the Goliath. Pure: no DOM, no timers
// and no Math.random, so the same seed and the same inputs always play the same game.
//
// x runs right from 0 to FIELD.width and y runs up from the bottom, in blocks.

import { KINDS, POWERS, PADDLES } from './blocks.js';
import { STAGES, FIELD, buildStage } from './stages.js';

export const STEP = 1 / 240;
export const BALL_RADIUS = 0.3;
export const PADDLE = Object.freeze({ y: 1, height: 0.6, keySpeed: 15, maxSpeed: 60 });
export const MAX_BALLS = 12;
export const START_LIVES = 3;
export const MAX_LIVES = 5;
export const CLEAR_SECONDS = 2.6;
const DROP_CHANCE = 0.15, CAPSULE_SPEED = 3.6, BLAST_RADIUS = 1.6, FUSE = 0.09;
/** The Goliath falls when this share of its body is broken, so no one has to hunt for the last block. */
const BOSS_SHARE = 0.65;
/** A ball that breaks nothing for this long is turned a little, so it cannot circle for ever. */
const STUCK_SECONDS = 6;
const MAX_BOUNCE = Math.PI * 0.36;

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createWorld({ seed = 1, paddle = 'diamond' } = {}) {
  let random = seeded(seed), events = [], carry = 0, nextId = 1;
  let skin = PADDLES[paddle] ? paddle : 'diamond';
  let steer = 0;

  const state = {
    phase: 'menu', stage: 0, time: 0, stageTime: 0, clearedFor: 0,
    score: 0, lives: START_LIVES, combo: 0, broken: 0,
    paddle: { x: FIELD.width / 2, target: FIELD.width / 2, width: PADDLES[skin].width, vx: 0, skin },
    balls: [], bricks: [], capsules: [], boulders: [],
    effects: { fire: 0, wide: 0, slow: 0, stun: 0 },
    boss: null,
  };
  let fuses = [], pausedFrom = 'ready';

  const emit = (type, data) => { events.push({ type, ...data }); };
  const multiplier = () => Math.min(8, 1 + Math.floor(state.combo / 5));

  function start({ stage = 0, seed: nextSeed } = {}) {
    if (Number.isFinite(nextSeed)) random = seeded(nextSeed);
    Object.assign(state, { score: 0, lives: START_LIVES, broken: 0 });
    loadStage(clamp(Math.floor(stage) || 0, 0, STAGES.length - 1));
  }

  function loadStage(index) {
    state.stage = index;
    state.stageTime = 0;
    state.clearedFor = 0;
    state.bricks = buildStage(index).map(b => ({ ...b, hp: KINDS[b.kind].hp, hitAt: -9 }));
    state.capsules = [];
    state.boulders = [];
    fuses = [];
    clearEffects();
    if (STAGES[index].boss) {
      for (const b of state.bricks) b.homeX = b.x;
      const max = Math.ceil(state.bricks.reduce((sum, b) => sum + b.hp, 0) * BOSS_SHARE);
      state.boss = { name: STAGES[index].name, hp: max, max, offset: 0, sway: 0, enraged: false, throwIn: 4, roarAt: -9 };
    } else state.boss = null;
    serve();
    emit('stage', { stage: index });
  }

  function clearEffects() { Object.assign(state.effects, { fire: 0, wide: 0, slow: 0, stun: 0 }); }

  /** Put one ball on the paddle, waiting to be launched. */
  function serve() {
    state.phase = 'ready';
    state.combo = 0;
    state.balls = [{ id: nextId++, x: state.paddle.x, y: PADDLE.y + PADDLE.height / 2 + BALL_RADIUS, vx: 0, vy: 0, hits: 0, idle: 0 }];
  }

  function launch() {
    if (state.phase !== 'ready') return false;
    state.phase = 'playing';
    const angle = (random() - 0.5) * 0.7;
    for (const ball of state.balls) { ball.vx = Math.sin(angle); ball.vy = Math.cos(angle); }
    emit('launch');
    return true;
  }

  function pause(on) {
    if (on && (state.phase === 'playing' || state.phase === 'ready')) { pausedFrom = state.phase; state.phase = 'paused'; steer = 0; return true; }
    if (!on && state.phase === 'paused') { state.phase = pausedFrom; return true; }
    return false;
  }

  /** A ball's speed: faster by stage, and as a rally goes on. Its vx, vy are only a direction. */
  function speedOf(ball) {
    const base = (8.6 + state.stage * 0.35) * PADDLES[skin].speed;
    return base * Math.min(1.4, 1 + ball.hits * 0.006) * (state.effects.slow > 0 ? 0.65 : 1);
  }

  function widthNow() {
    const { wide, stun } = state.effects;
    return PADDLES[skin].width * (wide > 0 ? 1.5 : 1) * (stun > 0 ? 0.6 : 1);
  }

  // --- breaking blocks ---------------------------------------------------------------------------------------

  /** Hurt a block. `force` breaks the ones a plain ball cannot. Returns true if it broke. */
  function damage(brick, amount, { force = false } = {}) {
    if (brick.hp <= 0) return false;
    brick.hitAt = state.time;
    if (brick.hp === Infinity) {
      if (!force) { emit('clang', { x: brick.x, y: brick.y }); return false; }
      brick.hp = amount;
    }
    const dealt = Math.min(brick.hp, amount);
    brick.hp -= dealt;
    if (state.boss) hurtBoss(dealt);
    if (brick.hp > 0) { emit('hit', { x: brick.x, y: brick.y, kind: brick.kind }); return false; }
    const kind = KINDS[brick.kind];
    state.combo++;
    state.broken++;
    const points = award(kind.points);
    emit('break', { x: brick.x, y: brick.y, size: brick.size, kind: brick.kind, points, combo: state.combo });
    if (kind.explodes) fuses.push({ x: brick.x, y: brick.y, in: FUSE });
    if (kind.drop && random() < kind.dropChance) drop(brick.x, brick.y, kind.drop);
    else if (random() < DROP_CHANCE) drop(brick.x, brick.y, pickPower());
    return true;
  }

  function award(points) {
    const won = Math.round(points * multiplier() * PADDLES[skin].score / 10) * 10;
    state.score += won;
    return won;
  }

  function pickPower() {
    const entries = Object.entries(POWERS);
    let roll = random() * entries.reduce((sum, [, p]) => sum + p.weight, 0);
    for (const [name, p] of entries) { roll -= p.weight; if (roll < 0) return name; }
    return entries[0][0];
  }

  function drop(x, y, power) {
    if (state.capsules.length >= 5) return;
    state.capsules.push({ id: nextId++, x: clamp(x, 0.5, FIELD.width - 0.5), y, power });
  }

  function explode(x, y) {
    emit('explode', { x, y });
    for (const brick of state.bricks) {
      if (brick.hp > 0 && Math.hypot(brick.x - x, brick.y - y) <= BLAST_RADIUS) damage(brick, 4, { force: true });
    }
  }

  function apply(power) {
    const { seconds } = POWERS[power];
    if (seconds) state.effects[power] = seconds;
    switch (power) {
      case 'multi':
        for (const ball of [...state.balls]) {
          for (const turn of [-0.45, 0.45]) {
            if (state.balls.length >= MAX_BALLS) break;
            const copy = { ...ball, id: nextId++, idle: 0 };
            setDirection(copy, ball.vx * Math.cos(turn) - ball.vy * Math.sin(turn), ball.vx * Math.sin(turn) + ball.vy * Math.cos(turn));
            state.balls.push(copy);
          }
        }
        break;
      case 'heart': state.lives = Math.min(MAX_LIVES, state.lives + 1); break;
      case 'bolt': {
        const targets = state.bricks.filter(b => b.hp > 0 && b.hp !== Infinity);
        for (let i = 0; i < 5 && targets.length; i++) {
          const [target] = targets.splice(Math.floor(random() * targets.length), 1);
          emit('bolt', { x: target.x, y: target.y });
          damage(target, 3);
        }
        break;
      }
      default: break;
    }
    state.score += 100;
    emit('power', { power, x: state.paddle.x, y: PADDLE.y });
  }

  // --- the ball ----------------------------------------------------------------------------------------------

  /** Point a ball along (vx, vy), never so flat that it takes for ever to come back. */
  function setDirection(ball, vx, vy) {
    const length = Math.hypot(vx, vy) || 1;
    let x = vx / length, y = vy / length;
    if (Math.abs(y) < 0.22) { y = 0.22 * (y < 0 ? -1 : 1); x = Math.sqrt(1 - y * y) * (x < 0 ? -1 : 1); }
    ball.vx = x;
    ball.vy = y;
  }

  /** Bounce off a surface with outward normal (nx, ny), if the ball is moving into it. */
  function reflect(ball, nx, ny) {
    const into = ball.vx * nx + ball.vy * ny;
    if (into < 0) setDirection(ball, ball.vx - 2 * into * nx, ball.vy - 2 * into * ny);
  }

  /** The nearest standing block a ball overlaps. The nearest, so a row of blocks is hit as one flat face. */
  function touching(ball, wanted) {
    let best = null;
    for (const brick of state.bricks) {
      if (brick.hp <= 0) continue;
      const half = brick.size / 2, dx = ball.x - brick.x, dy = ball.y - brick.y;
      if (Math.abs(dx) > half + BALL_RADIUS || Math.abs(dy) > half + BALL_RADIUS || !wanted(brick)) continue;
      const px = dx - clamp(dx, -half, half), py = dy - clamp(dy, -half, half), distance = Math.hypot(px, py);
      if (distance < BALL_RADIUS && (!best || distance < best.distance)) best = { brick, distance, px, py, dx, dy, half };
    }
    return best;
  }

  function stepBall(ball) {
    const travel = speedOf(ball) * STEP;
    ball.x += ball.vx * travel;
    ball.y += ball.vy * travel;
    ball.idle += STEP;

    if (ball.x < BALL_RADIUS) { ball.x = BALL_RADIUS; reflect(ball, 1, 0); emit('wall', { x: 0, y: ball.y }); }
    else if (ball.x > FIELD.width - BALL_RADIUS) { ball.x = FIELD.width - BALL_RADIUS; reflect(ball, -1, 0); emit('wall', { x: FIELD.width, y: ball.y }); }
    if (ball.y > FIELD.height - BALL_RADIUS) { ball.y = FIELD.height - BALL_RADIUS; reflect(ball, 0, -1); emit('wall', { x: ball.x, y: FIELD.height }); }

    const { paddle } = state, half = paddle.width / 2, top = PADDLE.y + PADDLE.height / 2;
    if (ball.vy < 0 && ball.y < top + BALL_RADIUS && ball.y > PADDLE.y - PADDLE.height / 2 && Math.abs(ball.x - paddle.x) < half + BALL_RADIUS) {
      const angle = clamp((ball.x - paddle.x) / half, -1, 1) * MAX_BOUNCE;
      ball.y = top + BALL_RADIUS;
      setDirection(ball, Math.sin(angle), Math.cos(angle));
      ball.hits++;
      state.combo = 0;
      emit('paddle', { x: ball.x, y: top });
    }

    for (const boulder of state.boulders) {
      if (!boulder.gone && Math.hypot(ball.x - boulder.x, ball.y - boulder.y) < BALL_RADIUS + boulder.size / 2) {
        boulder.gone = true;
        const d = Math.hypot(ball.x - boulder.x, ball.y - boulder.y) || 1;
        reflect(ball, (ball.x - boulder.x) / d, (ball.y - boulder.y) / d);
        emit('break', { x: boulder.x, y: boulder.y, size: boulder.size, kind: 'cobble', points: award(150), combo: state.combo });
      }
    }

    const fire = state.effects.fire > 0;
    // What the ball goes through: glass, and with a fireball everything.
    for (let i = 0; i < 4; i++) {
      const hit = touching(ball, b => fire || KINDS[b.kind].pass);
      if (!hit) break;
      damage(hit.brick, fire ? 4 : 1, { force: fire });
      ball.idle = 0;
    }
    const hit = touching(ball, b => !KINDS[b.kind].pass);
    if (!hit) return;
    let nx, ny;
    if (hit.distance > 1e-6) { nx = hit.px / hit.distance; ny = hit.py / hit.distance; ball.x += nx * (BALL_RADIUS - hit.distance); ball.y += ny * (BALL_RADIUS - hit.distance); }
    else {
      // The middle is inside (a moving Goliath block came over it): out by the nearest side.
      const outX = hit.half - Math.abs(hit.dx), outY = hit.half - Math.abs(hit.dy);
      if (outX < outY) { nx = hit.dx < 0 ? -1 : 1; ny = 0; ball.x += nx * (outX + BALL_RADIUS); }
      else { nx = 0; ny = hit.dy < 0 ? -1 : 1; ball.y += ny * (outY + BALL_RADIUS); }
    }
    reflect(ball, nx, ny);
    if (hit.brick.hp !== Infinity) ball.idle = 0;
    damage(hit.brick, 1);
  }

  /** Turn a ball that has broken nothing for a while; a rally on the paddle counts, so it is a small turn. */
  function unstick(ball) {
    if (ball.idle < STUCK_SECONDS) return;
    ball.idle = STUCK_SECONDS / 2;
    const turn = (random() < 0.5 ? -1 : 1) * (0.2 + random() * 0.3);
    setDirection(ball, ball.vx * Math.cos(turn) - ball.vy * Math.sin(turn), ball.vx * Math.sin(turn) + ball.vy * Math.cos(turn));
  }

  // --- the Goliath -------------------------------------------------------------------------------------------

  function hurtBoss(amount) {
    const { boss } = state;
    if (boss.hp <= 0) return;
    boss.hp = Math.max(0, boss.hp - amount);
    if (!boss.enraged && boss.hp <= boss.max / 2) { boss.enraged = true; boss.roarAt = state.time; emit('roar'); }
  }

  function stepBoss() {
    const { boss } = state;
    boss.sway += STEP * (boss.enraged ? 1.15 : 0.65);
    boss.offset = Math.sin(boss.sway) * 1.15;
    for (const brick of state.bricks) brick.x = brick.homeX + boss.offset;
    // It throws only while a ball is in play, not at a player still getting ready.
    if (state.phase !== 'playing') return;
    boss.throwIn -= STEP;
    if (boss.throwIn > 0) return;
    boss.throwIn = boss.enraged ? 2.2 : 3.6;
    const side = random() < 0.5 ? -1 : 1, x = FIELD.width / 2 + boss.offset + side * 3.9, y = 8.6;
    const fall = boss.enraged ? 6.2 : 5, vx = clamp((state.paddle.x - x) / ((y - PADDLE.y) / fall), -3.5, 3.5);
    state.boulders.push({ id: nextId++, x, y, vx, vy: -fall, size: 0.8, gone: false });
    emit('throw', { x, y });
  }

  // --- time --------------------------------------------------------------------------------------------------

  function movePaddle() {
    const { paddle } = state;
    paddle.width += clamp(widthNow() - paddle.width, -STEP * 8, STEP * 8);
    const half = paddle.width / 2;
    if (steer) paddle.target = paddle.x + steer * PADDLE.keySpeed * STEP;
    paddle.target = clamp(paddle.target, half, FIELD.width - half);
    const limit = PADDLE.maxSpeed * STEP, before = paddle.x;
    paddle.x = clamp(paddle.x + clamp(paddle.target - paddle.x, -limit, limit), half, FIELD.width - half);
    paddle.vx = (paddle.x - before) / STEP;
  }

  const overPaddle = (thing, reach) => Math.abs(thing.x - state.paddle.x) < state.paddle.width / 2 + reach
    && Math.abs(thing.y - PADDLE.y) < PADDLE.height / 2 + reach;

  function step() {
    state.time += STEP;
    state.stageTime += STEP;
    if (state.phase === 'cleared') {
      state.clearedFor += STEP;
      if (state.clearedFor >= CLEAR_SECONDS) loadStage(state.stage + 1);
      return;
    }
    movePaddle();
    if (state.boss) stepBoss();
    stepBoulders();
    if (state.phase === 'ready') { state.balls[0].x = state.paddle.x; return; }

    for (const name of Object.keys(state.effects)) state.effects[name] = Math.max(0, state.effects[name] - STEP);
    for (const ball of state.balls) { stepBall(ball); unstick(ball); }

    const due = [];
    fuses = fuses.filter(f => { f.in -= STEP; if (f.in <= 0) due.push(f); return f.in > 0; });
    for (const f of due) explode(f.x, f.y);

    for (const capsule of [...state.capsules]) {
      capsule.y -= CAPSULE_SPEED * STEP;
      const caught = overPaddle(capsule, 0.35);
      if (caught || capsule.y < -1) state.capsules.splice(state.capsules.indexOf(capsule), 1);
      if (caught) apply(capsule.power);
    }
    if (state.bricks.some(b => b.hp <= 0)) state.bricks = state.bricks.filter(b => b.hp > 0);

    if (state.boss ? state.boss.hp <= 0 : !state.bricks.some(b => b.hp !== Infinity)) { finishStage(); return; }
    state.balls = state.balls.filter(b => b.y > -1);
    if (!state.balls.length) loseLife();
  }

  function stepBoulders() {
    for (const b of state.boulders) {
      if (b.gone) continue;
      b.x = clamp(b.x + b.vx * STEP, b.size / 2, FIELD.width - b.size / 2);
      b.y += b.vy * STEP;
      if (overPaddle(b, b.size / 2)) {
        b.gone = true;
        state.effects.stun = 4;
        emit('stun', { x: b.x, y: b.y });
      } else if (b.y < -1) b.gone = true;
    }
    if (state.boulders.some(b => b.gone)) state.boulders = state.boulders.filter(b => !b.gone);
  }

  function finishStage() {
    const last = state.stage === STAGES.length - 1, bonus = 1000 * (state.stage + 1) + 500 * state.lives;
    state.score += bonus;
    // The Goliath comes apart; the blocks left of an ordinary stage are obsidian, which just goes.
    for (const b of state.bricks) emit('shatter', { x: b.x, y: b.y, size: b.size, kind: b.kind });
    Object.assign(state, { bricks: [], balls: [], capsules: [], boulders: [], clearedFor: 0 });
    fuses = [];
    clearEffects();
    state.phase = last ? 'won' : 'cleared';
    emit(state.phase, { stage: state.stage, bonus });
  }

  function loseLife() {
    state.lives--;
    state.capsules = [];
    state.boulders = [];
    clearEffects();
    emit('lost', { lives: state.lives });
    if (state.lives > 0) { serve(); return; }
    state.phase = 'over';
    emit('over');
  }

  function advance(dt) {
    if (!Number.isFinite(dt) || dt <= 0) return;
    carry = Math.min(carry + dt, 0.25);
    while (carry >= STEP) {
      carry -= STEP;
      if (!['ready', 'playing', 'cleared'].includes(state.phase)) { carry = 0; return; }
      step();
    }
  }

  return {
    state, start, loadStage, launch, pause, advance, apply, multiplier, speedOf,
    aim(x) { if (Number.isFinite(x)) { state.paddle.target = x; return true; } return false; },
    steer(direction) { steer = clamp(Number(direction) || 0, -1, 1); return true; },
    setPaddle(name) { if (!PADDLES[name]) return false; skin = name; state.paddle.skin = name; state.paddle.width = widthNow(); return true; },
    toMenu() { state.phase = 'menu'; steer = 0; },
    drainEvents() { const out = events; events = []; return out; },
  };
}
