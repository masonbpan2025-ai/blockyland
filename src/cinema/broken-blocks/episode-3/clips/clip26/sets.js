import * as T from 'three';
import { buildGoldport, landPlan2 } from '../../../episode-2/sets.js';
import { landPlan3, buildPlaces, G0 } from '../../sets.js';
import * as K from '../common.js';
import { raiseHall, F, DAIS } from './hall.js';
import { sickroomEdit, raiseSickroom, ST } from './sickroom.js';
export { F, DAIS, G0, ST };

// Clip 26's world (row 22 of PLAN.md, V.1: the soft court): Goldport's Gilded Throne Hall by day (hall.js, which clips 29-31 import: episode 2's sets and throne, imported unchanged), Qi's sand beside it for the flash of Jasper, and the chambers
// 1.6 km off with Galen's sickroom (sickroom.js, which clips 27-28 import) for the flash of Galen in his sickbed: all in ONE world (PLAN 4.4: a flash is staged in the movie's own place, nothing is far or dear). Each shot's own light (`light`).
const LIGHT_HALL = { ...K.LIGHT_I, sunI: 2.5, hemiI: 1.0 };                                          // the hall's own light, warm and soft (CONTINUITY: "V.1 day, the throne hall's own light")
const LIGHT_BEACH = { ...K.LIGHT_I, sun: [.5, .55, -.2], sunColor: 0xfff0d0, sunI: 2.6, hemiI: .9 };   // the sand east of the city, mid-afternoon
const LIGHT_SICK = { ...K.LIGHT_I, sun: [.1, .9, .1], sunColor: 0xc9d4ff, sunI: .45, hemiSky: 0x8ea2c8, hemiGround: 0x4a4038, hemiI: .5, exposure: 1.25 };   // a shuttered room: the day only at the window
K.SCENE_LIGHT.e3Beach = { place: 'qi', focus: [62, 4, 24], fogNear: 140, fogFar: 560, horizon: 0xd8ecf8, shadow: 24 };
export async function makeSets({ also } = {}) {
  const W = await K.buildWorld({ gameLand: true, merge: true, places: ['qi'], edit: st => { buildGoldport(st); buildPlaces(st, ['chambers']); sickroomEdit(st); also?.(st); st.world.light?.relightAll?.(); } });
  const { stage } = W, { scene } = stage;
  if (stage.landPlan) stage.landPlan.places.push(...landPlan2(['goldport']).places, ...landPlan3(['chambers']).places);
  stage.groundPlane.material.color.set(0xd6c58e);
  stage.camera.far = 700; stage.camera.updateProjectionMatrix();
  const at = (x, y, z) => K.placeAt('qi', [x, y, z]);                                                 // the hall's own marks (and Qi's sand east of it)
  K.SCENE_LIGHT.e3Sick = { focus: ST(11, 6, 0), fogNear: 60, fogFar: 300, horizon: 0x2a2f3c, shadow: 12 };
  let skyOf = null; K.gameLook(stage, { sunDirection: t => skyOf?.(t) ?? null });
  const hall = await raiseHall(scene, at), room = raiseSickroom(scene);
  let lit = null;
  const light = key => { if (lit !== key) { lit = key; K.applyLight(stage, key === 'e3Sick' ? LIGHT_SICK : key === 'e3Beach' ? LIGHT_BEACH : LIGHT_HALL, key); } };
  const forgetLight = () => { lit = null; };
  return { stage, scene, at, ST, W, F, DAIS, hall, room, light, forgetLight, lightSources: hall.sources, sickSources: room.sources, sky: g => { skyOf = g; } };
}
