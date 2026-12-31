// The sets of episode 2 of The Age of Broken Blocks, "Honor the Emperor, Repel the Raiders" (CONTINUITY.md section 2):
// the world the episode is filmed in. Episode 1's three places it goes back to (East-Hollow, Qi's quay and Florin's
// villa, Yan's keep) are built by episode 1's own sets (brokenSetsGemini4.js buildSets, layout 'apart'), unchanged; the
// episode's own places are built here, each in its own coordinates and moved into the world by its offset (PLACES2,
// placeAt2), every place more than 1.5 km from every other. Ground level: the top block at y 3, a figure stands at
// y 4 (G0). Only blocks: the props of a shot (tables, the map, banners on poles, the throne, braziers) are the clips'.
import { BLOCKS as B } from '../../../blocks.js';
import { buildVillagePart } from '../../../worldgen/generators/village.js';
import { StructureTemplate, parseBlockState } from '../../../worldgen/template.js';
import { gameBlockFromState } from '../../../io/gameBlockStates.js';
import { watchtowerBuilding } from '../../../buildings/watchtower.js';
import { createStage, meshWorld, rand } from '../../claudeStage.js';
import { buildSets, PLACES as PLACES1, G0 } from '../../brokenSetsGemini4.js';
import { buildYanCastle } from './yanCastle.js';
import { designKit, townHouse } from './design.js';
import { plantFields } from './fields.js';
import { designGoldport, designQuay } from './designGoldport.js';
import { designEastHollow, designKestrel, designLuvale, designLongspoon, designJura, LUVALE_STATES, LUVALE_PLANKS } from './designLands.js';

export { G0 };

/**
 * Every place of the episode: its offset (a multiple of 16), its box of blocks in its own coordinates (inclusive), its
 * centre, the game's biome round it (LAND_PLAN2), and where it comes from. goldport shares Qi's offset: one land with
 * episode 1's quay, west of it.
 */
export const PLACES2 = {
  eastPalace: { ...PLACES1.eastPalace, from: 'episode 1 (brokenSetsGemini4.js eastPalace)' },
  qi: { ...PLACES1.qi, from: 'episode 1 (brokenSetsGemini4.js qi)' },
  yan: { ...PLACES1.yan, from: 'episode 1 (brokenSetsGemini4.js yan), with the watchtower of V.1' },
  goldport: { offset: [4528, 0], box: [-176, -64, 47, 127], centre: [-64, 32], from: 'this episode' },
  jura: { offset: [5600, 2000], box: [-96, -48, 95, 47], centre: [0, 0], from: 'this episode' },
  luvale: { offset: [2800, 3200], box: [-96, -48, 191, 63], centre: [48, 0], from: 'this episode' },
  longspoon: { offset: [3744, 1600], box: [-128, -96, 175, 95], centre: [24, 0], from: 'this episode' },
  kestrel: { offset: [4192, -1520], box: [-48, -48, 47, 47], centre: [0, 0], from: 'this episode' },
};
export const EPISODE1_PLACES = ['eastPalace', 'qi', 'yan'];
export const OWN_PLACES = ['goldport', 'jura', 'luvale', 'longspoon', 'kestrel'];
/** A mark in a place's own coordinates, in the world: placeAt2('jura', 0, 6) -> [x, z]; placeAt2('jura', [x, y, z]) -> [x, y, z]. */
export function placeAt2(name, x, z) {
  const p = PLACES2[name]; if (!p) throw new Error(`placeAt2: no place ${name}`);
  const [ox, oz] = p.offset;
  if (Array.isArray(x)) return x.length === 3 ? [x[0] + ox, x[1], x[2] + oz] : [x[0] + ox, x[1] + oz];
  return [x + ox, z + oz];
}
/** A box [x0, z0, x1, z1] in a place's own coordinates, in the world. */
export const placeBox2 = (name, [x0, z0, x1, z1]) => [...placeAt2(name, x0, z0), ...placeAt2(name, x1, z1)];

/**
 * The game's land round each place, for a clip's gameLook (cineGameLand.js; the way episode 1's clips/common.js
 * LAND_PLAN does): the place's box is kept as built, and beyond it the game's biome runs to the horizon.
 */
export const LAND_PLAN2 = {
  eastPalace: { biome: 'plains', why: 'a green valley (episode 1\'s)' },
  qi: { biome: 'beach', relief: 8, sea: 'warm_ocean', coastX: 102, why: 'a port on a sea (episode 1\'s): the game\'s beach, its warm ocean east of the shore' },
  goldport: { biome: 'beach', relief: 8, why: 'Qi\'s capital on its sand, west of the quay: one land with qi' },
  yan: { biome: 'snowy_slopes', relief: 60, why: '"snow-covered wall", the frozen north (episode 1\'s)' },
  jura: { biome: 'eroded_badlands', relief: 30, top: G0 - 1 + 17, why: '"Jura\'s red-clay gorge" (P.1): the game\'s eroded badlands, banded terracotta spires; the gorge\'s plateau is its ground' },
  luvale: { biome: 'plains', relief: 10, why: 'Luvale\'s farmland and its highway east (I.5): the game\'s plains' },
  longspoon: { biome: 'badlands', relief: 20, why: '"steep red-clay ridges" round a valley (III.3): the game\'s badlands' },
  kestrel: { biome: 'plains', relief: 8, why: '"a grassy hill" (IV.1): the game\'s plains round it' },
};
/** The land plan of the places a clip builds, in world coordinates, as gameLook reads it ({ places: [...] }). */
export function landPlan2(names) {
  const places = [];
  for (const name of names) {
    const L = LAND_PLAN2[name], P = PLACES2[name]; if (!L || !P) continue;
    const box = placeBox2(name, P.box), e = { name, biome: L.biome, box, keep: [box], top: L.top ?? G0 - 1, relief: L.relief, why: L.why };
    if (L.sea) { e.coastX = L.coastX + P.offset[0]; e.coastBiome = L.sea; }
    places.push(e);
  }
  return { places, keepSea: false };
}

// ------------------------------------------------------------------ building one place
const TERRA_BANDS = [B.TERRACOTTA, B.ORANGE_TERRACOTTA, B.ORANGE_TERRACOTTA, B.YELLOW_TERRACOTTA, B.TERRACOTTA, B.WHITE_TERRACOTTA, B.LIGHT_GRAY_TERRACOTTA,
  B.TERRACOTTA, B.BROWN_TERRACOTTA, B.RED_TERRACOTTA, B.RED_TERRACOTTA, B.ORANGE_TERRACOTTA, B.TERRACOTTA, B.YELLOW_TERRACOTTA, B.WHITE_TERRACOTTA,
  B.TERRACOTTA, B.BROWN_TERRACOTTA, B.ORANGE_TERRACOTTA, B.RED_TERRACOTTA, B.TERRACOTTA, B.LIGHT_GRAY_TERRACOTTA, B.TERRACOTTA, B.ORANGE_TERRACOTTA, B.YELLOW_TERRACOTTA];
/** The game's badlands' bands of terracotta by height (a block's colour by its y). */
const band = y => TERRA_BANDS[((y % TERRA_BANDS.length) + TERRA_BANDS.length) % TERRA_BANDS.length];

/** A block that has a facing (a stair, a top slab), as the game's world keeps it: World.applyStructureOrientation
 *  stores it and the game's mesher draws the stair turned and the slab in its half (world coordinates). */
function orient(stage, x, y, z, id, o) {
  stage.put(x, y, z, id);
  stage.world.applyStructureOrientation?.({ x, y, z, id, ...o });
}

