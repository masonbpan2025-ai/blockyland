// Trial chambers, from the wiki (https://minecraft.wiki/w/Trial_Chambers and /Structure).
//
// From the pages:
//   * two corridors of four slices each that form an L round an intersection: end room -> corridor -> intersection ->
//     corridor -> atrium -> entrance; "the intersection and the end room always lead to a chamber, while slices have a
//     probability to lead to a hallway"; an encounter in a hallway holds "a single trial spawner and a vault";
//   * the chambers: chamber_1 (a breeze on a tall column), chamber_2 (a column over powder snow), pedestal (three
//     spawners on top), chamber_4 (small, two storeys, two small melee spawners), eruption (a fountain in magma),
//     assembly (covers, a balcony), chamber_8 (four storeys, slow ranged spawners), slanted (ramps);
//     each has one ominous vault and one or more plain ones;
//   * the end room, the atrium and two of the three intersections have an ominous vault; the intersection has beds;
//   * "one mob from each of the following categories is randomly selected for the trial spawners in that trial chamber",
//     and the blocks round a spawner tell which.
//
// The wiki draws none of the pieces block by block, so the shapes are ours, from those descriptions and materials. This
// world is 64 blocks tall with its ground at 25 or so, so a two-storey room is 11 blocks high instead of 20, and the
// whole is turned whichever of eight ways keeps every roof under the ground. Barrels hold nothing in this game, so the
// loot is in chests.

import { LegacyRandom, legacyFromLargeFeatureSeed } from '../random.js';
import { BlockBox } from '../geometry.js';
import { CellCanvas, cellStart, realizeCells } from '../cellStructure.js';

export const CHAMBER_KINDS = ['chamber_1', 'chamber_2', 'pedestal', 'chamber_4', 'eruption', 'assembly', 'chamber_8', 'slanted'];
/** The chambers with a breeze in them: the end room leads to one of these, so no trial chamber is without. */
export const BREEZE_KINDS = ['chamber_1', 'pedestal', 'eruption', 'assembly', 'slanted'];
export const MOB_CATEGORIES = {
  breeze: ['breeze'], melee: ['husk', 'spider', 'zombie'], ranged: ['bogged', 'skeleton', 'stray'], small_melee: ['baby_zombie', 'cave_spider', 'silverfish', 'slime']
};
export const TRIAL_LOOT = {
  entrance: 'minecraft:chests/trial_chambers/entrance', intersection: 'minecraft:chests/trial_chambers/intersection', supply: 'minecraft:chests/trial_chambers/supply',
  intersection_barrel: 'minecraft:chests/trial_chambers/intersection_barrel', corridor: 'minecraft:chests/trial_chambers/corridor', pot: 'minecraft:pots/trial_chambers/corridor'
};
/** The height of a room's upper floor over its lower one, and the lowest the floor may be (the powder snow is under it). */
export const UPPER = 5;
const START_Y = 3;
// The four blocks at a spawner's corners say what comes out of it.
const SURROUND = {
  breeze: ['chiseled_tuff'], husk: ['chiseled_sandstone'], spider: ['stone'], zombie: ['mossy_cobblestone'], bogged: ['bone_block', 'podzol'], skeleton: ['bone_block'],
  stray: ['packed_ice'], baby_zombie: ['cobblestone', 'mossy_cobblestone'], cave_spider: ['stone', 'podzol'], silverfish: ['stone_bricks'], slime: ['moss_block']
};
const DIR = [[1, 0], [0, 1], [-1, 0], [0, -1]];
const NAME = ['east', 'south', 'west', 'north'];
const NEARBY = [[0, 0], [32, 0], [-32, 0], [0, 32], [0, -32], [32, 32], [-32, -32], [32, -32], [-32, 32]];

