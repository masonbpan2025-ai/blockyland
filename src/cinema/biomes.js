// A place's biome (the user, 2026-12-28, of episode 2's planted fields: "Adding biome is a good idea. Update the guideline to do so for all structures in future"; film/guides/SCENE_CONSISTENCY.md,
// section 2). dressBiome(stage, place) goes over the open ground round a structure, after the structure is built, and gives it the ground patches, plants, trees and rocks of its land, in the game's own blocks:
//   dressBiome(stage, { offset: [ox, oz], box: [x0, z0, x1, z1], biome: 'plains', seed: 1, trees: 12, story: STORY.place, keep: (x, z) => boolean, extra: ctx => {} })
// `story` is where the film's people, horses, props, lenses and lines of sight go (storyGround.js, measured on the clips by film/scripts/story-ground.mjs): no tree, rock or hay stands there, crown and all, and no plant grows
// before a low lens. It must be given: NO_STORY says no clip plays here. After dressing, `story-ground.mjs check` holds every block added against every block the story uses.
// Only natural ground is touched (GROUND below: grass, snow, sand, earth): a road, a floor, a field of wheat and a roof stay as they are, and no height a man stands on changes but under a rock or a trunk. `keep` names
// the cells that stay bare: where people stand and walk, under props, before a low lens. A plant is not ground: ask isPlant(id) in any test of what is solid. Call stage.world.light.relightAll() after (trees throw shade).
import { BLOCKS as B, BLOCK_DEFS } from '../blocks.js';
import { rand } from './claudeStage.js';

const NAMES = Object.fromEntries(Object.entries(B).map(([k, v]) => [v, k]));
/** A thing one walks through: a plant, moss or fallen leaves lying on the ground, a thin layer of snow. */
export const isPlant = id => !!id && id !== B.GRASS && (!!BLOCK_DEFS[id]?.plant || /(GRASS|FERN|BUSH|FLOWERS|CARPET|LITTER|PETALS|SNOW_LAYER|LILY_PAD)$/.test(NAMES[id] ?? ''));
export const smooth = (x, z, cell, seed) => { const gx = x / cell, gz = z / cell, ix = Math.floor(gx), iz = Math.floor(gz), s = t => t * t * (3 - 2 * t), u = s(gx - ix), v = s(gz - iz), c = (i, k) => rand(ix + i, iz + k, seed);
  return (c(0, 0) * (1 - u) + c(1, 0) * u) * (1 - v) + (c(0, 1) * (1 - u) + c(1, 1) * u) * v; };
const pick = (list, r) => { const sum = list.reduce((s, [, w]) => s + w, 0); let k = r * sum; for (const [id, w] of list) if ((k -= w) < 0) return id; return list.at(-1)[0]; };
const GROUND = new Set([B.GRASS, B.SNOW, B.SAND, B.RED_SAND, B.DIRT, B.COARSE_DIRT, B.PODZOL, B.ROOTED_DIRT, B.MUD, B.PACKED_MUD, B.MOSS_BLOCK]);
const GREENS = new Set([B.GRASS, B.SHORT_GRASS, B.TALL_GRASS, B.FERN, B.BUSH]);

