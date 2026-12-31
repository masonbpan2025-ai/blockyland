// Episode 2's structures after Gemini's designs (2026-12-27, the user: "Gemini's designed images do look better than what we have
// now so you should take its design seriously"; outputs/broken-blocks/episode 2 - Honor the Emperor/structure_gemini_design/). The
// kit: roofs with a hip skirt, gables, gold or timber ridges and upturned corners, bracket bands under the eaves, awnings, braziers,
// better trees; the town houses. The places built with it are in designGoldport.js and designLands.js.
//
// It is a layer over the sets, never a change of their plan: every floor, door, stair, street and room stands where it stood, so the
// clips' marks and lenses hold. It is on for a stage with `stage.design` set: this episode's clips (clips/common.js buildWorld) and its
// structure page (sets.js buildWorld). The other episodes that raise these places keep the sets they were filmed on.
// Only the game's own blocks.
import { BLOCKS as B } from '../../../blocks.js';
import { rand } from '../../claudeStage.js';

const set = (name, block) => ({ stairs: B[`${name}_STAIRS`], slab: B[`${name}_SLAB`], block: B[block ?? name] });
export const MAT = {
  blue: set('BLUE_CONCRETE'), prism: set('DARK_PRISMARINE'), cyan: set('CYAN_CONCRETE'), warped: set('WARPED', 'WARPED_PLANKS'),
  darkOak: set('DARK_OAK', 'DARK_OAK_PLANKS'), spruce: set('SPRUCE', 'SPRUCE_PLANKS'), oak: set('OAK', 'OAK_PLANKS'),
  mossy: set('MOSSY_COBBLESTONE'), cobble: set('COBBLESTONE'), brick: set('STONE_BRICK', 'STONE_BRICKS'), mossBrick: set('MOSSY_STONE_BRICK', 'MOSSY_STONE_BRICKS'),
  quartz: set('SMOOTH_QUARTZ'), sand: set('SMOOTH_SANDSTONE'), blueWool: set('BLUE_WOOL'), yellowWool: set('YELLOW_WOOL'), whiteWool: set('WHITE_WOOL'), lightWool: set('LIGHT_BLUE_WOOL'),
};

