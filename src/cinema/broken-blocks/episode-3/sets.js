// The sets of episode 3 of The Age of Broken Blocks, "The First Hegemon" (CONTINUITY.md section 2): the world the
// episode is filmed in. The places it goes back to are episode 2's, built by episode 2's sets unchanged (Goldport and its
// palace; Qi's quay, one land with it; Yan's keep with its watchtower, episode 1's sets under them). The episode's own
// places are built here, each in its own coordinates and moved into the world by its offset (PLACES3), every outdoor
// place more than 1.5 km from every other (the palace's rooms are interiors of Goldport, set apart on Goldport's sand).
// Ground level: the top block at y 3, a figure stands at y 4 (G0). Only blocks: the props of a shot (the gate leaves, the
// bed, the great drum, the tray, the boats, banners on poles) are the clips'.
import { BLOCKS as B } from '../../../blocks.js';
import { buildVillagePart } from '../../../worldgen/generators/village.js';
import { StructureTemplate, parseBlockState } from '../../../worldgen/template.js';
import { gameBlockFromState } from '../../../io/gameBlockStates.js';
import { createStage, meshWorld, rand } from '../../claudeStage.js';
import { dressReedford, spitTopBlock } from './reedfordDress.js';
import { blocked as reedBlocked, lensNear as reedLensNear, tallBlocked as reedTall } from './reedfordClear.js';
import { PLACES2, LAND_PLAN2, buildPlaces as buildPlaces2, G0 } from '../episode-2/sets.js';

import { dressPlaces } from './biomes.js';
export { G0 };

/**
 * Every place of the episode: its offset (a multiple of 16), its box of blocks in its own coordinates (inclusive), its
 * centre, and where it comes from. Laid out as the story's map (CONTINUITY.md 2.0): Yan north-west of Goldport, the border
 * stone south of Yan, Westmarch and Stonehill south-west, Suncrown Bluff south, Reedford far south-west. Each centre is
 * 1.6-1.8 km from the nearest other place (the chambers, interiors of the palace, 1.63 km from Goldport), and no place's
 * blocks are within 1.47 km of another's.
 */
export const PLACES3 = {
  qi: { ...PLACES2.qi },
  goldport: { ...PLACES2.goldport, from: 'episode 2 (its sets.js goldport): the city, the Gilded Throne Hall, the war room, the front gate' },
  yan: { ...PLACES2.yan, from: 'episode 1 (Yan\'s keep) with episode 2\'s watchtower' },
  chambers: { offset: [4528, -1600], box: [-24, -16, 23, 15], centre: [0, 0], from: 'this episode: the palace\'s bedchamber and Galen\'s sickroom, interiors of Goldport' },
  yanBorder: { offset: [2000, -240], box: [-80, -48, 79, 47], centre: [0, 0], from: 'this episode: the valley of the border stone, fifteen miles south of Yan' },
  westmarch: { offset: [2400, 1600], box: [-64, -48, 63, 47], centre: [0, 0], from: 'this episode: the village inside its palisade' },
  stonehill: { offset: [2400, 3200], box: [-64, -48, 63, 47], centre: [0, 0], from: 'this episode: the green hill where Westmarch is rebuilt' },
  reedford: { offset: [1600, 4800], box: [-96, -96, 139, 96], centre: [0, 0], from: 'this episode: the Heron River running north to south, the meadow and the ridge west of it, Chu\'s levee and the mangroves east' },
  suncrown: { offset: [4000, 3200], box: [-64, -64, 63, 63], centre: [0, 0], from: 'this episode: the bluff, its three terraces, the altar' },
};
export const REUSED = ['qi', 'goldport', 'yan'];
export const OWN_PLACES = ['chambers', 'yanBorder', 'westmarch', 'stonehill', 'reedford', 'suncrown'];
/** A mark in a place's own coordinates, in the world: placeAt3('reedford', 0, 6) -> [x, z]; placeAt3('reedford', [x, y, z]) -> [x, y, z]. */
export function placeAt3(name, x, z) {
  const p = PLACES3[name]; if (!p) throw new Error(`placeAt3: no place ${name}`);
  const [ox, oz] = p.offset;
  if (Array.isArray(x)) return x.length === 3 ? [x[0] + ox, x[1], x[2] + oz] : [x[0] + ox, x[1] + oz];
  return [x + ox, z + oz];
}
/** A box [x0, z0, x1, z1] in a place's own coordinates, in the world. */
export const placeBox3 = (name, [x0, z0, x1, z1]) => [...placeAt3(name, x0, z0), ...placeAt3(name, x1, z1)];

