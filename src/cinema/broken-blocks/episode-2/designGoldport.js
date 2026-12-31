// Goldport after Gemini's designs 02-05 (design.js says what this layer is): the front gate and the parade square, the avenue and the
// plaza, the Gilded Throne Hall with its two wings and terrace, the quay with the lighthouse, the ships and Florin's villa. It goes over
// the finished city (sets.js goldport; episode 1's qi for the quay) and leaves every floor, doorway, stair and room where it was.
import { BLOCKS as B } from '../../../blocks.js';
import { rand } from '../../claudeStage.js';
import { designKit, MAT, blueTiles } from './design.js';

const G = 4, Y = 3, GOLD = B.GOLD_BLOCK, SQ = B.SMOOTH_QUARTZ, QP = B.QUARTZ_PILLAR, SS = B.SMOOTH_SANDSTONE, CS = B.CUT_SANDSTONE, XS = B.CHISELED_SANDSTONE;
const PALACE_ROOF = { mat: MAT.blue, eave: MAT.warped, mix: blueTiles, hipId: B.WARPED_PLANKS, ridge: GOLD, under: B.DARK_OAK_PLANKS };

/** A cloth of wool blocks on a wall, tapering at its foot: main colour, a gold edge at its top and foot. */
function cloth(k, cells, y0, y1, main, trim, facing) {
  for (const [x, z, edge] of cells) for (let y = y0 + (edge ? 1 : 0); y <= y1; y++) if (k.get(x, y, z) === B.AIR) k.put(x, y, z, y === y1 || y === y0 + 1 ? trim : main);
}

export function designGoldport(stage) {
  const k = designKit(stage, [4528, 0]);
  gate(k); square(k); streets(k); palace(k); terrace(k);
}

// ------------------------------------------------------------------ the front gate and the west wall
function gate(k) {
  const { put, fill, stair, slab, roof, brackets, soft, get, brazier } = k;
  // the walls: a battered foot, pilasters with blind arches between them, a corbelled walk, merlons with caps, fires on the walk
  const inTower = z => z >= 19 && z <= 45;
  for (let z = -52; z <= 116; z++) { if (inTower(z)) continue;
    for (const [x, f] of [[-169, 'east'], [-165, 'west']]) {
      const pil = ((z % 8) + 8) % 8;
      if (pil === 0) { fill(x, G, z, x, 11, z, CS); put(x, G, z, XS); put(x, 11, z, XS); }
      else { stair(x, G, z, B.SANDSTONE_STAIRS, f); if (pil === 1) stair(x, 10, z, B.SMOOTH_SANDSTONE_STAIRS, 'north', 'top'); if (pil === 7) stair(x, 10, z, B.SMOOTH_SANDSTONE_STAIRS, 'south', 'top'); put(x, 11, z, SS); }
      stair(x, 12, z, B.SMOOTH_SANDSTONE_STAIRS, f, 'top'); slab(x, 13, z, B.SMOOTH_SANDSTONE_SLAB);
    }
    put(-168, 14, z, ((z % 4) + 4) % 4 < 2 ? CS : B.AIR); if (((z % 4) + 4) % 4 < 2) put(-168, 15, z, B.SMOOTH_SANDSTONE_SLAB);
    if (((z % 16) + 16) % 16 === 8) brazier(-166, 14, z);
  }
  for (const [z0, f, zi] of [[-53, 'north', -56], [117, 'south', 120]]) for (let x = -164; x <= 38; x++) { // the north and south walls' inner faces
    if (x % 8 === 0) { fill(x, G, z0, x, 11, z0, CS); put(x, 11, z0, XS); } else stair(x, G, z0, B.SANDSTONE_STAIRS, f);
    stair(x, 12, z0, B.SMOOTH_SANDSTONE_STAIRS, f, 'top'); put(x, 14, zi, x % 4 === 0 || (x + 400) % 4 === 1 ? CS : B.AIR);
  }
  // the two towers: a stepped foot, string courses, slits, long cloths of the realm, brackets, and hipped roofs turned up at the corners
  for (const [z0, z1] of [[21, 27], [37, 43]]) {
    k.each(-171, 14, z0, -163, 20, z1, (x, y, z) => { if (y >= 18) put(x, y, z, y === 20 ? SS : CS); });
    k.ring(-172, z0 - 1, -162, z1 + 1, G, (x, z, f) => { if (z > 27 && z < 37) return; if (x === -172 || x === -162 || z === z0 - 1 || z === z1 + 1) { const c = (x === -172 || x === -162) && (z === z0 - 1 || z === z1 + 1); if (get(x, G, z) === B.AIR || !c) { put(x, G, z, CS); stair(x, G + 1, z, B.SANDSTONE_STAIRS, f); } } });
    for (const y of [9, 17]) k.ring(-171, z0, -163, z1, y, y === 9 ? XS : B.CHISELED_SANDSTONE);
    for (const [x, z] of [[-171, z0], [-163, z0], [-171, z1], [-163, z1]]) fill(x, G, z, x, 20, z, SS);
    for (const x of [-171, -163]) for (const z of [z0 + 1, z1 - 1]) fill(x, 18, z, x, 19, z, B.GLASS_PANE);
    for (const x of [-169, -167, -165]) for (const z of [z0, z1]) if (z !== 27 && z !== 37) fill(x, 18, z, x, 19, z, B.GLASS_PANE);
    const m = (z0 + z1) / 2;
    for (const x of [-172, -162]) { cloth(k, [[x, m - 1, 1], [x, m], [x, m + 1, 1]], 8, 16, B.LIGHT_BLUE_WOOL, B.YELLOW_WOOL); for (const y of [12, 13]) put(x, y, m, B.YELLOW_WOOL); }
    fill(-171, 21, z0, -163, 21, z1, B.SPRUCE_PLANKS);
    brackets(-171, z0, -163, z1, 20, B.SPRUCE_STAIRS);
    roof(-171, z0, -163, z1, 21, { ...PALACE_ROOF, oh: 2, along: 'x', hip: 2, profile: 'sttb', gable: SS, finial: [GOLD, B.LIGHTNING_ROD], ends: false });
  }
  // over the gate: a lower gatehouse between the towers, the realm's anchor in gold on both its faces, a roof of its own
  fill(-169, 13, 28, -165, 17, 36, SS); fill(-168, 14, 29, -166, 16, 35, B.AIR);
  for (const x of [-169, -165]) {
    for (let z = 28; z <= 36; z++) { put(x, 13, z, CS); put(x, 17, z, z % 2 ? XS : CS); }
    fill(x, 13, 29, x, 17, 35, B.BLUE_CONCRETE); for (const [y, zs] of [[17, [32]], [16, [31, 32, 33]], [15, [32]], [14, [30, 32, 34]], [13, [31, 32, 33]]]) for (const z of zs) put(x, y, z, GOLD);
    for (const z of [28, 36]) fill(x, 13, z, x, 17, z, CS);
  }
  fill(-169, 18, 28, -165, 18, 36, B.SPRUCE_PLANKS);
  roof(-169, 28, -165, 36, 18, { ...PALACE_ROOF, oh: 2, ohEnd: 0, along: 'z', hip: -1, profile: 'stt', gable: SS, up: false, ends: false });
  for (let z = 28; z <= 36; z++) for (const [x, f] of [[-170, 'east'], [-164, 'west']]) if (get(x, 17, z) === B.AIR) stair(x, 17, z, B.SPRUCE_STAIRS, f, 'top');
  for (let x = -168; x <= -166; x++) for (let z = 30; z <= 34; z++) put(x, 12, z, XS);                       // (the gilded lintel keeps its gold at both ends)
  // the opening: its head rounded, the iron portcullis drawn up in it
  for (let x = -168; x <= -166; x++) { stair(x, 11, 29, B.SMOOTH_SANDSTONE_STAIRS, 'north', 'top'); stair(x, 11, 35, B.SMOOTH_SANDSTONE_STAIRS, 'south', 'top'); }
  for (let z = 30; z <= 34; z++) put(-167, 11, z, B.IRON_BARS);
}

