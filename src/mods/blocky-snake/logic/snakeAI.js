// Blocky Snake's AI Agent: picks the next direction from a snapshot (snakeLogic.js). Pure and synchronous.
//
// 1. Breadth-first search to the apple. Follow that path only if, once the virtual snake has eaten, its head can
//    still reach its own tail: a snake that can always reach its tail can never be boxed in.
// 2. Otherwise follow the tail, taking the neighbour farthest from the apple, which stalls safely while the body
//    unwinds and opens a way.
// 3. Otherwise (nothing reaches the tail) take the move with the most room, counted by flood fill.

import { DIRECTIONS, OPPOSITE } from './snakeLogic.js';

const NAMES = ['up', 'right', 'down', 'left'];

function makeGrid(width, height) {
  return { width, height, cells: new Uint8Array(width * height) };
}

function blocked(grid, x, y) {
  return x < 0 || y < 0 || x >= grid.width || y >= grid.height || grid.cells[y * grid.width + x] === 1;
}

/** Occupancy of a snake (head first). With `freeTail`, the tail's cell counts as free: it moves away next step. */
function occupancy(width, height, snake, freeTail) {
  const grid = makeGrid(width, height);
  const end = freeTail ? snake.length - 1 : snake.length;
  for (let i = 0; i < end; i++) grid.cells[snake[i].y * width + snake[i].x] = 1;
  return grid;
}

/** Shortest path from `from` to `to` (exclusive of `from`), as a list of cells, or null. */
export function bfsPath(grid, from, to) {
  const { width, height } = grid;
  const prev = new Int32Array(width * height).fill(-1);
  const start = from.y * width + from.x, goal = to.y * width + to.x;
  const queue = new Int32Array(width * height);
  let head = 0, tail = 0;
  queue[tail++] = start; prev[start] = start;
  while (head < tail) {
    const cur = queue[head++];
    if (cur === goal) break;
    const cx = cur % width, cy = (cur - cx) / width;
    for (const name of NAMES) {
      const d = DIRECTIONS[name], nx = cx + d.x, ny = cy + d.y;
      const idx = ny * width + nx;
      if (nx < 0 || ny < 0 || nx >= width || ny >= height || prev[idx] !== -1) continue;
      if (idx !== goal && grid.cells[idx] === 1) continue;
      prev[idx] = cur; queue[tail++] = idx;
    }
  }
  if (prev[goal] === -1) return null;
  const path = [];
  for (let cur = goal; cur !== start; cur = prev[cur]) path.push({ x: cur % width, y: Math.floor(cur / width) });
  return path.reverse();
}

/** How many cells can be reached from (x, y). */
export function floodCount(grid, x, y) {
  if (blocked(grid, x, y)) return 0;
  const seen = new Uint8Array(grid.width * grid.height), stack = [y * grid.width + x];
  seen[stack[0]] = 1;
  let count = 0;
  while (stack.length) {
    const cur = stack.pop(); count++;
    const cx = cur % grid.width, cy = (cur - cx) / grid.width;
    for (const name of NAMES) {
      const d = DIRECTIONS[name], nx = cx + d.x, ny = cy + d.y, idx = ny * grid.width + nx;
      if (blocked(grid, nx, ny) || seen[idx]) continue;
      seen[idx] = 1; stack.push(idx);
    }
  }
  return count;
}

function directionTo(from, to) {
  for (const name of NAMES) { const d = DIRECTIONS[name]; if (from.x + d.x === to.x && from.y + d.y === to.y) return name; }
  return null;
}

/** The snake after following `path` to its end, eating at the last cell when it is the apple. */
function simulate(snake, path, apple) {
  const body = snake.map(s => ({ ...s }));
  for (const cell of path) {
    body.unshift({ ...cell });
    if (!(apple && cell.x === apple.x && cell.y === apple.y)) body.pop();
  }
  return body;
}

