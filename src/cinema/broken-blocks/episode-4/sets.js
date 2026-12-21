// The sets of episode 4 of The Age of Broken Blocks, "The Exiled Hegemon" (CONTINUITY.md section 2): the world the
// episode is filmed in. The places it goes back to are the earlier episodes', built by their own sets unchanged: episode
// 1's Jin (the Grand Citadel: the stone keep with its copper battlements, the smithies, the yard: Copper Keep's outside),
// Chu (the stilt fortress in the mangroves: King Cyrus's banquet), Qin (the blackstone fortress and its parade ground) and
// East-Hollow, by episode 1's buildSets (layout 'apart'); episode 2's Goldport (with Qi's quay, one land) by episode 2's
// buildPlaces. The episode's own places are built here, each in its own coordinates and moved into the world by its
// offset (PLACES4), every centre 1.6 km or more from every other place of the episode and no place's blocks within 1.47 km
// of another's (placeDistances() measures it). Ground level: the top block at y 3, a figure stands at y 4 (G0). Only the
// game's blocks: the props of a shot (banners, boats, the bed, the tray, the drum, the cup, the dirt block) are the clips'.
import { BLOCKS as B } from '../../../blocks.js';
import { buildVillagePart } from '../../../worldgen/generators/village.js';
import { StructureTemplate, parseBlockState } from '../../../worldgen/template.js';
import { gameBlockFromState } from '../../../io/gameBlockStates.js';
import { createStage, meshWorld, rand } from '../../claudeStage.js';
import { buildSets, PLACES as PLACES1 } from '../../brokenSetsGemini4.js';
import { PLACES2, LAND_PLAN2, buildPlaces as buildPlaces2, G0 } from '../episode-2/sets.js';

export { G0 };

/**
 * Every place of the episode: its offset (a multiple of 16), its box of blocks in its own coordinates (inclusive), its
 * centre, and where it comes from. The story's map (CONTINUITY.md 2.0): Copper Keep (Jin) in the north, its palace rooms
 * east of the keep; the Yellow River west, on the road to Qin; Five-Deer and Cairnhold south of Jin on the exile's road
 * east; Qi's garden inland of Goldport; the Redwater and Sorrel's capital south-east; Wallsford south; Earthmound beyond.
 */
export const PLACES4 = {
  // the earlier episodes' places, where their own sets build them
  jin: { ...PLACES1.jin, from: 'episode 1 (brokenSetsGemini4.js jin): the Grand Citadel, the stone keep with copper battlements, the smithies, the yard: Copper Keep from outside' },
  chu: { ...PLACES1.chu, from: 'episode 1 (brokenSetsGemini4.js chu): the stilt fortress in the mangrove swamp, its deck over the water: King Cyrus\'s banquet' },
  qin: { ...PLACES1.qin, from: 'episode 1 (brokenSetsGemini4.js qin): the blackstone fortress and its parade ground in the badlands' },
  eastPalace: { ...PLACES2.eastPalace, from: 'episode 1 (brokenSetsGemini4.js eastPalace): East-Hollow, the Emperor\'s keep' },
  qi: { ...PLACES2.qi, from: 'episode 1 (brokenSetsGemini4.js qi): Goldport\'s quay, one land with the city' },
  goldport: { ...PLACES2.goldport, from: 'episode 2 (its sets.js goldport): the city, the Gilded Throne Hall, its courtyard and terrace' },
  // this episode's own
  fivedeer: { offset: [0, 2400], box: [-48, -40, 47, 39], centre: [0, 0], from: 'this episode: Five-Deer Field in Westmarch\'s land, the muddy wheat, the farmer\'s fence and house by the road (P, II.2)' },
  cairnhold: { offset: [1600, 2400], box: [-64, -48, 63, 47], centre: [0, 0], from: 'this episode: the walled town of Cairnhold, its gates, its bathhouse (II.2)' },
  qiGarden: { offset: [4800, 1760], box: [-40, -32, 39, 31], centre: [0, 0], from: 'this episode: Caspian\'s walled garden in Qi, the pavilion, the road outside the gate (II.2)' },
  yellowRiver: { offset: [-1120, -800], box: [-80, -64, 79, 63], centre: [0, 0], from: 'this episode: the Yellow River, its ford and its loess banks, on the road to Qin (II.4)' },
  redwater: { offset: [3200, 3200], box: [-96, -80, 95, 79], centre: [0, 0], from: 'this episode: the Redwater, waist-deep, Sorrel\'s bank north and Sorin\'s knoll, Chu\'s bank south (I.2)' },
  copperHall: { offset: [1600, -3200], box: [-40, -32, 39, 31], centre: [0, 0], from: 'this episode: Copper Keep\'s palace, interiors: the throne hall and its hearth, the night garden and its wall, the lane (II.1, III.1)' },
  sorrelWalls: { offset: [4960, 3520], box: [-48, -40, 47, 39], centre: [0, 0], from: 'this episode: a stretch of the wall of Sorrel\'s capital, its gate, the yard inside it and the field before it (II.2, IV.1)' },
  wallsford: { offset: [1600, 4800], box: [-144, -112, 175, 127], centre: [16, 8], from: 'this episode: the plain of Wallsford, the command ridge west, Chu\'s terrace east (IV)' },
  earthmound: { offset: [3200, 6400], box: [-64, -64, 63, 63], centre: [0, 0], from: 'this episode: the palace Jin built for the Emperor at Earthmound, its terraces, hall, plaza and balcony (V)' },
};
export const EPISODE1_PLACES = ['jin', 'chu', 'qin'];
export const EPISODE2_PLACES = ['goldport', 'qi', 'eastPalace'];
export const REUSED = [...EPISODE1_PLACES, ...EPISODE2_PLACES];
export const OWN_PLACES = ['fivedeer', 'cairnhold', 'qiGarden', 'yellowRiver', 'redwater', 'copperHall', 'sorrelWalls', 'wallsford', 'earthmound'];
/** A mark in a place's own coordinates, in the world: placeAt4('redwater', 0, 6) -> [x, z]; placeAt4('redwater', [x, y, z]) -> [x, y, z]. */
export function placeAt4(name, x, z) {
  const p = PLACES4[name]; if (!p) throw new Error(`placeAt4: no place ${name}`);
  const [ox, oz] = p.offset;
  if (Array.isArray(x)) return x.length === 3 ? [x[0] + ox, x[1], x[2] + oz] : [x[0] + ox, x[1] + oz];
  return [x + ox, z + oz];
}
/** A box [x0, z0, x1, z1] in a place's own coordinates, in the world. */
export const placeBox4 = (name, [x0, z0, x1, z1]) => [...placeAt4(name, x0, z0), ...placeAt4(name, x1, z1)];
/** How far apart the places are: for each place its world centre, its nearest other place (centre to centre) and the
 *  nearest blocks of another place (box to box), in metres. Goldport and Qi's quay are one land (one offset) and are
 *  measured as one place. */
export function placeDistances(names = Object.keys(PLACES4)) {
  const one = n => (n === 'qi' ? 'goldport' : n), list = [...new Set(names.map(one))];
  const boxOf = n => { const b = placeBox4(n, PLACES4[n].box); if (n !== 'goldport' || !names.includes('qi')) return b; const q = placeBox4('qi', PLACES4.qi.box); return [Math.min(b[0], q[0]), Math.min(b[1], q[1]), Math.max(b[2], q[2]), Math.max(b[3], q[3])]; };
  const centre = n => placeAt4(n, ...PLACES4[n].centre);
  const gap = (a, b) => Math.hypot(Math.max(0, b[0] - a[2], a[0] - b[2]), Math.max(0, b[1] - a[3], a[1] - b[3]));
  return list.map(n => {
    let near = null, nd = Infinity, bn = null, bd = Infinity;
    for (const m of list) { if (m === n) continue; const [ax, az] = centre(n), [bx, bz] = centre(m), d = Math.hypot(ax - bx, az - bz); if (d < nd) { nd = d; near = m; } const g = gap(boxOf(n), boxOf(m)); if (g < bd) { bd = g; bn = m; } }
    return { name: n, offset: PLACES4[n].offset, box: PLACES4[n].box, centre: centre(n).map(v => Math.round(v)), nearest: near, centreDistance: Math.round(nd), nearestBlocks: bn, blockDistance: Math.round(bd) };
  });
}

/** The game's land round each place, for a clip's gameLook (cineGameLand.js), as episode 3's LAND_PLAN3: the place's box
 *  is kept as built, and beyond it the game's biome runs to the horizon (each place its own horizon). The rows of
 *  episode 1's places are episode 1's (its clips/common.js LAND_PLAN, as they are there). */
