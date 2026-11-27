// The sets of 战国风云 · 烽火戏诸侯, all in one authored world (ground level y = 4). Coordinates of everything the
// film blocks are in SITES.
//   haojing  the Zhou capital: a rammed-earth wall with a gate tower (south), the avenue, houses with tiled roofs, the
//            great hall on its platform (the court, inside), the palace garden with its lotus pond and pavilion (east)
//   li       Mount Li (north-west): the beacon tower on the summit with the keeper's hut, the royal terrace with its
//            pavilion on the eastern shoulder, and the plain below it where the lords arrive, with the road from the east
//   camp     the lords' camp at night (north-east): tents, the Lord of Qi's big tent (its inside is a set), fires
//   rong     the Quanrong camp (west): yurts round a fire
//   siege    the plain under Haojing's south wall
//   hills    lesser hills with beacon towers of their own, for the chain of fires
import * as T from 'three';
import { BLOCKS as B } from '../blocks.js';
import { rand } from './claudeStage.js';
import { part, glowBox, shade, canvasTexture } from './ironFigure.js';

export const G0 = 4;
export const SITES = {
  haojing: { wall: [-20, -14, 76, 78], gate: [29, 77], hall: [29, 2], throne: [29, -4], garden: [60, 5], pond: [60, 6], pavilion: [60, -6], avenue: [29, 40] },
  li: { peak: [-82, -82], tower: [-82, -82], terrace: [-59, -63], plain: [-20, -60], mud: [-26, -52], road: [[125, -60], [-40, -60]] },
  camp: { centre: [96, -96], qiTent: [100, -104], fire: [92, -92] },
  rong: { centre: [-90, 60], fire: [-90, 60] },
  siege: { plain: [29, 100] },
  hills: [[108, -10, 13, 13], [104, 52, 12, 11], [-104, 6, 13, 12], [62, -100, 11, 10]],
};

const PASS = new Set([B.TORCH, B.WALL_TORCH, B.SHORT_GRASS, B.TALL_GRASS, B.POPPY, B.DANDELION, B.LANTERN, B.OAK_LEAVES, B.SPRUCE_LEAVES, B.CHERRY_LEAVES, B.BIRCH_LEAVES, B.LILY_PAD, B.PINK_PETALS, B.OAK_FENCE, B.DARK_OAK_FENCE]);

/** Height of the land above G0 at (x, z): Mount Li, the lesser hills, a gentle roll elsewhere, flat on the sets. */
export function landHeight(x, z) {
  const [px, pz] = SITES.li.peak;
  const d = Math.hypot(x - px, z - pz);
  let h = 30 * Math.exp(-(d * d) / (2 * 21 * 21)) + 8 * Math.exp(-((x - px - 6) ** 2 + (z - pz + 22) ** 2) / (2 * 14 * 14));
  for (const [hx, hz, r, hh] of SITES.hills) { const e = Math.hypot(x - hx, z - hz); h = Math.max(h, hh * Math.exp(-(e * e) / (2 * r * r))); }
  // the royal terrace: a shelf cut into the eastern shoulder
  const [tx, tz] = SITES.li.terrace;
  if (Math.abs(x - tx) <= 7 && Math.abs(z - tz) <= 7) h = 12;
  else { const e = Math.max(Math.abs(x - tx) - 7, Math.abs(z - tz) - 7); if (e < 6 && h < 12) h = Math.max(h, 12 - e * 2.2); }
  // keep the city, the plain, the camps and the siege field flat
  const flat = (x > -24 && x < 80 && z > -18 && z < 127) || (x > -46 && z > -100 && z < -36 && x < 125) || (x > 66 && z < -70) || (x < -66 && z > 36 && z < 86);
  if (flat && !(Math.abs(x - tx) <= 7 && Math.abs(z - tz) <= 7)) h = Math.min(h, (x > -46 && x < -36 && z < -36) ? h : 0);
  return Math.max(0, Math.round(h));
}