// ------------------------------------------------------------------ the game's own buildings
/** The game's village houses (src/worldgen/generators/village.js, the vanilla templates), one turned copy each:
 *  for each rotation the blocks relative to the footprint's corner, with the game's ids and their facings
 *  (gameBlockFromState), the side its street connector (the jigsaw) is on, and its size. */
const TEMPLATES = new Map();
function gameTemplate(type, name, facing) {
  const key = `${type}/${name}/${facing}`;
  if (TEMPLATES.has(key)) return TEMPLATES.get(key);
  const t = new StructureTemplate(buildVillagePart(type, name));
  let found = null;
  for (let rot = 0; rot < 4 && !found; rot++) {
    const [sx, sy, sz] = t.transformedSize(rot), blocks = [];
    let front = null;
    for (const b of t.place({ x: 0, y: 0, z: 0 }, rot)) {
      let state = parseBlockState(b.state);
      if (state.name === 'minecraft:jigsaw') {
        front = b.x === 0 ? 'west' : b.x === sx - 1 ? 'east' : b.z === 0 ? 'north' : b.z === sz - 1 ? 'south' : front; // a house's one connector, to its street
        state = parseBlockState(b.nbt?.final_state || 'minecraft:air');
      }
      if (state.name === 'minecraft:structure_void') continue;
      blocks.push({ x: b.x, y: b.y, z: b.z, state });
    }
    if (front === facing) found = { size: [sx, sy, sz], blocks, name };
  }
  if (!found) throw new Error(`gameTemplate: ${name} has no street side to turn ${facing}`);
  TEMPLATES.set(key, found);
  return found;
}


/** The roofs of the realms, of the game's stairs and slabs: Qi's blue, Luvale's cyan, Yan's spruce. */
const ROOF = {
  qi: { stairs: B.BLUE_CONCRETE_STAIRS, slab: B.BLUE_CONCRETE_SLAB, block: B.BLUE_CONCRETE },
  luvale: { stairs: B.CYAN_CONCRETE_STAIRS, slab: B.CYAN_CONCRETE_SLAB, block: B.CYAN_CONCRETE },
  spruce: { stairs: B.SPRUCE_STAIRS, slab: B.SPRUCE_SLAB, block: B.SPRUCE_PLANKS },
};

