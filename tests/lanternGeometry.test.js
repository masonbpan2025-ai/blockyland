// A lantern's picture is a sheet: every face must show its own part of it, and none an empty one.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import sharp from 'sharp';
import { BLOCKS, BLOCK_DEFS } from '../src/blocks.js';
import { createModelGeometry } from '../src/blockModels.js';
import { ChunkMesher } from '../src/mesher.js';
import { World, Chunk } from '../src/world.js';

const whole = { getFaceUVs: () => ({ u0: 0, v0: 0, u1: 1, v1: 1 }) };
const LANTERNS = Object.values(BLOCK_DEFS).filter((d) => /(^|Soul |Copper )Lantern$/.test(d?.name ?? ''));

/** The geometry's triangle pairs as faces: their picture's rectangle and their box in the block, in pixels. */
function faces(geo) {
  const { position: p, uv, normal: n } = geo.attributes, out = [];
  for (let i = 0; i < p.count; i += 6) {
    const at = [0, 1, 2, 3, 4, 5].map((k) => i + k), span = (f) => { const v = at.map(f); return [Math.min(...v), Math.max(...v)].map((x) => Math.round(x * 1600) / 100); };
    out.push({ u: span((k) => uv.getX(k)), v: span((k) => 1 - uv.getY(k)), y: span((k) => p.getY(k)), ny: Math.round(n.getY(i)), flat: Math.abs(n.getX(i)) < .9 && Math.abs(n.getZ(i)) < .9 && Math.abs(n.getY(i)) < .9 });
  }
  return out;
}

test('every lantern takes its shape and its own picture', () => {
  assert.ok(LANTERNS.length >= 10, `${LANTERNS.length} lanterns`);
  for (const def of LANTERNS) { assert.ok(def.model?.sheet && def.model.hung, def.name); assert.match(def.textures.all, /lantern\.png$/, def.name); }
});

test('each face of a lantern shows its part of the sheet, as vanilla lays it out, standing and hung', () => {
  for (const hanging of [false, true]) {
    const all = faces(createModelGeometry(BLOCK_DEFS[BLOCKS.LANTERN], whole, { hanging })), up = hanging ? 1 : 0;
    assert.equal(all.length, 14);
    const sides = all.slice(0, 6).filter((f) => f.ny === 0); assert.equal(sides.length, 4);
    for (const f of sides) assert.deepEqual([f.u, f.v, f.y], [[0, 6], [2, 9], [up, 7 + up]]);
    for (const f of all.slice(6, 12).filter((x) => x.ny === 0)) assert.deepEqual([f.u, f.v], [[1, 5], [0, 2]]);
    const chain = all.slice(12); for (const f of chain) { assert.ok(f.flat); assert.deepEqual(f.u, [11, 14]); }
    assert.equal(Math.max(...chain.map((f) => f.y[1])), hanging ? 16 : 11); // a hung one reaches the block over it
  }
});

test('no face of the lantern\'s body or cap shows an empty part of the picture', async () => {
  for (const file of new Set(LANTERNS.map((d) => d.textures.all))) {
    const { data, info } = await sharp(readFileSync(`public/assets/blocks/${file}`)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    for (const f of faces(createModelGeometry(LANTERNS[0], whole)).slice(0, 12)) {
      let full = 0, all = 0; for (let y = f.v[0]; y < f.v[1]; y++) for (let x = f.u[0]; x < f.u[1]; x++) { all++; if (data[(y * info.width + x) * 4 + 3] > 0) full++; }
      assert.ok(full / all > .9, `${file}: ${full} of ${all} at ${f.u} ${f.v}`);
    }
  }
});

test('in the world a lantern stands on a floor and hangs under a block', () => {
  const world = new World(), chunk = new Chunk(0, 0); world.chunks.set('0,0', chunk); const seen = [];
  world.setVoxel(3, 4, 8, BLOCKS.STONE); world.setVoxel(3, 5, 8, BLOCKS.LANTERN);
  world.setVoxel(6, 7, 8, BLOCKS.STONE); world.setVoxel(6, 6, 8, BLOCKS.LANTERN);
  world.setVoxel(9, 4, 8, BLOCKS.STONE); world.setVoxel(9, 5, 8, BLOCKS.LANTERN); world.setVoxel(9, 6, 8, BLOCKS.STONE);
  const mesher = new ChunkMesher(whole), shaped = mesher.shapedGeometry.bind(mesher);
  mesher.shapedGeometry = (id, state) => { if (id === BLOCKS.LANTERN) seen.push(Boolean(state.hanging)); return shaped(id, state); };
  mesher.meshChunk(chunk, world);
  assert.deepEqual(seen.sort(), [false, false, true]);
});