/** ground: [block, weight] lists for the patches (`patch` the share of ground they take); plants: likewise, `cover` [between the clumps, in them]; rock: its stones; tree; tint: a factor on the plains' green. */
export const BIOMES = {
  plains: { patch: .16, ground: [[B.COARSE_DIRT, 5], [B.ROOTED_DIRT, 1], [B.MOSS_BLOCK, 0]], cover: [.05, .5], plants: [[B.SHORT_GRASS, 60], [B.FERN, 4], [B.BUSH, 3], [B.OXEYE_DAISY, 4], [B.DANDELION, 5], [B.CORNFLOWER, 4], [B.AZURE_BLUET, 4], [B.POPPY, 4]],
    rock: [[B.COBBLESTONE, 2], [B.MOSSY_COBBLESTONE, 3], [B.STONE, 2]], tree: 'oak', reeds: true },
  birchMeadow: { patch: .2, ground: [[B.COARSE_DIRT, 4], [B.PODZOL, 2], [B.MOSSY_COBBLESTONE, 1], [B.STONE, 1]], cover: [.07, .55], plants: [[B.SHORT_GRASS, 55], [B.FERN, 12], [B.BUSH, 4], [B.LILY_OF_THE_VALLEY, 4], [B.OXEYE_DAISY, 6], [B.ALLIUM, 3], [B.DANDELION, 4], [B.CORNFLOWER, 3]],
    rock: [[B.STONE, 5], [B.ANDESITE, 3], [B.MOSSY_COBBLESTONE, 4], [B.COBBLESTONE, 2]], outcrops: true, tree: 'birch', reeds: true },
  marsh: { patch: .2, ground: [[B.MOSS_BLOCK, 1], [B.PODZOL, 2], [B.COARSE_DIRT, 2], [B.PACKED_MUD, 2]], cover: [.05, .5], plants: [[B.SHORT_GRASS, 60], [B.FERN, 12], [B.BUSH, 3], [B.BLUE_ORCHID, 3], [B.AZURE_BLUET, 3]],
    rock: [[B.MOSSY_COBBLESTONE, 4], [B.STONE, 1]], tree: 'oak', reeds: true, pads: .1, tint: [.95, .84, .8] },
  savanna: { patch: .3, ground: [[B.COARSE_DIRT, 7], [B.SAND, 2], [B.PACKED_MUD, 2]], cover: [.06, .5], plants: [[B.SHORT_DRY_GRASS, 28], [B.TALL_DRY_GRASS, 14], [B.SHORT_GRASS, 34], [B.DEAD_BUSH, 5], [B.BUSH, 3]],
    rock: [[B.SANDSTONE, 4], [B.CUT_SANDSTONE, 1], [B.COBBLESTONE, 1]], tree: 'acacia', reeds: true, tint: [1.55, .92, 1] },
  snowyTaiga: { patch: .17, ground: [[B.PODZOL, 4], [B.COARSE_DIRT, 4]], cover: [.012, .17], plants: [[B.FERN, 9], [B.DEAD_BUSH, 6], [B.SWEET_BERRY_BUSH, 3], [B.SHORT_DRY_GRASS, 5]],
    rock: [[B.STONE, 4], [B.ANDESITE, 3], [B.COBBLESTONE, 2]], cap: B.SNOW_LAYER, outcrops: true, tree: 'spruce', ice: true, tint: [.8, .68, 1.25] },
};

