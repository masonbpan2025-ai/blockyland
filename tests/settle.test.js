// No crown without its trunk in any film's world (src/cinema/settle.js, called by meshWorld); film/scripts/floating.mjs finds anything else in the air.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { World, Chunk } from '../src/world.js';
import { BLOCKS as B } from '../src/blocks.js';
import { TREES, isPlant } from '../src/cinema/biomes.js';
import { rand } from '../src/cinema/claudeStage.js';
import { settleNature, trimTrees } from '../src/cinema/settle.js';
import { findFloating, wholeView } from '../film/scripts/floating.mjs';

function land() {
  const world = new World(1, 'plains'); world.generationMode = 'authored'; world.structures = null; world.chunks.clear(); world.invalidateChunkCache?.();
  for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) { const c = new Chunk(a, b); world.chunks.set(`${a},${b}`, c); for (let x = 0; x < 16; x++) for (let z = 0; z < 16; z++) for (let y = 0; y < 4; y++) c.setVoxel(x, y, z, B.GRASS); }
  const get = (x, y, z) => world.getVoxel(x, y, z), put = (x, y, z, id) => world.chunks.get(`${x >> 4},${z >> 4}`).setVoxel(x & 15, y, z & 15, id);
  return { world, get, put, ctx: { get, put, rand, B, bare: (x, y, z) => { const id = get(x, y, z); return !id || isPlant(id); } } };
}
const count = (w) => { let n = 0; for (const c of w.chunks.values()) for (let i = 4 << 8; i < c.voxels.length; i++) if (c.voxels[i]) n++; return n; };

for (const kind of Object.keys(TREES)) {
  test(`${kind}: a whole tree keeps every block; with its foot cut away nothing of it is left`, () => {
    for (const r of [0, 0.3, 0.6, 0.95]) {
      const s = land(); TREES[kind](s.ctx, 24, 4, 24, r, kind === 'spruce' ? B.SNOW_LAYER : null);
      assert.deepEqual(settleNature(s.world), []);
      s.put(24, 4, 24, B.AIR); settleNature(s.world);
      assert.equal(count(s.world), 0);
    }
  });
  test(`${kind}: a tree planted on another's crown goes, the one under it stays`, () => {
    const s = land(); TREES.oak(s.ctx, 24, 4, 24, 0.9); const n = count(s.world); let y = 30; while (!s.get(24, y, 24)) y--;
    s.put(24, y + 1, 24, B.OAK_LOG); s.put(24, y + 2, 24, B.OAK_LOG); settleNature(s.world);
    assert.equal(count(s.world), n);
  });
}
test('a whole second tree on a crown goes with its leaves; the first keeps its own', () => {
  const s = land(); TREES.spruce(s.ctx, 24, 4, 24, 0.5, null); const before = count(s.world); TREES.spruce(s.ctx, 24, 16, 24, 0.5, null);
  settleNature(s.world); assert.ok(Math.abs(count(s.world) - before) <= 4, `${count(s.world)} left of ${before}`); assert.equal(s.get(24, 24, 24), 0); assert.deepEqual(findFloating(s.world), []);
});
test('a cut by a builder across a crown leaves nothing in the air', () => {
  const s = land(); TREES.spruce(s.ctx, 24, 4, 24, 0.9, B.SNOW_LAYER);
  for (let x = 0; x < 48; x++) for (let z = 24; z < 48; z++) for (let y = 4; y < 40; y++) s.put(x, y, z, B.AIR);
  assert.ok(findFloating(s.world).length > 0); settleNature(s.world); assert.deepEqual(findFloating(s.world), []);
});
test('hedges, beams, bushes and a crown whose trunk stands past the edge stay', () => {
  const s = land(); s.put(10, 4, 10, B.OAK_LEAVES); s.put(10, 5, 10, B.OAK_LEAVES); for (let y = 4; y < 8; y++) s.put(20, y, 20, B.STONE); s.put(21, 7, 20, B.OAK_LOG); s.put(22, 7, 20, B.OAK_LOG); s.put(0, 9, 20, B.OAK_LEAVES);
  assert.deepEqual(settleNature(s.world), []);
});
test('what people built is left alone, and reported', () => {
  const s = land(); s.put(24, 12, 24, B.OAK_PLANKS); assert.deepEqual(settleNature(s.world), []); assert.equal(findFloating(s.world)[0].kinds.OAK_PLANKS, 1);
});
test('a page that draws part of a world shows no sliced tree: it goes whole, its neighbours and a log house stay', () => {
  const s = land(), on = (x) => x >= 1; TREES.spruce(s.ctx, 16, 4, 24, 0.5, B.SNOW_LAYER); assert.equal(trimTrees(s.world, [on]), 1); assert.equal(count(s.world), 0);
  TREES.spruce(s.ctx, 26, 4, 24, 0.5, null); for (let x = 12; x < 20; x++) { s.put(x, 4, 8, B.STONE); for (let y = 5; y < 9; y++) s.put(x, y, 8, B.OAK_LOG); s.put(x, 9, 8, B.OAK_PLANKS); } s.put(15, 6, 9, B.OAK_LEAVES);
  const n = count(s.world); assert.equal(trimTrees(s.world, [on]), 0); assert.equal(count(s.world), n);
});
test('a page draws the chunk that holds up a roof its edge would slice', () => {
  const s = land(); for (let y = 4; y < 9; y++) s.put(13, y, 20, B.OAK_FENCE); for (let x = 12; x < 19; x++) s.put(x, 9, 20, B.OAK_SLAB);
  assert.deepEqual([...wholeView(s.world, ['1,1', '2,1'])].sort(), ['0,1', '1,1', '2,1']);
});
test('every film\'s world is settled before it is drawn', () => {
  assert.match(readFileSync('src/cinema/claudeStage.js', 'utf8').replace(/\r/g, ''), /export function meshWorld\([^\n]*\n[^\n]*\n\s*if \(settleNature\(world\)/);
});
