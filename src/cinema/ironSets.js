// The sets of 309暗室 · 铁门大冒险, all in one authored world (ground level y = 4), far enough apart that no camera sees
// one from another; the interiors are closed boxes. Coordinates of everything the film blocks are in SITES.
//   room309  the dark room with four doors (the fourth is the iron door, a prop: it opens, cracks and mends)
//   hall     Bull Demon King's dining hall (red walls, gold, lanterns, a table of a dozen dishes)
//   gravity  the 100× gravity training room (a metal box with its sign, a console and the beast's crater)
//   iron     the Iron Block World: the town wall and gate (south), the portal plaza, iron houses and trees, the alley,
//            the palace with its throne room (north), iron hills, silver clouds
//   mine     the iron-mine tunnel with its ores, rails and a minecart, the diamond door, and the Diamond Temple
//   village  the flashback: a farm village where golems and villagers live together
//   town     the human world: houses, the ten-storey iron building, an iron kitchen, and the sunset hill
import * as T from 'three';
import { BLOCKS as B } from '../blocks.js';
import { blockTex, rand } from './claudeStage.js';
import { canvasTexture, part, glowBox, shade } from './ironFigure.js';

export const G0 = 4; // ground level
export const SITES = {
  room309: { door: [-57, -65], doors: [[-65, -65], [-61, -65], [-53, -65]], floor: [-68, -66, -52, -54] },
  hall: { table: [-60, -32], floor: [-69, -40, -51, -24] },
  gravity: { floor: [-37, -68, -23, -54], sign: [-30, -54], crater: [-27, -58] },
  iron: { portal: [40, 56], gate: [40, 68], palace: [40, 9], throne: [40, 5], alley: [58.5, 36], ore: [33, 47] },
  mine: { tunnel: [-80, 25], door: [-47, 26], temple: [-35, 26], golem: [-29, 26] },
  village: { centre: [20, -66] },
  town: { street: [72, -60], tower: [84, -70], kitchen: [62, -72], hill: [70, -38] },
};