/** Can the head of this snake reach its tail? (The tail is free: it moves away as the head moves.) */
function canReachTail(width, height, body) {
  if (body.length < 2) return true;
  const grid = occupancy(width, height, body, true);
  return Boolean(bfsPath(grid, body[0], body[body.length - 1]));
}

/** The safe single moves from here: inside the board and not into the body (the tail's cell is safe). */
function safeMoves(state) {
  const { width, height, snake, dir } = state;
  const grid = occupancy(width, height, snake, true);
  const head = snake[0], out = [];
  for (const name of NAMES) {
    if (name === OPPOSITE[dir] && snake.length > 1) continue;
    const d = DIRECTIONS[name], x = head.x + d.x, y = head.y + d.y;
    // Moving onto the apple keeps the tail, so the tail's cell is not free that step.
    const eats = state.apple && state.apple.x === x && state.apple.y === y;
    const tail = snake[snake.length - 1];
    if (blocked(grid, x, y) || (eats && tail.x === x && tail.y === y && snake.length > 1)) continue;
    out.push({ name, x, y });
  }
  return out;
}

/** A repeatable pseudo-random number in [0, 1) from integers: varies a stalled chase without Math.random. */
function hash01(...values) {
  let h = 2166136261;
  for (const v of values) { h ^= v | 0; h = Math.imul(h, 16777619); h ^= h >>> 13; }
  return ((h >>> 0) % 100000) / 100000;
}

/**
 * The AI Agent's choice for the next step. Returns a direction name.
 *
 * `stall` is how many steps have passed since the last apple. Chasing the tail can settle into a loop that repeats
 * for ever (the board and the apple come back to the same state), so past a limit the chase picks among its safe
 * moves pseudo-randomly, which breaks the loop until a safe way to the apple opens.
 */
export function chooseDirection(state, { stall = 0 } = {}) {
  const { width, height, snake, apple, dir } = state;
  if (!snake?.length) return dir;
  const head = snake[0];

  // 1. The shortest way to the apple, if it leaves a way back to the tail.
  if (apple) {
    const grid = occupancy(width, height, snake, true);
    const path = bfsPath(grid, head, apple);
    if (path?.length) {
      const after = simulate(snake, path, apple);
      if (after.length >= width * height || canReachTail(width, height, after)) return directionTo(head, path[0]);
    }
  }

  // 2. Chase the tail: of the safe moves that keep the tail in reach, the one farthest from the apple (or, once
  //    stalled, a varied one).
  const moves = safeMoves(state);
  if (!moves.length) return dir;
  const restless = stall > width * height;
  let best = null, bestScore = -Infinity;
  for (const move of moves) {
    const after = simulate(snake, [{ x: move.x, y: move.y }], apple);
    if (!canReachTail(width, height, after)) continue;
    const score = restless ? hash01(state.ticks ?? 0, move.x, move.y, stall)
      : apple ? Math.abs(move.x - apple.x) + Math.abs(move.y - apple.y) : 0;
    if (score > bestScore) { bestScore = score; best = move; }
  }
  if (best) return best.name;

  // 3. Survive as long as possible: the move with the most room.
  let roomiest = moves[0], room = -1;
  for (const move of moves) {
    // In the snake after this move its head's own cell is taken, so the room is what its neighbours can reach.
    const grid = occupancy(width, height, simulate(snake, [{ x: move.x, y: move.y }], apple), true);
    let around = 0;
    for (const name of NAMES) { const d = DIRECTIONS[name]; around = Math.max(around, floodCount(grid, move.x + d.x, move.y + d.y)); }
    if (around > room) { room = around; roomiest = move; }
  }
  return roomiest.name;
}

/** An autopilot for createSnakeLogic().setAutopilot. It remembers when it last ate, to know when it has stalled. */
export function createSnakeAI() {
  let eaten = -1, since = 0;
  return state => {
    if (state.applesEaten !== eaten || state.ticks < since) { eaten = state.applesEaten; since = state.ticks; }
    return chooseDirection(state, { stall: state.ticks - since });
  };
}
