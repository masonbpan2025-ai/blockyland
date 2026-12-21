// The sets of The Age of Broken Blocks · Gemini 4 Edition: grand, historically rich architecture in one world
// (ground level y = 4). Features a luxurious, gilded Hallowed Citadel (for dramatic contrast with the cramped
// smaller Eastern Palace at SITES.eastPalace), detailed countryside & realm landmarks, united Jin, and toggleable
// Citadel ruins & convoy wagon props for the post-sack move east.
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
  eastPalace: [68, -34],
  field: [29, 100],
};

const PASS = new Set([
  B.TORCH, B.WALL_TORCH, B.SHORT_GRASS, B.TALL_GRASS, B.POPPY, B.DANDELION, B.LANTERN,
  B.OAK_LEAVES, B.SPRUCE_LEAVES, B.CHERRY_LEAVES, B.MANGROVE_LEAVES, B.BIRCH_LEAVES,
  B.LILY_PAD, B.PINK_PETALS, B.OAK_FENCE, B.SPRUCE_FENCE, B.DARK_OAK_FENCE,
  B.VINE, B.DEAD_BUSH, B.WHEAT, B.SNOW_LAYER,
].filter(Boolean));

/** Height of the land above G0 at (x, z): the beacon's mountain, the northern peaks; flat on the sets. */
export function landHeight(x, z) {
  const [px, pz] = SITES.peak.top, d = Math.hypot(x - px, z - pz);
  let h = 30 * Math.exp(-(d * d) / (2 * 21 * 21)) + 8 * Math.exp(-((x - px - 6) ** 2 + (z - pz + 22) ** 2) / (2 * 14 * 14));
  for (const [hx, hz, r, hh] of [[122, -106, 16, 30], [86, -112, 13, 22], [126, -60, 11, 16], [62, -110, 9, 12]]) {
    const e = Math.hypot(x - hx, z - hz);
    h = Math.max(h, hh * Math.exp(-(e * e) / (2 * r * r)));
  }
  const flat = [
    [-24, -18, 80, 127], [-112, -48, -54, 84], [-112, 86, -46, 127],
    [-40, -100, 58, -50], [80, -86, 112, -50], [80, -36, 127, 127],
    [54, -46, 86, -16],
  ];
  if (flat.some(([x0, z0, x1, z1]) => x >= x0 && x <= x1 && z >= z0 && z <= z1)) h = Math.min(h, 0);
  return Math.max(0, Math.round(h));
}

export function landAt(x, z) {
  if (x >= 102 && z > -36) return 'sea';
  if (x >= 80 && z > -36) return 'qi';
  if (x >= 60 && z <= -46) return 'yan';
  if (x < -54 && z > 84) return 'ash';
  if (x < -54 && z > 14) return 'chu';
  if (x < -54 && z > -50) return 'qin';
  if (x > -44 && x < 54 && z < -46) return 'jin';
  return 'plain';
}

// ------------------------------------------------------------------ the places far apart (layout 'apart', 2026-12-03)
// The user, on clip 1 of episode 1's rebuild: "each realm should be far away from the Hallowed Citadel and from each
// other so that the background is consistent with the realm's setup" (src/cinema/broken-blocks/GUIDELINE.md, section 0,
// "Places far apart"). Today's world packs every place into one square 240 m across; in the 'apart' layout each is
// built from the same coordinates, its own ("local": SITES and every mark measured so far), shifted by its offset, days'
// ride apart: 2.4-5.2 km from the Citadel and at least 2.0 km from each other, far past the camera's far plane
// (600-700 m) and any haze. A clip writes a mark in its place's own coordinates and moves it with placeAt().
/**
 * name: { offset: [dx, dz] (world = local + offset; multiples of 16, so a place's chunks line up with its blocks),
 *   box: [x0, z0, x1, z1] the blocks built, local, inclusive, whole chunks, centre: [x, z] local } and, from the
 *   Citadel's middle (28, 32), its bearing (degrees clockwise from north) and distance (m), the story's line that decides it.
 * citadel   0, 0          the city, the field before the gate, the beacon's mountain behind it (STORY "Places")
 * qin       270, 2592     "Qin ... in the west"
 * chu       225, 2797     "Chu ... in the southwest"
 * ash       237, 5210     "The Ashen March ... at the world's edge in the southwest, past Chu's swamps"
 * jin       0, 2594       "Jin ... in the north"
 * yan       45, 2790      "Yan ... in the northeast"
 * eastPalace 90, 2392    "The Eastern Keep ... Far to the east" (on the east road, VIII.4)
 * qi        90, 4600      "Qi ... in the east": a port on the sea, beyond the Eastern Keep
 */
export const PLACES = {
  citadel: { offset: [0, 0], box: [-144, -144, 127, 127], centre: [28, 32] },
  eastPalace: { offset: [2352, 64], box: [32, -80, 95, -1], centre: [68, -34] },
  qin: { offset: [-2480, 32], box: [-160, -80, -33, 47], centre: [-84, 0] },
  chu: { offset: [-1872, 1968], box: [-160, -16, -33, 111], centre: [-80, 40] },
  ash: { offset: [-4256, 2768], box: [-160, 48, -33, 175], centre: [-84, 104] },
  jin: { offset: [16, -2480], box: [-48, -144, 63, -33], centre: [10, -82] },
  yan: { offset: [1904, -1872], box: [32, -160, 175, -17], centre: [96, -70] },
  qi: { offset: [4528, 0], box: [48, -48, 143, 127], centre: [100, 36] },
};
/** Today's world: every place where it is drawn now, in the one square (buildSets(stage) with no options). */
export const PACKED = 'packed', APART = 'apart';
const offsetIn = (name, layout) => (layout === APART ? PLACES[name]?.offset ?? [0, 0] : [0, 0]);
/** A place's offset in a layout ([0, 0] in today's 'packed' world). */
export const offsetOf = (name, layout = APART) => [...offsetIn(name, layout)];
/**
 * A mark written in its place's own coordinates, in the world: placeAt('qin', -84, -5) -> [x, z];
 * placeAt('qin', [-75.4, 6.15, 6.2]) -> [x, 6.15, z]; placeAt('qin', [x, z]) -> [x, z]. The layout is the last argument.
 */
export function placeAt(name, x, z, layout = APART) {
  if (!PLACES[name]) throw new Error(`placeAt: no place ${name}`);
  if (Array.isArray(x)) { const [ox, oz] = offsetIn(name, typeof z === 'string' ? z : layout); return x.length === 3 ? [x[0] + ox, x[1], x[2] + oz] : [x[0] + ox, x[1] + oz]; }
  const [ox, oz] = offsetIn(name, layout); return [x + ox, z + oz];
}
/** The place whose blocks are at world (x, z): in 'apart', the place whose box holds it, else the nearest place within
 *  `reach` metres of its box (a lens in the air off its blocks), else null; in 'packed', today's regions of the square
 *  (landAt; the Eastern Keep's corner; the plain and the mountain are the Citadel's). */
export function siteOf(x, z, layout = APART, reach = 1000) {
  if (layout !== APART) {
    if (x >= 54 && x <= 80 && z >= -46 && z <= -16) return 'eastPalace';
    const k = landAt(x, z);
    return k === 'sea' ? 'qi' : k === 'plain' ? 'citadel' : k;
  }
  let best = null, bd = reach;
  for (const [name, p] of Object.entries(PLACES)) {
    const lx = x - p.offset[0], lz = z - p.offset[1], [x0, z0, x1, z1] = p.box;
    const d = Math.hypot(Math.max(x0 - lx, 0, lx - x1 - 1), Math.max(z0 - lz, 0, lz - z1 - 1));
    if (d === 0) return name;
    if (d < bd) { bd = d; best = name; }
  }
  return best;
}
/** Bearing (degrees clockwise from north) and distance from one world point [x, z] to another. */
export function bearingTo([x0, z0], [x1, z1]) {
  const dx = x1 - x0, dz = z1 - z0;
  return { bearing: ((Math.atan2(dx, -dz) * 180 / Math.PI) + 360) % 360, distance: Math.hypot(dx, dz) };
}
const ZERO = () => 0;
/** The Citadel's own land: the beacon's mountain (landHeight's), the city and the south flat; no realm's hills. */
function citadelHeight(x, z) {
  const [px, pz] = SITES.peak.top, d = Math.hypot(x - px, z - pz);
  let h = 30 * Math.exp(-(d * d) / (2 * 21 * 21)) + 8 * Math.exp(-((x - px - 6) ** 2 + (z - pz + 22) ** 2) / (2 * 14 * 14));
  if (x >= -24 && x <= 80 && z >= -18 && z <= 127) h = Math.min(h, 0);
  return Math.max(0, Math.round(h));
}
/** Yan's own land: its snow peaks (landHeight's), whole now, flat round the keep. */
function yanHeight(x, z) {
  let h = 0;
  for (const [hx, hz, r, hh] of [[122, -106, 16, 30], [86, -112, 13, 22], [126, -60, 11, 16], [62, -110, 9, 12]]) {
    const e = Math.hypot(x - hx, z - hz);
    h = Math.max(h, hh * Math.exp(-(e * e) / (2 * r * r)));
  }
  if (x >= 80 && x <= 112 && z >= -86 && z <= -50) h = Math.min(h, 0);
  return Math.max(0, Math.round(h));
}
/** Each place's own land in the 'apart' layout, local: its height above G0 and its kind of ground (as landAt names them). */
export const LANDS = {
  citadel: { height: citadelHeight, kind: () => 'plain' },
  eastPalace: { height: ZERO, kind: () => 'plain' },
  qin: { height: ZERO, kind: () => 'qin' },
  chu: { height: ZERO, kind: () => 'chu' },
  ash: { height: ZERO, kind: () => 'ash' },
  jin: { height: ZERO, kind: () => 'jin' },
  yan: { height: yanHeight, kind: () => 'yan' },
  qi: { height: ZERO, kind: x => (x >= 102 ? 'sea' : 'qi') },
};
/** The land's height above G0 at world (x, z) in the 'apart' layout (0 off every place's blocks). */
export function apartHeight(x, z) {
  const name = siteOf(x, z, APART, 0); if (!name) return 0;
  const [ox, oz] = PLACES[name].offset; return LANDS[name].height(x - ox, z - oz);
}

/**
 * Build the episode's sets into the stage's world. With no options: today's world, every place in one square of
 * x, z -112..127 (the old film and episode 2 build this, and it must not change). With { layout: 'apart' } (episode 1's
 * rebuild, 2026-12-03): each place in PLACES built from the same coordinates, its own, shifted by its offset, days apart
 * (the chunks it needs are created here and the light is propagated); { places: ['citadel', 'qin'] } builds only those.
 * -> { groundAt(x, z), landHeight(x, z) } in world coordinates (and { layout, places } for 'apart').
 */