/** The tools of a place in its own coordinates (offset: its corner in the world). */
export function designKit(stage, [ox, oz]) {
  const W = stage.world;
  const get = (x, y, z) => W.getVoxel(x + ox, y, z + oz) || B.AIR;
  const put = (x, y, z, id) => { W.structureOrientations?.delete?.(`${x + ox},${y},${z + oz}`); stage.put(x + ox, y, z + oz, id); };
  const soft = (x, y, z, id) => { if (get(x, y, z) === B.AIR) put(x, y, z, id); };
  const each = (x0, y0, z0, x1, y1, z1, fn) => { for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) for (let y = Math.min(y0, y1); y <= Math.max(y0, y1); y++) for (let z = Math.min(z0, z1); z <= Math.max(z0, z1); z++) fn(x, y, z); };
  const fill = (x0, y0, z0, x1, y1, z1, id) => each(x0, y0, z0, x1, y1, z1, typeof id === 'function' ? (x, y, z) => { const v = id(x, y, z); if (v !== undefined) put(x, y, z, v); } : (x, y, z) => put(x, y, z, id));
  const swap = (x0, y0, z0, x1, y1, z1, from, to) => { const F = new Set([from].flat()); each(x0, y0, z0, x1, y1, z1, (x, y, z) => { if (F.has(get(x, y, z))) put(x, y, z, typeof to === 'function' ? to(x, y, z) : to); }); };
  const orient = (x, y, z, id, o) => { put(x, y, z, id); W.applyStructureOrientation?.({ x: x + ox, y, z: z + oz, id, ...o }); };
  /** A stair, its high step toward `facing`; half 'top': upside down (a bracket, an arch's shoulder). */
  const stair = (x, y, z, id, facing, half = 'bottom') => orient(x, y, z, id, { facing, half });
  const slab = (x, y, z, id, top = false) => (top ? orient(x, y, z, id, { slabType: 'top' }) : put(x, y, z, id));
  /** The four sides of a box at one height. */
  const ring = (x0, z0, x1, z1, y, fn) => { const f = typeof fn === 'function' ? fn : (x, z) => put(x, y, z, fn);
    for (let x = x0; x <= x1; x++) { f(x, z0, 'south'); if (z1 !== z0) f(x, z1, 'north'); } for (let z = z0 + 1; z < z1; z++) { f(x0, z, 'east'); if (x1 !== x0) f(x1, z, 'west'); } };

  /**
   * A roof over the walls x0..x1, z0..z1 (their outer faces), its eaves' course at y. `profile`: what each course in from the eaves is,
   * 's' a slab, 't' a stair (a slab and a stair a course is half pitch, stairs alone 45 degrees), 'b' a block and a stair (steep); its
   * last letter goes on to the ridge. `hip`: how many courses the ends slope too (the skirt of a hip-and-gable roof; -1: a plain gable;
   * Infinity: hipped to the top). `verge`: the boards on the gables' edges. `hipId`: the ribs on the corners. `up`: the corners turned up.
   * `rings`: only that many courses (a skirt round a taller wall). The eaves never cut into what stands beside them.
   */
  function roof(x0, z0, x1, z1, y, { oh = 2, ohEnd = oh, along = x1 - x0 >= z1 - z0 ? 'x' : 'z', hip = 2, profile = 'st', mat = MAT.blue, eave = null, mix = null, verge = null, hipId = null,
    ridge = B.GOLD_BLOCK, gable = B.SMOOTH_QUARTZ, under = B.DARK_OAK_PLANKS, up = true, rings = Infinity, finial = null, ends = true, fat = false } = {}) {
    const ax = along === 'x', eo = hip >= 0 ? oh : ohEnd;
    const A0 = (ax ? z0 : x0) - oh, A1 = (ax ? z1 : x1) + oh, L0 = (ax ? x0 : z0) - eo, L1 = (ax ? x1 : z1) + eo, last = Math.ceil((A1 - A0 + 1) / 2) - 1;
    const R = []; { let L = 0; for (let r = 0; r <= last; r++) { const c = profile[Math.min(r, profile.length - 1)]; R.push({ dy: L, c }); L += c === 's' ? 0 : c === 'b' ? 2 : 1; } }
    const inside = (x, z) => x >= x0 && x <= x1 && z >= z0 && z <= z1;
    const matOf = (r, x, z) => (r === 0 && eave ? eave : mix?.(x, z, r) ?? mat);
    const draw = (x, z, r, facing, { rib = false, edge = null } = {}) => {
      const { dy, c } = R[r], m = edge ?? matOf(r, x, z), p = inside(x, z) ? put : soft, free = inside(x, z) || get(x, y + dy, z) === B.AIR; if (!free) return;
      if (r === last && r > 0 && (hip < 0 || !rib)) { p(x, y + dy, z, ridge ?? m.block); if (dy > 0) soft(x, y + dy - 1, z, under); return; }
      if (rib && hipId) { p(x, y + dy, z, hipId); if (c === 'b') p(x, y + dy + 1, z, hipId); }
      else if (c === 's') p(x, y + dy, z, m.slab);
      else if (c === 'b') { p(x, y + dy, z, m.block); stair(x, y + dy + 1, z, m.stairs, facing); }
      else stair(x, y + dy, z, m.stairs, facing);
      if (dy > 0) soft(x, y + dy - 1, z, under);
    };
    const gl = hip < 0 ? eo : hip + 2;
    for (let a = A0; a <= A1; a++) for (let b = L0; b <= L1; b++) {
      const [x, z] = ax ? [b, a] : [a, b], i = Math.min(a - A0, A1 - a), l = Math.min(b - L0, L1 - b);
      const fa = a - A0 <= A1 - a ? (ax ? 'south' : 'east') : (ax ? 'north' : 'west'), fl = b - L0 <= L1 - b ? (ax ? 'east' : 'south') : (ax ? 'west' : 'north');
      const inHip = l <= hip, r = inHip ? Math.min(i, l) : i; if (r >= rings) continue;
      if (hip >= 0 && l === hip + 1 && i > hip + 1 && R[hip + 1]) draw(x, z, hip + 1, fl);                    // the skirt runs on under the gable's edge
      if (l === gl && i > Math.max(0, hip + 1) && Number.isFinite(rings) === false) for (let k = y + (hip >= 0 ? R[Math.min(last, hip + 1)].dy : 0); k < y + R[i].dy + (R[i].c === 'b' ? 1 : 0); k++) put(x, k, z, typeof gable === 'function' ? gable(x, k, z, i, last) : gable);
      const edge = verge && !inHip && l === hip + 1 && i < last ? verge : null;
      draw(x, z, r, inHip && l < i ? fl : fa, { rib: inHip && r > 0 && r < last && (i === l || (fat && i === l + 1)), edge });
    }
    if (rings !== Infinity) { if (up) corners(); return y + R[Math.min(last, rings - 1)].dy; }
    const top = y + R[last].dy, two = (A1 - A0 + 1) % 2 === 0;
    if (ends && ridge && hip !== Infinity) for (const b of [L0 + hip + 1, L1 - hip - 1]) for (const a of two ? [A0 + last, A0 + last + 1] : [A0 + last]) { const [x, z] = ax ? [b, a] : [a, b]; put(x, top + 1, z, ridge); }
    if (finial) { const m = Math.floor((L0 + L1) / 2), [x, z] = ax ? [m, A0 + last] : [A0 + last, m]; finial.forEach((id, k) => put(x, top + 1 + k, z, id)); }
    if (up) corners();
    return top;
    function corners() { // the eaves' corners turned up: the rib's end a block and a half high, its neighbours lifted, a slab reaching out past it
      const m = eave ?? mat, id = m.block, sl = m.slab;
      for (const [a, da] of [[A0, 1], [A1, -1]]) for (const [b, db] of [[L0, 1], [L1, -1]]) {
        const P = (i, l) => (ax ? [b + l * db, a + i * da] : [a + i * da, b + l * db]);
        const [x, z] = P(0, 0); if (![id, sl, hipId, B.AIR].includes(get(x, y, z))) continue; put(x, y, z, id); put(x, y + 1, z, oh > 2 ? id : sl); if (oh > 2) put(x, y + 2, z, sl);
        for (const q of [P(1, 0), P(0, 1)]) if (get(q[0], y, q[1]) === sl) { put(q[0], y, q[1], m.block); if (oh > 2) put(q[0], y + 1, q[1], sl); }
        if (oh > 2) for (const q of [P(2, 0), P(0, 2)]) if (get(q[0], y, q[1]) === sl) put(q[0], y, q[1], m.block);
      }
    }
  }
  /** Brackets under an eave: upside-down stairs round a wall's outer faces, one block out (`step`: every how many). */
  function brackets(x0, z0, x1, z1, y, id, step = 1) { ring(x0 - 1, z0 - 1, x1 + 1, z1 + 1, y, (x, z, f) => { const c = (x === x0 - 1 || x === x1 + 1) && (z === z0 - 1 || z === z1 + 1); if (c || (x + z) % step || get(x, y, z) !== B.AIR) return; stair(x, y, z, id, f, 'top'); }); }
  /** A striped awning: from the wall's face at (a, w) out two cells toward `out` ('south' ...), over a0..a1 along the wall. */
  function awning(a0, a1, w, y, out, [m1, m2], deep = 2) {
    const along = out === 'south' || out === 'north', d = out === 'south' || out === 'east' ? 1 : -1, back = { south: 'north', north: 'south', east: 'west', west: 'east' }[out];
    for (let a = a0; a <= a1; a++) { const m = (a - a0) % 2 ? m2 : m1, P = k => (along ? [a, w + d * k] : [w + d * k, a]);
      const [x, z] = P(1), [x2, z2] = P(2); if (get(x, y, z) === B.AIR) stair(x, y, z, m.stairs, back); if (deep > 1) soft(x2, y, z2, m.slab); }
  }
  /** A fire in a bowl of dark iron on `base`. */
  const brazier = (x, y, z, base = B.CHISELED_SANDSTONE) => { if (base) put(x, y, z, base); const b = y + (base ? 1 : 0); put(x, b, z, B.CAULDRON); put(x, b + 1, z, B.FIRE); };
  /** A street lamp: a stone foot, a slim post, the game's lantern where it always hung (y + 3). */
  const lamp = (x, z, y, foot = B.SANDSTONE_WALL, post = B.OXIDIZED_LIGHTNING_ROD) => { put(x, y, z, foot); put(x, y + 1, z, post); put(x, y + 2, z, post); put(x, y + 3, z, B.LANTERN); };
  /** A round-crowned tree, its crown lumpy, its trunk with a branch or two. */
  function tree(x, z, y, { h = 5, r = 2.6, log = B.OAK_LOG, leaves = B.OAK_LEAVES } = {}) {
    for (let k = 0; k < h; k++) put(x, y + k, z, log);
    const R = Math.ceil(r) + 1, cy = y + h;
    for (let dx = -R; dx <= R; dx++) for (let dz = -R; dz <= R; dz++) for (let dy = -2; dy <= R; dy++) {
      const lump = .75 * Math.sin((x + dx) * 1.7 + dy) * Math.cos((z + dz) * 1.3 - dy) + .5 * (rand(x + dx, z + dz, 70 + dy) - .5);
      if (Math.hypot(dx, dy * 1.25, dz) < r + lump) soft(x + dx, cy + dy, z + dz, leaves);
    }
  }
  /** A slim dark cypress. */
  const cypress = (x, z, y, h = 7) => { put(x, y, z, B.SPRUCE_LOG); for (let k = 1; k < h; k++) { put(x, y + k, z, k < h - 2 ? B.SPRUCE_LOG : B.SPRUCE_LEAVES); if (k < h - 2) for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) soft(x + dx, y + k, z + dz, B.SPRUCE_LEAVES); } put(x, y + h, z, B.SPRUCE_LEAVES); };
  /** Goods in a heap: barrels, crates (the game's chests and barrels) and hay, by a list of cells and heights. */
  const goods = (cells, y, kinds = [B.BARREL, B.BARREL, B.SPRUCE_PLANKS, B.HAY_BLOCK]) => { for (const [x, z, n = 1] of cells) for (let k = 0; k < n; k++) soft(x, y + k, z, kinds[Math.floor(rand(x * 3 + k, z, 77) * kinds.length)]); };
  return { get, put, soft, fill, each, swap, stair, slab, ring, roof, brackets, awning, brazier, lamp, tree, cypress, goods };
}