// ------------------------------------------------------------------ the parade square
function square(k) {
  const { put, fill, stair, slab, brazier, awning, goods, soft, get } = k;
  // the paving, flush as it was: bands of pale stone round panels of andesite, the road from the gate, a great compass star at the middle
  for (let x = -162; x <= -74; x++) for (let z = -50; z <= 114; z++) {
    const u = (((x + 118) % 12) + 12) % 12, v = (((z - 32) % 12) + 12) % 12, m = Math.abs(u - 6) + Math.abs(v - 6);
    let id = u === 0 || v === 0 ? SS : u === 1 || u === 11 || v === 1 || v === 11 ? B.STONE_BRICKS : m <= 1 ? CS : m <= 3 ? B.SMOOTH_STONE : B.POLISHED_ANDESITE;
    if (Math.abs(z - 32) <= 4) id = Math.abs(z - 32) === 4 ? CS : Math.abs(z - 32) === 3 ? B.BLUE_TERRACOTTA : (x + z) % 2 ? SS : B.SANDSTONE;
    const dx = x + 118, dz = z - 32, r = Math.hypot(dx, dz), a = Math.atan2(dz, dx);
    if (r <= 17.5) { const p4 = Math.abs(Math.cos(2 * a)), p8 = Math.abs(Math.sin(2 * a)), long = 15 * Math.pow(p4, 5), short = 10 * Math.pow(p8, 5);
      id = r > 16.3 ? CS : r > 15.2 ? B.BLUE_TERRACOTTA : r < 2.3 ? B.YELLOW_TERRACOTTA : r < long + 2.4 ? ((Math.floor((a + Math.PI) / (Math.PI / 4)) % 2) ? B.BLUE_CONCRETE : B.LIGHT_BLUE_TERRACOTTA) : r < short + 2.4 ? CS : SS; }
    put(x, Y, z, id);
  }
  // the command dais north of the road: two steps, four war drums, the standards of Qi and of the Emperor
  const [dx, dz] = [-148, 6];
  fill(dx - 5, G, dz - 4, dx + 5, G, dz + 4, SS); k.ring(dx - 6, dz - 5, dx + 6, dz + 5, G, (x, z, f) => stair(x, G, z, B.SMOOTH_SANDSTONE_STAIRS, f));
  fill(dx - 3, G + 1, dz - 3, dx + 3, G + 1, dz + 1, CS); for (let x = dx - 3; x <= dx + 3; x++) stair(x, G + 1, dz + 2, B.SMOOTH_SANDSTONE_STAIRS, 'north');
  for (const [x, c, t] of [[dx - 3, B.LIGHT_BLUE_WOOL, B.YELLOW_WOOL], [dx + 3, B.RED_WOOL, B.YELLOW_WOOL]]) { fill(x, G + 2, dz - 3, x, G + 10, dz - 3, B.STRIPPED_SPRUCE_LOG); put(x, G + 11, dz - 3, GOLD); for (let y = G + 5; y <= G + 10; y++) for (const o of [1, 2]) if (y > G + 5 || o === 1) put(x + (x < dx ? -o : o), y, dz - 3, y === G + 10 || y === G + 6 ? t : c); }
  for (const x of [dx - 5, dx - 4 + 8 + 1]) brazier(x, G + 1, dz + 4);
  for (const x of [dx - 9, dx - 8 + 16 + 1]) for (const z of [dz - 1, dz + 3]) { put(x, G, z, B.DARK_OAK_PLANKS); put(x, G + 1, z, B.RED_TERRACOTTA); put(x, G + 2, z, B.WHITE_CARPET); }
  // fires on stone posts round the square, sheds of arms and stores along the west wall
  for (const [x, z] of [[-156, 20], [-156, 44], [-80, 20], [-80, 44], [-118, -20], [-118, 100], [-150, -30], [-150, 100]]) { fill(x, G, z, x, G + 1, z, CS); brazier(x, G + 2, z, null); }
  for (const [z0, z1] of [[49, 63], [-14, 0], [73, 87]]) {
    for (let z = z0; z <= z1; z += 7) fill(-161, G, z, -161, G + 3, z, B.STRIPPED_SPRUCE_LOG);
    for (let z = z0 - 1; z <= z1 + 1; z++) { stair(-164, G + 5, z, MAT.blue.stairs, 'west'); slab(-163, G + 5, z, MAT.blue.slab); stair(-162, G + 4, z, MAT.blue.stairs, 'west'); slab(-161, G + 4, z, MAT.warped.slab); soft(-160, G + 3, z, B.AIR); }
    for (let z = z0 + 1; z < z1; z++) { const r = rand(z, 5, 31); if (r < .3) goods([[-164, z, 1 + (r < .15 ? 1 : 0)]], G); else if (r < .5) put(-164, G, z, B.TARGET); else if (r < .62) put(-164, G, z, B.ANVIL ?? B.BARREL); }
  }
}