export function buildSets(stage, { layout = 'packed', places = null } = {}) {
  // Every section below is written in its place's own coordinates. In today's world they are the world's: put, fill
  // and the world are the stage's own, and the land is landHeight/landAt. In the 'apart' layout they are shifted by the
  // offset O of the place being built, and the land is that place's own (heightOf, kindOf: LANDS).
  const apart = layout === 'apart';
  let O = [0, 0], heightOf = landHeight, kindOf = landAt;
  const { put, fill, world } = apart ? {
    put: (x, y, z, id) => stage.put(x + O[0], y, z + O[1], id),
    fill: (x0, y0, z0, x1, y1, z1, id) => stage.fill(x0 + O[0], y0, z0 + O[1], x1 + O[0], y1, z1 + O[1], id),
    world: { getVoxel: (x, y, z) => stage.world.getVoxel(x + O[0], y, z + O[1]) },
  } : stage;
  const groundIn = w => (x, z) => {
    const fx = Math.floor(x), fz = Math.floor(z);
    let y = G0 - 1;
    while (y < 80) {
      const id = w.getVoxel(fx, y, fz);
      if (!id || id === B.AIR || PASS.has(id) || id === B.WATER) break;
      y++;
    }
    return Math.max(G0, y);
  };
  const groundAt = groundIn(world);
  const box = (x0, y0, z0, x1, y1, z1, id) => fill(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1), Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1), id);
  const at = (x, z) => G0 + heightOf(x, z);

  // ---------------------------------------------------------------- the land
  const TERRA = [B.TERRACOTTA, B.ORANGE_TERRACOTTA, B.RED_TERRACOTTA, B.BROWN_TERRACOTTA, B.YELLOW_TERRACOTTA, B.WHITE_TERRACOTTA, B.LIGHT_GRAY_TERRACOTTA];
  /** The ground over blocks x0..x1-1, z0..z1-1: stone, then the land's own soil and surface, grass and flowers. */
  function layLand(x0, z0, x1, z1) {
    for (let x = x0; x < x1; x++) for (let z = z0; z < z1; z++) {
      const h = heightOf(x, z), top = G0 - 1 + h, land = kindOf(x, z), r = rand(x, z, 1);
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
      if (surf === B.GRASS && h < 16 && rand(x, z, 3) < .1) put(x, top + 1, z, rand(x, z, 4) < .78 ? B.SHORT_GRASS : rand(x, z, 5) < .5 ? B.POPPY : B.DANDELION);
      if (land === 'ash' && rand(x, z, 3) < .04) put(x, top + 1, z, B.DEAD_BUSH ?? B.AIR);
    }
  }
  /** Chu's pools of black water among the mangroves, over blocks x0..x1-1, z0..z1-1 (none under the deck). */
  function swamp(x0, z0, x1, z1) {
    for (let x = x0; x < x1; x++) for (let z = z0; z < z1; z++) {
      const n = Math.sin(x * .21) + Math.cos(z * .17) + Math.sin((x + z) * .11) + rand(x, z, 8) * .6;
      if (n > .55 && !(x > -95 && x < -60 && z > 30 && z < 50)) {
        put(x, G0 - 1, z, B.WATER); put(x, G0 - 2, z, B.MUD);
        put(x, G0, z, rand(x, z, 9) < .07 ? B.LILY_PAD : B.AIR);
      }
    }
  }

  // ---------------------------------------------------------------- helpers
  function roof(x0, z0, x1, z1, y, { oh = 1, tile = B.BRICKS, ridge = B.RED_TERRACOTTA, under = B.DARK_OAK_PLANKS } = {}) {
    let a = x0 - oh, b = x1 + oh, c = z0 - oh, d = z1 + oh, k = 0;
    while (a <= b && c <= d) {
      box(a, y + k, c, b, y + k, d, k === 0 ? under : tile);
      if (k === 0) { box(a, y, c, b, y, c, tile); box(a, y, d, b, y, d, tile); box(a, y, c, a, y, d, tile); box(b, y, c, b, y, d, tile); }
      if (b - a <= 1 || d - c <= 1) {
        if (b - a > 1) box(a, y + k + 1, c, b, y + k + 1, c, ridge);
        else if (d - c > 1) box(a, y + k + 1, c, a, y + k + 1, d, ridge);
        break;
      }
      a++; b--; c++; d--; k++;
    }
  }
  function shell(x0, z0, x1, z1, y, h, wall, { door, doorW = 1, floor, windows } = {}) {
    box(x0, y, z0, x1, y + h - 1, z1, wall);
    box(x0 + 1, y, z0 + 1, x1 - 1, y + h - 1, z1 - 1, B.AIR);
    if (floor) box(x0, y - 1, z0, x1, y - 1, z1, floor);
    const mx = Math.round((x0 + x1) / 2), mz = Math.round((z0 + z1) / 2), dh = Math.min(h - 2, 3);
    if (door === 'south') box(mx - doorW, y, z1, mx + doorW, y + dh, z1, B.AIR);
    if (door === 'north') box(mx - doorW, y, z0, mx + doorW, y + dh, z0, B.AIR);
    if (door === 'east') box(x1, y, mz - doorW, x1, y + dh, mz + doorW, B.AIR);
    if (door === 'west') box(x0, y, mz - doorW, x0, y + dh, mz + doorW, B.AIR);
    if (windows) {
      for (let x = x0 + 2; x < x1 - 1; x += 3) for (const z of [z0, z1]) put(x, y + 2, z, windows);
      for (let z = z0 + 2; z < z1 - 1; z += 3) for (const x of [x0, x1]) put(x, y + 2, z, windows);
    }
  }
  const crenel = (x0, z0, x1, z1, y, id) => {
    for (let x = x0; x <= x1; x += 2) { put(x, y, z0, id); put(x, y, z1, id); }
    for (let z = z0; z <= z1; z += 2) { put(x0, y, z, id); put(x1, y, z, id); }
  };
  function tree(x, z, kind = 'oak') {
    const y0 = groundAt(x, z), logs = { oak: B.OAK_LOG, pine: B.SPRUCE_LOG, cherry: B.CHERRY_LOG, mangrove: B.MANGROVE_LOG, dead: B.DARK_OAK_LOG }[kind];
    const leaves = { oak: B.OAK_LEAVES, pine: B.SPRUCE_LEAVES, cherry: B.CHERRY_LEAVES, mangrove: B.MANGROVE_LEAVES }[kind];
    const ht = kind === 'pine' ? 6 + Math.floor(rand(x, z, 7) * 5) : kind === 'mangrove' ? 7 + Math.floor(rand(x, z, 7) * 3) : 4 + Math.floor(rand(x, z, 7) * 2);
    if (kind === 'mangrove') for (const [dx, dz] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) box(x + dx, y0 - 1, z + dz, x + dx, y0 + 1, z + dz, B.MANGROVE_ROOTS);
    box(x, y0, z, x, y0 + ht, z, logs);
    if (kind === 'dead') { put(x + 1, y0 + ht - 1, z, logs); put(x - 1, y0 + ht - 2, z, logs); return; }
    if (kind === 'pine') {
      for (let k = 0; k < ht - 1; k++) {
        const r = Math.max(0, Math.floor((ht - k) / 2.6));
        for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) if (Math.abs(dx) + Math.abs(dz) <= r + (k % 2) && (dx || dz)) {
          put(x + dx, y0 + 2 + k, z + dz, leaves);
          if (kindOf(x, z) === 'yan' && rand(x + dx, z + dz, k) < .5) put(x + dx, y0 + 3 + k, z + dz, B.SNOW_LAYER ?? leaves);
        }
      }
      put(x, y0 + ht + 1, z, leaves);
      return;
    }
    const R = kind === 'mangrove' ? 3 : 2;
    for (let dx = -R; dx <= R; dx++) for (let dz = -R; dz <= R; dz++) for (let dy = -1; dy <= 2; dy++) {
      if (Math.abs(dx) + Math.abs(dz) + Math.max(0, dy) <= R + 1 && rand(x + dx, z + dz, dy + 9) > .15) put(x + dx, y0 + ht + dy, z + dz, leaves);
    }
    if (kind === 'mangrove') for (let dx = -R; dx <= R; dx += 2) for (let dz = -R; dz <= R; dz += 2) if ((dx || dz) && rand(x + dx, z + dz, 4) < .6) box(x + dx, y0 + ht - 4, z + dz, x + dx, y0 + ht - 2, z + dz, B.VINE ?? leaves);
  }
  const beaconBase = (x, y, z) => { box(x - 1, y, z - 1, x + 1, y, z + 1, B.IRON_BLOCK); put(x, y + 1, z, B.BEACON); return y + 2; };
  /** A spire over a square tower top (x0..x1, z0..z1) from y: a stepped cone of slate tiles, a gold finial. */
  const spire = (x0, z0, x1, z1, y, { tile = B.DEEPSLATE_TILES, tip = B.GOLD_BLOCK, steep = 2 } = {}) => {
    let a = x0, b = x1, c = z0, d = z1, k = 0;
    while (a <= b && c <= d) { for (let j = 0; j < steep; j++) box(a, y + k * steep + j, c, b, y + k * steep + j, d, tile); a++; b--; c++; d--; k++; }
    const mx = Math.round((x0 + x1) / 2), mz = Math.round((z0 + z1) / 2), top = y + k * steep;
    put(mx, top, mz, tip); put(mx, top + 1, mz, B.END_ROD ?? tip); return top + 2;
  };
  /** A round-shouldered tower: a square stone shaft with quartz courses, arrow slits, a gold-and-quartz parapet, a spire. */
  const tower = (cx, cz, r, y0, h, { spireTile } = {}) => {
    box(cx - r, y0, cz - r, cx + r, y0 + h, cz + r, B.STONE_BRICKS);
    for (let y = y0 + 4; y < y0 + h; y += 5) box(cx - r, y, cz - r, cx + r, y, cz + r, B.CHISELED_STONE_BRICKS ?? B.STONE_BRICKS);
    for (let y = y0 + 3; y < y0 + h - 1; y += 5) for (const [x, z] of [[cx, cz - r], [cx, cz + r], [cx - r, cz], [cx + r, cz]]) put(x, y, z, B.YELLOW_STAINED_GLASS ?? B.GLASS);
    box(cx - r - 1, y0 + h + 1, cz - r - 1, cx + r + 1, y0 + h + 1, cz + r + 1, B.QUARTZ_BLOCK);
    box(cx - r - 1, y0 + h + 2, cz - r - 1, cx + r + 1, y0 + h + 2, cz + r + 1, B.GOLD_BLOCK);
    return spire(cx - r, cz - r, cx + r, cz + r, y0 + h + 3, { tile: spireTile });
  };
  const lampPost = (x, z, y = G0, post = B.OAK_FENCE) => { box(x, y, z, x, y + 2, z, post); put(x, y + 3, z, B.LANTERN); };

  // ---------------------------------------------------------------- I. THE GRAND & LUXURIOUS HALLOWED CITADEL
  function citadel() {
    const W = { x0: -20, z0: -14, x1: 76, z1: 78, h: 10 }, [gx] = SITES.citadel.gate;
    const wallRun = (x0, z0, x1, z1) => {
      box(x0, G0, z0, x1, G0 + W.h - 1, z1, B.STONE_BRICKS);
      for (let y = G0 + 2; y < G0 + W.h; y += 3) box(x0, y, z0, x1, y, z1, B.CHISELED_STONE_BRICKS ?? B.STONE_BRICKS);
      box(x0, G0 + W.h - 1, z0, x1, G0 + W.h - 1, z1, B.SMOOTH_STONE);
      for (let k = 0; k < 44; k++) {
        const x = x0 + Math.floor(rand(k, x0, z0) * (x1 - x0 + 1));
        const z = z0 + Math.floor(rand(k, z0, x1) * (z1 - z0 + 1));
        const y = G0 + Math.floor(rand(x, z, k) * 8);
        put(x, y, z, rand(k, 3) < .5 ? B.MOSSY_STONE_BRICKS : B.CRACKED_STONE_BRICKS);
      }
    };
    wallRun(W.x0, W.z1 - 2, W.x1, W.z1); wallRun(W.x0, W.z0, W.x1, W.z0 + 2); wallRun(W.x0, W.z0, W.x0 + 2, W.z1); wallRun(W.x1 - 2, W.z0, W.x1, W.z1);
    for (let x = W.x0; x <= W.x1; x += 2) { put(x, G0 + W.h, W.z1, B.STONE_BRICKS); put(x, G0 + W.h, W.z0, B.STONE_BRICKS); }
    for (let z = W.z0; z <= W.z1; z += 2) { put(W.x0, G0 + W.h, z, B.STONE_BRICKS); put(W.x1, G0 + W.h, z, B.STONE_BRICKS); }
    // Wall lanterns and corner watchtowers
    for (const [tx, tz] of [[W.x0, W.z0], [W.x1, W.z0], [W.x0, W.z1], [W.x1, W.z1]]) {
      box(tx - 2, G0, tz - 2, tx + 2, G0 + 14, tz + 2, B.STONE_BRICKS);
      box(tx - 2, G0 + 14, tz - 2, tx + 2, G0 + 14, tz + 2, B.GOLD_BLOCK);
      crenel(tx - 2, tz - 2, tx + 2, tz + 2, G0 + 15, B.QUARTZ_BLOCK);
      tower(tx, tz, 2, G0 + 14, 6);
    }
    for (const [tx, tz] of [[W.x0, 22], [W.x0, 50], [W.x1, 22], [W.x1, 50], [2, W.z0], [58, W.z0]]) tower(tx, tz, 2, G0, 16);
    // Triumphal south gate with golden imperial frieze & gatehouse towers
    box(gx - 3, G0, W.z1 - 2, gx + 3, G0 + 6, W.z1, B.AIR);
    box(gx - 3, G0 + 6, W.z1 - 2, gx - 3, G0 + 6, W.z1, B.STONE_BRICKS); box(gx + 3, G0 + 6, W.z1 - 2, gx + 3, G0 + 6, W.z1, B.STONE_BRICKS);
    box(gx - 4, G0 + 7, W.z1, gx + 4, G0 + 7, W.z1, B.GOLD_BLOCK);
    put(gx, G0 + 8, W.z1, B.EMERALD_BLOCK);
    for (const tx of [gx - 7, gx + 7]) {
      box(tx - 2, G0, W.z1 - 4, tx + 2, G0 + 15, W.z1 + 1, B.STONE_BRICKS);
      box(tx - 2, G0 + 15, W.z1 - 4, tx + 2, G0 + 15, W.z1 + 1, B.GOLD_BLOCK);
      crenel(tx - 2, W.z1 - 4, tx + 2, W.z1 + 1, G0 + 16, B.QUARTZ_BLOCK);
      for (const y of [G0 + 6, G0 + 10]) put(tx, y, W.z1 + 1, B.LANTERN);
      box(tx, G0 + 11, W.z1 + 2, tx, G0 + 14, W.z1 + 2, B.RED_WOOL);
      put(tx, G0 + 13, W.z1 + 2, B.YELLOW_WOOL);
      spire(tx - 2, W.z1 - 4, tx + 2, W.z1 + 1, G0 + 17, { steep: 3 });
    }
    box(gx - 4, G0 + W.h, W.z1 - 2, gx + 4, G0 + W.h, W.z1 - 2, B.AIR);
    for (let x = gx - 4; x <= gx + 4; x++) put(x, G0 + W.h, W.z1, x % 2 ? B.QUARTZ_PILLAR : B.GOLD_BLOCK);

    // Moat & triumphal stone bridge with lantern bollards
    for (let x = W.x0 - 3; x <= W.x1 + 3; x++) for (let z = W.z1 + 2; z <= W.z1 + 4; z++) {
      if (Math.abs(x - gx) <= 3) { put(x, G0 - 1, z, x === gx - 3 || x === gx + 3 ? B.QUARTZ_BLOCK : B.STONE_BRICKS); continue; }
      put(x, G0 - 1, z, B.WATER); put(x, G0 - 2, z, B.WATER); put(x, G0 - 3, z, B.MUD); put(x, G0, z, B.AIR);
    }
    for (const x of [gx - 4, gx + 4]) for (const z of [W.z1 + 2, W.z1 + 4]) { put(x, G0, z, B.QUARTZ_PILLAR); put(x, G0 + 1, z, B.LANTERN); }

    // Grand Marble Avenue (carpeted down center, clear of path blockers x=26..33) & Marble Forum
    // (build-critic round 02, G03-06, Gstruct-02: the land's grass and flowers stood on the carpet and the marble, the floor laid
    //  under them) what grew on the ground the floor is laid on is taken up with it
    const unplant = (x, z) => { for (const y of [G0, G0 + 1]) if ([B.SHORT_GRASS, B.TALL_GRASS, B.POPPY, B.DANDELION].includes(world.getVoxel(x, y, z))) put(x, y, z, B.AIR); };
    for (let z = 22; z < W.z1 - 2; z++) for (let x = gx - 4; x <= gx + 4; x++) {
      unplant(x, z);
      const id = Math.abs(x - gx) <= 1 ? B.RED_WOOL
        : Math.abs(x - gx) === 2 ? B.YELLOW_WOOL
          : Math.abs(x - gx) === 4 ? B.CHISELED_QUARTZ_BLOCK ?? B.QUARTZ_BLOCK
            : B.SMOOTH_QUARTZ ?? B.QUARTZ_BLOCK;
      put(x, G0 - 1, z, id);
    }
    for (let z = 5; z < 22; z++) for (let x = 10; x <= 48; x++) {
      unplant(x, z);
      const carpet = Math.abs(x - gx) <= 1 && z >= 6 ? B.RED_WOOL : Math.abs(x - gx) === 2 && z >= 6 ? B.YELLOW_WOOL : null;
      put(x, G0 - 1, z, carpet ?? ((x + z) % 2 ? B.SMOOTH_QUARTZ ?? B.QUARTZ_BLOCK : B.POLISHED_ANDESITE));
    }
    // Marble lantern curbs along avenue (strictly outside x=25..34 so camera tracks stay unobstructed)
    for (let z = 28; z <= 70; z += 10) {
      lampPost(gx - 5, z, G0, B.QUARTZ_PILLAR);
      lampPost(gx + 5, z, G0, B.QUARTZ_PILLAR);
    }
    // Colonnaded Forum wings (x=11..12, 46..47) + colorful market stalls along outer avenue sides
    for (let z = 8; z <= 20; z += 4) for (const x of [11, 47]) {
      box(x, G0, z, x, G0 + 5, z, B.QUARTZ_PILLAR);
      put(x, G0 + 6, z, B.GOLD_BLOCK);
    }
    for (const [sx, sz, wool] of [[22, 34, B.RED_WOOL], [22, 52, B.BLUE_WOOL], [35, 39, B.YELLOW_WOOL], [35, 57, B.GREEN_WOOL]]) {
      for (const dx of [0, 2]) for (const dz of [0, 3]) put(sx + dx, G0, sz + dz, B.OAK_FENCE);
      box(sx, G0 + 2, sz, sx + 2, G0 + 2, sz + 3, wool);
      put(sx + 1, G0, sz + 1, B.BARREL); put(sx + 1, G0, sz + 2, B.HAY_BLOCK);
    }

    // Houses along the avenue: taller 2-storey town villas under red roofs
    const house = (x0, z0, w, d, door, h = 5) => {
      const x1 = x0 + w - 1, z1 = z0 + d - 1;
      shell(x0, z0, x1, z1, G0, h, B.QUARTZ_BRICKS ?? B.STONE_BRICKS, { door, windows: B.YELLOW_STAINED_GLASS ?? B.GLASS });
      box(x0, G0, z0, x1, G0 + 2, z0, B.STONE_BRICKS); box(x0, G0, z1, x1, G0 + 2, z1, B.STONE_BRICKS); box(x0, G0, z0, x0, G0 + 2, z1, B.STONE_BRICKS); box(x1, G0, z0, x1, G0 + 2, z1, B.STONE_BRICKS);
      shell(x0, z0, x1, z1, G0, 3, B.STONE_BRICKS, { door });
      for (const [x, z] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) box(x, G0, z, x, G0 + h - 1, z, B.QUARTZ_PILLAR);
      box(x0, G0 + h - 1, z0, x1, G0 + h - 1, z0, B.GOLD_BLOCK); box(x0, G0 + h - 1, z1, x1, G0 + h - 1, z1, B.GOLD_BLOCK);
      for (const y of [G0 + 4, G0 + 5]) { for (let x = x0 + 2; x < x1 - 1; x += 3) for (const z of [z0, z1]) put(x, y, z, B.YELLOW_STAINED_GLASS ?? B.GLASS); for (let z = z0 + 2; z < z1 - 1; z += 3) for (const x of [x0, x1]) put(x, y, z, B.YELLOW_STAINED_GLASS ?? B.GLASS); }
      roof(x0, z0, x1, z1, G0 + h, { oh: 1, tile: B.DEEPSLATE_TILES, ridge: B.GOLD_BLOCK });
    };
    for (const [x, z, w, d, door] of [
      [12, 26, 9, 7, 'east'], [12, 36, 8, 8, 'east'], [13, 48, 8, 7, 'east'], [12, 59, 9, 8, 'east'],
      [37, 25, 9, 8, 'west'], [38, 37, 8, 7, 'west'], [37, 48, 9, 8, 'west'], [38, 60, 8, 7, 'west'],
      [-2, 28, 9, 8, 'south'], [-4, 44, 10, 8, 'south'], [-3, 58, 9, 9, 'south'],
      [50, 30, 10, 8, 'south'], [52, 46, 9, 9, 'south'], [54, 60, 10, 8, 'south'],
    ]) house(x, z, w, d, door, 7 + Math.floor(rand(x, z, 3) * 2));
    for (const [x, z] of [[24, 30], [34, 52], [24, 66], [6, 40], [48, 42], [62, 70], [-10, 20], [68, 26]]) tree(x, z, rand(x, z, 9) < .45 ? 'cherry' : 'oak');

    // Grand & Luxurious Imperial Palace Basilica (z=-13..-2, x=11..47): marble colonnades, gold frieze, dome & banners
    const P = { x0: 11, z0: -13, x1: 47, z1: -3 };
    box(P.x0 - 1, G0, P.z0 - 1, P.x1 + 1, G0 + 1, P.z1 + 1, B.QUARTZ_BLOCK);
    shell(P.x0 + 1, P.z0, P.x1 - 1, P.z1 - 3, G0 + 2, 11, B.SMOOTH_QUARTZ ?? B.QUARTZ_BLOCK, { windows: B.YELLOW_STAINED_GLASS ?? B.GLASS });
    for (let x = P.x0 + 1; x <= P.x1 - 1; x += 3) {
      box(x, G0 + 2, P.z1, x, G0 + 11, P.z1, B.QUARTZ_PILLAR);
      put(x, G0 + 2, P.z1, B.GOLD_BLOCK);
      put(x, G0 + 11, P.z1, B.GOLD_BLOCK);
    }
    box(P.x0, G0 + 12, P.z0 - 1, P.x1, G0 + 12, P.z1 + 1, B.GOLD_BLOCK);
    box(P.x0, G0 + 13, P.z0 - 1, P.x1, G0 + 13, P.z1 + 1, B.QUARTZ_BLOCK);
    for (let k = 0; k < 5; k++) {
      box(P.x0 + 2 + k * 3, G0 + 14 + k, P.z1 + 1, P.x1 - 2 - k * 3, G0 + 14 + k, P.z1 + 1, k % 2 ? B.GOLD_BLOCK : B.CHISELED_QUARTZ_BLOCK ?? B.QUARTZ_BLOCK);
    }
    roof(P.x0, P.z0 - 1, P.x1, P.z1, G0 + 14, { oh: 0, tile: B.RED_TERRACOTTA, ridge: B.GOLD_BLOCK });
    // Gilded Imperial Dome crowned with an emerald star above the Basilica center
    for (let y = 0; y < 5; y++) {
      const r = 5 - y;
      box(gx - r, G0 + 16 + y, P.z0 + 4 - r, gx + r, G0 + 16 + y, P.z0 + 4 + r, y % 2 ? B.GOLD_BLOCK : B.YELLOW_TERRACOTTA);
    }
    put(gx, G0 + 21, P.z0 + 4, B.EMERALD_BLOCK);
    for (let x = P.x0 + 2; x < P.x1 - 1; x += 3) {
      box(x, G0 + 5, P.z1 - 2, x, G0 + 10, P.z1 - 2, B.RED_WOOL);
      put(x, G0 + 7, P.z1 - 2, B.GOLD_BLOCK);
    }
    // Golden obelisk lamps flanking palace steps
    for (const x of [P.x0 + 2, P.x1 - 2]) {
      box(x, G0 + 2, P.z1 + 2, x, G0 + 4, P.z1 + 2, B.GOLD_BLOCK);
      put(x, G0 + 5, P.z1 + 2, B.LANTERN);
    }

    // The Imperial Keep: a great castle behind the basilica, on the north wall, so the Citadel reads as a palace from
    // every side: a keep of stone and quartz with a gold band, an upper hall, four corner towers and a central tower,
    // all crowned with slate spires and gold, banners on its face (x 15..43, z -42..-15; nothing is staged there)
    {
      const K = { x0: 15, z0: -42, x1: 43, z1: -15 }, kx = 29, kz = -28;
      box(K.x0 - 1, G0, K.z0 - 1, K.x1 + 1, G0 + 2, K.z1 + 1, B.STONE_BRICKS); // the plinth
      shell(K.x0, K.z0, K.x1, K.z1, G0 + 3, 24, B.STONE_BRICKS, { windows: B.YELLOW_STAINED_GLASS ?? B.GLASS });
      for (let y = G0 + 7; y < G0 + 27; y += 6) { box(K.x0, y, K.z0, K.x1, y, K.z0, B.QUARTZ_BLOCK); box(K.x0, y, K.z1, K.x1, y, K.z1, B.QUARTZ_BLOCK); box(K.x0, y, K.z0, K.x0, y, K.z1, B.QUARTZ_BLOCK); box(K.x1, y, K.z0, K.x1, y, K.z1, B.QUARTZ_BLOCK); }
      box(K.x0, G0 + 27, K.z0, K.x1, G0 + 27, K.z1, B.GOLD_BLOCK);
      crenel(K.x0, K.z0, K.x1, K.z1, G0 + 28, B.QUARTZ_BLOCK);
      for (let x = K.x0 + 3; x <= K.x1 - 3; x += 4) { box(x, G0 + 3, K.z1 + 1, x, G0 + 26, K.z1 + 1, B.QUARTZ_PILLAR); } // buttresses on the face
      for (let x = K.x0 + 5; x <= K.x1 - 5; x += 4) { box(x, G0 + 14, K.z1 + 1, x, G0 + 24, K.z1 + 1, B.RED_WOOL); put(x, G0 + 19, K.z1 + 1, B.GOLD_BLOCK); } // banners
      // the upper hall: quartz, gold-banded, a steep slate roof with a gold ridge
      shell(K.x0 + 4, K.z0 + 4, K.x1 - 4, K.z1 - 4, G0 + 28, 8, B.SMOOTH_QUARTZ ?? B.QUARTZ_BLOCK, { windows: B.YELLOW_STAINED_GLASS ?? B.GLASS });
      box(K.x0 + 4, G0 + 35, K.z0 + 4, K.x1 - 4, G0 + 35, K.z1 - 4, B.GOLD_BLOCK);
      roof(K.x0 + 4, K.z0 + 4, K.x1 - 4, K.z1 - 4, G0 + 36, { oh: 1, tile: B.DEEPSLATE_TILES, ridge: B.GOLD_BLOCK, under: B.QUARTZ_BLOCK });
      // four corner towers and the high central tower
      for (const [x, z] of [[K.x0, K.z0], [K.x1, K.z0], [K.x0, K.z1], [K.x1, K.z1]]) tower(x, z, 3, G0, 34);
      for (const x of [K.x0 + 9, K.x1 - 9]) tower(x, K.z1, 2, G0, 30); // two more over the face, flanking the great banner
      tower(kx, kz, 4, G0 + 30, 16);
      box(kx - 2, G0 + 22, K.z1 + 1, kx + 2, G0 + 26, K.z1 + 1, B.GOLD_BLOCK); put(kx, G0 + 24, K.z1 + 2, B.EMERALD_BLOCK); // the laurel over the gate of the keep
    }

    // Luxurious Imperial Throne Dais (keeps top at G0+3 = DAIS_Y and step edge at z=6..7 so STEP_Z=9 stays clear!)
    const [thx, thz] = SITES.citadel.throne;
    for (let k = 0; k < 3; k++) box(thx - 6 + k, G0 + k, thz - 4 + k, thx + 6 - k, G0 + k, thz + 5 - k, k === 2 ? B.SMOOTH_QUARTZ ?? B.QUARTZ_BLOCK : B.CHISELED_QUARTZ_BLOCK ?? B.STONE_BRICKS);
    box(thx - 1, G0 + 2, thz + 2, thx + 1, G0 + 2, thz + 4, B.RED_WOOL);
    for (const [x, z] of [[thx - 3, thz - 1], [thx + 3, thz - 1], [thx - 3, thz + 2], [thx + 3, thz + 2]]) {
      box(x, G0 + 3, z, x, G0 + 7, z, B.QUARTZ_PILLAR);
      put(x, G0 + 3, z, B.GOLD_BLOCK);
    }
    box(thx - 4, G0 + 8, thz - 2, thx + 4, G0 + 8, thz + 3, B.GOLD_BLOCK);
    box(thx - 3, G0 + 9, thz - 1, thx + 3, G0 + 9, thz + 2, B.RED_WOOL);
    box(thx - 2, G0 + 10, thz, thx + 2, G0 + 10, thz + 1, B.EMERALD_BLOCK);
    for (const x of [thx - 2, thx + 2]) { put(x, G0 + 3, thz + 3, B.GOLD_BLOCK); put(x, G0 + 4, thz + 3, B.LANTERN); }

    // The East Garden: marble fountain, cherry trees, flowers, velvet pavilion canopy
    const [fx, fz] = SITES.citadel.fountain;
    for (let x = fx - 5; x <= fx + 5; x++) for (let z = fz - 5; z <= fz + 5; z++) {
      const e = Math.hypot(x - fx, z - fz); if (e > 5.4) continue;
      if (e > 4.4) { put(x, G0, z, B.QUARTZ_BLOCK); put(x, G0 - 1, z, B.QUARTZ_BLOCK); }
      else { put(x, G0 - 1, z, B.WATER); put(x, G0 - 2, z, B.QUARTZ_BLOCK); }
    }
    box(fx, G0 - 1, fz, fx, G0 + 1, fz, B.QUARTZ_PILLAR); put(fx, G0 + 2, fz, B.GOLD_BLOCK);
    const [cx0, cz0] = SITES.citadel.couch;
    for (const [x, z] of [[cx0 - 3, cz0 - 2], [cx0 + 3, cz0 - 2], [cx0 - 3, cz0 + 1], [cx0 + 3, cz0 + 1]]) box(x, G0, z, x, G0 + 3, z, B.QUARTZ_PILLAR);
    box(cx0 - 4, G0 + 4, cz0 - 3, cx0 + 4, G0 + 4, cz0 + 2, B.RED_WOOL); box(cx0 - 3, G0 + 5, cz0 - 2, cx0 + 3, G0 + 5, cz0 + 1, B.GOLD_BLOCK);
    for (const [x, z] of [[48, -1], [68, 0], [68, 15], [48, 16], [52, 18], [66, 18]]) tree(x, z, 'cherry');
    for (let k = 0; k < 56; k++) {
      const x = 47 + Math.floor(rand(k, 1) * 26), z = -6 + Math.floor(rand(k, 2) * 26);
      if (Math.hypot(x - fx, z - fz) > 6.5 && world.getVoxel(x, G0, z) === B.AIR && Math.abs(x - cx0) > 4) put(x, G0, z, rand(k, 3) < .5 ? B.PINK_PETALS ?? B.POPPY : B.POPPY);
    }

    // South Imperial Highway & Living Countryside (all full-height blocks—no 15/16 path gaps—and wide gx±6 lanterns)
    for (let z = W.z1 + 5; z < 127; z++) {
      for (let x = gx - 3; x <= gx + 3; x++) {
        put(x, G0 - 1, z, Math.abs(x - gx) === 3 ? B.COBBLESTONE : rand(x, z, 11) < .35 ? B.GRAVEL : B.ANDESITE);
      }
      if (z % 14 === 0 && z >= 88 && z <= 122) {
        lampPost(gx - 6, z, G0, B.STONE_BRICKS);
        lampPost(gx + 6, z, G0, B.STONE_BRICKS);
      }
    }
    // Roadside wheat farms, haystack wagons & rustic farm cottages flanking the highway meadow
    for (const [cx, cz, sx, dir] of [[-12, 102, -4, 'east'], [62, 104, 54, 'west']]) {
      shell(cx, cz, cx + 6, cz + 5, G0, 3, B.COBBLESTONE, { door: dir, floor: B.OAK_PLANKS, windows: B.GLASS });
      roof(cx, cz, cx + 6, cz + 5, G0 + 3, { oh: 1, tile: B.HAY_BLOCK, ridge: B.OAK_PLANKS });
      put(cx + 7 * (dir === 'east' ? 1 : 0) - (dir === 'west' ? 1 : 0), G0, cz + 2, B.LANTERN);
      for (let fx2 = sx - 4; fx2 <= sx + 4; fx2++) for (let fz2 = cz - 5; fz2 <= cz + 6; fz2++) {
        if (fx2 >= cx - 1 && fx2 <= cx + 7 && fz2 >= cz - 1 && fz2 <= cz + 6) continue;
        if (fx2 === sx - 4 || fx2 === sx + 4 || fz2 === cz - 5 || fz2 === cz + 6) {
          if ((fx2 + fz2) % 2 === 0) put(fx2, G0, fz2, B.OAK_FENCE);
        } else {
          put(fx2, G0 - 1, fz2, B.FARMLAND ?? B.DIRT);
          put(fx2, G0, fz2, B.WHEAT);
        }
      }
    }
    for (const [hx, hz] of [[6, 94], [54, 118], [4, 116], [56, 90]]) {
      box(hx, G0, hz, hx + 1, G0 + 1, hz + 1, B.HAY_BLOCK);
      put(hx + 2, G0, hz, B.BARREL);
    }
    for (const [x, z] of [[-14, 118], [72, 120], [-16, 94], [74, 92], [-4, 122], [62, 123], [-10, 86], [70, 86]]) tree(x, z, 'oak');
  }

  // ---------------------------------------------------------------- II. THE HUMBLED SMALLER EASTERN PALACE (East-Hollow Keep)
  function eastPalace() {
    // Deliberately small, cramped timber-and-cobble manor at SITES.eastPalace = [68, -34] for sharp contrast!
    const [epx, epz] = SITES.eastPalace;
    for (let x = epx - 9; x <= epx + 9; x++) for (let z = epz - 9; z <= epz + 11; z++) {
      put(x, G0 - 1, z, rand(x, z, 88) < .28 ? B.GRAVEL : rand(x, z, 89) < .5 ? B.COARSE_DIRT : B.GRASS);
    }
    for (let x = epx - 2; x <= epx + 2; x++) for (let z = epz + 2; z <= epz + 10; z++) put(x, G0 - 1, z, B.COBBLESTONE);
    // Low mossy stone perimeter fence with narrow gate
    for (let x = epx - 8; x <= epx + 8; x++) { if (Math.abs(x - epx) > 1) put(x, G0, epz + 9, B.MOSSY_COBBLESTONE); put(x, G0, epz - 8, B.COBBLESTONE); }
    for (let z = epz - 8; z <= epz + 9; z++) { put(epx - 8, G0, z, B.COBBLESTONE); put(epx + 8, G0, z, B.COBBLESTONE); }
    // Tiny 9x6 cobble-and-oak hall (just 4 blocks tall, no marble, no gold, patched dark oak & brick roof)
    shell(epx - 4, epz - 5, epx + 4, epz, G0, 4, B.COBBLESTONE, { door: 'south', floor: B.OAK_PLANKS, windows: B.GLASS });
    for (const [x, z] of [[epx - 4, epz - 5], [epx + 4, epz - 5], [epx - 4, epz], [epx + 4, epz]]) box(x, G0, z, x, G0 + 3, z, B.OAK_LOG);
    box(epx - 3, G0, epz - 4, epx + 3, G0, epz - 4, B.OAK_PLANKS);
    roof(epx - 4, epz - 5, epx + 4, epz, G0 + 4, { oh: 1, tile: B.SPRUCE_PLANKS, ridge: B.MOSSY_COBBLESTONE, under: B.OAK_PLANKS });
    // One lonely porch lantern + wood crates + small oak grove around it
    lampPost(epx - 2, epz + 2, G0, B.OAK_FENCE);
    put(epx + 4, G0, epz + 2, B.BARREL); put(epx + 5, G0, epz + 2, B.HAY_BLOCK);
    for (const [x, z] of [[epx - 12, epz - 6], [epx + 12, epz - 5], [epx - 11, epz + 7], [epx + 12, epz + 8]]) tree(x, z, 'oak');
  }

  // ---------------------------------------------------------------- III. THE GREAT BEACON
  function beacon() {
    const [lx, lz] = SITES.peak.top, peakY = G0 + heightOf(lx, lz);
    box(lx - 3, peakY - 4, lz - 3, lx + 3, peakY + 6, lz + 3, B.STONE_BRICKS);
    for (let y = peakY - 3; y < peakY + 6; y += 3) box(lx - 3, y, lz - 3, lx + 3, y, lz + 3, B.CHISELED_STONE_BRICKS ?? B.STONE_BRICKS);
    box(lx - 3, peakY + 7, lz - 3, lx + 3, peakY + 7, lz + 3, B.SMOOTH_STONE);
    for (let x = lx - 3; x <= lx + 3; x += 2) for (const z of [lz - 3, lz + 3]) put(x, peakY + 8, z, B.STONE_BRICKS);
    for (let z = lz - 3; z <= lz + 3; z += 2) for (const x of [lx - 3, lx + 3]) put(x, peakY + 8, z, B.STONE_BRICKS);
    beaconBase(lx, peakY + 8, lz);
    for (let k = 0; k < 7; k++) box(lx + 4, peakY + k, lz - 2 + k, lx + 5, peakY + k, lz - 2 + k, B.STONE_BRICKS);
    const hx = lx + 7, hz = lz + 5, hy = at(hx, hz);
    shell(hx - 2, hz - 2, hx + 2, hz + 2, hy, 3, B.SPRUCE_PLANKS, { door: 'north' });
    roof(hx - 2, hz - 2, hx + 2, hz + 2, hy + 3, { oh: 1, tile: B.DARK_OAK_PLANKS, ridge: B.DARK_OAK_PLANKS });
    put(hx - 2, hy, hz - 3, B.BARREL);
    for (let k = 0; k < 76; k++) {
      const a = rand(k, 3) * Math.PI * 2, r = 8 + rand(k, 4) * 28, x = Math.round(lx + Math.cos(a) * r), z = Math.round(lz + Math.sin(a) * r);
      if (Math.hypot(x - lx, z - lz) < 7 || Math.hypot(x - hx, z - hz) < 4 || kindOf(x, z) !== 'plain' || x > -46) continue;
      tree(x, z, 'pine');
    }
  }

  // ---------------------------------------------------------------- IV. QIN — THE REDSTONE LEGION
  function qin() {
    for (const [mx, mz, w, d, h] of [[-106, -40, 7, 9, 15], [-104, 4, 7, 6, 12], [-62, -44, 5, 5, 9], [-108, -22, 4, 6, 18], [-58, 8, 4, 4, 7]]) {
      for (let y = 0; y < h; y++) box(mx - (y > h - 3 ? 0 : 1), G0 + y, mz - (y > h - 3 ? 0 : 1), mx + w, G0 + y, mz + d, TERRA[(y + Math.abs(mx)) % TERRA.length]);
    }
    for (const [lx2, lz2, w, d] of [[-74, -30, 3, 2], [-96, 8, 2, 3], [-62, -20, 2, 2]]) {
      box(lx2, G0 - 1, lz2, lx2 + w, G0 - 1, lz2 + d, B.LAVA);
      box(lx2 - 1, G0 - 1, lz2 - 1, lx2 + w + 1, G0 - 1, lz2 - 1, B.MAGMA_BLOCK);
    }
    const QW = SITES.qin.wall, [qgx] = SITES.qin.gate;
    box(QW[0], G0, QW[1] - 2, QW[2], G0 + 9, QW[3], B.POLISHED_BLACKSTONE_BRICKS);
    for (let y = G0 + 2; y < G0 + 9; y += 3) box(QW[0], y, QW[3], QW[2], y, QW[3], y === G0 + 5 ? B.REDSTONE_BLOCK : B.DEEPSLATE_BRICKS);
    box(QW[0], G0 + 10, QW[3], QW[2], G0 + 10, QW[3], B.AIR);
    for (let x = QW[0]; x <= QW[2]; x += 2) put(x, G0 + 10, QW[3], B.POLISHED_BLACKSTONE);
    box(qgx - 4, G0, QW[1] - 4, qgx + 4, G0 + 14, QW[3] + 1, B.POLISHED_BLACKSTONE_BRICKS);
    box(qgx - 4, G0 + 14, QW[1] - 4, qgx + 4, G0 + 14, QW[3] + 1, B.POLISHED_BLACKSTONE);
    crenel(qgx - 4, QW[1] - 4, qgx + 4, QW[3] + 1, G0 + 15, B.BLACKSTONE);
    box(qgx - 2, G0, QW[3] + 1, qgx + 2, G0 + 4, QW[3] + 1, B.AIR);
    box(qgx - 2, G0, QW[1] - 4, qgx + 2, G0 + 4, QW[3], B.AIR);
    for (const x of [qgx - 3, qgx + 3]) for (const y of [G0 + 7, G0 + 11]) put(x, y, QW[3] + 1, B.SHROOMLIGHT ?? B.GLOWSTONE);
    for (let x = QW[0] + 2; x <= QW[2] - 2; x += 5) if (Math.abs(x - qgx) > 6) { box(x, G0 + 3, QW[3] + 1, x, G0 + 7, QW[3] + 1, B.RED_WOOL); put(x, G0 + 5, QW[3] + 1, B.GOLD_BLOCK); }
    for (const [sx, sz, h] of [[-96, -16, 18], [-90, -22, 22], [-78, -18, 16], [-72, -26, 20], [-102, -28, 14]]) {
      box(sx, G0, sz, sx + 2, G0 + h, sz + 2, B.BASALT);
      box(sx, G0 + h + 1, sz, sx + 1, G0 + h + 3, sz + 1, B.POLISHED_BASALT ?? B.BASALT);
    }
    // Redstone supply tents on mustering field edge
    for (const [tx, tz] of [[-95, 2], [-72, 2]]) {
      shell(tx - 2, tz - 2, tx + 2, tz + 2, G0, 3, B.RED_WOOL, { door: 'south' });
      put(tx, G0, tz - 3, B.LANTERN);
    }
    beaconBase(qgx, G0 + 15, QW[1] - 2);
  }

  // ---------------------------------------------------------------- V. CHU — THE BOG-BENDERS
  function chu() {
    for (let k = 0; k < 48; k++) {
      const x = -110 + Math.floor(rand(k, 21) * 54), z = 18 + Math.floor(rand(k, 22) * 64);
      if ((x > -96 && x < -58 && z > 30 && z < 50) || Math.hypot(x + 84, z - 40) < 14) continue;
      tree(x, z, 'mangrove');
    }
    const [dkx, dkz] = SITES.chu.deck;
    for (let x = dkx - 9; x <= dkx + 9; x++) for (let z = dkz - 7; z <= dkz + 7; z++) if (world.getVoxel(x, G0 - 1, z) !== B.WATER) { put(x, G0 - 1, z, B.WATER); put(x, G0, z, B.AIR); }
    box(dkx - 9, G0 + 1, dkz - 7, dkx + 9, G0 + 1, dkz + 7, B.MANGROVE_PLANKS);
    for (let x = dkx - 9; x <= dkx + 9; x += 3) for (let z = dkz - 7; z <= dkz + 7; z += 3) box(x, G0 - 2, z, x, G0, z, B.MANGROVE_LOG);
    shell(dkx - 8, dkz - 6, dkx - 1, dkz + 6, G0 + 2, 5, B.MOSSY_STONE_BRICKS, { door: 'east', doorW: 2, windows: B.GLASS });
    shell(dkx - 7, dkz - 5, dkx - 2, dkz + 5, G0 + 7, 4, B.MANGROVE_PLANKS, { windows: B.GLASS });
    roof(dkx - 7, dkz - 5, dkx - 2, dkz + 5, G0 + 11, { oh: 1, tile: B.DARK_OAK_PLANKS, ridge: B.MOSSY_COBBLESTONE, under: B.MANGROVE_PLANKS });
    for (const z of [dkz - 6, dkz + 6]) for (const x of [dkx - 6, dkx - 3]) box(x, G0 + 3, z + (z < dkz ? -1 : 1), x, G0 + 6, z + (z < dkz ? -1 : 1), B.CYAN_WOOL);
    for (const [x, z] of [[dkx + 2, dkz - 7], [dkx + 8, dkz - 7], [dkx + 2, dkz + 7], [dkx + 8, dkz + 7]]) { box(x, G0 + 2, z, x, G0 + 3, z, B.MANGROVE_LOG); put(x, G0 + 4, z, B.SEA_LANTERN); }
    put(dkx + 2, G0 + 2, dkz - 3, B.BARREL); put(dkx + 2, G0 + 2, dkz + 3, B.BARREL);
    const [dox, doz] = SITES.chu.dock;
    for (let x = dkx + 10; x <= dox + 8; x++) for (let z = doz - 1; z <= doz + 2; z++) { put(x, G0 + 1, z, B.MANGROVE_PLANKS); put(x, G0 - 1, z, B.WATER); put(x, G0, z, B.AIR); }
    for (let x = dkx + 10; x <= dox + 8; x += 3) for (const z of [doz - 1, doz + 2]) box(x, G0 - 2, z, x, G0, z, B.MANGROVE_LOG);
    for (let x = dkx + 8; x <= dox + 14; x++) for (let z = doz - 8; z <= doz + 10; z++) if (!(z >= doz - 1 && z <= doz + 2 && x <= dox + 8)) { put(x, G0 - 1, z, B.WATER); put(x, G0 - 2, z, B.MUD); put(x, G0, z, B.AIR); }
    const [ctx, ctz] = SITES.chu.tower;
    box(ctx - 1, G0 - 2, ctz - 1, ctx + 1, G0 + 10, ctz + 1, B.MOSSY_STONE_BRICKS); box(ctx - 2, G0 + 11, ctz - 2, ctx + 2, G0 + 11, ctz + 2, B.MANGROVE_PLANKS);
    for (const [x, z] of [[ctx - 2, ctz - 2], [ctx + 2, ctz - 2], [ctx - 2, ctz + 2], [ctx + 2, ctz + 2]]) put(x, G0 + 12, z, B.SEA_LANTERN);
    beaconBase(ctx, G0 + 12, ctz);
  }

  // ---------------------------------------------------------------- VI. THE ASHEN MARCH & OBSIDIAN DOOR
  function ash() {
    for (let k = 0; k < 20; k++) {
      const x = -110 + Math.floor(rand(k, 31) * 58), z = 88 + Math.floor(rand(k, 32) * 38);
      if (Math.hypot(x - SITES.ash.door[0], z - SITES.ash.door[1]) < 9) continue;
      tree(x, z, 'dead');
    }
    const [ddx, ddz] = SITES.ash.door;
    for (let x = ddx - 9; x <= ddx + 9; x++) for (let z = ddz - 7; z <= ddz + 7; z++) {
      if (Math.hypot(x - ddx, (z - ddz) * 1.2) < 8 && rand(x, z, 33) < .72) put(x, G0 - 1, z, rand(x, z, 34) < .5 ? B.END_STONE : B.OBSIDIAN);
    }
    box(ddx - 4, G0, ddz, ddx + 4, G0 + 10, ddz, B.OBSIDIAN); box(ddx - 3, G0 + 1, ddz, ddx + 3, G0 + 9, ddz, B.AIR);
    for (const [x, y] of [[ddx - 4, G0 + 3], [ddx + 4, G0 + 6], [ddx - 1, G0 + 10], [ddx + 2, G0 + 10], [ddx - 4, G0 + 8]]) put(x, y, ddz, B.CRYING_OBSIDIAN);
    box(ddx - 5, G0, ddz - 1, ddx + 5, G0, ddz + 1, B.OBSIDIAN);
    const camp = SITES.ash.camp;
    for (const [x, z] of [[camp[0] - 8, camp[1] - 3], [camp[0] + 8, camp[1] - 2]]) {
      shell(x - 2, z - 2, x + 2, z + 2, G0, 3, B.GRAY_WOOL, { door: 'south' });
      box(x - 1, G0 + 3, z - 1, x + 1, G0 + 3, z + 1, B.GRAY_WOOL);
    }
  }

  // ---------------------------------------------------------------- VII. JIN — UNITED HOUSE (NO SPLIT)
  function jin() {
    const [jkx, jkz] = SITES.jin.keep;
    for (let x = -38; x <= 52; x++) for (let z = -110; z <= -98; z++) {
      if (heightOf(x, z) === 0 && (x < -10 || x > 30)) { put(x, G0 - 1, z, B.FARMLAND ?? B.DIRT); if (rand(x, z, 41) < .8) put(x, G0, z, B.WHEAT); }
    }
    const JW = { x0: jkx - 16, z0: jkz - 14, x1: jkx + 16, z1: jkz + 18 };
    for (const [x0, z0, x1, z1] of [[JW.x0, JW.z0, JW.x1, JW.z0 + 1], [JW.x0, JW.z1 - 1, JW.x1, JW.z1], [JW.x0, JW.z0, JW.x0 + 1, JW.z1], [JW.x1 - 1, JW.z0, JW.x1, JW.z1]]) {
      box(x0, G0, z0, x1, G0 + 6, z1, B.STONE_BRICKS);
      box(x0, G0 + 2, z0, x1, G0 + 2, z1, B.MOSSY_STONE_BRICKS);
    }
    crenel(JW.x0, JW.z0, JW.x1, JW.z1, G0 + 7, B.OXIDIZED_COPPER);
    box(jkx - 2, G0, JW.z1 - 1, jkx + 2, G0 + 3, JW.z1, B.AIR);
    for (const [x, z] of [[JW.x0, JW.z0], [JW.x1, JW.z0], [JW.x0, JW.z1], [JW.x1, JW.z1]]) {
      box(x - 2, G0, z - 2, x + 2, G0 + 10, z + 2, B.STONE_BRICKS);
      box(x - 2, G0 + 11, z - 2, x + 2, G0 + 11, z + 2, B.OXIDIZED_CUT_COPPER ?? B.OXIDIZED_COPPER);
      crenel(x - 2, z - 2, x + 2, z + 2, G0 + 12, B.OXIDIZED_COPPER);
    }
    box(jkx - 5, G0, jkz - 5, jkx + 5, G0 + 15, jkz + 5, B.STONE_BRICKS); box(jkx - 4, G0, jkz - 4, jkx + 4, G0 + 14, jkz + 4, B.AIR);
    box(jkx - 1, G0, jkz + 5, jkx + 1, G0 + 2, jkz + 5, B.AIR);
    box(jkx - 5, G0 + 15, jkz - 5, jkx + 5, G0 + 15, jkz + 5, B.SMOOTH_STONE); crenel(jkx - 5, jkz - 5, jkx + 5, jkz + 5, G0 + 16, B.OXIDIZED_COPPER);
    for (const [x, z] of [[jkx - 3, jkz + 6], [jkx + 3, jkz + 6]]) { box(x, G0 + 7, z - 1, x, G0 + 13, z - 1, B.PURPLE_WOOL); put(x, G0 + 10, z - 1, B.GOLD_BLOCK); }
    beaconBase(jkx, G0 + 16, jkz);
    box(jkx - 5, G0, jkz + 7, jkx + 5, G0, jkz + 13, B.STONE_BRICKS); box(jkx - 5, G0 + 1, jkz + 7, jkx + 5, G0 + 1, jkz + 7, B.STONE_BRICKS);
    for (const sx of [JW.x0 + 3, JW.x1 - 7]) {
      shell(sx, JW.z1 - 8, sx + 4, JW.z1 - 3, G0, 3, B.BRICKS, { door: sx < jkx ? 'east' : 'west' });
      roof(sx, JW.z1 - 8, sx + 4, JW.z1 - 3, G0 + 3, { oh: 0, tile: B.CUT_COPPER ?? B.BRICKS, ridge: B.OXIDIZED_COPPER });
      put(sx + 2, G0, JW.z1 - 6, B.BLAST_FURNACE ?? B.FURNACE);
    }
    lampPost(jkx - 3, JW.z1 - 2, G0, B.OAK_FENCE); lampPost(jkx + 3, JW.z1 - 2, G0, B.OAK_FENCE);
  }

  // ---------------------------------------------------------------- VIII. YAN — THE FROST-IRON VIGIL
  function yan() {
    for (let k = 0; k < 64; k++) {
      const x = 64 + Math.floor(rand(k, 51) * 63), z = -110 + Math.floor(rand(k, 52) * 62);
      if (Math.hypot(x - 96, z + 70) < 16 || (x > 84 && x < 110 && z > -60) || z > -50) continue;
      tree(x, z, 'pine');
    }
    const [ykx, ykz] = SITES.yan.keep, YW = { x0: ykx - 9, z0: ykz - 9, x1: ykx + 9, z1: ykz + 9 };
    for (const [x0, z0, x1, z1] of [[YW.x0, YW.z0, YW.x1, YW.z0 + 1], [YW.x0, YW.z1 - 1, YW.x1, YW.z1], [YW.x0, YW.z0, YW.x0 + 1, YW.z1], [YW.x1 - 1, YW.z0, YW.x1, YW.z1]]) {
      box(x0, G0, z0, x1, G0 + 7, z1, B.DEEPSLATE_BRICKS);
      box(x0, G0 + 7, z0, x1, G0 + 7, z1, B.PACKED_ICE);
    }
    crenel(YW.x0, YW.z0, YW.x1, YW.z1, G0 + 8, B.PACKED_ICE); for (let x = YW.x0; x <= YW.x1; x++) put(x, G0 + 8, YW.z1 - 1, B.AIR);
    box(ykx - 1, G0, YW.z1 - 1, ykx + 1, G0 + 2, YW.z1, B.AIR);
    box(ykx - 3, G0, ykz - 5, ykx + 3, G0 + 14, ykz + 1, B.DEEPSLATE_TILES);
    box(ykx - 3, G0 + 15, ykz - 5, ykx + 3, G0 + 15, ykz + 1, B.PACKED_ICE);
    crenel(ykx - 3, ykz - 5, ykx + 3, ykz + 1, G0 + 16, B.BLUE_ICE ?? B.PACKED_ICE);
    for (const x of [ykx - 2, ykx + 2]) box(x, G0 + 8, ykz + 2, x, G0 + 13, ykz + 2, B.LIGHT_GRAY_WOOL ?? B.GRAY_WOOL);
    for (let x = ykx - 3; x <= ykx + 3; x += 2) put(x, G0 + 10, ykz + 2, B.LANTERN);
    beaconBase(ykx, G0 + 16, ykz - 2);
    for (let x = YW.x0 + 2; x < YW.x1 - 1; x++) for (let z = YW.z0 + 2; z < YW.z1 - 1; z++) if (world.getVoxel(x, G0, z) === B.AIR && rand(x, z, 53) < .32) put(x, G0 - 1, z, B.PACKED_ICE);
  }

  // ---------------------------------------------------------------- IX. QI — THE GILDED MARITIME
  function qi() {
    for (let x = 96; x <= 103; x++) for (let z = -6; z <= 76; z++) { put(x, G0 - 1, z, B.SMOOTH_SANDSTONE); put(x, G0, z, B.AIR); put(x, G0 - 2, z, B.SANDSTONE); }
    for (let z = -6; z <= 76; z++) put(103, G0, z, z % 3 ? B.AIR : B.CUT_SANDSTONE);
    for (let z = -4; z <= 72; z += 4) box(96, G0, z, 96, G0 + 7, z, B.CUT_SANDSTONE);
    box(96, G0 + 8, -4, 96, G0 + 9, 72, B.SMOOTH_SANDSTONE);
    for (let z = -4; z <= 72; z += 4) for (let k = 1; k < 4; k++) put(96, G0 + 7, z + k, k === 2 ? B.AIR : B.CUT_SANDSTONE);
    for (let z = -4; z <= 72; z += 2) put(96, G0 + 10, z, B.SMOOTH_SANDSTONE);
    for (let z = 2; z <= 70; z += 8) { box(97, G0 + 4, z, 97, G0 + 7, z, B.BLUE_WOOL); put(97, G0 + 5, z, B.GOLD_BLOCK); put(98, G0, z, B.BARREL); }
    for (const pz of [16, 46]) {
      for (let x = 104; x <= 120; x++) for (let z = pz; z <= pz + 2; z++) { put(x, G0 - 1, z, B.SMOOTH_SANDSTONE); put(x, G0 - 2, z, B.SANDSTONE); put(x, G0 - 3, z, B.SANDSTONE); }
      lampPost(118, pz, G0, B.OAK_FENCE);
    }
    const [lhx, lhz] = SITES.qi.lighthouse;
    for (let x = lhx - 3; x <= lhx + 3; x++) for (let z = lhz - 3; z <= lhz + 3; z++) { put(x, G0 - 1, z, B.SANDSTONE); put(x, G0 - 2, z, B.SANDSTONE); put(x, G0 - 3, z, B.SANDSTONE); }
    for (let y = G0; y <= G0 + 14; y++) box(lhx - 2, y, lhz - 2, lhx + 2, y, lhz + 2, ((y - G0) >> 2) % 2 ? B.QUARTZ_BLOCK : B.SMOOTH_SANDSTONE);
    box(lhx - 3, G0 + 15, lhz - 3, lhx + 3, G0 + 15, lhz + 3, B.GOLD_BLOCK);
    beaconBase(lhx, G0 + 16, lhz);
    const [vx, vz] = SITES.qi.villa;
    box(vx - 5, G0 - 1, vz - 5, vx + 5, G0 - 1, vz + 5, B.SMOOTH_SANDSTONE);
    shell(vx - 5, vz - 5, vx + 5, vz + 5, G0, 5, B.SMOOTH_SANDSTONE, { door: 'west', floor: B.OAK_PLANKS });
    box(vx - 5, G0 + 4, vz - 5, vx + 5, G0 + 4, vz + 5, B.GOLD_BLOCK); box(vx - 4, G0 + 4, vz - 4, vx + 4, G0 + 4, vz + 4, B.AIR);
    roof(vx - 5, vz - 5, vx + 5, vz + 5, G0 + 5, { oh: 1, tile: B.BLUE_WOOL, ridge: B.YELLOW_WOOL, under: B.SMOOTH_SANDSTONE });
    box(vx + 5, G0 + 1, vz - 2, vx + 5, G0 + 3, vz + 2, B.GLASS); box(vx - 4, G0 + 3, vz + 4, vx - 4, G0 + 3, vz + 4, B.LANTERN);
    for (let x = vx - 4; x <= vx + 4; x++) for (let z = vz - 4; z <= vz + 4; z++) put(x, G0 - 1, z, (x + z) % 2 ? B.BLUE_WOOL : B.LIGHT_BLUE_WOOL ?? B.BLUE_WOOL);
  }

  if (!apart) { // today's world: the land of the one square, then every section in this order
    layLand(-112, -112, 128, 128); swamp(-112, 15, -54, 84);
    citadel(); eastPalace(); beacon(); qin(); chu(); ash(); jin(); yan(); qi();
    return { groundAt, landHeight };
  }

  // ---------------------------------------------------------------- the 'apart' layout: each place where it stands
  // (the user, 2026-12-03: "each realm should be far away from the Hallowed Citadel and from each other")
  // What a realm's land holds beyond what today's square held of it, so that it runs on to its own horizon (STORY.md
  // "Places": Qin's mesas and lava "running to the horizon on every side" (I.3), Chu's mangroves and black water (I.4),
  // Yan's spruce on the snow, the Ashen March's dead trees): more of the same, in the margin round the old square's part.
  const SQUARE = { qin: [-112, -49, -55, 14], chu: [-112, 15, -55, 83], ash: [-112, 85, -55, 127], yan: [60, -112, 127, -46] };
  const inSquare = (name, x, z, m = 0) => { const s = SQUARE[name]; return x >= s[0] - m && x <= s[2] + m && z >= s[1] - m && z <= s[3] + m; };
  const scatter = (name, n, seed, f) => { const [x0, z0, x1, z1] = PLACES[name].box;
    for (let k = 0; k < n; k++) { const x = x0 + 6 + Math.floor(rand(k, seed) * (x1 - x0 - 12)), z = z0 + 6 + Math.floor(rand(k, seed + 1) * (z1 - z0 - 12)); if (!inSquare(name, x, z, 4)) f(x, z, k); } };
  const MORE = {
    qin() { // mesas of banded terracotta and pools of lava, as section IV's
      for (const [mx, mz, w, d, h] of [[-150, -66, 8, 7, 16], [-146, 26, 6, 8, 13], [-130, -74, 5, 6, 11], [-46, -66, 6, 5, 10], [-48, 30, 5, 6, 12], [-152, -14, 7, 6, 17], [-104, 34, 6, 5, 9], [-80, -72, 7, 6, 14]]) {
        for (let y = 0; y < h; y++) box(mx - (y > h - 3 ? 0 : 1), G0 + y, mz - (y > h - 3 ? 0 : 1), mx + w, G0 + y, mz + d, TERRA[(y + Math.abs(mx)) % TERRA.length]);
      }
      for (const [x, z, w, d] of [[-132, -30, 3, 2], [-44, -24, 2, 3], [-120, 30, 2, 2], [-60, -60, 3, 2]]) {
        box(x, G0 - 1, z, x + w, G0 - 1, z + d, B.LAVA); box(x - 1, G0 - 1, z - 1, x + w + 1, G0 - 1, z - 1, B.MAGMA_BLOCK);
      }
      // (2026-12-03, round 02's fix of clip 1, F-03 and U-3: STORY's "channels of lava" and I.3's "lava glowing between
      //  them [the mesas], running to the horizon on every side": channels, not only pools.) Winding channels of lava
      //  that cross the land between the mesas from edge to edge of Qin's box, a bank of magma here and there and black
      //  rock (basalt, blackstone) heaped along them; none on the parade ground (x -104..-56, z -10..20: the fortress, the
      //  Legion, the tents and clip 1's close lenses) and none under a mesa. One short channel runs from the pool behind
      //  the Legion (-96..-94, 8..11) west to the great western channel, between the mesas at (-104, 4) and (-104, 34).
      const free = (x, z) => world.getVoxel(x, G0, z) === B.AIR && world.getVoxel(x, G0 - 1, z) !== B.LAVA;
      const yard = (x, z) => x >= -104 && x <= -56 && z >= -10 && z <= 20;
      const channel = (points, width, seed) => { // points: [x, z] along its middle; width in blocks
        for (let i = 0; i + 1 < points.length; i++) {
          const [ax, az] = points[i], [bx, bz] = points[i + 1], n = Math.ceil(Math.hypot(bx - ax, bz - az) * 2);
          for (let k = 0; k <= n; k++) {
            const cx = ax + (bx - ax) * k / n, cz = az + (bz - az) * k / n;
            for (let dx = -width; dx <= width; dx++) for (let dz = -width; dz <= width; dz++) {
              const x = Math.round(cx + dx / 2), z = Math.round(cz + dz / 2), r = Math.hypot(dx / 2, dz / 2);
              if (x < -159 || x > -34 || z < -79 || z > 46 || yard(x, z) || !free(x, z)) continue;
              if (r <= width / 2) put(x, G0 - 1, z, B.LAVA);
            }
          }
        }
        // the banks: magma where the lava meets the sand now and then, and black rock heaped along them
        for (let i = 0; i + 1 < points.length; i++) {
          const [ax, az] = points[i], [bx, bz] = points[i + 1], L = Math.hypot(bx - ax, bz - az), nx = -(bz - az) / L, nz = (bx - ax) / L;
          for (let s = 0; s < L; s += 2) {
            for (const side of [-1, 1]) {
              const x = Math.round(ax + (bx - ax) * s / L + nx * side * (width / 2 + 1)), z = Math.round(az + (bz - az) * s / L + nz * side * (width / 2 + 1));
              if (yard(x, z) || !free(x, z)) continue;
              const r = rand(x, z, seed);
              if (r < .22) put(x, G0 - 1, z, B.MAGMA_BLOCK);
              else if (r < .34) { const h = 1 + Math.floor(rand(z, x, seed + 1) * 3); for (let y = 0; y < h; y++) put(x, G0 + y, z, y ? B.BLACKSTONE : B.BASALT); }
            }
          }
        }
      };
      const wind = (from, to, amp, period, seed) => { // a channel that winds: from [x, z] to [x, z], swinging `amp` blocks every `period`
        const L = Math.hypot(to[0] - from[0], to[1] - from[1]), n = Math.ceil(L / 4), nx = -(to[1] - from[1]) / L, nz = (to[0] - from[0]) / L, ph = rand(seed, 3) * 6.28;
        return Array.from({ length: n + 1 }, (_, i) => { const k = i / n, s = amp * Math.sin(k * L / period * 6.28 + ph); return [from[0] + (to[0] - from[0]) * k + nx * s, from[1] + (to[1] - from[1]) * k + nz * s]; });
      };
      channel(wind([-116, -80], [-122, 47], 5, 34, 81), 3, 81);   // the great western channel, north to south
      channel(wind([-160, 28], [-34, 24], 4, 30, 82), 2, 82);     // the southern channel, west to east, before the mesas at z 26-39
      channel(wind([-160, -46], [-34, -50], 4, 38, 83), 2, 83);   // the northern channel, behind the fortress
      channel(wind([-44, -80], [-50, 47], 3, 26, 84), 2, 84);     // the eastern channel
      channel(wind([-97, 12], [-118, 13], 1.5, 14, 85), 2, 85);   // from the pool behind the Legion west to the great channel
    },
    chu() { scatter('chu', 70, 23, (x, z) => { if (Math.hypot(x + 84, z - 40) > 16) tree(x, z, 'mangrove'); }); },
    ash() { scatter('ash', 26, 35, (x, z) => { if (Math.hypot(x - SITES.ash.door[0], z - SITES.ash.door[1]) > 12) tree(x, z, 'dead'); }); },
    yan() { scatter('yan', 90, 55, (x, z) => { if (heightOf(x, z) < 20) tree(x, z, 'pine'); }); },
  };
  const BUILD = { citadel: [citadel, beacon], eastPalace: [eastPalace], qin: [qin], chu: [chu], ash: [ash], jin: [jin], yan: [yan], qi: [qi] };
  const built = [];
  for (const name of Object.keys(PLACES)) {
    if (places && !places.includes(name)) continue;
    const p = PLACES[name], [x0, z0, x1, z1] = p.box;
    O = p.offset; ({ height: heightOf, kind: kindOf } = LANDS[name]);
    for (let cx = (x0 + O[0]) >> 4; cx <= (x1 + O[0]) >> 4; cx++) for (let cz = (z0 + O[1]) >> 4; cz <= (z1 + O[1]) >> 4; cz++) stage.world.getOrCreateChunk?.(cx, cz);
    layLand(x0, z0, x1 + 1, z1 + 1);
    if (name === 'chu') swamp(x0, z0, x1 + 1, z1 + 1);
    for (const f of BUILD[name]) f();
    MORE[name]?.();
    built.push(name);
  }
  O = [0, 0]; heightOf = landHeight; kindOf = landAt;
  stage.world.light?.relightAll?.(); // every chunk lit now (meshWorld's update has a time budget; 600-odd chunks are more than today's 225)
  return { groundAt: groundIn(stage.world), landHeight: (x, z) => apartHeight(x, z), layout, places: built };
}