/** One try at a trial chamber: `turn` the way its first corridor runs, `bend` (1 or -1) the way the second turns off. */
function tryBuild({ seed, x, y: Y, z, turn, bend, ground }) {
  const random = new LegacyRandom(BigInt(seed));
  const pick = (list) => list[random.nextIntBound(list.length)];
  const chance = (p) => random.nextFloat() < p;
  const canvas = new CellCanvas();
  const pieces = [];
  // One mob per category for the whole structure.
  const mobs = Object.fromEntries(Object.entries(MOB_CATEGORIES).map(([k, list]) => [k, pick(list)]));

  // A frame: where a room starts and the way it runs. `f` counts blocks forward, `r` to the right.
  const at = (F, f, r) => [F.x + DIR[F.d][0] * f + DIR[(F.d + 1) % 4][0] * r, F.z + DIR[F.d][1] * f + DIR[(F.d + 1) % 4][1] * r];
  const frame = (F, f, r, d = F.d) => { const [fx, fz] = at(F, f, r); return { x: fx, z: fz, d: ((d % 4) + 4) % 4 }; };
  const set = (F, f, r, by, name, props = null, nbt = null) => { const [bx, bz] = at(F, f, r); canvas.set(bx, by, bz, name, props, nbt); };
  /** A facing given in the room's own terms: 0 forward, 1 right, 2 back, 3 left. */
  const face = (F, way) => NAME[(F.d + way) % 4];
  const fill = (F, f0, f1, r0, r1, by, name, props = null) => { for (let f = f0; f <= f1; f++) for (let r = r0; r <= r1; r++) set(F, f, r, by, name, props); };

  const boxOf = (F, depth, half, y0, y1) => {
    const [ax, az] = at(F, 0, -half), [bx, bz] = at(F, depth - 1, half);
    return new BlockBox(Math.min(ax, bx), y0, Math.min(az, bz), Math.max(ax, bx), y1, Math.max(az, bz));
  };
  const fits = (box) => {
    if (box.minY < 1 || box.maxY > 62 || pieces.some((p) => p.box.intersects(box))) return false;
    if (!ground) return true;
    for (const gx of [box.minX, (box.minX + box.maxX) >> 1, box.maxX]) for (const gz of [box.minZ, (box.minZ + box.maxZ) >> 1, box.maxZ]) if (ground(gx, gz) < box.maxY + 2) return false;
    return true;
  };
  /** A closed room `depth` long, `half` to each side, its floor at `base` and its roof `height` over that; null if there is no place. */
  const room = (F, depth, half, height, kind, { base = Y, under = 0 } = {}) => {
    const box = boxOf(F, depth, half, base - under, base + height);
    if (!fits(box)) return null;
    for (let f = 0; f < depth; f++) for (let r = -half; r <= half; r++) {
      const wall = f === 0 || f === depth - 1 || Math.abs(r) === half, along = f === 0 || f === depth - 1 ? r : f;
      for (let by = base - under; by <= base + height; by++) {
        const h = by - base;
        if (h <= 0 || h === height) set(F, f, r, by, h === height ? (chance(0.08) ? 'chiseled_tuff_bricks' : 'tuff_bricks') : (f + r) % 4 === 0 ? 'tuff_bricks' : 'polished_tuff');
        // Copper pillars every sixth block, a copper band at head height of each storey, tuff between.
        else if (wall) set(F, f, r, by, along % 6 === 0 ? (h % UPPER === 4 ? 'waxed_oxidized_chiseled_copper' : 'waxed_cut_copper') : h % UPPER === 4 ? 'waxed_oxidized_copper' : h === 1 ? 'polished_tuff' : chance(0.07) ? 'chiseled_tuff' : 'tuff_bricks');
        else set(F, f, r, by, 'air');
      }
    }
    pieces.push({ box, kind });
    return { F, depth, half, base, height, kind };
  };
  /** An opening three wide and three high in the wall in front (f = 0) or behind, or at the side. */
  const door = (F, f, r, floor, sideways = false) => {
    for (let a = -1; a <= 1; a++) for (let up = 1; up <= 3; up++) set(F, sideways ? f + a : f, sideways ? r : r + a, floor + up, 'air');
    for (let a = -1; a <= 1; a++) set(F, sideways ? f + a : f, sideways ? r : r + a, floor, 'waxed_cut_copper');
  };
  const bulb = (F, f, r, by) => set(F, f, r, by, 'waxed_copper_bulb', { lit: 'true' });
  /** Stairs up `n` from the floor `from`, the first at (f, r), going `way`, `wide` blocks to the right of that way. */
  const stairs = (F, f, r, way, from, n, wide = 2, name = 'waxed_cut_copper_stairs') => {
    const [uf, ur] = DIR[way], [vf, vr] = DIR[(way + 1) % 4];
    for (let i = 0; i < n; i++) for (let w = 0; w < wide; w++) {
      const sf = f + uf * i + vf * w, sr = r + ur * i + vr * w;
      for (let by = from + 1; by < from + 1 + i; by++) set(F, sf, sr, by, 'tuff_bricks');
      set(F, sf, sr, from + 1 + i, name, { facing: face(F, way), half: 'bottom' });
      for (let up = 2; up <= 4; up++) set(F, sf, sr, from + i + up, 'air');
    }
  };
  const spawner = (F, f, r, by, category, kind = 'normal') => {
    const mob = mobs[category], round = SURROUND[mob];
    set(F, f, r, by, 'trial_spawner', null, { trialSpawner: { mob, kind, category } });
    set(F, f, r, by - 1, 'waxed_copper_block');
    for (const [df, dr] of DIR) set(F, f + df, r + dr, by - 1, 'waxed_chiseled_copper');
    [[1, 1], [-1, -1], [1, -1], [-1, 1]].forEach(([df, dr], i) => {
      const name = round[Math.floor(i / 2) % round.length];
      set(F, f + df, r + dr, by - 1, name);
      if (name === 'podzol') set(F, f + df, r + dr, by, 'red_mushroom');
      else if (mob === 'spider' || mob === 'cave_spider') set(F, f + df, r + dr, by, 'cobweb');
    });
  };
  /** A vault, its front `way`; an ominous one stands between red candles on red glazed terracotta. */
  const vault = (F, f, r, by, way, ominous = false) => {
    set(F, f, r, by, 'vault', { facing: face(F, way), ominous: String(ominous) }, { vault: { ominous } });
    set(F, f, r, by - 1, ominous ? 'red_glazed_terracotta' : 'waxed_chiseled_copper');
    if (!ominous) return;
    const [vf, vr] = DIR[(way + 1) % 4];
    for (const s of [-1, 1]) { set(F, f + vf * s, r + vr * s, by - 1, 'red_glazed_terracotta'); set(F, f + vf * s, r + vr * s, by, 'red_candle', { lit: 'true' }); }
  };
  const chest = (F, f, r, by, way, loot) => set(F, f, r, by, 'chest', { facing: face(F, way) }, { id: 'minecraft:chest', LootTable: TRIAL_LOOT[loot] });
  /** A dispenser in a wall, facing `way` into the room, with its button. */
  const dispenser = (F, f, r, by, way) => {
    const [uf, ur] = DIR[way], [vf, vr] = DIR[(way + 1) % 4];
    set(F, f, r, by, 'dispenser', { facing: face(F, way) }, { id: 'minecraft:dispenser', LootTable: 'minecraft:dispensers/trial_chambers/chamber' });
    set(F, f + vf + uf, r + vr + ur, by, 'oak_button', { facing: face(F, way), face: 'wall' });
  };
  const bed = (F, f, r, by, way, colour = 'red') => {
    const [uf, ur] = DIR[way];
    set(F, f, r, by, `${colour}_bed`, { part: 'foot', facing: face(F, way) });
    set(F, f + uf, r + ur, by, `${colour}_bed`, { part: 'head', facing: face(F, way) });
  };

  /** A chamber entered at its lower or (`high`) upper floor, its front wall at the frame. */
  const chamber = (kind, F, { high = false } = {}) => {
    const small = kind === 'chamber_4', tall = kind === 'chamber_8';
    const half = small ? 6 : tall ? 6 : 9, depth = half * 2 + 1, c = half, B = Y, L = B + UPPER;
    const R = room(F, depth, half, tall ? 16 : UPPER * 2, kind, { under: kind === 'chamber_2' ? 1 : 0 });
    if (!R) return null;
    const end = depth - 1, put = (f, r, by, ...rest) => set(F, c + f, r, by, ...rest);
    if (tall) {
      // Four storeys, a stair from each to the next at alternate sides.
      for (let s = 1; s <= 3; s++) {
        fill(F, 1, end - 1, -half + 1, half - 1, B + s * 4, s % 2 ? 'waxed_cut_copper' : 'polished_tuff');
        const side = s % 2 ? -5 : 4;
        fill(F, 4, 7, side, side + 1, B + s * 4, 'air');
        stairs(F, 4, side, 0, B + (s - 1) * 4, 4);
      }
      vault(F, end - 1, -3, B + 1, 2); vault(F, end - 1, 3, B + 1, 2);
      spawner(F, c, 0, B + 5, 'ranged', 'slow'); spawner(F, c, 0, B + 9, 'ranged', 'slow');
      spawner(F, c - 2, 0, B + 13, 'ranged', 'slow'); spawner(F, c + 2, 0, B + 13, 'ranged', 'slow');
      vault(F, end - 1, -3, B + 13, 2); vault(F, end - 1, 3, B + 13, 2, true);
      dispenser(F, c, half, B + 2, 3); dispenser(F, c, -half, B + 10, 1);
      for (let s = 0; s < 4; s++) for (const r of [-half, half]) for (const f of [2, end - 2]) bulb(F, f, r, B + s * 4 + 3);
    } else {
      // A gallery round the walls at the upper floor, and two stairs up to it.
      const wide = small ? 2 : 3, inner = half - 1 - wide;
      for (let f = -half + 1; f <= half - 1; f++) for (let r = -half + 1; r <= half - 1; r++) if (Math.abs(f) > inner || Math.abs(r) > inner) put(f, r, L, Math.max(Math.abs(f), Math.abs(r)) === inner + 1 ? 'waxed_cut_copper' : 'polished_tuff');
      stairs(F, c + inner - 4, -inner, 0, B, UPPER, small ? 1 : 2);
      stairs(F, c - inner + 4, inner, 2, B, UPPER, small ? 1 : 2);
      for (const r of [-half, half]) for (const f of [3, end - 3]) { bulb(F, f, r, B + 3); bulb(F, f, r, L + 3); }
      for (const r of [-3, 3]) { bulb(F, 0, r, B + 3); bulb(F, end, r, L + 3); }
      const column = (top, name = 'waxed_cut_copper') => { for (let by = B + 1; by <= top; by++) for (let f = -1; f <= 1; f++) for (let r = -1; r <= 1; r++) put(f, r, by, f && r ? 'waxed_oxidized_cut_copper' : name); };
      if (small) {
        spawner(F, c + 4, -3, L + 1, 'small_melee'); spawner(F, c - 4, 3, L + 1, 'small_melee');
        vault(F, end - 1, 0, B + 1, 2); vault(F, c, half - 1, L + 1, 3); vault(F, end - 1, 0, L + 1, 2, true);
        put(0, 0, B + 1, 'decorated_pot'); put(0, 1, B + 1, 'waxed_copper_grate'); put(0, -1, B + 1, 'waxed_copper_grate');
      } else {
        vault(F, end - 1, 0, kind === 'assembly' || kind === 'chamber_1' ? B + 1 : L + 1, 2, true);
        dispenser(F, c, half, B + 2, 3); dispenser(F, c - 5, -half, L + 2, 1);
      }
      if (kind === 'chamber_1' || kind === 'chamber_2') {
        if (kind === 'chamber_2') for (let f = -5; f <= 5; f++) for (let r = -3; r <= 3; r++) if (Math.abs(f) > 1 || Math.abs(r) > 1) put(f, r, B, 'powder_snow');
        column(L);
        spawner(F, c, 0, L + 1, kind === 'chamber_1' ? 'breeze' : 'ranged');
        // Grate bridges from the column to the gallery, out of the way of the stairs.
        for (const r of [2, 3, 4, 5]) { put(0, r, L, 'waxed_copper_grate'); put(0, -r, L, 'waxed_copper_grate'); }
        spawner(F, c + 6, -7, L + 1, 'ranged'); if (chance(0.5)) spawner(F, c - 6, 7, L + 1, 'ranged');
        vault(F, c + 3, half - 1, L + 1, 3); if (chance(0.5)) vault(F, c - 3, -half + 1, L + 1, 1);
      } else if (kind === 'pedestal') {
        // Two steps round a table with three spawners on it.
        for (let f = -4; f <= 4; f++) for (let r = -3; r <= 3; r++) { put(f, r, B + 1, 'polished_tuff'); if (Math.abs(f) <= 3 && Math.abs(r) <= 2) put(f, r, B + 2, 'chiseled_tuff_bricks'); }
        spawner(F, c, 0, B + 3, 'breeze'); spawner(F, c - 3, 0, B + 3, pick(['melee', 'small_melee', 'ranged'])); spawner(F, c + 3, 0, B + 3, pick(['melee', 'small_melee', 'ranged']));
        for (const [f, r] of [[-7, -3], [7, 4]]) for (let up = 1; up <= 2; up++) put(f, r, L + up, 'waxed_copper_grate');
        vault(F, c, half - 1, L + 1, 3); vault(F, c, -half + 1, B + 1, 1); vault(F, c + 4, half - 1, B + 1, 3);
      } else if (kind === 'eruption') {
        for (let f = -3; f <= 3; f++) for (let r = -3; r <= 3; r++) if (Math.max(Math.abs(f), Math.abs(r)) === 3) put(f, r, B, 'magma_block');
        // The basin, brim full, and the spout.
        for (let f = -2; f <= 2; f++) for (let r = -2; r <= 2; r++) put(f, r, B + 1, Math.max(Math.abs(f), Math.abs(r)) === 2 ? 'waxed_cut_copper' : 'water');
        put(0, 0, B + 1, 'waxed_copper_block'); put(0, 0, B + 2, 'waxed_copper_grate');
        spawner(F, c + 7, 4, L + 1, 'breeze'); spawner(F, c + 6, -4, B + 1, 'melee'); spawner(F, c - 6, 7, L + 1, pick(['small_melee', 'ranged']));
        vault(F, c, half - 1, L + 1, 3); vault(F, c, -half + 1, B + 1, 1);
      } else if (kind === 'assembly') {
        spawner(F, c, 0, B + 1, 'breeze'); spawner(F, c + 6, 7, L + 1, 'ranged'); spawner(F, c - 3, -2, B + 1, 'melee');
        // Covers to hide behind, and grate platforms hung from the roof.
        for (const [f, r] of [[-3, 3], [3, -3], [3, 3]]) for (let up = 1; up <= 2; up++) { put(f, r, B + up, 'tuff_bricks'); if (up === 1) put(f, r - Math.sign(r), B + 1, 'polished_tuff_slab', { type: 'bottom' }); }
        for (const f of [-3, 3]) { put(f, 0, L + 1, 'waxed_copper_grate'); for (let by = L + 2; by < L + UPPER; by++) put(f, 0, by, 'chain'); }
        vault(F, c + 3, -half + 1, L + 1, 1); vault(F, c - 3, -half + 1, L + 1, 1); vault(F, c, half - 1, B + 1, 3); vault(F, end - 1, 5, B + 1, 2);
      } else if (kind === 'slanted') {
        // A centre block as high as the gallery, ramps to it on both sides, a hall under the gallery.
        column(L, 'polished_tuff');
        stairs(F, c - 5, 0, 0, B, 4, 1); stairs(F, c + 5, 0, 2, B, 4, 1);
        for (const r of [2, 3, 4, 5]) { put(0, r, L, 'waxed_cut_copper'); put(0, -r, L, 'waxed_cut_copper'); }
        spawner(F, c, 0, L + 1, 'breeze'); spawner(F, c + 6, -7, L + 1, 'melee'); spawner(F, c - 7, 4, L + 1, 'small_melee');
        vault(F, c, half - 1, L + 1, 3); vault(F, c, -half + 1, B + 1, 1); vault(F, c + 4, half - 1, B + 1, 3);
      }
    }
    // Where to leave what is not wanted, by the way in: a hopper on a barrel.
    const floor = high ? L : B;
    set(F, 1, 3, floor + 1, 'barrel', { facing: 'up' }); set(F, 1, 3, floor + 2, 'hopper');
    door(F, 0, 0, floor);
    return R;
  };

  /** A slice of corridor nine long; some lead off sideways, through a hallway with an encounter in it, to a chamber. */
  const sides = [];
  const slice = (F) => {
    if (!room(F, 9, 3, 5, 'corridor')) return null;
    door(F, 0, 0, Y); door(F, 8, 0, Y);
    bulb(F, 4, 0, Y + 5);
    const s = chance(0.5) ? 1 : -1;
    if (chance(0.5)) set(F, 1, 2 * s, Y + 1, 'decorated_pot');
    if (chance(0.3)) chest(F, 7, -2 * s, Y + 1, s === 1 ? 1 : 3, 'corridor');
    if (chance(0.25)) dispenser(F, 2, -3 * s, Y + 2, s === 1 ? 1 : 3);
    if (chance(0.3)) set(F, 7, 2 * s, Y + 1, pick(['red_candle', 'cobweb', 'waxed_copper_grate']));
    sides.push(F);
    return frame(F, 9, 0);
  };
  const corridor = (F) => { let G = F; for (let i = 0; i < 4 && G; i++) G = slice(G); return G; };

  // --- The way through: end room, corridor, intersection, corridor, atrium, entrance -------------------------------
  const E = { x, z, d: turn }, L = Y + UPPER;
  const endRoom = room(E, 13, 6, UPPER * 2, 'corridor_end');
  if (!endRoom) return null;
  // Its two staircases go up to a balcony at the back, and from there into a chamber's upper floor.
  fill(E, 1, 3, -5, 5, L, 'waxed_cut_copper');
  stairs(E, 8, -4, 2, Y, UPPER, 2); stairs(E, 8, 5, 2, Y, UPPER, 2);
  for (const r of [-2, 2]) for (let by = Y + 1; by < L; by++) set(E, 3, r, by, 'chiseled_tuff_bricks');
  vault(E, 1, 0, Y + 1, 0, true);
  if (chance(0.5)) { vault(E, 11, 4, Y + 1, 2); chest(E, 11, -4, Y + 1, 2, 'intersection'); }
  for (const r of [-6, 6]) for (const f of [3, 9]) bulb(E, f, r, Y + 3);
  bulb(E, 6, -3, Y + 10); bulb(E, 6, 3, Y + 10);
  if (!chamber(pick(BREEZE_KINDS), frame(E, -1, 0, turn + 2), { high: true })) return null;
  door(E, 0, 0, L); door(E, 12, 0, Y);

  let G = corridor(frame(E, 13, 0));
  if (!G) return null;
  const I = G, type = 1 + random.nextIntBound(3);
  if (!room(I, 15, 7, UPPER * 2, 'intersection', { under: type === 1 ? 1 : 0 })) return null;
  const off = -bend; // the side away from the second corridor: the beds are there
  if (type === 1) {
    // Bridges over a pool.
    fill(I, 1, 13, -6, 6, Y, 'water');
    fill(I, 1, 13, -1, 1, Y, 'waxed_cut_copper'); fill(I, 6, 8, -6, 6, Y, 'waxed_cut_copper');
    fill(I, 5, 9, -2, 2, Y, 'polished_tuff');
    fill(I, 10, 13, Math.min(3 * off, 6 * off), Math.max(3 * off, 6 * off), Y, 'polished_tuff'); fill(I, 9, 9, Math.min(3 * off, 6 * off), Math.max(3 * off, 6 * off), Y, 'waxed_copper_grate');
    for (const f of [11, 13]) bed(I, f, 4 * off, Y + 1, off === 1 ? 1 : 3, 'cyan');
    vault(I, 2, 6 * off, Y + 1, off === 1 ? 3 : 1, true); fill(I, 1, 3, Math.min(5 * off, 6 * off), Math.max(5 * off, 6 * off), Y, 'polished_tuff');
    set(I, 2, 6 * off, Y, 'red_glazed_terracotta'); fill(I, 4, 5, 5 * off, 5 * off, Y, 'waxed_copper_grate');
    chest(I, 13, 3 * off, Y + 1, 2, 'intersection');
  } else if (type === 2) {
    // Beds on a mezzanine.
    fill(I, 1, 13, Math.min(4 * off, 6 * off), Math.max(4 * off, 6 * off), L, 'polished_tuff');
    stairs(I, 11, off === 1 ? 3 : -3, 2, Y, UPPER, 1);
    fill(I, 4, 6, 3 * off, 3 * off, L, 'waxed_cut_copper');
    for (const f of [9, 11, 13]) bed(I, f, 5 * off, L + 1, off === 1 ? 1 : 3, f === 11 ? 'purple' : 'red');
    set(I, 1, 6 * off, L + 1, 'barrel', { facing: 'up' }); chest(I, 1, 5 * off, L + 1, 0, 'intersection');
    vault(I, 3, 6 * off, Y + 1, off === 1 ? 3 : 1, true);
  } else {
    // A tower in the middle: beds on it, a grate walk round.
    for (let by = Y + 1; by < L; by++) for (const [f, r] of [[5, -2], [5, 2], [9, -2], [9, 2]]) set(I, f, r, by, 'waxed_oxidized_cut_copper');
    fill(I, 4, 10, -3, 3, L, 'waxed_copper_grate'); fill(I, 5, 9, -2, 2, L, 'waxed_cut_copper');
    stairs(I, 9, off === 1 ? 4 : -4, 2, Y, UPPER, 1); fill(I, 4, 4, Math.min(3 * off, 4 * off), Math.max(3 * off, 4 * off), L, 'waxed_copper_grate');
    for (const r of [-2, 0, 2]) bed(I, 8, r, L + 1, 0, r ? 'yellow' : 'cyan');
    set(I, 5, -2 * off, L + 1, 'barrel', { facing: 'up' }); chest(I, 13, 5 * off, Y + 1, 2, 'intersection');
  }
  for (const r of [-7, 7]) for (const f of [3, 11]) { bulb(I, f, r, Y + 3); bulb(I, f, r, L + 3); }
  door(I, 0, 0, Y);
  const beyond = frame(I, 15, 0);
  if (!chamber(pick(CHAMBER_KINDS), beyond) && !chamber('chamber_4', beyond)) return null;
  door(I, 14, 0, Y); door(I, 7, 7 * bend, Y, true);

  G = corridor(frame(I, 7, 8 * bend, turn + bend));
  if (!G) return null;
  const A = G;
  if (!room(A, 15, 6, UPPER * 2, 'atrium')) return null;
  // Fountains, and the grand staircase to the entrance, an ominous vault over it.
  for (const r of [-4, 4]) { for (let f = 2; f <= 4; f++) for (let s = -1; s <= 1; s++) set(A, f, r + s, Y + 1, f === 3 && !s ? 'water' : 'polished_tuff_slab', f === 3 && !s ? null : { type: 'bottom' }); }
  fill(A, 11, 13, -5, 5, L, 'polished_tuff');
  stairs(A, 6, -1, 0, Y, UPPER, 3, 'waxed_oxidized_cut_copper_stairs');
  for (const r of [-2, 2]) for (let by = Y + 1; by < L; by++) set(A, 10, r, by, 'waxed_oxidized_copper');
  for (const r of [-6, 6]) { for (let f = 4; f <= 10; f++) for (let up = 6; up <= 8; up++) set(A, f, r, Y + up, (f + up) % 2 ? 'waxed_oxidized_copper' : 'waxed_copper_block'); bulb(A, 3, r, Y + 3); bulb(A, 12, r, L + 3); }
  bulb(A, 5, -3, Y + 10); bulb(A, 5, 3, Y + 10);
  vault(A, 13, 4, L + 1, 2, true);
  const N = frame(A, 15, 0);
  if (!room(N, 9, 4, 6, 'entrance', { base: L })) return null;
  // The old way in, of oxidized copper, now shut; a tree on a platform; two chests and a vault.
  for (let r = -2; r <= 2; r++) for (let up = 1; up <= 4; up++) set(N, 8, r, L + up, Math.abs(r) === 2 || up === 4 ? 'waxed_oxidized_chiseled_copper' : 'waxed_oxidized_cut_copper');
  set(N, 5, 2, L + 1, 'sand'); for (let up = 2; up <= 4; up++) set(N, 5, 2, L + up, 'cactus');
  chest(N, 7, 3, L + 1, 2, 'entrance'); chest(N, 7, -3, L + 1, 2, 'entrance'); vault(N, 4, -3, L + 1, 1);
  for (const r of [-4, 4]) bulb(N, 2, r, L + 3);
  door(A, 0, 0, Y); door(A, 14, 0, L); door(N, 0, 0, L);

  // --- Off the corridors: hallways with an encounter, and more chambers behind them ----------------------------------
  let hallways = 0;
  for (const S of sides) for (const s of chance(0.5) ? [1, -1] : [-1, 1]) {
    if (hallways >= 4 || !chance(0.55)) continue;
    const H = frame(S, 4, 4 * s, S.d + s), hall = room(H, 11, 4, 5, 'encounter');
    if (!hall) continue;
    hallways++;
    door(S, 4, 3 * s, Y, true); door(H, 0, 0, Y);
    spawner(H, 5, 0, Y + 1, pick(['melee', 'ranged', 'small_melee']));
    vault(H, 8, 3, Y + 1, 3);
    bulb(H, 2, 0, Y + 5); bulb(H, 8, 0, Y + 5);
    if (chamber(pick(CHAMBER_KINDS), frame(H, 11, 0))) door(H, 10, 0, Y);
    else chest(H, 9, 0, Y + 1, 2, 'supply');
  }
  return { canvas, pieces, mobs, entrance: at(N, 2, 0), start: at(E, 10, 0), upper: L };
}