// ------------------------------------------------------------------ the avenue and the plaza
function streets(k) {
  const { put, fill, lamp, goods, soft, get, slab } = k;
  for (let x = -73; x <= -53; x++) for (let z = 24; z <= 40; z++) {
    const d = Math.abs(z - 32); if (get(x, Y, z) === B.MUD) continue;
    put(x, Y, z, d === 8 ? CS : d === 7 ? B.SMOOTH_STONE : d === 5 ? B.CHISELED_STONE_BRICKS : rand(x, z, 41) < .12 ? B.CRACKED_STONE_BRICKS : rand(x, z, 42) < .14 ? B.ANDESITE : (x + z) % 5 === 0 ? B.POLISHED_ANDESITE : B.STONE_BRICKS);
  }
  for (let x = -52; x <= -30; x++) for (let z = 8; z <= 56; z++) { // the plaza: rings, and a compass rose where the ring was
    const dx = x + 41, dz = z - 32, r = Math.hypot(dx, dz), a = Math.atan2(dz, dx); let id = (x + z) % 6 === 0 ? B.POLISHED_ANDESITE : B.STONE_BRICKS;
    if (x === -52 || x === -30 || z === 8 || z === 56) id = CS;
    if (r >= 8.6 && r <= 10.4) id = r > 9.5 ? CS : B.BLUE_TERRACOTTA; else if (r < 8.6) { const s4 = 8 * Math.pow(Math.abs(Math.cos(2 * a)), 4), s8 = 5 * Math.pow(Math.abs(Math.sin(2 * a)), 4); id = r < 1.5 ? B.YELLOW_TERRACOTTA : r < s4 + 1 ? (Math.floor((a + Math.PI) / (Math.PI / 4)) % 2 ? B.BLUE_CONCRETE : B.LIGHT_BLUE_TERRACOTTA) : r < s8 + 1 ? B.YELLOW_TERRACOTTA : SS; }
    put(x, Y, z, id);
  }
  for (let x = -52; x <= -30; x += 8) for (const z of [8, 56]) lamp(x, z, G);
  lamp(-56, 27, G); lamp(-66, 38, G);
  for (const z of [16, 48]) for (const x of [-52, -30]) lamp(x, z, G);
  for (const [fx, fz] of [[-34, 18]]) { // a small fountain at the plaza's north-east
    k.ring(fx - 2, fz - 2, fx + 2, fz + 2, G, (x, z) => { const c = Math.abs(x - fx) === 2 && Math.abs(z - fz) === 2; put(x, G, z, c ? XS : CS); });
    fill(fx - 1, G, fz - 1, fx + 1, G, fz + 1, B.WATER); fill(fx, G, fz, fx, G + 2, fz, B.PRISMARINE_BRICKS); put(fx, G + 3, fz, B.PRISMARINE_WALL); put(fx, G + 4, fz, GOLD);
  }
  goods([[-73, 23, 2], [-70, 23], [-61, 23, 2], [-60, 23], [-72, 41], [-71, 41, 2], [-62, 41], [-50, 7, 2], [-49, 7], [-33, 57, 2], [-32, 57]], G);
  for (const [x, z] of [[-65, 23], [-57, 23], [-67, 41], [-57, 41], [-44, 7], [-38, 7]]) if (get(x, G, z) === B.AIR && get(x, Y, z) !== B.AIR) { put(x, G, z, B.TERRACOTTA); soft(x, G + 1, z, B.FLOWERING_AZALEA_LEAVES); }
}

