// The places outside Goldport after Gemini's designs 01 and 06-10 (design.js says what this layer is): East-Hollow's humble hall, the
// peace altar on Kestrel hill, Luvale's war hall and main street, Longspoon's neck, Galen's ledge over Jura's road.
import { BLOCKS as B } from '../../../blocks.js';
import { rand } from '../../claudeStage.js';
import { designKit, MAT, blueTiles } from './design.js';

const G = 4, Y = 3;
const pick = (list, r) => list[Math.floor(r * list.length) % list.length];
const smooth = (x, z, cell, seed) => { const gx = x / cell, gz = z / cell, ix = Math.floor(gx), iz = Math.floor(gz), s = t => t * t * (3 - 2 * t), u = s(gx - ix), v = s(gz - iz), c = (i, j) => rand(ix + i, iz + j, seed); return (c(0, 0) * (1 - u) + c(1, 0) * u) * (1 - v) + (c(0, 1) * (1 - u) + c(1, 1) * u) * v; };

// ------------------------------------------------------------------ East-Hollow (episode 1's little hall: its walls x 64..72, z -39..-34, its room as it was)
export function designEastHollow(stage) {
  const k = designKit(stage, [2352, 64]), { put, fill, stair, slab, soft, get, swap, ring, roof, brackets, goods, tree } = k;
  fill(61, 8, -43, 75, 18, -30, B.AIR); fill(66, G, -32, 66, G + 3, -32, B.AIR); fill(72, G, -32, 73, G, -32, B.AIR);
  // the walls: cobble with moss climbing from the ground, dark-oak posts and a beam under the eaves, the wide doorway the clips open
  swap(64, G, -39, 72, 7, -34, B.COBBLESTONE, (x, y, z) => (rand(x + y * 5, z, 61) < (y === G ? .45 : .14) ? B.MOSSY_COBBLESTONE : B.COBBLESTONE));
  for (const [x, z] of [[64, -39], [72, -39], [64, -34], [72, -34], [65, -34], [71, -34]]) fill(x, G, z, x, 7, z, B.DARK_OAK_LOG);
  fill(66, G, -34, 70, 7, -34, B.AIR); for (const x of [68]) fill(x, G, -40, x, 7, -40, B.DARK_OAK_LOG); for (const x of [63, 73]) fill(x, G, -37, x, 7, -37, B.DARK_OAK_LOG);
  for (let x = 64; x <= 72; x++) put(x, 7, -39, B.DARK_OAK_PLANKS); for (let z = -38; z <= -35; z++) for (const x of [64, 72]) put(x, 7, z, B.DARK_OAK_PLANKS);
  brackets(64, -39, 72, -34, 7, B.DARK_OAK_STAIRS);
  fill(64, 8, -39, 72, 8, -34, B.OAK_PLANKS);
  // the roof: a skirt and a steep gable of dark oak, patched with spruce, moss on the eaves, a small bronze finial
  roof(64, -39, 72, -34, 8, { oh: 2, along: 'x', hip: 1, profile: 'sttb', mat: MAT.darkOak, mix: (x, z, r) => { const q = rand(x, z, 62); return r <= 1 ? (q < .34 ? MAT.mossy : q < .5 ? MAT.spruce : null) : q < .16 ? MAT.spruce : q < .22 ? MAT.mossy : null; }, eave: null,
    hipId: B.STRIPPED_DARK_OAK_WOOD, ridge: B.STRIPPED_DARK_OAK_WOOD, gable: (x, y, z, i, last) => (i >= last || y === 9 ? B.DARK_OAK_PLANKS : B.SPRUCE_PLANKS), finial: [B.CUT_COPPER, B.LIGHTNING_ROD] });
  // the porch: a plank deck flush with the floor, posts, lanterns under the eave, two torn crimson banners
  for (let x = 63; x <= 73; x++) for (let z = -33; z <= -31; z++) put(x, Y, z, z === -31 ? B.COBBLESTONE : B.SPRUCE_PLANKS);
  for (const x of [63, 73]) fill(x, G, -31, x, 7, -31, B.STRIPPED_DARK_OAK_LOG); for (let x = 62; x <= 74; x++) soft(x, 8, -31, x % 2 ? B.DARK_OAK_SLAB : B.MOSSY_COBBLESTONE_SLAB);
  for (const x of [64, 72]) { put(x, 7, -32, B.LANTERN); for (const y of [5, 6]) put(x, y, -33, B.RED_BANNER); }
  // the yard: a trodden path to the gate and out of it, scrolls' chests, barrels, hay, logs, tufts and flowers
  for (let x = 61; x <= 75; x++) for (let z = -41; z <= -26; z++) { if (x >= 63 && x <= 73 && z <= -31) continue; const q = rand(x, z, 63), d = Math.abs(x - 68) - (z > -29 ? .8 * Math.sin(z) : 0); put(x, Y, z, d <= 2 ? pick([B.COBBLESTONE, B.MOSSY_COBBLESTONE, B.GRAVEL, B.COARSE_DIRT], q) : d <= 3.4 ? pick([B.COARSE_DIRT, B.GRAVEL, B.GRASS], q) : q < .22 ? B.COARSE_DIRT : q < .3 ? B.PODZOL : B.GRASS); }
  for (let z = -25; z <= -12; z++) for (let x = 65; x <= 71; x++) { const d = Math.abs(x - 68 - Math.sin(z / 3)); if (d < 2.3 && rand(x, z, 64) < .8) put(x, Y, z, pick([B.COARSE_DIRT, B.GRAVEL, B.DIRT_PATH, B.COARSE_DIRT], rand(x, z, 65))); }
  goods([[74, -33, 2], [74, -32, 1], [75, -33, 1], [62, -33, 2], [61, -33, 1]], G, [B.BARREL, B.BARREL, B.HAY_BLOCK]);
  put(62, G, -32, B.CHEST); put(74, G, -30, B.HAY_BLOCK); put(75, G, -30, B.HAY_BLOCK); put(75, G + 1, -30, B.HAY_BLOCK); put(62, G, -29, B.COMPOSTER); for (let z = -38; z <= -35; z++) { put(74, G, z, B.STRIPPED_OAK_WOOD); if (z > -38) put(74, G + 1, z, B.OAK_WOOD); }
  // the wall round it: mossy stone bricks, capped, half fallen in places, a little timber gate with a roof of its own
  ring(60, -42, 76, -25, G, (x, z) => { const q = rand(x, z, 66), gate = z === -25 && Math.abs(x - 68) <= 2; if (gate) { put(x, G, z, B.AIR); put(x, Y, z, B.COBBLESTONE); return; } put(x, G, z, q < .55 ? B.MOSSY_STONE_BRICKS : q < .75 ? B.CRACKED_STONE_BRICKS : B.STONE_BRICKS);
    if ((x + z) % 5 === 0) { put(x, G + 1, z, B.STONE_BRICKS); put(x, G + 2, z, B.MOSSY_STONE_BRICK_SLAB); } else if (q < .82) put(x, G + 1, z, q < .4 ? B.MOSSY_STONE_BRICK_SLAB : B.STONE_BRICK_SLAB); });
  for (const x of [65, 71]) fill(x, G, -25, x, G + 4, -25, B.DARK_OAK_LOG);
  for (let x = 63; x <= 73; x++) { put(x, G + 5, -25, B.DARK_OAK_PLANKS); if (x > 63 && x < 73) { stair(x, G + 5, -26, B.DARK_OAK_STAIRS, 'south'); stair(x, G + 5, -24, B.DARK_OAK_STAIRS, 'north'); slab(x, G + 6, -25, rand(x, 1, 67) < .4 ? B.MOSSY_COBBLESTONE_SLAB : B.DARK_OAK_SLAB); } } for (const x of [63, 73]) slab(x, G + 6, -25, B.DARK_OAK_SLAB); put(68, G + 4, -25, B.LANTERN);
  for (let i = 0; i < 110; i++) { const x = 59 + Math.floor(rand(i, 3, 68) * 19), z = -44 + Math.floor(rand(i, 4, 68) * 26); if (get(x, Y, z) !== B.GRASS || Math.abs(x - 68) < 4) continue; soft(x, G, z, pick([B.SHORT_GRASS, B.SHORT_GRASS, B.SHORT_GRASS, B.FERN, B.POPPY, B.DANDELION, B.OXEYE_DAISY], rand(i, 5, 68))); }
  tree(79, -46, G, { h: 6, r: 3.2 }); tree(58, -46, G, { h: 6, r: 3 }); tree(84, -31, G, { h: 5, r: 2.7 }); tree(58, -19, G, { h: 5, r: 2.6 });
}

