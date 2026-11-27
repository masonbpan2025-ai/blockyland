// The sets of The Age of Broken Blocks, episode 1, all in one authored world (ground level y = 4). The Hallowed
// Citadel in the middle, the Great Beacon on its peak to the north-west, and the five realms round them, each in its
// own land and its own blocks (from the series' concept art). Coordinates of everything the film blocks are in SITES.
//   citadel  the Hallowed Citadel: stone walls with a gate between two towers (south), a moat and its bridge, the
//            avenue, red-roofed houses, the forum with the throne under its canopy, the palace front, the garden with
//            its fountain (east); the field south of the moat where the armies arrive and the siege is fought
//   peak     the Great Beacon on its mountain (north-west): a tower, the beacon on an iron base, the keeper's hut
//   qin      the Redstone Legion (west): badlands of banded terracotta, mesas, lava, a blackstone fortress wall
//   chu      the Bog-Benders (south-west): a mangrove swamp, a stilt fortress of mossy brick, a dock, a watchtower
//   ash      the Ashen March (far south-west): basalt and ash, dead trees, the obsidian door to the void
//   jin      the Grand Citadel of Jin (north): plains, a stone keep with copper battlements, the smithies
//   yan      the Frost-Iron Vigil (north-east): snow, spruce, peaks, an ice-and-deepslate keep
//   qi       the Gilded Maritime (east): a sandstone port with arches, piers, a lighthouse, the sea, Lord Florin's villa
import * as T from 'three';
import { BLOCKS as B } from '../blocks.js';
import { rand } from './claudeStage.js';
import { part, glowBox, shade, canvasTexture } from './ironFigure.js';

export const G0 = 4;
export const SITES = {
  citadel: { wall: [-20, -14, 76, 78], gate: [29, 77], throne: [29, 1], forum: [29, 14], palace: [29, -8], garden: [58, 6], fountain: [58, 8], couch: [58, -2], moat: 81 },
  peak: { top: [-82, -82] },
  qin: { wall: [-100, -6, -68, -4], gate: [-84, -5], field: [-84, 4], tower: [-84, -5] },
  chu: { deck: [-84, 40], dock: [-70, 39], tower: [-64, 39] },
  ash: { door: [-84, 110], camp: [-84, 98] },
  jin: { keep: [10, -84], yard: [10, -73], tower: [10, -84] },
  yan: { keep: [96, -70], rampart: [96, -61], tower: [96, -72] },
  qi: { quay: [101, 36], lighthouse: [114, 26], villa: [90, 78], tower: [114, 26] },
  field: [29, 100],
};

const PASS = new Set([B.TORCH, B.WALL_TORCH, B.SHORT_GRASS, B.TALL_GRASS, B.POPPY, B.DANDELION, B.LANTERN, B.OAK_LEAVES, B.SPRUCE_LEAVES, B.CHERRY_LEAVES, B.MANGROVE_LEAVES, B.BIRCH_LEAVES, B.LILY_PAD, B.PINK_PETALS, B.OAK_FENCE, B.DARK_OAK_FENCE, B.VINE, B.DEAD_BUSH, B.WHEAT, B.SNOW_LAYER].filter(Boolean));

/** Height of the land above G0 at (x, z): the beacon's mountain, the northern peaks, a knoll for the villa; flat on the sets. */
export function landHeight(x, z) {
  const [px, pz] = SITES.peak.top, d = Math.hypot(x - px, z - pz);
  let h = 30 * Math.exp(-(d * d) / (2 * 21 * 21)) + 8 * Math.exp(-((x - px - 6) ** 2 + (z - pz + 22) ** 2) / (2 * 14 * 14));
  for (const [hx, hz, r, hh] of [[122, -106, 16, 30], [86, -112, 13, 22], [126, -60, 11, 16], [62, -110, 9, 12]]) { const e = Math.hypot(x - hx, z - hz); h = Math.max(h, hh * Math.exp(-(e * e) / (2 * r * r))); }
  // the sets are flat
  const flat = [[-24, -18, 80, 127], [-112, -48, -54, 84], [-112, 86, -46, 127], [-40, -100, 58, -50], [80, -86, 112, -50], [80, -36, 127, 127]];
  if (flat.some(([x0, z0, x1, z1]) => x >= x0 && x <= x1 && z >= z0 && z <= z1)) h = Math.min(h, 0);
  return Math.max(0, Math.round(h));
}
/** Which land a column belongs to (the ground's blocks). */
export function landAt(x, z) {
  if (x >= 102 && z > -36) return 'sea';
  if (x >= 80 && z > -36) return 'qi';
  if (x >= 60 && z <= -36) return 'yan';
  if (x < -54 && z > 84) return 'ash';
  if (x < -54 && z > 14) return 'chu';
  if (x < -54 && z > -50) return 'qin';
  if (x > -44 && x < 60 && z < -46) return 'jin';
  return 'plain';
}

