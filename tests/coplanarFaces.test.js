// Two faces in one plane flicker as the camera moves (snow layers on spruce leaves, Broken Blocks ep. 3, 2026-12-28). No kind of block may
// share a visible plane with itself or with what it is commonly built against. film/scripts/build-inspectors.mjs and story-ground.mjs ask the same of a film's sets.
import test from 'node:test';
import assert from 'node:assert/strict';
import { World, Chunk } from '../src/world.js';
import { BLOCKS, BLOCK_DEFS } from '../src/blocks.js';
import { createWallGeometry } from '../src/slab.js';
import { ChunkMesher } from '../src/mesher.js';
import { findCoplanar } from '../film/scripts/flickerFaces.mjs';

// The observer and the target wear small raised plates whose backs lie on the block's own face: sealed behind the plate, seen by nobody.
const SEALED = new Set([BLOCKS.OBSERVER, BLOCKS.TARGET_BLOCK]);
const NAMES = Object.entries(BLOCKS).filter(([, id]) => id !== BLOCKS.AIR && BLOCK_DEFS[id] && !SEALED.has(id));
const flat = () => { const w = new World(1066, 'plains'); w.generationMode = 'authored'; w.structures = null; return w; };
const put = (w, x, y, z, id) => {
  const cx = Math.floor(x / 16), cz = Math.floor(z / 16), key = cx + ',' + cz;
  if (!w.chunks.has(key)) { w.chunks.set(key, new Chunk(cx, cz)); w.invalidateChunkCache?.(); }
  w.chunks.get(key).setVoxel(x - cx * 16, y, z - cz * 16, id);
};

/** Every block with `other` under it, over it and beside it on two axes, each trial alone in a 4 x 4 plot. */
function trials(other) {
  const w = flat(), side = Math.ceil(Math.sqrt(NAMES.length));
  NAMES.forEach(([, id], i) => {
    const x = (i % side) * 4 + 1, z = Math.floor(i / side) * 4 + 1, o = other ?? id;
    put(w, x, 40, z, id); put(w, x, 41, z, o); put(w, x + 1, 40, z, o); put(w, x, 40, z + 1, o);
    put(w, x, 50, z, o); put(w, x, 51, z, id);
  });
  return findCoplanar(w).pairs.filter((p) => p.area > 0.02);
}

for (const [label, other] of [['itself', null], ['leaves', BLOCKS.SPRUCE_LEAVES], ['glass', BLOCKS.GLASS], ['ice', BLOCKS.ICE], ['a stair', BLOCKS.OAK_STAIRS], ['a slab', BLOCKS.OAK_SLAB], ['stone', BLOCKS.STONE]]) {
  test(`no block shares a visible plane with ${label}`, () => {
    const pairs = trials(other);
    assert.deepEqual(pairs.map((p) => `${p.kinds} (${p.area.toFixed(2)} m2)`), []);
  });
}

test('snow on leaves draws one face there, the leaves\', and the snow keeps its top and sides', () => {
  const w = flat(); put(w, 5, 40, 5, BLOCKS.SPRUCE_LEAVES); put(w, 5, 41, 5, BLOCKS.SNOW_LAYER);
  const g = new ChunkMesher({ getFaceUVs: () => ({ u0: 0, v0: 0, u1: 1, v1: 1 }) }).meshChunk(w.getChunk(0, 0), w);
  assert.equal(g.transparentGeo.index.count / 6, 6, 'the leaves keep all of their faces');
  assert.equal(g.lightGeo.index.count / 6, 5, 'the snow loses only its underside');
});

test('alone in the air every see-through cube keeps all six faces, and two kinds that touch keep the one between them', () => {
  const mesh = (blocks) => { const w = flat(); blocks.forEach(([y, id]) => put(w, 5, y, 5, id)); return new ChunkMesher({ getFaceUVs: () => ({ u0: 0, v0: 0, u1: 1, v1: 1 }) }).meshChunk(w.getChunk(0, 0), w).transparentGeo.index.count / 6; };
  for (const id of [BLOCKS.GLASS, BLOCKS.ICE, BLOCKS.OAK_LEAVES, BLOCKS.SPRUCE_LEAVES]) assert.equal(mesh([[40, id]]), 6);
  for (const [a, b] of [[BLOCKS.GLASS, BLOCKS.ICE], [BLOCKS.OAK_LEAVES, BLOCKS.GLASS], [BLOCKS.OAK_LEAVES, BLOCKS.SPRUCE_LEAVES]]) assert.equal(mesh([[40, a], [41, b]]), 11);
});

test('the check sees two faces in one plane', () => {
  // A mesher that leaves out the rule: both faces drawn, as they were.
  const quad = (y, ny) => ({ attributes: { position: { array: new Float32Array([0, y, 0, 1, y, 0, 1, y, 1, 0, y, 1]) }, normal: { array: new Float32Array([0, ny, 0, 0, ny, 0, 0, ny, 0, 0, ny, 0]) } }, index: { array: [0, 1, 2, 0, 2, 3] } });
  const w = flat(); put(w, 0, 40, 0, BLOCKS.SPRUCE_LEAVES); put(w, 0, 41, 0, BLOCKS.SNOW_LAYER);
  const planted = { meshChunk: (c) => (c.cx === 0 && c.cz === 0 ? { transparentGeo: quad(41, 1), lightGeo: quad(41, -1) } : {}) };
  assert.deepEqual(findCoplanar(w, { mesher: planted }).pairs.map((p) => p.kinds), ['SNOW_LAYER | SPRUCE_LEAVES']);
});

test('a wall\'s boxes are cut to each other: every point of its top is drawn once, with the texel it had', () => {
  const g = createWallGeometry({ textures: { all: 'x' } }, { getFaceUVs: () => ({ u0: 0, v0: 0, u1: 1, v1: 1 }) });
  const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv, tops = [];
  for (let q = 0; q < p.count; q += 4) if (n.getY(q) > 0.9 && p.getY(q) > 0.99) { const v = [0, 1, 2, 3].map((i) => [p.getX(q + i), p.getZ(q + i), uv.getX(q + i)]); tops.push([0, 1, 2].map((k) => [Math.min(...v.map((c) => c[k])), Math.max(...v.map((c) => c[k]))])); }
  for (let x = 0.03; x < 1; x += 0.05) for (let z = 0.03; z < 1; z += 0.05) {
    const on = tops.filter(([a, b]) => x > a[0] && x < a[1] && z > b[0] && z < b[1]).length;
    assert.equal(on, (x > 0.25 && x < 0.75) || (z > 0.25 && z < 0.75) ? 1 : 0, `${x.toFixed(2)}, ${z.toFixed(2)}`);
  }
  // The rail along x runs its tile over the whole metre: its first quarter keeps the first quarter of the tile.
  const end = tops.find(([a]) => a[0] === 0 && a[1] < 0.3);
  assert.ok(end && Math.abs(end[2][0]) < 1e-6 && Math.abs(end[2][1] - 0.25) < 1e-6);
});