/** The tools to build a place in its own coordinates: put, fill, get, and the kit of the sets (walls, roofs, houses). */
function kitFor(stage, name) {
  const P = PLACES2[name], [ox, oz] = P.offset, [bx0, bz0, bx1, bz1] = P.box;
  for (let cx = (bx0 + ox) >> 4; cx <= (bx1 + ox) >> 4; cx++) for (let cz = (bz0 + oz) >> 4; cz <= (bz1 + oz) >> 4; cz++) stage.world.getOrCreateChunk(cx, cz);
  const put = (x, y, z, id) => stage.put(x + ox, y, z + oz, id);
  const get = (x, y, z) => stage.world.getVoxel(x + ox, y, z + oz);
  const fill = (x0, y0, z0, x1, y1, z1, id) => stage.fill(Math.min(x0, x1) + ox, Math.min(y0, y1), Math.min(z0, z1) + oz, Math.max(x0, x1) + ox, Math.max(y0, y1), Math.max(z0, z1) + oz, id);
  /** The land over the box: for every column its height above the ground (h: the top block at y 3 + h) and its
   *  surface; stone below, `sub` under the surface. */
  function land(height, surface, { sub = () => B.DIRT, rock = () => B.STONE } = {}) {
    for (let x = bx0; x <= bx1; x++) for (let z = bz0; z <= bz1; z++) {
      const h = height(x, z), top = G0 - 1 + h;
      for (let y = 0; y < top - 2; y++) put(x, y, z, rock(x, y, z));
      for (let y = Math.max(0, top - 2); y < top; y++) put(x, y, z, sub(x, y, z, h));
      put(x, top, z, surface(x, z, h));
    }
  }
  /** A stair of the game's, its high step toward `facing` (local coordinates). */
  const stair = (x, y, z, id, facing, half = 'bottom') => orient(stage, x + ox, y, z + oz, id, { facing, half });
  /**
   * A gable roof of the game's stairs over walls x0..x1, z0..z1 (their outer faces) that stand to y - 1: its ridge
   * along `along` ('x' or 'z', the longer side by default); eaves `oh` blocks out, the outermost a slab; then a
   * stair a course (pitch 1, 45 degrees) or a slab and a stair a course (pitch 0.5, for a wide hall); a slab on the
   * ridge (`block`, the full block, where the course would want half a stair). A ceiling of `under` at y over the
   * walls, the gable ends closed with `gable` up to the roof (null: open, a canopy); `ohEnd` blocks out past the
   * gable ends; `ridge`: a full block of another kind along the ridge (the palace's gold).
   */
  function gable(x0, z0, x1, z1, y, { stairs, slab, block, ridge = null, gable: gb = null, under = B.SPRUCE_PLANKS, oh = 1, ohEnd = null, along = x1 - x0 >= z1 - z0 ? 'x' : 'z', pitch = 1 } = {}) {
    const ax = along === 'x', A0 = (ax ? z0 : x0) - oh, A1 = (ax ? z1 : x1) + oh, L0 = ax ? x0 : z0, L1 = ax ? x1 : z1;
    const end = ohEnd ?? (pitch === 1 ? oh : 0), n = A1 - A0 + 1;
    const xz = (a, l) => (ax ? [l, a] : [a, l]);
    if (under) fill(x0, y, z0, x1, y, z1, under);
    for (let i = 0; 2 * i <= n - 1; i++) {
      let dy, kind;
      if (pitch === 1) [dy, kind] = i === 0 ? [0, 'slab'] : [i - 1, 'stair'];
      else [dy, kind] = i % 2 === 0 ? [i / 2, 'slab'] : [(i - 1) / 2, 'stair'];
      if (2 * i === n - 1) kind = ridge ? 'ridge' : pitch === 1 ? 'slab' : kind === 'stair' ? 'block' : 'slab'; // the ridge
      for (const [a, facing] of [[A0 + i, ax ? 'south' : 'east'], [A1 - i, ax ? 'north' : 'west']]) {
        const wallCell = a >= A0 + oh && a <= A1 - oh;
        for (let l = L0 - end; l <= L1 + end; l++) {
          const [x, z] = xz(a, l);
          if (kind === 'stair') stair(x, y + dy, z, stairs, facing); else put(x, y + dy, z, kind === 'slab' ? slab : kind === 'ridge' ? ridge : block);
          if (gb && wallCell && (l === L0 || l === L1) && dy > 0) fill(x, y, z, x, y + dy - 1, z, gb);
        }
      }
    }
  }
  /** Merlons along a wall's top edge, every other block. */
  const merlons = (x0, z0, x1, z1, y, id) => { for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) if (((x - x0) + (z - z0)) % 2 === 0) put(x, y, z, id); };
  /**
   * A town house: `storeys` of 3 m over a course of `base` (the ground floor 4 m), walls of `wall` with `post` at
   * the corners, a floor of spruce at each storey, glass panes every other block on every side, a doorway 1-2 m wide
   * and 3 tall in the middle of its `door` side, and a gable roof of the game's stairs (`roof`: { stairs, slab,
   * block }) whose ridge runs along the street (`gableToStreet`: across it).
   */
  const fine = stage.design ? designKit(stage, P.offset) : null; // (2026-12-27: the houses after Gemini's designs, design.js)
  function house(x0, z0, x1, z1, { wall = B.SANDSTONE, post = B.CUT_SANDSTONE, base = B.CUT_SANDSTONE, storeys = 1, door = 'south', doorW = 1, roof = ROOF.qi, gableToStreet = false, pane = B.GLASS_PANE, ohEnd = 1 } = {}) {
    if (fine) return townHouse(fine, G0, x0, z0, x1, z1, { storeys, door, doorW, gableToStreet });
    const top = G0 + 4 + 3 * (storeys - 1); // the roof's first course
    fill(x0, G0, z0, x1, top - 1, z1, wall);
    fill(x0, G0, z0, x1, G0, z1, base);
    fill(x0 + 1, G0, z0 + 1, x1 - 1, top - 1, z1 - 1, B.AIR);
    for (const [x, z] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) fill(x, G0, z, x, top - 1, z, post);
    for (let k = 1; k < storeys; k++) fill(x0 + 1, G0 + 3 + 3 * (k - 1) + 1, z0 + 1, x1 - 1, G0 + 3 + 3 * (k - 1) + 1, z1 - 1, B.SPRUCE_PLANKS);
    for (let k = 0; k < storeys; k++) {
      const wy = k === 0 ? G0 + 1 : G0 + 3 * k + 2;
      for (let x = x0 + 2; x <= x1 - 2; x += 2) for (const z of [z0, z1]) put(x, wy, z, pane);
      for (let z = z0 + 2; z <= z1 - 2; z += 2) for (const x of [x0, x1]) put(x, wy, z, pane);
    }
    const mx = Math.floor((x0 + x1) / 2), mz = Math.floor((z0 + z1) / 2), dw = doorW - 1;
    if (door === 'south') fill(mx, G0, z1, mx + dw, G0 + 2, z1, B.AIR);
    if (door === 'north') fill(mx, G0, z0, mx + dw, G0 + 2, z0, B.AIR);
    if (door === 'east') fill(x1, G0, mz, x1, G0 + 2, mz + dw, B.AIR);
    if (door === 'west') fill(x0, G0, mz, x0, G0 + 2, mz + dw, B.AIR);
    const streetAxis = door === 'south' || door === 'north' ? 'x' : 'z';
    gable(x0, z0, x1, z1, top, { ...roof, gable: wall, along: gableToStreet ? (streetAxis === 'x' ? 'z' : 'x') : streetAxis, ohEnd });
  }
  /** One of the game's village houses (gameTemplate), its street side toward `facing`, its footprint's corner at
   *  (x, z), its floor on the ground; `restyle(state, y)` may give a block another of the game's (the realm's palette). */
  function gameHouse(type, name, x, z, facing, restyle = null) {
    const t = gameTemplate(type, name, facing);
    for (const b of t.blocks) {
      const state = (restyle && restyle(b.state, b.y)) || b.state;
      const { id, orientation } = gameBlockFromState(state);
      const wx = x + b.x + ox, wy = G0 - 1 + b.y, wz = z + b.z + oz;
      if (orientation) orient(stage, wx, wy, wz, id, { name: state.name, ...orientation }); else stage.put(wx, wy, wz, id);
    }
    return t;
  }
  /**
   * A row of houses along a street: from `from` to `to` along the row's axis, their fronts on the line `front`, facing
   * the street (`facing`), at most `depth` deep; `pick(k, r)` names each one: { game: [type, name], restyle } for
   * one of the game's village houses (skipped if it does not fit) or { w, d, ...house options } for a town house;
   * `gap(k, r)` the lane before the next.
   */
  function row({ from, to, front, facing, depth, pick, gap = () => 0, seed = 0 }) {
    const alongX = facing === 'south' || facing === 'north';
    let c = from, k = 0, tries = 0, lastGap = 1;
    while (c <= to && tries++ < 200) {
      const r = rand(c, front, seed + k), p = pick(k, r);
      if (p.gableToStreet && lastGap < 1) { c += 1; lastGap = 1; } // a roof across the street keeps its eaves off its neighbours
      let len, deep; // along the row and across it
      if (p.game) { const [sx, , sz] = gameTemplate(p.game[0], p.game[1], facing).size; [len, deep] = alongX ? [sx, sz] : [sz, sx]; }
      else [len, deep] = [p.w, p.d];
      if (c + len - 1 > to || deep > depth) { k++; if (c + 4 > to) break; continue; }
      const lo = facing === 'south' || facing === 'east' ? front - deep + 1 : front; // the near corner across the row
      const [x, z] = alongX ? [c, lo] : [lo, c], [xw, zd] = alongX ? [len, deep] : [deep, len];
      if (p.game) gameHouse(p.game[0], p.game[1], x, z, facing, p.restyle);
      else house(x, z, x + xw - 1, z + zd - 1, { ...p, door: facing });
      lastGap = p.gableToStreet ? Math.max(1, gap(k, r)) : gap(k, r); c += len + lastGap; k++;
    }
  }
  /** A tree of the game's: a trunk and a crown of leaves. */
  function tree(x, z, y0 = G0, { log = B.OAK_LOG, leaves = B.OAK_LEAVES, h = 5 } = {}) {
    for (let y = y0; y < y0 + h; y++) put(x, y, z, log);
    for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) for (let dy = -2; dy <= 1; dy++) {
      if (Math.abs(dx) + Math.abs(dz) + Math.max(0, dy) * 2 > 3 + (dy < 0 ? 1 : 0)) continue;
      if (dx === 0 && dz === 0 && dy < 1) continue;
      if (rand(x + dx, z + dz, 70 + dy) < .1) continue;
      put(x + dx, y0 + h - 1 + dy, z + dz, leaves);
    }
    put(x, y0 + h, z, leaves);
  }
  /** A lamp post: three fence posts and the game's lantern on top. */
  const lamp = (x, z, y = G0) => { fill(x, y, z, x, y + 2, z, B.OAK_FENCE); put(x, y + 3, z, B.LANTERN); };
  return { P, put, get, fill, land, gable, stair, merlons, house, gameHouse, row, tree, lamp };
}