export const LAND_PLAN4 = {
  goldport: LAND_PLAN2.goldport, qi: LAND_PLAN2.qi, eastPalace: LAND_PLAN2.eastPalace,
  jin: { biome: 'savanna', relief: 18, why: 'episode 1\'s: "the plains of the north, copper-brown hills" (its I.7): the game\'s savanna, brown grass and acacias' },
  chu: { biome: 'mangrove_swamp', relief: 14, why: 'episode 1\'s: "the Bog-Benders ... mangroves and black water, mist" (its I.4): the game\'s mangrove swamp' },
  qin: { biome: 'badlands', relief: 42, why: 'episode 1\'s: "volcanic west ... red sand, terracotta mesas" (its I.3): the game\'s badlands' },
  fivedeer: { biome: 'plains', relief: 6, why: 'a muddy wheat field in Westmarch\'s farmland (P, II.2): the game\'s plains, low and open, under rain' },
  cairnhold: { biome: 'plains', relief: 8, why: 'a small walled town in farm country (II.2): the game\'s plains round its wall' },
  qiGarden: { biome: 'plains', relief: 6, why: 'a manor garden in Qi\'s green countryside inland of Goldport (II.2): the game\'s plains' },
  yellowRiver: { biome: 'desert', relief: 16, why: '"the Yellow River" and its loess banks (II.4): the game\'s desert, yellow sand and low dunes past the bluffs' },
  redwater: { biome: 'plains', relief: 4, why: 'a river across open farmland where two hosts face each other (I.2): the game\'s plains, flat to the horizon' },
  copperHall: { biome: 'savanna', relief: 8, why: 'Jin\'s land (episode 1\'s savanna) round the palace: only the sky over the garden wall and the lane at night (II.1, III.1)' },
  sorrelWalls: { biome: 'plains', relief: 6, why: 'Sorrel\'s capital on its plain (II.2, IV.1): the game\'s plains' },
  wallsford: { biome: 'savanna', relief: 10, why: '"dust country" (IV): the game\'s savanna, dry grass, acacias, low swells round the plain' },
  earthmound: { biome: 'plains', relief: 8, why: 'the plains east of the new palace, seen from its balcony at dusk (V)' },
};
export function landPlan4(names) {
  const places = [];
  for (const name of names) {
    const L = LAND_PLAN4[name], P = PLACES4[name]; if (!L || !P) continue;
    const box = placeBox4(name, P.box), e = { name, biome: L.biome, box, keep: [box], top: L.top ?? G0 - 1, relief: L.relief, why: L.why };
    if (L.sea) { e.coastX = L.coastX + P.offset[0]; e.coastBiome = L.sea; }
    places.push(e);
  }
  return { places, keepSea: false };
}

// ------------------------------------------------------------------ the kit (episode 3's, for this episode's places)
function orient(stage, x, y, z, id, o) { stage.put(x, y, z, id); stage.world.applyStructureOrientation?.({ x, y, z, id, ...o }); }
const TEMPLATES = new Map();
/** One of the game's village houses (src/worldgen/generators/village.js), turned so its street side faces `facing`
 *  (episode 2's gameTemplate). */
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
        front = b.x === 0 ? 'west' : b.x === sx - 1 ? 'east' : b.z === 0 ? 'north' : b.z === sz - 1 ? 'south' : front;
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
/** Where a game house's front door is, in the house's own footprint: [x, y, z] of its lower half (y from the floor), or null. */
export function houseDoor(type, name, facing) {
  const t = gameTemplate(type, name, facing), doors = t.blocks.filter(b => /_door$/.test(b.state.name));
  if (!doors.length) return null;
  const y = Math.min(...doors.map(d => d.y)), d = doors.find(b => b.y === y);
  return [d.x, d.y, d.z];
}
/** The tools to build a place in its own coordinates. */
function kitFor(stage, name) {
  const P = PLACES4[name], [ox, oz] = P.offset, [bx0, bz0, bx1, bz1] = P.box;
  for (let cx = (bx0 + ox) >> 4; cx <= (bx1 + ox) >> 4; cx++) for (let cz = (bz0 + oz) >> 4; cz <= (bz1 + oz) >> 4; cz++) stage.world.getOrCreateChunk(cx, cz);
  const put = (x, y, z, id) => stage.put(x + ox, y, z + oz, id);
  const get = (x, y, z) => stage.world.getVoxel(x + ox, y, z + oz);
  const fill = (x0, y0, z0, x1, y1, z1, id) => stage.fill(Math.min(x0, x1) + ox, Math.min(y0, y1), Math.min(z0, z1) + oz, Math.max(x0, x1) + ox, Math.max(y0, y1), Math.max(z0, z1) + oz, id);
  /** The land over the box: for every column its height above the ground (the top block at y 3 + h) and its surface. */
  function land(height, surface, { sub = () => B.DIRT, rock = () => B.STONE } = {}) {
    for (let x = bx0; x <= bx1; x++) for (let z = bz0; z <= bz1; z++) {
      const h = height(x, z), top = G0 - 1 + h;
      for (let y = 0; y < top - 2; y++) put(x, y, z, rock(x, y, z, h));
      for (let y = Math.max(0, top - 2); y < top; y++) put(x, y, z, sub(x, y, z, h));
      put(x, top, z, surface(x, z, h));
    }
  }
  /** A block of the game's by its state, 'minecraft:oak_door[facing=east,half=lower]', turned as the game turns it. */
  function state(x, y, z, s) {
    const st = parseBlockState(s), { id, orientation } = gameBlockFromState(st);
    if (orientation) orient(stage, x + ox, y, z + oz, id, { name: st.name, ...orientation }); else put(x, y, z, id);
  }
  /** One of the game's village houses, its street side toward `facing`, its footprint's corner at (x, z), its floor on
   *  ground `y0` (G0 - 1: the ground's top block). */
  function gameHouse(type, nm, x, z, facing, { y0 = G0 - 1 } = {}) {
    const t = gameTemplate(type, nm, facing);
    for (const b of t.blocks) {
      const { id, orientation } = gameBlockFromState(b.state);
      const wx = x + b.x + ox, wy = y0 + b.y, wz = z + b.z + oz;
      if (orientation) orient(stage, wx, wy, wz, id, { name: b.state.name, ...orientation }); else stage.put(wx, wy, wz, id);
    }
    return t;
  }
  /** A tree of the game's: a trunk and a crown of leaves. */
  function tree(x, z, y0 = G0, { log = B.OAK_LOG, leaves = B.OAK_LEAVES, h = 5, r = 2 } = {}) {
    for (let y = y0; y < y0 + h; y++) put(x, y, z, log);
    for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) for (let dy = -2; dy <= 1; dy++) {
      if (Math.abs(dx) + Math.abs(dz) + Math.max(0, dy) * 2 > r + 1 + (dy < 0 ? 1 : 0)) continue;
      if (dx === 0 && dz === 0 && dy < 1) continue;
      if (rand(x + dx, z + dz, 70 + dy) < .1) continue;
      put(x + dx, y0 + h - 1 + dy, z + dz, leaves);
    }
    put(x, y0 + h, z, leaves);
  }
  return { P, put, get, fill, land, state, gameHouse, tree, size: (type, nm, facing) => gameTemplate(type, nm, facing).size };
}
const PLAINS = ['plains_small_house_1', 'plains_small_house_2', 'plains_small_house_3', 'plains_small_house_4', 'plains_small_house_5',
  'plains_small_house_7', 'plains_medium_house_1', 'plains_medium_house_2', 'plains_big_house_1', 'plains_butcher_shop_1', 'plains_tannery_1'];
/** Houses along one side of a street, the game's plains village houses (episode 3's houseRow): from `from` to `to` along x,
 *  their fronts on z = `front`, facing the street. */
function houseRow(K, { from, to, front, facing, depth = 12, seed = 0, y0 = G0 - 1 }) {
  let x = from, k = 0, tries = 0;
  while (x <= to && tries++ < 60) {
    const nm = PLAINS[Math.floor(rand(k, seed, 40) * PLAINS.length)], [sx, , sz] = K.size('plains', nm, facing);
    if (x + sx - 1 > to || sz > depth) { k++; if (x + 4 > to) break; continue; }
    K.gameHouse('plains', nm, x, facing === 'south' ? front - sz + 1 : front, facing, { y0 });
    x += sx + 1 + (rand(k, seed, 41) < .5 ? 0 : 1); k++;
  }
}
const sm = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const flowers = [B.POPPY, B.DANDELION, B.CORNFLOWER, B.OXEYE_DAISY, B.AZURE_BLUET].filter(Boolean);

