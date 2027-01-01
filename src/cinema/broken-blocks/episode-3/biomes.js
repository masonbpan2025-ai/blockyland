// Episode 3's places in their biomes (the user, 2026-12-28: "Adding biome is a good idea [...] Change the structure.html for epsidoe 3 as well following this new guide"): cinema/biomes.js over the open ground of each.
// On the structure page (structures.js). The clips keep their plain ground until they ask for it (buildWorld({ biome: true })): their men's marks and low lenses must first be held against the plants, trees and rocks.
import { BLOCKS as B } from '../../../blocks.js';
import { dressBiome } from '../../biomes.js';
import { STORY } from './storyGround.js';   // where the clips' people, horses, props and lenses go: measured, never typed

const road = w => (x, z) => Math.abs(z) <= w;
export const PLACE_BIOMES = {
  yan: { biome: 'snowyTaiga', seed: 300, trees: 34, rocks: 11, keep: (x, z) => x >= 42 && x <= 114 && z >= -132 && z <= -54 },
  yanBorder: { biome: 'snowyTaiga', seed: 310, trees: 34, rocks: 12, keep: (x, z) => Math.abs(z) <= 2 || Math.hypot(x, z - 4) < 4 },
  // the farmland of the plains: the lanes and the square stay trodden; hay by the houses, turf between the square's stones
  westmarch: { biome: 'plains', seed: 320, trees: 12, rocks: 5, keep: road(3), extra: ({ put, get, open, clear, rand, at }) => {
    for (let x = -10; x <= 10; x++) for (let z = -10; z <= 10; z++) { const r = rand(x, z, 321); if (get(x, 3, z) === B.COBBLESTONE) put(x, 3, z, r < .16 ? B.MOSSY_COBBLESTONE : r < .22 ? B.GRAVEL : r < .3 ? B.STONE : B.COBBLESTONE); }
    for (let k = 0, n = 0; k < 400 && n < 7; k++) { const x = -37 + Math.floor(rand(k, 322) * 74), z = -29 + Math.floor(rand(k, 323) * 58); if (Math.abs(z) < 7 || !clear(x, z, 1)) continue; n++; for (const [a, b, h] of [[0, 0, 2], [1, 0, 1], [0, 1, 1]]) for (let q = 0; q < h; q++) put(x + a, at(x, z) + 1 + q, z + b, B.HAY_BLOCK); } } },
  stonehill: { biome: 'birchMeadow', seed: 330, trees: 22, rocks: 12, keep: (x, z) => Math.abs(z) <= 2 && x >= 0 },
  reedford: { biome: 'marsh', seed: 340, trees: 0, rocks: 0 },
  // sun-baked grass and acacias round the bluff; its two lower terraces weathered, with earth and dry tufts in their joints; the plaza and the steps swept clean
  suncrown: { biome: 'savanna', seed: 350, trees: 13, rocks: 7, keep: (x, z) => Math.abs(x) <= 6 && z > 10, extra: ({ put, get, at, rand, smooth }) => {
    for (let x = -30; x <= 30; x++) for (let z = -30; z <= 30; z++) { const d = Math.hypot(x, z), y = at(x, z); if (d <= 16 || d > 30 || (Math.abs(x) <= 6 && z > 10) || get(x, y, z) !== B.SMOOTH_SANDSTONE) continue;
      const n = smooth(x, z, 4, 351), r = rand(x, z, 352), foot = d < 18.5 || (d > 22 && d < 24.5); if (n > (foot ? .5 : .74)) { put(x, y, z, r < .5 ? B.COARSE_DIRT : B.SAND); if (rand(x, z, 353) < .5) put(x, y + 1, z, r < .35 ? B.TALL_DRY_GRASS : r < .75 ? B.SHORT_DRY_GRASS : r < .9 ? B.SHORT_GRASS : B.DEAD_BUSH); }
      else if (r < .16) put(x, y, z, r < .1 ? B.SANDSTONE : B.CUT_SANDSTONE); } } },
};
/** Dress the places of this stage's world; `places`: PLACES3's (offset, box). */
export function dressPlaces(stage, places, names = Object.keys(PLACE_BIOMES)) {
  for (const n of names) { const { offset, box } = places[n]; dressBiome(stage, { offset, box, story: STORY[n], ...PLACE_BIOMES[n] }); }
  stage.world.light?.relightAll?.();
}