// ------------------------------------------------------------------ Goldport, the city (CONTINUITY.md 2.3)
function goldport(stage) {
  const { put, fill, land, gable, merlons, row, lamp } = kitFor(stage, 'goldport');
  land(() => 0, (x, z) => (rand(x, z, 1) < .9 ? B.SAND : B.SANDSTONE), { sub: () => B.SAND, rock: () => B.SANDSTONE });
  const Y = G0 - 1; // the ground's top block
  // the streets: the whole city inside its walls paved in smooth sandstone, then the square, the avenue and the plaza
  fill(-165, Y, -53, 39, Y, 117, B.SMOOTH_SANDSTONE);
  for (let x = -162; x <= -74; x++) for (let z = -50; z <= 114; z++) put(x, Y, z, (x + 162) % 8 === 0 || (z + 50) % 8 === 0 ? B.SMOOTH_STONE : B.POLISHED_ANDESITE);
  fill(-73, Y, 24, -53, Y, 40, B.STONE_BRICKS);
  for (let x = -52; x <= -30; x++) for (let z = 8; z <= 56; z++) { const r = Math.hypot(x + 41, z - 32); put(x, Y, z, r >= 7.5 && r <= 9.5 ? B.SMOOTH_SANDSTONE : B.STONE_BRICKS); }
  for (let x = -60; x <= -58; x++) for (let z = 32; z <= 33; z++) put(x, Y, z, B.MUD); // the puddle of I.4 (clip 4): the game's mud block laid in the paving, flush with it, on the avenue west of the plaza
  for (let x = -52; x <= -30; x += 8) for (const z of [8, 56]) lamp(x, z);
  lamp(-56, 27); lamp(-66, 38); // (clip 4: two lamp posts on the avenue west of the plaza, where the princes' road passes the puddle)
  for (let z = 16; z <= 48; z += 8) if (z < 24 || z > 40) for (const x of [-52, -30]) lamp(x, z);
  // the road west from the gate
  for (let x = -176; x <= -169; x++) for (let z = 30; z <= 34; z++) put(x, Y, z, rand(x, z, 2) < .5 ? B.COARSE_DIRT : B.GRAVEL);

  // the walls: west (the landward, with the front gate), north and south, each ending east in a tower
  const W = B.SANDSTONE, TOP = B.SMOOTH_SANDSTONE;
  fill(-168, G0, -56, -166, 12, 120, W); fill(-168, 13, -56, -166, 13, 120, TOP); merlons(-168, -56, -168, 120, 14, TOP);
  for (const [z0, z1, zo] of [[-56, -54, -56], [118, 120, 120]]) { fill(-168, G0, z0, 39, 12, z1, W); fill(-168, 13, z0, 39, 13, z1, TOP); merlons(-168, zo, 39, zo, 14, TOP); }
  for (const [z0, z1] of [[-58, -52], [116, 122]]) { fill(40, G0, z0, 46, 16, z1, B.CUT_SANDSTONE); fill(40, 17, z0, 46, 17, z1, TOP); merlons(40, z0, 46, z0, 18, TOP); merlons(40, z1, 46, z1, 18, TOP); merlons(46, z0, 46, z1, 18, TOP); }
  // the front gate, 7 m wide and 8 m tall, between its two towers
  for (const [z0, z1] of [[21, 27], [37, 43]]) { fill(-171, G0, z0, -163, 16, z1, B.CUT_SANDSTONE); fill(-171, 17, z0, -163, 17, z1, TOP); merlons(-171, z0, -171, z1, 18, TOP); merlons(-171, z0, -163, z0, 18, TOP); merlons(-171, z1, -163, z1, 18, TOP); }
  fill(-168, G0, 29, -166, 11, 35, B.AIR);
  fill(-168, 12, 28, -166, 12, 36, B.GOLD_BLOCK); // the gilded lintel over the gate

  // the palace terrace, 2 m up, its half-steps west to the plaza, its steps east to the waterfront
  fill(-24, G0, -6, 28, G0 + 1, 70, B.QUARTZ_BLOCK); fill(-24, G0 + 1, -6, 28, G0 + 1, 70, B.SMOOTH_QUARTZ);
  for (let z = 22; z <= 42; z++) {
    put(-28, G0, z, B.QUARTZ_SLAB); put(-27, G0, z, B.QUARTZ_BLOCK); put(-26, G0, z, B.QUARTZ_BLOCK); put(-26, G0 + 1, z, B.QUARTZ_SLAB); fill(-25, G0, z, -25, G0 + 1, z, B.QUARTZ_BLOCK);
    fill(29, G0, z, 29, G0, z, B.SMOOTH_QUARTZ); put(29, G0 + 1, z, B.SMOOTH_QUARTZ_SLAB); put(30, G0, z, B.SMOOTH_QUARTZ); put(31, G0, z, B.SMOOTH_QUARTZ_SLAB); // (clip 2: the east steps in smooth quartz: the game's quartz-block side reads as bone at lens distance)
  }
  // the balustrade on the terrace's east edge but at the steps
  for (let z = -6; z <= 70; z++) if (z < 22 || z > 42) put(28, G0 + 2, z, z % 3 === 0 ? B.QUARTZ_PILLAR : B.SMOOTH_QUARTZ_SLAB);

  // the Gilded Throne Hall: walls x -18..18, z 18..46, y 6..16 (10 m clear inside), a gold course, a blue roof
  const F = G0 + 2; // its floor's top (stand at 6)
  fill(-18, F, 18, 18, 16, 46, B.SMOOTH_QUARTZ); fill(-17, F, 19, 17, 15, 45, B.AIR);
  for (const x of [-18, -12, -6, 0, 6, 12, 18]) for (const z of [18, 46]) fill(x, F, z, x, 15, z, B.QUARTZ_PILLAR);
  for (const z of [18, 24, 30, 36, 40, 46]) for (const x of [-18, 18]) fill(x, F, z, x, 15, z, B.QUARTZ_PILLAR);
  for (let x = -18; x <= 18; x++) { put(x, 14, 18, B.GOLD_BLOCK); put(x, 14, 46, B.GOLD_BLOCK); }
  for (let z = 18; z <= 46; z++) { put(-18, 14, z, B.GOLD_BLOCK); put(18, 14, z, B.GOLD_BLOCK); }
  // its roof: the game's blue stairs and slabs at half pitch (8 m high over the 33 m span), a gold ridge, the gable ends of quartz
  gable(-18, 18, 18, 46, 17, { ...ROOF.qi, ridge: B.GOLD_BLOCK, gable: B.SMOOTH_QUARTZ, under: B.SMOOTH_QUARTZ, oh: 2, pitch: .5, along: 'x' });
  fill(-18, F, 29, -18, 12, 35, B.AIR);                                              // the main door, 7 x 7 m
  for (const [z0, z1] of [[20, 22], [42, 44]]) fill(18, F, z0, 18, 9, z1, B.AIR);     // the side doors onto the sea terrace
  for (const x of [-16, -10, -4, 2, 8, 14]) for (const z of [18, 46]) fill(x, 13, z, x + 1, 15, z, B.GLASS); // high windows between the pilasters, over the war room's and the treasury's roofs
  for (const z of [21, 26, 38, 43]) fill(-18, 13, z, -18, 15, z + 1, B.GLASS);
  for (const z of [27, 36]) fill(18, 11, z, 18, 14, z + 1, B.GLASS);                  // two behind the dais, from the sea
  for (const x of [-12, -6, 0, 6]) for (const z of [23, 40]) fill(x, F, z, x + 1, 15, z + 1, B.QUARTZ_PILLAR);
  for (let x = -17; x <= 8; x++) for (let z = 30; z <= 34; z++) put(x, F, z, B.BLUE_CARPET); // the runner from the door to the dais
  // the dais: three half-steps up from the nave, its top 2 m over the floor (clip 3: in smooth quartz: the game's quartz-block side reads as bone at lens distance)
  for (let z = 25; z <= 39; z++) {
    put(9, F, z, B.SMOOTH_QUARTZ_SLAB); put(10, F, z, B.SMOOTH_QUARTZ); put(11, F, z, B.SMOOTH_QUARTZ); put(11, F + 1, z, B.SMOOTH_QUARTZ_SLAB);
    fill(12, F, z, 17, F + 1, z, B.SMOOTH_QUARTZ);
  }
  fill(12, F + 1, 25, 17, F + 1, 39, B.SMOOTH_QUARTZ);
  for (const z of [25, 39]) put(12, F + 2, z, B.GOLD_BLOCK);

  // the war room, against the hall's north wall (y 6..12), and the treasury against its south wall
  for (const [z0, z1, door, far] of [[4, 18, 18, 4], [46, 60, 46, 60]]) {
    fill(-14, F, z0, 10, 12, z1, B.SMOOTH_QUARTZ); fill(-13, F, z0 + 1, 9, 11, z1 - 1, B.AIR);
    for (const x of [-14, 10]) for (const z of [z0, z1]) fill(x, F, z, x, 12, z, B.QUARTZ_PILLAR);
    fill(-3, F, door, -1, F + 3, door, B.AIR);                                          // the door from the hall, 3 x 4 m
    merlons(-14, z0 === 4 ? 4 : 60, 10, z0 === 4 ? 4 : 60, 13, B.CHISELED_QUARTZ_BLOCK);
    for (let x = -14; x <= 10; x++) put(x, 12, far, B.GOLD_BLOCK);
  }
  fill(-3, F, 4, -1, F + 3, 4, B.AIR);                                                // the war room's door north
  for (const x of [-11, -7, 3, 7]) fill(x, F + 2, 4, x, F + 4, 4, B.GLASS);             // its windows north and east
  for (const z of [7, 11, 15]) fill(10, F + 2, z, 10, F + 4, z, B.GLASS);
  for (const x of [-10, -4, 2, 8]) fill(x, F + 4, 60, x, F + 5, 60, B.GLASS);           // the treasury's small high windows
  for (let x = -12; x <= 8; x += 2) { put(x, F, 59, B.CHEST); put(x + 1, F, 59, B.BARREL); }
  for (let z = 48; z <= 57; z += 3) { put(-13, F, z, B.BARREL); put(-13, F + 1, z, B.BARREL); put(9, F, z, B.CHEST); }
  for (const [x, z] of [[-11, 48], [-10, 48], [-11, 49], [6, 48], [7, 48]]) put(x, F, z, B.GOLD_BLOCK);

  // the houses, in rows along the streets the lenses look down (the avenue, the plaza's sides, the parade square's east
  // side, the terrace's north and south, the waterfront) and lanes behind them: the game's own desert village houses
  // (sandstone, flat roofs, their sand under the city's paving) between town houses of one to three storeys under gable
  // roofs of the game's blue stairs, joined or apart, their ridges along the street or across it
  const DESERT = ['desert_small_house_1', 'desert_small_house_2', 'desert_small_house_3', 'desert_small_house_4', 'desert_small_house_5',
    'desert_small_house_6', 'desert_small_house_7', 'desert_small_house_8', 'desert_medium_house_1', 'desert_medium_house_2', 'desert_library_1',
    'desert_cartographer_house_1', 'desert_armorer_1', 'desert_mason_1', 'desert_tool_smith_1', 'desert_temple_1', 'desert_temple_2',
    'desert_tannery_1', 'desert_fletcher_house_1'];
  const paving = st => (st.name === 'minecraft:sand' ? { name: 'minecraft:smooth_sandstone', properties: {} } : null);
  const WALLS = [B.SANDSTONE, B.SMOOTH_SANDSTONE, B.SMOOTH_SANDSTONE, B.CUT_SANDSTONE];
  const town = (k, r, tall, depth) => {
    const q = rand(k, Math.floor(r * 1e4), 61), storeys = tall ? (q < .4 ? 2 : q < .8 ? 3 : 1) : (q < .55 ? 1 : 2);
    return {
      w: [5, 7, 7, 9, 5][Math.floor(rand(k, q * 1e4, 62) * 5)], d: Math.min(depth, rand(q * 1e4, k, 63) < .5 ? 7 : 9), storeys,
      wall: WALLS[Math.floor(rand(k, q * 1e4, 64) * WALLS.length)], post: rand(q * 1e4, k, 65) < .3 ? B.CHISELED_SANDSTONE : B.CUT_SANDSTONE,
      base: rand(k, q * 1e4, 66) < .5 ? B.CUT_SANDSTONE : B.SMOOTH_STONE, doorW: storeys > 1 && rand(k, q * 1e4, 67) < .4 ? 2 : 1,
      gableToStreet: rand(k, q * 1e4, 68) < .3, roof: ROOF.qi,
    };
  };
  const pickFor = (tall, gameShare, depth) => (k, r) => (r < gameShare
    ? { game: ['desert', DESERT[Math.floor(rand(k, r * 1e4, 60) * DESERT.length)]], restyle: paving }
    : town(k, r, tall, depth));
  const FRONT = { gap: (k, r) => (r < .55 ? 0 : r < .8 ? 1 : 3) }, BACK = { gap: (k, r) => (r < .4 ? 1 : r < .8 ? 2 : 3) };
  const street = (o, tall, gameShare) => row({ ...(tall ? FRONT : BACK), ...o, pick: pickFor(tall, gameShare, o.depth) });
  // north of the avenue and the plaza (mirrored south of them, z -> 64 - z)
  for (const m of [1, -1]) {
    const Z = z => (m === 1 ? z : 64 - z), N = m === 1 ? 'north' : 'south', S = m === 1 ? 'south' : 'north';
    street({ from: -72, to: -54, front: Z(22), facing: S, depth: 12, seed: 100 + m }, true, .25);     // the avenue's side
    street({ from: -52, to: -30, front: Z(6), facing: S, depth: 11, seed: 110 + m }, true, .25);      // the plaza's side
    street(m === 1 ? { from: -50, to: 8, front: -72, facing: 'west', depth: 12, seed: 120 + m } : { from: 56, to: 114, front: -72, facing: 'west', depth: 12, seed: 120 + m }, true, .3); // the parade square's east side
    street({ from: -58, to: -30, front: Z(-50), facing: N, depth: 10, seed: 130 + m }, false, .55);   // the lanes behind
    street({ from: -58, to: -30, front: Z(-27), facing: S, depth: 11, seed: 140 + m }, false, .55);
    street({ from: -58, to: -30, front: Z(-23), facing: N, depth: 11, seed: 150 + m }, false, .55);
    // north of the palace terrace (and south of it)
    street({ from: -24, to: 28, front: Z(-10), facing: S, depth: 11, seed: 160 + m }, true, .3);      // facing the terrace
    street({ from: -24, to: 28, front: Z(-25), facing: S, depth: 11, seed: 170 + m }, false, .55);
    street({ from: -24, to: 28, front: Z(-50), facing: N, depth: 11, seed: 180 + m }, false, .55);
  }
  // the waterfront, facing the sea
  street({ from: -50, to: 14, front: 45, facing: 'east', depth: 10, seed: 190 }, true, .3);
  street({ from: 50, to: 114, front: 45, facing: 'east', depth: 10, seed: 191 }, true, .3);
  if (stage.design) designGoldport(stage);
}

