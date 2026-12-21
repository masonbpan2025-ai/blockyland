// The Battle of Wallsford (STORY.md IV.2-IV.4, clips 27-32), its field: the episode's `wallsford` place (sets.js, CONTINUITY.md 2.1) built in the game's
// savanna land, sky and fog (guideline 15), its marks in the place's own coordinates (x east, z south, metres), the ground a man stands on everywhere a host
// walks (the plain, Chu's terrace two blocks up, the bank between them, the command ridge, the hills), and the battle's light (CONTINUITY.md 4: L1 at dawn for
// IV.2's plan and orders, then L5 with the dust's haze). Every clip of the battle builds its world here, so the six clips stand on one field (PLAN.md).
//
// What changed from sets.js's place (sets.js is the lead's: changed here, as redwater/field.js changes the Redwater's bed): D1 (PLAN.md 6). The north-west
// rise is replaced by a ring of hills round a hollow at FOLD_N, open to the south and south-west toward the ridge: Jin's Lower Army (Tusker-Khan and the
// hoglins) waits in it unseen from Chu's terrace, and comes out round the ring's east side onto Chu's right wing (north), as Jin's lower army did at Chengpu.
import { buildPlaces, landPlan4, placeAt4, WALLSFORD, wallsfordH, G0 } from '../../sets.js';
import * as K from '../common.js';
import { BLOCKS as B } from '../../../../../blocks.js';