export function buildSets(stage) {
  const { put, fill, world } = stage;
  const groundAt = (x, z) => {
    const fx = Math.floor(x), fz = Math.floor(z);
    let y = G0 - 1; while (y < 80) { const id = world.getVoxel(fx, y, fz); if (!id || id === B.AIR || PASS.has(id) || id === B.WATER) break; y++; }
    return Math.max(G0, y);
  };
  const box = (x0, y0, z0, x1, y1, z1, id) => fill(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1), Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1), id);

  // ---------------------------------------------------------------- the land
  for (let x = -112; x < 128; x++) for (let z = -112; z < 128; z++) {
    const h = landHeight(x, z), top = G0 - 1 + h;
    for (let y = 0; y < top - 2; y++) put(x, y, z, B.STONE);
    for (let y = Math.max(0, top - 2); y < top; y++) put(x, y, z, h > 18 && rand(x, z, 2) < .5 ? B.STONE : B.DIRT);
    const r = rand(x, z, 1);
    put(x, top, z, h > 20 ? (r < .5 ? B.STONE : r < .7 ? B.ANDESITE : B.GRASS) : h > 0 && r < .06 ? B.COARSE_DIRT : B.GRASS);
    // grass and flowers on open ground
    if (h < 16 && rand(x, z, 3) < .09) put(x, top + 1, z, rand(x, z, 4) < .8 ? B.SHORT_GRASS : rand(x, z, 5) < .5 ? B.POPPY : B.DANDELION);
  }
  const clear = (x0, z0, x1, z1, y = G0) => box(x0, y, z0, x1, y + 2, z1, B.AIR);

  // ---------------------------------------------------------------- helpers: Zhou architecture
  /** A hip roof of dark tiles over x0..x1, z0..z1 from y up, with an overhang, upturned corners and a ridge. */
  function roof(x0, z0, x1, z1, y, { oh = 1, tile = B.DEEPSLATE_TILES, ridge = B.POLISHED_BLACKSTONE_BRICKS, eaveUp = true } = {}) {
    let a = x0 - oh, b = x1 + oh, c = z0 - oh, d = z1 + oh, k = 0;
    while (a <= b && c <= d) {
      box(a, y + k, c, b, y + k, d, k === 0 ? B.DARK_OAK_PLANKS : tile);
      if (k === 0) { box(a, y + k, c, b, y + k, c, tile); box(a, y + k, d, b, y + k, d, tile); box(a, y + k, c, a, y + k, d, tile); box(b, y + k, c, b, y + k, d, tile); }
      if (k === 0 && eaveUp) for (const [cx, cz] of [[a, c], [b, c], [a, d], [b, d]]) put(cx, y + 1, cz, tile);
      if (b - a <= 1 || d - c <= 1) { if (b - a > 1) box(a, y + k + 1, c, b, y + k + 1, c, ridge); else if (d - c > 1) box(a, y + k + 1, c, a, y + k + 1, d, ridge); break; }
      a++; b--; c++; d--; k++;
    }
  }
  /** A timber hall: red pillars, plank walls between them with windows, open doors on `door` side. */
  function hall(x0, z0, x1, z1, y, h, { door = 'south', doorW = 3, wall = B.DARK_OAK_PLANKS, pillar = B.RED_CONCRETE, floor = B.DARK_OAK_PLANKS } = {}) {
    box(x0, y, z0, x1, y + h - 1, z1, wall); box(x0 + 1, y, z0 + 1, x1 - 1, y + h - 1, z1 - 1, B.AIR);
    box(x0, y - 1, z0, x1, y - 1, z1, floor);
    for (let x = x0; x <= x1; x += 3) for (const z of [z0, z1]) box(x, y, z, x, y + h - 1, z, pillar);
    for (let z = z0; z <= z1; z += 3) for (const x of [x0, x1]) box(x, y, z, x, y + h - 1, z, pillar);
    for (let x = x0 + 2; x < x1 - 1; x += 3) for (const z of [z0, z1]) put(x, y + h - 3, z, B.LIGHT_GRAY_STAINED_GLASS ?? B.GLASS);
    const mx = Math.round((x0 + x1) / 2), mz = Math.round((z0 + z1) / 2);
    if (door === 'south') box(mx - doorW, y, z1, mx + doorW, y + Math.min(h - 2, 4), z1, B.AIR);
    if (door === 'north') box(mx - doorW, y, z0, mx + doorW, y + Math.min(h - 2, 4), z0, B.AIR);
    if (door === 'east') box(x1, y, mz - doorW, x1, y + Math.min(h - 2, 4), mz + doorW, B.AIR);
    if (door === 'west') box(x0, y, mz - doorW, x0, y + Math.min(h - 2, 4), mz + doorW, B.AIR);
  }
  /** A courtyard house: a pale rammed-earth wall, a timber frame, a tiled roof. */
  function house(x0, z0, w, d, { door = 'south', h = 4 } = {}) {
    const x1 = x0 + w - 1, z1 = z0 + d - 1;
    box(x0, G0, z0, x1, G0 + h - 1, z1, B.SMOOTH_SANDSTONE); box(x0 + 1, G0, z0 + 1, x1 - 1, G0 + h - 1, z1 - 1, B.AIR);
    for (const [x, z] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) box(x, G0, z, x, G0 + h - 1, z, B.STRIPPED_SPRUCE_LOG);
    box(x0, G0 + h - 1, z0, x1, G0 + h - 1, z1, B.SPRUCE_PLANKS); box(x0 + 1, G0 + h - 1, z0 + 1, x1 - 1, G0 + h - 1, z1 - 1, B.AIR);
    const mx = x0 + (w >> 1), mz = z0 + (d >> 1);
    if (door === 'south') box(mx, G0, z1, mx, G0 + 1, z1, B.AIR); if (door === 'north') box(mx, G0, z0, mx, G0 + 1, z0, B.AIR);
    if (door === 'east') box(x1, G0, mz, x1, G0 + 1, mz, B.AIR); if (door === 'west') box(x0, G0, mz, x0, G0 + 1, mz, B.AIR);
    for (let x = x0 + 2; x < x1 - 1; x += 3) for (const z of [z0, z1]) put(x, G0 + 2, z, B.SPRUCE_PLANKS);
    roof(x0, z0, x1, z1, G0 + h, { oh: 1 });
  }
  const tree = (x, z, kind = 'oak') => {
    const y0 = G0 + landHeight(x, z), logs = { oak: B.OAK_LOG, pine: B.SPRUCE_LOG, cherry: B.CHERRY_LOG, willow: B.OAK_LOG }[kind], leaves = { oak: B.OAK_LEAVES, pine: B.SPRUCE_LEAVES, cherry: B.CHERRY_LEAVES, willow: B.AZALEA_LEAVES }[kind];
    const ht = kind === 'pine' ? 6 + Math.floor(rand(x, z, 7) * 4) : 4 + Math.floor(rand(x, z, 7) * 2);
    box(x, y0, z, x, y0 + ht, z, logs);
    if (kind === 'pine') { for (let k = 0; k < ht - 1; k++) { const r = Math.max(0, Math.floor((ht - k) / 2.6)); for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) if (Math.abs(dx) + Math.abs(dz) <= r + (k % 2) && (dx || dz)) put(x + dx, y0 + 2 + k, z + dz, leaves); } put(x, y0 + ht + 1, z, leaves); return; }
    for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) for (let dy = -1; dy <= 2; dy++) if (Math.abs(dx) + Math.abs(dz) + Math.max(0, dy) <= 3 && rand(x + dx, z + dz, dy + 9) > .15) put(x + dx, y0 + ht + dy, z + dz, leaves);
    if (kind === 'willow') for (let dx = -2; dx <= 2; dx += 2) for (let dz = -2; dz <= 2; dz += 2) if (dx || dz) box(x + dx, y0 + ht - 3, z + dz, x + dx, y0 + ht - 1, z + dz, leaves);
  };

  // ---------------------------------------------------------------- Haojing
  const W = { x0: -20, z0: -14, x1: 76, z1: 78, h: 10 };
  const wallRun = (x0, z0, x1, z1) => {
    box(x0, G0, z0, x1, G0 + 1, z1, B.STONE_BRICKS); box(x0, G0 + 2, z0, x1, G0 + W.h - 1, z1, B.PACKED_MUD);
    for (let y = G0 + 3; y < G0 + W.h; y += 3) box(x0, y, z0, x1, y, z1, B.MUD_BRICKS); // the courses of rammed earth
  };
  wallRun(W.x0, W.z1 - 2, W.x1, W.z1); wallRun(W.x0, W.z0, W.x1, W.z0 + 2); wallRun(W.x0, W.z0, W.x0 + 2, W.z1); wallRun(W.x1 - 2, W.z0, W.x1, W.z1);
  // battlements along the outer edge, the walkway on top
  for (let x = W.x0; x <= W.x1; x += 2) { put(x, G0 + W.h, W.z1, B.MUD_BRICKS); put(x, G0 + W.h, W.z0, B.MUD_BRICKS); }
  for (let z = W.z0; z <= W.z1; z += 2) { put(W.x0, G0 + W.h, z, B.MUD_BRICKS); put(W.x1, G0 + W.h, z, B.MUD_BRICKS); }
  // the south gate: a passage through the wall, a gate tower over it
  const [gx] = SITES.haojing.gate;
  box(gx - 3, G0, W.z1 - 2, gx + 3, G0 + 6, W.z1, B.AIR);
  for (const x of [gx - 4, gx + 4]) box(x, G0, W.z1 - 3, x, G0 + 7, W.z1 + 1, B.STONE_BRICKS);
  box(gx - 4, G0 + 7, W.z1 - 3, gx + 4, G0 + 7, W.z1 + 1, B.STONE_BRICKS);
  hall(gx - 7, W.z1 - 3, gx + 7, W.z1 + 1, G0 + W.h + 1, 4, { door: 'north', doorW: 2, floor: B.SPRUCE_PLANKS });
  roof(gx - 7, W.z1 - 3, gx + 7, W.z1 + 1, G0 + W.h + 5, { oh: 2 });
  // the avenue and the courtyard before the hall
  for (let z = 14; z < W.z1 - 2; z++) for (let x = gx - 3; x <= gx + 3; x++) put(x, G0 - 1, z, Math.abs(x - gx) === 3 ? B.POLISHED_ANDESITE : rand(x, z, 6) < .2 ? B.GRAVEL : B.DIRT_PATH);
  for (let z = 12; z < 22; z++) for (let x = 14; x <= 44; x++) put(x, G0 - 1, z, (x + z) % 2 ? B.SMOOTH_STONE : B.POLISHED_ANDESITE);
  // houses along the avenue
  for (const [x, z, w, d, door] of [[12, 26, 9, 7, 'east'], [12, 36, 8, 8, 'east'], [13, 48, 8, 7, 'east'], [12, 59, 9, 8, 'east'], [37, 25, 9, 8, 'west'], [38, 37, 8, 7, 'west'], [37, 48, 9, 8, 'west'], [38, 60, 8, 7, 'west'],
    [-2, 28, 9, 8, 'south'], [-4, 44, 10, 8, 'south'], [-3, 58, 9, 9, 'south'], [50, 30, 10, 8, 'south'], [52, 46, 9, 9, 'south'], [54, 60, 10, 8, 'south']]) house(x, z, w, d, { door, h: 4 + Math.floor(rand(x, z, 3) * 2) });
  for (const [x, z] of [[24, 30], [34, 52], [24, 66], [6, 40], [48, 42], [62, 70], [-10, 20], [68, 26]]) tree(x, z, rand(x, z, 9) < .5 ? 'oak' : 'willow');
  // the great hall on its platform
  const Hx0 = 15, Hz0 = -8, Hx1 = 43, Hz1 = 10;
  box(Hx0 - 3, G0, Hz0 - 3, Hx1 + 3, G0 + 2, Hz1 + 3, B.STONE_BRICKS); box(Hx0 - 3, G0 + 2, Hz0 - 3, Hx1 + 3, G0 + 2, Hz1 + 3, B.POLISHED_ANDESITE);
  for (let k = 0; k < 3; k++) box(gx - 4, G0 + k, Hz1 + 4 + (2 - k), gx + 4, G0 + k, Hz1 + 4 + (2 - k), B.STONE_BRICKS); // the steps up
  hall(Hx0, Hz0, Hx1, Hz1, G0 + 3, 9, { door: 'south', doorW: 4, floor: B.DARK_OAK_PLANKS });
  // inside: a red carpet up the middle, the throne dais at the north end, pillars in two rows, lanterns
  for (let z = Hz0 + 4; z < Hz1; z++) for (let x = gx - 1; x <= gx + 1; x++) put(x, G0 + 2, z, B.RED_WOOL);
  box(gx - 4, G0 + 3, Hz0 + 1, gx + 4, G0 + 3, Hz0 + 3, B.DARK_OAK_PLANKS); box(gx - 3, G0 + 4, Hz0 + 1, gx + 3, G0 + 4, Hz0 + 2, B.DARK_OAK_PLANKS);
  box(gx - 5, G0 + 3, Hz0 + 1, gx + 5, G0 + 9, Hz0 + 1, B.RED_CONCRETE); box(gx - 3, G0 + 6, Hz0 + 1, gx + 3, G0 + 9, Hz0 + 1, B.GOLD_BLOCK); // the screen behind the throne
  for (let z = Hz0 + 4; z < Hz1; z += 4) for (const x of [gx - 6, gx + 6]) box(x, G0 + 3, z, x, G0 + 11, z, B.RED_CONCRETE);
  for (let z = Hz0 + 2; z < Hz1; z += 4) for (const x of [Hx0 + 2, Hx1 - 2]) put(x, G0 + 8, z, B.LANTERN);
  for (const x of [gx - 6, gx + 6]) for (let z = Hz0 + 6; z < Hz1; z += 4) put(x, G0 + 9, z + 1, B.LANTERN);
  // the double roof
  roof(Hx0, Hz0, Hx1, Hz1, G0 + 12, { oh: 3 });
  box(Hx0 + 4, G0 + 15, Hz0 + 3, Hx1 - 4, G0 + 17, Hz1 - 3, B.RED_CONCRETE);
  roof(Hx0 + 4, Hz0 + 3, Hx1 - 4, Hz1 - 3, G0 + 18, { oh: 2 });
  // the garden: a lotus pond, a pavilion, cherry trees and willows, a winding path
  const [px, pz] = SITES.haojing.pond;
  for (let x = px - 9; x <= px + 9; x++) for (let z = pz - 6; z <= pz + 7; z++) {
    const e = ((x - px) / 9.5) ** 2 + ((z - pz) / 7) ** 2; if (e > 1) continue;
    put(x, G0 - 1, z, B.WATER); put(x, G0 - 2, z, B.MUD); put(x, G0, z, B.AIR);
    if (rand(x, z, 11) < .18 && e < .8) put(x, G0, z, B.LILY_PAD);
  }
  for (let x = px - 10; x <= px + 10; x++) for (let z = pz - 7; z <= pz + 8; z++) { const e = ((x - px) / 9.5) ** 2 + ((z - pz) / 7) ** 2; if (e > 1 && e < 1.25) put(x, G0 - 1, z, B.SMOOTH_STONE); }
  const [vx, vz] = SITES.haojing.pavilion;
  box(vx - 4, G0, vz - 3, vx + 4, G0, vz + 3, B.SMOOTH_STONE);
  for (const [x, z] of [[vx - 4, vz - 3], [vx + 4, vz - 3], [vx - 4, vz + 3], [vx + 4, vz + 3]]) box(x, G0 + 1, z, x, G0 + 4, z, B.RED_CONCRETE);
  roof(vx - 4, vz - 3, vx + 4, vz + 3, G0 + 5, { oh: 2 });
  for (let x = vx - 3; x <= vx + 3; x++) for (const z of [vz - 3]) put(x, G0 + 1, z, B.DARK_OAK_FENCE);
  for (const [x, z] of [[50, -2], [70, 0], [68, 14], [50, 15], [55, -9], [66, -9]]) tree(x, z, rand(x, z, 1) < .55 ? 'cherry' : 'willow');
  for (let k = 0; k < 40; k++) { const x = 47 + Math.floor(rand(k, 1) * 26), z = -10 + Math.floor(rand(k, 2) * 30); if (((x - px) / 10) ** 2 + ((z - pz) / 7.5) ** 2 > 1.2 && world.getVoxel(x, G0, z) === B.AIR) put(x, G0, z, B.PINK_PETALS); }

  // ---------------------------------------------------------------- Mount Li
  const [lx, lz] = SITES.li.peak, peakY = G0 + landHeight(lx, lz);
  // the beacon tower on the summit: a square tower of stone and rammed earth, a platform on top
  box(lx - 3, peakY - 4, lz - 3, lx + 3, peakY + 6, lz + 3, B.MUD_BRICKS); // solid under the whole platform box(lx - 3, peakY + 7, lz - 3, lx + 3, peakY + 7, lz + 3, B.STONE_BRICKS);
  for (let x = lx - 3; x <= lx + 3; x += 2) for (const z of [lz - 3, lz + 3]) put(x, peakY + 8, z, B.STONE_BRICKS);
  for (let z = lz - 3; z <= lz + 3; z += 2) for (const x of [lx - 3, lx + 3]) put(x, peakY + 8, z, B.STONE_BRICKS);
  // steps winding up its east side, the keeper's hut beside it
  for (let k = 0; k < 7; k++) box(lx + 3, peakY + k, lz - 2 + k, lx + 4, peakY + k, lz - 2 + k, B.STONE_BRICKS);
  const hx = lx + 6, hz = lz + 4, hy = G0 + landHeight(hx, hz);
  box(hx - 2, hy, hz - 2, hx + 2, hy + 2, hz + 2, B.SPRUCE_PLANKS); box(hx - 1, hy, hz - 1, hx + 1, hy + 2, hz + 1, B.AIR); box(hx, hy, hz - 2, hx, hy + 1, hz - 2, B.AIR);
  roof(hx - 2, hz - 2, hx + 2, hz + 2, hy + 3, { oh: 1 });
  // the royal terrace (高台): a stone shelf with a balustrade on the open sides and a pavilion
  const [tx, tz] = SITES.li.terrace, ty = G0 + 12;
  box(tx - 7, ty - 1, tz - 7, tx + 7, ty - 1, tz + 7, B.POLISHED_ANDESITE);
  for (let x = tx - 7; x <= tx + 7; x++) { put(x, ty, tz + 7, B.DARK_OAK_FENCE); }
  for (let z = tz - 7; z <= tz + 7; z++) put(tx + 7, ty, z, B.DARK_OAK_FENCE);
  put(tx + 7, ty, tz + 3, B.AIR); put(tx + 7, ty, tz + 2, B.AIR); // a gap at the top of the steps
  for (const [x, z] of [[tx - 4, tz - 4], [tx + 2, tz - 4], [tx - 4, tz + 2], [tx + 2, tz + 2]]) box(x, ty, z, x, ty + 4, z, B.RED_CONCRETE);
  roof(tx - 4, tz - 4, tx + 2, tz + 2, ty + 5, { oh: 2 });
  // steps from the terrace down to the plain (east)
  for (let k = 0; k < 12; k++) box(tx + 8 + k, ty - 1 - k, tz + 2, tx + 8 + k, ty - 1 - k, tz + 3, B.STONE_BRICKS);
  // pines on the mountain
  for (let k = 0; k < 70; k++) {
    const a = rand(k, 3) * Math.PI * 2, r = 8 + rand(k, 4) * 28, x = Math.round(lx + Math.cos(a) * r), z = Math.round(lz + Math.sin(a) * r);
    if (Math.hypot(x - tx, z - tz) < 11 || Math.hypot(x - lx, z - lz) < 7 || Math.hypot(x - hx, z - hz) < 4 || x > -44) continue;
    if (Math.abs(z - tz - 2.5) < 2 && x > tx) continue;
    tree(x, z, 'pine');
  }
  // the plain: the road from the east, the mud pit, a few trees
  for (let x = -42; x < 125; x++) for (let z = -62; z <= -58; z++) if (landHeight(x, z) === 0) put(x, G0 - 1, z, Math.abs(z + 60) === 2 ? B.COARSE_DIRT : B.DIRT_PATH);
  const [mx, mz] = SITES.li.mud;
  for (let x = mx - 2; x <= mx + 2; x++) for (let z = mz - 2; z <= mz + 2; z++) if (Math.hypot(x - mx, z - mz) < 2.6) { put(x, G0 - 1, z, B.MUD); const id = world.getVoxel(x, G0, z); if (PASS.has(id)) put(x, G0, z, B.AIR); }
  for (const [x, z] of [[-10, -78], [6, -44], [24, -84], [40, -46], [58, -80], [-34, -92]]) tree(x, z, 'oak');
  // beacon towers on the lesser hills
  for (const [hx2, hz2] of SITES.hills) { const y = G0 + landHeight(hx2, hz2); box(hx2 - 1, y - 1, hz2 - 1, hx2 + 1, y + 4, hz2 + 1, B.MUD_BRICKS); box(hx2 - 2, y + 5, hz2 - 2, hx2 + 2, y + 5, hz2 + 2, B.STONE_BRICKS); }

  // ---------------------------------------------------------------- the lords' camp (north-east)
  const tent = (x, z, w, d, h, wool = B.WHITE_WOOL, door = 'south') => {
    for (let k = 0; k < h; k++) { const i = Math.min(k, Math.floor(w / 2) - 1); box(x - Math.floor(w / 2) + i, G0 + k, z - Math.floor(d / 2), x + Math.floor(w / 2) - i, G0 + k, z + Math.floor(d / 2), wool); }
    box(x - Math.floor(w / 2) + 1, G0, z - Math.floor(d / 2) + 1, x + Math.floor(w / 2) - 1, G0 + h - 2, z + Math.floor(d / 2) - 1, B.AIR);
    for (let k = 0; k < h - 1; k++) { const i = Math.min(k, Math.floor(w / 2) - 1); box(x - Math.floor(w / 2) + i + 1, G0 + k, z - Math.floor(d / 2) + 1, x + Math.floor(w / 2) - i - 1, G0 + k, z + Math.floor(d / 2) - 1, B.AIR); }
    if (door === 'south') box(x, G0, z + Math.floor(d / 2), x, G0 + 1, z + Math.floor(d / 2), B.AIR);
  };
  for (const [x, z] of [[80, -84], [86, -102], [108, -84], [116, -98], [84, -76], [112, -76], [76, -96]]) tent(x, z, 5, 5, 4, rand(x, z, 3) < .5 ? B.WHITE_WOOL : B.BROWN_WOOL);
  // the Lord of Qi's big tent: inside, a bed, a table, a lamp
  const [qx, qz] = SITES.camp.qiTent;
  tent(qx, qz, 11, 9, 6, B.BLUE_WOOL ?? B.WHITE_WOOL);
  box(qx - 4, G0 - 1, qz - 3, qx + 4, G0 - 1, qz + 3, B.SPRUCE_PLANKS);
  for (const [x, z] of [[qx - 4, qz - 3], [qx + 4, qz - 3]]) put(x, G0 + 2, z, B.LANTERN);

  // ---------------------------------------------------------------- the Quanrong camp (west)
  const yurt = (x, z, r, wool) => { for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) { const e = Math.hypot(dx, dz); if (e > r + .3) continue; const ht = e > r - .7 ? 2 : 3 + Math.round((r - e) * .6); box(x + dx, G0, z + dz, x + dx, G0 + ht, z + dz, wool); } box(x - r + 1, G0, z - r + 1, x + r - 1, G0 + 2, z + r - 1, B.AIR); box(x, G0, z + r, x, G0 + 1, z + r, B.AIR); };
  for (const [x, z, r] of [[-100, 50, 3], [-80, 48, 3], [-102, 70, 3], [-78, 72, 4], [-92, 80, 3], [-70, 60, 3]]) yurt(x, z, r, rand(x, z, 1) < .5 ? B.BROWN_WOOL : B.WHITE_WOOL);
  for (const [x, z] of [[-96, 62], [-84, 58]]) for (let dx = -1; dx <= 1; dx++) put(x + dx, G0, z, B.OAK_FENCE);

  // ---------------------------------------------------------------- the siege field (south of the wall)
  for (let k = 0; k < 30; k++) { const x = -18 + Math.floor(rand(k, 7) * 94), z = 84 + Math.floor(rand(k, 8) * 40); if (Math.abs(x - gx) > 8) put(x, G0 - 1, z, B.COARSE_DIRT); }
  for (const [x, z] of [[-12, 118], [70, 120], [-16, 96], [74, 92]]) tree(x, z, 'oak');

  return { groundAt, landHeight };
}

