import * as T from 'three';
import { buildPlaces, landPlan4, placeAt4, G0 } from '../../sets.js';
import * as K from '../common.js';

// Clip 16's place (II.4a): Qin's parade ground, episode 1's own set (brokenSetsGemini4.js qin(), taken as it is, never rebuilt): the blackstone wall (x -100..-68, z -8..-4) with the gate tower (x -88..-80) and the red banners on the wall's
// face, the badlands' red sand and terracotta all round, mesas, the supply tents at the field's edge; the parade ground is the open field south of the wall (z > -2), x -92..-60, z 0..47. Late afternoon of a clear day, the sun low from the east:
// the faces of the pair on the field (Magnus turned north, Caspian south) take it from the side, a soft fill light that follows the lens in the close shots.
export const F = G0;
export const ST = (x, y, z) => placeAt4('qin', [x, y, z]);
export const W2 = (x, z) => placeAt4('qin', x, z);
const SUN = (() => { const v = new T.Vector3(.85, .5, .2).normalize(); return [v.x, v.y, v.z]; })();
const DAY = { ...K.LIGHT_I, sun: SUN, sunColor: 0xffe2b4, sunI: 3.1, hemiSky: 0xb4cdf4, hemiGround: 0x9a6a4a, hemiI: .95, top: 0x86b4ea, glow: 0xf2dcc0, fog: 0xe4d2bc, exposure: 1.0 };
export async function makeSets() {
  const W = await K.buildWorld({ gameLand: true, merge: true, places: [], edit: st => { buildPlaces(st, ['qin']); st.world.light?.relightAll?.(); } });
  const { stage } = W, { scene } = stage;
  if (stage.landPlan) stage.landPlan.places.push(...landPlan4(['qin']).places);
  stage.camera.far = 500; stage.camera.updateProjectionMatrix();
  K.SCENE_LIGHT.e4Qin = { focus: ST(-84, 4, 16), fogNear: 140, fogFar: 460, horizon: 0xe8d6c0, shadow: 40 };   // (in this page's memory only: episode 1's file is not edited)
  K.gameLook(stage);
  const fill = new T.PointLight(0xfff0dc, 0, 7, 2); scene.add(fill);
  let lit = false;
  const light = () => { if (lit) return; lit = true; K.applyLight(stage, DAY, 'e4Qin'); };
  return { stage, scene, at: ST, W2, F, W, light, SUN, fill, lightSources: [{ kind: 'sun', dir: SUN }] };
}