// ------------------------------------------------------------------ Jura's road (CONTINUITY.md 2.4)
const juraMid = x => 6 * Math.sin(x / 30);
const juraTop = (x, z) => 15 + Math.round(2 + 2 * Math.sin(x / 17 + z / 29));
/** The gorge's land: the road 12 m wide, the walls leaning back 1 m in 4 to the plateau. */
function juraHeight(x, z) {
  const d = Math.abs(z + .5 - juraMid(x + .5)) - 6;
  return d <= 0 ? 0 : Math.min(juraTop(x, z), Math.floor(d * 4));
}
function jura(stage) {
  const { put, fill, land } = kitFor(stage, 'jura');
  land(juraHeight, (x, z, h) => {
    if (h === 0) return Math.abs(z + .5 - juraMid(x + .5)) <= 1.5 ? B.COARSE_DIRT : rand(x, z, 3) < .12 ? B.TERRACOTTA : B.RED_SAND;
    if (h >= juraTop(x, z)) return rand(x, z, 4) < .3 ? B.COARSE_DIRT : B.RED_SAND;
    return band(G0 - 1 + h);
  }, { sub: (x, y, z, h) => (h === 0 ? B.RED_SAND : band(y)), rock: (x, y) => (y < 0 ? B.STONE : band(y)) });
  // the ledge on the north wall, 9 m over the road, reaching 3 m over it, room to stand and draw a bow
  for (let x = -6; x <= 10; x++) for (let z = -48; z <= 47; z++) {
    const d = -(z + .5 - juraMid(x + .5)) - 6; // how far into the north wall (< 0: over the road)
    if (d < -3 || d > 3.5) continue;
    put(x, 11, z, band(11)); put(x, 12, z, rand(x, z, 5) < .5 ? B.COARSE_DIRT : B.TERRACOTTA);
    fill(x, 13, z, x, 16, z, B.AIR);
  }
  // the path up the wall's face: from the road at x -40 to the ledge at x -7, 2 m wide, in half-steps, 3 m of headroom
  for (let x = -41; x <= -6; x++) {
    const s = Math.round((G0 + 9 * Math.min(1, Math.max(0, (x + 40) / 33))) * 2) / 2, fy = Math.floor(s);
    for (let z = -48; z <= 47; z++) {
      const d = -(z + .5 - juraMid(x + .5)) - 6;
      if (d < .5 || d > 2.5) continue;
      for (let y = G0 - 1; y < fy; y++) put(x, y, z, band(y));
      put(x, fy, z, s > fy ? B.RED_SANDSTONE_SLAB : B.AIR);
      fill(x, fy + 1, z, x, 30, z, B.AIR); // open to the sky: the wall's face cut back over the path, no rock over a head
    }
  }
  if (stage.design) { designJura(stage, juraMid, juraTop, band); (stage.fields ??= {}).jura = PLACES2.jura.offset; }
}