// ------------------------------------------------------------------ Five-Deer Field (CONTINUITY.md 2.1)
/** The farmer's field north of the dirt road (the road z 11..15, east-west), behind his oak fence along z 9 (x -44..44,
 *  and down the field's sides), the game's oak fence gate in it in line with his door: bare, harvested farmland and patches
 *  of the game's mud, with **two small plots of wheat only** (episode 2's B-24: "such much crops is unnecessary"; a big
 *  wheat field shimmered in stripes), each with one line of the game's water; his house (the game's plains_small_house_1)
 *  in the field's north-east corner, its door south and a dirt path from it to the gate; grass and oaks south of the road. */
export const FIVEDEER = { road: [11, 15], fence: 9, field: [-44, -36, 44, 7], house: [24, -34], houseName: 'plains_small_house_1',
  plots: [[6, -14, 18, -4], [-32, -22, -20, -12]] };
function fivedeer(stage) {
  const K = kitFor(stage, 'fivedeer'), { put, land, state, tree } = K, Y = G0 - 1, F = FIVEDEER;
  const [hsx, , hsz] = K.size('plains', F.houseName, 'south'), [hx, hz] = F.house;
  const door = houseDoor('plains', F.houseName, 'south'), gx = door ? hx + door[0] : 0;
  const inHouse = (x, z) => x >= hx - 2 && x <= hx + hsx + 1 && z >= hz - 2 && z <= hz + hsz + 1;
  const mud = (x, z) => rand(Math.floor(x / 3), Math.floor(z / 3), 61) < .18 || rand(x, z, 62) < .05;
  land(() => 0, (x, z) => {
    const [fx0, fz0, fx1, fz1] = F.field;
    if (z >= F.road[0] && z <= F.road[1]) return z === F.road[0] || z === F.road[1] ? (rand(x, z, 3) < .3 ? B.MUD : B.COARSE_DIRT) : (rand(x, z, 4) < .12 ? B.MUD : B.DIRT_PATH);
    if (x >= fx0 && x <= fx1 && z >= fz0 && z <= fz1 && !inHouse(x, z)) {
      if (x === gx && z > hz + hsz) return B.DIRT_PATH;
      const plot = F.plots.find(([a, b, c, d]) => x >= a && x <= c && z >= b && z <= d);
      if (plot) return x === Math.round((plot[0] + plot[2]) / 2) ? B.WATER : B.FARMLAND;
      return mud(x, z) ? B.MUD : B.FARMLAND;
    }
    return rand(x, z, 5) < .06 ? B.COARSE_DIRT : B.GRASS;
  });
  // the wheat on the two plots' farmland only (the rest of the field is bare, harvested, in the rain)
  for (const [a, b, c, d] of F.plots) for (let x = a; x <= c; x++) for (let z = b; z <= d; z++) if (K.get(x, Y, z) === B.FARMLAND) put(x, G0, z, B.WHEAT);
  // the path from his door to the gate
  for (let z = hz + hsz; z <= F.fence - 1; z++) { put(gx, Y, z, B.DIRT_PATH); put(gx, G0, z, B.AIR); }
  K.gameHouse('plains', F.houseName, hx, hz, 'south');
  // the fence along the road (and down the field's two sides and across its back), the gate in it in line with his door
  for (let x = -44; x <= 44; x++) put(x, G0, F.fence, B.OAK_FENCE);
  for (let z = F.field[1] - 1; z < F.fence; z++) for (const x of [-45, 45]) put(x, G0, z, B.OAK_FENCE);
  for (let x = -45; x <= 45; x++) put(x, G0, F.field[1] - 1, B.OAK_FENCE);
  state(gx, G0, F.fence, 'minecraft:oak_fence_gate[facing=south,open=false]');
  // oaks south of the road (the nearest, x -12, z 18, three metres off it: the tree by the road of II.2)
  for (const [x, z, h] of [[-12, 18, 6], [-38, 22, 5], [-20, 30, 6], [-4, 24, 5], [14, 33, 5], [33, 21, 6], [42, 30, 4]]) tree(x, z, G0, { h });
}

// ------------------------------------------------------------------ Cairnhold (CONTINUITY.md 2.1)
/** The walled town: its stone-brick wall (x -44..44, z -34..34, 4 m and a course of crenels), a gate west and one east on
 *  the main street (z -2..2) with the game's oak doors standing open; the game's plains houses along the street; the
 *  BATHHOUSE south of the street: spruce planks between spruce logs, 7 x 7 m inside (x 13..19, z 6..12), its oak door
 *  north onto the street (x 16, z 5), a pool of the game's water a block deep sunk in its floor (x 14..18, z 7..11), and
 *  in its south wall at head height a window of the game's open oak trapdoor (x 16, y G0 + 1, z 13) onto the yard behind. */
export const CAIRNHOLD_MARKS = { wall: [-44, -34, 44, 34], street: [-2, 2], bath: [12, 5, 20, 13], pool: [14, 7, 18, 11], window: [16, G0 + 1, 13], bathDoor: [16, G0, 5] };
function cairnhold(stage) {
  const K = kitFor(stage, 'cairnhold'), { put, fill, land, state, tree } = K, Y = G0 - 1, M = CAIRNHOLD_MARKS;
  land(() => 0, (x, z) => (Math.abs(z) <= 2 ? (Math.abs(z) === 2 ? B.COARSE_DIRT : B.DIRT_PATH) : rand(x, z, 3) < .05 ? B.COARSE_DIRT : B.GRASS));
  const [wx0, wz0, wx1, wz1] = M.wall;
  // the wall, its crenels, its two gates on the street
  for (let x = wx0; x <= wx1; x++) for (const z of [wz0, wz1]) { fill(x, G0, z, x, G0 + 3, z, B.STONE_BRICKS); if ((x - wx0) % 2 === 0) put(x, G0 + 4, z, B.STONE_BRICKS); }
  for (let z = wz0; z <= wz1; z++) for (const x of [wx0, wx1]) { fill(x, G0, z, x, G0 + 3, z, B.STONE_BRICKS); if ((z - wz0) % 2 === 0) put(x, G0 + 4, z, B.STONE_BRICKS); }
  for (const x of [wx0, wx1]) {
    fill(x, G0, -2, x, G0 + 3, 2, B.AIR); fill(x, G0 + 4, -3, x, G0 + 4, 3, B.CHISELED_STONE_BRICKS);
    const face = x < 0 ? 'east' : 'west';   // the leaves stand open against the jambs
    for (const [z, hinge] of [[-2, x < 0 ? 'left' : 'right'], [2, x < 0 ? 'right' : 'left']]) {
      state(x, G0, z, `minecraft:oak_door[facing=${face},half=lower,hinge=${hinge},open=true]`);
      state(x, G0 + 1, z, `minecraft:oak_door[facing=${face},half=upper,hinge=${hinge},open=true]`);
    }
  }
  // the houses along the street (north side both halves; south side west of the bathhouse and east of it)
  houseRow(K, { from: -40, to: -6, front: -4, facing: 'south', seed: 61 });
  houseRow(K, { from: 6, to: 40, front: -4, facing: 'south', seed: 62 });
  houseRow(K, { from: -40, to: -6, front: 4, facing: 'north', seed: 63 });
  houseRow(K, { from: 24, to: 40, front: 4, facing: 'north', seed: 64 });
  // the bathhouse
  const [bx0, bz0, bx1, bz1] = M.bath, TOP = G0 + 3;
  fill(bx0, Y, bz0, bx1, Y, bz1, B.SPRUCE_PLANKS);
  fill(bx0, G0, bz0, bx1, TOP, bz1, B.SPRUCE_PLANKS); fill(bx0 + 1, G0, bz0 + 1, bx1 - 1, TOP, bz1 - 1, B.AIR);
  for (const [x, z] of [[bx0, bz0], [bx1, bz0], [bx0, bz1], [bx1, bz1]]) fill(x, G0, z, x, TOP + 1, z, B.SPRUCE_LOG);
  fill(bx0, TOP + 1, bz0, bx1, TOP + 1, bz1, B.SPRUCE_PLANKS); fill(bx0 + 1, TOP + 2, bz0 + 1, bx1 - 1, TOP + 2, bz1 - 1, B.SPRUCE_SLAB);
  const [px0, pz0, px1, pz1] = M.pool;
  fill(px0, Y - 1, pz0, px1, Y - 1, pz1, B.SMOOTH_STONE); fill(px0, Y, pz0, px1, Y, pz1, B.WATER);
  const [dx, , dz] = M.bathDoor;
  state(dx, G0, dz, 'minecraft:oak_door[facing=north,half=lower,hinge=left,open=false]');
  state(dx, G0 + 1, dz, 'minecraft:oak_door[facing=north,half=upper,hinge=left,open=false]');
  const [wx, wy, wz] = M.window; put(wx, wy, wz, B.AIR);
  state(wx, wy, wz, 'minecraft:oak_trapdoor[facing=south,half=top,open=true]');
  put(bx0 + 1, G0, bz0 + 1, B.LANTERN);
  // trees outside the wall (the yard behind the bathhouse is grass to the town wall)
  for (const [x, z, h] of [[-56, -40, 5], [-52, 38, 6], [52, -42, 5], [56, 40, 5], [-58, 6, 4], [58, -10, 6]]) tree(x, z, G0, { h });
}

