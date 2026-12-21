import * as T from 'three';
import { BLOCKS as B } from '../../../../../blocks.js';
import { buildPlaces, landPlan4, placeAt4, G0, QI_GARDEN } from '../../sets.js';
import * as K from '../common.js';

// Clip 10's place (II.2b): Qi's walled rose garden (episode 4's sets.js `qiGarden`, in the game's land and look): the pavilion x -4..4, z -16..-8, its table (x -2..2, z -11, top 1 m up) and bench (x -1..1, z -10, the seat 0.5 m up),
// the garden gate (x -1..1, z 18) with its chiselled lintel as "the garden's arch". At golden hour (LOOK L1): a low sun from the north, warm, not washed. Hand-made (INVENTIONS I-10a): the pavilion's roof and posts are removed (the floor, table and bench stay in the open) and roses and poppies are planted round it, so the low sun reaches the faces at the table.
export const F = G0;
export const ST = (x, y, z) => placeAt4('qiGarden', [x, y, z]);
export const W2 = (x, z) => placeAt4('qiGarden', x, z);
const SUN = (() => { const v = new T.Vector3(-.25, .5, -.82).normalize(); return [v.x, v.y, v.z]; })();
const GOLD = { ...K.LIGHT_I, sun: SUN, sunColor: 0xffc890, sunI: 2.2, hemiSky: 0xc4d4e8, hemiGround: 0xa89868, hemiI: .95, top: 0x9cbce4, glow: 0xe2c898, fog: 0xe0cfa8, exposure: 1.0 };
export async function makeSets() {
  const Q = QI_GARDEN;
  const W = await K.buildWorld({ gameLand: true, merge: true, places: [], edit: st => {
    buildPlaces(st, ['qiGarden']);
    const [px0, pz0, px1, pz1] = Q.pavilion;
    for (let x = px0 - 1; x <= px1 + 1; x++) for (let z = pz0 - 1; z <= pz1 + 1; z++) for (const y of [G0 + 4, G0 + 5]) { const [wx, wy, wz] = ST(x, y, z); st.put(wx, wy, wz, B.AIR); }   // the roof goes: the floor, the table and the bench stand in the open under the low sun
    for (const [x, z] of [[px0, pz0], [px1, pz0], [px0, pz1], [px1, pz1]]) for (let y = G0; y <= G0 + 3; y++) { const [wx, wy, wz] = ST(x, y, z); st.put(wx, wy, wz, B.AIR); }
    // roses and poppies round the pavilion and along the path (the game's bushes), where the shots look
    const bloom = (x, z) => { const r = ((x * 73 + z * 151) % 11 + 11) % 11; return r < 5 ? B.ROSE_BUSH : r < 8 ? B.POPPY : r < 9 ? B.PEONY : null; };
    for (let x = -12; x <= 12; x++) for (let z = -20; z <= -3; z++) {
      const onFloor = x >= px0 - 1 && x <= px1 + 1 && z >= pz0 - 1 && z <= pz1 + 1, onPath = Math.abs(x + .5) <= 1.5 && z > pz1, f = bloom(x, z);
      if (onFloor || onPath || !f || (x * 31 + z * 17) % 3 === 0) continue;
      const [wx, wy, wz] = ST(x, G0, z); st.put(wx, wy, wz, f);
    }
    st.world.light?.relightAll?.();
  } });
  const { stage } = W, { scene } = stage;
  if (stage.landPlan) stage.landPlan.places.push(...landPlan4(['qiGarden']).places);
  stage.camera.far = 400; stage.camera.updateProjectionMatrix();
  K.SCENE_LIGHT.e4Qi = { focus: ST(0, 6, -11), fogNear: 90, fogFar: 320, horizon: 0xe9d3a8, shadow: 24 };   // (in this page's memory only: episode 1's file is not edited)
  K.gameLook(stage);
  let lit = false;
  const light = () => { if (lit) return; lit = true; K.applyLight(stage, GOLD, 'e4Qi'); };
  return { stage, scene, at: ST, W2, F, W, light, SUN, Q, lightSources: [{ kind: 'sun', dir: SUN }] };
}