// ------------------------------------------------------------------ the Gilded Throne Hall, the war room, the treasury
function palace(k) {
  const { put, fill, stair, slab, roof, brackets, get, soft, ring, goods } = k;
  // the hall's roof in two tiers: a skirt round its walls, a clerestory with gold fretwork, and the great hip-and-gable roof over it
  fill(-22, 17, 14, 22, 28, 50, B.AIR);
  fill(-18, 17, 18, 18, 17, 46, SQ);
  brackets(-18, 18, 18, 46, 16, B.DARK_OAK_STAIRS);
  ring(-18, 18, 18, 46, 16, (x, z) => put(x, 16, z, (x + z) % 2 ? B.DARK_OAK_PLANKS : B.PRISMARINE_BRICKS));
  roof(-18, 18, 18, 46, 17, { ...PALACE_ROOF, oh: 3, hip: Infinity, profile: 'stst', rings: 6, hipId: GOLD, fat: true });
  const [X0, X1, Z0, Z1] = [-15, 15, 21, 43];
  fill(X0, 18, Z0, X1, 23, Z1, B.AIR);
  ring(X0, Z0, X1, Z1, 18, (x, z) => {
    const a = z === Z0 || z === Z1 ? x - X0 : z - Z0, n = z === Z0 || z === Z1 ? X1 - X0 : Z1 - Z0, pil = a % 5 === 0 || a === n || (n === 22 && a === 11);
    for (let y = 18; y <= 23; y++) put(x, y, z, pil ? QP : y >= 20 && y <= 21 ? B.LIGHT_BLUE_STAINED_GLASS : y === 22 ? (a % 2 ? GOLD : B.DARK_OAK_PLANKS) : y === 23 ? B.DARK_OAK_PLANKS : SQ);
  });
  brackets(X0, Z0, X1, Z1, 23, B.DARK_OAK_STAIRS);
  fill(X0, 24, Z0, X1, 24, Z1, B.DARK_OAK_PLANKS);
  roof(X0, Z0, X1, Z1, 24, { ...PALACE_ROOF, oh: 3, along: 'x', hip: 4, profile: 'stststststt', hipId: GOLD, fat: true, gable: (x, y, z, i, last) => (i >= last - 1 || y === 28 ? GOLD : SQ), finial: [GOLD, GOLD, B.LIGHTNING_ROD] });
  // the west front: pilasters and hangings, a gilded frame round the great door, a columned porch each side of it and a canopy over it
  for (const z of [18, 24, 40, 46]) { fill(-19, 6, z, -19, 15, z, QP); put(-19, 6, z, B.CHISELED_QUARTZ_BLOCK); }
  for (const z of [28, 36]) { fill(-19, 6, z, -19, 12, z, QP); put(-19, 6, z, GOLD); put(-19, 12, z, GOLD); }
  for (const [z0, z1] of [[18, 25], [39, 46]]) {
    for (const z of z0 === 18 ? [18, 21, 25] : [39, 43, 46]) { if (z === 25) continue; fill(-22, 6, z, -22, 9, z, QP); put(-22, 6, z, B.CHISELED_QUARTZ_BLOCK); }
    for (let z = z0; z <= z1; z++) { put(-22, 10, z, (z - z0) % 3 === 0 ? GOLD : B.DARK_OAK_PLANKS); for (let x = -21; x <= -19; x++) put(x, 11, z, B.SPRUCE_PLANKS); }
    for (let z = z0 - 1; z <= z1 + 1; z++) { slab(-24, 11, z, MAT.warped.slab); stair(-23, 11, z, MAT.blue.stairs, 'east'); slab(-22, 12, z, MAT.blue.slab); stair(-21, 12, z, MAT.blue.stairs, 'east'); put(-20, 12, z, MAT.blue.block); put(-19, 12, z, get(-19, 12, z) === QP ? QP : GOLD); soft(-22, 11, z, B.DARK_OAK_PLANKS); }
    for (const z of [z0 + 1, z1 - 1]) for (let y = 7; y <= 10; y++) put(-19, y, z, y === 10 || y === 7 ? B.YELLOW_WOOL : B.LIGHT_BLUE_WOOL);
  }
  for (const z of [28, 36]) { fill(-22, 6, z, -22, 12, z, QP); put(-22, 6, z, B.CHISELED_QUARTZ_BLOCK); put(-22, 12, z, GOLD); }
  for (let x = -22; x <= -19; x++) for (let z = 28; z <= 36; z++) if (x === -22 || z === 28 || z === 36) put(x, 13, z, x === -22 && z % 2 ? GOLD : B.DARK_OAK_PLANKS);
  fill(-21, 13, 29, -19, 13, 35, B.SPRUCE_PLANKS);
  roof(-22, 28, -19, 36, 14, { ...PALACE_ROOF, oh: 1, ohEnd: 1, along: 'x', hip: -1, profile: 'st', gable: (x, y, z) => (z === 32 ? GOLD : SQ), up: false, ends: false });
  // the sea front: the side doors framed, pilasters, cloths between the high windows
  for (const z of [18, 24, 30, 34, 40, 46]) { fill(19, 6, z, 19, 15, z, QP); put(19, 6, z, B.CHISELED_QUARTZ_BLOCK); }
  for (const z of [29, 32, 35]) for (let y = 8; y <= 13; y++) soft(19, y, z, y === 13 || y === 9 ? B.YELLOW_WOOL : B.LIGHT_BLUE_WOOL);
  // the wings: brackets, a hipped roof each, clear of the hall's high windows; the treasury's with a barred lantern on top
  for (const [z0, z1, za, zb, m] of [[4, 18, 4, 14, 1], [46, 60, 50, 60, -1]]) {
    const far = m === 1 ? z0 : z1; for (let x = -14; x <= 10; x++) put(x, 13, far, B.AIR);
    for (let x = -14; x <= 10; x++) if (get(x, 11, far - m) === B.AIR) stair(x, 11, far - m, B.DARK_OAK_STAIRS, m === 1 ? 'south' : 'north', 'top');
    for (const [x, f] of [[-15, 'east'], [11, 'west']]) for (let z = z0; z <= z1; z++) if (get(x, 11, z) === B.AIR && Math.abs(z - 32) > 17) stair(x, 11, z, B.DARK_OAK_STAIRS, f, 'top');
    ring(-14, z0, 10, z1, 12, (x, z) => { if (z === (m === 1 ? z1 : z0)) return; put(x, 12, z, (x + z) % 2 ? GOLD : B.PRISMARINE_BRICKS); });
    fill(-14, 13, za, 10, 13, zb, B.DARK_OAK_PLANKS);
    roof(-14, za, 10, zb, 13, { ...PALACE_ROOF, oh: 1, hip: 2, profile: 'stst', gable: SQ });
    for (const x of [-14, -8, 4, 10]) { const z = far - m; if (get(x, 6, z) === B.AIR) { fill(x, 6, z, x, 10, z, QP); put(x, 6, z, B.CHISELED_QUARTZ_BLOCK); } }
  }
  for (const x of [-11, -7, 3, 7]) for (const y of [9, 10]) soft(x, y, 3, y === 10 ? B.YELLOW_WOOL : B.LIGHT_BLUE_WOOL);       // pennants over the war room's windows
  for (const x of [-10, -4, 2, 8]) fill(x, 10, 61, x, 11, 61, B.IRON_BARS);                                                      // the treasury's windows barred
  { // the treasury's strong door (shut, on its outer wall) and its stacks under a lean-to
    for (let x = -3; x <= 1; x++) for (let y = 6; y <= 9; y++) if (x !== -4) put(x, y, 61, x === -3 || x === 1 || y === 9 ? B.POLISHED_DEEPSLATE : B.IRON_BLOCK); put(0, 7, 61, GOLD);
    for (const x of [-13, -8]) fill(x, 6, 64, x, 8, 64, B.STRIPPED_DARK_OAK_LOG);
    for (let x = -14; x <= -7; x++) { stair(x, 9, 62, MAT.blue.stairs, 'north'); slab(x, 9, 63, MAT.blue.slab); slab(x, 8, 64, MAT.warped.slab, true); }
    for (const [x, z, id, n] of [[-13, 62, B.CHEST, 1], [-12, 62, GOLD, 2], [-11, 62, B.EMERALD_BLOCK, 1], [-10, 62, B.BARREL, 2], [-9, 62, B.CHEST, 1], [-11, 63, GOLD, 1], [-9, 63, B.BARREL, 1]]) for (let i = 0; i < n; i++) soft(x, 6 + i, z, id);
  }
}

