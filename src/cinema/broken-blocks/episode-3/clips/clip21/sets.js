import * as T from 'three';
import { buildPlaces, landPlan3, placeAt3, G0 } from '../../sets.js';
import { raiseStonehill } from '../../pockets.js';
import * as K from '../common.js';

// Clip 21's place (III.6): Reedford as clip 14 builds it (sets.js reedford: the alliance-rush field, x east, z south; the levee x 48..60 top y 6, the reeds x 62-63, the shallows x 64..69, the Heron x 70..109 running north to south,
// Fenwall's cliffs x 114..139), imported through the same calls (clip14/sets.js is not edited), with Stonehill raised in the same world for the third flash (the masons' houses; pockets.js raiseStonehill) and the afternoon after the battle:
// the sun lower and warmer than clip 14's morning, no mist. Local coordinates are the field's own.
const LIGHT_PM = { ...K.LIGHT_I, sun: [-.55, .4, -.45], sunColor: 0xffe0b0, sunI: 3.0, hemiSky: 0xbfd0e8, hemiGround: 0x9aa490, hemiI: 1.5, top: 0x8fb0d8, horizon: 0xd6e2ea, glow: 0xfff0d8, fog: 0xd2dde4, exposure: 1.0 };
export async function makeSets() {
  const ST = (x, y, z) => placeAt3('reedford', [x, y, z]);
  const W = await K.buildWorld({ gameLand: true, merge: true, places: [], edit: st => { buildPlaces(st, ['reedford']); raiseStonehill(st); st.world.light?.relightAll?.(); } });
  const { stage } = W, { scene } = stage;
  if (stage.landPlan) stage.landPlan.places.push(...landPlan3(['reedford', 'stonehill']).places);
  stage.camera.far = 700; stage.camera.updateProjectionMatrix();
  K.SCENE_LIGHT.e3Reedford21 = { focus: ST(40, 5, 0), fogNear: 90, fogFar: 460, horizon: 0xd6e2ea, shadow: 125 };
  K.gameLook(stage);
  const at = ST, [OX, , OZ] = at(0, 0, 0);
  const groundY = (x, z) => { const g = stage.groundAt?.(x + OX, z + OZ); return typeof g === 'number' && isFinite(g) ? g : G0; };
  let lit = false; const light = () => { if (lit) return; lit = true; K.applyLight(stage, LIGHT_PM, 'e3Reedford21'); };
  const forgetLight = () => { lit = false; };
  return { stage, scene, at, W, light, forgetLight, groundY, OX, OZ, G0, LIGHT_PM };
}

// ---- the Emperor's crimson standard (Haldor sets it upright in the mud beside Vira's lead boat in clip 20; it stands there in clip 21): ONE placement for both clips, in the field's own coordinates (x east, z south), on the mud at the foot of the levee's east face
export const STANDARD = { x: 61.7, z: 3.6 };
/** A banner: a pole (the hand's fist is at y = 0 of the group, as clip 13's bearers carry it), a gold finial, a cross-bar and the cloth in two colours; the cloth's face is local +-z: a bearer facing east shows it to the river. */
export const BANNER_SIDE = .065;   // the bar's, the cloth's and the trim's centre off the pole's axis (the pole's face is at .03; the bar is .06 thick, the cloth .03, the trim .035)
export function bannerGroup(cloth, trim, tall = 1) {
  const g = new T.Group(); g.name = 'banner'; g.userData.hold = 'upright';
  const part = (sz, p, c) => { const m = new T.Mesh(new T.BoxGeometry(...sz), new T.MeshLambertMaterial({ color: c, side: T.DoubleSide })); m.position.set(...p); m.castShadow = true; g.add(m); return m; };
  part([.06, 4.3, .06], [0, 1.35, 0], 0x6b4a2a); part([.07, .1, .07], [0, 3.68, 0], 0xd8b040); part([.96, .06, .06], [0, 3.38, BANNER_SIDE], 0x6b4a2a); const c = part([.9, 1.5, .03], [0, 2.6, BANNER_SIDE], cloth); part([.9, .34, .035], [0, 2.7, BANNER_SIDE], trim); g.userData.cloth = c;   // B-27 (2026-12-21, "the flags are stuck inside the poles"): the bar, cloth and trim hang BANNER_SIDE beside the pole (clips/banner.js's carriedBanner shift, in this banner's own axis: its cloth faces local +-z), the bar touching the pole's face, never through it
  if (tall !== 1) g.scale.setScalar(tall);
  return g;
}
/** The standard of the Emperor Ilian (clip 13's fourth banner and clip 3's second: crimson cloth, gold trim, 1.12 tall; STORY III.6 R15) in the scene, hidden; the caller puts it in a fist (add to the hand, y -.25) or plants it (setStandard). */
export function makeStandard(scene) { const g = bannerGroup(0xb02020, 0xd8b040, 1.12); g.name = 'standard of the Emperor'; g.visible = false; scene.add(g); return g; }