export function buildSets(stage) {
  const { put, fill, world } = stage;
  const groundAt = (x, z) => {
    const fx = Math.floor(x), fz = Math.floor(z);
    let y = G0 - 1; while (y < 80) { const id = world.getVoxel(fx, y, fz); if (!id || id === B.AIR || PASS.has(id) || id === B.WATER) break; y++; }
    return Math.max(G0, y);
  };
  const box = (x0, y0, z0, x1, y1, z1, id) => fill(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1), Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1), id);
  const at = (x, z) => G0 + landHeight(x, z);

  // ---------------------------------------------------------------- the land
  const TERRA = [B.TERRACOTTA, B.ORANGE_TERRACOTTA, B.RED_TERRACOTTA, B.BROWN_TERRACOTTA, B.YELLOW_TERRACOTTA, B.WHITE_TERRACOTTA, B.LIGHT_GRAY_TERRACOTTA];
  for (let x = -112; x < 128; x++) for (let z = -112; z < 128; z++) {
    const h = landHeight(x, z), top = G0 - 1 + h, land = landAt(x, z), r = rand(x, z, 1);
    for (let y = 0; y < top - 2; y++) put(x, y, z, B.STONE);
    const sub = land === 'qi' || land === 'sea' ? B.SAND : land === 'qin' ? B.RED_SAND : land === 'ash' ? B.BLACKSTONE : B.DIRT;
    for (let y = Math.max(0, top - 2); y < top; y++) put(x, y, z, sub);
    let surf = B.GRASS;
    if (land === 'qin') surf = r < .55 ? B.RED_SAND : r < .8 ? B.ORANGE_TERRACOTTA : B.TERRACOTTA;
    if (land === 'qi') surf = r < .9 ? B.SAND : B.SANDSTONE;
    if (land === 'ash') surf = r < .4 ? B.BASALT : r < .7 ? B.BLACKSTONE : r < .85 ? B.GRAVEL : B.SOUL_SAND;
    if (land === 'yan' || (h > 12 && x > 40)) surf = B.SNOW;
    if (land === 'chu') surf = r < .3 ? B.MUD : r < .4 ? B.MOSS_BLOCK : B.GRASS;
    if (land === 'plain' && h > 20) surf = r < .5 ? B.STONE : r < .7 ? B.ANDESITE : B.GRASS;
    if (land === 'sea') { put(x, top - 3, z, B.SAND); put(x, top - 2, z, B.WATER); put(x, top - 1, z, B.WATER); put(x, top, z, B.WATER); continue; }
    put(x, top, z, surf);
    if (surf === B.GRASS && h < 16 && rand(x, z, 3) < .09) put(x, top + 1, z, rand(x, z, 4) < .8 ? B.SHORT_GRASS : rand(x, z, 5) < .5 ? B.POPPY : B.DANDELION);
    if (land === 'ash' && rand(x, z, 3) < .03) put(x, top + 1, z, B.DEAD_BUSH ?? B.AIR);
  }
  // Chu's swamp water: shallow pools between the trees
  for (let x = -112; x < -54; x++) for (let z = 15; z < 84; z++) {
    const n = Math.sin(x * .21) + Math.cos(z * .17) + Math.sin((x + z) * .11) + rand(x, z, 8) * .6;
    if (n > .55 && !(x > -95 && x < -60 && z > 30 && z < 50)) { put(x, G0 - 1, z, B.WATER); put(x, G0 - 2, z, B.MUD); put(x, G0, z, rand(x, z, 9) < .06 ? B.LILY_PAD : B.AIR); }
  }

  // ---------------------------------------------------------------- helpers
  /** A hip roof over x0..x1, z0..z1 from y up, with an overhang and a ridge. */
  function roof(x0, z0, x1, z1, y, { oh = 1, tile = B.BRICKS, ridge = B.RED_TERRACOTTA, under = B.DARK_OAK_PLANKS } = {}) {
    let a = x0 - oh, b = x1 + oh, c = z0 - oh, d = z1 + oh, k = 0;
    while (a <= b && c <= d) {
      box(a, y + k, c, b, y + k, d, k === 0 ? under : tile);
      if (k === 0) { box(a, y, c, b, y, c, tile); box(a, y, d, b, y, d, tile); box(a, y, c, a, y, d, tile); box(b, y, c, b, y, d, tile); }
      if (b - a <= 1 || d - c <= 1) { if (b - a > 1) box(a, y + k + 1, c, b, y + k + 1, c, ridge); else if (d - c > 1) box(a, y + k + 1, c, a, y + k + 1, d, ridge); break; }
      a++; b--; c++; d--; k++;
    }
  }
  /** A walled box with a floor and an open inside; door on `door` side. */
  function shell(x0, z0, x1, z1, y, h, wall, { door, doorW = 1, floor, windows } = {}) {
    box(x0, y, z0, x1, y + h - 1, z1, wall); box(x0 + 1, y, z0 + 1, x1 - 1, y + h - 1, z1 - 1, B.AIR);
    if (floor) box(x0, y - 1, z0, x1, y - 1, z1, floor);
    const mx = Math.round((x0 + x1) / 2), mz = Math.round((z0 + z1) / 2), dh = Math.min(h - 2, 3);
    if (door === 'south') box(mx - doorW, y, z1, mx + doorW, y + dh, z1, B.AIR);
    if (door === 'north') box(mx - doorW, y, z0, mx + doorW, y + dh, z0, B.AIR);
    if (door === 'east') box(x1, y, mz - doorW, x1, y + dh, mz + doorW, B.AIR);
    if (door === 'west') box(x0, y, mz - doorW, x0, y + dh, mz + doorW, B.AIR);
    if (windows) { for (let x = x0 + 2; x < x1 - 1; x += 3) for (const z of [z0, z1]) put(x, y + 2, z, windows); for (let z = z0 + 2; z < z1 - 1; z += 3) for (const x of [x0, x1]) put(x, y + 2, z, windows); }
  }
  const crenel = (x0, z0, x1, z1, y, id) => { for (let x = x0; x <= x1; x += 2) { put(x, y, z0, id); put(x, y, z1, id); } for (let z = z0; z <= z1; z += 2) { put(x0, y, z, id); put(x1, y, z, id); } };
  function tree(x, z, kind = 'oak') {
    const y0 = groundAt(x, z), logs = { oak: B.OAK_LOG, pine: B.SPRUCE_LOG, cherry: B.CHERRY_LOG, mangrove: B.MANGROVE_LOG, dead: B.DARK_OAK_LOG }[kind], leaves = { oak: B.OAK_LEAVES, pine: B.SPRUCE_LEAVES, cherry: B.CHERRY_LEAVES, mangrove: B.MANGROVE_LEAVES }[kind];
    const ht = kind === 'pine' ? 6 + Math.floor(rand(x, z, 7) * 5) : kind === 'mangrove' ? 7 + Math.floor(rand(x, z, 7) * 3) : 4 + Math.floor(rand(x, z, 7) * 2);
    if (kind === 'mangrove') for (const [dx, dz] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) box(x + dx, y0 - 1, z + dz, x + dx, y0 + 1, z + dz, B.MANGROVE_ROOTS);
    box(x, y0, z, x, y0 + ht, z, logs);
    if (kind === 'dead') { put(x + 1, y0 + ht - 1, z, logs); put(x - 1, y0 + ht - 2, z, logs); return; }
    if (kind === 'pine') {
      for (let k = 0; k < ht - 1; k++) { const r = Math.max(0, Math.floor((ht - k) / 2.6)); for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) if (Math.abs(dx) + Math.abs(dz) <= r + (k % 2) && (dx || dz)) { put(x + dx, y0 + 2 + k, z + dz, leaves); if (landAt(x, z) === 'yan' && rand(x + dx, z + dz, k) < .5) put(x + dx, y0 + 3 + k, z + dz, B.SNOW_LAYER ?? leaves); } }
      put(x, y0 + ht + 1, z, leaves); return;
    }
    const R = kind === 'mangrove' ? 3 : 2;
    for (let dx = -R; dx <= R; dx++) for (let dz = -R; dz <= R; dz++) for (let dy = -1; dy <= 2; dy++) if (Math.abs(dx) + Math.abs(dz) + Math.max(0, dy) <= R + 1 && rand(x + dx, z + dz, dy + 9) > .15) put(x + dx, y0 + ht + dy, z + dz, leaves);
    if (kind === 'mangrove') for (let dx = -R; dx <= R; dx += 2) for (let dz = -R; dz <= R; dz += 2) if ((dx || dz) && rand(x + dx, z + dz, 4) < .6) box(x + dx, y0 + ht - 4, z + dz, x + dx, y0 + ht - 2, z + dz, B.VINE ?? leaves);
  }
  /** A beacon on an iron base at (x, y, z) (y: the floor it stands on): a 3 × 3 of iron, the beacon block on it. */
  const beaconBase = (x, y, z) => { box(x - 1, y, z - 1, x + 1, y, z + 1, B.IRON_BLOCK); put(x, y + 1, z, B.BEACON); return y + 2; };

  // ---------------------------------------------------------------- the Hallowed Citadel
  const W = { x0: -20, z0: -14, x1: 76, z1: 78, h: 10 }, [gx] = SITES.citadel.gate;
  const wallRun = (x0, z0, x1, z1) => {
    box(x0, G0, z0, x1, G0 + W.h - 1, z1, B.STONE_BRICKS);
    for (let y = G0 + 2; y < G0 + W.h; y += 3) box(x0, y, z0, x1, y, z1, B.CHISELED_STONE_BRICKS ?? B.STONE_BRICKS);
    box(x0, G0 + W.h - 1, z0, x1, G0 + W.h - 1, z1, B.SMOOTH_STONE);
    for (let k = 0; k < 40; k++) { const x = x0 + Math.floor(rand(k, x0, z0) * (x1 - x0 + 1)), z = z0 + Math.floor(rand(k, z0, x1) * (z1 - z0 + 1)), y = G0 + Math.floor(rand(x, z, k) * 8); put(x, y, z, rand(k, 3) < .5 ? B.MOSSY_STONE_BRICKS : B.CRACKED_STONE_BRICKS); }
  };
  wallRun(W.x0, W.z1 - 2, W.x1, W.z1); wallRun(W.x0, W.z0, W.x1, W.z0 + 2); wallRun(W.x0, W.z0, W.x0 + 2, W.z1); wallRun(W.x1 - 2, W.z0, W.x1, W.z1);
  for (let x = W.x0; x <= W.x1; x += 2) { put(x, G0 + W.h, W.z1, B.STONE_BRICKS); put(x, G0 + W.h, W.z0, B.STONE_BRICKS); }
  for (let z = W.z0; z <= W.z1; z += 2) { put(W.x0, G0 + W.h, z, B.STONE_BRICKS); put(W.x1, G0 + W.h, z, B.STONE_BRICKS); }
  // the gate: an arch through the wall between two towers; the walk over it (the king's balcony) at the wall's top
  box(gx - 3, G0, W.z1 - 2, gx + 3, G0 + 6, W.z1, B.AIR);
  box(gx - 3, G0 + 6, W.z1 - 2, gx - 3, G0 + 6, W.z1, B.STONE_BRICKS); box(gx + 3, G0 + 6, W.z1 - 2, gx + 3, G0 + 6, W.z1, B.STONE_BRICKS); // the arch's shoulders
  for (const tx of [gx - 7, gx + 7]) { box(tx - 2, G0, W.z1 - 4, tx + 2, G0 + 14, W.z1 + 1, B.STONE_BRICKS); box(tx - 2, G0 + 14, W.z1 - 4, tx + 2, G0 + 14, W.z1 + 1, B.SMOOTH_STONE); crenel(tx - 2, W.z1 - 4, tx + 2, W.z1 + 1, G0 + 15, B.STONE_BRICKS); for (const y of [G0 + 6, G0 + 10]) put(tx, y, W.z1 + 1, B.IRON_BARS ?? B.AIR); }
  box(gx - 4, G0 + W.h, W.z1 - 2, gx + 4, G0 + W.h, W.z1 - 2, B.AIR); // no battlement on the inner side of the balcony
  for (let x = gx - 4; x <= gx + 4; x++) put(x, G0 + W.h, W.z1, x % 2 ? B.QUARTZ_PILLAR : B.QUARTZ_BLOCK);
  // the moat and its bridge
  for (let x = W.x0 - 3; x <= W.x1 + 3; x++) for (let z = W.z1 + 2; z <= W.z1 + 4; z++) { if (Math.abs(x - gx) <= 3) { put(x, G0 - 1, z, B.STONE_BRICKS); continue; } put(x, G0 - 1, z, B.WATER); put(x, G0 - 2, z, B.WATER); put(x, G0 - 3, z, B.MUD); put(x, G0, z, B.AIR); }
  // the avenue, the forum
  for (let z = 22; z < W.z1 - 2; z++) for (let x = gx - 3; x <= gx + 3; x++) put(x, G0 - 1, z, Math.abs(x - gx) === 3 ? B.CHISELED_STONE_BRICKS ?? B.STONE_BRICKS : rand(x, z, 6) < .2 ? B.ANDESITE : B.SMOOTH_STONE);
  for (let z = 6; z < 22; z++) for (let x = 12; x <= 46; x++) put(x, G0 - 1, z, (x + z) % 2 ? B.SMOOTH_STONE : B.POLISHED_ANDESITE);
  // houses along the avenue: stone and plaster under red roofs
  const house = (x0, z0, w, d, door, h = 4) => {
    const x1 = x0 + w - 1, z1 = z0 + d - 1;
    shell(x0, z0, x1, z1, G0, h, rand(x0, z0, 2) < .5 ? B.SMOOTH_SANDSTONE : B.STONE_BRICKS, { door, windows: B.GLASS });
    for (const [x, z] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) box(x, G0, z, x, G0 + h - 1, z, B.STRIPPED_OAK_LOG ?? B.OAK_LOG);
    roof(x0, z0, x1, z1, G0 + h, { oh: 1 });
  };
  for (const [x, z, w, d, door] of [[12, 26, 9, 7, 'east'], [12, 36, 8, 8, 'east'], [13, 48, 8, 7, 'east'], [12, 59, 9, 8, 'east'], [37, 25, 9, 8, 'west'], [38, 37, 8, 7, 'west'], [37, 48, 9, 8, 'west'], [38, 60, 8, 7, 'west'],
    [-2, 28, 9, 8, 'south'], [-4, 44, 10, 8, 'south'], [-3, 58, 9, 9, 'south'], [50, 30, 10, 8, 'south'], [52, 46, 9, 9, 'south'], [54, 60, 10, 8, 'south']]) house(x, z, w, d, door, 4 + Math.floor(rand(x, z, 3) * 2));
  for (const [x, z] of [[24, 30], [34, 52], [24, 66], [6, 40], [48, 42], [62, 70], [-10, 20], [68, 26]]) tree(x, z, rand(x, z, 9) < .4 ? 'cherry' : 'oak');
  // the palace front: a temple of quartz columns on a stepped base, a pediment, red banners between the columns
  const P = { x0: 13, z0: -12, x1: 45, z1: -3 };
  box(P.x0 - 1, G0, P.z0 - 1, P.x1 + 1, G0 + 1, P.z1 + 1, B.STONE_BRICKS);
  shell(P.x0 + 1, P.z0, P.x1 - 1, P.z1 - 3, G0 + 2, 10, B.SMOOTH_STONE);
  for (let x = P.x0 + 1; x <= P.x1 - 1; x += 3) box(x, G0 + 2, P.z1, x, G0 + 11, P.z1, B.QUARTZ_PILLAR);
  box(P.x0, G0 + 12, P.z0 - 1, P.x1, G0 + 12, P.z1 + 1, B.QUARTZ_BLOCK);
  for (let k = 0; k < 5; k++) box(P.x0 + 2 + k * 3, G0 + 13 + k, P.z1 + 1, P.x1 - 2 - k * 3, G0 + 13 + k, P.z1 + 1, k % 2 ? B.QUARTZ_BRICKS ?? B.QUARTZ_BLOCK : B.CHISELED_QUARTZ_BLOCK ?? B.QUARTZ_BLOCK);
  roof(P.x0, P.z0 - 1, P.x1, P.z1, G0 + 13, { oh: 0 });
  for (let x = P.x0 + 2; x < P.x1 - 1; x += 3) box(x, G0 + 6, P.z1 - 3, x, G0 + 9, P.z1 - 3, B.RED_WOOL);
  // the throne: a dais of three steps under a canopy of quartz pillars with a red-and-gold roof
  const [thx, thz] = SITES.citadel.throne;
  for (let k = 0; k < 3; k++) box(thx - 6 + k, G0 + k, thz - 4 + k, thx + 6 - k, G0 + k, thz + 5 - k, k === 2 ? B.POLISHED_ANDESITE : B.STONE_BRICKS);
  for (const [x, z] of [[thx - 3, thz - 1], [thx + 3, thz - 1], [thx - 3, thz + 2], [thx + 3, thz + 2]]) box(x, G0 + 3, z, x, G0 + 7, z, B.QUARTZ_PILLAR);
  box(thx - 4, G0 + 8, thz - 2, thx + 4, G0 + 8, thz + 3, B.GOLD_BLOCK); box(thx - 3, G0 + 9, thz - 1, thx + 3, G0 + 9, thz + 2, B.RED_TERRACOTTA); box(thx - 2, G0 + 10, thz, thx + 2, G0 + 10, thz + 1, B.RED_TERRACOTTA);
  for (const x of [thx - 2, thx + 2]) put(x, G0 + 3, thz + 3, B.GOLD_BLOCK);
  // the garden (east): a fountain in a quartz basin, cherry trees, flowers, the king's couch under a little canopy
  const [fx, fz] = SITES.citadel.fountain;
  for (let x = fx - 5; x <= fx + 5; x++) for (let z = fz - 5; z <= fz + 5; z++) { const e = Math.hypot(x - fx, z - fz); if (e > 5.4) continue; if (e > 4.4) { put(x, G0, z, B.QUARTZ_BLOCK); put(x, G0 - 1, z, B.QUARTZ_BLOCK); } else { put(x, G0 - 1, z, B.WATER); put(x, G0 - 2, z, B.QUARTZ_BLOCK); } }
  box(fx, G0 - 1, fz, fx, G0 + 1, fz, B.QUARTZ_PILLAR); put(fx, G0 + 2, fz, B.CHISELED_QUARTZ_BLOCK ?? B.QUARTZ_BLOCK);
  const [cx0, cz0] = SITES.citadel.couch;
  for (const [x, z] of [[cx0 - 3, cz0 - 2], [cx0 + 3, cz0 - 2], [cx0 - 3, cz0 + 1], [cx0 + 3, cz0 + 1]]) box(x, G0, z, x, G0 + 3, z, B.QUARTZ_PILLAR);
  box(cx0 - 4, G0 + 4, cz0 - 3, cx0 + 4, G0 + 4, cz0 + 2, B.RED_WOOL); box(cx0 - 3, G0 + 5, cz0 - 2, cx0 + 3, G0 + 5, cz0 + 1, B.YELLOW_WOOL);
  for (const [x, z] of [[48, -1], [68, 0], [68, 15], [48, 16], [52, 18], [66, 18]]) tree(x, z, 'cherry');
  for (let k = 0; k < 50; k++) { const x = 47 + Math.floor(rand(k, 1) * 26), z = -6 + Math.floor(rand(k, 2) * 26); if (Math.hypot(x - fx, z - fz) > 6.5 && world.getVoxel(x, G0, z) === B.AIR && Math.abs(x - cx0) > 4) put(x, G0, z, rand(k, 3) < .5 ? B.PINK_PETALS ?? B.POPPY : B.POPPY); }
  // the field south of the moat: rough ground, a few trees, the road
  for (let z = W.z1 + 5; z < 127; z++) for (let x = gx - 2; x <= gx + 2; x++) put(x, G0 - 1, z, B.DIRT_PATH);
  for (let k = 0; k < 30; k++) { const x = -18 + Math.floor(rand(k, 7) * 94), z = 86 + Math.floor(rand(k, 8) * 38); if (Math.abs(x - gx) > 8) put(x, G0 - 1, z, B.COARSE_DIRT); }
  for (const [x, z] of [[-12, 118], [70, 120], [-16, 96], [74, 92]]) tree(x, z, 'oak');

  // ---------------------------------------------------------------- the Great Beacon
  const [lx, lz] = SITES.peak.top, peakY = G0 + landHeight(lx, lz);
  box(lx - 3, peakY - 4, lz - 3, lx + 3, peakY + 6, lz + 3, B.STONE_BRICKS);
  for (let y = peakY - 3; y < peakY + 6; y += 3) box(lx - 3, y, lz - 3, lx + 3, y, lz + 3, B.CHISELED_STONE_BRICKS ?? B.STONE_BRICKS);
  box(lx - 3, peakY + 7, lz - 3, lx + 3, peakY + 7, lz + 3, B.SMOOTH_STONE);
  for (let x = lx - 3; x <= lx + 3; x += 2) for (const z of [lz - 3, lz + 3]) put(x, peakY + 8, z, B.STONE_BRICKS);
  for (let z = lz - 3; z <= lz + 3; z += 2) for (const x of [lx - 3, lx + 3]) put(x, peakY + 8, z, B.STONE_BRICKS);
  beaconBase(lx, peakY + 8, lz);
  for (let k = 0; k < 7; k++) box(lx + 4, peakY + k, lz - 2 + k, lx + 5, peakY + k, lz - 2 + k, B.STONE_BRICKS); // steps up the east side
  const hx = lx + 7, hz = lz + 5, hy = at(hx, hz);
  shell(hx - 2, hz - 2, hx + 2, hz + 2, hy, 3, B.SPRUCE_PLANKS, { door: 'north' }); roof(hx - 2, hz - 2, hx + 2, hz + 2, hy + 3, { oh: 1, tile: B.DARK_OAK_PLANKS, ridge: B.DARK_OAK_PLANKS });
  for (let k = 0; k < 70; k++) {
    const a = rand(k, 3) * Math.PI * 2, r = 8 + rand(k, 4) * 28, x = Math.round(lx + Math.cos(a) * r), z = Math.round(lz + Math.sin(a) * r);
    if (Math.hypot(x - lx, z - lz) < 7 || Math.hypot(x - hx, z - hz) < 4 || landAt(x, z) !== 'plain' || x > -46) continue;
    tree(x, z, 'pine');
  }

  // ---------------------------------------------------------------- Qin: the Redstone Legion
  // mesas of banded terracotta
  for (const [mx, mz, w, d, h] of [[-106, -40, 7, 9, 15], [-104, 4, 7, 6, 12], [-62, -44, 5, 5, 9], [-108, -22, 4, 6, 18], [-58, 8, 4, 4, 7]]) for (let y = 0; y < h; y++) box(mx - (y > h - 3 ? 0 : 1), G0 + y, mz - (y > h - 3 ? 0 : 1), mx + w, G0 + y, mz + d, TERRA[(y + Math.abs(mx)) % TERRA.length]);
  for (const [lx2, lz2, w, d] of [[-74, -30, 3, 2], [-96, 8, 2, 3], [-62, -20, 2, 2]]) { box(lx2, G0 - 1, lz2, lx2 + w, G0 - 1, lz2 + d, B.LAVA); box(lx2 - 1, G0 - 1, lz2 - 1, lx2 + w + 1, G0 - 1, lz2 - 1, B.MAGMA_BLOCK); }
  // the fortress wall facing south over the mustering field, a tall gate tower in its middle, basalt spires behind
  const QW = SITES.qin.wall, [qgx] = SITES.qin.gate;
  box(QW[0], G0, QW[1] - 2, QW[2], G0 + 9, QW[3], B.POLISHED_BLACKSTONE_BRICKS);
  for (let y = G0 + 2; y < G0 + 9; y += 3) box(QW[0], y, QW[3], QW[2], y, QW[3], B.DEEPSLATE_BRICKS);
  box(QW[0], G0 + 10, QW[3], QW[2], G0 + 10, QW[3], B.AIR); for (let x = QW[0]; x <= QW[2]; x += 2) put(x, G0 + 10, QW[3], B.POLISHED_BLACKSTONE);
  box(qgx - 4, G0, QW[1] - 4, qgx + 4, G0 + 14, QW[3] + 1, B.POLISHED_BLACKSTONE_BRICKS); box(qgx - 4, G0 + 14, QW[1] - 4, qgx + 4, G0 + 14, QW[3] + 1, B.POLISHED_BLACKSTONE);
  crenel(qgx - 4, QW[1] - 4, qgx + 4, QW[3] + 1, G0 + 15, B.BLACKSTONE); box(qgx - 2, G0, QW[3] + 1, qgx + 2, G0 + 4, QW[3] + 1, B.AIR); box(qgx - 2, G0, QW[1] - 4, qgx + 2, G0 + 4, QW[3], B.AIR);
  for (const x of [qgx - 3, qgx + 3]) for (const y of [G0 + 7, G0 + 11]) put(x, y, QW[3] + 1, B.SHROOMLIGHT ?? B.GLOWSTONE);
  for (let x = QW[0] + 2; x <= QW[2] - 2; x += 5) if (Math.abs(x - qgx) > 6) { box(x, G0 + 3, QW[3] + 1, x, G0 + 7, QW[3] + 1, B.RED_WOOL); put(x, G0 + 5, QW[3] + 1, B.GOLD_BLOCK); }
  for (const [sx, sz, h] of [[-96, -16, 18], [-90, -22, 22], [-78, -18, 16], [-72, -26, 20], [-102, -28, 14]]) { box(sx, G0, sz, sx + 2, G0 + h, sz + 2, B.BASALT); box(sx, G0 + h + 1, sz, sx + 1, G0 + h + 3, sz + 1, B.POLISHED_BASALT ?? B.BASALT); }
  beaconBase(qgx, G0 + 15, QW[1] - 2);

  // ---------------------------------------------------------------- Chu: the Bog-Benders
  for (let k = 0; k < 46; k++) { const x = -110 + Math.floor(rand(k, 21) * 54), z = 18 + Math.floor(rand(k, 22) * 64); if ((x > -96 && x < -58 && z > 30 && z < 50) || Math.hypot(x + 84, z - 40) < 14) continue; tree(x, z, 'mangrove'); }
  const [dkx, dkz] = SITES.chu.deck;
  for (let x = dkx - 9; x <= dkx + 9; x += 3) for (let z = dkz - 7; z <= dkz + 7; z += 3) box(x, G0 - 2, z, x, G0, z, B.MANGROVE_LOG);
  box(dkx - 9, G0 + 1, dkz - 7, dkx + 9, G0 + 1, dkz + 7, B.MANGROVE_PLANKS);
  for (let x = dkx - 9; x <= dkx + 9; x++) for (let z = dkz - 7; z <= dkz + 7; z++) if (world.getVoxel(x, G0 - 1, z) !== B.WATER) { put(x, G0 - 1, z, B.WATER); put(x, G0, z, B.AIR); }
  for (let x = dkx - 9; x <= dkx + 9; x += 3) for (let z = dkz - 7; z <= dkz + 7; z += 3) box(x, G0 - 2, z, x, G0, z, B.MANGROVE_LOG);
  // the hall on the deck: two storeys of mossy brick and mangrove wood, open on the east
  shell(dkx - 8, dkz - 6, dkx - 1, dkz + 6, G0 + 2, 5, B.MOSSY_STONE_BRICKS, { door: 'east', doorW: 2, windows: B.GLASS });
  shell(dkx - 7, dkz - 5, dkx - 2, dkz + 5, G0 + 7, 4, B.MANGROVE_PLANKS, { windows: B.GLASS });
  roof(dkx - 7, dkz - 5, dkx - 2, dkz + 5, G0 + 11, { oh: 1, tile: B.DARK_OAK_PLANKS, ridge: B.MOSSY_COBBLESTONE, under: B.MANGROVE_PLANKS });
  for (const z of [dkz - 6, dkz + 6]) for (const x of [dkx - 6, dkx - 3]) { box(x, G0 + 3, z + (z < dkz ? -1 : 1), x, G0 + 6, z + (z < dkz ? -1 : 1), B.CYAN_WOOL); }
  for (const [x, z] of [[dkx + 2, dkz - 7], [dkx + 8, dkz - 7], [dkx + 2, dkz + 7], [dkx + 8, dkz + 7]]) { box(x, G0 + 2, z, x, G0 + 3, z, B.MANGROVE_LOG); put(x, G0 + 4, z, B.SEA_LANTERN); }
  // the dock running east into open water, the watchtower at its end
  const [dox, doz] = SITES.chu.dock;
  for (let x = dkx + 10; x <= dox + 8; x++) for (let z = doz - 1; z <= doz + 2; z++) { put(x, G0 + 1, z, B.MANGROVE_PLANKS); put(x, G0 - 1, z, B.WATER); put(x, G0, z, B.AIR); }
  for (let x = dkx + 10; x <= dox + 8; x += 3) for (const z of [doz - 1, doz + 2]) box(x, G0 - 2, z, x, G0, z, B.MANGROVE_LOG);
  for (let x = dkx + 8; x <= dox + 14; x++) for (let z = doz - 8; z <= doz + 10; z++) if (!(z >= doz - 1 && z <= doz + 2 && x <= dox + 8)) { put(x, G0 - 1, z, B.WATER); put(x, G0 - 2, z, B.MUD); put(x, G0, z, B.AIR); }
  const [ctx, ctz] = SITES.chu.tower;
  box(ctx - 1, G0 - 2, ctz - 1, ctx + 1, G0 + 10, ctz + 1, B.MOSSY_STONE_BRICKS); box(ctx - 2, G0 + 11, ctz - 2, ctx + 2, G0 + 11, ctz + 2, B.MANGROVE_PLANKS);
  for (const [x, z] of [[ctx - 2, ctz - 2], [ctx + 2, ctz - 2], [ctx - 2, ctz + 2], [ctx + 2, ctz + 2]]) put(x, G0 + 12, z, B.SEA_LANTERN);
  beaconBase(ctx, G0 + 12, ctz);

  // ---------------------------------------------------------------- the Ashen March and the door to the void
  for (let k = 0; k < 18; k++) { const x = -110 + Math.floor(rand(k, 31) * 58), z = 88 + Math.floor(rand(k, 32) * 38); if (Math.hypot(x - SITES.ash.door[0], z - SITES.ash.door[1]) < 9) continue; tree(x, z, 'dead'); }
  const [ddx, ddz] = SITES.ash.door;
  for (let x = ddx - 9; x <= ddx + 9; x++) for (let z = ddz - 7; z <= ddz + 7; z++) if (Math.hypot(x - ddx, (z - ddz) * 1.2) < 8 && rand(x, z, 33) < .7) put(x, G0 - 1, z, rand(x, z, 34) < .5 ? B.END_STONE : B.OBSIDIAN);
  box(ddx - 4, G0, ddz, ddx + 4, G0 + 10, ddz, B.OBSIDIAN); box(ddx - 3, G0 + 1, ddz, ddx + 3, G0 + 9, ddz, B.AIR);
  for (const [x, y] of [[ddx - 4, G0 + 3], [ddx + 4, G0 + 6], [ddx - 1, G0 + 10], [ddx + 2, G0 + 10], [ddx - 4, G0 + 8]]) put(x, y, ddz, B.CRYING_OBSIDIAN);
  box(ddx - 5, G0, ddz - 1, ddx + 5, G0, ddz + 1, B.OBSIDIAN);
  const camp = SITES.ash.camp;
  for (const [x, z] of [[camp[0] - 8, camp[1] - 3], [camp[0] + 8, camp[1] - 2]]) { shell(x - 2, z - 2, x + 2, z + 2, G0, 3, B.GRAY_WOOL, { door: 'south' }); box(x - 1, G0 + 3, z - 1, x + 1, G0 + 3, z + 1, B.GRAY_WOOL); }

  // ---------------------------------------------------------------- Jin: the Grand Citadel
  const [jkx, jkz] = SITES.jin.keep;
  for (let x = -38; x <= 56; x++) for (let z = -110; z <= -98; z++) if (landHeight(x, z) === 0 && (x < -10 || x > 30)) { put(x, G0 - 1, z, B.FARMLAND ?? B.DIRT); if (rand(x, z, 41) < .8) put(x, G0, z, B.WHEAT); }
  const JW = { x0: jkx - 16, z0: jkz - 14, x1: jkx + 16, z1: jkz + 18 };
  for (const [x0, z0, x1, z1] of [[JW.x0, JW.z0, JW.x1, JW.z0 + 1], [JW.x0, JW.z1 - 1, JW.x1, JW.z1], [JW.x0, JW.z0, JW.x0 + 1, JW.z1], [JW.x1 - 1, JW.z0, JW.x1, JW.z1]]) { box(x0, G0, z0, x1, G0 + 6, z1, B.STONE_BRICKS); box(x0, G0 + 2, z0, x1, G0 + 2, z1, B.MOSSY_STONE_BRICKS); }
  crenel(JW.x0, JW.z0, JW.x1, JW.z1, G0 + 7, B.OXIDIZED_COPPER);
  box(jkx - 2, G0, JW.z1 - 1, jkx + 2, G0 + 3, JW.z1, B.AIR);
  for (const [x, z] of [[JW.x0, JW.z0], [JW.x1, JW.z0], [JW.x0, JW.z1], [JW.x1, JW.z1]]) { box(x - 2, G0, z - 2, x + 2, G0 + 10, z + 2, B.STONE_BRICKS); box(x - 2, G0 + 11, z - 2, x + 2, G0 + 11, z + 2, B.OXIDIZED_CUT_COPPER ?? B.OXIDIZED_COPPER); crenel(x - 2, z - 2, x + 2, z + 2, G0 + 12, B.OXIDIZED_COPPER); }
  // the keep: a tall square tower, copper battlements, a purple banner on each face; the beacon on its roof
  box(jkx - 5, G0, jkz - 5, jkx + 5, G0 + 15, jkz + 5, B.STONE_BRICKS); box(jkx - 4, G0, jkz - 4, jkx + 4, G0 + 14, jkz + 4, B.AIR);
  box(jkx - 1, G0, jkz + 5, jkx + 1, G0 + 2, jkz + 5, B.AIR);
  box(jkx - 5, G0 + 15, jkz - 5, jkx + 5, G0 + 15, jkz + 5, B.SMOOTH_STONE); crenel(jkx - 5, jkz - 5, jkx + 5, jkz + 5, G0 + 16, B.OXIDIZED_COPPER);
  for (const [x, z] of [[jkx - 3, jkz + 6], [jkx + 3, jkz + 6]]) box(x, G0 + 7, z - 1, x, G0 + 13, z - 1, B.PURPLE_WOOL);
  beaconBase(jkx, G0 + 16, jkz);
  // the yard: a raised platform before the keep, smithies with furnaces along the walls
  box(jkx - 5, G0, jkz + 7, jkx + 5, G0, jkz + 13, B.STONE_BRICKS); box(jkx - 5, G0 + 1, jkz + 7, jkx + 5, G0 + 1, jkz + 7, B.STONE_BRICKS);
  for (const sx of [JW.x0 + 3, JW.x1 - 7]) { shell(sx, JW.z1 - 8, sx + 4, JW.z1 - 3, G0, 3, B.BRICKS, { door: sx < jkx ? 'east' : 'west' }); roof(sx, JW.z1 - 8, sx + 4, JW.z1 - 3, G0 + 3, { oh: 0, tile: B.CUT_COPPER ?? B.BRICKS, ridge: B.OXIDIZED_COPPER }); put(sx + 2, G0, JW.z1 - 6, B.BLAST_FURNACE ?? B.FURNACE); }

  // ---------------------------------------------------------------- Yan: the Frost-Iron Vigil
  for (let k = 0; k < 60; k++) { const x = 64 + Math.floor(rand(k, 51) * 63), z = -110 + Math.floor(rand(k, 52) * 68); if (Math.hypot(x - 96, z + 70) < 16 || (x > 84 && x < 110 && z > -60) || z > -54) continue; tree(x, z, 'pine'); }
  const [ykx, ykz] = SITES.yan.keep, YW = { x0: ykx - 9, z0: ykz - 9, x1: ykx + 9, z1: ykz + 9 };
  for (const [x0, z0, x1, z1] of [[YW.x0, YW.z0, YW.x1, YW.z0 + 1], [YW.x0, YW.z1 - 1, YW.x1, YW.z1], [YW.x0, YW.z0, YW.x0 + 1, YW.z1], [YW.x1 - 1, YW.z0, YW.x1, YW.z1]]) { box(x0, G0, z0, x1, G0 + 7, z1, B.DEEPSLATE_BRICKS); box(x0, G0 + 7, z0, x1, G0 + 7, z1, B.PACKED_ICE); }
  crenel(YW.x0, YW.z0, YW.x1, YW.z1, G0 + 8, B.PACKED_ICE); for (let x = YW.x0; x <= YW.x1; x++) put(x, G0 + 8, YW.z1 - 1, B.AIR);
  box(ykx - 1, G0, YW.z1 - 1, ykx + 1, G0 + 2, YW.z1, B.AIR);
  box(ykx - 3, G0, ykz - 5, ykx + 3, G0 + 14, ykz + 1, B.DEEPSLATE_TILES); box(ykx - 3, G0 + 15, ykz - 5, ykx + 3, G0 + 15, ykz + 1, B.PACKED_ICE); crenel(ykx - 3, ykz - 5, ykx + 3, ykz + 1, G0 + 16, B.BLUE_ICE ?? B.PACKED_ICE);
  for (const x of [ykx - 2, ykx + 2]) box(x, G0 + 8, ykz + 2, x, G0 + 13, ykz + 2, B.LIGHT_GRAY_WOOL ?? B.GRAY_WOOL);
  for (let x = ykx - 3; x <= ykx + 3; x += 2) put(x, G0 + 10, ykz + 2, B.LANTERN);
  beaconBase(ykx, G0 + 16, ykz - 2);
  for (let x = YW.x0 + 2; x < YW.x1 - 1; x++) for (let z = YW.z0 + 2; z < YW.z1 - 1; z++) if (world.getVoxel(x, G0, z) === B.AIR && rand(x, z, 53) < .3) put(x, G0 - 1, z, B.PACKED_ICE);

  // ---------------------------------------------------------------- Qi: the Gilded Maritime
  const [qqx, qqz] = SITES.qi.quay;
  for (let x = 96; x <= 103; x++) for (let z = -6; z <= 76; z++) { put(x, G0 - 1, z, B.SMOOTH_SANDSTONE); put(x, G0, z, B.AIR); put(x, G0 - 2, z, B.SANDSTONE); }
  for (let z = -6; z <= 76; z++) put(103, G0, z, z % 3 ? B.AIR : B.CUT_SANDSTONE);
  // an arcade of sandstone arches along the quay, with blue-and-gold banners
  for (let z = -4; z <= 72; z += 4) { box(96, G0, z, 96, G0 + 7, z, B.CUT_SANDSTONE); }
  box(96, G0 + 8, -4, 96, G0 + 9, 72, B.SMOOTH_SANDSTONE); for (let z = -4; z <= 72; z += 4) for (let k = 1; k < 4; k++) put(96, G0 + 7, z + k, k === 2 ? B.AIR : B.CUT_SANDSTONE);
  for (let z = -4; z <= 72; z += 2) put(96, G0 + 10, z, B.SMOOTH_SANDSTONE);
  for (let z = 2; z <= 70; z += 8) { box(97, G0 + 4, z, 97, G0 + 7, z, B.BLUE_WOOL); put(97, G0 + 5, z, B.YELLOW_WOOL); }
  // piers into the sea
  for (const pz of [16, 46]) for (let x = 104; x <= 120; x++) for (let z = pz; z <= pz + 2; z++) { put(x, G0 - 1, z, B.SMOOTH_SANDSTONE); put(x, G0 - 2, z, B.SANDSTONE); put(x, G0 - 3, z, B.SANDSTONE); }
  // the lighthouse on its own little island
  const [lhx, lhz] = SITES.qi.lighthouse;
  for (let x = lhx - 3; x <= lhx + 3; x++) for (let z = lhz - 3; z <= lhz + 3; z++) { put(x, G0 - 1, z, B.SANDSTONE); put(x, G0 - 2, z, B.SANDSTONE); put(x, G0 - 3, z, B.SANDSTONE); }
  for (let y = G0; y <= G0 + 14; y++) box(lhx - 2, y, lhz - 2, lhx + 2, y, lhz + 2, ((y - G0) >> 2) % 2 ? B.QUARTZ_BLOCK : B.SMOOTH_SANDSTONE);
  box(lhx - 3, G0 + 15, lhz - 3, lhx + 3, G0 + 15, lhz + 3, B.GOLD_BLOCK);
  beaconBase(lhx, G0 + 16, lhz);
  // Lord Florin's villa: a sandstone room with gold trim and a blue roof, a window to the sea (the bedroom is a set)
  const [vx, vz] = SITES.qi.villa;
  box(vx - 5, G0 - 1, vz - 5, vx + 5, G0 - 1, vz + 5, B.SMOOTH_SANDSTONE);
  shell(vx - 5, vz - 5, vx + 5, vz + 5, G0, 5, B.SMOOTH_SANDSTONE, { door: 'west', floor: B.OAK_PLANKS });
  box(vx - 5, G0 + 4, vz - 5, vx + 5, G0 + 4, vz + 5, B.GOLD_BLOCK); box(vx - 4, G0 + 4, vz - 4, vx + 4, G0 + 4, vz + 4, B.AIR);
  roof(vx - 5, vz - 5, vx + 5, vz + 5, G0 + 5, { oh: 1, tile: B.BLUE_WOOL, ridge: B.YELLOW_WOOL, under: B.SMOOTH_SANDSTONE });
  box(vx + 5, G0 + 1, vz - 2, vx + 5, G0 + 3, vz + 2, B.GLASS); box(vx - 4, G0 + 3, vz + 4, vx - 4, G0 + 3, vz + 4, B.LANTERN);
  for (let x = vx - 4; x <= vx + 4; x++) for (let z = vz - 4; z <= vz + 4; z++) put(x, G0 - 1, z, (x + z) % 2 ? B.BLUE_WOOL : B.LIGHT_BLUE_WOOL ?? B.BLUE_WOOL);

  return { groundAt, landHeight };
}