// ------------------------------------------------------------------ the terrace round it
function terrace(k) {
  const { put, fill, get, soft, slab, cypress, ring, swap, brazier } = k;
  // its face dressed: a smooth plinth, a course of gold tile under the coping; the steps in smooth quartz (the same steps)
  ring(-24, -6, 28, 70, 4, (x, z) => { if ((z >= 22 && z <= 42) && (x === -24 || x === 28)) return; put(x, 4, z, (x + z) % 6 === 0 ? QP : SQ); put(x, 5, z, (x + z) % 6 === 0 ? GOLD : SQ); });
  swap(-28, 4, 22, -25, 5, 42, B.QUARTZ_SLAB, B.SMOOTH_QUARTZ_SLAB); swap(-28, 4, 22, -25, 5, 42, B.QUARTZ_BLOCK, SQ);
  // the floor laid in a pattern (flush)
  for (let x = -24; x <= 28; x++) for (let z = -6; z <= 70; z++) if (get(x, 5, z) === SQ && get(x, 6, z) !== SQ && !(x >= -18 && x <= 18 && z >= 4 && z <= 60)) if ((x + 2) % 6 === 0 || (z + 4) % 6 === 0) put(x, 5, z, B.QUARTZ_BRICKS);
  // the balustrade on every side but at the steps, fires at the steps' heads
  const rail = (x, z, n) => { if (get(x, 6, z) === B.AIR || x === 28) { put(x, 6, z, n % 5 === 0 ? QP : B.SMOOTH_QUARTZ_SLAB); if (n % 5 === 0) slab(x, 7, z, B.SMOOTH_QUARTZ_SLAB); else put(x, 7, z, B.AIR); } };
  for (let z = -6; z <= 70; z++) if (z < 21 || z > 43) { rail(28, z, z + 6); rail(-24, z, z + 6); } for (let x = -23; x <= 27; x++) { rail(x, -6, x + 24); rail(x, 70, x + 24); }
  for (const [x, z] of [[-24, 21], [-24, 43], [28, 21], [28, 43]]) { put(x, 6, z, B.CHISELED_QUARTZ_BLOCK); brazier(x, 7, z, null); }
  for (const z of [21, 43]) { fill(-28, 4, z, -25, 4, z, SQ); fill(-26, 5, z, -25, 5, z, SQ); put(-28, 5, z, B.FLOWERING_AZALEA_LEAVES); put(-27, 5, z, B.OAK_LEAVES); fill(29, 4, z, 31, 4, z, SQ); put(31, 5, z, B.FLOWERING_AZALEA_LEAVES); put(30, 5, z, B.OAK_LEAVES); }
  // two pools with lily pads, cypresses in stone tubs, stone lanterns
  for (const [z0, z1] of [[-1, 9], [55, 65]]) { ring(-22, z0, -17, z1, 5, B.QUARTZ_BRICKS); fill(-21, 4, z0 + 1, -18, 4, z1 - 1, B.PRISMARINE_BRICKS); fill(-21, 5, z0 + 1, -18, 5, z1 - 1, B.WATER); for (const [x, z] of [[-20, z0 + 2], [-19, z0 + 5], [-21, z0 + 8]]) put(x, 6, z, B.LILY_PAD); }
  for (const [x, z] of [[-22, 12], [-17, 12], [-22, 52], [-17, 52], [24, -2], [24, 12], [24, 52], [24, 66], [-10, -3], [6, -3], [-10, 67], [6, 67]]) { put(x, 6, z, B.CHISELED_QUARTZ_BLOCK); cypress(x, z, 7, 6); }
  for (const [x, z] of [[-16, 0], [-16, 64], [14, 0], [14, 64], [22, 8], [22, 56]]) { put(x, 6, z, B.DIORITE_WALL); put(x, 7, z, B.LANTERN); slab(x, 8, z, B.SMOOTH_QUARTZ_SLAB); }
}