// ------------------------------------------------------------------ props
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
      m.scale.set(k * (1 - lick * .5), k * f, k * (1 - lick * .5));
      m.position.set(bx * (1 - lick * .4), (by + lick * .35) * size * k, bz * (1 - lick * .4));
      m.rotation.set(Math.sin(t * 3 + i) * .15, t * (1 + i * .3), 0);
    });
    l.intensity = k * light * (.85 + .15 * Math.sin(t * 17));
  };
  return g;
}

export function beam(scene, at, { color = 0xfff2c8, height = 220, width = .45, light = 16, far = false } = {}) {
  const g = new T.Group(); g.position.set(...at); scene.add(g);
  const add = (w, c, o) => {
    const m = new T.Mesh(new T.BoxGeometry(w, 1, w), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(far ? 2.4 : 1.8), transparent: true, opacity: o, depthWrite: false, blending: T.AdditiveBlending, fog: false }));
    g.add(m);
    return m;
  };
  const core = add(width, color, .9), sleeve = add(width * 3, color, .12), halo = add(width * 6, color, .035);
  const foot = new T.Mesh(new T.SphereGeometry(1, 16, 10), new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(3), transparent: true, opacity: .55, depthWrite: false, blending: T.AdditiveBlending, fog: false }));
  g.add(foot);
  const l = new T.PointLight(color, 0, light, 1.4); l.position.y = 1; if (!far) g.add(l);
  g.userData.update = (t, k = 1) => {
    g.visible = k > .01; const h = height * Math.min(1, k * 1.25);
    for (const [m, s] of [[core, 1], [sleeve, 1 + .06 * Math.sin(t * 9 + at[0])], [halo, 1 + .1 * Math.sin(t * 5 + at[2])]]) { m.scale.set(s, h, s); m.position.y = h / 2; }
    foot.scale.setScalar((far ? 2.4 : .9) * Math.min(1, k * 1.5) * (1 + .08 * Math.sin(t * 13))); foot.position.y = .4;
    l.intensity = k * light * (.9 + .1 * Math.sin(t * 17));
  };
  return g;
}

