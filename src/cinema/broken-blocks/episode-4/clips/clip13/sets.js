import * as T from 'three';
import { buildPlaces, landPlan4, placeAt4, G0, SORREL_WALLS } from '../../sets.js';
import * as K from '../common.js';

// Clip 13's place (II.2e): Sorrel's yard (episode 4's sets.js `sorrelWalls`, in the game's land and look), by day: the paved yard x -14..10, z -31..-11 under the city wall (z -10..-8, the yard's south side), Sorin's dais (stone bricks, a block high) and his
// chair (the game's dark oak stairs, the back to the wall) at x -11, z -11, the low block for his leg (a stone-brick slab) before it at z -12, the side lane to the east (x 11..47, z -27..-21) between the houses. Nothing is hand-made here but the light: a bright day,
// the sun high from the north-east so the faces of the yard (all turned north) take it, a soft fill light that follows the lens in the close shots.
export const F = G0, FD = G0 + 1;                 // the yard's floor; the dais's top (the chair's seat is 0.5 over it)
export const ST = (x, y, z) => placeAt4('sorrelWalls', [x, y, z]);
export const W2 = (x, z) => placeAt4('sorrelWalls', x, z);
const SUN = (() => { const v = new T.Vector3(.3, .8, -.5).normalize(); return [v.x, v.y, v.z]; })();
const DAY = { ...K.LIGHT_I, sun: SUN, sunColor: 0xfff0d4, sunI: 3.0, hemiSky: 0xbcd6ff, hemiGround: 0x8a7a5a, hemiI: .95, top: 0x8cc0f0, glow: 0xe8f0f8, fog: 0xd8e8f4, exposure: 1.0 };
export async function makeSets() {
  const W = await K.buildWorld({ gameLand: true, merge: true, places: [], edit: st => { buildPlaces(st, ['sorrelWalls']); st.world.light?.relightAll?.(); } });
  const { stage } = W, { scene } = stage;
  if (stage.landPlan) stage.landPlan.places.push(...landPlan4(['sorrelWalls']).places);
  stage.camera.far = 400; stage.camera.updateProjectionMatrix();
  K.SCENE_LIGHT.e4Yard = { focus: ST(-2, 4, -19), fogNear: 120, fogFar: 420, horizon: 0xd8ecf8, shadow: 34 };   // (in this page's memory only: episode 1's file is not edited)
  K.gameLook(stage);
  const fill = new T.PointLight(0xfff0dc, 0, 7, 2); scene.add(fill);
  let lit = false;
  const light = () => { if (lit) return; lit = true; K.applyLight(stage, DAY, 'e4Yard'); };
  return { stage, scene, at: ST, W2, F, FD, W, light, SUN, fill, S: SORREL_WALLS, lightSources: [{ kind: 'sun', dir: SUN }] };
}
