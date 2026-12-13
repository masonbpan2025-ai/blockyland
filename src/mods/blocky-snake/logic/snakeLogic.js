// Blocky Snake: the rules, as plain data. No DOM, no Three.js, no clock of its own: the caller hands in `dt`
// (the engine's frame time), so the same code runs in the page, in a worker authority and in the tests.
//
// The board is a grid of `width` x `height` cells; x grows to the right (east), y grows downwards (south), so the
// top-down camera shows row 0 at the top. Every cell outside the grid is the stone wall.

export const DIRECTIONS = Object.freeze({
  up: Object.freeze({ x: 0, y: -1 }),
  down: Object.freeze({ x: 0, y: 1 }),
  left: Object.freeze({ x: -1, y: 0 }),
  right: Object.freeze({ x: 1, y: 0 }),
});
export const OPPOSITE = Object.freeze({ up: 'down', down: 'up', left: 'right', right: 'left' });

/** Board sizes offered in Settings. Standard is the Google Snake board. */
export const BOARD_SIZES = Object.freeze({
  small: Object.freeze({ width: 11, height: 9 }),
  standard: Object.freeze({ width: 17, height: 15 }),
  large: Object.freeze({ width: 23, height: 19 }),
});
/** Seconds per grid step. Normal is close to Google Snake's default pace (about seven cells a second). */
export const SPEEDS = Object.freeze({ slow: 0.2, normal: 0.135, fast: 0.085 });

/** The most turns that may wait for later ticks: two quick presses (say Up then Left) both happen, in order. */
export const MAX_QUEUED_TURNS = 2;
export const START_LENGTH = 3;

/** A small, fast, seedable generator (mulberry32), so a seed replays the same apples. */
export function createRandom(seed = 1) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const key = (x, y) => `${x},${y}`;

/**
 * One snake game. `start()` begins (or restarts) a run; `turn(dir)` queues a steering key; `advance(dt)` runs the
 * clock and returns what happened; `snapshot()` is everything a renderer or a UI needs.
 *
 * Phases: 'ready' (placed, waiting for the first steer), 'playing', 'paused', 'over' (hit a wall or itself), 'won'
 * (the snake fills every cell).
 */