// ------------------------------------------------------------------ Kestrel: the terrace and the peace altar (the platform's top at y 9, the altar's at y 10)
export function designKestrel(stage, height) {
  const k = designKit(stage, [4192, -1520]), { put, fill, stair, slab, soft, get, tree, roof } = k, T = 9, S = T + 1;
  const oct = (x, z) => Math.abs(x) <= 10 && Math.abs(z) <= 10 && Math.abs(x) + Math.abs(z) <= 14, edge = (x, z) => oct(x, z) && !(oct(x + 1, z) && oct(x - 1, z) && oct(x, z + 1) && oct(x, z - 1));
  const old = (x, y, z, q = rand(x * 3 + y, z, 71)) => (q < .3 ? B.MOSSY_STONE_BRICKS : q < .42 ? B.CRACKED_STONE_BRICKS : q < .5 ? B.MOSSY_COBBLESTONE : B.STONE_BRICKS);
  // the terrace: the platform grown to eight sides, its floor (flush) laid in rings round the altar
  for (let x = -10; x <= 10; x++) for (let z = -10; z <= 10; z++) { if (!oct(x, z) || (x >= -4 && x <= 5 && Math.abs(z + .5) > 8)) continue; const r = Math.max(Math.abs(x), Math.abs(z), (Math.abs(x) + Math.abs(z)) / 1.4);
    for (let y = 3; y < T; y++) put(x, y, z, old(x, y, z));
    const a = Math.abs(Math.atan2(z, x)), spoke = x === 0 || z === 0 || Math.abs(x) === Math.abs(z);
    put(x, T, z, r > 9 ? B.CHISELED_STONE_BRICKS : r > 8 ? B.POLISHED_ANDESITE : r > 5.6 && r < 6.6 ? B.POLISHED_ANDESITE : spoke && r > 3.4 ? B.SMOOTH_STONE : r < 4 ? (r > 3.2 ? B.CHISELED_STONE_BRICKS : B.SMOOTH_STONE) : old(x, T, z)); void a; }
  // the balustrade, open to both flights and low on the side the lenses stand; lanterns on its posts
  for (let x = -10; x <= 10; x++) for (let z = -10; z <= 10; z++) { if (!edge(x, z) || (Math.abs(z) > 8 && x >= -4 && x <= 5)) continue; const post = (Math.abs(x) === 10 && Math.abs(z) === 4) || (Math.abs(x) === 4 && Math.abs(z) === 10) || (Math.abs(x) === 7 && Math.abs(z) === 7) || (Math.abs(x) === 10 && z === 0) || (Math.abs(z) === 10 && (x === -5 || x === 6)); if (get(x, S, z) !== B.AIR && ![B.SHORT_GRASS, B.POPPY, B.DANDELION].includes(get(x, S, z))) continue; put(x, S, z, post ? B.STONE_BRICKS : B.STONE_BRICK_WALL); if (post && Math.abs(x) !== 7) { put(x, S + 1, z, B.STONE_BRICK_WALL); put(x, S + 2, z, B.LANTERN); } }
  // four pillars with fires on them and the two realms' ribbons: Qi's red on the south side, Luvale's blue on the north
  for (const x of [-11, 11]) for (const z of [-5, 5]) { const c = z > 0 ? B.RED_WOOL : B.BLUE_WOOL, d = x > 0 ? -1 : 1;
    fill(x - 1, 2, z - 1, x + 1, T, z + 1, (a, y, b) => old(a, y, b)); fill(x, S, z, x, S + 5, z, B.STONE_BRICKS); put(x, S, z, B.CHISELED_STONE_BRICKS); put(x, S + 5, z, B.CHISELED_STONE_BRICKS); for (const [a, b, f] of [[1, 0, 'west'], [-1, 0, 'east'], [0, 1, 'north'], [0, -1, 'south']]) { soft(x + a, S, z + b, B.AIR); stair(x + a, S + 5, z + b, B.STONE_BRICK_STAIRS, f, 'top'); }
    put(x, S + 6, z, B.CAULDRON); put(x, S + 7, z, B.FIRE); for (let y = S + 1; y <= S + 4; y++) put(x + d, y, z, y === S + 4 ? B.YELLOW_WOOL : c); }
  // the two flights: broad stone steps in place of the bare path (the same half-steps), low walls beside them, a gateway at each foot
  const flight = (x, z) => x >= -4 && x <= 5 && Math.abs(z + .5) > 8 && Math.abs(z) <= 30;
  for (let x = -4; x <= 5; x++) for (let z = -30; z <= 30; z++) { if (!flight(x, z)) continue; const h = height(x, z); if (h <= 0) continue;
    if ([B.SHORT_GRASS, B.POPPY, B.DANDELION].includes(get(x, G + h, z))) put(x, G + h, z, B.AIR);
    put(x, Y + h, z, x === -4 || x === 5 ? B.POLISHED_ANDESITE : pick([B.STONE_BRICKS, B.STONE_BRICKS, B.MOSSY_STONE_BRICKS, B.ANDESITE, B.CRACKED_STONE_BRICKS], rand(x, z, 72)));
    const o = z > 0 ? z - 1 : z + 1, hi = height(x, o); if (hi === h + 1 && (x < -2 || x > 1)) stair(x, G + h, z, B.STONE_BRICK_STAIRS, z > 0 ? 'north' : 'south'); }
  for (const x of [-5, 6]) for (let z = -28; z <= 28; z++) { if (Math.abs(z) < 11) continue; const h = height(x, z); if (h <= 0) continue; const n = Math.abs(z) % 6 === 0; put(x, Y + h, z, B.STONE_BRICKS); put(x, G + h, z, n ? B.STONE_BRICKS : B.MOSSY_STONE_BRICK_WALL); if (n) put(x, G + h + 1, z, Math.abs(z) % 12 === 0 ? B.LANTERN : B.STONE_BRICK_SLAB); }
  for (const z of [-31, 31]) { const y = G + Math.max(height(0, z), 0);
    for (const x of [-5, 6]) { fill(x, Y, z, x, y + 5, z, B.SPRUCE_LOG); put(x, y, z, B.STONE_BRICKS); } fill(-6, y + 6, z, 7, y + 6, z, B.DARK_OAK_PLANKS); for (const x of [-4, 5]) stair(x, y + 5, z, B.SPRUCE_STAIRS, x < 0 ? 'west' : 'east', 'top');
    roof(-6, z, 7, z, y + 7, { oh: 2, ohEnd: 1, along: 'x', hip: -1, profile: 'st', mat: z > 0 ? MAT.blue : MAT.cyan, mix: z > 0 ? blueTiles : null, verge: MAT.darkOak, ridge: B.DARK_OAK_PLANKS, gable: B.SPRUCE_PLANKS, up: true }); for (const x of [-3, 4]) put(x, y + 5, z, B.LANTERN); }
  // the hill: retaining walls of old stone at some of its steps, boulders, thicker grass and flowers, trees of three kinds
  for (let x = -40; x <= 40; x++) for (let z = -40; z <= 40; z++) { if (flight(x, z) || oct(x, z) || x === -5 || x === 6) continue; const h = height(x, z), r = Math.hypot(x, z); if (h <= 0 || get(x, Y + h, z) !== B.GRASS) continue; const drop = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => height(x + a, z + b) < h), n = smooth(x, z, 7, 73);
    if (drop && r < 24 && n > .56) { put(x, Y + h, z, old(x, h, z)); put(x, Y + h - 1, z, old(x, h, z + 9)); if ([B.SHORT_GRASS, B.POPPY, B.DANDELION].includes(get(x, G + h, z))) put(x, G + h, z, B.AIR); if (rand(x, z, 74) < .3) put(x, G + h, z, B.MOSSY_COBBLESTONE_SLAB); }
    else if (rand(x, z, 75) < .13) soft(x, G + h, z, pick([B.SHORT_GRASS, B.FERN, B.POPPY, B.CORNFLOWER, B.DANDELION, B.OXEYE_DAISY, B.AZURE_BLUET, B.SHORT_GRASS], rand(x, z, 76))); }
  for (const [x, z, h, r, kind] of [[-19, -13, 5, 2.8, 0], [21, -14, 6, 2.6, 1], [-22, 13, 5, 2.4, 2], [25, 13, 5, 3, 0], [-15, 25, 6, 2.6, 1], [17, 27, 5, 2.5, 2], [-30, -3, 6, 3.1, 0], [31, -4, 5, 2.6, 1], [15, -25, 5, 2.8, 0], [-15, -26, 5, 2.3, 2]]) tree(x, z, G + height(x, z), { h, r, log: [B.OAK_LOG, B.BIRCH_LOG, B.CHERRY_LOG][kind], leaves: [B.OAK_LEAVES, B.BIRCH_LEAVES, B.CHERRY_LEAVES][kind] });
}