/** Blue tiles: two of the game's blues mixed tile by tile, so that a slope is not one flat sheet. */
export const blueTiles = (x, z) => (rand(x, z, 90) < .4 ? MAT.blueWool : MAT.blue);

const TOWN_ROOFS = [MAT.blue, MAT.blue, MAT.prism, MAT.warped, MAT.blue, MAT.prism];
const TOWN_WALLS = [B.SMOOTH_SANDSTONE, B.SANDSTONE, B.CUT_SANDSTONE, B.WHITE_TERRACOTTA, B.SMOOTH_SANDSTONE];
const AWNINGS = [[MAT.blueWool, MAT.yellowWool], [MAT.lightWool, MAT.whiteWool], [MAT.yellowWool, MAT.whiteWool]];
/**
 * A town house of Goldport on the footprint, storeys, door and floors of sets.js `house` (its rooms are the same air): a sandstone
 * ground floor in a dark-oak frame, plastered storeys above with shuttered windows, an awning or a balcony over the street, a steep
 * gable roof of blue concrete, dark prismarine or warped wood, edged with dark-oak boards.
 */
export function townHouse(k, G, x0, z0, x1, z1, { storeys = 1, door = 'south', doorW = 1, gableToStreet = false } = {}) {
  const { put, fill, soft, slab, awning, roof, get } = k, s = n => rand(x0 * 7 + n, z0 * 5 - n, 91), top = G + 4 + 3 * (storeys - 1);
  const wall = TOWN_WALLS[Math.floor(s(1) * TOWN_WALLS.length)], mat = TOWN_ROOFS[Math.floor(s(2) * TOWN_ROOFS.length)], timber = s(3) < .72, post = timber ? B.DARK_OAK_LOG : B.CHISELED_SANDSTONE, beam = timber ? B.DARK_OAK_PLANKS : B.CUT_SANDSTONE;
  fill(x0, G, z0, x1, top - 1, z1, (x, y) => (y < G + 3 ? B.SANDSTONE : wall));
  fill(x0, G, z0, x1, G, z1, B.CUT_SANDSTONE);
  fill(x0 + 1, G, z0 + 1, x1 - 1, top - 1, z1 - 1, B.AIR);
  for (let n = 0; n < storeys; n++) { const y = G + 3 + 3 * n; if (y < top) for (let x = x0; x <= x1; x++) for (const z of [z0, z1]) put(x, y, z, beam); if (y < top) for (let z = z0; z <= z1; z++) for (const x of [x0, x1]) put(x, y, z, beam); if (n && y - 3 + 1 < top) fill(x0 + 1, G + 4 + 3 * (n - 1), z0 + 1, x1 - 1, G + 4 + 3 * (n - 1), z1 - 1, B.SPRUCE_PLANKS); }
  for (const [x, z] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) fill(x, G, z, x, top - 1, z, post);
  const mx = Math.floor((x0 + x1) / 2), mz = Math.floor((z0 + z1) / 2), shut = [B.SPRUCE_PLANKS, B.WARPED_PLANKS, B.DARK_OAK_PLANKS][Math.floor(s(4) * 3)];
  const side = (a0, a1, mid, P) => { for (let n = 0; n < storeys; n++) { const wy = n === 0 ? G + 1 : G + 3 * n + 2;
    for (let a = a0 + 2; a <= a1 - 2; a += 2) { const d = Math.abs(a - mid); put(...P(a, wy), B.GLASS_PANE); if (n > 0) { if (d % 4 === 0) for (const e of [-1, 1]) if (a + e > a0 && a + e < a1) put(...P(a + e, wy), shut); } } } };
  for (const z of [z0, z1]) side(x0, x1, mx, (a, y) => [a, y, z]); for (const x of [x0, x1]) side(z0, z1, mz, (a, y) => [x, y, a]);
  const dw = doorW - 1, ns = door === 'south' || door === 'north', w = door === 'south' ? z1 : door === 'north' ? z0 : door === 'east' ? x1 : x0, d = door === 'south' || door === 'east' ? 1 : -1, m = ns ? mx : mz, P = (a, y, o = 0) => (ns ? [a, y, w + d * o] : [w + d * o, y, a]);
  for (let a = m - 1; a <= m + dw + 1; a++) for (let y = G; y <= G + 2; y++) put(...P(a, y), a >= m && a <= m + dw ? B.AIR : post);
  const [a0, a1] = ns ? [x0, x1] : [z0, z1];
  if (s(5) < .5) awning(a0 + 1, a1 - 1, w, G + 3, door, AWNINGS[Math.floor(s(6) * AWNINGS.length)]);
  else if (storeys > 1) for (let a = m - 1; a <= m + dw + 1; a++) { const [x, y, z] = P(a, G + 3, 1); if (get(x, y, z) !== B.AIR) continue; slab(x, y, z, B.DARK_OAK_SLAB, true); soft(x, y + 1, z, a === m && s(7) < .6 ? [B.POTTED_POPPY, B.POTTED_CORNFLOWER, B.POTTED_AZALEA_BUSH][Math.floor(s(8) * 3)] : B.DARK_OAK_FENCE); }
  roof(x0, z0, x1, z1, top, { oh: 1, along: gableToStreet ? (ns ? 'z' : 'x') : (ns ? 'x' : 'z'), hip: -1, profile: 'st', mat, mix: mat === MAT.blue ? blueTiles : null, verge: MAT.darkOak, ridge: B.DARK_OAK_PLANKS, ends: false,
    gable: (x, y, z, i, last) => (i === last - 1 || (timber && y === top) ? beam : wall), under: B.SPRUCE_PLANKS, up: false, ...(s(9) < .8 ? { profile: 'stt' } : { profile: 'ststt' }) });
  if (s(10) < .3) { const cx = x0 + 1, cz = z0 + 1; for (let y = top; y <= top + 3; y++) put(cx, y, cz, B.CUT_SANDSTONE); put(cx, top + 4, cz, B.SANDSTONE_WALL); }
}