// ------------------------------------------------------------------ Caspian's garden in Qi (CONTINUITY.md 2.1)
/** A walled garden of Qi: its wall of the game's sandstone with a course of cut sandstone on top (x -24..24, z -22..18,
 *  3 m), its gate south (x -1..1, 3 m high under a chiselled sandstone lintel), a path to the PAVILION in the north half
 *  (spruce floor x -4..4, z -16..-8, spruce-log posts, a two-tier spruce roof 4 m up): the TABLE (spruce fences at its
 *  ends, the game's closed spruce trapdoors on top between them: x -2..2, z -11, its top 1 m up) and the BENCH (the game's
 *  spruce stairs, x -1..1, z -10, the seat 0.5 m up, the sitter facing the table, north). Rose bushes, peonies, lilacs and
 *  poppies along the walls; four cherry trees; outside the gate the dirt road east-west (z 24..26) and the game's hay
 *  bales beside it (x 4..6, z 27..28). */
export const QI_GARDEN = { wall: [-24, -22, 24, 18], gate: [-1, 1, 18], pavilion: [-4, -16, 4, -8], table: [-2, -11, 2], bench: [-1, -10, 1], road: [24, 26], hay: [4, 27, 6, 28] };
function qiGarden(stage) {
  const K = kitFor(stage, 'qiGarden'), { put, fill, land, state, tree } = K, Y = G0 - 1, Q = QI_GARDEN;
  land(() => 0, (x, z) => (z >= Q.road[0] && z <= Q.road[1] ? (z === Q.road[0] + 1 ? B.DIRT_PATH : B.COARSE_DIRT) : B.GRASS));
  const [x0, z0, x1, z1] = Q.wall;
  for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
    if (x !== x0 && x !== x1 && z !== z0 && z !== z1) continue;
    fill(x, G0, z, x, G0 + 1, z, B.SANDSTONE); put(x, G0 + 2, z, B.CUT_SANDSTONE);
  }
  // the gate south: an opening 3 wide and 3 high under a lintel of chiselled sandstone
  fill(Q.gate[0], G0, Q.gate[2], Q.gate[1], G0 + 2, Q.gate[2], B.AIR); fill(Q.gate[0] - 1, G0 + 3, Q.gate[2], Q.gate[1] + 1, G0 + 3, Q.gate[2], B.CHISELED_SANDSTONE);
  for (const x of [Q.gate[0] - 1, Q.gate[1] + 1]) put(x, G0 + 2, Q.gate[2], B.CHISELED_SANDSTONE);
  // the path from the gate to the pavilion, and out to the road
  for (let z = Q.pavilion[3] + 1; z <= Q.road[0] - 1; z++) for (let x = -1; x <= 1; x++) put(x, Y, z, z > Q.gate[2] ? B.COARSE_DIRT : B.GRAVEL);
  // flower beds along the walls inside (roses most)
  const bloom = (x, z, k) => { const r = rand(x, z, k); return r < .38 ? B.ROSE_BUSH : r < .55 ? B.PEONY : r < .7 ? B.LILAC : r < .85 ? B.POPPY : null; };
  for (let x = x0 + 1; x <= x1 - 1; x++) for (const z of [z0 + 1, z0 + 2, z1 - 1, z1 - 2]) { if (Math.abs(x) <= 2 && z > 0) continue; const f = bloom(x, z, 7); if (f) put(x, G0, z, f); }
  for (let z = z0 + 3; z <= z1 - 3; z++) for (const x of [x0 + 1, x0 + 2, x1 - 1, x1 - 2]) { const f = bloom(x, z, 8); if (f) put(x, G0, z, f); }
  for (const [x, z] of [[-14, 4], [14, 4], [-15, -14], [15, -14]]) tree(x, z, G0, { log: B.CHERRY_LOG ?? B.OAK_LOG, leaves: B.CHERRY_LEAVES ?? B.OAK_LEAVES, h: 5 });
  // the pavilion
  const [px0, pz0, px1, pz1] = Q.pavilion;
  fill(px0, Y, pz0, px1, Y, pz1, B.SPRUCE_PLANKS);
  for (const [x, z] of [[px0, pz0], [px1, pz0], [px0, pz1], [px1, pz1]]) fill(x, G0, z, x, G0 + 3, z, B.SPRUCE_LOG);
  fill(px0 - 1, G0 + 4, pz0 - 1, px1 + 1, G0 + 4, pz1 + 1, B.SPRUCE_PLANKS);
  fill(px0 + 1, G0 + 5, pz0 + 1, px1 - 1, G0 + 5, pz1 - 1, B.SPRUCE_SLAB);
  // the table: spruce fences at its ends, the game's closed spruce trapdoors (top half) between them
  const [tx0, tz, tx1] = Q.table;
  put(tx0, G0, tz, B.SPRUCE_FENCE); put(tx1, G0, tz, B.SPRUCE_FENCE);
  for (let x = tx0 + 1; x <= tx1 - 1; x++) state(x, G0, tz, 'minecraft:spruce_trapdoor[facing=south,half=top,open=false]');
  // the bench: the game's spruce stairs, the seat facing the table (north), the back to the south
  const [bx0, bz, bx1] = Q.bench;
  for (let x = bx0; x <= bx1; x++) state(x, G0, bz, 'minecraft:spruce_stairs[facing=south,half=bottom]');
  // the hay bales by the road outside
  const [hx0, hz0, hx1, hz1] = Q.hay;
  fill(hx0, G0, hz0, hx1, G0, hz1, B.HAY_BLOCK); put(hx0 + 1, G0 + 1, hz1, B.HAY_BLOCK);
  for (const [x, z, h] of [[-34, -26, 5], [-33, 10, 6], [33, -20, 5], [34, 12, 5], [-20, 29, 4], [24, 30, 5]]) tree(x, z, G0, { h });
}

// ------------------------------------------------------------------ the Yellow River (CONTINUITY.md 2.1)
/** The river north to south, 50 m wide (x -25..24): deep water 3 m (its bed of sand and clay) but for the FORD across it
 *  (z -5..5), a metre deep on gravel, its edges stepping down (z ±6 2 m, then 3 m); banks of sand (x 25..30 and -31..-26),
 *  then sandstone, coarse dirt and sand rising gently to low loess bluffs (from 48 m off the middle, up to 9 m: bands of
 *  the game's terracotta and sandstone, coarse dirt and dead bushes on top); the road east-west down to the ford (z -2..2),
 *  cut down through the bluffs. */
export const YELLOW_RIVER = { water: [-25, 24], ford: [-5, 5], deep: 3, fordDepth: 1, road: [-2, 2], banks: 30, bluffs: 48 };
const riverH = (x, z) => {
  const ax = x < 0 ? -x - 1 : x;   // (symmetric about the river's middle line x -0.5)
  if (x >= -25 && x <= 24) { const az = Math.abs(z); return az <= 5 ? -1 : az === 6 ? -2 : -3; }
  if (ax <= 30) return 0;
  const bluff = Math.max(0, Math.min(9, Math.round((ax - 47) * .55 + 1.6 * Math.sin(z / 9 + (x > 0 ? 1.3 : 0)))));
  if (Math.abs(z) <= 2) return Math.min(bluff, Math.max(0, Math.round((ax - 48) * .25)));   // the road cut down the bluff
  return ax < 48 ? Math.max(0, Math.round((ax - 38) * .12)) : bluff;
};
const LOESS = [B.YELLOW_TERRACOTTA, B.SANDSTONE, B.WHITE_TERRACOTTA, B.YELLOW_TERRACOTTA, B.ORANGE_TERRACOTTA, B.SMOOTH_SANDSTONE, B.YELLOW_TERRACOTTA, B.TERRACOTTA];
function yellowRiver(stage) {
  const K = kitFor(stage, 'yellowRiver'), { put, land } = K, R = YELLOW_RIVER;
  land(riverH, (x, z, h) => {
    const ax = x < 0 ? -x - 1 : x;
    if (x >= R.water[0] && x <= R.water[1]) return Math.abs(z) <= 5 ? B.GRAVEL : rand(x, z, 4) < .3 ? B.CLAY : B.SAND;
    if (Math.abs(z) <= 2 && ax > 30) return Math.abs(z) === 2 ? B.COARSE_DIRT : B.DIRT_PATH;
    if (ax <= 30) return B.SAND;
    if (h >= 3) return rand(x, z, 5) < .7 ? B.COARSE_DIRT : B.SAND;
    const r = rand(x, z, 6); return r < .4 ? B.SAND : r < .7 ? B.SMOOTH_SANDSTONE : B.COARSE_DIRT;
  }, { sub: (x, y, z, h) => (h >= 2 ? LOESS[(y + 9) % LOESS.length] : B.SAND), rock: (x, y, z, h) => (h >= 2 ? LOESS[(y + 9) % LOESS.length] : B.SANDSTONE) });
  for (let x = R.water[0]; x <= R.water[1]; x++) for (let z = -64; z <= 63; z++) { const h = riverH(x, z); for (let y = G0 + h; y <= G0 - 1; y++) put(x, y, z, B.WATER); }
  for (let x = -80; x <= 79; x++) for (let z = -64; z <= 63; z++) { const h = riverH(x, z), ax = x < 0 ? -x - 1 : x; if (h >= 3 && Math.abs(z) > 3 && ax > 48 && rand(x, z, 9) < .05) put(x, G0 + h, z, B.DEAD_BUSH); }
}

