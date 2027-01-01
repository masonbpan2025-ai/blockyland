// The battle of Yan's field (B-07, 2026-12-18): the hammer-and-anvil test's field turned -90 degrees onto the snow before Yan's south gate, in Yan's own
// world (clip 2's makeSets: the keep, the gate, the ram, the watchtower), with the snow flattened at the test's level over the whole battle and a bank into
// the land round it. The test's world is one Group (yanBattle/world.js): posed at the origin as the test has it, then moved here for the picture; its lenses
// are carried by the same matrix, and its questions about blocks are put to the episode's world where the test's place is (clip 19's pattern).
//   test (x, y, z) -> Yan (X0 + z, y + LIFT, Z0 - x): the test's +x (toward the raiders) is Yan's north, toward the gate; its +z (the hammer's wing) is east.
import * as T from 'three';
import { BLOCKS as B } from '../../../../../blocks.js';
import * as K from '../common.js';
import { makeSets, LIGHT_BLIZZARD } from '../clip02/sets.js';
import { CASTLE } from '../../../episode-2/yanCastle.js';

export const X0 = 96.5, Z0 = -26, LIFT = 1, GY = 3;
export const TURN = Math.PI / 2;
/** The flattened snow (Yan's coordinates): the battle, its runs and its lenses; a bank of `slope` round it, `bank` m wide; the keep is never touched. */
export const FIELD = { x: [46, 206], z: [-57, 48], bank: 34, slope: .55 };
export const KEEP_BOX = { x: CASTLE.x, z: [CASTLE.z[0], -57.5] };   // (2026-12-22: Yan's castle, episode 2's yanCastle.js; the keep alone was x 83..109, z -92)
export const toYan = (x, z) => [X0 + z, Z0 - x];
export const toTest = (X, Z) => [Z0 - Z, X - X0];
export const yawToTest = yaw => yaw - TURN;
/** The test's sun turned with its field: bearing 78 (east-north-east), 22 degrees up. */
export const SUN = { dir: [.90, .38, -.19], color: '#ffd0a8', intensity: 2.7 };
export const LIGHT_DAWN = { ...K.LIGHT_I, sun: SUN.dir, sunColor: 0xffd0a8, sunI: 2.7, hemiSky: 0xb8c8f0, hemiGround: 0xc8c4c8, hemiI: 1.25, top: 0x6a7ec8, horizon: 0xf2c8c0, glow: 0xffd8b8, fog: 0xe8d8e0 };
export { LIGHT_BLIZZARD };
const COLOURS = ['sunColor', 'hemiSky', 'hemiGround', 'top', 'horizon', 'glow', 'fog', 'hills'];
/** A light between two (k 0..1): colours mixed as colours, the sun's direction turned between the two. */
export function mixLight(a, b, k) {
  const out = { ...a, ...b };
  for (const key of Object.keys(out)) {
    const p = a[key], q = b[key];
    if (p === undefined || q === undefined) continue;
    if (COLOURS.includes(key)) out[key] = new T.Color(p).lerp(new T.Color(q), k).getHex();
    else if (Array.isArray(p)) { const v = new T.Vector3(...p).lerp(new T.Vector3(...q), k).normalize(); out[key] = v.toArray(); }
    else if (typeof p === 'number') out[key] = p + (q - p) * k;
  }
  return out;
}
/** Flatten the field: every block above the test's ground (y 3) cleared, the ground snow at y 3; round it, a bank into the land (B-09, 2026-12-18: the bank
 *  was a cone, every hill in it cut to rings one block high, stone risers under white treads, so the land round the keep read as a stepped pyramid; both
 *  clip 3 critics' F-04). Now the bank's line wanders (a smooth noise on the distance, none at the field's edge), a hill is not cut flat but pressed down
 *  toward the field (its height over the field scaled, so its own shape is kept, less of it the nearer the field and all of it at the bank's outer edge: no
 *  cliff there, no rings), a cut
 *  column's top three blocks are snow (its risers white, as the game's snowy land), and a tree on cut ground goes with its ground. */
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const hash = (i, j) => { let h = (i * 374761393 + j * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const vnoise = (x, z, s) => { const fx = x / s, fz = z / s, i = Math.floor(fx), j = Math.floor(fz), u = smooth(0, 1, fx - i), v = smooth(0, 1, fz - j);
  const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1), ab = a + (b - a) * u; return ab + (c + (d - c) * u - ab) * v; };
/** About -1.5 to 1.5: two octaves of smooth noise (16 m and 7 m) on Yan's coordinates. */
const wob = (x, z) => (vnoise(x, z, 16) - .5) * 2 + (vnoise(x + 71, z - 33, 7) - .5);
const TREE = new Set(Object.entries(B).filter(([k]) => /_(LOG|LEAVES)$/.test(k) || k === 'SNOW_LAYER').map(([, v]) => v));
const LOGS = new Set(Object.entries(B).filter(([k]) => /_LOG$/.test(k)).map(([, v]) => v));
/** The land's own stuff (a building is never cut as a pillar). */
const NATURAL = new Set(['SNOW', 'STONE', 'DIRT', 'GRASS_BLOCK', 'GRAVEL', 'ICE', 'PACKED_ICE', 'BLUE_ICE', 'POWDER_SNOW', 'ANDESITE', 'DIORITE', 'GRANITE', 'COARSE_DIRT', 'PODZOL', 'SAND', 'SANDSTONE'].map(k => B[k]).filter(v => v !== undefined));
// (round 02: a column of the land is told from a built one by what is built: the hills carry the game's ores, tuff, calcite and the like, which NATURAL did not
// name, so a column with one ore in it stood whole beside its cut neighbours: the pillars and the walls. A column is left only with a built block in it)
const BUILT = new Set(Object.entries(B).filter(([k]) => /PLANK|BRICK|WOOL|GLASS|FENCE|SLAB|STAIR|DOOR|TILE|POLISHED|^CUT_|^SMOOTH_|LANTERN|TORCH|CARPET|_WALL$|BANNER|CHISELED|TERRACOTTA|CONCRETE|BARREL|CHEST|CRAFTING|LADDER|_BARS|BOOKSHELF|HAY|_LOG$|_WOOD$|STRIPPED|LAMP|BELL|ANVIL|CAMPFIRE|_BED$|SIGN|GLOWSTONE|QUARTZ|PURPUR|PRISMARINE|COPPER|^GOLD_BLOCK$|^IRON_BLOCK$/.test(k)).map(([, v]) => v));
const RING = 100;   // (beyond the bank, the land out to Yan's box and past it)
// (clip 5 round 02, both critics' M-05 and clip 6's far horizon: the land round the field stood as stepped hills and tall columns behind rcOut, champFace,
// cavClose and chaseDown, where the test has a flat plain and a pine wood. Every natural column within FLAT m of the bank is laid at the field's ground
// (its trees with it, as the bank's are), and the land comes back to its own height over the FADE m after; a column with anything built in it is left)
const FLAT = 60, FADE = 40;
export function flattenField(st, fox, foz) {
  const ch = (x, z) => st.world.getChunk(Math.floor(x / 16), Math.floor(z / 16)), vox = (x, y, z) => ch(x, z)?.getVoxel((x % 16 + 16) % 16, y, (z % 16 + 16) % 16);
  const [x0, x1] = FIELD.x, [z0, z1] = FIELD.z, M = FIELD.bank;
  const inKeep = (x, z) => x >= KEEP_BOX.x[0] && x <= KEEP_BOX.x[1] && z >= KEEP_BOX.z[0] && z <= KEEP_BOX.z[1];
  const rep = { cols: 0, out: 0, cut: 0, made: 0 };
  // the field beyond Yan's box (Qi's ground, south of z -17, and the east wing past x 175): the film's own chunks, made here and laid flat, so the game's land
  // (snowy slopes, relief 60) does not stand on it; the field's box joins Yan's keep in the land plan, and the game's land blends from its edge
  const ref = [0, 1, 2].map(y => vox(60 + fox, y, -30 + foz) || B.STONE);
  const cx0 = Math.floor((x0 + fox) / 16), cx1 = Math.floor((x1 + fox) / 16), cz0 = Math.floor((z0 + foz) / 16), cz1 = Math.floor((z1 + foz) / 16);
  for (let cx = cx0; cx <= cx1; cx++) for (let cz = cz0; cz <= cz1; cz++) {
    if (st.world.getChunk(cx, cz)) continue;
    st.world.getOrCreateChunk(cx, cz); rep.made++;
    for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) { const wx = cx * 16 + i, wz = cz * 16 + j; for (let y = 0; y < GY; y++) st.put(wx, y, wz, ref[Math.min(y, 2)]); st.put(wx, GY, wz, B.SNOW); }
  }
  const yan = st.landPlan?.places?.find(p => p.name === 'yan');
  if (yan) yan.keep = [...yan.keep, [cx0 * 16, cz0 * 16, cx1 * 16 + 15, cz1 * 16 + 15]];
  // (clip 5 round 02, both critics' M-05 / the pillars, the far horizon of clip 6's brief: beyond the field the game's land was its snowy slopes (episode 1's
  // land plan for Yan), whose steep blocky faces stood as a wall of tall grey-blue columns behind chaseDown, cavClose and borsReady. The test's own horizon is a
  // flat white plain and a pine wood: round the battle the game's land is its snowy taiga, low snow and spruce, levelled to the field and blended from it as
  // before. Only the battle's pages flatten the field; episode 1's plan and Yan's other scenes keep their peaks)
  if (yan) { rep.biome = `${yan.biome} -> snowy_taiga`; yan.biome = 'snowy_taiga'; }
  const bank = [], trunk = new Map();
  for (let x = x0 - M - RING; x <= x1 + M + RING; x++) for (let z = z0 - M - RING; z <= z1 + M + RING; z++) {
    if (inKeep(x, z)) continue;
    const dx = Math.max(x0 - x, 0, x - x1), dz = Math.max(z0 - z, 0, z - z1), d = Math.hypot(dx, dz);
    if (d > M + RING) continue;
    const wx = x + fox, wz = z + foz; if (!ch(wx, wz)) { rep.out++; continue; }
    let top = -1; for (let y = 96; y >= 0; y--) { const id = vox(wx, y, wz); if (id && id !== B.AIR) { top = y; break; } }
    if (d === 0) {
      if (top > GY) { for (let y = GY + 1; y <= top; y++) st.put(wx, y, wz, B.AIR); rep.cut++; top = GY; }
      for (let y = Math.max(0, top + 1); y < GY; y++) st.put(wx, y, wz, B.SNOW); st.put(wx, GY, wz, B.SNOW); rep.cols++; continue;
    }
    let ground = top; while (ground > 0 && TREE.has(vox(wx, ground, wz))) ground--;
    // (the hill's own height over the field's ground, scaled by how far out it is: none at the field's edge, all of it at the bank's: its contours are its own,
    // not rings round the field)
    const dd = Math.max(0, d + wob(x, z) * 5 * Math.min(1, d / 8)), keepOf = smooth(0, 1, dd / M);
    bank.push({ wx, wz, top, ground, keepOf, d, ring: d > M });
  }
  // (clip 5, 2026-12-18: the game's snowy land stands in thin pillars, up to 12 blocks over their neighbours; scaled, a pillar stayed a pillar. The height pressed
  // down is now the mean ground of the 7 x 7 round it, never more than its own: a pillar is cut to its neighbourhood, a hollow is left as it is)
  const G = new Map(bank.map(e => [e.wx + ',' + e.wz, e.ground]));
  for (const e of bank) { let n = 0, sum = 0; for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { const g = G.get((e.wx + i) + ',' + (e.wz + j)); if (g !== undefined) { sum += g; n++; } }
    const gs = Math.max(GY, n ? sum / n : e.ground);
    const far = smooth(0, 1, (e.d - M - FLAT) / FADE), want = Math.max(GY, Math.min(Math.floor(gs) + 2, GY + Math.floor((gs - GY) * far)));
    if (e.ring) { let ok = e.ground > want; for (let y = want + 1; ok && y <= e.ground; y++) ok = !BUILT.has(vox(e.wx, y, e.wz)); e.to = ok ? want : e.ground; }
    else e.to = e.ground > GY ? Math.min(e.ground, want) : e.ground;
    trunk.set(e.wx + ',' + e.wz, LOGS.has(vox(e.wx, e.ground + 1, e.wz)) ? e.to === e.ground : null); }
  // (second pass: a tree goes with its ground. A tree whose trunk stands on uncut ground keeps its crown, though the ground under a branch is cut; a crown whose
  // trunk was cut goes with it: no bare trunk, no crown in the air without one)
  const near = (wx, wz, v) => { for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) if (trunk.get((wx + i) + ',' + (wz + j)) === v) return true; return false; };
  const keptNear = (wx, wz) => near(wx, wz, true);
  for (const { wx, wz, top, ground, to, ring } of bank) {
    // (beyond the bank only a cut pillar is touched: no roof snowed, no tree taken. Clip 6 round 02, the Opus critic's m-02 and the lead's far-horizon leftovers: an
    // uncut column's own top was the game's grass and dirt, whose brown sides stood out as a line and a stepped ledge where the cut land met it: its top three
    // natural blocks are snow, as a cut column's are; nothing built is touched)
    if (ring && to >= ground) { for (let y = Math.max(0, ground - 2); y <= ground; y++) { const id = vox(wx, y, wz); if (id !== B.SNOW && NATURAL.has(id)) st.put(wx, y, wz, B.SNOW); } rep.capped = (rep.capped ?? 0) + 1; continue; }
    const kept = top > ground && keptNear(wx, wz);
    if (to < ground) {
      for (let y = to + 1; y <= ground; y++) st.put(wx, y, wz, B.AIR);
      for (let y = ground + 1; y <= top; y++) { const id = vox(wx, y, wz); if (id && id !== B.AIR && !(kept && !LOGS.has(id) && id !== B.SNOW_LAYER)) st.put(wx, y, wz, B.AIR); }
      for (let y = Math.max(0, to - 2); y <= to; y++) st.put(wx, y, wz, B.SNOW); rep.cut++;
    } else if (top > ground && !kept && near(wx, wz, false)) { for (let y = ground + 1; y <= top; y++) st.put(wx, y, wz, B.AIR); if (ground >= GY) st.put(wx, ground, wz, B.SNOW); }
    else if (top === ground && ground >= GY) st.put(wx, ground, wz, B.SNOW);
    rep.cols++;
  }
  return rep;
}
/** Yan with the field, and the Group the test's world is put in. */
export async function makeField({ also = null } = {}) {
  const [fox, , foz] = K.placeAt('yan', [0, 0, 0]);
  let rep = null;
  const sets = await makeSets({ also: st => { rep = flattenField(st, fox, foz); also?.(st); } });
  const { stage, scene, OX, OZ } = sets;
  if (typeof window !== 'undefined') window.__yanField = rep;
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const mg = new T.Group(); mg.name = 'the battle of Yan (the hammer-and-anvil test\'s world)'; scene.add(mg);
  const AT = V(X0 + OX, LIFT, Z0 + OZ), Q = new T.Quaternion().setFromAxisAngle(V(0, 1, 0), TURN);
  const MG = new T.Matrix4().compose(AT, Q, V(1, 1, 1)), MI = MG.clone().invert();
  const place = on => { if (on) { mg.position.copy(AT); mg.quaternion.copy(Q); } else { mg.position.set(0, 0, 0); mg.quaternion.identity(); } mg.updateMatrixWorld(true); };
  const toW = p => p.clone().applyMatrix4(MG), toT = p => p.clone().applyMatrix4(MI);
  const camW = c => { const o = { ...c, pos: toW(c.pos), look: toW(c.look) }; if (c.lens?.focus?.isVector3) o.lens = { ...c.lens, focus: toW(c.lens.focus) }; return o; };
  // the test's questions about blocks (a man lying, a blade in a block) put to Yan's world where the test's place is
  const stage2 = Object.assign(Object.create(stage), { world: { getVoxel: (x, y, z) => stage.world.getVoxel(Math.floor(X0 + OX + z + .5), y + LIFT, Math.floor(Z0 + OZ - x - .5)) } });
  /** A point of Yan's (x, y, z) in the world, and in the test's coordinates (for a figure in the group). */
  const at = (x, y, z) => V(...sets.at(x, y, z));
  const inTest = (x, z) => { const [tx, tz] = toTest(x, z); return { x: tx, z: tz }; };
  return { sets, stage, scene, OX, OZ, mg, MG, place, toW, toT, camW, stage2, at, inTest, rep: () => rep };
}