// ------------------------------------------------------------------ Luvale: the war hall (walls x -44..-16, z -32..-12) and the main street
export function designLuvale(stage) {
  const k = designKit(stage, [2800, 3200]), { put, fill, stair, slab, soft, get, roof, brackets, goods, tree } = k, SB = B.STONE_BRICKS;
  // the hall's roof: steep, cyan, edged with spruce boards, two dormers each side; timber in its gables
  fill(-46, 14, -34, -12, 26, -10, (x, y, z) => (z >= -11 && x >= -21 ? undefined : B.AIR));
  fill(-44, 14, -32, -16, 14, -12, B.SPRUCE_PLANKS);
  brackets(-44, -32, -16, -12, 13, B.SPRUCE_STAIRS);
  const ROOF = { mat: MAT.cyan, verge: MAT.spruce, ridge: B.SPRUCE_PLANKS, under: B.SPRUCE_PLANKS };
  roof(-44, -32, -16, -12, 14, { ...ROOF, oh: 2, ohEnd: 1, along: 'x', hip: -1, profile: 'ststt', gable: (x, y, z, i, last) => (z === -22 || y === 15 || y === 19 ? B.SPRUCE_PLANKS : Math.abs(z + 22) <= 2 && y >= 16 && y <= 18 ? B.CYAN_STAINED_GLASS : i >= last - 1 ? B.SPRUCE_PLANKS : SB), finial: [B.SPRUCE_PLANKS, B.CUT_COPPER, B.LIGHTNING_ROD] });
  for (const x of [-39, -30, -22]) for (const [zf, d] of [[-13, -1], [-31, 1]]) { // a dormer: a small front of timber and glass, its own little gable running back into the slope
    if (x === -22 && d === -1) continue;
    for (let i = 0; i <= 5; i++) { const z = zf + d * i; for (let a = -1; a <= 1; a++) for (let y = 15; y <= 18; y++) if (i === 0 || get(x + a, y, z) === B.AIR) put(x + a, y, z, i === 0 ? (a ? B.SPRUCE_LOG : y === 16 || y === 17 ? B.GLASS_PANE : B.SPRUCE_PLANKS) : B.SPRUCE_PLANKS);
      for (const [a, f] of [[-2, 'east'], [2, 'west']]) if (get(x + a, 18, z) === B.AIR) stair(x + a, 18, z, i ? MAT.cyan.stairs : MAT.spruce.stairs, f); for (const [a, f] of [[-1, 'east'], [1, 'west']]) if (get(x + a, 19, z) === B.AIR) stair(x + a, 19, z, i ? MAT.cyan.stairs : MAT.spruce.stairs, f); soft(x, 19, z, B.SPRUCE_PLANKS); soft(x, 20, z, B.SPRUCE_SLAB); }
  }
  for (const [cx, cz] of [[-41, -27]]) { fill(cx, 15, cz, cx + 1, 26, cz + 1, (x, y) => (y % 4 === 0 ? B.COBBLESTONE : SB)); put(cx, 27, cz, B.CAMPFIRE); }
  // the walls: a foot of cobble, stepped buttresses with timber above them, the windows framed and shuttered
  for (const [zo, f, xs] of [[-11, 'north', [-44, -40, -36, -24]], [-33, 'south', [-44, -37, -31, -25, -19]]]) {
    for (let x = -44; x <= -21; x++) if (get(x, G, zo) === B.AIR && (zo === -33 || x < -35)) stair(x, G, zo, B.COBBLESTONE_STAIRS, f);
    for (const x of xs) { fill(x, G, zo, x, 8, zo, (a, y) => (y < 6 ? B.COBBLESTONE : SB)); stair(x, 9, zo, B.STONE_BRICK_STAIRS, f); fill(x, 10, zo, x, 12, zo, B.STRIPPED_SPRUCE_LOG); }
  }
  for (const z of [-31, -25, -19, -13]) { fill(-45, G, z, -45, 8, z, (x, y) => (y < 6 ? B.COBBLESTONE : SB)); stair(-45, 9, z, B.STONE_BRICK_STAIRS, 'east'); fill(-45, 10, z, -45, 12, z, B.STRIPPED_SPRUCE_LOG); }
  for (const x of [-40, -34, -28, -22]) { for (const a of [-1, 2]) fill(x + a, 7, -33, x + a, 10, -33, B.SPRUCE_PLANKS); for (const a of [0, 1]) stair(x + a, 11, -33, B.SPRUCE_STAIRS, 'south', 'top'); }
  for (const x of [-42, -38]) { for (const y of [8, 9, 10]) put(x, y, -11, y === 8 ? B.WHITE_WOOL : B.CYAN_WOOL); }                  // Luvale's teal and white between the buttresses
  // the doorway's porch: a cyan pent roof on brackets over it (nothing stands on the square, where the people run)
  for (let x = -35; x <= -25; x++) { const e = x === -35 || x === -25 ? MAT.spruce : MAT.cyan; slab(x, 10, -8, e.slab); stair(x, 10, -9, e.stairs, 'north'); slab(x, 11, -10, e.slab); stair(x, 11, -11, e.stairs, 'north'); soft(x, 10, -10, B.SPRUCE_PLANKS); soft(x, 10, -11, B.SPRUCE_PLANKS); }
  for (const x of [-34, -26]) { fill(x, 5, -11, x, 9, -11, B.SPRUCE_LOG); stair(x, 9, -10, B.SPRUCE_STAIRS, 'north', 'top'); put(x, G, -11, B.COBBLESTONE); } for (const x of [-33, -27]) put(x, 9, -10, B.LANTERN);
  for (const x of [-46, -47]) put(x, G, -14, B.BARREL); put(-46, G + 1, -14, B.BARREL); for (const x of [-42, -38]) { put(x, G, -10, B.SPRUCE_PLANKS); put(x, G + 1, -10, B.FLOWERING_AZALEA_LEAVES); }
  k.brazier(-46, G, -10, B.CHISELED_STONE_BRICKS);
  // the gate square and the street: worn cobble with a kerb, the road trodden down its middle
  for (let x = -50; x <= -18; x++) for (let z = -10; z <= 10; z++) if (get(x, Y, z) === B.COBBLESTONE) put(x, Y, z, pick([B.COBBLESTONE, B.COBBLESTONE, B.STONE_BRICKS, B.ANDESITE, B.MOSSY_COBBLESTONE, B.GRAVEL], rand(x, z, 81)));
  for (let x = -86; x <= -51; x++) { for (let z = -3; z <= 3; z++) put(x, Y, z, Math.abs(z) === 3 ? pick([B.STONE_BRICKS, B.STONE_BRICKS, B.MOSSY_STONE_BRICKS], rand(x, z, 82)) : pick(Math.abs(z) < 2 ? [B.DIRT_PATH, B.DIRT_PATH, B.DIRT_PATH, B.DIRT_PATH, B.DIRT_PATH, B.DIRT_PATH, B.DIRT_PATH, B.PACKED_MUD] : [B.COBBLESTONE, B.GRAVEL, B.GRAVEL, B.DIRT_PATH], rand(x, z, 83))); }
  // the west end: a roofed well, a hay cart, a notice board, lamps, wood stacks, barrels, flowers, a pennant line over the street
  { const [wx, wz] = [-82, 0]; for (let x = wx - 5; x <= wx + 3; x++) for (let z = -5; z <= 5; z++) if (get(x, Y, z) === B.GRASS || Math.abs(z) <= 3) put(x, Y, z, pick([B.COBBLESTONE, B.STONE_BRICKS, B.ANDESITE], rand(x, z, 84)));
    k.ring(wx - 1, wz - 1, wx + 1, wz + 1, G, B.COBBLESTONE); put(wx, Y, wz, B.WATER); put(wx, G, wz, B.AIR); for (const a of [-1, 1]) for (const b of [-1, 1]) fill(wx + a, G + 1, wz + b, wx + a, G + 3, wz + b, B.STRIPPED_SPRUCE_LOG);
    roof(wx - 1, wz - 1, wx + 1, wz + 1, G + 4, { ...ROOF, oh: 1, hip: Infinity, profile: 'stt', hipId: B.SPRUCE_PLANKS }); put(wx, G + 3, wz, B.CHAIN); }
  const cart = (x, z) => { for (let i = 0; i < 4; i++) for (const b of [0, 1]) { slab(x + i, G, z + b, B.SPRUCE_SLAB, true); put(x + i, G + 1, z + b, i && i < 3 ? B.HAY_BLOCK : B.SPRUCE_SLAB); } put(x + 1, G + 2, z, B.HAY_BLOCK); put(x + 2, G + 2, z + 1, B.HAY_BLOCK); };
  const free = (x0, z0, x1, z1) => { let ok = true; k.each(x0, G, z0, x1, G + 2, z1, (x, y, z) => { if (![B.AIR, B.SHORT_GRASS].includes(get(x, y, z))) ok = false; }); return ok; };
  for (const [x, z] of [[-64, 4], [-72, -5], [-60, -5]]) if (free(x, z, x + 3, z + 1)) { cart(x, z); break; }
  for (let x = -84; x <= -52; x += 8) for (const z of [-4, 4]) if (free(x, z, x, z)) k.lamp(x, z, G, B.COBBLESTONE_WALL);
  for (let x = -85; x <= -52; x++) for (const z of [-4, 4]) { const q = rand(x, z, 85); if (q < .42 && free(x, z, x, z)) { if (q < .12) goods([[x, z, q < .05 ? 2 : 1]], G, [B.BARREL, B.HAY_BLOCK, B.STRIPPED_SPRUCE_WOOD]); else put(x, G, z, q < .22 ? B.OAK_LEAVES : q < .3 ? B.FLOWERING_AZALEA_LEAVES : pick([B.POPPY, B.CORNFLOWER, B.SHORT_GRASS, B.FERN], q * 9 % 1)); } }
  for (let x = -90; x <= -20; x++) for (let z = -38; z <= 38; z++) if (get(x, Y, z) === B.GRASS && rand(x, z, 86) < .1) soft(x, G, z, pick([B.SHORT_GRASS, B.SHORT_GRASS, B.FERN, B.DANDELION, B.OXEYE_DAISY], rand(x, z, 87)));
  for (const [x, z] of [[-48, -14], [-52, 22], [-50, -30], [-89 + 3, -20]]) if (free(x - 1, z - 1, x + 1, z + 1)) tree(x, z, G, { h: 4, r: 2.2 });
}
/** The palette of the game's village houses in Luvale: cyan roofs edged in spruce, a frame of spruce logs, pale infill. */
/** The height from which a village house's oak planks are its roof (its flat top or its ridge): they take the cyan too. */
export const LUVALE_PLANKS = { plains_small_house_1: 4, plains_small_house_2: 4, plains_small_house_3: 4, plains_small_house_4: 4, plains_small_house_5: 6, plains_medium_house_1: 4, plains_medium_house_2: 5,
  plains_big_house_1: 7, plains_library_2: 7, plains_tool_smith_1: 4, plains_tannery_1: 4, plains_masons_house_1: 6, plains_butcher_shop_1: 4 };