// ------------------------------------------------------------------ Luvale (CONTINUITY.md 2.5)
function luvale(stage) {
  const { put, fill, land, gable, merlons, row, tree } = kitFor(stage, 'luvale');
  land(() => 0, (x, z) => B.GRASS);
  const Y = G0 - 1, SB = B.STONE_BRICKS;
  // the highway east from the gate, the fields beside it
  for (let x = -15; x <= 191; x++) for (let z = -3; z <= 3; z++) put(x, Y, z, Math.abs(z) === 3 ? B.COARSE_DIRT : Math.abs(z) === 1 ? B.DIRT_PATH : B.GRAVEL);
  for (const [x0, x1] of [[4, 62], [72, 134], [146, 180]]) for (const [z0, z1] of [[7, 30], [-30, -7]]) for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
    if ((z - z0) % 5 === 4) { put(x, Y, z, B.WATER); continue; }
    put(x, Y, z, B.FARMLAND); put(x, G0, z, B.WHEAT);
  }
  for (let k = 0; k < 26; k++) {
    const x = -93 + Math.floor(rand(k, 31) * 282), z = rand(k, 32) < .5 ? -(36 + Math.floor(rand(k, 33) * 9)) : 36 + Math.floor(rand(k, 33) * 24);
    if (x > -94 && x < -10 && Math.abs(z) < 46) continue;
    tree(x, z, G0, { h: 4 + Math.floor(rand(k, 34) * 3) });
  }
  // the city wall (2 m thick, y 4..12, the walk at 13), merlons outside
  for (const [x0, z0, x1, z1] of [[-88, -40, -87, 40], [-17, -40, -16, 40], [-88, -40, -16, -39], [-88, 39, -16, 40]]) fill(x0, G0, z0, x1, 12, z1, SB);
  merlons(-88, -40, -88, 40, 13, SB); merlons(-88, -40, -16, -40, 13, SB); merlons(-88, 40, -16, 40, 13, SB);
  for (let z = -40; z <= 40; z++) if (z < -33 || z > -11) put(-16, 13, z, (z + 40) % 2 ? B.AIR : SB);
  // the gate, 7 m wide and 8 m tall, its two towers
  fill(-17, G0, -3, -16, 11, 3, B.AIR);
  for (const [z0, z1] of [[-11, -5], [5, 11]]) { fill(-20, G0, z0, -13, 16, z1, SB); merlons(-20, z0, -13, z0, 17, SB); merlons(-20, z1, -13, z1, 17, SB); merlons(-13, z0, -13, z1, 17, SB); merlons(-20, z0, -20, z1, 17, SB); }
  // the stone war hall against the east wall, north of the gate: walls to y 13, a cyan roof, tall windows east
  fill(-44, G0, -32, -16, 13, -12, SB); fill(-43, G0, -31, -18, 13, -13, B.AIR);
  fill(-44, G0, -32, -18, G0, -12, B.COBBLESTONE); fill(-43, G0, -31, -18, G0, -13, B.AIR);
  fill(-43, Y, -31, -18, Y, -13, B.SMOOTH_STONE);
  // its roof: the game's cyan stairs and slabs at half pitch, its ridge east-west, the gable ends of stone bricks
  gable(-44, -32, -16, -12, 14, { ...ROOF.luvale, gable: SB, under: B.SPRUCE_PLANKS, oh: 1, pitch: .5, along: 'x' });
  for (const z of [-29, -26, -23, -20, -17]) { fill(-16, G0 + 1, z, -16, 11, z + 1, B.GLASS); fill(-17, G0 + 1, z, -17, 11, z + 1, B.AIR); }
  for (const x of [-40, -34, -28, -22]) fill(x, G0 + 3, -32, x + 1, G0 + 6, -32, B.GLASS);
  for (const z of [-28, -22, -16]) fill(-44, G0 + 3, z, -44, G0 + 6, z + 1, B.GLASS);
  fill(-32, G0, -12, -28, G0 + 4, -12, B.AIR);                                       // its doorway, 5 x 5 m, onto the gate square
  // the gate square and the main street west
  fill(-50, Y, -10, -18, Y, 10, B.COBBLESTONE);
  fill(-86, Y, -2, -51, Y, 2, B.DIRT_PATH);
  // houses inside the walls: the game's own plains village houses (cobblestone, oak and logs), along the main street, the
  // gate square and the lanes by the walls, their roofs' oak stairs and slabs given Luvale's cyan (the same stairs of the game)
  const PLAINS = ['plains_small_house_1', 'plains_small_house_2', 'plains_small_house_3', 'plains_small_house_4', 'plains_small_house_5',
    'plains_small_house_7', 'plains_medium_house_1', 'plains_medium_house_2', 'plains_big_house_1', 'plains_library_2', 'plains_armorer_house_1',
    'plains_tool_smith_1', 'plains_cartographer_1', 'plains_tannery_1', 'plains_masons_house_1', 'plains_butcher_shop_1'];
  const CYAN = { 'minecraft:oak_stairs': 'minecraft:cyan_concrete_stairs', 'minecraft:oak_slab': 'minecraft:cyan_concrete_slab' };
  const roofs = (st, y, name) => (stage.design && st.name === 'minecraft:oak_planks' && y >= (LUVALE_PLANKS[name] ?? 99) ? { name: 'minecraft:cyan_concrete', properties: {} } : stage.design && LUVALE_STATES[st.name] && (y >= 3 || !CYAN[st.name]) ? { name: LUVALE_STATES[st.name], properties: st.properties } : y >= 3 && CYAN[st.name] ? { name: CYAN[st.name], properties: st.properties } : null);
  const pick = (k, r) => { const name = PLAINS[Math.floor(rand(k, r * 1e4, 40) * PLAINS.length)]; return { game: ['plains', name], restyle: (st, y) => roofs(st, y, name) }; };
  const lane = (k, r) => (r < .5 ? 1 : 2);
  row({ from: -86, to: -52, front: -4, facing: 'south', depth: 15, pick, gap: lane, seed: 41 });   // the main street, north side
  row({ from: -86, to: -52, front: 4, facing: 'north', depth: 15, pick, gap: lane, seed: 42 });    // its south side
  row({ from: -86, to: -46, front: -37, facing: 'north', depth: 13, pick, gap: lane, seed: 43 });  // by the north wall
  row({ from: -86, to: -52, front: 37, facing: 'south', depth: 13, pick, gap: lane, seed: 44 });   // by the south wall
  row({ from: -50, to: -21, front: 12, facing: 'north', depth: 10, pick, gap: lane, seed: 45 });   // the gate square's south side
  row({ from: -50, to: -21, front: 37, facing: 'south', depth: 12, pick, gap: lane, seed: 46 });
  if (stage.design) { designLuvale(stage); (stage.fields ??= {}).luvale = PLACES2.luvale.offset; }
}