/** The game's land round each place, for a clip's gameLook (cineGameLand.js), as episode 2's LAND_PLAN2: the place's box
 *  is kept as built, and beyond it the game's biome runs to the horizon (each place its own horizon). */
export const LAND_PLAN3 = {
  qi: LAND_PLAN2.qi, goldport: LAND_PLAN2.goldport, yan: LAND_PLAN2.yan,
  chambers: { biome: 'beach', relief: 8, why: 'interiors on Goldport\'s sand: only the sky shows through the high shutter' },
  yanBorder: { biome: 'snowy_plains', relief: 24, why: '"a quiet snowy valley" fifteen miles south of the keep (I.5): low white hills, spruce' },
  westmarch: { biome: 'plains', relief: 6, why: '"a warm, sunlit voxel village ... golden wheat" (II.1): the game\'s plains' },
  stonehill: { biome: 'meadow', relief: 14, why: '"the green hill at Stonehill" (II.3): the game\'s meadow, grass and flowers' },
  reedford: { biome: 'mangrove_swamp', relief: 6, why: '"the wide Heron River ... reed-beds", Chu\'s side a swamp (III): the game\'s mangrove swamp south, its river' },
  suncrown: { biome: 'savanna', relief: 18, why: '"warm sandstone ... high above the winding river" (IV.1): the game\'s savanna, golden grass' },
};
export function landPlan3(names) {
  const places = [];
  for (const name of names) {
    const L = LAND_PLAN3[name], P = PLACES3[name]; if (!L || !P) continue;
    const box = placeBox3(name, P.box), e = { name, biome: L.biome, box, keep: [box], top: L.top ?? G0 - 1, relief: L.relief, why: L.why };
    if (L.sea) { e.coastX = L.coastX + P.offset[0]; e.coastBiome = L.sea; }
    places.push(e);
  }
  return { places, keepSea: false };
}