export const LUVALE_STATES = { 'minecraft:oak_stairs': 'minecraft:cyan_concrete_stairs', 'minecraft:oak_slab': 'minecraft:cyan_concrete_slab', 'minecraft:oak_log': 'minecraft:spruce_log', 'minecraft:stripped_oak_log': 'minecraft:stripped_spruce_log' };

// ------------------------------------------------------------------ Longspoon: the neck (the ground the hosts fight on is untouched; the hillsides and the works are)
export function designLongspoon(stage, height, band) {
  const k = designKit(stage, [3744, 1600]), { put, fill, stair, slab, soft, get } = k, half = x => (x >= -40 ? 28 + Math.max(0, x) * 1.3 : 28 + 8 * (-40 - x) / 88);
  // the hillsides: the smooth ramps cut into crags, a cliff and a shelf by turns, ribs and gullies, scree at the foot
  for (let x = -128; x <= 45; x++) for (let z = -96; z <= 95; z++) {
    const h = height(x, z), d = Math.abs(z + .5) - half(x); if (h < 1 || d < 2.2) continue;
    if (z > 0 && z < 56 && x > -68) { const q = rand(x, z, 97), n = smooth(x, z, 5, 98); if (n > .62 && q < .6) put(x, Y + h, z, pick([B.STONE, B.GRAVEL, B.ANDESITE, B.COARSE_DIRT], q / .6)); continue; }  // (the south hillside is ridden down in clip 15: its shape stays)
    const rib = smooth(x, z, 9, 91) * 7 - 3 + (smooth(x, z, 4, 92) - .5) * 3, raw = Math.max(0, (d - 2) * .8 + rib), step = 4, f = raw / step, shelf = (Math.floor(f) + Math.min(1, Math.max(0, (f % 1 - .15) * 4))) * step;
    const ease = Math.min(1, (d - 2.2) / 3), crest = 13 + 5 * smooth(x, z, 14, 93), cap = x > 0 ? crest * (1 - x / 45) : crest, to = Math.max(0, Math.round(Math.min(cap, shelf) * ease)), top = Y + to;
    for (let y = Y + 1; y <= Y + 24; y++) { if (y <= top) put(x, y, z, band(y)); else if (get(x, y, z) !== B.AIR) put(x, y, z, B.AIR); }
    const q = rand(x, z, 94); if (to === 0) put(x, Y, z, pick([B.GRAVEL, B.COBBLESTONE, B.COARSE_DIRT, B.STONE], q)); else if (to < 3 && q < .55) put(x, top, z, pick([B.STONE, B.COBBLESTONE, B.GRAVEL, B.ANDESITE], q / .55)); else if (to >= 10 && q < .4) put(x, top, z, B.COARSE_DIRT);
    if (q > .955 && to > 8) soft(x, top + 1, z, q > .985 ? B.OAK_LEAVES : B.DEAD_BUSH); else if (q > .9 && to < 3) soft(x, top + 1, z, q > .93 ? B.DEAD_BUSH : B.SHORT_DRY_GRASS);
  }
  // the mounds behind the line: turf and earth held by logs, two and three high, the gaps where they were
  for (let z = -26; z <= 26; z++) { const m = (z + 26) % 8; if (m >= 6) continue; const end = m === 0 || m === 5;
    put(-22, G, z, end ? B.STRIPPED_SPRUCE_LOG : B.SPRUCE_LOG); if (z < -19 && !end) slab(-22, G + 1, z, B.SPRUCE_SLAB); put(-23, G, z, B.PACKED_MUD); if (z < -19 && !end) put(-23, G + 1, z, z % 3 === 0 ? B.GRASS : B.COARSE_DIRT); put(-24, G, z, z % 2 ? B.COARSE_DIRT : B.MUD_BRICKS); if (z < -19 && !end && z % 2) put(-23, G + 2, z, B.SHORT_DRY_GRASS); }   // (one block high where men and horses go over and round them)
  // the mud drying to packed earth along the hills' feet and behind the line (flush)
  for (let x = -60; x <= 30; x++) for (let z = -32; z <= 32; z++) if (get(x, Y, z) === B.MUD && (Math.abs(z) > 21 || x < -27) && smooth(x, z, 6, 99) + .25 * rand(x, z, 100) > .62) put(x, Y, z, rand(x, z, 111) < .8 ? B.PACKED_MUD : B.COARSE_DIRT);
  // on both flanks: breastworks of sharpened logs, spare bundles; a drum knoll under an awning on the north side
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const x = -20 + i * 2, z = s > 0 ? 27 : -29; if (s < 0 && x > -16) continue; put(x, G, z, B.STRIPPED_SPRUCE_LOG); if (i % 2) put(x, G + 1, z, B.STRIPPED_SPRUCE_LOG); put(x, G + (i % 2 ? 2 : 1), z, B.POINTED_DRIPSTONE); if (i % 2 === 0) put(x + 1, G, z, B.SPRUCE_FENCE); }
  for (const [x, z] of [[-30, -29], [-29, -29], [-28, -29]]) put(x, G, z, B.STRIPPED_SPRUCE_WOOD); put(-29, G + 1, -29, B.STRIPPED_SPRUCE_WOOD);
  { const [cx, cz] = [-38, -31]; fill(cx - 4, G, cz - 3, cx + 4, G + 1, cz + 3, (x, y, z) => (z === cz + 3 ? B.SPRUCE_LOG : B.PACKED_MUD)); fill(cx - 4, G + 2, cz - 3, cx + 4, G + 9, cz + 3, B.AIR); fill(cx - 4, G + 1, cz - 3, cx + 4, G + 1, cz + 2, (x, y, z) => (rand(x, z, 96) < .6 ? B.COARSE_DIRT : B.GRASS));
    for (const a of [-3, 0, 3]) { put(cx + a, G + 2, cz, B.DARK_OAK_PLANKS); put(cx + a, G + 3, cz, B.RED_TERRACOTTA); put(cx + a, G + 4, cz, B.WHITE_CARPET); } for (const a of [-4, 4]) for (const b of [-2, 2]) fill(cx + a, G + 2, cz + b, cx + a, G + 5, cz + b, B.SPRUCE_FENCE);
    for (let a = -5; a <= 5; a++) { for (const [b, f] of [[-3, 'south'], [3, 'north']]) slab(cx + a, G + 6, cz + b, MAT.whiteWool.slab); for (const [b, f] of [[-2, 'south'], [2, 'north']]) stair(cx + a, G + 6, cz + b, B.CYAN_WOOL_STAIRS, f); for (const b of [-1, 0, 1]) slab(cx + a, G + 7, cz + b, b ? MAT.whiteWool.slab : B.CYAN_WOOL_SLAB); } }
}