// ------------------------------------------------------------------ props
/** A fire: flickering flame boxes and a point light. update(t, k): k 0 out … 1 blazing. */
export function fire(scene, at, { size = 1, light = 14, color = [0xffc65a, 0xff7a22, 0xc8361a] } = {}) {
  const g = new T.Group(); g.position.set(...at); scene.add(g);
  const flames = [];
  for (let i = 0; i < 11; i++) {
    const core = i < 3, tip = i >= 8, s = core ? .34 : tip ? .16 : .24;
    const m = new T.Mesh(new T.BoxGeometry(s * size, (core ? .45 : .7) * size, s * size), new T.MeshBasicMaterial({ color: new T.Color(core ? color[0] : tip ? color[2] : color[1]).multiplyScalar(core ? 1.5 : 1.2), transparent: true, opacity: core ? .85 : .7, depthWrite: false, blending: T.AdditiveBlending }));
    const a = i * 2.39, r = core ? .08 : tip ? .18 : .26;
    m.userData.base = [Math.cos(a) * r * size, Math.sin(a) * r * size, core ? .22 : tip ? .75 : .4];
    g.add(m); flames.push(m);
  }
  const l = new T.PointLight(color[1], 0, light, 1.6); l.position.y = .8 * size; g.add(l);
  g.userData.update = (t, k = 1) => {
    g.visible = k > .02;
    flames.forEach((m, i) => {
      const [bx, bz, by] = m.userData.base, lick = (t * (1.6 + (i % 4) * .3) + i * .37) % 1, f = .8 + .3 * Math.sin(t * (9 + i) + i * 1.7) + .12 * Math.sin(t * 23 + i);
      m.scale.set(k * (1 - lick * .5), k * f, k * (1 - lick * .5)); m.position.set(bx * (1 - lick * .4), (by + lick * .35) * size * k, bz * (1 - lick * .4)); m.rotation.set(Math.sin(t * 3 + i) * .15, t * (1 + i * .3), 0);
    });
    l.intensity = k * light * (.85 + .15 * Math.sin(t * 17));
  };
  return g;
}
/**
 * A beacon's beam: a column of light straight up from `at` into the sky, a bright core in a soft sleeve, a glow at its
 * foot and a light. update(t, k): k 0 dark … 1 full; the beam grows up from the base as k rises.
 */