export function buildSets(stage) {
  const { put, fill, world, scene } = stage;
  const floors = []; // [x0, z0, x1, z1, y]: rooms whose floor the scan must not look past the ceiling for
  const groundAt = (x, z) => {
    for (let i = floors.length - 1; i >= 0; i--) { const [x0, z0, x1, z1, y] = floors[i]; if (x >= x0 && x <= x1 + 1 && z >= z0 && z <= z1 + 1) return y; }
    const fx = Math.floor(x), fz = Math.floor(z);
    // climb from the ground up to the first open block: a tree canopy or a roof overhead is not the ground
    let y = G0 - 1; while (y < 60) { const id = world.getVoxel(fx, y, fz); if (!id || id === B.AIR || PASS.has(id)) break; y++; }
    return Math.max(G0, y);
  };
  const PASS = new Set([B.TORCH, B.WALL_TORCH, B.SHORT_GRASS, B.TALL_GRASS, B.POPPY, B.DANDELION, B.LANTERN, B.OAK_LEAVES, B.VINE]);
  const box = (x0, y0, z0, x1, y1, z1, id) => fill(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1), Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1), id);
  /** A closed room: walls, floor and ceiling of the given blocks around an air interior x0..x1, z0..z1, G0..G0+h-1. */
  function room(x0, z0, x1, z1, h, { wall, floor, ceil = wall, y = G0 }) {
    box(x0 - 1, y - 1, z0 - 1, x1 + 1, y + h, z1 + 1, wall); box(x0 - 1, y - 1, z0 - 1, x1 + 1, y - 1, z1 + 1, floor); box(x0 - 1, y + h, z0 - 1, x1 + 1, y + h, z1 + 1, ceil);
    box(x0, y, z0, x1, y + h - 1, z1, B.AIR); floors.push([x0, z0, x1, z1, y]);
  }

  // ---------------------------------------------------------------- the land: grass everywhere, iron in the iron world
  for (let x = -96; x < 112; x++) for (let z = -96; z < 112; z++) {
    const iron = x > -6 && x < 90 && z > -12 && z < 76;
    for (let y = 0; y < G0 - 1; y++) put(x, y, z, B.STONE);
    put(x, G0 - 1, z, iron ? (rand(x, z, 4) < .1 ? B.SMOOTH_STONE : rand(x, z, 5) < .08 ? B.LIGHT_GRAY_CONCRETE : B.IRON_BLOCK) : B.GRASS);
  }

  // ---------------------------------------------------------------- Room 309, the hall, the gravity room (one building)
  room(-68, -66, -52, -54, 7, { wall: B.DARK_OAK_PLANKS, floor: B.DARK_OAK_PLANKS, ceil: B.DARK_OAK_PLANKS });
  for (let x = -68; x <= -52; x += 4) box(x, G0, -54 + 1, x, G0 + 6, -54 + 1, B.DARK_OAK_LOG); // posts in the south wall
  for (const x of [-67, -53]) for (const z of [-62, -57]) put(x, G0 + 4, z, B.LANTERN);
  for (let x = -66; x <= -54; x++) if (x % 3) put(x, G0, -54, B.BOOKSHELF);
  room(-69, -40, -51, -24, 8, { wall: B.RED_CONCRETE, floor: B.POLISHED_BLACKSTONE, ceil: B.DARK_OAK_PLANKS });
  for (let x = -69; x <= -51; x += 6) for (const z of [-40, -24]) box(x, G0, z, x, G0 + 7, z, B.DARK_OAK_LOG);
  for (let x = -69; x <= -51; x++) for (const z of [-41, -23]) put(x, G0 + 6, z, B.GOLD_BLOCK);
  for (const [x, z] of [[-66, -37], [-54, -37], [-66, -27], [-54, -27], [-60, -26]]) put(x, G0 + 5, z, B.LANTERN);
  room(-37, -68, -23, -54, 8, { wall: B.POLISHED_BLACKSTONE, floor: B.SMOOTH_STONE, ceil: B.POLISHED_BLACKSTONE });
  for (let x = -37; x <= -23; x += 2) for (const z of [-68, -54]) put(x, G0 + 7, z, B.SEA_LANTERN);
  for (const x of [-37, -23]) for (let z = -66; z <= -56; z += 4) put(x, G0 + 7, z, B.SEA_LANTERN);
  for (let x = -36; x <= -24; x++) for (let z = -67; z <= -55; z++) if ((x + z) % 2 === 0) put(x, G0 - 1, z, B.POLISHED_ANDESITE);

  // ---------------------------------------------------------------- the Iron Block World
  // the town wall with its gate (south), the portal plaza, the streets, houses, trees, the alley and the palace
  for (let x = 0; x <= 84; x++) box(x, G0, 68, x, G0 + 7, 69, x >= 37 && x <= 43 ? B.AIR : B.IRON_BLOCK);
  for (let x = 0; x <= 84; x += 2) put(x, G0 + 8, 69, B.IRON_BLOCK);
  box(35, G0, 67, 36, G0 + 10, 70, B.IRON_BLOCK); box(44, G0, 67, 45, G0 + 10, 70, B.IRON_BLOCK); box(35, G0 + 8, 67, 45, G0 + 10, 70, B.IRON_BLOCK); box(37, G0 + 8, 68, 43, G0 + 8, 69, B.AIR);
  for (let z = 18; z < 68; z++) for (let x = 37; x <= 43; x++) put(x, G0 - 1, z, (x === 37 || x === 43) ? B.POLISHED_ANDESITE : B.SMOOTH_STONE);
  const house = (x0, z0, w, d, h, door) => {
    box(x0, G0, z0, x0 + w - 1, G0 + h - 1, z0 + d - 1, B.IRON_BLOCK); box(x0 + 1, G0, z0 + 1, x0 + w - 2, G0 + h - 2, z0 + d - 2, B.AIR);
    for (let y = G0 + h; y < G0 + h + Math.ceil(w / 2); y++) { const k = y - G0 - h; box(x0 + k, y, z0, x0 + w - 1 - k, y, z0 + d - 1, k % 2 ? B.LIGHT_GRAY_CONCRETE : B.POLISHED_ANDESITE); }
    for (let x = x0 + 1; x < x0 + w - 1; x += 2) for (const z of [z0, z0 + d - 1]) put(x, G0 + 2, z, B.GRAY_STAINED_GLASS);
    if (door) box(door[0], G0, door[1], door[0], G0 + 1, door[1], B.AIR);
  };
  for (const [x, z, w, d, h] of [[24, 24, 7, 6, 5], [24, 34, 6, 7, 6], [24, 46, 7, 6, 4], [47, 24, 7, 6, 5], [47, 46, 6, 6, 6], [10, 30, 6, 6, 5], [12, 44, 7, 6, 4], [64, 28, 7, 6, 6], [64, 42, 6, 7, 5], [9, 56, 6, 6, 4], [66, 56, 7, 6, 5]]) house(x, z, w, d, h, [x + 2, z + d - 1]);
  // the alley: two tall iron houses with a three-block gap (57..59) between them
  house(52, 31, 5, 9, 7); house(60, 31, 5, 9, 7);
  const ironTree = (x, z) => { const top = G0 + 5 + Math.floor(rand(x, z, 9) * 3); box(x, G0, z, x, top, z, B.POLISHED_ANDESITE);
    for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) for (let dy = -1; dy <= 2; dy++) if (Math.abs(dx) + Math.abs(dz) + Math.max(0, dy) * 1.3 <= 3 && rand(x + dx, z + dz, dy + 7) > .12) put(x + dx, top + dy, z + dz, rand(x + dx, z + dz, dy) < .3 ? B.LIGHT_GRAY_CONCRETE : B.IRON_BLOCK); };
  for (const [x, z] of [[33, 22], [47, 21], [33, 40], [47, 40], [33, 60], [47, 60], [18, 38], [62, 52], [5, 20], [76, 20], [16, 62], [76, 64], [28, 62], [55, 62]]) ironTree(x, z);
  // the palace: a keep with four corner towers, battlements, a gate on the south face, and the throne room inside
  const K = { x0: 28, x1: 52, z0: 0, z1: 16, h: 16 };
  box(K.x0, G0, K.z0, K.x1, G0 + K.h, K.z1, B.IRON_BLOCK); box(K.x0 + 1, G0, K.z0 + 1, K.x1 - 1, G0 + K.h - 1, K.z1 - 1, B.AIR);
  for (let x = K.x0; x <= K.x1; x += 2) for (const z of [K.z0, K.z1]) put(x, G0 + K.h + 1, z, B.IRON_BLOCK);
  for (let z = K.z0; z <= K.z1; z += 2) for (const x of [K.x0, K.x1]) put(x, G0 + K.h + 1, z, B.IRON_BLOCK);
  for (const [tx, tz] of [[K.x0 - 2, K.z0 - 2], [K.x1 - 3, K.z0 - 2], [K.x0 - 2, K.z1 - 3], [K.x1 - 3, K.z1 - 3]]) {
    box(tx, G0, tz, tx + 5, G0 + 24, tz + 5, B.IRON_BLOCK);
    for (let k = 0; k < 4; k++) box(tx + k, G0 + 25 + k, tz + k, tx + 5 - k, G0 + 25 + k, tz + 5 - k, k % 2 ? B.LIGHT_GRAY_CONCRETE : B.POLISHED_ANDESITE);
    for (let y = G0 + 6; y < G0 + 22; y += 5) for (const [wx, wz] of [[tx + 2, tz], [tx + 2, tz + 5], [tx, tz + 2], [tx + 5, tz + 2]]) put(wx, y, wz, B.BLACK_STAINED_GLASS);
  }
  box(37, G0, K.z1, 43, G0 + 6, K.z1, B.AIR); // the gate
  for (let y = G0 + 7; y <= G0 + 8; y++) box(36, y, K.z1, 44, y, K.z1, B.POLISHED_ANDESITE);
  for (let x = K.x0 + 2; x < K.x1 - 1; x += 3) for (const y of [G0 + 9, G0 + 13]) put(x, y, K.z1, B.BLACK_STAINED_GLASS);
  for (let s = 0; s < 3; s++) box(36 - s, G0 - 1 + 0, K.z1 + 1 + s, 44 + s, G0 - 1, K.z1 + 1 + s, B.POLISHED_ANDESITE);
  // the throne room: a carpet, pillars, banners of lanterns, and the throne on a dais
  floors.push([K.x0 + 1, K.z0 + 1, K.x1 - 1, K.z1 - 1, G0]);
  for (let z = K.z0 + 1; z < K.z1; z++) for (let x = 38; x <= 42; x++) put(x, G0 - 1, z, x === 38 || x === 42 ? B.GOLD_BLOCK : B.BLUE_WOOL);
  for (let z = K.z0 + 3; z < K.z1 - 1; z += 4) for (const x of [33, 47]) { box(x, G0, z, x, G0 + K.h - 1, z, B.POLISHED_ANDESITE); put(x, G0 + 8, z + (z < 8 ? 1 : -1), B.LANTERN); }
  box(37, G0, K.z0 + 1, 43, G0, K.z0 + 3, B.POLISHED_ANDESITE); floors.push([37, K.z0 + 1, 43, K.z0 + 3, G0 + 1]);
  box(38, G0 + 1, K.z0 + 1, 42, G0 + 6, K.z0 + 1, B.IRON_BLOCK); box(39, G0 + 1, K.z0 + 2, 41, G0 + 2, K.z0 + 2, B.IRON_BLOCK); box(38, G0 + 7, K.z0 + 1, 42, G0 + 7, K.z0 + 1, B.GOLD_BLOCK);
  // iron hills to the east and west, and behind the palace
  for (let x = -6; x < 90; x++) for (let z = -12; z < 76; z++) {
    const ridge = Math.max(0, 12 - Math.min(Math.abs(x - -14), Math.abs(x - 98)) * .7) + Math.max(0, 14 - Math.abs(z - -22) * .8) * (x > 10 && x < 70 ? 1 : .4);
    const h = Math.floor(ridge + rand(x, z, 3) * 1.5); if (h > 0 && (x < 4 || x > 80 || z < -6)) for (let y = G0; y < G0 + h; y++) put(x, y, z, rand(x, y, z) < .2 ? B.POLISHED_ANDESITE : B.IRON_BLOCK);
  }
  // the iron ore boulder by the plaza (the laser bursts it)
  for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) for (let dy = 0; dy < 2; dy++) if (Math.abs(dx) + Math.abs(dz) + dy < 3) put(33 + dx, G0 + dy, 47 + dz, B.IRON_ORE);

  // ---------------------------------------------------------------- the mine and the Diamond Temple (under a stone hill)
  box(-92, G0, 12, -18, G0 + 24, 40, B.STONE);
  box(-92, G0 + 25, 12, -18, G0 + 25, 40, B.GRASS);
  // the tunnel: x −86 … −49 along z = 26, 4 wide, 4 tall, deepslate walls studded with ore
  box(-86, G0, 24, -49, G0 + 3, 28, B.AIR); floors.push([-86, 24, -49, 28, G0]);
  for (let x = -87; x <= -48; x++) for (let y = G0 - 1; y <= G0 + 4; y++) for (const z of [23, 29]) put(x, y, z, pickOre(x, y, z));
  for (let x = -87; x <= -48; x++) for (let z = 23; z <= 29; z++) { put(x, G0 + 4, z, pickOre(x, G0 + 4, z)); put(x, G0 - 1, z, B.COBBLED_DEEPSLATE); }
  for (let x = -84; x <= -50; x += 6) { for (const z of [24, 28]) box(x, G0, z, x, G0 + 3, z, B.STRIPPED_OAK_LOG); box(x, G0 + 3, 24, x, G0 + 3, 28, B.STRIPPED_OAK_LOG); put(x, G0 + 2, 25, B.TORCH); }
  // the antechamber before the diamond door: wider and taller, its walls studded with ore
  for (let x = -57; x <= -48; x++) for (let y = G0 - 1; y <= G0 + 8; y++) for (let z = 20; z <= 32; z++) put(x, y, z, pickOre(x, y, z));
  box(-56, G0, 21, -49, G0 + 7, 31, B.AIR); box(-57, G0, 24, -57, G0 + 3, 28, B.AIR); floors.push([-56, 21, -49, 31, G0]);
  for (let x = -56; x <= -49; x++) for (let z = 21; z <= 31; z++) put(x, G0 - 1, z, B.COBBLED_DEEPSLATE);
  for (const [x, z] of [[-55, 21], [-55, 31], [-50, 21], [-50, 31]]) put(x, G0 + 2, z, B.TORCH);
  function pickOre(x, y, z) { const k = rand(x * 7 + y, z, 11); return k < .05 ? B.DEEPSLATE_REDSTONE_ORE : k < .09 ? B.DEEPSLATE_LAPIS_ORE : k < .12 ? B.DEEPSLATE_GOLD_ORE : k < .15 ? B.AMETHYST_BLOCK : k < .17 ? B.DEEPSLATE_IRON_ORE : k < .55 ? B.DEEPSLATE : B.COBBLED_DEEPSLATE; }
  // the temple: x −46 … −20, z 14 … 38, 17 tall
  room(-46, 14, -21, 38, 17, { wall: B.DEEPSLATE_TILES, floor: B.POLISHED_DEEPSLATE, ceil: B.DEEPSLATE_TILES });
  box(-48, G0, 25, -47, G0 + 4, 27, B.AIR); floors.push([-48, 25, -47, 27, G0]); // the doorway (the diamond door is a prop that slides into it)
  for (let z = 15; z <= 37; z++) for (let x = -45; x <= -22; x++) if ((x + z) % 4 === 0) put(x, G0 - 1, z, B.DIAMOND_BLOCK);
  for (const z of [17, 35]) for (let x = -42; x <= -24; x += 6) { box(x, G0, z, x + 1, G0 + 16, z + 1, B.DEEPSLATE_BRICKS); for (let y = G0 + 2; y < G0 + 16; y += 4) put(x, y, z + (z < 26 ? 2 : -1), B.SEA_LANTERN); box(x, G0 + 14, z, x + 1, G0 + 14, z + 1, B.DIAMOND_BLOCK); }
  box(-26, G0, 20, -21, G0, 32, B.CHISELED_DEEPSLATE); floors.push([-26, 20, -21, 32, G0 + 1]); // the dais
  for (let z = 20; z <= 32; z += 3) put(-21, G0 + 8, z, B.AMETHYST_BLOCK);
  for (const [x, z] of [[-44, 16], [-44, 36], [-23, 16], [-23, 36]]) { put(x, G0, z, B.AMETHYST_BLOCK); put(x, G0 + 1, z, B.AMETHYST_CLUSTER); }

  // ---------------------------------------------------------------- the flashback village and the human town
  const cottage = (x0, z0, w, d) => { box(x0, G0, z0, x0 + w - 1, G0 + 3, z0 + d - 1, B.OAK_PLANKS ?? B.SPRUCE_PLANKS); box(x0 + 1, G0, z0 + 1, x0 + w - 2, G0 + 2, z0 + d - 2, B.AIR);
    for (const [x, z] of [[x0, z0], [x0 + w - 1, z0], [x0, z0 + d - 1], [x0 + w - 1, z0 + d - 1]]) box(x, G0, z, x, G0 + 3, z, B.OAK_LOG);
    for (let k = 0; k < Math.ceil(d / 2); k++) box(x0 - 1, G0 + 4 + k, z0 + k - 1, x0 + w, G0 + 4 + k, z0 + d - k, B.DARK_OAK_PLANKS); put(x0 + 2, G0 + 1, z0 + d - 1, B.GLASS); box(x0 + Math.floor(w / 2), G0, z0 + d - 1, x0 + Math.floor(w / 2), G0 + 1, z0 + d - 1, B.AIR); };
  for (const [x, z] of [[8, -80], [18, -82], [30, -80], [6, -64], [34, -64]]) cottage(x, z, 6, 6);
  for (let x = 12; x <= 28; x++) for (let z = -60; z <= -52; z++) put(x, G0 - 1, z, B.DIRT);
  // the town: houses of white concrete and brick, the ten-storey iron building, the iron kitchen, the hill
  for (const [x, z, h, m] of [[60, -84, 6, B.WHITE_CONCRETE], [68, -86, 9, B.BRICKS], [94, -60, 7, B.WHITE_CONCRETE], [94, -48, 5, B.BRICKS], [54, -56, 5, B.LIGHT_GRAY_CONCRETE]]) {
    box(x, G0, z, x + 6, G0 + h, z + 6, m); for (let y = G0 + 1; y < G0 + h; y += 2) for (let k = x + 1; k < x + 6; k += 2) put(k, y, z + 6, B.LIGHT_BLUE_STAINED_GLASS);
  }
  // the ten-storey iron building (x 80-88, z -76..-68) is not built here: the golems build it on screen, floor by
  // floor, in the town montage (ironFilm.js, towerFloors)
  for (let z = -66; z <= -40; z++) for (let x = 66; x <= 78; x++) put(x, G0 - 1, z, x === 66 || x === 78 ? B.POLISHED_ANDESITE : B.GRAY_CONCRETE);
  // the kitchen: a room open to the south, everything in it rebuilt in iron
  box(58, G0 - 1, -78, 66, G0 + 4, -72, B.IRON_BLOCK); box(59, G0, -77, 65, G0 + 3, -72, B.AIR); floors.push([59, -77, 65, -72, G0]);
  box(59, G0, -77, 65, G0, -77, B.IRON_BLOCK); put(61, G0 + 1, -77, B.IRON_BLOCK); put(63, G0, -76, B.IRON_ORE); put(64, G0, -75, B.IRON_ORE);
  // the sunset hill, west of the town
  for (let x = 50; x <= 90; x++) for (let z = -36; z <= -14; z++) { const h = Math.floor(5 - Math.hypot((x - 70) / 9, (z - -26) / 5)); for (let y = G0; y < G0 + h; y++) put(x, y, z, y === G0 + h - 1 ? B.GRASS : B.DIRT); }

  for (let x = 36; x <= 104; x += 3) for (let z = -16; z <= -8; z += 3) { const tx = x + Math.floor(rand(x, z, 1) * 2), tz = z + Math.floor(rand(z, x, 2) * 2), top = G0 + 12 + Math.floor(rand(tx, tz, 3) * 5);
    box(tx, G0, tz, tx, top, tz, B.OAK_LOG);
    for (let dx = -3; dx <= 3; dx++) for (let dz = -3; dz <= 3; dz++) for (let dy = -3; dy <= 2; dy++) if (Math.abs(dx) + Math.abs(dz) + Math.max(0, dy) * 1.4 <= 4.2 && rand(tx + dx, tz + dz, dy + 9) > .1) put(tx + dx, top + dy, tz + dz, B.OAK_LEAVES); }
  box(36, G0, -13, 104, G0 + 11, -11, B.OAK_LEAVES); // a hedge under the trees
  return { groundAt, floors };
}