// ------------------------------------------------------------------ Jura: the ledge over the road (its shelf stands at 13, x -6..10; the road and the path are untouched)
export function designJura(stage, mid, topOf, band) {
  const k = designKit(stage, [5600, 2000]), { put, fill, soft, get, slab } = k;
  const path = (x, d) => x >= -42 && x <= 12 && d > -3.6 && d < 4.6;
  for (let x = -96; x <= 95; x++) for (let z = -48; z <= 47; z++) {
    const s = z + .5 - mid(x + .5), side = Math.sign(s), d = Math.abs(s) - 6; if (d <= 1 || (side < 0 && path(x, d)) || (x > 24 && x < 92 && d < 16)) continue;   // (the ambush's shelf and bay, clips/clip07/sets.js, are cut into the walls at x 30-88: left as they were)
    let top = 40; while (top > Y && (get(x, top, z) === B.AIR || get(x, top, z) === B.DEAD_BUSH)) top--;
    const rib = Math.max(0, smooth(x, side * 40, 7, 101) * 5 - 1.2) + (smooth(x, z, 3, 102) - .5) * 1.6, dd = d - 1 - rib, rim = topOf(x, z), to = Math.max(1, Math.min(rim, Math.floor(Math.max(0, dd) * 4) + (dd > 0 ? 1 : 0)));  // ribs and gullies, cut back from the road only
    if (Y + to < top) for (let y = Y + to + 1; y <= top; y++) put(x, y, z, B.AIR); const y = Math.min(top, Y + to), q = rand(x, z, 103);
    if (to >= rim) { put(x, y, z, q < .5 ? B.RED_SAND : q < .8 ? B.COARSE_DIRT : B.GRASS); if (q > .94) soft(x, y + 1, z, q > .97 ? B.DEAD_BUSH : B.SHORT_DRY_GRASS); }
    else { put(x, y, z, to < 3 && q < .5 ? pick([B.GRAVEL, B.COBBLESTONE, B.STONE, B.COARSE_DIRT], q * 2) : band(y)); if (q > .93 && to < 4) soft(x, y + 1, z, B.DEAD_BUSH); }
  }
  // the shelf: its lip ragged, ribs of rock carrying it from the wall, boulders and scrub on its rim, a bit of old fence by the path
  for (let x = -9; x <= 13; x++) for (let z = -48; z <= 47; z++) {
    const d = -(z + .5 - mid(x + .5)) - 6; if (d < -4.4 || d > 1.2) continue; const over = x < -6 || x > 10;
    const thick = 1.4 + (d + 4.4) * 1.25 + (smooth(x, 1, 3, 104) - .5) * 4 + (((x + 40) % 5) < 2 ? 1.6 : 0) - (over ? 1.5 : 0); if (d < -3 - (over ? -1.5 : 0) - smooth(x, 5, 3, 105) * 1.2) continue;
    for (let y = 11; y >= 12 - thick && y >= 8 - (d > -.6 ? 3 : 0); y--) soft(x, y, z, band(y));
    if (over && get(x, 12, z) === B.AIR && x > 10) put(x, 12, z, band(12)); if (d < -3 && get(x, 12, z) === B.AIR) put(x, 12, z, band(12));
    if (get(x, 12, z) !== B.AIR && get(x, 13, z) === B.AIR) { const q = rand(x, z, 106); if (d < -3 && q < .5) put(x, 13, z, q < .2 ? B.STONE : B.RED_SANDSTONE_SLAB); else if (x > 9 && q < .5) put(x, 13, z, q < .3 ? B.COBBLESTONE : B.OAK_LEAVES); else if (d > -1 && q < .12) put(x, 13, z, B.DEAD_BUSH); }
  }
  for (const [x, dz] of [[-9, -5.4], [12, -6.4], [2, -11], [7, -11]]) { const z = Math.floor(mid(x) + dz); for (const [a, b, c] of [[0, 0, 0], [1, 0, 0], [0, 0, 1], [0, 1, 0]]) { let y = 34; while (y > 4 && get(x + a, y, z + c) === B.AIR) y--; if (y > 11) put(x + a, y + 1, z + c, pick([B.STONE, B.COBBLESTONE, B.ANDESITE], rand(x + a, z + b, 107))); } }
  for (let x = -90; x <= 90; x += 13) for (const side of [-1, 1]) { const z = Math.floor(mid(x) + side * (17 + 4 * rand(x, side, 108))); if (Math.abs(z) > 44) continue; let y = 34; while (y > 4 && get(x, y, z) === B.AIR) y--; if (y > 14) k.tree(x, z, y + 1, { h: 3 + Math.floor(rand(x, side, 109) * 2), r: 2, log: B.ACACIA_LOG, leaves: B.ACACIA_LEAVES }); }
  // the road: wheel ruts and stones at its edges (flush)
  for (let x = -96; x <= 95; x++) for (let z = -48; z <= 47; z++) { const s = z + .5 - mid(x + .5), a = Math.abs(s); if (a > 6 || get(x, Y, z) === B.AIR) continue; const q = rand(x, z, 110); if (Math.abs(a - 1.6) < .5) put(x, Y, z, q < .7 ? B.COARSE_DIRT : B.PACKED_MUD); else if (a > 4.6 && q < .4) put(x, Y, z, pick([B.GRAVEL, B.COBBLESTONE, B.TERRACOTTA], q * 2.5)); }
}
