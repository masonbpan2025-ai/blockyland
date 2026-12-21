import * as T from 'three';
import { BLOCKS as B } from '../../../../../blocks.js';
import { buildPlaces, landPlan4, placeAt4, G0, QI_GARDEN } from '../../sets.js';
import * as K from '../common.js';

// Clip 11's place (II.2c): the road outside Qi's garden gate (episode 4's sets.js `qiGarden`, in the game's land and look): the dirt road east-west (z 24..26), the game's hay bales beside it (x 4..6, z 27..28: a heap of 3 by 2, as the set has it, its
// one bale on top taken away so a man can lie on the flat of it), the garden's sandstone wall (z 18) behind the lens on the road's far side. A bright morning (LOOK L1's day, the sun low in the north-east, warm, not washed). Hand-made
// (INVENTIONS I-21): the bale on top is taken out, and two props, a sword lying on the hay (the kit's sword) and none other.
export const F = G0;
export const ST = (x, y, z) => placeAt4('qiGarden', [x, y, z]);
export const W2 = (x, z) => placeAt4('qiGarden', x, z);
const SUN = (() => { const v = new T.Vector3(.72, .5, -.42).normalize(); return [v.x, v.y, v.z]; })();
const DAY = { ...K.LIGHT_I, sun: SUN, sunColor: 0xffe2b4, sunI: 2.3, hemiSky: 0xc4d8f0, hemiGround: 0xa8a070, hemiI: 1.0, top: 0x8cb4e8, glow: 0xe8dcb4, fog: 0xdfe0cc, exposure: 1.0 };
export const HAY = { x0: 4, x1: 7, z0: 27, z1: 29, top: F + 1 };       // the heap: x 4..7, z 27..29, its flat top a metre up
export async function makeSets() {
  const W = await K.buildWorld({ gameLand: true, merge: true, places: [], edit: st => {
    buildPlaces(st, ['qiGarden']);
    const [wx, wy, wz] = ST(5, G0 + 1, 28); st.put(wx, wy, wz, B.AIR);       // the bale on top of the heap goes
    st.world.light?.relightAll?.();
  } });
  const { stage } = W, { scene } = stage;
  if (stage.landPlan) stage.landPlan.places.push(...landPlan4(['qiGarden']).places);
  stage.camera.far = 400; stage.camera.updateProjectionMatrix();
  K.SCENE_LIGHT.e4Road = { focus: ST(8, 6, 26), fogNear: 90, fogFar: 320, horizon: 0xe4dcb8, shadow: 24 };   // (in this page's memory only)
  K.gameLook(stage);
  let lit = false;
  const light = () => { if (lit) return; lit = true; K.applyLight(stage, DAY, 'e4Road'); };
  return { stage, scene, at: ST, W2, F, W, light, SUN, Q: QI_GARDEN, lightSources: [{ kind: 'sun', dir: SUN }] };
}
