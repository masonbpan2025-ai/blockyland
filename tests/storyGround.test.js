// A biome never stands in the story's way (src/cinema/biomes.js, storyGround.js; film/scripts/story-ground.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import { World, Chunk } from '../src/world.js';
import { BLOCKS as B } from '../src/blocks.js';
import { BIOMES, dressBiome } from '../src/cinema/biomes.js';
import { NO_STORY, storyGround } from '../src/cinema/storyGround.js';
import { bakePlace, gather, inTheWay } from '../film/scripts/storyGroundLib.mjs';

const PLACE = { offset: [100, 200], box: [-40, -40, 39, 39] };
function land(ground = B.GRASS) {
  const world = new World(1, 'plains'); world.generationMode = 'authored'; world.structures = null;
  const put = (x, y, z, id) => { const cx = Math.floor(x / 16), cz = Math.floor(z / 16), k = `${cx},${cz}`; if (!world.chunks.has(k)) { world.chunks.set(k, new Chunk(cx, cz)); world.invalidateChunkCache?.(); } world.chunks.get(k).setVoxel(x - cx * 16, y, z - cz * 16, id); };
  for (let x = -48; x < 48; x++) for (let z = -48; z < 48; z++) for (const y of [2, 3]) put(x + 100, y, z + 200, ground);
  return { world, put };
}
/** Riders charging along a bending path, 3 blocks high, and a low lens looking at them along the ground. */
const body = [], sight = [];
for (let t = -40; t < 40; t++) for (const lane of [-9, 0, 9]) for (let y = 4; y < 7; y++) body.push([`${100 + t},${y},${200 + lane + Math.round(6 * Math.sin(t / 9))}`, 3, 'rider']);
for (let k = 0; k < 20; k++) sight.push([`${100 + k},4,${200 + 22 - k}`, 30]);
const rec = gather({ 7: { body, lens: [['100,4,223', 40]], sight } });
const dress = (biome, story) => { const s = land(biome === 'snowyTaiga' ? B.SNOW : B.GRASS); const { trees } = dressBiome(s, { ...PLACE, biome, seed: 5, trees: 30, rocks: 14, story }); return { world: s.world, trees }; };

for (const biome of Object.keys(BIOMES)) test(`${biome}: with the clips' map its trees and rocks leave the path, the lens and the line of sight free`, () => {
  const plain = land(biome === 'snowyTaiga' ? B.SNOW : B.GRASS).world, map = storyGround(bakePlace(plain, PLACE, rec)), { world, trees } = dress(biome, map);
  assert.deepEqual(inTheWay(plain, world, { field: PLACE }, rec).slice(0, 3), []);
  assert.ok(trees >= 1, 'trees still stand where the story does not go');
  for (let k = 0; k < 20; k++) assert.equal(world.getVoxel(100 + k, 4, 222 - k), 0, 'no plant on the line of sight along the ground');
});

test('without the map the check finds the trees in the riders\' way, and names the clip', () => {
  const hits = inTheWay(land().world, dress('plains', NO_STORY).world, { field: PLACE }, rec);
  assert.ok(hits.length > 5);
  assert.ok(hits.some((h) => h.place === 'field' && h.who === 'rider' && h.clips.includes('7') && /LOG|LEAVES/.test(h.block)));
});

test('dressBiome will not run without being told where the story goes', () => {
  assert.throws(() => dressBiome(land(), { ...PLACE, biome: 'plains' }), /story/);
});