// ------------------------------------------------------------------ Longspoon (CONTINUITY.md 2.6)
/** The valley's half-width at x (its neck 28 m each side of the middle at x -40..0, 36 at its back, x -128), and on the
 *  plain the spurs opening out. */
const valleyHalf = x => (x >= -40 ? 28 + Math.max(0, x) * 1.3 : 28 + 8 * (-40 - x) / 88);
const ridgeCrest = x => 14 + Math.round(2 * Math.sin(x / 23));
export function longspoonHeight(x, z) {
  if (x > 45) return 0;
  const d = Math.abs(z + .5) - valleyHalf(x); if (d <= 0) return 0;
  const crest = x > 0 ? ridgeCrest(x) * (1 - x / 45) : ridgeCrest(x);
  return Math.max(0, Math.min(Math.round(crest), Math.floor(d * .64)));
}
function longspoon(stage) {
  const { put, fill, land } = kitFor(stage, 'longspoon');
  const wet = (x, z) => x >= -60 && x <= 40 && Math.abs(z + .5) <= valleyHalf(Math.min(x, 0)) + (x > 0 ? x * .6 : 0);
  land(longspoonHeight, (x, z, h) => {
    if (h > 0) return h >= 10 && rand(x, z, 6) < .35 ? B.COARSE_DIRT : band(G0 - 1 + h);
    if (wet(x, z)) {
      if (x > 30 && rand(x, z, 7) < (x - 30) / 10) return rand(x, z, 8) < .5 ? B.GRASS : B.COARSE_DIRT; // mud giving way to the plain
      const pool = Math.sin(x * .37) + Math.cos(z * .29) + Math.sin((x - z) * .13) + rand(x, z, 9) * .5;
      return pool > 1.55 ? B.WATER : B.MUD;
    }
    const r = rand(x, z, 10);
    return r < .45 ? B.COARSE_DIRT : r < .75 ? B.RED_SAND : B.GRASS;
  }, { sub: (x, y, z, h) => (h > 0 ? band(y) : B.DIRT), rock: (x, y) => (y > 0 ? band(y) : B.STONE) });
  for (let x = -128; x <= 45; x++) for (let z = -96; z <= 95; z++) if (longspoonHeight(x, z) === 0 && wet(x, z)) put(x, G0 - 2, z, B.MUD);
  // the earthen mounds across the neck behind the shield line: coarse dirt 1 m high, cut by 2 m gaps every 8 m
  for (let z = -26; z <= 26; z++) if ((z + 26) % 8 < 6) fill(-24, G0, z, -22, G0, z, B.COARSE_DIRT);
  // dry bushes on the plain and the ridges, as the game's badlands has
  for (let k = 0; k < 90; k++) {
    const x = -128 + Math.floor(rand(k, 21) * 304), z = -96 + Math.floor(rand(k, 22) * 192), h = longspoonHeight(x, z);
    if (wet(x, z) || (x > -30 && x < 170 && Math.abs(z) < 60 && h === 0)) continue;
    put(x, G0 + h, z, B.DEAD_BUSH);
  }
  if (stage.design) { designLongspoon(stage, longspoonHeight, band); (stage.fields ??= {}).longspoon = PLACES2.longspoon.offset; }
}

// ------------------------------------------------------------------ Kestrel (CONTINUITY.md 2.7)
/** The hill: its crest flat within 9 m (stand 10), falling 1 m in 5 to the plain, its outline lobed and its slopes
 *  uneven (long low shoulders, steep short sides), as the game's own plains hills are, not rings round a centre. */
export function kestrelHeight(x, z) {
  const px = x + .5, pz = z + .5, a = Math.atan2(pz, px);
  const r = Math.hypot(px, pz) / (1 + .18 * Math.sin(2 * a + .4) + .1 * Math.cos(3 * a + 1.1)) + 3 * Math.sin(px / 9.7 + pz / 13.1) * Math.cos(pz / 8.3 - px / 17)
    + 4 * (lumps(px, pz, 7, 15) - .5) + 2 * (lumps(px, pz, 3, 16) - .5); // the steps' edges ragged at 3-7 m, as the game's own hills are
  return r <= 9 ? 6 : Math.max(0, Math.min(6, Math.round(6 - (r - 9) / 5)));
}
/** Smooth lumps 0..1 on a lattice `cell` m apart (the hash `rand` at the corners, blended). */
function lumps(x, z, cell, seed) {
  const gx = x / cell, gz = z / cell, ix = Math.floor(gx), iz = Math.floor(gz), fx = gx - ix, fz = gz - iz;
  const s = t => t * t * (3 - 2 * t), u = s(fx), v = s(fz);
  const c = (i, k) => rand(ix + i, iz + k, seed);
  return (c(0, 0) * (1 - u) + c(1, 0) * u) * (1 - v) + (c(0, 1) * (1 - u) + c(1, 1) * u) * v;
}
/** The paths up the hill: Qi's from the south, Luvale's from the north, 3 m wide along x -2..1. */
const kestrelPath = (x, z, h) => Math.abs(x + .5) <= 1.5 && Math.abs(z + .5) > 8 && h > 0;
function kestrel(stage) {
  const { put, fill, land, tree, stair } = kitFor(stage, 'kestrel');
  land(kestrelHeight, (x, z, h) => (kestrelPath(x, z, h) ? B.DIRT_PATH : B.GRASS));
  for (let x = -48; x <= 47; x++) for (let z = -48; z <= 47; z++) {
    const h = kestrelHeight(x, z); if (kestrelPath(x, z, h) || Math.abs(x + .5) <= 2) continue;
    // the game's grass thickest at the foot of each step, so the 1 m faces are broken up; flowers here and there
    const foot = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dz]) => kestrelHeight(x + dx, z + dz) > h);
    if (rand(x, z, 11) > (foot ? .6 : .07)) continue;
    put(x, G0 + h, z, rand(x, z, 12) < .85 ? B.SHORT_GRASS : rand(x, z, 13) < .5 ? B.POPPY : B.DANDELION);
  }
  // the paths' steps: where the path drops a metre, a stair of the game's stone bricks on the lower side, so the two
  // parties walk up in half-steps
  for (let x = -2; x <= 1; x++) for (let z = -48; z <= 47; z++) {
    const h = kestrelHeight(x, z), out = z > 0 ? z + 1 : z - 1, ho = kestrelHeight(x, out);
    if (!kestrelPath(x, z, h) || ho !== h - 1 || Math.abs(out + .5) <= 8) continue;
    stair(x, G0 + ho, out, B.STONE_BRICK_STAIRS, z > 0 ? 'north' : 'south');
  }
  fill(-7, G0 - 1 + 6, -7, 7, G0 - 1 + 6, 7, B.STONE_BRICKS);                          // the platform, its top y 9
  fill(-7, G0 + 6, -7, 7, G0 + 6, 7, B.AIR);
  fill(-2, G0 + 6, -1, 2, G0 + 6, 1, B.CHISELED_STONE_BRICKS);                         // the peace altar, 1 m over the platform
  for (const [x, z] of [[-36, -20], [30, 26], [-28, 34], [38, -30], [-40, 8]]) tree(x, z, G0 + kestrelHeight(x, z), { h: 5 });
  if (stage.design) designKestrel(stage, kestrelHeight);
}