export function dressBiome(stage, { offset: [ox, oz], box: [x0, z0, x1, z1], biome, seed = 1, trees = 0, rocks = 0, story, keep = () => false, top = 40, extra = null }) {
  if (!story?.solid || !story?.plant) throw new Error(`dressBiome: give \`story\`, the ground the clips use (bake it with film/scripts/story-ground.mjs), or NO_STORY of storyGround.js where no clip plays`);
  const S = BIOMES[biome]; if (!S) throw new Error(`no biome ${biome}`);
  const get = (x, y, z) => stage.world.getVoxel(x + ox, y, z + oz), put = (x, y, z, id) => stage.put(x + ox, y, z + oz, id);
  // the open ground: a column's highest block that is not a plant; one with a roof, a wall or a crown over it is not open
  const W = x1 - x0 + 1, H = new Int16Array(W * (z1 - z0 + 1)).fill(-1), at = (x, z) => (x < x0 || x > x1 || z < z0 || z > z1 ? -1 : H[(z - z0) * W + x - x0]);
  for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) { let y = top; while (y > 0) { const id = get(x, y, z); if (id && !isPlant(id)) break; y--; } H[(z - z0) * W + x - x0] = y; }
  // earth that was bare before is a track, trodden: nothing grows on it
  const trodden = new Set(); for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) { const y = at(x, z); if (y > 0 && [B.COARSE_DIRT, B.PACKED_MUD, B.ROOTED_DIRT].includes(get(x, y, z))) trodden.add((z - z0) * W + x - x0); }
  const worn = (x, z) => trodden.has((z - z0) * W + x - x0);
  const open = (x, z) => { const y = at(x, z); return y > 0 && GROUND.has(get(x, y, z)) && !keep(x, z) && !worn(x, z); };
  const free = (x, z, r) => { for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (story.solid(x + a, z + b)) return false; return true; };
  const clear = (x, z, r) => { if (!free(x, z, r)) return false; const y = at(x, z); for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (!open(x + a, z + b) || Math.abs(at(x + a, z + b) - y) > 2) return false; return true; };
  const bare = (x, y, z) => { const id = get(x, y, z); return id === B.AIR || isPlant(id); };
  const ctx = { get, put, at, open, clear, free, bare, rand, smooth, B };

  // the ground: patches of other earth, the water's banks, stone where the land steps down
  const byWater = (x, z, r = 1) => { const y = at(x, z); for (const [a, b] of [[r, 0], [-r, 0], [0, r], [0, -r]]) { const h = at(x + a, z + b); if (h > 0 && h <= y && get(x + a, h, z + b) === B.WATER) return true; } return false; };
  for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) if (open(x, z)) {
    const y = at(x, z), n = smooth(x, z, 9, seed + 1) * .65 + smooth(x, z, 3.2, seed + 2) * .35, edge = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => at(x + a, z + b) > 0 && at(x + a, z + b) < y);
    if (S.outcrops && edge && smooth(x, z, 6, seed + 3) > .56 && rand(x, z, seed + 4) < .8) { put(x, y, z, pick(S.rock, rand(x, z, seed + 5))); if (get(x, y - 1, z) !== B.AIR) put(x, y - 1, z, pick(S.rock, rand(x, z, seed + 6))); }
    else if (n > 1 - .5 * S.patch - .22 && rand(x, z, seed + 7) < .82) { const id = pick(S.ground, rand(x, z, seed + 8) * .5 + smooth(x, z, 5, seed + 9) * .5); put(x, y, z, id); }
  }
  // rocks: a few stones lying together, the snow on them where it is winter
  for (let k = 0, n = 0; k < rocks * 12 && n < rocks; k++) { const x = x0 + 3 + Math.floor(rand(k, seed, 11) * (W - 6)), z = z0 + 3 + Math.floor(rand(k, seed, 12) * (z1 - z0 - 5)); if (!clear(x, z, 2)) continue; n++;
    const big = rand(k, seed, 13); for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const d = Math.hypot(a, b * 1.3) + rand(x + a, z + b, 14) * 1.1; if (d > 1.2 + big * 1.1) continue;
      const y = at(x + a, z + b), h = d < .7 + big * .6 ? 2 : 1; for (let q = 1; q <= h; q++) put(x + a, y + q, z + b, pick(S.rock, rand(x + a, z + b, 15 + q))); if (S.cap) put(x + a, y + h + 1, z + b, S.cap); H[(z + b - z0) * W + x + a - x0] = -1; } }
  // trees: well apart, off the roads, in groves; where the story leaves too little of the groves, the rest stand wherever there is room
  const spots = []; for (let k = 0; k < trees * 120 && spots.length < trees; k++) { const x = x0 + 5 + Math.floor(rand(k, seed, 21) * (W - 10)), z = z0 + 5 + Math.floor(rand(k, seed, 22) * (z1 - z0 - 9));
    if ((k < trees * 40 && smooth(x, z, 22, seed + 23) < .42) || !clear(x, z, 3) || !free(x, z, REACH[S.tree]) || spots.some(([a, b]) => Math.hypot(a - x, b - z) < 5)) continue; spots.push([x, z]); TREES[S.tree](ctx, x, at(x, z) + 1, z, rand(x, z, 24), S.cap); H[(z - z0) * W + x - x0] = -1; }
  // the plants: thick in the middle of a clump, next to none between; reeds and tufts along the water; pads on it
  for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
    const y = at(x, z); if (y < 1 || keep(x, z) || story.plant(x, z) || worn(x, z) || get(x, y + 1, z) !== B.AIR) continue; const id = get(x, y, z), r = rand(x, z, seed + 31);
    if (id === B.WATER) { if (S.pads && r < S.pads * Math.max(0, smooth(x, z, 7, seed + 32) - .45) * 6 && get(x, y - 3, z) !== B.WATER) put(x, y + 1, z, B.LILY_PAD); if (S.ice && r < 2) put(x, y, z, B.ICE); continue; }
    if (!GROUND.has(id) && id !== B.MOSSY_COBBLESTONE) continue;
    if (S.reeds && byWater(x, z) && r < .55) { const q = rand(x, z, seed + 33); if (q < .5 && !story.solid(x, z)) for (let k = 1; k <= 1 + Math.floor(q * 5); k++) put(x, y + k, z, B.SUGAR_CANE); else put(x, y + 1, z, B.SHORT_GRASS); continue; }
    const c = Math.min(1, Math.max(0, (smooth(x, z, 6, seed + 34) * .6 + smooth(x, z, 2.6, seed + 35) * .4 - .4) / .22));
    if (r < S.cover[0] + (S.cover[1] - S.cover[0]) * c * c) put(x, y + 1, z, pick(S.plants, rand(x, z, seed + 36)));
  }
  extra?.(ctx);
  if (S.tint) { const was = stage.world.plantTint; stage.world.plantTint = (x, z, id) => (x >= x0 + ox && x <= x1 + ox && z >= z0 + oz && z <= z1 + oz ? (GREENS.has(id) ? S.tint : null) : was?.(x, z, id) ?? null); }
  return { trees: spots.length };
}