export function beam(scene, at, { color = 0xfff2c8, height = 220, width = .45, light = 16, far = false } = {}) {
  const g = new T.Group(); g.position.set(...at); scene.add(g);
  const add = (w, c, o) => { const m = new T.Mesh(new T.BoxGeometry(w, 1, w), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(far ? 2.4 : 1.8), transparent: true, opacity: o, depthWrite: false, blending: T.AdditiveBlending, fog: false })); g.add(m); return m; };
  const core = add(width, color, .9), sleeve = add(width * 3, color, .12), halo = add(width * 6, color, .035);
  const foot = new T.Mesh(new T.SphereGeometry(1, 16, 10), new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(3), transparent: true, opacity: .55, depthWrite: false, blending: T.AdditiveBlending, fog: false })); g.add(foot);
  const l = new T.PointLight(color, 0, light, 1.4); l.position.y = 1; if (!far) g.add(l);
  g.userData.update = (t, k = 1) => {
    g.visible = k > .01; const h = height * Math.min(1, k * 1.25);
    for (const [m, s] of [[core, 1], [sleeve, 1 + .06 * Math.sin(t * 9 + at[0])], [halo, 1 + .1 * Math.sin(t * 5 + at[2])]]) { m.scale.set(s, h, s); m.position.y = h / 2; }
    foot.scale.setScalar((far ? 2.4 : .9) * Math.min(1, k * 1.5) * (1 + .08 * Math.sin(t * 13))); foot.position.y = .4;
    l.intensity = k * light * (.9 + .1 * Math.sin(t * 17));
  };
  return g;
}
/** A banner on a pole: the cloth ripples; `emblem(g)` paints the device on it (canvas units 0…1). */
export function flag(scene, at, c, emblem, h = 4, { w = 1.4, hang = false } = {}) {
  const g = new T.Group(); g.position.set(...at); scene.add(g);
  if (!hang) part(g, [.1, h, .1], [0, h / 2, 0], '#4a2a14');
  const tex = canvasTexture(140, 200, g2 => { g2.noise(c, .06, 3, 2); g2.r(0, 0, .06, 1, shade(c, .7)); g2.r(0, .94, 1, .06, shade(c, .7)); emblem?.(g2); });
  const cloth = new T.Mesh(new T.PlaneGeometry(w, w * 1.43, 10, 4), new T.MeshStandardMaterial({ map: tex, side: T.DoubleSide, roughness: .9 }));
  cloth.position.set(hang ? 0 : w / 2 + .05, h - w * .72, 0); if (hang) cloth.rotation.y = Math.PI / 2; g.add(cloth); cloth.castShadow = true;
  const base = cloth.geometry.attributes.position.array.slice();
  g.userData.update = (t, wind = 1) => { const p = cloth.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = base[i * 3] + w / 2; p.setZ(i, Math.sin(x * 3 - t * 5 + at[0]) * .16 * x * wind); } p.needsUpdate = true; cloth.geometry.computeVertexNormals(); };
  g.userData.cloth = cloth;
  return g;
}
/** The devices of the realms, painted on their banners. */
export const EMBLEMS = {
  crown: g => { g.r(.25, .42, .5, .14, '#e8c040'); for (const x of [.25, .43, .61]) g.r(x, .3, .14, .14, '#e8c040'); g.r(.45, .45, .1, .08, '#2ee86a'); },
  sun: g => { g.r(.3, .3, .4, .4, '#e8c040'); g.r(.38, .38, .24, .24, '#8a1414'); g.r(.45, .45, .1, .1, '#e8c040'); for (const [x, y] of [[.47, .2], [.47, .72], [.2, .47], [.72, .47]]) g.r(x, y, .06, .08, '#e8c040'); },
  wave: g => { for (let i = 0; i < 3; i++) { g.r(.2, .3 + i * .15, .6, .05, '#e8f8f8'); g.r(.2 + i * .1, .25 + i * .15, .1, .05, '#e8f8f8'); } },
  anchor: g => { g.r(.47, .2, .06, .55, '#e8c040'); g.r(.32, .28, .36, .05, '#e8c040'); g.r(.28, .66, .44, .06, '#e8c040'); g.r(.26, .58, .06, .1, '#e8c040'); g.r(.68, .58, .06, .1, '#e8c040'); },
  owl: g => { g.r(.32, .3, .36, .4, '#d8dce4'); g.r(.36, .38, .1, .1, '#1a1a22'); g.r(.54, .38, .1, .1, '#1a1a22'); g.r(.46, .5, .08, .08, '#e8c040'); g.r(.3, .26, .08, .08, '#d8dce4'); g.r(.62, .26, .08, .08, '#d8dce4'); },
  jin: g => { g.r(.12, .3, .22, .3, '#c8c8d0'); g.r(.4, .28, .2, .34, '#e8c040'); g.r(.66, .3, .22, .3, '#d86a2a'); },
  ash: g => { g.r(.3, .3, .4, .4, '#2a2628'); g.r(.42, .2, .16, .6, '#8a2a2a'); },
  void: g => { g.r(.35, .3, .3, .4, '#e07aff'); g.r(.42, .4, .16, .2, '#1a0a24'); },
};
/** Jin's great banner: three panels (the wolf of Zhao, the shield of Wei, the forge of Han) that tear apart. */
export function splitBanner(scene, at, h = 9) {
  const g = new T.Group(); g.position.set(...at); scene.add(g);
  part(g, [.16, h, .16], [-1.9, h / 2, 0], '#3a2a1a'); part(g, [.16, h, .16], [1.9, h / 2, 0], '#3a2a1a'); part(g, [4.2, .14, .14], [0, h, 0], '#3a2a1a');
  const panels = ['#6a6e7a', '#5a2a7a', '#8a4a1e'].map((c, i) => { const p = new T.Group(); p.position.set(-1.25 + i * 1.25, h - .1, 0); g.add(p); part(p, [1.2, 3.6, .04], [0, -1.8, 0], { all: c, front: g2 => { g2.noise(c, .06, i + 3, 2); g2.r(.3, .3, .4, .3, ['#d8dce4', '#c8c8d0', '#e8a040'][i]); g2.r(0, .94, 1, .06, '#e8c040'); }, back: c }); return p; });
  g.userData.update = (t, split = 0) => panels.forEach((p, i) => { const s = i - 1; p.position.x = -1.25 + i * 1.25 + s * split * .5; p.rotation.z = s * split * .25 + Math.sin(t * 2 + i) * .03; p.rotation.x = Math.sin(t * 3 + i * 2) * .05; if (s === 0) p.position.y = h - .1 - split * .3; });
  return g;
}
/** A ship of the Gilded Maritime: a hull of dark wood, a stern castle, two masts with blue sails and gold devices. */
export function ship(scene, { sail = '#2a5ab0', trim = '#e8c040' } = {}) {
  const g = new T.Group(); scene.add(g);
  const wood = '#5a3a1e', dark = '#3a2414';
  part(g, [4, 1.6, 14], [0, .4, 0], { all: wood, sides: g2 => { g2.noise(wood, .06, 2, 2); g2.r(0, .2, 1, .08, trim); g2.r(0, .7, 1, .3, dark); } });
  part(g, [3, .8, 2], [0, .2, -8], wood); part(g, [1.6, .6, 1.8], [0, .4, -9.6], wood);
  part(g, [3.8, .1, 13.6], [0, 1.25, 0], '#8a6a44');
  part(g, [4.2, 2, 3.4], [0, 2.2, 5.6], { all: wood, front: g2 => { g2.noise(wood, .06, 3, 2); for (const x of [.2, .45, .7]) g2.r(x, .4, .12, .2, '#e8c860'); g2.r(0, 0, 1, .08, trim); } });
  for (const [z, hgt] of [[-3.2, 11], [2, 9]]) {
    part(g, [.3, hgt, .3], [0, 1.2 + hgt / 2, z], dark); part(g, [5.2, .2, .2], [0, 1.2 + hgt * .85, z], dark); part(g, [4.4, .2, .2], [0, 1.2 + hgt * .45, z], dark);
    const s = part(g, [4.8, hgt * .38, .08], [0, 1.2 + hgt * .65, z - .2], { all: sail, front: g2 => { g2.noise(sail, .05, 4, 2); g2.r(.38, .3, .24, .4, trim); g2.r(.3, .42, .4, .14, trim); g2.r(0, 0, 1, .06, trim); g2.r(0, .94, 1, .06, trim); } });
    s.userData.sail = true;
    const pennant = part(g, [.04, .4, 1.6], [0, 1.4 + hgt, z + .8], trim);
  }
  g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  return g;
}
/** A small boat of the Bog-Benders. */
export function boat(scene) { const g = new T.Group(); scene.add(g); const w = '#6a4a2c'; part(g, [1.3, .1, 2.6], [0, .1, 0], w); for (const s of [-1, 1]) part(g, [.1, .4, 2.6], [s * .65, .3, 0], w); for (const s of [-1, 1]) part(g, [1.4, .4, .1], [0, .3, s * 1.3], w); g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); return g; }
/** The door to the void: a swirling purple sheet of stars in the obsidian frame. update(t, k): k 0 shut … 1 open. */
export function voidDoor(scene, at, [w, h] = [7, 9]) {
  const g = new T.Group(); g.position.set(...at); scene.add(g);
  const tex = canvasTexture(128, 160, g2 => { g2.r(0, 0, 1, 1, '#0a0412'); for (let i = 0; i < 160; i++) g2.r(Math.random(), Math.random(), .015, .012, ['#e07aff', '#7a2ab0', '#f2e8ff', '#3a1a6a'][i % 4]); });
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  const sheet = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex, color: new T.Color(1.6, 1.2, 2), transparent: true, opacity: .95, side: T.DoubleSide, depthWrite: false }));
  sheet.position.y = h / 2; g.add(sheet);
  const glow = new T.Mesh(new T.PlaneGeometry(w * 1.6, h * 1.4), new T.MeshBasicMaterial({ color: new T.Color(0xc04af0).multiplyScalar(1.4), transparent: true, opacity: .25, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide })); glow.position.set(0, h / 2, .05); g.add(glow);
  const l = new T.PointLight(0xc04af0, 0, 30, 1.4); l.position.set(0, h / 2, 2); g.add(l);
  g.userData.update = (t, k = 1) => { g.visible = k > .01; sheet.scale.set(Math.min(1, k * 1.2), Math.min(1, k * 1.4), 1); tex.offset.set(t * .05, t * .13); tex.rotation = t * .1; glow.material.opacity = .25 * k * (.8 + .2 * Math.sin(t * 4)); l.intensity = 30 * k; };
  return g;
}
/** A battering ram of the End-Walkers' thralls: a log of obsidian on wheels under a roof. */
export function ram(scene) {
  const g = new T.Group(); scene.add(g);
  part(g, [1.8, .12, 4.2], [0, 2.3, 0], '#2a1a2e'); for (const s of [-1, 1]) for (const z of [-1.6, 1.6]) part(g, [.12, 2.2, .12], [s * .85, 1.15, z], '#2a1a2e');
  const log = new T.Group(); log.position.set(0, 1.5, 0); g.add(log); part(log, [.42, .42, 4.6], [0, 0, 0], { all: '#1a1020', front: '#7a2ab0' }); g.userData.log = log;
  for (const s of [-1, 1]) for (const z of [-1.4, 1.4]) { const w = new T.Mesh(new T.CylinderGeometry(.4, .4, .14, 12), new T.MeshStandardMaterial({ color: 0x1a1018 })); w.rotation.z = Math.PI / 2; w.position.set(s * .95, .4, z); g.add(w); }
  g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  return g;
}
/** The gate's two leaves (they shake under the ram, then burst open). */
export function gateLeaves(scene, [x, y, z]) {
  const g = new T.Group(); g.position.set(x, y, z); scene.add(g);
  const leaves = [-1, 1].map(s => { const h = new T.Group(); h.position.set(s * 3.5, 0, 0); g.add(h); part(h, [3.5, 7, .3], [-s * 1.75, 3.5, 0], { all: '#4a2a14', front: g2 => { g2.noise('#4a2a14', .06, 3, 2); for (let i = 0; i < 4; i++) g2.r(0, .1 + i * .25, 1, .05, '#3a3a3e'); g2.r(s < 0 ? .85 : .05, .45, .1, .1, '#e8c040'); }, back: g2 => { g2.noise('#4a2a14', .06, 4, 2); g2.r(0, .45, 1, .1, '#3a2414'); } }); return h; });
  g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  g.userData.leaves = leaves;
  return g;
}
/** The throne: gold and red, a high back with an emerald. */
export function throne(scene) {
  const g = new T.Group(); scene.add(g);
  part(g, [1.3, .5, .9], [0, .25, 0], { all: '#e8c040', top: '#b81f2a' }, { metalness: .6, roughness: .35 });
  part(g, [1.4, 1.8, .22], [0, .9, .42], { all: '#e8c040', front: g2 => { g2.r(0, 0, 1, 1, '#e8c040'); g2.r(.12, .12, .76, .76, '#b81f2a'); g2.r(.42, .2, .16, .16, '#2ee86a'); } }, { metalness: .6, roughness: .35 });
  for (const s of [-1, 1]) part(g, [.16, .45, .9], [s * .66, .6, 0], '#e8c040', { metalness: .6 });
  return g;
}
/** A couch for the garden: red cushions on a gold frame. */
export function couch(scene) { const g = new T.Group(); scene.add(g); part(g, [2.4, .42, 1], [0, .21, 0], { all: '#e8c040', top: '#b81f2a' }); part(g, [2.4, .7, .18], [0, .55, .45], '#b81f2a'); for (const s of [-1, 1]) part(g, [.18, .55, 1], [s * 1.2, .35, 0], '#e8c040'); return g; }
/** A treasure chest (Florin's gold, the thousand emeralds): its lid opens on cue. */
export function chest(scene, gem = 0xffd060) {
  const g = new T.Group(); scene.add(g);
  part(g, [1, .6, .7], [0, .3, 0], { all: '#7a4a1e', front: g2 => { g2.r(0, 0, 1, 1, '#7a4a1e'); g2.r(0, .42, 1, .08, '#3a3a3e'); g2.r(.44, .36, .12, .2, '#c8ccd0'); } });
  const lid = new T.Group(); lid.position.set(0, .6, .35); g.add(lid); part(lid, [1, .16, .7], [0, .08, -.35], '#8a5a24');
  for (let i = 0; i < 8; i++) glowBox(g, [.16, .07, .12], [-.3 + (i % 4) * .2, .62, -.15 + Math.floor(i / 4) * .2], gem, 1.4);
  g.userData.lid = lid;
  return g;
}
/** A bed (Lord Florin's), its quilt blue and gold. */
export function bed(scene) {
  const g = new T.Group(); scene.add(g);
  part(g, [1.3, .45, 2.3], [0, .22, 0], { all: '#5a3a1e', top: '#e8e0d0' });
  const quilt = part(g, [1.25, .14, 1.6], [0, .5, .3], { all: '#2a4a9a', top: g2 => { g2.noise('#2a4a9a', .05, 2, 2); for (let i = 0; i < 4; i++) g2.r(.1 + i * .22, .1, .1, .8, '#e8c040'); } });
  part(g, [.7, .16, .4], [0, .52, -.85], '#f2ead8'); part(g, [1.3, 1, .12], [0, .5, -1.15], '#5a3a1e');
  g.userData.quilt = quilt;
  return g;
}
/** A brazier on a stand, with its fire. */
export function brazier(scene, at, size = .8) { const g = new T.Group(); g.position.set(...at); scene.add(g); part(g, [.2, 1, .2], [0, .5, 0], '#3a3a3e'); part(g, [.8, .3, .8], [0, 1.1, 0], '#5a5a60', { metalness: .6 }); const f = fire(scene, [at[0], at[1] + 1.2, at[2]], { size, light: 10 }); g.userData.fire = f; return g; }