// ------------------------------------------------------------------ the quay, the ships, the lighthouse, Florin's villa (episode 1's Qi)
export function designQuay(stage) {
  const k = designKit(stage, [4528, 0]), { put, fill, stair, slab, soft, get, awning, ring, roof, brackets, goods, lamp, tree, cypress, brazier } = k;
  // the arcade: feet and capitals, round heads, a gallery behind it with a second row and a railed terrace over both
  for (let z = -4; z <= 72; z += 4) { put(96, G, z, XS); put(96, G + 6, z, XS); fill(90, G, z, 90, G + 7, z, CS); put(90, G, z, XS); put(90, G + 6, z, XS); }
  for (let z = -4; z < 72; z += 4) for (const x of [90, 96]) { stair(x, G + 7, z + 1, B.SMOOTH_SANDSTONE_STAIRS, 'north', 'top'); slab(x, G + 7, z + 2, B.SMOOTH_SANDSTONE_SLAB, true); stair(x, G + 7, z + 3, B.SMOOTH_SANDSTONE_STAIRS, 'south', 'top'); }
  fill(90, G + 8, -4, 96, G + 8, 72, (x, y, z) => (x === 90 || x === 96 ? SS : B.SPRUCE_PLANKS)); fill(90, G + 9, -4, 96, G + 9, 72, (x, y, z) => (x === 96 || x === 90 ? CS : (x + z) % 2 ? SS : B.SANDSTONE));
  for (let z = -4; z <= 72; z++) { for (const x of [90, 96]) put(x, G + 10, z, z % 4 === 0 ? CS : B.SANDSTONE_WALL); if (z % 4 === 0) { slab(96, G + 11, z, B.SMOOTH_SANDSTONE_SLAB); slab(90, G + 11, z, B.SMOOTH_SANDSTONE_SLAB); } if (get(97, G + 8, z) === B.AIR) stair(97, G + 8, z, B.SMOOTH_SANDSTONE_STAIRS, 'west', 'top'); }
  for (let x = 90; x <= 95; x++) for (let z = -4; z <= 72; z++) put(x, Y, z, (x + z) % 7 === 0 ? CS : SS);
  // pavilions on the terrace, and awnings over the quay's stalls between the cloths
  for (const zc of [6, 32, 62]) { for (const [x, z] of [[91, zc - 3], [95, zc - 3], [91, zc + 3], [95, zc + 3]]) fill(x, G + 10, z, x, G + 12, z, B.STRIPPED_SPRUCE_LOG); fill(91, G + 13, zc - 3, 95, G + 13, zc + 3, B.SPRUCE_PLANKS); roof(91, zc - 3, 95, zc + 3, G + 13, { ...PALACE_ROOF, oh: 1, hip: 1, profile: 'stt', gable: SS, ends: false }); }
  for (const [z, c] of [[-3, 0], [5, 1], [13, 2], [21, 0], [29, 1], [37, 2], [61, 1], [69, 0]]) awning(z, z + 2, 96, G + 4, 'east', [[MAT.blueWool, MAT.yellowWool], [MAT.lightWool, MAT.whiteWool], [MAT.yellowWool, MAT.whiteWool]][c]);
  goods([[95, -2, 2], [95, -1], [94, 6, 2], [95, 7], [95, 14, 2], [94, 15], [95, 23], [95, 30, 2], [95, 31], [94, 38, 2], [95, 39, 1], [95, 63, 2], [94, 62], [95, 70, 2], [102, 4, 2], [101, 4], [102, 5], [102, 71, 2], [101, 71], [102, 72]], G);
  for (const [z, h] of [[-5, 3], [-4, 2]]) for (let i = 0; i < h; i++) for (let x = 98; x <= 101; x++) put(x, G + i, z, B.STRIPPED_SPRUCE_WOOD);
  // the piers: posts in the water either side, and the lamps
  for (const pz of [16, 46]) { for (let x = 105; x <= 120; x += 3) for (const z of [pz - 1, pz + 3]) fill(x, 0, z, x, G, z, B.DARK_OAK_LOG); for (let x = 104; x <= 120; x++) for (let z = pz; z <= pz + 2; z++) put(x, Y, z, z === pz + 1 ? SS : (x % 2 ? CS : SS)); lamp(118, pz, G); }
  // two wooden cranes at the water's edge
  const crane = (x, z, d) => { fill(x, G, z, x, G + 8, z, B.DARK_OAK_LOG); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (get(x + a, G, z + b) === B.AIR) stair(x + a, G, z + b, B.DARK_OAK_STAIRS, a === 1 ? 'west' : a === -1 ? 'east' : b === 1 ? 'north' : 'south'); for (let i = -2; i <= 6; i++) put(x + i, G + 9, z, B.DARK_OAK_PLANKS); put(x - 2, G + 8, z, B.STONE); put(x + 1, G + 8, z, B.DARK_OAK_PLANKS); stair(x + 2, G + 8, z, B.DARK_OAK_STAIRS, 'west', 'top'); for (let y = G + 5; y <= G + 8; y++) put(x + 6, y, z, B.CHAIN); put(x + 6, G + 4, z, d); };
  crane(101, 10, B.BARREL); crane(101, 74, B.SPRUCE_PLANKS);
  junk(k, 104, 7, 1); junk(k, 109, 61, 2); lighthouse(k); villa(k);
}