export function flag(scene, at, c, emblem, h = 4, { w = 1.4, hang = false } = {}) {
  const g = new T.Group(); g.position.set(...at); scene.add(g);
  if (!hang) part(g, [.1, h, .1], [0, h / 2, 0], '#4a2a14');
  const tex = canvasTexture(140, 200, g2 => { g2.noise(c, .06, 3, 2); g2.r(0, 0, .06, 1, shade(c, .7)); g2.r(0, .94, 1, .06, shade(c, .7)); emblem?.(g2); });
  const cloth = new T.Mesh(new T.PlaneGeometry(w, w * 1.43, 10, 4), new T.MeshStandardMaterial({ map: tex, side: T.DoubleSide, roughness: .9 }));
  cloth.position.set(hang ? 0 : w / 2 + .05, h - w * .72, 0); if (hang) cloth.rotation.y = Math.PI / 2; g.add(cloth); cloth.castShadow = true;
  const base = cloth.geometry.attributes.position.array.slice();
  g.userData.update = (t, wind = 1) => {
    const p = cloth.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = base[i * 3] + w / 2; p.setZ(i, Math.sin(x * 3 - t * 5 + at[0]) * .16 * x * wind); }
    p.needsUpdate = true; cloth.geometry.computeVertexNormals();
  };
  g.userData.cloth = cloth;
  return g;
}

