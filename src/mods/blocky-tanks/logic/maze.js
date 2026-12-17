// Blocky Tanks' maze: a grid of square cells, each CELL blocks across, some of them filled by stone walls. The walls
// are placed as rectangular pieces (1x1 up to 4x1 cells) until about a quarter of the arena is wall, and a piece is
// only kept if every open cell can still reach every other one, so no tank or shape is ever shut in.
//
// World coordinates are blocks: the arena runs from (0, 0) to (width, depth) on the x and z axes. Everything outside
// it counts as wall. Pure: no engine, no DOM; the renderer turns the same grid into stone-brick blocks.

import { createRng } from './rng.js';

export const CELL = 4;
/** Wall pieces in cells, [across, down]. */
export const PIECES = Object.freeze([[1, 1], [2, 1], [1, 2], [3, 1], [1, 3], [2, 2], [4, 1], [1, 4], [3, 2], [2, 3]]);

const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);

/** Every open cell reachable from the first one, by steps to the four neighbours. */
function connected(solid, cols, rows) {
  let start = -1, open = 0;
  for (let i = 0; i < solid.length; i++) if (!solid[i]) { open++; if (start < 0) start = i; }
  if (start < 0) return false;
  const seen = new Uint8Array(solid.length), queue = new Int32Array(solid.length);
  let head = 0, tail = 0, count = 0;
  queue[tail++] = start; seen[start] = 1;
  while (head < tail) {
    const i = queue[head++], x = i % cols, y = (i / cols) | 0;
    count++;
    if (x > 0 && !solid[i - 1] && !seen[i - 1]) { seen[i - 1] = 1; queue[tail++] = i - 1; }
    if (x < cols - 1 && !solid[i + 1] && !seen[i + 1]) { seen[i + 1] = 1; queue[tail++] = i + 1; }
    if (y > 0 && !solid[i - cols] && !seen[i - cols]) { seen[i - cols] = 1; queue[tail++] = i - cols; }
    if (y < rows - 1 && !solid[i + cols] && !seen[i + cols]) { seen[i + cols] = 1; queue[tail++] = i + cols; }
  }
  return count === open;
}

/**
 * A maze for a match. `fill` is the share of cells that become wall; `clear` keeps a square of cells round the
 * centre open (the pentagons gather there).
 */
export function generateMaze({ cols = 28, rows = 28, seed = 1, fill = 0.26, clear = 2 } = {}) {
  const rng = createRng((seed ^ 0x7a3e11) >>> 0);
  const solid = new Uint8Array(cols * rows), heights = new Uint8Array(cols * rows);
  const pieces = [];
  const target = Math.floor(cols * rows * fill);
  const midX = cols / 2, midY = rows / 2;
  let filled = 0;
  for (let attempt = 0; attempt < 6000 && filled < target; attempt++) {
    const [w, h] = rng.pick(PIECES);
    const x = rng.int(cols - w + 1), y = rng.int(rows - h + 1);
    let free = true, touches = false;
    for (let yy = y - 1; yy <= y + h && free; yy++) for (let xx = x - 1; xx <= x + w; xx++) {
      if (xx < 0 || yy < 0 || xx >= cols || yy >= rows) continue;
      const inside = xx >= x && xx < x + w && yy >= y && yy < y + h;
      if (inside && solid[yy * cols + xx]) { free = false; break; }
      if (inside && Math.abs(xx + 0.5 - midX) <= clear && Math.abs(yy + 0.5 - midY) <= clear) { free = false; break; }
      if (!inside && solid[yy * cols + xx]) touches = true;
    }
    if (!free) continue;
    // Most pieces stand apart, a few join into longer L and T shaped walls.
    if (touches && rng.next() > 0.3) continue;
    for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) solid[yy * cols + xx] = 1;
    if (!connected(solid, cols, rows)) {
      for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) solid[yy * cols + xx] = 0;
      continue;
    }
    const height = rng.next() < 0.55 ? 3 : 2;
    for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) heights[yy * cols + xx] = height;
    pieces.push({ x, y, w, h, height });
    filled += w * h;
  }
  const open = [];
  for (let i = 0; i < solid.length; i++) if (!solid[i]) open.push(i);
  return { cols, rows, cell: CELL, width: cols * CELL, depth: rows * CELL, solid, heights, pieces, open, seed };
}

export function cellSolid(maze, cx, cy) {
  if (cx < 0 || cy < 0 || cx >= maze.cols || cy >= maze.rows) return true;
  return maze.solid[cy * maze.cols + cx] === 1;
}

export function solidAt(maze, x, z) {
  return cellSolid(maze, Math.floor(x / CELL), Math.floor(z / CELL));
}

export function cellOf(maze, x, z) {
  return { cx: clamp(Math.floor(x / CELL), 0, maze.cols - 1), cy: clamp(Math.floor(z / CELL), 0, maze.rows - 1) };
}