/** A junk lying along x from its stern at x0, its middle at z: a dark hull that swells and rises at both ends, two striped sails with spars. */
function junk(k, x0, z, seed) {
  const { put, soft, stair, slab, fill } = k, L = 18, H = B.SPRUCE_PLANKS, D = B.DARK_OAK_PLANKS;
  for (let i = 0; i <= L; i++) {
    const x = x0 + 3 + i, half = i < 2 ? 1 : i > L - 2 ? 0 : i > L - 5 ? 1 : 2, up = i < 4 ? 2 : i > L - 3 ? 2 : i > L - 6 ? 1 : 0;
    for (let w = -half; w <= half; w++) { put(x, 1, z + w, Math.abs(w) === half && half > 0 ? B.AIR : D); put(x, 2, z + w, D); put(x, 3, z + w, H); for (let y = 4; y <= 3 + up; y++) put(x, y, z + w, Math.abs(w) === half || i === 0 || i === L ? (y === 4 ? D : B.RED_TERRACOTTA) : H); }
    if (half) for (const w of [-half, half]) put(x, 4 + up, z + w, up ? B.DARK_OAK_FENCE : D); if (i === 0) for (let w = -half; w <= half; w++) put(x, 6, z + w, D); if (i === L) { put(x, 6, z, D); put(x + 1, 6, z, D); put(x + 1, 7, z, GOLD); }
  }
  for (const [mx, h, w] of [[x0 + 8, 13, 4], [x0 + 15, 10, 3]]) {
    fill(mx, 4, z, mx, 4 + h, z, B.STRIPPED_SPRUCE_LOG); put(mx, 5 + h, z, seed === 1 ? B.YELLOW_WOOL : B.LIGHT_BLUE_WOOL);
    for (let y = 7; y <= 3 + h; y++) { const s = (y - 7) % 3, ww = y >= 2 + h ? w - 2 : y >= h - 1 ? w - 1 : w; for (let a = -ww; a <= ww; a++) put(mx + 1, y, z + a, s === 2 ? D : Math.floor((y - 7) / 3) % 2 ? B.YELLOW_WOOL : B.LIGHT_BLUE_WOOL); }
  }
  put(x0 + 11, 4, z - 1, B.BARREL); put(x0 + 11, 4, z + 1, B.CHEST); put(x0 + 12, 4, z + 1, B.BARREL); put(x0 + 4, 6, z, B.LANTERN);
}

/** The lighthouse on its rock: eight-sided and tapering, banded, a gilded gallery round a lit lamp room under a prismarine cupola. */
function lighthouse(k) {
  const { put, fill, slab, get, soft } = k, [cx, cz] = [114, 26];
  fill(cx - 3, G, cz - 3, cx + 3, G + 20, cz + 3, B.AIR);
  for (let dx = -8; dx <= 8; dx++) for (let dz = -7; dz <= 8; dz++) { // the rock it stands on
    const r = Math.hypot(dx, dz) + 1.6 * Math.sin(dx * .9 + dz * .6) + rand(cx + dx, cz + dz, 51), top = r < 4.6 ? 4 : r < 6 ? 3 : r < 7.4 ? 2 : r < 8.4 ? 1 : -1; if (top < 0) continue;
    for (let y = 0; y <= top; y++) put(cx + dx, y, cz + dz, y === top && top >= 3 ? (rand(dx, dz, 52) < .6 ? B.GRASS : B.MOSS_BLOCK) : [B.STONE, B.ANDESITE, B.MOSSY_COBBLESTONE, B.STONE][Math.floor(rand(cx + dx, cz + dz + y, 53) * 4)]);
    if (top === 4 && r > 3.9 && rand(dx, dz, 54) < .4) soft(cx + dx, 5, cz + dz, rand(dx, dz, 55) < .5 ? B.SHORT_GRASS : B.OAK_LEAVES);
  }
  const oct = (r, y0, y1, id, hollow = false) => { for (let dx = -Math.ceil(r); dx <= r; dx++) for (let dz = -Math.ceil(r); dz <= r; dz++) { const e = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) / 1.4); if (e > r) continue; const rim = Math.max(Math.abs(dx) + 1, Math.abs(dz) + 1, (Math.abs(dx) + Math.abs(dz) + 1) / 1.4) > r; if (hollow && !rim) continue; for (let y = y0; y <= y1; y++) put(cx + dx, y, cz + dz, typeof id === 'function' ? id(dx, y, dz, rim) : id); } };
  const shaft = (dx, y) => (Math.floor((y - 5) / 4) % 2 ? SQ : SS);
  oct(4, 5, 6, (dx, y) => (y === 5 ? CS : SS)); oct(3.6, 7, 12, shaft); oct(3, 13, 20, shaft);
  for (const [y, r] of [[8, 3], [15, 3], [18, 3]]) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { put(cx + a * r, y, cz + b * r, B.LIGHT_BLUE_STAINED_GLASS); put(cx + a * r, y + 1, cz + b * r, B.LIGHT_BLUE_STAINED_GLASS); }
  for (let y = 5; y <= 7; y++) for (let z = 0; z <= 0; z++) put(cx - 4 + (y > 6 ? 1 : 0), y, cz, y < 7 ? B.DARK_OAK_PLANKS : XS);
  oct(4, 21, 21, (dx, y, dz, rim) => (rim ? GOLD : CS)); oct(4, 22, 22, B.PRISMARINE_WALL, true);
  oct(2.2, 22, 24, (dx, y, dz) => (Math.abs(dx) === 2 && Math.abs(dz) === 1 || Math.abs(dz) === 2 && Math.abs(dx) === 1 ? GOLD : B.GLASS), true); fill(cx, 22, cz, cx, 24, cz, B.SEA_LANTERN);
  oct(3, 25, 25, (dx, y, dz, rim) => (rim ? B.PRISMARINE_BRICKS : GOLD)); oct(2.3, 26, 26, B.DARK_PRISMARINE); oct(2, 27, 27, B.PRISMARINE_BRICKS); oct(1, 28, 28, B.DARK_PRISMARINE); put(cx, 29, cz, GOLD); put(cx, 30, cz, B.LIGHTNING_ROD);
}