export const EMBLEMS = {
  crown: g => { g.r(.25, .42, .5, .14, '#e8c040'); for (const x of [.25, .43, .61]) g.r(x, .3, .14, .14, '#e8c040'); g.r(.45, .45, .1, .08, '#2ee86a'); },
  sun: g => { g.r(.3, .3, .4, .4, '#e8c040'); g.r(.38, .38, .24, .24, '#8a1414'); g.r(.45, .45, .1, .1, '#e8c040'); for (const [x, y] of [[.47, .2], [.47, .72], [.2, .47], [.72, .47]]) g.r(x, y, .06, .08, '#e8c040'); },
  wave: g => { for (let i = 0; i < 3; i++) { g.r(.2, .3 + i * .15, .6, .05, '#e8f8f8'); g.r(.2 + i * .1, .25 + i * .15, .1, .05, '#e8f8f8'); } },
  anchor: g => { g.r(.47, .2, .06, .55, '#e8c040'); g.r(.32, .28, .36, .05, '#e8c040'); g.r(.28, .66, .44, .06, '#e8c040'); g.r(.26, .58, .06, .1, '#e8c040'); g.r(.68, .58, .06, .1, '#e8c040'); },
  owl: g => { g.r(.32, .3, .36, .4, '#d8dce4'); g.r(.36, .38, .1, .1, '#1a1a22'); g.r(.54, .38, .1, .1, '#1a1a22'); g.r(.46, .5, .08, .08, '#e8c040'); g.r(.3, .26, .08, .08, '#d8dce4'); g.r(.62, .26, .08, .08, '#d8dce4'); },
  jin: g => { g.r(.22, .24, .56, .48, '#e8c040'); g.r(.3, .32, .4, .32, '#5a2a7a'); g.r(.44, .4, .12, .16, '#e8c040'); },
  ash: g => { g.r(.3, .3, .4, .4, '#2a2628'); g.r(.42, .2, .16, .6, '#8a2a2a'); },
  void: g => { g.r(.35, .3, .3, .4, '#e07aff'); g.r(.42, .4, .16, .2, '#1a0a24'); },
};

