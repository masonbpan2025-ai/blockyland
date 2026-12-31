import * as T from 'three';
import { throne, brazier } from '../../../../brokenSetsGemini4.js';
import { buildGoldport, landPlan2 } from '../../sets.js';
import * as K from '../common.js';
import { THRONE } from '../clip03/sets.js';

// Clip 5's place (I.4, the snap-cut): the Gilded Throne Hall of Goldport at night, the same hall and the same widened throne as clip 3 (clip03/sets.js THRONE), lit by braziers (CONTINUITY 2.3: "braziers (props) at night"):
// episode 1's brokenSetsGemini4 brazier() with a real warm light each, declared as the sources of cinematic-look's natural; the moon (low, cool) the key through the windows, a dim sky fill.
// Hand-made things (clips/INVENTIONS.md I5-1..): the dropped sword's twin, the crown's flight and roll.
export const F = 8;                  // the dais: everyone of this clip stands at y 8
export const DAIS = 8;
export const MOON = [.5, .3, -.8];
K.SCENE_LIGHT.e2HallNight = { place: 'qi', focus: [8, 7, 32], fogNear: 140, fogFar: 560, horizon: 0x1e2440, shadow: 24 }; // (in this page's memory only)
export const HALL_NIGHT = { sun: MOON, sunColor: 0x9db2ee, sunI: .5, exposure: 1.0, hemiSky: 0x6f86c8, hemiGround: 0x3a3448, hemiI: .7, top: 0x0a1030, fog: 0x1e2440, glow: 0x20274a, hills: 0x161a30 };
export const BRAZIERS = [[16.8, 8, 26.0], [16.8, 8, 38.2], [8.0, 6, 27.0], [8.0, 6, 37.0], [2.5, 6, 27.0], [2.5, 6, 37.0]]; // the dais's two far corners (off every path: 1.5 m from the nearest figure's mark), the nave's four

// (B-55, 2026-12-27: this clip plays the whole length of the hall: four more down the nave to the main door, for the guards; two beside the throne, for the faces before it. Clip 9 imports BRAZIERS alone and is unchanged)
const MORE = [[-7, 6, 27.4], [-7, 6, 36.6], [-14.2, 6, 27.4], [-14.2, 6, 36.6], [16.9, 8, 28.9, .8], [16.9, 8, 35.1, .8]];   // (the fourth number: its light, where it is not 5: these two stand by a white wall)

export async function makeSets() {
  const W = await K.buildWorld({ gameLand: true, merge: true, places: ['qi'], edit: st => { buildGoldport(st); } });
  const { stage } = W, { scene } = stage;
  if (stage.landPlan) stage.landPlan.places.push(...landPlan2(['goldport']).places);
  stage.groundPlane.material.color.set(0xd6c58e);
  stage.camera.far = 700; stage.camera.updateProjectionMatrix();
  const at = (x, y, z) => K.placeAt('qi', [x, y, z]);
  K.gameLook(stage, { sunDirection: () => new T.Vector3(.5, -.2, -.8).normalize() });
  const sources = [], fires = [], dim = [];
  for (const [x, y, z, cd = 5] of [...BRAZIERS, ...MORE]) {
    const b = brazier(scene, at(x, y, z), .8); fires.push(b.userData.fire); dim.push(cd < 5 ? .25 : 1);
    const l = new T.PointLight(0xffa860, cd, 16, 1.8); l.position.set(...at(x, y + 1.9, z)); scene.add(l);
    sources.push({ at: at(x, y + 1.9, z), kind: 'fire', color: '#ffa860', intensity: cd });
  }
  const night = K.siegeNight(stage, { key: 'e2HallNight', moon: MOON, light: HALL_NIGHT, sources });
  let lit = false;
  const light = () => { if (!lit) { lit = true; night.apply(); } };
  // ---- the throne as clip 3 left it (widened), on the dais, facing west
  const seat = throne(scene); seat.scale.set(THRONE.w, 1, THRONE.k); seat.position.set(...at(15.5 + .475 * (THRONE.k - 1), DAIS, 32)); seat.rotation.y = Math.PI / 2;
  return { stage, scene, at, W, light, F, seat, night, sources, fires, dim };
}