// ------------------------------------------------------------------ the Redwater (CONTINUITY.md 2.1)
/** The Redwater west to east, 28 m wide (z -14..13), a block of the game's water over a bed of mud and sand: a man on
 *  the bed (he stands at y G0 - 2) is in a metre of water, to the waist; a shelf a block up at each edge (z -15, z 14: wet
 *  mud at the water's face, the reeds on the south one) and the banks a block above it. North: Sorrel's bank, flat grass
 *  (x -96..95, z -80..-16; Sorrel's line x -30..30, z -46..-16) and the knoll behind the line (its top 4 m up, r 3 round
 *  (-48, -56)) where Duke Sorin stands. South: Chu's bank, flat, the game's sugar cane at the water, oaks further back. */
export const REDWATER = { water: [-14, 13], shelves: [-15, 14], bed: G0 - 2, surface: G0 - 1, knoll: [-48, -56], knollTop: 4, line: [-30, -46, 30, -16] };
const knollH = (x, z) => { const r = Math.hypot(x - REDWATER.knoll[0], z - REDWATER.knoll[1]); return r <= 3 ? 4 : Math.max(0, Math.round(4 - (r - 3) / 2.5)); };
const redH = (x, z) => (z >= -14 && z <= 13 ? -2 : z === -15 || z === 14 ? -1 : z < -15 ? knollH(x, z) : 0);
function redwater(stage) {
  const K = kitFor(stage, 'redwater'), { put, fill, land, tree } = K, R = REDWATER;
  land(redH, (x, z, h) => {
    if (h === -2) return rand(x, z, 3) < .35 ? B.SAND : B.MUD;
    if (h === -1) return B.MUD;
    if (z < -15 && Math.hypot(x - R.knoll[0], z - R.knoll[1]) <= 3) return B.COARSE_DIRT;
    return z > 14 && z < 20 && rand(x, z, 4) < .3 ? B.COARSE_DIRT : B.GRASS;
  }, { sub: (x, y, z, h) => (h < 0 ? B.MUD : B.DIRT) });
  for (let x = -96; x <= 95; x++) for (let z = R.water[0]; z <= R.water[1]; z++) put(x, G0 - 2, z, B.WATER);
  // the reeds: on the south shelf and the bank's edge, a few on the north shelf
  for (let x = -96; x <= 95; x++) {
    if (rand(x, 14, 7) < .55) fill(x, G0 - 1, 14, x, G0 - 1 + Math.floor(rand(x, 14, 8) * 3), 14, B.SUGAR_CANE);
    if (rand(x, 15, 7) < .25) fill(x, G0, 15, x, G0 + Math.floor(rand(x, 15, 8) * 2), 15, B.SUGAR_CANE);
    if (rand(x, -15, 7) < .12) put(x, G0 - 1, -15, B.SUGAR_CANE);
  }
  for (let k = 0; k < 18; k++) { const x = -90 + Math.floor(rand(k, 21) * 180), z = 38 + Math.floor(rand(k, 22) * 38); tree(x, z, G0, { h: 4 + Math.floor(rand(k, 23) * 3) }); }
  for (let k = 0; k < 6; k++) { const x = -90 + Math.floor(rand(k, 31) * 180), z = -78 + Math.floor(rand(k, 32) * 12); if (Math.abs(x - R.knoll[0]) > 16) tree(x, z, G0, { h: 5 }); }
}

// ------------------------------------------------------------------ Copper Keep's palace (CONTINUITY.md 2.1)
/** Interiors of Copper Keep (built apart from episode 1's keep, as episode 3's palace rooms from Goldport): the THRONE HALL
 *  (stone bricks, 27 x 25 m inside: x -13..13, z -5..19; 8 m to its ceiling; a band of the game's cut copper round it 5 m
 *  up, pillars with copper collars and oxidized copper capitals, as the keep's battlements are; polished andesite floor,
 *  a red carpet up the middle); the dais at the north end (two steps) and on it the THRONE (the game's dark oak stairs,
 *  a back of cut copper, stone-brick slab arms); the HEARTH (the game's lit campfire on a stone-brick hearth in the floor,
 *  x -10, z 4: III.1); the hall's door south (x -2..2) onto a paved yard. East of the hall, through an oak door in its
 *  east wall (x 14, z 9), the OLD DUKE'S CHAMBER (II.1: x 15..25, z -1..11 inside, 4 m high, dark oak floor, no torch):
 *  his chair (the game's dark oak stairs, x 23, z 4, the sitter facing west) and one fire, the game's campfire on a
 *  hearth (x 19, z 8), the brazier the story names. North of the hall, through the oak door in its north wall (x 10), the
 *  NIGHT GARDEN (grass, two oaks, flowers: x -15..15, z -25..-7) inside a stone-brick wall 3 m high (its sides x -16 and
 *  16, its north side two blocks thick along z -27..-26 with a walk on top and crenels on its lane edge, where Livia's
 *  guards stand to loose); the GARDEN GATE in it (the game's two oak doors, x -1..0, z -27, closed: Hugh opens them) onto
 *  the LANE (z -32..-28, east-west) where Jorah holds the horses. */
export const COPPER_HALL = { hall: [-14, -6, 14, 20], throne: [0, G0 + 2, -4], dais: [-5, -5, 5, -2], hearth: [-10, G0, 4], gardenDoor: [10, G0, -6],
  chamber: [15, -1, 25, 11], chamberDoor: [14, G0, 9], dukeChair: [23, G0, 4], brazier: [19, G0, 8],
  garden: [-15, -25, 15, -7], wall: [-27, -26], wallTop: G0 + 2, walk: G0 + 3, gate: [-1, 0, -27], lane: [-32, -28], hallDoor: [-2, 20, 2] };