export function splitBanner(scene, at, h = 9) {
  const g = new T.Group(); g.position.set(...at); scene.add(g);
  part(g, [.16, h, .16], [-1.9, h / 2, 0], '#3a2a1a'); part(g, [.16, h, .16], [1.9, h / 2, 0], '#3a2a1a'); part(g, [4.2, .14, .14], [0, h, 0], '#3a2a1a');
  const p = new T.Group(); p.position.set(0, h - .1, 0); g.add(p);
  const sidePaint = g2 => { g2.noise('#5a2a7a', .06, 4, 2); EMBLEMS.jin(g2); g2.r(0, .92, 1, .08, '#e8c040'); };
  part(p, [3.6, 3.8, .05], [0, -1.9, 0], { all: '#5a2a7a', front: sidePaint, back: sidePaint });
  g.userData.update = (t) => { p.rotation.x = Math.sin(t * 2.4) * .06; };
  return g;
}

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
    part(g, [.04, .4, 1.6], [0, 1.4 + hgt, z + .8], trim);
  }
  g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  return g;
}

export function boat(scene) {
  const g = new T.Group(); scene.add(g); const w = '#6a4a2c';
  part(g, [1.3, .1, 2.6], [0, .1, 0], w);
  for (const s of [-1, 1]) part(g, [.1, .4, 2.6], [s * .65, .3, 0], w);
  for (const s of [-1, 1]) part(g, [1.4, .4, .1], [0, .3, s * 1.3], w);
  g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  return g;
}

export function voidDoor(scene, at, [w, h] = [7, 9]) {
  const g = new T.Group(); g.position.set(...at); scene.add(g);
  const tex = canvasTexture(128, 160, g2 => { g2.r(0, 0, 1, 1, '#0a0412'); for (let i = 0; i < 160; i++) g2.r(Math.random(), Math.random(), .015, .012, ['#e07aff', '#7a2ab0', '#f2e8ff', '#3a1a6a'][i % 4]); });
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  const sheet = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex, color: new T.Color(1.6, 1.2, 2), transparent: true, opacity: .95, side: T.DoubleSide, depthWrite: false }));
  sheet.position.y = h / 2; g.add(sheet);
  const glow = new T.Mesh(new T.PlaneGeometry(w * 1.6, h * 1.4), new T.MeshBasicMaterial({ color: new T.Color(0xc04af0).multiplyScalar(1.4), transparent: true, opacity: .25, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide }));
  glow.position.set(0, h / 2, .05); g.add(glow);
  const l = new T.PointLight(0xc04af0, 0, 30, 1.4); l.position.set(0, h / 2, 2); g.add(l);
  g.userData.update = (t, k = 1) => { g.visible = k > .01; sheet.scale.set(Math.min(1, k * 1.2), Math.min(1, k * 1.4), 1); tex.offset.set(t * .05, t * .13); tex.rotation = t * .1; glow.material.opacity = .25 * k * (.8 + .2 * Math.sin(t * 4)); l.intensity = 30 * k; };
  return g;
}