// ------------------------------------------------------------------ the kit (episode 2's, for this episode's places)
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
/** The tools to build a place in its own coordinates. */
function kitFor(stage, name) {
  const P = PLACES3[name], [ox, oz] = P.offset, [bx0, bz0, bx1, bz1] = P.box;
  for (let cx = (bx0 + ox) >> 4; cx <= (bx1 + ox) >> 4; cx++) for (let cz = (bz0 + oz) >> 4; cz <= (bz1 + oz) >> 4; cz++) stage.world.getOrCreateChunk(cx, cz);
  const put = (x, y, z, id) => stage.put(x + ox, y, z + oz, id);
  const get = (x, y, z) => stage.world.getVoxel(x + ox, y, z + oz);
  const fill = (x0, y0, z0, x1, y1, z1, id) => stage.fill(Math.min(x0, x1) + ox, Math.min(y0, y1), Math.min(z0, z1) + oz, Math.max(x0, x1) + ox, Math.max(y0, y1), Math.max(z0, z1) + oz, id);
  /** The land over the box: for every column its height above the ground (the top block at y 3 + h) and its surface. */
  function land(height, surface, { sub = () => B.DIRT, rock = () => B.STONE } = {}) {
    for (let x = bx0; x <= bx1; x++) for (let z = bz0; z <= bz1; z++) {
      const h = height(x, z), top = G0 - 1 + h;
      for (let y = 0; y < top - 2; y++) put(x, y, z, rock(x, y, z));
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
  function gameHouse(type, nm, x, z, facing, { y0 = G0 - 1, restyle = null } = {}) {
    const t = gameTemplate(type, nm, facing);
    for (const b of t.blocks) {
      const st = (restyle && restyle(b.state, b.y)) || b.state;
      const { id, orientation } = gameBlockFromState(st);
      const wx = x + b.x + ox, wy = y0 + b.y, wz = z + b.z + oz;
      if (orientation) orient(stage, wx, wy, wz, id, { name: st.name, ...orientation }); else stage.put(wx, wy, wz, id);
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

// ------------------------------------------------------------------ Goldport's palace rooms (CONTINUITY.md 2.2)
/** The royal bedchamber (P, VI.2-VI.3) and Galen's sickroom (V.2): interiors. The bedchamber 13 x 15 m inside, sandstone,
 *  a spruce ceiling at 6 m, its oak door in the east wall onto a torchlit corridor (where the bricks are stacked), a
 *  high narrow window west (the bar of moonlight) and the hatch high in the corridor wall (the maid). Galen's sickroom
 *  13 x 13 m inside, spruce and logs, a window south with the game's open trapdoor as its shutter. The beds are the
 *  clips' (episode 1's game bed). */
function chambers(stage) {
  const { put, fill, land, state } = kitFor(stage, 'chambers');
  land(() => 0, () => B.SAND, { sub: () => B.SANDSTONE });
  const Y = G0 - 1, TOP = G0 + 6;
  // the bedchamber: walls x -20..-6, z -10..6
  fill(-20, Y, -10, -6, TOP, 6, B.SANDSTONE); fill(-19, G0, -9, -7, TOP - 1, 5, B.AIR);
  fill(-19, Y, -9, -7, Y, 5, B.SPRUCE_PLANKS); fill(-20, TOP, -10, -6, TOP, 6, B.SPRUCE_PLANKS);
  fill(-20, Y, -10, -6, Y, -10, B.CUT_SANDSTONE); fill(-20, G0, -10, -6, G0, 6, B.CUT_SANDSTONE); fill(-19, G0, -9, -7, G0, 5, B.AIR);
  fill(-20, G0 + 4, -3, -20, G0 + 4, -3, B.AIR);                                      // the high window west: one block, the moon's bar
  put(-20, G0 + 4, -3, B.IRON_BARS);
  state(-6, G0, -2, 'minecraft:oak_door[facing=east,half=lower,hinge=left,open=false]');  // the game's oak door onto the corridor
  state(-6, G0 + 1, -2, 'minecraft:oak_door[facing=east,half=upper,hinge=left,open=false]');
  // the game's red bed, its head to the west wall between the window and the hatch (P, VI.3: the moonlight's bar falls past its foot)
  state(-18, G0, 1, 'minecraft:red_bed[facing=west,part=foot]'); state(-19, G0, 1, 'minecraft:red_bed[facing=west,part=head]');
  fill(-6, G0 + 1, 3, -6, G0 + 1, 3, B.AIR);                                          // the hatch in the corridor wall at a standing maid's face (high over the man on the floor)
  state(-6, G0 + 1, 3, 'minecraft:oak_trapdoor[facing=east,half=top,open=true]');
  // the corridor east of it: x -5..-2, its far wall x -1, wall torches, the stack of stone bricks by the door
  fill(-5, Y, -10, -1, TOP, 6, B.SANDSTONE); fill(-5, G0, -9, -2, TOP - 1, 5, B.AIR); fill(-5, Y, -9, -2, Y, 5, B.SMOOTH_SANDSTONE);
  fill(-6, G0, -2, -6, G0 + 1, -2, B.AIR);
  state(-6, G0, -2, 'minecraft:oak_door[facing=east,half=lower,hinge=left,open=false]');
  state(-6, G0 + 1, -2, 'minecraft:oak_door[facing=east,half=upper,hinge=left,open=false]');
  for (const z of [-7, 1]) state(-2, G0 + 2, z, 'minecraft:wall_torch[facing=west]');
  fill(-3, G0, 3, -2, G0 + 1, 4, B.STONE_BRICKS);
  // Galen's sickroom: walls x 4..18, z -8..6, spruce planks between logs, oak floor, a window south
  fill(4, Y, -8, 18, TOP - 1, 6, B.SPRUCE_PLANKS); fill(5, G0, -7, 17, TOP - 2, 5, B.AIR);
  for (const [x, z] of [[4, -8], [18, -8], [4, 6], [18, 6]]) fill(x, G0, z, x, TOP - 1, z, B.SPRUCE_LOG);
  fill(5, Y, -7, 17, Y, 5, B.OAK_PLANKS); fill(4, TOP - 1, -8, 18, TOP - 1, 6, B.SPRUCE_PLANKS);
  fill(10, G0 + 1, 6, 12, G0 + 2, 6, B.GLASS_PANE);
  for (const x of [10, 11, 12]) state(x, G0 + 3, 6, 'minecraft:oak_trapdoor[facing=south,half=top,open=true]');
  fill(11, G0, -8, 11, G0 + 1, -8, B.AIR);
  state(11, G0, -8, 'minecraft:oak_door[facing=north,half=lower,hinge=left,open=false]');
  state(11, G0 + 1, -8, 'minecraft:oak_door[facing=north,half=upper,hinge=left,open=false]');
  put(16, G0, -6, B.LANTERN);
}

// ------------------------------------------------------------------ the border stone (CONTINUITY.md 2.4)
/** A snowy valley running east-west, the road along its floor, low white hills each side with spruce; the border stone
 *  (three of the game's stone blocks, the top one chiselled) beside the road at x 0. */
function yanBorder(stage) {
  const { put, fill, land, tree } = kitFor(stage, 'yanBorder');
  const hill = (x, z) => Math.max(0, Math.round((Math.abs(z) - 12) * .24 + 1.6 * Math.sin(x / 19 + (z > 0 ? 1 : 0))));
  land(hill, () => B.SNOW, { sub: () => B.DIRT });
  for (let x = -80; x <= 79; x++) for (let z = -2; z <= 2; z++) put(x, G0 - 1, z, Math.abs(z) === 2 ? B.SNOW : rand(x, z, 3) < .35 ? B.GRAVEL : B.COARSE_DIRT);
  fill(0, G0, 4, 0, G0, 4, B.STONE_BRICKS); put(0, G0 + 1, 4, B.MOSSY_STONE_BRICKS); put(0, G0 + 2, 4, B.CHISELED_STONE_BRICKS);
  for (let k = 0; k < 30; k++) {
    const x = -76 + Math.floor(rand(k, 11) * 152), s = rand(k, 12) < .5 ? -1 : 1, z = s * (22 + Math.floor(rand(k, 13) * 24));
    tree(x, z, G0 + hill(x, z), { log: B.SPRUCE_LOG, leaves: B.SPRUCE_LEAVES, h: 5 + Math.floor(rand(k, 14) * 3) });
  }
}

// ------------------------------------------------------------------ Westmarch (CONTINUITY.md 2.5)
const PLAINS = ['plains_small_house_1', 'plains_small_house_2', 'plains_small_house_3', 'plains_small_house_4', 'plains_small_house_5',
  'plains_small_house_7', 'plains_medium_house_1', 'plains_medium_house_2', 'plains_big_house_1', 'plains_butcher_shop_1', 'plains_tannery_1'];
/** Houses along one side of a street, the game's plains village houses (episode 2's row, simplified): from `from` to `to`
 *  along x, their fronts on z = `front`, facing the street. */
function houseRow(K, { from, to, front, facing, depth = 12, seed = 0, y0 = G0 - 1 }) {
  let x = from, k = 0, tries = 0;
  while (x <= to && tries++ < 60) {
    const nm = PLAINS[Math.floor(rand(k, seed, 40) * PLAINS.length)], [sx, , sz] = K.size('plains', nm, facing);
    if (x + sx - 1 > to || sz > depth) { k++; if (x + 4 > to) break; continue; }
    K.gameHouse('plains', nm, x, facing === 'south' ? front - sz + 1 : front, facing, { y0 });
    x += sx + 1 + (rand(k, seed, 41) < .5 ? 0 : 1); k++;
  }
}
/** The village inside its oak palisade (x -40..40, z -32..32): the west gate the Horde bursts, the east gate Qi rides in
 *  by, the main street east-west, the square in the middle with the game's water cauldron; the game's plains houses;
 *  wheat east and south outside the palisade. */
function westmarch(stage) {
  const K = kitFor(stage, 'westmarch'), { put, fill, land, tree } = K;
  land(() => 0, () => B.GRASS);
  const Y = G0 - 1;
  for (let x = -64; x <= 63; x++) for (let z = -2; z <= 2; z++) put(x, Y, z, Math.abs(z) === 2 ? B.COARSE_DIRT : B.DIRT_PATH);
  fill(-10, Y, -10, 10, Y, 10, B.COBBLESTONE);
  put(4, G0, 5, B.WATER_CAULDRON);
  // the palisade: oak logs 3 m high, a gate 5 m wide west and east
  for (let x = -40; x <= 40; x++) for (const z of [-32, 32]) fill(x, G0, z, x, G0 + 2, z, B.OAK_LOG);
  for (let z = -32; z <= 32; z++) for (const x of [-40, 40]) if (Math.abs(z) > 2) fill(x, G0, z, x, G0 + 2, z, B.OAK_LOG);
  for (const x of [-40, 40]) for (const z of [-3, 3]) fill(x, G0, z, x, G0 + 3, z, B.STRIPPED_OAK_LOG ?? B.OAK_LOG);
  // houses: north and south of the main street, round the square
  houseRow(K, { from: -38, to: -13, front: -4, facing: 'south', seed: 51 });
  houseRow(K, { from: 13, to: 38, front: -4, facing: 'south', seed: 52 });
  houseRow(K, { from: -38, to: -13, front: 4, facing: 'north', seed: 53 });
  houseRow(K, { from: 13, to: 38, front: 4, facing: 'north', seed: 54 });
  houseRow(K, { from: -10, to: 10, front: -12, facing: 'south', seed: 55, depth: 18 });
  houseRow(K, { from: -10, to: 10, front: 12, facing: 'north', seed: 56, depth: 18 });
  // wheat outside, east and south
  for (const [x0, z0, x1, z1] of [[44, -30, 62, -6], [44, 6, 62, 30], [-30, 36, 30, 46]]) for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
    if ((x - x0) % 6 === 5) { put(x, Y, z, B.WATER); continue; }
    put(x, Y, z, B.FARMLAND); put(x, G0, z, B.WHEAT);
  }
  for (let k = 0; k < 10; k++) { const x = -62 + Math.floor(rand(k, 21) * 18), z = -44 + Math.floor(rand(k, 22) * 88); tree(x, z, G0, { h: 4 + Math.floor(rand(k, 23) * 2) }); }
}

// ------------------------------------------------------------------ Stonehill (CONTINUITY.md 2.6)
/** The green hill (its top 7 m up, 20 m across) the road climbs from the east; on the top four house plots marked by a
 *  course of cobblestone, where the montage raises the game's plains houses block by block (the clips), and one already
 *  standing (the first, finished by the montage's end). */
const hillH = (x, z) => Math.max(0, Math.min(7, Math.round(7 - (Math.hypot(x, z * 1.2) - 12) / 4.5)));
function stonehill(stage) {
  const K = kitFor(stage, 'stonehill'), { put, fill, land, tree } = K;
  land(hillH, (x, z, h) => (rand(x, z, 9) < .04 && h > 0 ? B.COARSE_DIRT : B.GRASS));
  for (let x = 0; x <= 63; x++) for (let z = -1; z <= 1; z++) { const h = hillH(x, z); put(x, G0 - 1 + h, z, B.DIRT_PATH); }
  const TOPY = G0 - 1 + 7;
  for (const [x0, z0] of [[-14, -12], [-4, -12], [-14, 3], [-4, 3]]) { for (let x = x0; x <= x0 + 7; x++) for (const z of [z0, z0 + 7]) put(x, TOPY + 1, z, B.COBBLESTONE); for (let z = z0; z <= z0 + 7; z++) for (const x of [x0, x0 + 7]) put(x, TOPY + 1, z, B.COBBLESTONE); }
  K.gameHouse('plains', 'plains_small_house_1', 6, -6, 'east', { y0: TOPY });
  for (let k = 0; k < 14; k++) { const a = rand(k, 31) * Math.PI * 2, r = 34 + rand(k, 32) * 20, x = Math.round(Math.cos(a) * r), z = Math.round(Math.sin(a) * r * .8); if (Math.abs(z) < 4 && x > 0) continue; if (x < -64 || x > 63 || z < -48 || z > 47) continue; tree(x, z, G0 + hillH(x, z), { log: B.BIRCH_LOG ?? B.OAK_LOG, leaves: B.BIRCH_LEAVES ?? B.OAK_LEAVES, h: 5 }); }
}

// ------------------------------------------------------------------ Reedford (CONTINUITY.md 2.7)
/** The Heron River west to east across the box, 40 m wide (z 10..49), 3 m deep, its shallows a metre deep along the north
 *  bank (z 4..9), the game's sugar cane (the reeds) on the mud at its edge (z 2..3); the north bank of mud rising to the coalition's ridge (10 m up at
 *  z -60..-50, the command ridge); the south bank Chu's: mud and mangrove (the game's mangrove logs, roots and leaves). */
/** Reedford as the Reedford tests need it (PLAN.md 5, B-03; clips 13-18), laid out as the ALLIANCE-RUSH test's field (allianceRushPlan.js: x east, z south; the coalition in the west facing east, Chu in the east on a terrace two blocks
 *  higher behind its BANK at x = 48, the hosts' fronts 100 m apart at the order, the alliance's front at x -49, Chu's at x 51): from the west, the command ridge (x -96..-85, 10 m up, its trodden top x -92..-86, z -14..14), the slope (x -84..-65,
 *  27 degrees), the meadow (x -64..47, flat grass, 112 m: where the hosts meet), the LEVEE (x 48..60, mud, two blocks above the meadow, its west edge the BANK: Chu forms on it and leaps down; x 61 a step, x 62..63 mud and the reeds at the water),
 *  then the shallows (x 64..69) and the Heron River (x 70..109, 40 m wide, running north to south), the far bank (x 110..139): the mangroves, and FENWALL's cliffs (x 114..139, z -96..-14: sheer stone 11-18 m high, grass on top) for a later
 *  clip's cutaway. Written first on the other axis (the river along x): clip 13's own frame N (X east, Z south) is this one turned: (x, z) = (Z + 60, -X). */
// (2026-12-20, clip 20 round 02, the lead's look: not a wall but a RIDGE, far and low in the haze. Fenwall's hills stand on the far bank behind a shore that slopes up to them: a crest of several heights (2 to 17 blocks, a new height every few blocks), its slopes
//  stepped by whole blocks like the game's own hills, grass on the gentle ground, the game's stone, cobblestone and moss where it steepens, and the ridge dies away into low hills toward both ends of the box instead of ending in a cut edge.
//  Z is the distance east of the river's far shore (50 = the shore); the box ends at Z 79.)
const sstep = (a, b, v) => { const k = Math.max(0, Math.min(1, (v - a) / (b - a))); return k * k * (3 - 2 * k); };
const fenEnv = X => sstep(-44, 22, X) * (1 - .85 * sstep(66, 96, X));
const fenCrest = X => 7 + 3 * Math.sin(X / 8) + 2.4 * Math.sin(X / 3.7 + 2) + 2.2 * Math.sin(X / 19 + 1) + 3.4 * (rand(Math.floor(X / 4), 9, 91) - .5);
const fenH = (X, Z) => { const e = fenEnv(X); if (Z < 50 || e < .03) return 0;
  const ramp = sstep(51, 71 + 3 * Math.sin(X / 6), Z), fall = 1 - .75 * sstep(73, 79, Z), noise = 1.5 * (rand(Math.floor(X / 3), Math.floor(Z / 3), 81) - .5) * ramp;
  return Math.max(0, Math.round(e * Math.max(1, fenCrest(X)) * ramp * fall + noise)); };
const FENN = (X, Z) => Z >= 50 && fenH(X, Z) >= 1;
const fenSteep = (X, Z) => { const h = fenH(X, Z); return Math.max(Math.abs(fenH(X, Z + 1) - h), Math.abs(fenH(X, Z - 1) - h), Math.abs(fenH(X + 1, Z) - h), Math.abs(fenH(X - 1, Z) - h)); };
const fenRock = (x, y, z) => { const r = rand(x + 3 * y, z + y, 83); return r < .6 ? B.STONE : r < .74 ? B.COBBLESTONE : r < .88 ? B.MOSSY_COBBLESTONE : B.TUFF; };
const reedN = (X, Z) => (FENN(X, Z) ? fenH(X, Z) : Z < -125 ? Math.max(0, Math.min(10, Math.round((-125 - Z) * .5 + .8 * Math.sin(X / 21)))) : Z < -12 ? 0 : Z <= 0 ? 2 : Z === 1 ? 1 : Z <= 3 ? 0 : Z <= 9 ? -1 : Z <= 49 ? -3 : 0);
const reedH = (x, z) => reedN(-z, x - 60);
/** B-23: Reedford is always dressed (the gate `?dress=1` is gone after the lead's go, 2026-12-22). The spit's top texture for field.js (null where the mud stays). */
const _spitTop = spitTopBlock(B, rand);
export const reedSpitTop = (x, z) => _spitTop(x, z);
const MUDB = B.PACKED_MUD ?? B.MUD;   // (2026-12-17, round 4: the game's mud block is near black in the natural look, so the levee read as a black wall; the packed mud is its brown)
function reedford(stage) {
  const K = kitFor(stage, 'reedford'), { put, fill, land, tree } = K;
  land(reedH, (x, z, h) => { const X = -z, Z = x - 60; if (FENN(X, Z)) { const st = fenSteep(X, Z), r = rand(x, z, 84); return st >= 2 || (st === 1 && rand(Math.floor(X / 4), Math.floor(Z / 4), 86) < .2 && r < .75) ? (r < .5 ? B.STONE : r < .68 ? B.COBBLESTONE : r < .9 ? B.MOSSY_COBBLESTONE : B.TUFF) : st === 1 && r < .12 ? B.MOSSY_COBBLESTONE : r < .03 ? B.COBBLESTONE : B.GRASS; }
      return h < 0 ? MUDB : Z > 49 ? (rand(x, z, 5) < .3 ? MUDB : B.GRASS) : Z >= -12 ? MUDB : B.GRASS; },
    { sub: (x, y, z, h) => { const X = -z, Z = x - 60; return FENN(X, Z) ? (fenSteep(X, Z) >= 2 ? fenRock(x, y, z) : B.DIRT) : h <= 0 || (Z >= -12 && Z <= 3) ? MUDB : B.DIRT; }, rock: (x, y, z) => (FENN(-z, x - 60) ? fenRock(x, y, z) : B.STONE) });
  for (let z = -96; z <= 96; z++) for (let x = 64; x <= 109; x++) { const h = reedH(x, z); for (let y = G0 + h; y <= G0 - 1; y++) put(x, y, z, B.WATER); }
  for (let z = -96; z <= 96; z++) for (const x of [62, 63]) if (rand(x, z, 7) < .45) { const n = 1 + Math.floor(rand(x, z, 8) * 2); fill(x, G0, z, x, G0 - 1 + n, z, B.SUGAR_CANE); }
  for (let k = 0; k < 40; k++) {
    const X = -94 + Math.floor(rand(k, 61) * 188), Z = 54 + Math.floor(rand(k, 62) * 24); if (FENN(X, Z) || FENN(X + 3, Z) || fenH(X, Z + 4) > 0) continue;   // (Fenwall's hills stand there)
    const x = Z + 60, z = -X;
    tree(x, z, G0, { log: B.MANGROVE_LOG, leaves: B.MANGROVE_LEAVES, h: 5 + Math.floor(rand(k, 63) * 3), r: 3 });
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) put(x + dx, G0, z + dz, B.MANGROVE_ROOTS);
  }
  for (let z = -14; z <= 14; z++) for (let x = -92; x <= -86; x++) put(x, G0 - 1 + reedH(x, z), z, B.COARSE_DIRT);   // the command ridge's trodden top
  // B-23: the camps, terraces, palisades, tracks and rough ground (reedfordDress.js), last, so nothing under it changes. Always on (the lead's go, 2026-12-22).
  dressReedford(K, { B, G0, rand, ground: reedH, blocked: reedBlocked, lensNear: reedLensNear, tallBlocked: reedTall });
}

// ------------------------------------------------------------------ Suncrown Bluff (CONTINUITY.md 2.8)
/** The bluff: three round terraces of the game's sandstone (r 30 at 4 m, r 22 at 7 m, the plaza r 15 at 10 m), quartz along
 *  the plaza's rim (only the trim, for the light: GUIDELINE.md section 4), the wide steps south up all three, eight
 *  pillars round the plaza each crowned with the game's fire on netherrack, the altar in the middle (two steps up, its top
 *  red wool with gold at its corners); the river below, south (z 46..63). */
/** the top of the bluff's central steps at place z (15..33): 6 at the foot, +.5 a metre, 14 at the plaza (B-28; clip 22's walkers read it) */
export const bluffStepTop = z => 6 + .5 * Math.round((33 - Math.min(33, Math.max(15, Math.floor(z)))) * 16 / 18);
const RING = [[30, 4], [22, 7], [15, 10]];
const bluffH = (x, z) => { const r = Math.hypot(x, z); let h = z > 44 ? -3 : Math.max(0, Math.round(2 - (r - 34) / 6)); for (const [R, H] of RING) if (r <= R) h = H; return h; };
function suncrown(stage) {
  const K = kitFor(stage, 'suncrown'), { put, fill, land, state } = K;
  land(bluffH, (x, z, h) => { const r = Math.hypot(x, z); if (h < 0) return B.SAND; if (r <= 30) return Math.abs(r - 15) < 1 ? B.QUARTZ_BLOCK : B.SMOOTH_SANDSTONE; return B.GRASS; },
    { sub: (x, y, z, h) => (Math.hypot(x, z) <= 30 ? B.CUT_SANDSTONE : B.DIRT), rock: (x, y, z) => (Math.hypot(x, z) <= 32 ? B.SANDSTONE : B.STONE) });
  for (let x = -64; x <= 63; x++) for (let z = 46; z <= 63; z++) { for (let y = G0 - 3; y <= G0 - 1; y++) put(x, y, z, B.WATER); }
  // the steps south: x -4..4, from the ground up to the plaza, a stair a block
  // (2026-12-22, B-28 for the lords' climb: clean half-block treads, a metre deep and half a block higher each, 16 rises over the 19 cells from the foot's own height 6 (z 33) to the plaza's 14 (z 15): the walkers' feet are planned on them, clips/stairs.js)
  for (let z = 15; z <= 33; z++) { const T = bluffStepTop(z); for (let x = -4; x <= 4; x++) { fill(x, G0, z, x, G0 + 9, z, B.AIR); const k = Math.floor(T), half = T - k > .25; fill(x, G0 - 1, z, x, half ? k - 1 : T - 1, z, B.CUT_SANDSTONE); if (half) state(x, k, z, 'minecraft:cut_sandstone_slab[type=bottom]'); } }
  // the eight pillars round the plaza (r 13): chiselled base, cut shaft 5 m, netherrack and the game's fire on top
  const PLAZA = G0 + 10;
  for (let k = 0; k < 8; k++) {
    const a = k * Math.PI / 4 + Math.PI / 8, x = Math.round(Math.cos(a) * 13), z = Math.round(Math.sin(a) * 13);
    put(x, PLAZA, z, B.CHISELED_SANDSTONE); fill(x, PLAZA + 1, z, x, PLAZA + 5, z, B.CUT_SANDSTONE); put(x, PLAZA + 6, z, B.NETHERRACK); put(x, PLAZA + 7, z, B.FIRE);
  }
  // the altar: 7 x 7 one step up, 5 x 5 a second, its top red wool, gold at the corners
  fill(-3, PLAZA, -3, 3, PLAZA, 3, B.CUT_SANDSTONE); fill(-2, PLAZA + 1, -2, 2, PLAZA + 1, 2, B.SMOOTH_SANDSTONE);
  fill(-1, PLAZA + 1, -1, 1, PLAZA + 1, 1, B.RED_WOOL);
  for (const [x, z] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) put(x, PLAZA + 1, z, B.GOLD_BLOCK);
  // the altar's stairs, its south side (B-28, 2026-12-21; redone 2026-12-22 after the leg-box test: the first flight's half-block treads were too steep for a man's knee): three treads, each a metre deep and half a block higher,
  // x -1..1: z 5 (a slab, top +.5 over the plaza), z 4 (a block, +1: the lower tier's own height), z 3 (a slab on the lower tier, +1.5), then the upper tier at +2. The Envoy's steps (clip23.js) are planned on these treads (clips/stairs.js).
  for (let x = -1; x <= 1; x++) { state(x, PLAZA, 5, 'minecraft:cut_sandstone_slab[type=bottom]'); put(x, PLAZA, 4, B.CUT_SANDSTONE); state(x, PLAZA + 1, 3, 'minecraft:smooth_sandstone_slab[type=bottom]'); }
}

const BUILD = { chambers, yanBorder, westmarch, stonehill, reedford, suncrown };

/** Build the episode's places into a stage's world: its own (or those named), then episode 2's (Goldport by episode 2's
 *  sets; Qi and Yan by episode 1's under them, which light every chunk), then the light again over the new places. */
export function buildPlaces(stage, places = [...REUSED, ...OWN_PLACES]) {
  for (const name of OWN_PLACES) if (places.includes(name)) BUILD[name](stage);
  const old = REUSED.filter(n => places.includes(n));
  if (old.length) buildPlaces2(stage, old);
  stage.world.light?.relightAll?.();
  return stage;
}
/** The episode's world as the film builds it (the seed of episode 1, its places far apart). -> { stage, meshed }. */
export async function buildWorld({ places, mesh = true, biome = false } = {}) {
  const stage = await createStage({ seed: 1066, chunks: 0 });
  buildPlaces(stage, places);
  if (biome) dressPlaces(stage, PLACES3);   // (the structure page's: biomes.js)
  const meshed = mesh ? meshWorld(stage, { lights: true, water: true }) : null;
  return { stage, meshed };
}
export const buildChambers = chambers, buildYanBorder = yanBorder, buildWestmarch = westmarch, buildStonehill = stonehill, buildReedford = reedford, buildSuncrown = suncrown;
