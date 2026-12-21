// Westmarch's gate yard (clip 9, II.1; B-10, 2026-12-18): Westmarch as episode 3's sets.js builds it (the oak palisade, the main street, the square, the house rows), with the
// WEST QUARTER cleared (x -39..-12, z -17..17: the houses of the west rows, which clip 12's rebuild and clip 30's burning roofs never look at: they stand in the east and
// round the square), so that the gate yard is open ground: the main street cobbled from the gate to the square, a few plots of golden wheat by the palisade (the
// story: "a few plots"), hay, barrels, a pig's pen; and the trees outside the west palisade taken away so that the Horde stands on the open meadow before the gate.
// The fight-scenes test's yard (fightScenesMoves.js, its own coordinates, x east, z south, the lens on its +z side) is one Group `mg` laid in this yard turned -90
// degrees (the pattern of yanBattle/field.js): test (x, y, z) -> Westmarch (XC + z, y + LIFT, ZC - x). Its lenses stand on Westmarch's east side of the fights and look west,
// at the fights with the burst gate and the pouring Horde behind them; the test's sun is Westmarch's afternoon sun from the east.
import * as T from 'three';
import { BLOCKS as B } from '../../../../../blocks.js';
import { blockTex, blockMaterial, texBox, rand } from '../../../../claudeStage.js';
import { buildPlaces, landPlan3, placeAt3, G0, PLACES3 } from '../../sets.js';
import * as K from '../common.js';

export const GYT = 3, LIFT = G0 - GYT, XC = -27, ZC = .5, TURN = Math.PI / 2;
export const toWest = (tx, tz) => [XC + tz, ZC - tx];
export const toTest = (X, Z) => [ZC - Z, X - XC];
/** The land east of the village that clip 10 plays on (a flat meadow and the road, to x EAST_X), and the water cauldron by the road. */
export const EAST_X = 235, CAULDRON = [88, 12];
export const GATE_X = -39.5, GATE_Z0 = -2, GATE_Z1 = 3;         // the gate: the block column x -40 (centre -39.5), open z -2..2 (the blocks), so -2..3 in metres
/** The afternoon: the sun low in the east behind the lenses (the fights' lenses look west), warm; the game's sky and fog (K.applyLight). */
export const SUN = { dir: [.80, .50, .12], color: '#ffd9a0', intensity: 2.5 };
export const LIGHT_PM = { ...K.LIGHT_I, sun: SUN.dir, sunColor: 0xffd9a0, sunI: 2.5, hemiSky: 0xbcd4f0, hemiGround: 0x9aa070, hemiI: 1.15, top: 0x8fbce8, glow: 0xf2e6c8, fog: 0xcfdce6, horizon: 0xcfdce6 };
export const LIGHT_SMOKE = { ...LIGHT_PM, sunColor: 0xffc880, sunI: 1.9, hemiSky: 0xb0b8c4, hemiI: 1.0, top: 0x7c98b8, fog: 0xb8b0a8, horizon: 0xb8b0a8 };