export const PLACE = 'wallsford';
export const [OX, OZ] = placeAt4(PLACE, 0, 0);
/** A mark of the place in the world: at(x, y, z) -> [x, y, z]; W2(x, z) -> [x, z]. */
export const at = (x, y, z) => placeAt4(PLACE, [x, y, z]);
export const W2 = (x, z) => placeAt4(PLACE, x, z);
export { WALLSFORD, G0 };
const W4 = WALLSFORD;
const sm = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const hash = (x, z, k) => { const v = Math.sin(x * 127.1 + z * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };

/** D1: the north-west hills, a ring round a hollow (the Lower Army's), open to the south and south-west (toward the ridge). */
export const FOLD_N = { c: [-92, -90], r: [11, 22] };
function foldNH(x, z) {
  const [cx, cz] = FOLD_N.c, [r0, r1] = FOLD_N.r, dx = x - cx, dz = z - cz, r = Math.hypot(dx, dz);
  if (r <= r0) return 0;
  if (dz > 4 && dx < 10 && r < r1 + 10) return 0;   // the opening, south and south-west
  const mid = (r0 + r1) / 2, k = r <= mid ? sm(r0, mid, r) : 1 - sm(mid, r1 + 9, r);
  return Math.round(k * (6 + 1.4 * hash(Math.floor(x / 5), Math.floor(z / 5), 3)));
}
const inNW = (x, z) => x < -12 && z < -50;
/** The height of the land (blocks over the ground) at a column of the place, D1 included. */
export function landH(x, z) {
  if (!inNW(x, z)) return wallsfordH(x, z);
  const ridge = W4.ridgeH * sm(-116, -136, x) * sm(70, 46, Math.abs(z));
  return Math.max(Math.round(ridge), foldNH(x, z));
}
/** Where a figure stands (y) at (x, z), the place's own coordinates. */
export const standY = (x, z) => G0 + landH(Math.floor(x), Math.floor(z));
/** The ground under a copy: as standY, and off the bank's edge the arc of a man who runs off it at `v` m/s (allianceRushPlan.groundY) so he drops 2 blocks in the air, not in one frame. */
export function copyY(x, z, v = 3) {
  const g = standY(x, z);
  if (x >= W4.bank || x < W4.bank - 4) return g;
  const d = W4.bank - x, fall = 4.9 * (d / Math.max(2, v)) ** 2;
  return Math.max(g, G0 + W4.terrace - fall);
}

/** The marks of the battle (PLAN.md 2-3). */
export const MARKS = {
  bank: W4.bank, terraceY: G0 + W4.terrace, jinFront: W4.jinFront, chuFront: W4.chuFront,
  ridgeY: G0 + W4.ridgeH,
  caspian: [-137.2, 0], hugh: [-137.6, -1.7], xavier: [-137.6, 1.7], guards: [[-139.8, -3.0], [-139.8, 3.0]],
  jinDrums: [[-140.4, -6.4], [-140.4, -8.2], [-140.4, -10.0]],
  george: [-61.0, 16.6],
  zoltan: [49.9, 0], bearer: [50.6, 1.9], chuDrums: [[52.5, -1.7], [52.5, 1.7]],
  hollowN: FOLD_N.c, tusker: [-86.5, -88.5], fold: W4.fold,
};

// The light of the battle's dawn (CONTINUITY.md 4, L1): the sun just up in the east-south-east (bearing 112, 13 degrees), warm and low; the sky's light cool;
// a little haze of dust in the far air. Jin faces the sun (east); Chu has it at its back, so Chu's faces are lit by a per-shot cheat in the clips.
export const SUN = [.903, .225, .365];
export const LIGHT = { ...K.LIGHT_I, sun: SUN, sunColor: 0xffc890, sunI: 2.5, hemiSky: 0xa9b9d8, hemiGround: 0x8c7658, hemiI: .9,
  top: 0x6e8ec6, horizon: 0xf2caa2, glow: 0xffb878, fog: 0xd9c4a8, exposure: 1.04, hills: 0x8e8470 };

/**
 * The world of the battle: the game's land with the place, the north-west hills, the light. -> { stage, scene, light, at, W2, OX, OZ, ... }
 * clear: more boxes [x0, z0, x1, z1] (the place's own) whose plants and trees are cleared down to the ground (a lens's way).
 */
export async function makeField({ far = 900, clear = [] } = {}) {
  const AIR = B.AIR ?? 0;
  const W = await K.buildWorld({ gameLand: true, merge: true, places: [], edit: st => {
    buildPlaces(st, [PLACE]);
    const put = (x, y, z, id) => st.put(x + OX, y, z + OZ, id), get = (x, y, z) => st.world.getVoxel(x + OX, y, z + OZ);
    // D1: the north-west columns laid again at landH (the rise taken down, the ring of hills put up), their trees and plants cleared
    const [cx, cz] = FOLD_N.c, R = FOLD_N.r[1] + 12;
    for (let x = -144; x <= -12; x++) for (let z = -112; z <= -50; z++) {
      const h0 = wallsfordH(x, z), h = landH(x, z), near = Math.hypot(x - cx, z - cz) < R;
      if (h === h0 && !near) continue;
      const top = G0 - 1 + h, oldTop = G0 - 1 + h0, path = get(x, oldTop, z) === B.DIRT_PATH || get(x, oldTop, z) === B.COARSE_DIRT;
      for (let y = Math.min(top, oldTop) - 2; y < top; y++) put(x, y, z, B.DIRT);
      put(x, top, z, path ? get(x, oldTop, z) : hash(x, z, 9) < .12 ? B.COARSE_DIRT : B.GRASS);
      for (let y = top + 1; y <= G0 + 22; y++) if (get(x, y, z) !== AIR) put(x, y, z, AIR);
      if (h > 1 && hash(x, z, 11) < .1) put(x, top + 1, z, B.SHORT_GRASS ?? AIR);
    }
    for (const [x0, z0, x1, z1] of clear) for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) for (let y = G0 + landH(x, z); y <= G0 + 22; y++) if (get(x, y, z) !== AIR) put(x, y, z, AIR);
    st.world.light?.relightAll?.();
  } });
  const { stage } = W, { scene } = stage;
  if (stage.landPlan) stage.landPlan.places.push(...landPlan4([PLACE]).places);
  stage.camera.far = far; stage.camera.updateProjectionMatrix();
  K.SCENE_LIGHT.e4Wallsford = { focus: at(-20, G0 + 2, 0), fogNear: 140, fogFar: 620, horizon: LIGHT.horizon, shadow: 90 };   // (in this page's memory only)
  K.gameLook(stage);
  let lit = false;
  const light = () => { if (lit) return; lit = true; K.applyLight(stage, LIGHT, 'e4Wallsford'); };
  return { stage, scene, W, light, at, W2, OX, OZ, G0, standY, copyY, landH, MARKS, LIGHT, SUN, FOLD_N };
}