// ------------------------------------------------------------------ props
const signTex = (text, sub, { w = 1024, h = 256, bg = '#1c1f24', ink = '#ffd23a', border = '#c8ccd2' } = {}) => canvasTexture(w, h, g => {
  const { p } = g; p.fillStyle = bg; p.fillRect(0, 0, w, h); p.strokeStyle = border; p.lineWidth = 12; p.strokeRect(6, 6, w - 12, h - 12);
  p.fillStyle = ink; p.textAlign = 'center'; p.font = `900 ${h * .36}px "Microsoft YaHei", sans-serif`; p.fillText(text, w / 2, h * (sub ? .48 : .62));
  if (sub) { p.font = `700 ${h * .17}px "Segoe UI", Arial`; p.fillStyle = '#e8e4da'; p.fillText(sub, w / 2, h * .82); }
});
export function sign(parent, at, yaw, text, sub, { w = 4, h = 1, glow = .9 } = {}) {
  const map = signTex(text, sub), m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map, emissiveMap: map, emissive: 0xffffff, emissiveIntensity: glow, roughness: .6 }));
  m.position.set(...at); m.rotation.y = yaw; parent.add(m); return m;
}

/** The painting on the iron door: a stern golem among vines, on riveted iron. */
function doorPainting(g, half) {
  const { p, w, h } = g; g.noise('#9ea3a8', .05, 3, 2);
  p.fillStyle = '#7d8287'; for (let y = 0; y < h; y += h / 6) p.fillRect(0, y, w, 2);
  for (let i = 0; i < 14; i++) { p.fillStyle = '#5d6267'; p.fillRect((i % 2 ? .06 : .9) * w, (i / 14) * h + 4, 5, 5); }
  // the golem: drawn across both halves (half: 0 left, 1 right, null whole)
  const ox = half === 1 ? -w : 0, W = half === null ? w : w * 2, s = W / 64;
  const Y = v => v * h / 96;
  const rect = (x, y, ww, hh, c) => { p.fillStyle = c; p.fillRect(ox + x * s, Y(y), ww * s, Y(hh)); };
  rect(24, 8, 16, 18, '#d8d3c6'); rect(22, 14, 20, 3, '#5f594e'); rect(26, 17, 4, 3, '#c0261c'); rect(34, 17, 4, 3, '#c0261c'); rect(30, 18, 4, 9, '#c6c0b2');
  rect(16, 26, 32, 24, '#d8d3c6'); rect(22, 50, 20, 10, '#cbc5b8'); rect(8, 26, 8, 44, '#d0cabd'); rect(48, 26, 8, 44, '#d0cabd');
  rect(22, 60, 8, 26, '#d0cabd'); rect(34, 60, 8, 26, '#d0cabd');
  for (const [x, y, l] of [[20, 26, 22], [44, 28, 16], [10, 40, 20], [36, 52, 14], [25, 8, 10]]) for (let k = 0; k < l; k++) rect(x + Math.sin(k * .7) * 1.2, y + k, 1.6, 1.2, k % 5 ? '#3f7d2a' : '#6aa83e');
}
/**
 * The fourth door, Room 309's iron door (also its twin on the iron world's side, as a free-standing portal).
 * state(t-independent setters): open(k) swings both halves in, light(k) floods the doorway with white light, crack(k) splits
 * and buckles it, gems(k) shows the Diamond Heart and Emerald Crystal in their sockets, glowing.
 */