function copperHall(stage) {
  const K = kitFor(stage, 'copperHall'), { put, fill, land, state, tree } = K, Y = G0 - 1, H = COPPER_HALL, TOP = G0 + 7;
  land(() => 0, (x, z) => (z >= H.lane[0] && z <= H.lane[1] ? (rand(x, z, 3) < .3 ? B.COARSE_DIRT : B.DIRT_PATH) : z > H.hall[3] ? B.STONE_BRICKS : B.GRASS));
  const [hx0, hz0, hx1, hz1] = H.hall;
  // the hall's shell: walls, floor, ceiling, the copper band, oxidized copper merlons on its roof's edge
  fill(hx0, Y, hz0, hx1, TOP + 1, hz1, B.STONE_BRICKS); fill(hx0 + 1, G0, hz0 + 1, hx1 - 1, TOP, hz1 - 1, B.AIR);
  fill(hx0 + 1, Y, hz0 + 1, hx1 - 1, Y, hz1 - 1, B.POLISHED_ANDESITE);
  for (let x = hx0; x <= hx1; x++) for (const z of [hz0, hz1]) put(x, G0 + 5, z, B.CUT_COPPER);
  for (let z = hz0; z <= hz1; z++) for (const x of [hx0, hx1]) put(x, G0 + 5, z, B.CUT_COPPER);
  for (let x = hx0; x <= hx1; x++) for (const z of [hz0, hz1]) if ((x - hx0) % 2 === 0) put(x, TOP + 2, z, B.OXIDIZED_COPPER);
  for (let z = hz0; z <= hz1; z++) for (const x of [hx0, hx1]) if ((z - hz0) % 2 === 0) put(x, TOP + 2, z, B.OXIDIZED_COPPER);
  // the pillars: two rows down the hall, stone bricks, a cut-copper collar and an oxidized copper capital
  for (const x of [-8, 8]) for (const z of [1, 7, 13]) { fill(x, G0, z, x, TOP, z, B.STONE_BRICKS); put(x, G0 + 5, z, B.CUT_COPPER); put(x, TOP, z, B.OXIDIZED_CUT_COPPER ?? B.OXIDIZED_COPPER); }
  // the carpet up the middle, from the door to the dais
  for (let z = H.dais[3] + 1; z <= hz1 - 1; z++) for (let x = -1; x <= 1; x++) put(x, G0, z, B.RED_CARPET);
  // the door south (an opening 5 wide and 4 high)
  fill(H.hallDoor[0], G0, H.hallDoor[1], H.hallDoor[2], G0 + 3, H.hallDoor[1], B.AIR);
  // the dais (two steps) and the throne
  const [dx0, dz0, dx1, dz1] = H.dais;
  fill(dx0, G0, dz0, dx1, G0, dz1, B.STONE_BRICKS); fill(dx0 + 2, G0 + 1, dz0, dx1 - 2, G0 + 1, dz1 - 1, B.POLISHED_ANDESITE);
  for (let x = dx0; x <= dx1; x++) state(x, G0, dz1, 'minecraft:stone_brick_stairs[facing=north,half=bottom]');
  for (let x = dx0 + 2; x <= dx1 - 2; x++) state(x, G0 + 1, dz1 - 1, 'minecraft:stone_brick_stairs[facing=north,half=bottom]');
  const [tx, ty, tz] = H.throne;
  state(tx, ty, tz, 'minecraft:dark_oak_stairs[facing=north,half=bottom]');
  fill(tx, ty, tz - 1, tx, ty + 2, tz - 1, B.CUT_COPPER); put(tx, ty + 3, tz - 1, B.OXIDIZED_CUT_COPPER ?? B.OXIDIZED_COPPER);
  for (const x of [tx - 1, tx + 1]) state(x, ty, tz, 'minecraft:stone_brick_slab[type=bottom]');
  // the hearth: a 3 x 3 of stone bricks in the floor, the game's campfire on its middle
  const [ex, , ez] = H.hearth;
  fill(ex - 1, Y, ez - 1, ex + 1, Y, ez + 1, B.STONE_BRICKS); state(ex, G0, ez, 'minecraft:campfire[lit=true,facing=south]');
  // torches on the walls
  for (const z of [3, 11]) { state(hx0 + 1, G0 + 3, z, 'minecraft:wall_torch[facing=east]'); state(hx1 - 1, G0 + 3, z, 'minecraft:wall_torch[facing=west]'); }
  // the old duke's chamber, east of the hall: stone bricks, a dark oak floor, lit by its one fire
  const [cx0, cz0, cx1, cz1] = H.chamber, CT = G0 + 4;
  fill(cx0, Y, cz0 - 1, cx1 + 1, CT + 1, cz1 + 1, B.STONE_BRICKS); fill(cx0, G0, cz0, cx1, CT, cz1, B.AIR);
  fill(cx0, Y, cz0, cx1, Y, cz1, B.DARK_OAK_PLANKS);
  for (let z = cz0 - 1; z <= cz1 + 1; z++) put(cx1 + 1, G0 + 3, z, B.CUT_COPPER);
  const [ddx, , ddz] = H.chamberDoor;
  state(ddx, G0, ddz, 'minecraft:oak_door[facing=east,half=lower,hinge=left,open=false]');
  state(ddx, G0 + 1, ddz, 'minecraft:oak_door[facing=east,half=upper,hinge=left,open=false]');
  const [chx, , chz] = H.dukeChair; state(chx, G0, chz, 'minecraft:dark_oak_stairs[facing=east,half=bottom]');
  for (let z = chz - 1; z <= chz + 1; z++) for (let x = chx - 2; x <= chx; x++) put(x, G0, z, K.get(x, G0, z) === B.AIR ? B.RED_CARPET : K.get(x, G0, z));
  const [bx, , bz] = H.brazier; fill(bx - 1, Y, bz - 1, bx + 1, Y, bz + 1, B.STONE_BRICKS); state(bx, G0, bz, 'minecraft:campfire[lit=true,facing=west]');
  // the door north to the garden
  const [gx, , gz] = H.gardenDoor;
  fill(gx, G0, gz, gx, G0 + 1, gz, B.AIR);
  state(gx, G0, gz, 'minecraft:oak_door[facing=north,half=lower,hinge=left,open=false]');
  state(gx, G0 + 1, gz, 'minecraft:oak_door[facing=north,half=upper,hinge=left,open=false]');
  // the garden's wall: its sides (x -16, 16) to the hall, 3 m; its north side two blocks thick, a walk on top, crenels on its lane edge
  const [wz0, wz1] = H.wall;
  for (let z = wz0; z <= hz0; z++) for (const x of [-16, 16]) fill(x, G0, z, x, H.wallTop, z, B.STONE_BRICKS);
  fill(-16, G0, wz0, 16, H.wallTop, wz1, B.STONE_BRICKS);
  for (let x = -16; x <= 16; x++) if (x % 2 === 0) put(x, H.walk, wz0, B.STONE_BRICKS);
  // the garden gate: an opening two wide through the wall, the game's two oak doors on its lane face, closed
  const [ga, gb, gzz] = H.gate;
  fill(ga, G0, wz0, gb, G0 + 1, wz1, B.AIR);
  state(ga, G0, gzz, 'minecraft:oak_door[facing=south,half=lower,hinge=right,open=false]'); state(ga, G0 + 1, gzz, 'minecraft:oak_door[facing=south,half=upper,hinge=right,open=false]');
  state(gb, G0, gzz, 'minecraft:oak_door[facing=south,half=lower,hinge=left,open=false]'); state(gb, G0 + 1, gzz, 'minecraft:oak_door[facing=south,half=upper,hinge=left,open=false]');
  for (const [x, z] of [[-9, -17], [-6, -21]]) tree(x, z, G0, { h: 5 });
  for (let k = 0; k < 24; k++) { const x = -14 + Math.floor(rand(k, 41) * 29), z = -24 + Math.floor(rand(k, 42) * 17); if (K.get(x, G0, z) === B.AIR && Math.abs(x) > 2 && Math.abs(x - 10) > 1) put(x, G0, z, flowers[k % flowers.length]); }
}

// ------------------------------------------------------------------ Sorrel's walls (CONTINUITY.md 2.1)
/** A stretch of the wall of Sorrel's capital, east-west along z -10..-8 (stone bricks, 8 m: G0..G0 + 7; a walkway on top,
 *  crenels along its south edge), two towers flanking the GATE (x -2..2, 5 m high, its two leaves of oak planks closed
 *  on the field face). Inside (north) the YARD, paved (x -14..10, z -31..-11: stone bricks, polished andesite in its
 *  middle; 25 x 21 m; the towers stand a block into it), where Duke Sorin receives Caspian (II.2): against the wall's inner
 *  face his SEAT, the game's dark oak stairs as a chair (x -11, y G0 + 1, z -11, the sitter facing north into the yard) on a
 *  dais a block high (x -13..-9, z -13..-11, a stone-brick stair up on its north side), the low block for his leg in
 *  front of it (a stone-brick slab, x -11, y G0 + 1, z -12); the side LANE east from the yard
 *  (z -27..-21, 7 m wide, to the box's edge) by which a groom leads three horses abreast; the game's plains houses round
 *  them. South of the wall the open field (flat: x -48..47, z -7..39; Chu's siege camp, IV.1: its archers and the mounted
 *  marshal on x -30..30, z -6..33). */
export const SORREL_WALLS = { wall: [-10, -8], wallTop: G0 + 8, gate: [-2, 2, G0 + 4], towers: [[-6, -3], [3, 6]],
  yard: [-14, -31, 10, -11], seat: [-11, G0 + 1, -11], dais: [-13, -13, -9, -11], legRest: [-11, G0 + 1, -12], lane: [11, -27, 47, -21], field: [-48, -7, 47, 39], camp: [-30, -6, 30, 33] };