const crown = (c, x, y, z, r, id, q = .12) => { for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) { const d = Math.hypot(a, b); if (d > r + .35 || (d > r - .4 && c.rand(x + a, z + b, 50 + y) < q * 3) || !c.bare(x + a, y, z + b)) continue; c.put(x + a, y, z + b, id); } };
/** How far a tree's crown reaches from its trunk. */
const REACH = { oak: 3, birch: 2, spruce: 3, acacia: 5 };
/** The trees, as the game grows them: a trunk at (x, z) from y up, r 0..1 its size. */
export const TREES = {
  oak(c, x, y, z, r) { const h = 4 + Math.floor(r * 3); crown(c, x, y + h - 2, z, 2, c.B.OAK_LEAVES); crown(c, x, y + h - 1, z, r > .6 ? 3 : 2, c.B.OAK_LEAVES); crown(c, x, y + h, z, 2, c.B.OAK_LEAVES); crown(c, x, y + h + 1, z, 1, c.B.OAK_LEAVES); for (let k = 0; k < h; k++) c.put(x, y + k, z, c.B.OAK_LOG); },
  birch(c, x, y, z, r) { const h = 5 + Math.floor(r * 3); for (const [d, s] of [[-2, 2], [-1, 2], [0, 1], [1, 1]]) crown(c, x, y + h + d, z, s, c.B.BIRCH_LEAVES); for (let k = 0; k < h; k++) c.put(x, y + k, z, c.B.BIRCH_LOG); },
  spruce(c, x, y, z, r, cap) { const h = 7 + Math.floor(r * 5); for (let k = 2, s = 0; k <= h; k++) { const up = h - k; s = up === 0 ? 0 : 1 + ((up - 1) % 3) + (up > 6 ? 1 : 0); s = Math.min(3, s); crown(c, x, y + k, z, s, c.B.SPRUCE_LEAVES, .06); }
    c.put(x, y + h, z, c.B.SPRUCE_LEAVES); for (let k = 0; k < h; k++) c.put(x, y + k, z, c.B.SPRUCE_LOG);
    if (cap) for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) for (let k = h; k >= 2; k--) if (c.get(x + a, y + k, z + b) === c.B.SPRUCE_LEAVES) { if (c.get(x + a, y + k + 1, z + b) === 0 && c.rand(x + a, z + b, 61) < .75) c.put(x + a, y + k + 1, z + b, cap); break; } },
  acacia(c, x, y, z, r) { const h = 4 + Math.floor(r * 2), [dx, dz] = [[1, 0], [-1, 0], [0, 1], [0, -1]][Math.floor(r * 97) % 4]; crown(c, x + 2 * dx, y + h + 1, z + 2 * dz, 3, c.B.ACACIA_LEAVES); crown(c, x + 2 * dx, y + h + 2, z + 2 * dz, 1, c.B.ACACIA_LEAVES);
    for (let k = 0; k < h; k++) c.put(x, y + k, z, c.B.ACACIA_LOG); c.put(x + dx, y + h - 1, z + dz, c.B.ACACIA_LOG); c.put(x + dx, y + h, z + dz, c.B.ACACIA_LOG); c.put(x + 2 * dx, y + h + 1, z + 2 * dz, c.B.ACACIA_LOG); },
};