/** Florin's villa: his rooms as they were, under a tiled roof with a small upper storey, a balcony, a walled garden. */
function villa(k) {
  const { put, fill, stair, slab, roof, brackets, ring, get, soft, goods, tree, cypress } = k, [x0, z0, x1, z1] = [85, 73, 95, 83];
  fill(x0 - 1, G + 5, z0 - 1, x1 + 1, G + 14, z1 + 1, B.AIR);
  fill(x0, G + 5, z0, x1, G + 5, z1, SS);
  for (const [x, z] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) fill(x, G, z, x, G + 3, z, CS);
  brackets(x0, z0, x1, z1, G + 4, B.SPRUCE_STAIRS);
  roof(x0, z0, x1, z1, G + 5, { ...PALACE_ROOF, oh: 1, hip: Infinity, profile: 'stt', rings: 4 });
  fill(88, G + 6, 76, 92, G + 9, 80, SS); fill(89, G + 6, 77, 91, G + 9, 79, B.AIR); ring(88, 76, 92, 80, G + 9, (x, z) => put(x, G + 9, z, (x + z) % 2 ? GOLD : SS));
  for (const [x, z] of [[90, 76], [90, 80], [88, 78], [92, 78]]) fill(x, G + 7, z, x, G + 8, z, B.LIGHT_BLUE_STAINED_GLASS);
  for (const [x, z] of [[88, 76], [92, 76], [88, 80], [92, 80]]) fill(x, G + 6, z, x, G + 9, z, CS);
  roof(88, 76, 92, 80, G + 10, { ...PALACE_ROOF, oh: 1, hip: 1, profile: 'stt', along: 'z', gable: SS, ends: false });
  for (const [x, z] of [[84, 75], [84, 81]]) for (let y = G + 1; y <= G + 3; y++) soft(x, y, z, y === G + 3 ? B.YELLOW_WOOL : B.LIGHT_BLUE_WOOL);
  for (const z of [74, 82]) for (let x = 87; x <= 93; x += 3) { const zo = z === 74 ? 72 : 84; put(x, G, zo, B.TERRACOTTA); soft(x, G + 1, zo, x === 90 ? B.OAK_LEAVES : B.FLOWERING_AZALEA_LEAVES); }
  // the garden west and south of it: a low wall with an iron gate, a path, trees, Florin's emeralds by the wall
  for (let x = 74; x <= 97; x++) for (let z = 70; z <= 94; z++) if (x < x0 - 1 || z > z1 + 1) if (get(x, G, z) === B.AIR && x < 97) put(x, Y, z, Math.abs(z - 78) <= 1 && x < 85 ? ((x + z) % 2 ? SS : CS) : rand(x, z, 56) < .85 ? B.GRASS : B.MOSS_BLOCK);
  ring(74, 70, 96, 94, G, (x, z) => { if (x === 96 && z < 86) return; if (z === 70 && x > 84) return; if (x === 74 && Math.abs(z - 78) <= 1) return; const p = (x + z) % 5 === 0; put(x, G, z, p ? CS : SS); if (p) { put(x, G + 1, z, XS); slab(x, G + 2, z, B.SMOOTH_SANDSTONE_SLAB); } else put(x, G + 1, z, B.IRON_BARS); });
  for (const z of [76, 80]) { fill(74, G, z, 74, G + 3, z, CS); put(74, G + 4, z, GOLD); }
  tree(79, 88, G, { h: 4, r: 2.3 }); tree(91, 90, G, { h: 4, r: 2.4, log: B.CHERRY_LOG, leaves: B.CHERRY_LEAVES }); cypress(77, 73, G, 7); cypress(82, 86, G, 6); cypress(86, 91, G, 6);
  for (let i = 0; i < 26; i++) { const x = 75 + Math.floor(rand(i, 1, 57) * 20), z = 71 + Math.floor(rand(i, 2, 57) * 22); if (get(x, Y, z) === B.GRASS) soft(x, G, z, [B.SHORT_GRASS, B.POPPY, B.CORNFLOWER, B.DANDELION][i % 4]); }
  for (const [x, z, n] of [[76, 84, 1], [76, 85, 2], [77, 85, 1]]) for (let i = 0; i < n; i++) soft(x, G + i, z, B.EMERALD_BLOCK);
}