/**
 * Build a trial chamber with its end room at (x, z) and its floor at y. `ground(x, z)`, when given, is how high the
 * land is: the first place, here or up to 32 blocks off, and the first way of the eight that keep every roof two blocks
 * under it are taken; null when none does.
 */
export function buildTrialChambers({ seed, x, y, z, ground = null }) {
  const first = Math.abs(Number(seed)) % 8;
  const known = new Map();
  const land = ground && ((gx, gz) => { const k = gx * 65536 + gz; let h = known.get(k); if (h === undefined) known.set(k, h = ground(gx, gz)); return h; });
  for (const [dx, dz] of ground ? NEARBY : [[0, 0]]) for (let i = 0; i < 8; i++) {
    const way = (first + i) % 8, built = tryBuild({ seed, x: x + dx, y, z: z + dz, ground: land, turn: way % 4, bend: way < 4 ? 1 : -1 });
    if (built) return built;
  }
  return null;
}

export function generateTrialChambers({ seed, chunkX, chunkZ, structureId = 'trial_chambers', context }) {
  const random = legacyFromLargeFeatureSeed(seed, chunkX, chunkZ);
  const x = chunkX * 16 + 8; const z = chunkZ * 16 + 8, y = START_Y;
  // The sea bed of this short world is too low to have a chamber under it: said at once, so that /locate in an ocean ends.
  if (/ocean/.test(context.biomeAt?.(x, z) ?? '')) return null;
  const ground = typeof context.surfaceY === 'function' ? (gx, gz) => context.surfaceY(gx, gz) : null;
  const built = buildTrialChambers({ seed: random.nextInt(), x, y, z, ground });
  if (!built) return null;
  const { canvas, pieces, mobs } = built;
  return cellStart({
    structureId, chunkX, chunkZ, seed, id: 'minecraft:trial_chambers', pieces, canvas,
    biome: context.biomeAt ? context.biomeAt(x, z) : null,
    meta: { startY: y, mobs, kinds: pieces.map((p) => p.kind) }
  });
}

export function realizeTrialChambers(start, setBlock, blockIds, options = {}) {
  return { ...realizeCells(start, setBlock, blockIds, options), note: 'trial chambers: built to the wiki\'s pieces and materials' };
}