export function createSnakeLogic({ width = 17, height = 15, speed = SPEEDS.normal, seed = 1, random = null } = {}) {
  let rand = random ?? createRandom(seed);
  let snake = [], previous = [], dir = 'right', queue = [], apple = null, score = 0, phase = 'ready';
  let clock = 0, ticks = 0, applesEaten = 0, death = null, autopilot = null, lastTurnTick = -1;

  function validate() {
    if (!Number.isInteger(width) || !Number.isInteger(height) || width < 5 || height < 5) throw new Error('A board needs at least 5 x 5 cells');
  }
  validate();

  function occupied() {
    const set = new Set();
    for (const s of snake) set.add(key(s.x, s.y));
    return set;
  }

  /** Put the one apple on a random free cell. With no free cell left the board is full and the apple is gone. */
  function spawnApple(prefer = null) {
    const taken = occupied();
    if (prefer && inside(prefer.x, prefer.y) && !taken.has(key(prefer.x, prefer.y))) { apple = { x: prefer.x, y: prefer.y }; return apple; }
    const free = [];
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) if (!taken.has(key(x, y))) free.push({ x, y });
    apple = free.length ? free[Math.floor(rand() * free.length)] : null;
    return apple;
  }

  function inside(x, y) { return x >= 0 && y >= 0 && x < width && y < height; }

  /** A new run: three cells near the centre-left, facing right, and the first apple across from it. */
  function start({ seed: newSeed } = {}) {
    if (newSeed !== undefined) rand = createRandom(newSeed);
    const row = Math.floor(height / 2);
    const headX = Math.max(START_LENGTH - 1, Math.floor(width / 4) + 1);
    snake = Array.from({ length: START_LENGTH }, (_, i) => ({ x: headX - i, y: row }));
    previous = snake.map(s => ({ ...s }));
    dir = 'right'; queue = []; score = 0; clock = 0; ticks = 0; applesEaten = 0; death = null; lastTurnTick = -1;
    apple = null;
    spawnApple({ x: width - 1 - Math.floor(width / 4), y: row });
    phase = 'ready';
    return snapshot();
  }

  /**
   * Queue a steer. A turn is checked against the direction the snake will be travelling when it is used: the last
   * queued turn, or the current heading. The same direction or its reverse is refused, so no pair of quick presses
   * can make the snake double back into its neck. At most MAX_QUEUED_TURNS wait.
   */
  function turn(name) {
    if (!DIRECTIONS[name]) return false;
    if (phase === 'over' || phase === 'won' || phase === 'paused') return false;
    const basis = queue.length ? queue[queue.length - 1] : dir;
    if (name === basis || name === OPPOSITE[basis]) {
      // From 'ready', steering the way the snake already faces simply starts it.
      if (phase === 'ready' && name === dir) { phase = 'playing'; return true; }
      return false;
    }
    if (queue.length >= MAX_QUEUED_TURNS) return false;
    queue.push(name);
    if (phase === 'ready') phase = 'playing';
    return true;
  }

  /** Start moving from 'ready' without a turn (Play by keyboard, or the AI Agent). */
  function go() { if (phase === 'ready') phase = 'playing'; return phase === 'playing'; }

  function pause(on = phase === 'playing') {
    if (on && phase === 'playing') phase = 'paused';
    else if (!on && phase === 'paused') phase = 'playing';
    return phase;
  }

  /** One grid step. Returns its events. */
  function step() {
    const events = { moved: false, turned: false, ate: false, died: null, won: false };
    if (phase !== 'playing') return events;
    if (autopilot) {
      const choice = autopilot(snapshot());
      queue = [];
      if (choice && DIRECTIONS[choice] && choice !== OPPOSITE[dir]) queue.push(choice);
    }
    if (queue.length) {
      const next = queue.shift();
      if (next !== dir && next !== OPPOSITE[dir]) { dir = next; events.turned = true; lastTurnTick = ticks; }
    }
    const d = DIRECTIONS[dir], head = snake[0];
    const nx = head.x + d.x, ny = head.y + d.y;
    const eating = Boolean(apple && apple.x === nx && apple.y === ny);
    previous = snake.map(s => ({ ...s }));
    ticks++;
    if (!inside(nx, ny)) { die('wall', nx, ny); events.died = 'wall'; return events; }
    // The tail leaves its cell on this same tick unless the snake grows, so moving into it is allowed.
    const bodyEnd = eating ? snake.length : snake.length - 1;
    for (let i = 0; i < bodyEnd; i++) if (snake[i].x === nx && snake[i].y === ny) { die('self', nx, ny); events.died = 'self'; return events; }
    snake.unshift({ x: nx, y: ny });
    if (eating) {
      score++; applesEaten++; events.ate = { x: nx, y: ny };
      if (snake.length >= width * height) { apple = null; phase = 'won'; events.won = true; }
      else spawnApple();
    } else snake.pop();
    events.moved = true;
    return events;
  }

  function die(cause, x, y) {
    previous = snake.map(s => ({ ...s }));
    phase = 'over'; death = { cause, x, y }; queue = [];
  }

  /** Run the clock. Returns every event of the steps taken, in order. */
  function advance(dt) {
    const out = [];
    if (phase !== 'playing' || !(dt > 0)) return out;
    clock += Math.min(dt, 0.5);
    while (clock >= speed && phase === 'playing') { clock -= speed; out.push(step()); }
    if (phase !== 'playing') clock = 0;
    return out;
  }

  function snapshot() {
    return {
      width, height, speed, phase, dir, score, ticks, applesEaten,
      snake: snake.map(s => ({ ...s })),
      previous: previous.map(s => ({ ...s })),
      apple: apple ? { ...apple } : null,
      queue: [...queue],
      // How far between the last step and the next the snake is drawn: 0 at a step, 1 at the next.
      progress: phase === 'playing' ? Math.min(1, clock / speed) : 1,
      death: death ? { ...death } : null,
      lastTurnTick,
      autopilot: Boolean(autopilot),
    };
  }

  function configure({ width: w = width, height: h = height, speed: s = speed } = {}) {
    width = w; height = h; speed = s; validate();
    return start();
  }

  /**
   * Put back a saved position (a snapshot, or the parts of one). Refused unless it is a legal board: every cell
   * inside, the body connected cell to cell with no cell twice, and the apple on a free cell.
   */
  function restore(saved) {
    const body = Array.isArray(saved?.snake) ? saved.snake.map(c => ({ x: c.x, y: c.y })) : null;
    if (!body?.length || body.some(c => !Number.isInteger(c.x) || !Number.isInteger(c.y) || !inside(c.x, c.y))) throw new Error('A saved snake must lie inside the board');
    if (new Set(body.map(c => key(c.x, c.y))).size !== body.length) throw new Error('A saved snake may not cross itself');
    for (let i = 1; i < body.length; i++) if (Math.abs(body[i].x - body[i - 1].x) + Math.abs(body[i].y - body[i - 1].y) !== 1) throw new Error('A saved snake must be connected');
    const savedApple = saved.apple && Number.isInteger(saved.apple.x) && Number.isInteger(saved.apple.y) ? { x: saved.apple.x, y: saved.apple.y } : null;
    if (savedApple && (!inside(savedApple.x, savedApple.y) || body.some(c => c.x === savedApple.x && c.y === savedApple.y))) throw new Error('A saved apple must be on a free cell');
    snake = body; previous = body.map(c => ({ ...c }));
    dir = DIRECTIONS[saved.dir] ? saved.dir : 'right';
    queue = []; clock = 0; death = null;
    score = Number.isInteger(saved.score) && saved.score >= 0 ? saved.score : Math.max(0, body.length - START_LENGTH);
    apple = savedApple;
    if (!apple && snake.length < width * height) spawnApple();
    phase = ['ready', 'playing', 'paused'].includes(saved.phase) ? saved.phase : 'ready';
    return snapshot();
  }

  start();
  return {
    start, turn, go, pause, step, advance, snapshot, configure, restore,
    setAutopilot(fn) { autopilot = typeof fn === 'function' ? fn : null; },
    get phase() { return phase; },
    get width() { return width; },
    get height() { return height; },
    get speed() { return speed; },
    set speed(s) { if (s > 0) speed = s; },
  };
}