// ------------------------------------------------------------------ Yan: the watchtower of V.1 (CONTINUITY.md 2.8)
/** The game's own watchtower (src/buildings/watchtower.js, height 13, radius 3) on the keep's south-east corner
 *  (episode 1's walls x 87..105, z -79..-61), in Yan's stone: cobbled deepslate, deepslate bricks and tiles for its
 *  cobblestone, stone bricks and mossy cobblestone, spruce for its oak deck. The game's tower ends in a deck with a
 *  floating beacon; the story's raiders set "a watchtower roof" ablaze (V.1), so the beacon gives way to a roof of the
 *  game's spruce stairs on four spruce posts. Doors from the two wall walks (stand 12) onto a spruce floor inside.
 *  Since 2026-12-22 the castle round the keep is built with it (yanCastle.js): this tower is its gate turret, and every clip
 *  that raises Yan by this call has the castle ({ castle: false }: the keep alone, for a page that films another place on Yan's
 *  land, episode 3's clip 8). */
function watchtower(stage, { castle = true } = {}) {
  if (castle) buildYanCastle(stage, PLACES1.yan.offset);
  const [ox, oz] = PLACES1.yan.offset, X0 = 102, Z0 = -64, H = 13, R = 3, S = 2 * R + 1, DECK = G0 - 1 + H;
  const put = (x, y, z, id) => stage.put(x + ox, y, z + oz, id);
  const fill = (x0, y0, z0, x1, y1, z1, id) => stage.fill(x0 + ox, y0, z0 + oz, x1 + ox, y1, z1 + oz, id);
  fill(X0 + 1, G0, Z0 + 1, X0 + S - 2, DECK - 1, Z0 + S - 2, B.AIR);                   // its shaft: episode 1's wall inside it cleared
  const YAN = { [B.COBBLESTONE]: B.COBBLED_DEEPSLATE, [B.STONE_BRICKS]: B.DEEPSLATE_BRICKS, [B.MOSSY_COBBLESTONE]: B.DEEPSLATE_TILES, [B.OAK_PLANKS]: B.SPRUCE_PLANKS };
  for (const b of watchtowerBuilding.generate({ x: X0, y: G0 - 1, z: Z0 }, { height: H, radius: R }, B)) {
    if (b.id === B.GLOWSTONE || b.id === B.SEA_LANTERN) continue;
    put(b.x, b.y, b.z, YAN[b.id] ?? b.id);
  }
  fill(X0 + 1, 11, Z0 + 1, X0 + S - 2, 11, Z0 + S - 2, B.SPRUCE_PLANKS); put(X0 + R, 11, Z0 + R - 1, B.LADDER); // a floor at the walks, the ladder through it
  fill(X0, 12, -62, X0, 13, -61, B.AIR);                                               // the door from the south wall's walk
  fill(104, 12, Z0, 105, 13, Z0, B.AIR);                                               // and from the east wall's
  for (const [x, z] of [[X0, Z0], [X0 + S - 1, Z0], [X0, Z0 + S - 1], [X0 + S - 1, Z0 + S - 1]]) fill(x, DECK + 1, z, x, DECK + 4, z, B.SPRUCE_LOG);
  // the roof: the game's spruce stairs over the deck and a metre past it, a slab ridge, open at its gable ends
  const stair = (x, y, z, id, facing) => orient(stage, x + ox, y, z + oz, id, { facing, half: 'bottom' });
  const g = ROOF.spruce, A0 = Z0 - 2, A1 = Z0 + S + 1, n = A1 - A0 + 1;
  for (let i = 0; 2 * i <= n - 1; i++) for (let x = X0 - 2; x <= X0 + S + 1; x++) {
    const y = DECK + 4 + Math.max(0, i - 1);
    if (2 * i === n - 1 || i === 0) { put(x, y, A0 + i, g.slab); put(x, y, A1 - i, g.slab); continue; }
    stair(x, y, A0 + i, g.stairs, 'south'); stair(x, y, A1 - i, g.stairs, 'north');
  }
}

const BUILD = { goldport, jura, luvale, longspoon, kestrel };

/** Episode 1's two places as this episode shows them (2026-12-27, after Gemini's designs): East-Hollow and the quay, over episode 1's
 *  own sets, which stay as they are for its clips. Call it on a stage whose world holds them (places: those that it holds). */
export function designOldPlaces(stage, places) {
  if (places.includes('eastPalace')) designEastHollow(stage);
  if (places.includes('qi')) designQuay(stage);
  if (places.includes('eastPalace') || places.includes('qi')) stage.world.light?.relightAll?.();
}

/** Build the episode's places into a stage's world: its own places (or those named), then episode 1's three by episode
 *  1's sets (which light every chunk), then the watchtower on Yan's keep. */
export function buildPlaces(stage, places = [...EPISODE1_PLACES, ...OWN_PLACES]) {
  for (const name of OWN_PLACES) if (places.includes(name)) BUILD[name](stage);
  const old = EPISODE1_PLACES.filter(n => places.includes(n));
  buildSets(stage, { layout: 'apart', places: old });
  if (stage.design) designOldPlaces(stage, old);
  if (old.includes('yan')) { watchtower(stage); stage.world.light?.relightAll?.(); }
  if (stage.design && !stage.bareFields) plantFields(stage);   // (bareFields: storyWorlds.mjs, the land without its plants)
  return stage;
}
/** The episode's world as the film builds it (the seed of episode 1, its places far apart). -> { stage, meshed }. */
/** `design`: this episode's designs of 2026-12-27 over the sets (design.js); the pages of other episodes that call this keep the plain sets. */
export async function buildWorld({ places, mesh = true, design = false } = {}) {
  const stage = await createStage({ seed: 1066, chunks: 0 });
  stage.design = design;
  buildPlaces(stage, places);
  const meshed = mesh ? meshWorld(stage, { lights: true, water: true }) : null;
  return { stage, meshed };
}

/** The city of Goldport alone, built into a stage whose world already holds Qi (clip 2: the quay and the palace steps in one world). */
export const buildGoldport = goldport;

/** Luvale and Jura alone, built into a stage whose world already holds Qi (clip 6: Goldport's gate, Luvale's highway and Jura's gorge in one world, each at its own offset). */
export const buildLuvale = luvale, buildJura = jura, buildLongspoon = longspoon;
/** Kestrel alone (its hill, paths, platform and peace altar), built into a stage whose world already holds Qi (clip 19: IV.1, the knife at Kestrel). */
export const buildKestrel = kestrel;
/** Yan's castle with the watchtower of V.1 (yanCastle.js), built into a stage whose world already holds Yan (clip 24: Yan's keep by episode 1's sets). */
export const buildWatchtower = watchtower;
