// Yan's castle (src/cinema/broken-blocks/episode-2/yanCastle.js, 2026-12-22) was built round episode 1's keep, on which finished clips stand, walk, ride and
// shoot. Built here block by block into a plain map, with and without the castle: what the clips act on must be the same, and the castle must stand.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BLOCKS as B } from '../src/blocks.js';
import { buildSets, PLACES } from '../src/cinema/brokenSetsGemini4.js';
import { buildWatchtower } from '../src/cinema/broken-blocks/episode-2/sets.js';
import { CASTLE, GATEHOUSE, WATCH, ARCH, KEEP, inCastle, runRound } from '../src/cinema/broken-blocks/episode-2/yanCastle.js';

const [OX, OZ] = PLACES.yan.offset, [BX0, BZ0, BX1, BZ1] = PLACES.yan.box;
function makeStage() {
  const chunks = new Map(), key = (cx, cz) => cx + ',' + cz;
  const chunk = () => { const a = new Uint16Array(16 * 16 * 80), i = (x, y, z) => (y * 16 + z) * 16 + x; return { getVoxel: (x, y, z) => (y < 0 || y >= 80 ? 0 : a[i(x, y, z)]), setVoxel: (x, y, z, id) => { if (y >= 0 && y < 80) a[i(x, y, z)] = id; } }; };
  const m = v => ((v % 16) + 16) % 16, f = v => Math.floor(v / 16);
  const world = { getChunk: (cx, cz) => chunks.get(key(cx, cz)), getOrCreateChunk: (cx, cz) => { if (!chunks.has(key(cx, cz))) chunks.set(key(cx, cz), chunk()); return chunks.get(key(cx, cz)); }, getVoxel: (x, y, z) => chunks.get(key(f(x), f(z)))?.getVoxel(m(x), y, m(z)) ?? 0, applyStructureOrientation() {} };
  const put = (x, y, z, id) => world.getOrCreateChunk(f(x), f(z)).setVoxel(m(x), y, m(z), id);
  const fill = (x0, y0, z0, x1, y1, z1, id) => { for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) put(x, y, z, id); };
  return { world, put, fill };
}
const make = castle => { const s = makeStage(); buildSets(s, { layout: 'apart', places: ['yan'] }); if (castle) buildWatchtower(s); return (x, y, z) => s.world.getVoxel(x + OX, y, z + OZ) || 0; };
const old = make(false), now = make(true);
// a block's neighbours by a face or an edge (a stair roof's courses meet at their edges)
const NEAR = []; for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) for (const c of [-1, 0, 1]) if (a * a + b * b + c * c === 1 || a * a + b * b + c * c === 2) NEAR.push([a, b, c]);
const air = id => !id || id === B.AIR;