// ------------------------------------------------------------------ props
/** A fire: flickering flame boxes, embers and a point light. update(t, k): k 0 out … 1 blazing. */
export function fire(scene, at, { size = 1, light = 14 } = {}) {
  const g = new T.Group(); g.position.set(...at); scene.add(g);
  const flames = [];
  // flames: a hot yellow core low down, orange tongues round it, dark red tips; each flickers and licks upward
  for (let i = 0; i < 11; i++) {
    const core = i < 3, tip = i >= 8, s = core ? .34 : tip ? .16 : .24;
    const m = new T.Mesh(new T.BoxGeometry(s * size, (core ? .45 : .7) * size, s * size), new T.MeshBasicMaterial({ color: new T.Color(core ? 0xffc65a : tip ? 0xc8361a : 0xff7a22).multiplyScalar(core ? 1.5 : 1.2), transparent: true, opacity: core ? .85 : .7, depthWrite: false, blending: T.AdditiveBlending }));
    const a = i * 2.39, r = core ? .08 : tip ? .18 : .26;
    m.userData.base = [Math.cos(a) * r * size, Math.sin(a) * r * size, core ? .22 : tip ? .75 : .4];
    g.add(m); flames.push(m);
  }
  const l = new T.PointLight(0xff9a40, 0, light, 1.6); l.position.y = .8 * size; g.add(l);
  g.userData.update = (t, k = 1) => {
    g.visible = k > .02;
    flames.forEach((m, i) => {
      const [bx, bz, by] = m.userData.base, lick = (t * (1.6 + (i % 4) * .3) + i * .37) % 1, f = .8 + .3 * Math.sin(t * (9 + i) + i * 1.7) + .12 * Math.sin(t * 23 + i);
      m.scale.set(k * (1 - lick * .5), k * f, k * (1 - lick * .5));
      m.position.set(bx * (1 - lick * .4), (by + lick * .35) * size * k, bz * (1 - lick * .4));
      m.rotation.set(Math.sin(t * 3 + i) * .15, t * (1 + i * .3), 0);
    });
    l.intensity = k * light * (.85 + .15 * Math.sin(t * 17));
  };
  return g;
}
/** A big beacon fire with a column of smoke (a stack of grey boxes rising). */
export function beacon(scene, at, { size = 1.6, light = 18 } = {}) {
  const g = fire(scene, at, { size, light });
  const smoke = new T.Group(); g.add(smoke);
  const mats = Array.from({ length: 10 }, (_, i) => new T.MeshStandardMaterial({ color: 0x3a3634, transparent: true, opacity: .55, depthWrite: false, roughness: 1 }));
  const puffs = mats.map((m, i) => { const p = new T.Mesh(new T.BoxGeometry(1.2, 1.2, 1.2), m); smoke.add(p); return p; });
  const base = g.userData.update;
  g.userData.update = (t, k = 1) => {
    base(t, k);
    puffs.forEach((p, i) => { const u = ((t * .35 + i / puffs.length) % 1); p.position.set(Math.sin(i * 2.1 + t * .3) * .6 + u * 2.5, 1.4 * size + u * 14, Math.cos(i * 1.7) * .6); const s = (.8 + u * 2.6) * size * .7 * Math.min(1, k * 2); p.scale.setScalar(s); p.rotation.set(u * 2 + i, u * 3, 0); p.material.opacity = .55 * (1 - u) * Math.min(1, k * 2); });
  };
  return g;
}
/** A far beacon for the chain of fires: a tower silhouette on a distant ridge, a glow, and smoke. */
export function farBeacon(scene, at, scale = 3) {
  const g = new T.Group(); g.position.set(...at); scene.add(g);
  const tower = new T.Mesh(new T.BoxGeometry(1.2 * scale, 2.4 * scale, 1.2 * scale), new T.MeshBasicMaterial({ color: 0x1c1a22, fog: false })); tower.position.y = 1.2 * scale; g.add(tower);
  const glow = new T.Mesh(new T.SphereGeometry(1, 16, 10), new T.MeshBasicMaterial({ color: new T.Color(0xffa040).multiplyScalar(4), transparent: true, opacity: .9, depthWrite: false, blending: T.AdditiveBlending, fog: false })); glow.position.y = 2.6 * scale; g.add(glow);
  g.userData.update = (t, k) => { glow.visible = k > .02; glow.scale.setScalar(scale * (.7 + .25 * Math.sin(t * 7 + at[0])) * k); };
  return g;
}
/** A war chariot: a box on two big spoked wheels, a shaft forward. Its wheels turn with the ground travelled. */
export function chariot(scene, { c = '#6a3a1e', trim = '#c0392b' } = {}) {
  const g = new T.Group(); scene.add(g);
  part(g, [1.3, .12, 1.0], [0, .95, 0], { all: c, top: shade(c, 1.1) });
  for (const [w, h, d, x, z] of [[1.3, .5, .06, 0, .5], [.06, .5, 1, -.65, 0], [.06, .5, 1, .65, 0]]) part(g, [w, h, d], [x, 1.25, z], { all: c, front: g2 => { g2.r(0, 0, 1, 1, c); g2.r(0, 0, 1, .15, trim); } });
  part(g, [.08, .08, 2.6], [0, .95, -1.6], c); part(g, [1.8, .08, .08], [0, .98, -2.8], c); // shaft and yoke
  const wheels = [-1, 1].map(s => {
    const w = new T.Group(); w.position.set(s * .82, .8, .1); g.add(w);
    const rim = new T.Mesh(new T.TorusGeometry(.78, .05, 6, 18), new T.MeshStandardMaterial({ color: 0x4a2a14, roughness: .9 })); rim.rotation.y = Math.PI / 2; w.add(rim);
    for (let i = 0; i < 9; i++) { const sp = part(w, [.03, 1.5, .03], [0, 0, 0], '#5a3a1e'); sp.rotation.x = i / 9 * Math.PI; }
    part(w, [.14, .14, .14], [0, 0, 0], '#2a1a10');
    return w;
  });
  g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  g.userData.roll = dist => { for (const w of wheels) w.rotation.x = -dist / .8; };
  return g;
}
/** The great fish from the Eastern Sea (Qi's tribute). */
export function bigFish(scene) {
  const g = new T.Group(); scene.add(g);
  part(g, [.5, .7, 2.2], [0, 0, 0], { sides: g2 => { g2.r(0, 0, 1, 1, '#7a9ab0'); for (let i = 0; i < 12; i++) for (let j = 0; j < 4; j++) g2.r(i / 12, j / 4 + (i % 2) * .1, .06, .1, '#9ab8cc'); g2.r(0, .7, 1, .3, '#e8eef0'); }, top: '#4a6a80', bottom: '#e8eef0' });
  const tail = part(g, [.08, .9, .5], [0, .1, 1.3], '#4a6a80'); g.userData.tail = tail;
  for (const s of [-1, 1]) { part(g, [.02, .12, .12], [s * .26, .12, -.85], '#f2f2f2'); part(g, [.02, .06, .06], [s * .27, .12, -.86], '#101010'); }
  part(g, [.3, .1, .1], [0, -.12, -1.12], '#c06a6a');
  return g;
}
/** A guqin on a low table, its strings (one of them snaps). */
export function guqin(scene) {
  const g = new T.Group(); scene.add(g);
  part(g, [.5, .4, 1.2], [0, .2, 0], '#5a2a14'); part(g, [.36, .08, 1.3], [0, .45, 0], '#2a1410');
  const strings = Array.from({ length: 7 }, (_, i) => part(g, [.008, .008, 1.2], [-.14 + i * .047, .5, 0], '#f2e8c8'));
  g.userData.strings = strings;
  return g;
}
/** A tribute chest of gold (the thousand gold): its lid opens on cue. */
export function goldChest(scene) {
  const g = new T.Group(); scene.add(g);
  part(g, [1, .55, .65], [0, .28, 0], { all: '#7a2a14', front: g2 => { g2.r(0, 0, 1, 1, '#7a2a14'); g2.r(0, .4, 1, .1, '#d8b04a'); g2.r(.42, .35, .16, .25, '#d8b04a'); } });
  const lid = new T.Group(); lid.position.set(0, .55, .32); g.add(lid); part(lid, [1, .14, .65], [0, .07, -.32], '#8a3a1a');
  for (let i = 0; i < 8; i++) glowBox(g, [.16, .06, .1], [-.3 + (i % 4) * .2, .56, -.15 + Math.floor(i / 4) * .2], 0xffd060, 1.4);
  g.userData.lid = lid;
  return g;
}
/** A sedan chair (Bao Si arrives in it), carried on two poles. */
export function sedan(scene) {
  const g = new T.Group(); scene.add(g);
  part(g, [1.1, 1.5, 1.1], [0, 1.25, 0], { all: '#8a1a14', front: g2 => { g2.r(0, 0, 1, 1, '#8a1a14'); g2.r(.12, .15, .76, .7, '#e8c860'); g2.r(.16, .2, .68, .6, '#c84a3a'); } });
  part(g, [1.3, .18, 1.3], [0, 2.08, 0], '#2a1a14'); part(g, [.3, .3, .3], [0, 2.3, 0], '#d8b04a', { metalness: .7 });
  for (const s of [-1, 1]) part(g, [.08, .08, 3.6], [s * .62, .95, 0], '#5a3a1e');
  g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  return g;
}
/** A battering ram: a log under a little roof on wheels, swung by the warriors inside. */
export function ram(scene) {
  const g = new T.Group(); scene.add(g);
  part(g, [1.8, .12, 4.2], [0, 2.3, 0], '#5a3a1e'); for (const s of [-1, 1]) for (const z of [-1.6, 1.6]) part(g, [.12, 2.2, .12], [s * .85, 1.15, z], '#5a3a1e');
  const log = new T.Group(); log.position.set(0, 1.5, 0); g.add(log); part(log, [.4, .4, 4.6], [0, 0, 0], { all: '#6b4a2c', front: '#a8823a' }); g.userData.log = log;
  for (const s of [-1, 1]) for (const z of [-1.4, 1.4]) { const w = new T.Mesh(new T.CylinderGeometry(.4, .4, .14, 12), new T.MeshStandardMaterial({ color: 0x3a2414 })); w.rotation.z = Math.PI / 2; w.position.set(s * .95, .4, z); g.add(w); }
  g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  return g;
}
/** The gate's two leaves (they shake under the ram, then burst open). */
export function gateLeaves(scene, [x, y, z]) {
  const g = new T.Group(); g.position.set(x, y, z); scene.add(g);
  const leaves = [-1, 1].map(s => { const h = new T.Group(); h.position.set(s * 3.5, 0, 0); g.add(h); part(h, [3.5, 7, .3], [-s * 1.75, 3.5, 0], { all: '#4a2a14', front: g2 => { g2.noise('#4a2a14', .06, 3, 2); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) g2.r(.12 + i * .22, .12 + j * .22, .05, .05, '#b8954a'); } }); return h; });
  g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  g.userData.leaves = leaves;
  return g;
}
/** A banner on a pole planted in the ground, its cloth rippling. */
export function standard(scene, at, c, glyph, h = 4) {
  const g = new T.Group(); g.position.set(...at); scene.add(g);
  part(g, [.1, h, .1], [0, h / 2, 0], '#4a2a14');
  const cloth = new T.Mesh(new T.PlaneGeometry(1.4, 2, 10, 4), new T.MeshStandardMaterial({ map: canvasTexture(140, 200, g2 => { g2.noise(c, .06, 3, 2); g2.r(0, 0, .08, 1, shade(c, .7)); g2.p.fillStyle = '#f6ecd0'; g2.p.font = `900 ${g2.w * .7}px serif`; g2.p.textAlign = 'center'; g2.p.textBaseline = 'middle'; g2.p.fillText(glyph, g2.w * .54, g2.h * .45); }), side: T.DoubleSide, roughness: .9 }));
  cloth.position.set(.75, h - 1.1, 0); g.add(cloth); cloth.castShadow = true;
  const base = cloth.geometry.attributes.position.array.slice();
  g.userData.update = t => { const p = cloth.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = base[i * 3] + .7; p.setZ(i, Math.sin(x * 3 - t * 5 + at[0]) * .18 * x); } p.needsUpdate = true; cloth.geometry.computeVertexNormals(); };
  return g;
}