function sorrelWalls(stage) {
  const K = kitFor(stage, 'sorrelWalls'), { put, fill, land, state, tree } = K, S = SORREL_WALLS, [wz0, wz1] = S.wall, WT = S.wallTop, Y = G0 - 1;
  const inR = (r, x, z) => x >= r[0] && x <= r[2] && z >= r[1] && z <= r[3];
  land(() => 0, (x, z) => {
    if (inR(S.yard, x, z)) return Math.abs(x) <= 5 && z <= -14 && z >= -28 ? B.POLISHED_ANDESITE : B.STONE_BRICKS;
    if (inR(S.lane, x, z)) return z === S.lane[1] || z === S.lane[3] ? B.COBBLESTONE : rand(x, z, 2) < .25 ? B.COARSE_DIRT : B.DIRT_PATH;
    if (z > wz1 && Math.abs(x) <= 2) return B.DIRT_PATH;
    return rand(x, z, 3) < .05 ? B.COARSE_DIRT : B.GRASS;
  });
  fill(-48, G0, wz0, 47, WT - 1, wz1, B.STONE_BRICKS);
  for (let x = -48; x <= 47; x++) { if (x % 2 === 0) put(x, WT, wz1, B.STONE_BRICKS); put(x, WT, wz0, B.STONE_BRICK_WALL); if (x % 6 === 0) put(x, G0 + 3, wz1, B.CRACKED_STONE_BRICKS); }
  // the towers either side of the gate, 3 m over the walk
  for (const [x0, x1] of S.towers) { fill(x0, G0, wz0 - 1, x1, WT + 2, wz1 + 1, B.STONE_BRICKS); for (let x = x0; x <= x1; x++) for (const z of [wz0 - 1, wz1 + 1]) if ((x + z) % 2 === 0) put(x, WT + 3, z, B.STONE_BRICKS); }
  // the gate: an opening through the wall, its leaves of oak planks at the field face, a chiselled lintel over it
  const [gx0, gx1, gTop] = S.gate;
  fill(gx0, G0, wz0 - 1, gx1, gTop, wz1, B.AIR); fill(gx0, Y, wz0 - 1, gx1, Y, wz1, B.STONE_BRICKS); fill(gx0, G0, wz1, gx1, gTop, wz1, B.OAK_PLANKS);
  for (let y = G0; y <= gTop; y++) put(0, y, wz1, B.STRIPPED_OAK_LOG ?? B.OAK_LOG);
  fill(gx0, gTop + 1, wz1, gx1, gTop + 1, wz1, B.CHISELED_STONE_BRICKS);
  // the seat in the yard: a dais a block high against the wall's inner face, the chair (stairs, its back to the wall), the leg's block
  const [ax0, az0, ax1, az1] = S.dais;
  fill(ax0, G0, az0, ax1, G0, az1, B.STONE_BRICKS);
  for (let x = ax0; x <= ax1; x++) state(x, G0, az0, 'minecraft:stone_brick_stairs[facing=south,half=bottom]');
  const [sx, sy, sz] = S.seat; state(sx, sy, sz, 'minecraft:dark_oak_stairs[facing=south,half=bottom]');
  const [lx, ly, lz] = S.legRest; state(lx, ly, lz, 'minecraft:stone_brick_slab[type=bottom]');
  // the city round the yard and the lane: the game's plains houses (west of the yard on the wall street; north of the lane)
  houseRow(K, { from: -46, to: -17, front: -14, facing: 'south', seed: 71 });
  houseRow(K, { from: 14, to: 46, front: -29, facing: 'south', seed: 72, depth: 10 });
  houseRow(K, { from: 14, to: 46, front: -19, facing: 'north', seed: 73, depth: 8 });
  for (const [x, z, h] of [[-42, 30, 5], [40, 26, 5], [-44, 36, 4]]) tree(x, z, G0, { h });
}

// ------------------------------------------------------------------ Wallsford (CONTINUITY.md 2.1)
/** The plain of Wallsford, laid out as the alliance-rush test's field (allianceRushPlan.js: x east, z south; the hosts'
 *  fronts 100 m apart at the order): Jin in the west on the flat plain (its front at x -49 at the order), Chu in the east
 *  on a TERRACE two blocks higher (x 48 on), its west edge the BANK, a drop of two blocks running north to south across
 *  the whole box (Chu's front at x 51 at the order, 3 m in from the bank; Chu leaps down the bank as the rush begins),
 *  cut into a step a block high where the road crosses it. West of the plain the COMMAND RIDGE (x -144..-117, 9 m up, its
 *  trodden top x -144..-136, z -14..14) where Caspian, Hugh and Xavier stand; the gentle RISE north-west (up to 4 m, Jin's
 *  Upper Army forms on it); the FOLD of low hills south-west (a ring 5-6 m high round a hollow, open to the north-west
 *  toward the ridge) that hides Jin's Lower Army with the hoglins and the Central Army in reserve. Dry ground: grass,
 *  coarse dirt, dusty dirt-path patches; the road east-west (z -64..-60). */
export const WALLSFORD = { bank: 48, terrace: 2, jinFront: -49, chuFront: 51, ridge: [-144, -117], ridgeTop: [-144, -136, -14, 14], ridgeH: 9,
  rise: [-110, -112, -20, -60], fold: [-96, 104], foldR: [13, 28], road: [-64, -60], step: [44, 47] };
const W4 = WALLSFORD;
const noise2 = (x, z, s, k) => { const xi = Math.floor(x / s), zi = Math.floor(z / s), fx = x / s - xi, fz = z / s - zi, r = (a, b) => rand(a, b, k), u = fx * fx * (3 - 2 * fx), w = fz * fz * (3 - 2 * fz);
  return (r(xi, zi) * (1 - u) + r(xi + 1, zi) * u) * (1 - w) + (r(xi, zi + 1) * (1 - u) + r(xi + 1, zi + 1) * u) * w; };
function foldH(x, z) {
  const [cx, cz] = W4.fold, [r0, r1] = W4.foldR, dx = x - cx, dz = z - cz, r = Math.hypot(dx, dz);
  if (r <= r0) return 0;
  if (dz < -4 && dx < 10 && r < r1 + 6) return 0;   // the opening north-west, toward the ridge
  const k = r <= (r0 + r1) / 2 ? sm(r0, (r0 + r1) / 2, r) : 1 - sm((r0 + r1) / 2, r1 + 8, r);
  return Math.round(k * (5 + noise2(x, z, 9, 5)));
}
/** The height above the ground (blocks) of Wallsford's land at (x, z) in its own coordinates. */
export function wallsfordH(x, z) {
  if (x >= W4.bank) { const stepping = x <= W4.bank + 1 && z >= W4.road[0] && z <= W4.road[1]; return stepping ? 1 : W4.terrace + Math.round(sm(150, 176, x) * 4 * noise2(x, z, 11, 7)); }
  if (x >= W4.step[0] && z >= W4.road[0] && z <= W4.road[1]) return x >= W4.step[1] ? 1 : 0;
  const ridge = W4.ridgeH * sm(-116, -136, x) * sm(70, 46, Math.abs(z));
  const rise = 4 * sm(-60, -100, z) * sm(-14, -50, x);
  return Math.max(Math.round(ridge), Math.round(rise), x < 20 ? foldH(x, z) : 0);
}
function wallsford(stage) {
  const K = kitFor(stage, 'wallsford'), { put, land, tree } = K;
  const [tx0, tx1, tz0, tz1] = W4.ridgeTop;
  land(wallsfordH, (x, z) => {
    if (x >= tx0 && x <= tx1 && z >= tz0 && z <= tz1) return B.COARSE_DIRT;
    if (z >= W4.road[0] && z <= W4.road[1]) return z === W4.road[0] || z === W4.road[1] ? B.COARSE_DIRT : B.DIRT_PATH;
    const n = noise2(x, z, 13, 3), r = rand(x, z, 4);
    return n > .66 ? (r < .5 ? B.DIRT_PATH : B.COARSE_DIRT) : n < .3 && r < .1 ? B.COARSE_DIRT : r < .16 ? B.COARSE_DIRT : B.GRASS;
  });
  // dry grass tufts and a few dead bushes off the field the hosts cross (and a few tufts on it), none on the ridge's top or the road
  for (let x = -144; x <= 175; x++) for (let z = -112; z <= 127; z++) {
    const h = wallsfordH(x, z), field = x >= -116 && x <= 140 && z >= -56 && z <= 74, top = x >= tx0 && x <= tx1 && z >= tz0 && z <= tz1, road = z >= W4.road[0] - 1 && z <= W4.road[1] + 1;
    if (top || road || K.get(x, G0 - 1 + h, z) !== B.GRASS) continue;
    const r = rand(x, z, 9);
    if (!field && r < .14) put(x, G0 + h, z, B.SHORT_GRASS); else if (!field && r < .155) put(x, G0 + h, z, B.DEAD_BUSH); else if (field && r < .025) put(x, G0 + h, z, B.SHORT_GRASS);
  }
  // acacias on the edges: north beyond the rise, east behind Chu's terrace, south past the fold
  for (let k = 0; k < 26; k++) {
    const side = k % 3, x = side === 1 ? 146 + Math.floor(rand(k, 51) * 26) : -100 + Math.floor(rand(k, 52) * 260), z = side === 0 ? -110 + Math.floor(rand(k, 53) * 30) : side === 1 ? -100 + Math.floor(rand(k, 54) * 220) : 100 + Math.floor(rand(k, 55) * 26);
    if (x > -40 && x < 140 && z > -70 && z < 90) continue;
    if (x < -112 || Math.abs(z - (W4.road[0] + W4.road[1]) / 2) < 5) continue;
    const [cx, cz] = W4.fold; if (Math.hypot(x - cx, z - cz) < 16) continue;
    tree(x, z, G0 + wallsfordH(x, z), { log: B.ACACIA_LOG ?? B.OAK_LOG, leaves: B.ACACIA_LEAVES ?? B.OAK_LEAVES, h: 4 + Math.floor(rand(k, 56) * 2), r: 2 });
  }
}