describe("Yan's castle", () => {
  it('leaves the field before the gate as it was (but for the pines right before the front)', () => {
    for (let x = BX0; x <= BX1; x++) for (let z = -57; z <= BZ1; z++) for (let y = 0; y < 64; y++) {
      if (x >= 100 && x <= 110 && z <= -56 && y >= 16) continue;                    // (the gate turret's deck and roof, episode 2's own)
      if (now(x, y, z) !== old(x, y, z) && !(air(now(x, y, z)) && z <= -34 && x <= 134 && [B.SPRUCE_LOG, B.SPRUCE_LEAVES, B.SNOW_LAYER].includes(old(x, y, z)))) assert.fail(`(${x}, ${y}, ${z}) changed from ${old(x, y, z)} to ${now(x, y, z)}`);
    }
  });
  it('keeps the gate open, the wall over it and its walk', () => {
    for (let x = 95; x <= 97; x++) for (let z = -62; z <= -61; z++) { for (let y = 4; y <= 6; y++) assert.ok(air(now(x, y, z)), `the gate is shut at ${x},${y},${z}`); assert.ok(!air(now(x, 7, z))); }
    for (let x = 87; x <= 101; x++) for (let z = -62; z <= -61; z++) for (let y = 3; y <= (x > 100 ? 15 : 16); y++) assert.equal(now(x, y, z), old(x, y, z), `the front wall at ${x},${y},${z}`);
  });
  it('carries the walk on at the same height, west along the front to the corner tower', () => {
    for (let x = 56; x <= 101; x++) { if (x >= 74 && x <= 82) continue; assert.ok(!air(now(x, 11, -62)), `no walk at x ${x}`); assert.ok(air(now(x, 12, -62)) && air(now(x, 13, -62)), `the walk is blocked at x ${x}`); }
  });
  it('stays in its ground: nothing new east of it, on the raiders\' way north round the keep', () => {
    for (let x = CASTLE.x[1] + 1; x <= BX1; x++) for (let z = BZ0; z <= BZ1; z++) for (let y = 4; y < 64; y++) { const n = now(x, y, z); if (n !== old(x, y, z)) assert.ok(air(n) || n === B.SNOW || n === B.DIRT, `block ${n} at ${x},${y},${z}`); }
  });
  it('has nothing floating: every block in it is joined to the ground', () => {
    const [x0, x1] = [CASTLE.x[0], CASTLE.x[1]], [z0, z1] = [CASTLE.z[0], CASTLE.z[1]], id = (x, y, z) => (y * 200 + (z + 160)) * 200 + x;
    const seen = new Set(), q = []; for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) { seen.add(id(x, 3, z)); q.push([x, 3, z]); }
    while (q.length) { const [x, y, z] = q.pop(); for (const [a, b, c] of NEAR) { const X = x + a, Y = y + b, Z = z + c; if (X < x0 || X > x1 || Z < z0 || Z > z1 || Y < 3 || Y > 79 || seen.has(id(X, Y, Z)) || air(now(X, Y, Z))) continue; seen.add(id(X, Y, Z)); q.push([X, Y, Z]); } }
    const loose = []; let top = 0;
    for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) for (let y = 4; y < 80; y++) if (!air(now(x, y, z))) { top = Math.max(top, y); if (!seen.has(id(x, y, z))) loose.push([x, y, z, now(x, y, z)]); }
    assert.deepEqual(loose.slice(0, 12), []); assert.ok(top <= CASTLE.top && top < 64, `its top is y ${top}`);
  });
  it('has no tree left in it', () => {
    for (let x = CASTLE.x[0]; x <= CASTLE.x[1]; x++) for (let z = CASTLE.z[0]; z <= CASTLE.z[1]; z++) for (let y = 4; y < 64; y++) assert.notEqual(now(x, y, z), B.SPRUCE_LEAVES, `leaves at ${x},${y},${z}`);
  });
  it('eases the hills round it down, and raises nothing', () => {
    const land = (get, x, z) => { let y = 63; while (y > 0 && (air(get(x, y, z)) || [B.SPRUCE_LOG, B.SPRUCE_LEAVES, B.SNOW_LAYER].includes(get(x, y, z)))) y--; return y; };
    for (let x = BX0; x <= BX1; x++) for (let z = BZ0; z <= BZ1; z++) { if (x >= CASTLE.x[0] && x <= CASTLE.x[1] && z >= CASTLE.z[0] && z <= -56) continue; const a = land(old, x, z), b = land(now, x, z); assert.ok(b <= a && b >= 3, `(${x}, ${z}): the ground from y ${a} to y ${b}`); }
  });
  it('leaves no crown without its trunk round it', () => {
    const inBox = (x, y, z) => x >= BX0 && x <= BX1 && z >= BZ0 && z <= BZ1 && y >= 3 && y < 64, id = (x, y, z) => (y * 200 + (z + 160)) * 200 + x, plant = i => i === B.SPRUCE_LEAVES || i === B.SNOW_LAYER || i === B.SPRUCE_LOG;
    const reach = get => { const seen = new Set(), q = []; for (let x = BX0; x <= BX1; x++) for (let z = BZ0; z <= BZ1; z++) for (let y = 4; y < 64; y++) if (get(x, y, z) === B.SPRUCE_LOG && get(x, y - 1, z) !== B.SPRUCE_LOG && !air(get(x, y - 1, z)) && !plant(get(x, y - 1, z))) { seen.add(id(x, y, z)); q.push([x, y, z]); }
      while (q.length) { const [x, y, z] = q.pop(); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) { const X = x + a, Y = y + b, Z = z + c; if (!inBox(X, Y, Z) || seen.has(id(X, Y, Z)) || !plant(get(X, Y, Z))) continue; seen.add(id(X, Y, Z)); q.push([X, Y, Z]); } } return seen; };
    const a = reach(old), b = reach(now), loose = [];
    for (let x = BX0; x <= BX1; x++) for (let z = BZ0; z <= BZ1; z++) { if (x >= CASTLE.x[0] && x <= CASTLE.x[1] && z >= CASTLE.z[0] && z <= CASTLE.z[1]) continue; for (let y = 4; y < 64; y++) if (plant(now(x, y, z)) && a.has(id(x, y, z)) && !b.has(id(x, y, z))) loose.push([x, y, z, now(x, y, z)]); }
    assert.deepEqual(loose.slice(0, 12), []);
  });
  it('is a castle: several times the keep, its keep and watchtower far over the gate, a way from the gate to the keep\'s door', () => {
    const area = (CASTLE.x[1] - CASTLE.x[0]) * (CASTLE.z[1] - CASTLE.z[0]); assert.ok(area > 8 * 19 * 19);
    for (const [x, z] of [[KEEP.x[0] + 11, KEEP.z[0] + 11], [106, -74]]) { let y = 63; while (y && air(now(x, y, z))) y--; assert.ok(y >= 36, `only y ${y} at ${x},${z}`); }
    const seen = new Set(['96,-60']), q = [[96, -60]], free = (x, z) => [4, 5].every(y => air(now(x, y, z)) || now(x, y, z) === B.SNOW_LAYER);
    while (q.length) { const [x, z] = q.shift(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Z = z + b, k = X + ',' + Z; if (seen.has(k) || X < 46 || X > 112 || Z < -128 || Z > -60 || !free(X, Z)) continue; seen.add(k); q.push([X, Z]); } }
    assert.ok(seen.has('91,-81'), `the arch x ${ARCH.x} does not open`); assert.ok(seen.has('75,-92'), "the keep's door is not reached"); assert.ok(seen.has(`${WATCH.x[0] + 2},-77`), "the watchtower's door is not reached");
  });
  it('is spared by the battle\'s flattening of the field (episode 3\'s KEEP_BOX)', () => {
    const src = readFileSync(new URL('../src/cinema/broken-blocks/episode-3/clips/yanBattle/field.js', import.meta.url), 'utf8');
    assert.match(src, /KEEP_BOX = \{ x: CASTLE\.x, z: \[CASTLE\.z\[0\], -57\.5\] \}/); assert.ok(GATEHOUSE.z[1] >= CASTLE.z[1] && CASTLE.z[1] < -57);
  });
});

describe('men who run from the field for the crags', () => {
  it('go round the castle at their own speed, and those it is not in the way of run straight on', () => {
    for (let x = 50; x <= 130; x += 4) for (let z = -50; z <= 10; z += 6) for (const a of [0, .5, 1]) for (const turn of [-.5, 0, .5]) {
      const h = Math.atan2(-106 - z, 121.5 - x) + turn, d = [Math.cos(h), Math.sin(h)]; let was = [x, z];
      for (let s = 0; s <= 130; s += .5) { const p = runRound([x, z], d, s, a, 1 - a); assert.ok(!inCastle(p.x, p.z), `from ${x},${z} at ${s} m`); assert.ok(Math.hypot(p.x - was[0], p.z - was[1]) <= .5001); assert.ok(Math.abs(Math.hypot(...p.dir) - 1) < 1e-9); was = [p.x, p.z]; }
    }
    assert.deepEqual(runRound([130, 0], [1, 0], 10), { x: 140, z: 0, dir: [1, 0] });
  });
});
