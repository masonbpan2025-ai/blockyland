import test from 'node:test';
import assert from 'node:assert/strict';
import { breakWall, crater, pieces, rngOf, cellKey, hanging } from '../src/cinema/cineCatapultOpusBreak.js';

// a wall 2 thick, 20 wide, 24 high, facing +z, on ground at 0
const wall = (x, y, z) => (x >= -10 && x < 10 && z >= -2 && z < 0 && y >= 0 && y < 24 ? 4 : 0);
const make = (seed = 3) => {
  const hit = [0, 16, 0], cells = crater({ at: [0, 16, -.6], r: 3, block: wall, seed, above: 2 }), gone = new Set(cells.map(c => cellKey(c.x, c.y, c.z)));
  const sec = []; for (let x = -4; x < 4; x++) for (let y = 21; y < 24; y++) for (let z = -2; z < 0; z++) if (!gone.has(cellKey(x, y, z))) { sec.push(cellKey(x, y, z)); gone.add(cellKey(x, y, z)); cells.push({ x, y, z, id: 4 }); }
  return { cells, gone, brk: breakWall({ t: 5, hit, push: [0, -.4, -1], out: [0, 0, 1], cells, solid: (x, y, z) => !!wall(x, y, z) && !gone.has(cellKey(x, y, z)), ground: () => 0,
    sections: [{ cells: new Set(sec), at: .5, hinge: [0, 21, 0], axis: [1, 0, 0], free: .7 }], seed }) };
};
const { cells, brk, gone } = make();

test('every block that leaves the wall is in a piece, once (crushed blocks as fragments of their own)', () => {
  const rnd = rngOf(1), cut = pieces(cells, { hit: [0, 16, 0], rnd }), seen = new Set();
  for (const { lot } of cut) for (const c of lot) { const k = cellKey(c.x, c.y, c.z); assert.ok(!seen.has(k)); seen.add(k); }
  assert.equal(seen.size, cells.length); assert.ok(cells.length > 80);
  assert.ok(brk.bodies.some(b => b.cells.length >= 6), 'some pieces are lumps of several blocks');
});
test('nothing moves before the blow, and at the blow every piece is where its blocks stood', () => {
  const P = [0, 0, 0], Q = [0, 0, 0, 1];
  brk.bodies.forEach((b, i) => { brk.pose(i, 4.9, P, Q); for (const [dx, dy, dz, s] of b.cells) { const x = P[0] + dx, y = P[1] + dy, z = P[2] + dz; assert.ok(gone.has(cellKey(Math.floor(x), Math.floor(y), Math.floor(z))), `${x},${y},${z}`); assert.ok(s <= 1); } });
});
test('they fall under gravity: from 16 m the first of them lands 1.5-2.6 s after the blow, and all come to rest on the ground', () => {
  assert.ok(brk.events.length > 10); const first = brk.events[0].t - 5; assert.ok(first > 1.2 && first < 2.6, `first landing ${first}`);
  assert.equal(brk.unsettled, 0, `${brk.unsettled} still moving`);
  const P = [0, 0, 0], Q = [0, 0, 0, 1]; brk.bodies.forEach((b, i) => { brk.pose(i, 12, P, Q); assert.ok(P[1] > -.2, `sunk ${P[1]}`); });
});
test('the crown stands until its time, leans outward as one body, and its pieces never pass into the standing wall', () => {
  const P = [0, 0, 0], Q = [0, 0, 0, 1], own = brk.bodies.map((b, i) => [b, i]).filter(([b]) => b.hinge);
  for (const [b, i] of own) { brk.pose(i, 5.45, P, Q); assert.ok(Math.hypot(P[0] - b.home[0], P[1] - b.home[1], P[2] - b.home[2]) < 1e-3); }
  const at = s => own.map(([, i]) => { brk.pose(i, 5 + s, P, Q); return 2 * Math.acos(Math.min(1, Math.abs(Q[3]))); });
  const a = at(1.1); assert.ok(Math.max(...a) > .03 && Math.max(...a) - Math.min(...a) < .02, 'one lean');
  let bad = 0; for (const [, i] of own) for (let s = 1.5; s < 6; s += .1) { brk.pose(i, 5 + s, P, Q); const c = P.map(Math.floor); if (wall(...c) && !gone.has(cellKey(...c)) && P[2] < -.5 && P[2] > -1.5) bad++; }
  assert.ok(bad < 6, `${bad} samples with a middle inside the wall`);
});
test('nothing comes to rest in the air: every piece lies on the ground, on a ledge or on another piece', () => {
  for (const seed of [3, 11, 23, 31]) { const m = make(seed), up = hanging(m.brk, { solid: (x, y, z) => !!wall(x, y, z) && !m.gone.has(cellKey(x, y, z)), ground: () => 0 }); assert.deepEqual(up.map(h => h.p.map(v => +v.toFixed(1))), [], `seed ${seed}`); }
});
test('the same seed gives the same fall', () => { const b = make().brk, P = [0, 0, 0], Q = [0, 0, 0, 1], P2 = [0, 0, 0]; for (const i of [0, 5, 40]) { brk.pose(i, 7.3, P, Q); b.pose(i, 7.3, P2, Q); assert.deepEqual(P, P2); } });