// ------------------------------------------------------------------ Earthmound (CONTINUITY.md 2.1)
/** The palace Jin built for the Emperor at Earthmound: a raised terrace of two levels (the lower x -40..40, z -40..30,
 *  3 m; the upper x -28..28, z -36..10, 6 m), stone bricks with a course of the game's cut copper along their edges,
 *  smooth stone on top; the HALL on the upper level (x -20..20, z -32..-8: stone-brick walls 6 m high, dark oak columns
 *  along its open south front, a two-tier roof of dark oak), the PLAZA before it (x -27..27, z -7..9 on the upper level:
 *  smooth stone) where the lords stand for the covenant; wide steps south up both levels (x -6..6: z 31..33 to the lower,
 *  z 11..13 to the upper); and the BALCONY east (x 29..33, z -14..-2, at the plaza's height) with its railing of the
 *  game's stone-brick wall along its outer edges (and on along the upper level's east edge), overlooking the plains. No
 *  quartz (GUIDELINE.md section 4). */
export const EARTHMOUND = { lower: [-40, -40, 40, 30], upper: [-28, -36, 28, 10], lowerH: 3, upperH: 6, hall: [-20, -32, 20, -8], plaza: [-27, -7, 27, 9],
  steps: [-6, 6], balcony: [29, -14, 33, -2], railX: 33 };
function earthmound(stage) {
  const K = kitFor(stage, 'earthmound'), { put, fill, land, state, tree } = K, E = EARTHMOUND;
  const inR = (r, x, z) => x >= r[0] && x <= r[2] && z >= r[1] && z <= r[3];
  const steps = (x, z) => {   // the stairs south: up the lower level over z 31..33, the upper over z 11..13 (the height of the block's top over the ground)
    if (x < E.steps[0] || x > E.steps[1]) return null;
    if (z >= 31 && z <= 33) return 33 - z; if (z >= 11 && z <= 13) return E.lowerH + 13 - z; return null;
  };
  const height = (x, z) => { const s = steps(x, z); if (s !== null) return s; return inR(E.upper, x, z) || inR(E.balcony, x, z) ? E.upperH : inR(E.lower, x, z) ? E.lowerH : 0; };
  land(height, (x, z, h) => (h === E.upperH ? B.SMOOTH_STONE : h === E.lowerH ? B.POLISHED_ANDESITE : h > 0 ? B.STONE_BRICKS : rand(x, z, 3) < .05 ? B.COARSE_DIRT : B.GRASS),
    { sub: (x, y, z, h) => (h > 0 ? B.STONE_BRICKS : B.DIRT), rock: (x, y, z, h) => (h > 0 ? B.STONE_BRICKS : B.STONE) });
  // the stairs' treads (the game's stone-brick stairs, rising to the north)
  for (let x = E.steps[0]; x <= E.steps[1]; x++) for (const z of [31, 32, 33, 11, 12, 13]) { const h = steps(x, z); state(x, G0 + h, z, 'minecraft:stone_brick_stairs[facing=north,half=bottom]'); }
  // the copper courses along the levels' edges (in their top course, under the walking surface)
  for (const [r, h] of [[E.lower, E.lowerH], [E.upper, E.upperH]]) for (let x = r[0]; x <= r[2]; x++) for (let z = r[1]; z <= r[3]; z++) {
    if (x !== r[0] && x !== r[2] && z !== r[1] && z !== r[3]) continue;
    if (steps(x, z) !== null || height(x, z) !== h) continue;
    if (r === E.upper && x === r[2] && z >= E.balcony[1] && z <= E.balcony[3]) continue;
    put(x, G0 - 2 + h, z, B.CUT_COPPER);
  }
  for (let x = E.balcony[0]; x <= E.balcony[2]; x++) for (let z = E.balcony[1]; z <= E.balcony[3]; z++) if (x === E.balcony[2] || z === E.balcony[1] || z === E.balcony[3]) put(x, G0 - 2 + E.upperH, z, B.CUT_COPPER);
  // the hall: walls 6 m, its south front open between dark oak columns, a two-tier roof
  const [hx0, hz0, hx1, hz1] = E.hall, F = G0 + E.upperH, R = F + 6;
  for (let x = hx0; x <= hx1; x++) for (let z = hz0; z <= hz1; z++) if (x === hx0 || x === hx1 || z === hz0) fill(x, F, z, x, R - 1, z, B.STONE_BRICKS);
  for (const x of [hx0, -15, -9, -3, 3, 9, 15, hx1]) fill(x, F, hz1, x, R - 2, hz1, B.DARK_OAK_LOG ?? B.OAK_LOG);
  for (let x = hx0; x <= hx1; x++) put(x, R - 1, hz1, B.DARK_OAK_PLANKS);
  for (let x = hx0; x <= hx1; x++) put(x, R - 2, hz0, B.CUT_COPPER);
  fill(hx0 - 1, R, hz0 - 1, hx1 + 1, R, hz1 + 1, B.DARK_OAK_PLANKS);
  for (let x = hx0 - 1; x <= hx1 + 1; x++) { state(x, R, hz1 + 2, 'minecraft:dark_oak_stairs[facing=north,half=bottom]'); state(x, R, hz0 - 2, 'minecraft:dark_oak_stairs[facing=south,half=bottom]'); }
  fill(hx0 + 4, R + 1, hz0 + 3, hx1 - 4, R + 1, hz1 - 3, B.DARK_OAK_PLANKS); fill(hx0 + 6, R + 2, hz0 + 6, hx1 - 6, R + 2, hz1 - 6, B.DARK_OAK_SLAB);
  // the balcony's railing: the game's stone-brick wall on its three outer edges, and on along the upper level's east edge
  const [bx0, bz0, bx1, bz1] = E.balcony;
  for (let z = bz0; z <= bz1; z++) put(bx1, F, z, B.STONE_BRICK_WALL);
  for (let x = bx0; x <= bx1; x++) for (const z of [bz0, bz1]) put(x, F, z, B.STONE_BRICK_WALL);
  for (let z = E.upper[1]; z <= E.upper[3]; z++) if (z < bz0 || z > bz1) put(E.upper[2], F, z, B.STONE_BRICK_WALL);
  for (const [x, z] of [[-50, -50], [50, -52], [-52, 46], [48, 48], [-56, 0], [56, 20]]) tree(x, z, G0, { h: 5 });
}

const BUILD = { fivedeer, cairnhold, qiGarden, yellowRiver, redwater, copperHall, sorrelWalls, wallsford, earthmound };

/** Build the episode's places into a stage's world: its own (or those named), then episode 1's (Jin, Chu, Qin by
 *  episode 1's sets) and episode 2's (Goldport by episode 2's sets; Qi's quay and East-Hollow by episode 1's under them),
 *  then the light again over the new places. */
export function buildPlaces(stage, places = [...REUSED, ...OWN_PLACES]) {
  for (const name of OWN_PLACES) if (places.includes(name)) BUILD[name](stage);
  const one = EPISODE1_PLACES.filter(n => places.includes(n));
  if (one.length) buildSets(stage, { layout: 'apart', places: one });
  const two = EPISODE2_PLACES.filter(n => places.includes(n));
  if (two.length) buildPlaces2(stage, two);
  stage.world.light?.relightAll?.();
  return stage;
}
/** The episode's world as the film builds it (the seed of episode 1, its places far apart). -> { stage, meshed }. */
export async function buildWorld({ places, mesh = true } = {}) {
  const stage = await createStage({ seed: 1066, chunks: 0 });
  buildPlaces(stage, places);
  const meshed = mesh ? meshWorld(stage, { lights: true, water: true }) : null;
  return { stage, meshed };
}
export const buildFivedeer = fivedeer, buildCairnhold = cairnhold, buildQiGarden = qiGarden, buildYellowRiver = yellowRiver, buildRedwater = redwater,
  buildCopperHall = copperHall, buildSorrelWalls = sorrelWalls, buildWallsford = wallsford, buildEarthmound = earthmound;