const hs = (i, k) => { const v = Math.sin((i + 1) * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };

/** The oak ram (episode 1's: clip 2's buildRam, not exported there; the same trunk as clip 11's beam): dark oak trunk .68 x .68 x 5.4 with its blackstone head (local -z), its frame, roof and four wheels. */
export async function buildRam(scene) {
  const [log, roof, iron] = await Promise.all(['dark_oak_log', 'oak_planks', 'blackstone'].map(async key => blockMaterial(await blockTex(key + '.png'))));
  const frame = new T.Group(), trunk = new T.Group(); scene.add(frame); frame.add(trunk); frame.name = 'batteringRam';
  texBox(trunk, [.68, .68, 5.4], [0, 1.45, 0], log); texBox(trunk, [.86, .86, .95], [0, 1.45, -2.95], iron);
  for (const side of [-1, 1]) {
    texBox(frame, [.24, .24, 4.6], [1.25 * side, 3.05, 0], log);
    texBox(frame, [1.9, .18, 5.4 - (side > 0 ? .04 : 0)], [.78 * side, 3.35, 0], roof).rotation.z = -.48 * side;
    for (const z of [-2, 2]) texBox(frame, [.28, 2.75, .28], [1.25 * side, 1.75, z], log);
  }
  const wheels = [-1.9, 1.9].flatMap(z => [-1.38, 1.38].map(x => { const pivot = new T.Group(); pivot.position.set(x, .62, z); frame.add(pivot);
    const wheel = new T.Mesh(new T.CylinderGeometry(.62, .62, .24, 12), log); wheel.rotation.z = Math.PI / 2; wheel.castShadow = true; pivot.add(wheel); return pivot; }));
  return { frame, trunk, wheels };
}

/** The gate's two leaves (oak planks in dark oak bands), hinged on the palisade's posts at z -2 and 3, each 2.5 m wide and 3.3 high, in the doorway; `open(k)` swings both inward (toward +x). */
async function buildLeaves(scene, at) {
  const [plank, band] = await Promise.all(['oak_planks', 'dark_oak_log'].map(async key => blockMaterial(await blockTex(key + '.png'))));
  const leaves = [-1, 1].map(side => {
    const pivot = new T.Group(), z = side < 0 ? GATE_Z0 : GATE_Z1; pivot.position.set(...at(GATE_X, G0, z)); scene.add(pivot);
    const L = new T.Group(); pivot.add(L); const dir = side < 0 ? 1 : -1;       // (the north leaf lies on +z of its hinge, the south on -z)
    // (round 03, B-12: no two faces in one plane, 1 cm or more apart: the plank x +-.15, y .02-3.28, z .04-2.30; the horizontal bands x +-.18, z .06-2.40, 2 cm in from the hinge; the vertical band proud: x +-.20, y .01-3.33, z 2.26-2.52)
    texBox(L, [.3, 3.26, 2.26], [0, 1.65, dir * 1.17], plank);
    for (const y of [.4, 1.65, 2.9]) texBox(L, [.36, .26, 2.34], [0, y, dir * 1.23], band);
    texBox(L, [.4, 3.32, .26], [0, 1.67, dir * 2.39], band);
    return { pivot, side };
  });
  let shut = true;
  const set = (k, wobble = 0) => { for (const l of leaves) { l.pivot.rotation.y = (l.side < 0 ? 1 : -1) * (k * 1.5 + wobble); } shut = k < .001; };
  return { leaves, set, group: leaves.map(l => l.pivot), get shut() { return shut; } };
}

export async function makeField({ site = {}, cauldron = true } = {}) {
  const SITE = { xc: XC, zc: ZC, turn: TURN, ...site };            // (clip 10 lays the fight-scenes test's world on the east road: its own centre and turn)
  const [ox, , oz] = placeAt3('westmarch', [0, 0, 0]), [bx0, bz0, bx1, bz1] = PLACES3.westmarch.box;
  const Y = G0 - 1;
  const W = await K.buildWorld({ gameLand: true, merge: true, places: [], edit: st => {
    for (let cx = (bx0 + ox) >> 4; cx <= (EAST_X + ox) >> 4; cx++) for (let cz = (bz0 + oz) >> 4; cz <= (bz1 + oz) >> 4; cz++) st.world.getOrCreateChunk(cx, cz);
    buildPlaces(st, ['westmarch']);
    const put = (x, y, z, id) => st.put(x + ox, y, z + oz, id);
    const air = (x0, z0, x1, z1) => { for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) { for (let y = G0; y <= G0 + 14; y++) put(x, y, z, B.AIR); put(x, Y, z, B.GRASS); } };
    air(64, -48, EAST_X, 47);                                                       // (clip 10: the meadow and the road east of the box, flat)
    for (let x = 64; x <= EAST_X; x++) for (let z = -2; z <= 2; z++) put(x, Y, z, Math.abs(z) === 2 ? B.COARSE_DIRT : B.DIRT_PATH);
    air(41, 31, 63, 47); air(41, -48, 63, -31);                                      // (the meadow north and south of the wheat, where the routed Horde runs)
    if (cauldron) put(CAULDRON[0], G0, CAULDRON[1], B.WATER_CAULDRON);   // (clip 10's torch's target; clip 9 has none on its road)
    air(-39, -17, -12, 17);                                                         // the west quarter's houses taken away: the gate yard
    air(-66, -40, -41, 40);                                                         // the trees outside the west palisade: the meadow the Horde stands on
    for (let x = -64; x <= -41; x++) for (let z = -2; z <= 2; z++) put(x, Y, z, Math.abs(z) === 2 ? B.COARSE_DIRT : B.DIRT_PATH);   // (the road out of the gate, as the set has it)
    for (let x = -39; x <= -11; x++) for (let z = -2; z <= 2; z++) put(x, Y, z, Math.abs(z) === 2 ? B.DIRT_PATH : B.COBBLESTONE);        // the cobblestone lane from the gate to the square
    // the plots of wheat by the palisade (inside, north and south of the yard), a row of water between their beds
    for (const [x0, z0, x1, z1] of [[-37, -30, -28, -23], [-37, 23, -28, 30]]) for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
      if ((x - x0) % 5 === 4) { put(x, Y, z, B.WATER); continue; } put(x, Y, z, B.FARMLAND); put(x, G0, z, B.WHEAT); }
    for (const [x, z] of [[-38, -8], [-38, -7], [-38, 9], [-37, 9], [-37, -8]]) put(x, G0, z, (x + z) % 2 ? B.HAY_BLOCK : B.BARREL);   // hay and barrels by the palisade
    for (const [x, z] of [[-34, -19], [-33, -19], [-32, -19], [-34, -18], [-31, -19]]) put(x, G0, z, B.OAK_FENCE ?? B.OAK_PLANKS);    // (the pig's pen)
    st.world.light?.relightAll?.();
  } });
  const { stage } = W, { scene } = stage;
  if (stage.landPlan) stage.landPlan.places.push(...landPlan3(['westmarch']).places);
  { const pl = stage.landPlan?.places.at(-1); if (pl && EAST_X > 63) pl.keep = [...pl.keep, [64 + ox, bz0 + oz, EAST_X + ox, bz1 + oz]]; }   // (clip 10: the film's meadow and road east of the box stay, the game's land does not grow over them)
  stage.camera.far = 700; stage.camera.updateProjectionMatrix();
  const at = (x, y, z) => placeAt3('westmarch', [x, y, z]), [OX, , OZ] = at(0, 0, 0);
  K.SCENE_LIGHT.e3Westmarch = { focus: at(-28, 6, 0), fogNear: 150, fogFar: 520, horizon: 0xc4d4e0, shadow: 70 };
  K.gameLook(stage);
  const groundY = (x, z) => { const g = stage.groundAt?.(x + OX, z + OZ); return typeof g === 'number' && isFinite(g) ? g : G0; };
  // what a man's feet may not enter: any block at his shin or hip height (the palisade and its posts, the houses, hay, barrels, fences, wheat); place coordinates
  const blockedAt = (x, z) => { const X = Math.floor(x) + OX, Z = Math.floor(z) + OZ; return !!(stage.world.getVoxel(X, G0, Z) || stage.world.getVoxel(X, G0 + 1, Z)); };
  let lit = null; const light = (L, key = 'e3Westmarch') => { if (lit === L) return; lit = L; K.applyLight(stage, L, key); };
  // ---- the group of the test's world (test coordinates), laid in the yard
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const mg = new T.Group(); mg.name = 'the gate yard (the fight-scenes test\'s world)'; scene.add(mg);
  const AT = V(SITE.xc + OX, LIFT, SITE.zc + OZ), Q = new T.Quaternion().setFromAxisAngle(V(0, 1, 0), SITE.turn), MG = new T.Matrix4().compose(AT, Q, V(1, 1, 1)), MI = MG.clone().invert();
  const place = on => { if (on) { mg.position.copy(AT); mg.quaternion.copy(Q); } else { mg.position.set(0, 0, 0); mg.quaternion.identity(); } mg.updateMatrixWorld(true); };
  const toW = p => p.clone().applyMatrix4(MG), toT = p => p.clone().applyMatrix4(MI);
  const camW = c => { const o = { ...c, pos: toW(c.pos), look: toW(c.look) }; if (c.lens?.focus?.isVector3) o.lens = { ...c.lens, focus: toW(c.lens.focus) }; return o; };
  // a test-coordinate (x, z) in the world (metres, with the place's offset), and a direction turned
  const wp = (tx, tz, y = G0) => { const [X, Z] = toWest(tx, tz); return [X + OX, y, Z + OZ]; };
  const wd = (dx, dz) => [dz, -dx];
  const ram = await buildRam(scene), gate = await buildLeaves(scene, at);
  ram.frame.rotation.y = -Math.PI / 2; ram.frame.position.set(...at(-43.85, G0, GATE_Z0 + 2.5));
  return { stage, scene, at, OX, OZ, W, groundY, blockedAt, light, mg, MG, MI, place, toW, toT, camW, wp, wd, ram, gate, hs, rand };
}