/**
 * Push a circle (`body.x`, `body.z`, radius `r`) out of every wall cell it overlaps. Returns the push direction, or
 * null when it touched nothing.
 */
export function collideCircle(maze, body, r) {
  let nx = 0, nz = 0, hit = false;
  for (let pass = 0; pass < 2; pass++) {
    const c0 = Math.floor((body.x - r) / CELL), c1 = Math.floor((body.x + r) / CELL);
    const r0 = Math.floor((body.z - r) / CELL), r1 = Math.floor((body.z + r) / CELL);
    let moved = false;
    for (let cy = r0; cy <= r1; cy++) for (let cx = c0; cx <= c1; cx++) {
      if (!cellSolid(maze, cx, cy)) continue;
      const minX = cx * CELL, maxX = minX + CELL, minZ = cy * CELL, maxZ = minZ + CELL;
      const px = clamp(body.x, minX, maxX), pz = clamp(body.z, minZ, maxZ);
      const dx = body.x - px, dz = body.z - pz, d2 = dx * dx + dz * dz;
      if (d2 >= r * r) continue;
      if (d2 > 1e-10) {
        const d = Math.sqrt(d2), push = r - d;
        body.x += (dx / d) * push; body.z += (dz / d) * push;
        nx += dx / d; nz += dz / d;
      } else {
        // The centre is inside the wall: out by the nearest face.
        const left = body.x - minX, right = maxX - body.x, top = body.z - minZ, bottom = maxZ - body.z;
        const m = Math.min(left, right, top, bottom);
        if (m === left) { body.x = minX - r; nx -= 1; }
        else if (m === right) { body.x = maxX + r; nx += 1; }
        else if (m === top) { body.z = minZ - r; nz -= 1; }
        else { body.z = maxZ + r; nz += 1; }
      }
      hit = moved = true;
    }
    if (!moved) break;
  }
  if (!hit) return null;
  const len = Math.hypot(nx, nz) || 1;
  return { x: nx / len, z: nz / len };
}

/** True when the straight line from a to b crosses no wall (sampled every half block). */
export function lineOfSight(maze, ax, az, bx, bz) {
  const dx = bx - ax, dz = bz - az, len = Math.hypot(dx, dz);
  const steps = Math.ceil(len / 0.5);
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    if (solidAt(maze, ax + dx * t, az + dz * t)) return false;
  }
  return true;
}

/** Line of sight for a body of radius `r`: its centre line and both of its sides. */
export function clearPath(maze, ax, az, bx, bz, r) {
  if (!lineOfSight(maze, ax, az, bx, bz)) return false;
  const dx = bx - ax, dz = bz - az, len = Math.hypot(dx, dz) || 1;
  const px = (-dz / len) * r * 0.95, pz = (dx / len) * r * 0.95;
  return lineOfSight(maze, ax + px, az + pz, bx + px, bz + pz) && lineOfSight(maze, ax - px, az - pz, bx - px, bz - pz);
}

/**
 * The shortest route through open cells from a to b, as a list of points: cell centres, ending at b itself. Null
 * when b is not reachable (it is in a wall).
 */
export function findPath(maze, ax, az, bx, bz) {
  const { cols, rows, solid } = maze;
  const a = cellOf(maze, ax, az), b = cellOf(maze, bx, bz);
  const start = a.cy * cols + a.cx, goal = b.cy * cols + b.cx;
  if (solid[goal]) return null;
  if (start === goal) return [{ x: bx, z: bz }];
  const prev = new Int32Array(cols * rows).fill(-1), queue = new Int32Array(cols * rows);
  let head = 0, tail = 0;
  queue[tail++] = start; prev[start] = start;
  while (head < tail) {
    const i = queue[head++];
    if (i === goal) break;
    const x = i % cols, y = (i / cols) | 0;
    const next = [x > 0 ? i - 1 : -1, x < cols - 1 ? i + 1 : -1, y > 0 ? i - cols : -1, y < rows - 1 ? i + cols : -1];
    for (const n of next) if (n >= 0 && prev[n] < 0 && !solid[n]) { prev[n] = i; queue[tail++] = n; }
  }
  if (prev[goal] < 0) return null;
  const cells = [];
  for (let i = goal; i !== start; i = prev[i]) cells.push(i);
  cells.reverse();
  const points = cells.map(i => ({ x: (i % cols + 0.5) * CELL, z: (((i / cols) | 0) + 0.5) * CELL }));
  points[points.length - 1] = { x: bx, z: bz };
  return points;
}

/** A random point in an open cell, at least `margin` blocks from its walls. */
export function randomOpenPoint(maze, rng, margin = 1) {
  const i = maze.open[rng.int(maze.open.length)];
  const cx = i % maze.cols, cy = (i / maze.cols) | 0;
  return { x: cx * CELL + margin + rng.next() * (CELL - 2 * margin), z: cy * CELL + margin + rng.next() * (CELL - 2 * margin) };
}