export function ironDoor(parent, at, yaw, { frame = true } = {}) {
  const g = new T.Group(); g.position.set(...at); g.rotation.y = yaw; parent.add(g);
  const W = 2.4, H = 3.4;
  if (frame) { part(g, [W + .5, .35, .4], [0, H + .17, 0], { all: '#5d6267' }, { metalness: .7, roughness: .4 }); for (const s of [-1, 1]) part(g, [.25, H, .4], [s * (W / 2 + .125), H / 2, 0], { all: '#5d6267' }, { metalness: .7, roughness: .4 }); }
  const halves = [0, 1].map(i => {
    const hinge = new T.Group(); hinge.position.set(i ? W / 2 : -W / 2, 0, 0); g.add(hinge);
    const slab = part(hinge, [W / 2 - .01, H - .02, .14], [i ? -W / 4 : W / 4, H / 2, 0], { front: g2 => doorPainting(g2, 1 - i), back: g2 => doorPainting(g2, i), // from the front the left slab is on the viewer's right: it carries the right half of the golem, so both faces show one whole golem
       sides: '#7d8287', top: '#7d8287', bottom: '#7d8287' }, { metalness: .65, roughness: .38, density: 160 });
    return { hinge, slab };
  });
  const sockets = [-1, 1].map(s => { const m = part(g, [.26, .26, .05], [s * .55, 2.75, -.09], { all: '#33363a' }); return m; });
  const heart = new T.Mesh(new T.OctahedronGeometry(.16), new T.MeshStandardMaterial({ color: 0x9ffcff, emissive: 0x6ff0ff, emissiveIntensity: 0, roughness: .1 }));
  const emerald = new T.Mesh(new T.OctahedronGeometry(.16), new T.MeshStandardMaterial({ color: 0x5aff8a, emissive: 0x2aff6a, emissiveIntensity: 0, roughness: .1 }));
  heart.position.set(-.55, 2.75, -.16); emerald.position.set(.55, 2.75, -.16); emerald.scale.set(.8, 1.2, .8); g.add(heart, emerald);
  const glowLight = new T.PointLight(0xdff6ff, 0, 18, 2); glowLight.position.set(0, 1.7, -1); g.add(glowLight);
  const gemLights = [new T.PointLight(0x6ff0ff, 0, 8, 2), new T.PointLight(0x4aff7a, 0, 8, 2)]; gemLights[0].position.set(-.55, 2.75, -.6); gemLights[1].position.set(.55, 2.75, -.6); g.add(...gemLights);
  const lightPlane = new T.Mesh(new T.PlaneGeometry(W, H), new T.MeshBasicMaterial({ color: new T.Color(3, 3.2, 3.4), transparent: true, opacity: 0 })); lightPlane.position.set(0, H / 2, .05); lightPlane.rotation.y = Math.PI; g.add(lightPlane);
  return {
    group: g,
    set({ open = 0, light = 0, crack = 0, gems = 0 }) {
      halves[0].hinge.rotation.y = -open * 1.3 + crack * .05; halves[1].hinge.rotation.y = open * 1.3 - crack * .08;
      halves[0].slab.rotation.z = crack * .06; halves[1].slab.rotation.z = -crack * .09; halves[1].slab.position.y = H / 2 - crack * .08;
      lightPlane.material.opacity = light; glowLight.intensity = light * 40;
      heart.visible = emerald.visible = gems > 0; heart.material.emissiveIntensity = emerald.material.emissiveIntensity = gems * 3; gemLights.forEach(l => { l.intensity = gems * 1.5; }); // a glint on the gems, not a wash of colour over the door
    },
  };
}
/** One of the three doors the twins have been through: wood, with a glowing frame of its colour. */
export function oldDoor(parent, at, yaw, color, n) {
  const g = new T.Group(); g.position.set(...at); g.rotation.y = yaw; parent.add(g);
  part(g, [2, 3.1, .12], [0, 1.55, 0], { all: g2 => { g2.noise('#6b4a2c', .08, n, 2); for (let i = 1; i < 4; i++) g2.r(i / 4, 0, .01, 1, '#4a3220'); g2.r(.8, .5, .06, .04, '#d9b24a'); } });
  for (const [w, h, x, y] of [[2.3, .12, 0, 3.16], [.12, 3.2, -1.09, 1.6], [.12, 3.2, 1.09, 1.6]]) glowBox(g, [w, h, .08], [x, y, -.06], color, 1.8);
  const l = new T.PointLight(color, 3, 7, 2); l.position.set(0, 2, -1); g.add(l);
  sign(g, [0, 3.55, -.07], Math.PI, `${n}`, null, { w: .5, h: .4, glow: .6 });
  return g;
}
/** A table and a dozen dishes for Bull Demon King, chopsticks and all. */
export function feast(parent, at) {
  const g = new T.Group(); g.position.set(...at); parent.add(g);
  part(g, [4.2, .14, 1.8], [0, .95, 0], { all: g2 => g2.noise('#5a2a1a', .06, 2, 2) }, { roughness: .5 });
  for (const [x, z] of [[-1.9, -.7], [1.9, -.7], [-1.9, .7], [1.9, .7]]) part(g, [.16, .9, .16], [x, .45, z], '#3a1a10');
  const foods = ['#e8a53a', '#c84a2a', '#f2e6c8', '#6aa83e', '#a8642a', '#f2c84a', '#d86a3a', '#e8e0d0', '#8a3a2a', '#f0b0a0', '#c8a060', '#ffffff'];
  foods.forEach((c, i) => {
    const x = -1.6 + (i % 6) * .64, z = i < 6 ? -.4 : .4, plate = new T.Mesh(new T.CylinderGeometry(.24, .2, .04, 20), new T.MeshStandardMaterial({ color: 0xf6f2ea, roughness: .3 }));
    plate.position.set(x, 1.04, z); g.add(plate);
    const food = new T.Mesh(new T.SphereGeometry(.16, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshStandardMaterial({ color: c, roughness: .7 })); food.position.set(x, 1.06, z); food.scale.y = .7 + (i % 3) * .2; g.add(food);
  });
  return g;
}
/** The laser guns: chunky sci-fi pistols, white and blue, with a glowing barrel tip. */
/** Dad's Divine Laser Gun: a chunky toy-like blaster (a grip, a body with a glowing charge coil, fins, a ringed barrel
 *  and a glowing muzzle), so it reads as a ray gun and not a torch. Its muzzle is at (0, .03, -.62) in its own space. */
export function laserGun(parent, color = 0x3ac8ff) {
  const g = new T.Group(); parent.add(g);
  part(g, [.08, .2, .1], [0, -.14, .02], '#2a3550'); // grip
  part(g, [.13, .17, .34], [0, .02, -.1], '#e9ebf0', { roughness: .35, metalness: .3 }); // body
  part(g, [.14, .04, .3], [0, .1, -.1], '#3a6ad8'); part(g, [.02, .1, .14], [0, .16, -.02], '#3a6ad8'); // top stripe, fin
  glowBox(g, [.135, .05, .2], [0, .0, -.12], color, 1.8); // the charge coil along the side
  part(g, [.08, .08, .28], [0, .03, -.4], '#8d95a6', { metalness: .8, roughness: .3 }); // barrel
  for (const z of [-.33, -.45]) part(g, [.11, .11, .03], [0, .03, z], '#3a6ad8'); // barrel rings
  glowBox(g, [.09, .09, .05], [0, .03, -.56], color, 3); // the muzzle
  return g;
}
/** A beam of light from a to b (a laser, a shockwave): an HDR core and a softer halo. */
export function beam(parent, a, b, { color = 0x5ad8ff, width = .08, strength = 3 } = {}) {
  const A = new T.Vector3(...a), Bv = new T.Vector3(...b), d = Bv.clone().sub(A), len = d.length(), g = new T.Group(); parent.add(g);
  g.position.copy(A).add(Bv).multiplyScalar(.5); g.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize());
  g.add(new T.Mesh(new T.CylinderGeometry(width, width, len, 10), new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(strength) })));
  g.add(new T.Mesh(new T.CylinderGeometry(width * 3, width * 3, len, 12), new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(.6), transparent: true, opacity: .35, depthWrite: false })));
  return g;
}
/** A glowing aura around a figure: layered flame tongues of light (gold for the Super forms). */
export function aura(parent, { color = 0xffc83a, height = 3.2, radius = 1.2, seed = 1 } = {}) {
  const g = new T.Group(); parent.add(g);
  const mat = k => new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(k), transparent: true, opacity: .07, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending });
  for (let i = 0; i < 18; i++) {
    const a = i / 18 * Math.PI * 2 + seed, h = height * (.7 + ((i * 37 + seed * 11) % 10) / 25), m = new T.Mesh(new T.ConeGeometry(radius * .35, h, 5, 1, true), mat(1.4));
    m.position.set(Math.cos(a) * radius * .55, h / 2, Math.sin(a) * radius * .55); m.rotation.z = Math.cos(a) * .15; m.rotation.x = -Math.sin(a) * .15; g.add(m);
  }
  const core = new T.Mesh(new T.SphereGeometry(1, 20, 12), mat(.35)); core.scale.set(radius, height * .55, radius); core.position.y = height * .45; g.add(core);
  const light = new T.PointLight(color, 10, 10, 2); light.position.y = height * .5; g.add(light);
  return g;
}
/** A minecart full of iron, on a short run of rails. */
export function minecart(parent, at, yaw = 0) {
  const g = new T.Group(); g.position.set(...at); g.rotation.y = yaw; parent.add(g);
  part(g, [.95, .12, 1.25], [0, .22, 0], '#6e6e72', { metalness: .6, roughness: .45 });
  for (const [x, z, w, d] of [[-.47, 0, .07, 1.25], [.47, 0, .07, 1.25], [0, -.62, .95, .07], [0, .62, .95, .07]]) part(g, [w, .55, d], [x, .5, z], '#7a7a7e', { metalness: .6, roughness: .45 });
  for (let i = 0; i < 6; i++) part(g, [.32, .3, .32], [(i % 2 - .5) * .4, .5 + Math.floor(i / 4) * .3, (Math.floor(i / 2) % 3 - 1) * .38], '#d6d1c4', { metalness: .5, roughness: .4 });
  for (const s of [-1, 1]) for (const z of [-.4, .4]) part(g, [.08, .2, .2], [s * .5, .12, z], '#2a2a2a');
  return g;
}
export function rails(parent, x0, x1, z, y) {
  const g = new T.Group(); parent.add(g);
  for (const dz of [-.36, .36]) part(g, [x1 - x0, .06, .06], [(x0 + x1) / 2, y + .03, z + dz], '#8a8a90', { metalness: .8, roughness: .35 });
  for (let x = x0; x < x1; x += .6) part(g, [.12, .04, 1], [x, y + .02, z], '#6b4a2c');
  return g;
}
/** The diamond door on the temple's west wall, with the riddle carved over it (it glows blue when it opens). */
export function diamondDoor(parent, at) {
  const g = new T.Group(); g.position.set(...at); parent.add(g);
  const slab = part(g, [.3, 4.8, 3.2], [0, 2.4, 0], { all: g2 => { g2.noise('#3fb8cc', .1, 4, 2); for (let i = 0; i < 6; i++) g2.r(.1 + i * .15, .1, .02, .8, '#9ff4ff'); } }, { roughness: .2, metalness: .1, density: 64 });
  const riddle = sign(g, [-.2, 5.6, 0], -Math.PI / 2, '只有真正了解力量意义的人，才能进入钻石圣殿', 'Only one who knows what power is for may enter', { w: 6.4, h: .9, glow: 0 });
  riddle.material.map = riddle.material.emissiveMap = signTex('只有真正了解力量意义的人，才能进入钻石圣殿', 'Only one who truly understands what power is for may enter', { w: 2048, h: 288, bg: '#20323a', ink: '#bff6ff', border: '#5ad8e6' });
  const light = new T.PointLight(0x6ff0ff, 0, 14, 2); light.position.set(-1, 2.4, 0); g.add(light);
  return { group: g, set({ glow = 0, open = 0 }) { slab.position.y = 2.4 - open * 4.6; slab.material.forEach?.(m => { m.emissive?.set(0x3ad8f0); m.emissiveIntensity = glow * .8; }); riddle.material.emissiveIntensity = .25 + glow * 1.2; light.intensity = glow * 25; } };
}
/** The light-screen the Diamond Golem raises: a pane of blue light (the past it shows is the film's 'vision' scene). */
export function lightScreen(parent, at, yaw, w = 8, h = 4.5) {
  const map = canvasTexture(512, 288, g => { const { p } = g; const grd = p.createLinearGradient(0, 0, 0, 288); grd.addColorStop(0, '#2a8cff'); grd.addColorStop(1, '#0a2a6a'); p.fillStyle = grd; p.fillRect(0, 0, 512, 288);
    p.fillStyle = 'rgba(200,240,255,.5)'; for (let y = 0; y < 288; y += 4) p.fillRect(0, y, 512, 1); });
  const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map, transparent: true, opacity: .75, color: new T.Color(1.6, 1.8, 2.2), depthWrite: false, side: T.DoubleSide }));
  m.position.set(...at); m.rotation.y = yaw; parent.add(m); return m;
}