export function ram(scene) {
  const g = new T.Group(); scene.add(g);
  part(g, [1.8, .12, 4.2], [0, 2.3, 0], '#2a1a2e');
  for (const s of [-1, 1]) for (const z of [-1.6, 1.6]) part(g, [.12, 2.2, .12], [s * .85, 1.15, z], '#2a1a2e');
  const log = new T.Group(); log.position.set(0, 1.5, 0); g.add(log);
  part(log, [.42, .42, 4.6], [0, 0, 0], { all: '#1a1020', front: '#7a2ab0' }); g.userData.log = log;
  // Iron handle pegs + grip locator Object3Ds on the swinging ram log for two-bone IK (RIG_ANIMATION.md §4)
  g.userData.grips = [[-.32, -.06, -.9], [.32, -.06, -.9], [-.32, -.06, 1.1], [.32, -.06, 1.1], [-.32, -.06, 2.1], [.32, -.06, 2.1]].map(([gx, gy, gz], idx) => {
    part(log, [.22, .07, .07], [Math.sign(gx) * .28, gy, gz], '#3e3a48');
    const loc = new T.Object3D(); loc.name = `RamGrip${idx}`; loc.position.set(gx, gy, gz); log.add(loc);
    return loc;
  });
  for (const s of [-1, 1]) for (const z of [-1.4, 1.4]) { const w = new T.Mesh(new T.CylinderGeometry(.4, .4, .14, 12), new T.MeshStandardMaterial({ color: 0x1a1018 })); w.rotation.z = Math.PI / 2; w.position.set(s * .95, .4, z); g.add(w); }
  g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  return g;
}

export function gateLeaves(scene, [x, y, z]) {
  const g = new T.Group(); g.position.set(x, y, z); scene.add(g);
  const leaves = [-1, 1].map(s => {
    const h = new T.Group(); h.position.set(s * 3.5, 0, 0); g.add(h);
    part(h, [3.5, 7, .3], [-s * 1.75, 3.5, 0], {
      all: '#4a2a14',
      front: g2 => { g2.noise('#4a2a14', .06, 3, 2); for (let i = 0; i < 4; i++) g2.r(0, .1 + i * .25, 1, .05, '#3a3a3e'); g2.r(s < 0 ? .85 : .05, .45, .1, .1, '#e8c040'); },
      back: g2 => { g2.noise('#4a2a14', .06, 4, 2); g2.r(0, .45, 1, .1, '#3a2414'); },
    });
    return h;
  });
  g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  g.userData.leaves = leaves;
  return g;
}

/**
 * The Imperial Throne (episode 1, I-190; episode 2's Gilded Throne Hall). Its origin is the middle of the seat's old
 * square on the floor; the sitter faces local -z, his hips 0.05 in front of the origin (episode 1's mark (29.5, 7, 2.05)
 * with the throne at (29.5, 7, 2.0) turned to face south).
 * Built round the poses taken in it (B-69, 2026-12-09). The user, on clip 4 of *Ashes of the Oath*, where the laughing
 * emperor's crown went into the throne's back: "Be sure to apply the safety distance rule we previously discussed to
 * leave sufficient space for object movements to avoid collision like that". Measured on clip 4's laugh (the torso back
 * 0.3 rad, the head 0.5 rad more, the crown on it: build-critic/clip04/crown/seat.mjs), the old back (2.0 m high, its
 * face 0.35 m behind the hips) had the upper back 0.13 m inside it and the crown 0.75 m. Now the back's face is 0.575
 * behind the hips (0.1 m clear of the torso at its farthest) and its top is 0.76 m over the seat, at his shoulders
 * (0.1 m under the lowest point of the thrown-back head that passes over it). The seat and the arms run back to it; the
 * seat's front edge, the arms' front ends and the sitter's mark are where they were.
 */
export function throne(scene) {
  const g = new T.Group(); scene.add(g);
  part(g, [1.4, .54, 1.12], [0, .27, .085], { all: '#e8c040', top: '#b81f2a' }, { metalness: .65, roughness: .3 });
  part(g, [1.5, 1.3, .24], [0, .65, .645], { all: '#e8c040', front: g2 => { g2.r(0, 0, 1, 1, '#e8c040'); g2.r(.12, .12, .76, .76, '#b81f2a'); g2.r(.42, .2, .16, .16, '#2ee86a'); } }, { metalness: .65, roughness: .3 });
  for (const s of [-1, 1]) part(g, [.18, .48, .985], [s * .7, .62, .0325], '#e8c040', { metalness: .65 });
  return g;
}

/** A cramped plain wooden Eastern Throne for stark contrast with the gilded Imperial Throne. */
export function humbleThrone(scene) {
  const g = new T.Group(); scene.add(g);
  const w = '#5c4028', d = '#422c1a';
  part(g, [1.0, .44, .75], [0, .22, 0], { all: w, top: '#6c2424' });
  part(g, [1.0, 1.15, .16], [0, .62, .34], { all: d, front: w });
  for (const s of [-1, 1]) part(g, [.1, .35, .7], [s * .48, .48, 0], d);
  return g;
}

/**
 * The Citadel after the sack (episode 1, "Ashes of the Oath"): the city's own blocks broken, not black boxes laid on an
 * intact palace. The walls are breached, the dome and the roofs are fallen in, the keep is burnt down to half its height,
 * the columns lie toppled, the stone is cracked and blackened, the gold and the banners are gone (looted, burnt), the
 * ground is ash and gravel, and rubble lies under every broken wall with embers glowing in it; fires still burn and
 * smoke rises over it all. The ruined city is built once as a second mesh of the citadel's chunks (claudeStage.js
 * meshWorld remesh) and the world's blocks are put back, so every check before the fall sees the city whole.
 * update(t, on) shows the ruined chunks instead of the whole ones.
 */
export function citadelRuins(scene, stage, meshed) {
  const g = new T.Group(); scene.add(g); g.visible = false;
  const world = stage?.world;
  if (!world || !meshed?.remesh) { g.userData.update = () => {}; return g; }
  const [gx] = SITES.citadel.gate, [thx, thz] = SITES.citadel.throne;
  const NAME = Object.fromEntries(Object.entries(B).map(([k, v]) => [v, k]));
  let s = 7331; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
  // smooth value noise for the jagged line the buildings broke at
  const hash = (x, z) => { const h = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return h - Math.floor(h); };
  const noise = (x, z, sc) => {
    const X = x / sc, Z = z / sc, x0 = Math.floor(X), z0 = Math.floor(Z), fx = X - x0, fz = Z - z0, u = fx * fx * (3 - 2 * fx), w = fz * fz * (3 - 2 * fz);
    return (hash(x0, z0) * (1 - u) + hash(x0 + 1, z0) * u) * (1 - w) + (hash(x0, z0 + 1) * (1 - u) + hash(x0 + 1, z0 + 1) * u) * w;
  };
  const X0 = -24, X1 = 80, Z0 = -46, Z1 = 80, YTOP = G0 + 48;
  // where the fire and the horde did most harm: [x, z, radius, the most that stands, in blocks above the ground]
  const BLASTS = [[gx, -9, 13, 3], [gx, 77, 8, 2], [gx, -28, 12, 9], [-20, 30, 6, 1], [76, 44, 6, 1], [-20, -6, 5, 2], [12, 60, 7, 2], [50, 30, 8, 2]];
  // kept clear: the crowning before the dais, the dais itself, the wagon's road east, the avenue's middle
  const crown = (x, z) => x >= gx - 7 && x <= gx + 7 && z >= 6 && z <= 14;
  const dais = (x, z) => x >= thx - 7 && x <= thx + 7 && z >= thz - 5 && z <= thz + 6;
  const road = (x, z) => x >= 44 && x <= 72 && z >= -27 && z <= -15;
  const avenue = (x, z) => x >= gx - 2 && x <= gx + 3 && z >= 15 && z <= 76;
  const saved = new Map(), touched = new Set();
  const key = (x, y, z) => `${x},${y},${z}`;
  const set = (x, y, z, id) => {
    const k = key(x, y, z), old = world.getVoxel(x, y, z);
    if (old === id) return;
    if (!saved.has(k)) saved.set(k, old);
    world.setVoxel(x, y, z, id);
    for (const [dx, dz] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) touched.add(`${Math.floor((x + dx) / 16)},${Math.floor((z + dz) / 16)}`);
  };
  const pick = list => list[Math.floor(rnd() * list.length)];
  const CHAR = [B.BLACKSTONE, B.BLACKSTONE, B.COBBLED_DEEPSLATE, B.SMOOTH_BASALT, B.BASALT, B.COAL_BLOCK];
  const RUBBLE = [B.COBBLESTONE, B.GRAVEL, B.CRACKED_STONE_BRICKS, B.CRACKED_STONE_BRICKS, B.BLACKSTONE, B.COBBLED_DEEPSLATE, B.TUFF, B.ANDESITE, B.COAL_BLOCK, B.QUARTZ_BLOCK];
  const ASH = [B.COARSE_DIRT, B.GRAVEL, B.SOUL_SOIL, B.COARSE_DIRT, B.TUFF];
  /** what fire leaves of a block: null keeps it */
  // soot comes in patches, not a checkerboard: one smooth field decides how black each stretch of wall is
  let soot = 0;
  const burnt = (id, exposed) => {
    const n = NAME[id] ?? '';
    if (id === B.WATER || id === B.LAVA) return null;
    if (/WOOL|CARPET|LEAVES|BANNER|GLASS|LANTERN|TORCH|FLOWER|POPPY|DANDELION|GRASS$|FERN|EMERALD|BED/.test(n)) return B.AIR; // burnt, shattered or looted
    if (/GOLD/.test(n)) return rnd() < .55 ? B.AIR : B.GILDED_BLACKSTONE; // the gold is taken
    if (/LOG|PLANKS|FENCE|STAIRS|SLAB|DOOR|TRAPDOOR|WOOD/.test(n)) return rnd() < .5 ? B.AIR : B.COAL_BLOCK;
    if (/TERRACOTTA/.test(n)) return rnd() < .4 ? B.AIR : pick(CHAR);
    const p = Math.min(.97, (exposed ? .62 : .38) + soot);
    if (/STONE_BRICK|SMOOTH_STONE|COBBLE/.test(n)) return rnd() < p ? pick(CHAR) : rnd() < .55 ? B.CRACKED_STONE_BRICKS : null;
    if (/QUARTZ/.test(n)) return rnd() < p ? pick([B.SMOOTH_BASALT, B.BLACKSTONE, B.COBBLED_DEEPSLATE, B.BLACKSTONE, B.CRACKED_STONE_BRICKS]) : null;
    return rnd() < p * .6 ? pick(CHAR) : null;
  };
  const top = (x, z) => { for (let y = YTOP; y >= G0 - 1; y--) if (world.getVoxel(x, y, z)) return y; return G0 - 1; };
  const drops = [];
  // 1. break every building at a jagged line, lower where the harm was worst; keep what fell
  for (let x = X0; x <= X1; x++) for (let z = Z0; z <= Z1; z++) {
    let cap = 2 + Math.floor(noise(x, z, 6) * 6 + noise(x + 50, z, 2.5) * 3);
    for (const [bx, bz, r, most] of BLASTS) { const d = Math.hypot(x - bx, z - bz); if (d < r) cap = Math.min(cap, most + Math.floor((d / r) * 6 * noise(x, z + 9, 3))); }
    if (dais(x, z)) cap = 2; // the dais stands (the crowning is before it); its canopy and columns are down
    for (let y = YTOP; y > G0 + cap; y--) {
      const id = world.getVoxel(x, y, z); if (!id || id === B.WATER) continue;
      drops.push([x, z, id]); set(x, y, z, B.AIR);
    }
    // holes punched through what still stands
    if (rnd() < .06) for (let y = G0 + 1 + Math.floor(rnd() * 3), n = 1 + Math.floor(rnd() * 3); n-- > 0; y++) { const id = world.getVoxel(x, y, z); if (id && id !== B.WATER) { drops.push([x, z, id]); set(x, y, z, B.AIR); } }
  }
  // 1b. nothing hangs in the air. Support is built from the ground up, layer by layer: a block stands if the block
  // under it stands, or (a lintel) if at least two of its neighbours in the layer stand; everything else falls with
  // the rest. Outside the ruin, any block counts as standing. A check by open sides alone spared 2-block arms
  // jutting from a wall, each of them touching the wall on one side.
  {
    const inR = (x, z) => x >= X0 && x <= X1 && z >= Z0 && z <= Z1;
    const solid = (x, y, z) => { const id = world.getVoxel(x, y, z); return !!id && id !== B.WATER; };
    let below = null;
    for (let y = G0 + 1; y <= YTOP; y++) {
      const up = new Set(), key = (x, z) => x * 4096 + z;
      const stands = (x, z) => inR(x, z) ? up.has(key(x, z)) : solid(x, y, z);
      const cand = [];
      for (let x = X0; x <= X1; x++) for (let z = Z0; z <= Z1; z++) {
        if (!solid(x, y, z)) continue;
        if (dais(x, z) || (y - 1 <= G0 ? solid(x, y - 1, z) || y - 1 < G0 : below.has(key(x, z)))) up.add(key(x, z)); else cand.push([x, z]);
      }
      for (let grew = true; grew;) {
        grew = false;
        for (let i = cand.length - 1; i >= 0; i--) {
          const [x, z] = cand[i];
          if ([[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dz]) => stands(x + dx, z + dz)).length >= 2) { up.add(key(x, z)); cand.splice(i, 1); grew = true; }
        }
      }
      for (const [x, z] of cand) { drops.push([x, z, world.getVoxel(x, y, z)]); set(x, y, z, B.AIR); }
      below = up;
    }
  }
  // 2. char what stands: cracked and black, gold and banners gone
  for (let x = X0; x <= X1; x++) for (let z = Z0; z <= Z1; z++) for (let y = G0; y <= YTOP; y++) {
    const id = world.getVoxel(x, y, z); if (!id) continue;
    soot = noise(x + y * 3.1, z - y * 2.3, 3.5) * .9 - .15;
    const b = burnt(id, !world.getVoxel(x, y + 1, z)); if (b !== null) set(x, y, z, b);
  }
  // 3. the ground: ash, gravel and scorched earth
  for (let x = X0; x <= X1; x++) for (let z = Z0; z <= Z1; z++) {
    // the top of the floor: the ground, or a paving laid one block above it (the forum's chequered marble)
    const fy = world.getVoxel(x, G0, z) && !world.getVoxel(x, G0 + 1, z) ? G0 : G0 - 1, id = world.getVoxel(x, fy, z);
    const n = NAME[id] ?? '';
    if (/WOOL|CARPET/.test(n)) { set(x, fy, z, pick([B.BLACKSTONE, B.COARSE_DIRT, B.COAL_BLOCK])); continue; }
    // scorched in broad clusters (a smooth field 7 blocks across), one dark stone each: soot, not noise
    if (/QUARTZ|STONE|BASALT|DEEPSLATE|BLACKSTONE/.test(n)) { const k = noise(x, z, 7) + noise(x + 31, z - 17, 3) * .25; set(x, fy, z, k < .4 ? B.BLACKSTONE : k < .62 ? B.SMOOTH_BASALT : rnd() < .7 ? B.TUFF : B.CRACKED_STONE_BRICKS); continue; } // no checkerboard left
    if ((id === B.GRASS_BLOCK || id === B.DIRT) && rnd() < .8) set(x, fy, z, pick(ASH));
    else if (id && id !== B.WATER && !crown(x, z) && rnd() < .25) set(x, fy, z, pick([B.BLACKSTONE, B.COARSE_DIRT, B.GRAVEL]));
  }
  // 4. toppled columns: a fallen quartz pillar lies beside the stump it broke from
  const pillars = new Map();
  for (const [x, z, id] of drops) if (id === B.QUARTZ_PILLAR) pillars.set(`${x},${z}`, (pillars.get(`${x},${z}`) ?? 0) + 1);
  for (const [k, n] of pillars) {
    if (n < 3) continue;
    const [x, z] = k.split(',').map(Number), dir = pick([[1, 0], [-1, 0], [0, 1], [0, -1]]), len = Math.min(n, 3 + Math.floor(rnd() * 4));
    for (let i = 1; i <= len; i++) {
      const px = x + dir[0] * (i + 1), pz = z + dir[1] * (i + 1);
      if (crown(px, pz) || dais(px, pz) || road(px, pz) || avenue(px, pz)) break;
      const y = top(px, pz) + 1; if (y > G0 + 2) break;
      if (rnd() < .85) set(px, y, pz, rnd() < .75 ? B.QUARTZ_PILLAR : B.SMOOTH_BASALT);
    }
  }
  // 5. rubble under every broken wall: what fell lies in heaps, with embers glowing in it
  const peaks = [];
  for (let i = 0; i < drops.length; i++) {
    if (rnd() > .3) continue;
    const [x0, z0, id] = drops[i], r = 1 + rnd() * 2.6, a = rnd() * Math.PI * 2;
    const x = Math.round(x0 + Math.cos(a) * r), z = Math.round(z0 + Math.sin(a) * r);
    if (crown(x, z) || dais(x, z) || road(x, z) || x < X0 || x > X1 || z < Z0 || z > Z1) continue;
    const y = top(x, z) + 1, most = avenue(x, z) ? G0 + 1 : G0 + 3;
    if (y > most) continue;
    if (world.getVoxel(x, y - 1, z) === B.WATER) continue;
    const r2 = rnd(), block = r2 < .05 ? B.MAGMA_BLOCK : r2 < .2 && /QUARTZ|STONE|DEEPSLATE/.test(NAME[id] ?? '') ? (burnt(id, true) || id) : pick(RUBBLE);
    set(x, y, z, block === B.AIR ? B.GRAVEL : block);
    if (y === G0 + 3 && rnd() < .08) peaks.push([x + .5, y + 1, z + .5]);
  }
  // relight, mesh the ruined chunks, then put every block back: before the fall the city is whole
  for (let i = 0; i < 40 && world.light.dirty?.size; i++) world.light.update(60000);
  const ruined = meshed.remesh([...touched], g);
  for (const [k, id] of [...saved].reverse()) { const [x, y, z] = k.split(',').map(Number); world.setVoxel(x, y, z, id); }
  for (let i = 0; i < 40 && world.light.dirty?.size; i++) world.light.update(60000);
  const whole = [...ruined.keys()].flatMap(k => meshed.chunkMeshes.get(k) ?? []);
  // fires on the heaps and in the broken palace; smoke over them
  const firesAt = [[gx - 4, G0 + .6, 12, 1.5, 12], [gx + 6, G0 + 1, 2, 1.6, 14], [gx - 7, G0 + 3, -6, 2.4, 18], [gx + 6, G0 + 4, -9, 2.6, 18], [gx - 2, G0 + .6, 48, 1.4, 0], [gx + 9, G0 + 1, 66, 1.6, 0], [gx - 12, G0 + 1, 30, 1.3, 0], [gx + 14, G0 + 6, -26, 2.8, 0]];
  for (const p of peaks.slice(0, 6)) firesAt.push([p[0], p[1] - .4, p[2], .9 + rnd() * .5, 0]);
  const fires = firesAt.map(([x, y, z, size, light]) => { const f = fire(scene, [x, y, z], { size, light }); g.add(f); return f; });
  // smoke: soft round wisps (a blurred disc on a sprite), faint, growing as they rise and fading out near the top
  const SMOKE_AT = [[gx, G0 + 6, -9], [gx + 14, G0 + 8, -26], [gx - 7, G0 + 4, -6], [gx, G0 + 3, 74], [gx - 12, G0 + 2, 30], [gx + 9, G0 + 2, 66]], PUFFS = 22;
  const disc = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const p = c.getContext('2d'); const r = p.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.5, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); p.fillStyle = r; p.fillRect(0, 0, 64, 64); const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; return tx; })();
  const wisps = SMOKE_AT.flatMap(() => Array.from({ length: PUFFS }, () => { const m = new T.Sprite(new T.SpriteMaterial({ map: disc, color: 0x3a3532, transparent: true, opacity: 0, depthWrite: false, fog: true })); g.add(m); return m; }));
  g.userData.update = (t, on = false) => {
    g.visible = on;
    for (const m of whole) m.visible = !on;
    if (!on) return;
    for (const f of fires) f.userData.update(t, .9);
    let n = 0;
    SMOKE_AT.forEach(([x, y, z], c) => {
      for (let i = 0; i < PUFFS; i++) {
        const u = ((t * .06 + i / PUFFS + c * .13) % 1), w = wisps[n++];
        w.position.set(x + Math.sin(i * 2.1 + c) * .7 + u * 8, y + u * 24, z + Math.cos(i * 1.7) * .7 - u * 3);
        w.scale.setScalar(1.4 + u * 6.5);
        w.material.opacity = .24 * Math.min(1, u * 6) * (u > .6 ? Math.max(0, 1 - (u - .6) / .4) : 1);
        w.material.rotation = i * 1.3 + t * .05;
      }
    });
  };
  return g;
}

/** Royal escort baggage wagon for the move east. */
export function wagon(scene) {
  const g = new T.Group(); scene.add(g);
  part(g, [1.8, .18, 3.2], [0, .75, 0], '#5a3a1e');
  for (const s of [-1, 1]) part(g, [.14, .65, 3.2], [s * .9, 1.1, 0], '#4a2e16');
  part(g, [1.8, .65, .14], [0, 1.1, 1.55], '#4a2e16');
  part(g, [1.2, .65, .9], [0, 1.15, .1], '#7a4a1e');
  part(g, [.9, .5, .9], [0, 1.1, -.8], '#c4a44a');
  for (const s of [-1, 1]) for (const z of [-1.1, 1.1]) {
    const w = new T.Mesh(new T.CylinderGeometry(.45, .45, .14, 12), new T.MeshStandardMaterial({ color: 0x3a2414 }));
    w.rotation.z = Math.PI / 2; w.position.set(s * 1.0, .45, z); g.add(w);
  }
  g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  return g;
}

export function couch(scene) {
  const g = new T.Group(); scene.add(g);
  part(g, [2.4, .42, 1], [0, .21, 0], { all: '#e8c040', top: '#b81f2a' });
  part(g, [2.4, .7, .18], [0, .55, .45], '#b81f2a');
  for (const s of [-1, 1]) part(g, [.18, .55, 1], [s * 1.2, .35, 0], '#e8c040');
  return g;
}

export function chest(scene, gem = 0xffd060) {
  const g = new T.Group(); scene.add(g);
  part(g, [1, .6, .7], [0, .3, 0], { all: '#7a4a1e', front: g2 => { g2.r(0, 0, 1, 1, '#7a4a1e'); g2.r(0, .42, 1, .08, '#3a3a3e'); g2.r(.44, .36, .12, .2, '#c8ccd0'); } });
  const lid = new T.Group(); lid.position.set(0, .6, .35); g.add(lid); part(lid, [1, .16, .7], [0, .08, -.35], '#8a5a24');
  for (let i = 0; i < 8; i++) glowBox(g, [.16, .07, .12], [-.3 + (i % 4) * .2, .62, -.15 + Math.floor(i / 4) * .2], gem, 1.4);
  g.userData.lid = lid;
  return g;
}

/** A box whose faces show the game's own block pictures (public/assets/blocks/<name>.png), tiled a picture a block (1 m). */
const BLOCK_PICS = {};
function blockBox(parent, size, at, faces) {
  const order = ['right', 'left', 'top', 'bottom', 'back', 'front'], dims = { right: [size[2], size[1]], left: [size[2], size[1]], top: [size[0], size[2]], bottom: [size[0], size[2]], back: [size[0], size[1]], front: [size[0], size[1]] };
  const mats = order.map(k => {
    const name = faces[k] ?? (k === 'top' || k === 'bottom' ? faces.ends : faces.sides) ?? faces.all, m = new T.MeshStandardMaterial({ roughness: .9, metalness: 0 });
    if (typeof document === 'undefined') { m.color.set(faces.colour?.[name] ?? '#8a6a4a'); return m; }
    let base; try { base = BLOCK_PICS[name] ??= (() => { const t = new T.TextureLoader().load(`${import.meta.env?.BASE_URL ?? '/'}assets/blocks/${name}.png`); t.magFilter = T.NearestFilter; t.minFilter = T.NearestFilter; t.generateMipmaps = false; t.colorSpace = T.SRGBColorSpace; return t; })(); } catch { m.color.set(faces.colour?.[name] ?? '#8a6a4a'); return m; }
    const tex = base.clone(); tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.repeat.set(Math.max(.25, dims[k][0]), Math.max(.25, dims[k][1])); m.map = tex; return m;
  });
  const me = new T.Mesh(new T.BoxGeometry(...size), mats); me.position.set(...at); me.castShadow = me.receiveShadow = true; parent.add(me); return me;
}
/**
 * Florin's bed (build-critic round 02, the user's N-25, 2026-11-28: "Florin's head is stuck in the bed board. His bed is
 * too small for a lord anyway. You need to make it much bigger to avoid this problem"). A lord's bed, 3.3 m long and 2.2
 * wide, of the game's blocks: a dark oak frame, headboard, footboard and two log posts at the head, a white wool mattress
 * and bolster, a blue wool quilt (Qi's colour) turned down in yellow. The game's own bed is a block and a half long and
 * one wide, for a player 1.8 m tall: the cast's lords are 2.13. Its head is at -z; the mattress's top is 0.55 m up. A
 * lord of 2.13 m lies on it with his feet 1.08 m toward the foot from its middle (head 0.45 m clear of the board).
 * userData.quilt: the quilt on a holder (position.y 0.5 lays it on the mattress, as the old bed's did).
 */
export function bed(scene) {
  const g = new T.Group(); scene.add(g);
  const L = 3.3, W = 2.2, OAK = 'dark_oak_planks', WOOL = 'white_wool', colour = { dark_oak_planks: '#4a3018', white_wool: '#e9ecec', blue_wool: '#35399d', yellow_wool: '#f8c527', dark_oak_log: '#3c2e1a' };
  blockBox(g, [W, .4, L], [0, .2, 0], { sides: OAK, ends: OAK, colour });                                   // the frame
  blockBox(g, [W - .12, .15, L - .3], [0, .475, 0], { all: WOOL, colour });                                  // the mattress, its top 0.55 up
  const boards = [blockBox(g, [W, 1.5, .15], [0, .75, -L / 2 + .075], { all: OAK, colour }),            // the headboard
    blockBox(g, [W, .8, .15], [0, .4, L / 2 - .075], { all: OAK, colour })];                                // the footboard
  for (const s of [-1, 1]) boards.push(blockBox(g, [.2, 2.0, .2], [s * (W / 2 - .1), 1.0, -L / 2 + .1], { sides: 'dark_oak_log', ends: 'dark_oak_log', colour })); // the posts
  blockBox(g, [W - .3, .18, .6], [0, .64, -L / 2 + .65], { all: WOOL, colour });                          // the bolster his head lies on
  // (build-critic round 02, clip 12's "Goodnight": its turned-down top lay level with his face, over his chin, from a lens
  //  over his knees; 0.25 m toward the foot it is below his chin: builder-09-12/studies/goodnight.mjs)
  const quilt = new T.Group(); quilt.position.set(0, .5, .8); g.add(quilt);
  // the quilt over him, not through him (round 01's critic: 'a board for a quilt'): a middle over his body 0.92 m up, and a
  // side falling from it to each edge of the mattress
  blockBox(quilt, [.72, .05, 1.9], [0, .42, 0], { all: 'blue_wool', colour });
  for (const s of [-1, 1]) { const sd = blockBox(quilt, [.77, .05, 1.9], [s * .695, .25, 0], { all: 'blue_wool', colour }); sd.rotation.z = -s * .46; }
  blockBox(quilt, [.74, .06, .32], [0, .45, -.95 + .16], { all: 'yellow_wool', colour });                 // its turned-down top
  g.userData.quilt = quilt; g.userData.size = [W, L]; g.userData.boards = boards; // (what a head lying on it must stay out of: the film's solids check)
  return g;
}

/**
 * A night table of dark oak with the game's candle on it (build-critic round 02, clip 12's 'Goodnight': the shot's own
 * light, a candle burning low behind the lord's head, which the look declares; it measured 0.10 against the 0.16 a night
 * must reach). at: the table's foot. userData.flame: fire(), lit with update(t, k).
 */
export function nightStand(scene, at) {
  const g = new T.Group(); g.position.set(...at); scene.add(g);
  const colour = { dark_oak_planks: '#4a3018', candle: '#e8dcc0' };
  blockBox(g, [.6, .7, .6], [0, .35, 0], { all: 'dark_oak_planks', colour });
  blockBox(g, [.09, .22, .09], [0, .81, 0], { all: 'white_wool', colour: { white_wool: '#ece4cc' } }); // a white candle
  g.userData.flame = fire(scene, [at[0], at[1] + .92, at[2]], { size: .16, light: 9 });
  return g;
}

export function brazier(scene, at, size = .8) {
  const g = new T.Group(); g.position.set(...at); scene.add(g);
  part(g, [.2, 1, .2], [0, .5, 0], '#3a3a3e');
  part(g, [.8, .3, .8], [0, 1.1, 0], '#5a5a60', { metalness: .6 });
  const f = fire(scene, [at[0], at[1] + 1.2, at[2]], { size, light: 10 });
  g.userData.fire = f;
  return g;
}
