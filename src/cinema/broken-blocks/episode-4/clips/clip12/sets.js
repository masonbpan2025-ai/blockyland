import * as T from 'three';
import { BLOCKS as B } from '../../../../../blocks.js';
import { blockMaterial, blockTex, texBox } from '../../../../claudeStage.js';
import { buildPlaces, landPlan4, placeAt4, G0, CAIRNHOLD_MARKS } from '../../sets.js';
import * as K from '../common.js';

// Clip 12's places (II.2d): Cairnhold (episode 4's sets.js `cairnhold`, in the game's land and look) at midday, a bright day (LOOK N6 by the window, N1 in the street): the bathhouse x 12..20, z 5..13 with its pool x 14..18, z 7..11 (a metre deep: a man in it is
// waist-deep, I-1) and the window in its south wall at (16, G0+1, 13); the street z -2..2 and the town's east gate at x 44. Hand-made (INVENTIONS I-24..I-26): a skylight in the bathhouse's roof over the pool so the day's sun reaches the water; the
// window's oak shutter and the gate's two oak leaves as swinging boxes of the game's door and plank textures (the voxel trapdoor and doors are taken out) so they can bang shut on the film's clock; a soft warm bounce inside the bathhouse, by the pool's south edge, that falls through the window on the duke's face (the wall shades him).
export const F = G0;
export const ST = (x, y, z) => placeAt4('cairnhold', [x, y, z]);
export const W2 = (x, z) => placeAt4('cairnhold', x, z);
const M = CAIRNHOLD_MARKS, [WX, , WZ] = M.window, WY = G0 + 2, GX = 44;   // (the window is lifted one block in this page's world: its sill 2 m over the yard, so the duke stands on a barrel)
const SUN = (() => { const v = new T.Vector3(.35, .8, -.45).normalize(); return [v.x, v.y, v.z]; })();
const DAY = { ...K.LIGHT_I, sun: SUN, sunColor: 0xfff0d4, sunI: 3.0, hemiSky: 0xbcd6ff, hemiGround: 0x8a7a5a, hemiI: .95, top: 0x8cc0f0, glow: 0xe8f0f8, fog: 0xd8e8f4, exposure: 1.0 };
export async function makeSets() {
  const W = await K.buildWorld({ gameLand: true, merge: true, places: [], edit: st => {
    buildPlaces(st, ['cairnhold']);
    const [px0, pz0, px1, pz1] = M.pool, TOP = G0 + 3;
    for (let x = px0; x <= px1; x++) for (let z = pz0; z <= pz1; z++) for (const y of [TOP + 1, TOP + 2]) { const [wx, wy, wz] = ST(x, y, z); st.put(wx, wy, wz, B.AIR); }   // (the skylight over the pool)
    { const [wx, wy, wz] = ST(WX, G0 + 1, WZ); st.put(wx, wy, wz, B.SPRUCE_PLANKS); const [ux, uy, uz] = ST(WX, WY, WZ); st.put(ux, uy, uz, B.AIR); const [bx, by, bz] = ST(WX, G0, WZ + 1); st.put(bx, by, bz, B.BARREL); }   // (the voxel trapdoor out, the sill lifted a block, a barrel of the game's under it outside)
    for (const z of [-2, 2]) for (const y of [G0, G0 + 1]) { const [wx, wy, wz] = ST(GX, y, z); st.put(wx, wy, wz, B.AIR); }                              // (the east gate's voxel doors out)
    st.world.light?.relightAll?.();
  } });
  const { stage } = W, { scene } = stage;
  if (stage.landPlan) stage.landPlan.places.push(...landPlan4(['cairnhold']).places);
  stage.camera.far = 400; stage.camera.updateProjectionMatrix();
  K.SCENE_LIGHT.e4Bath = { focus: ST(16, 4, 9), fogNear: 120, fogFar: 420, horizon: 0xd8ecf8, shadow: 24 };   // (in this page's memory only: episode 1's file is not edited)
  K.SCENE_LIGHT.e4Gate = { focus: ST(40, 4, 0), fogNear: 120, fogFar: 420, horizon: 0xd8ecf8, shadow: 28 };
  K.gameLook(stage);
  let site = null;
  const light = s => { const want = s === 'bath' ? 'bath' : 'gate'; if (want === site) return; site = want; K.applyLight(stage, DAY, want === 'bath' ? 'e4Bath' : 'e4Gate'); };
  // a soft warm bounce for the duke's face and Caspian's, inside by the pool's south edge, falling through the window (the wall shades the duke from the sun)
  const bounce = new T.PointLight(0xffe2b8, 6, 14, 1.3); bounce.position.set(...ST(17.4, G0 + 2.3, 9.4)); scene.add(bounce);
  const yard = new T.PointLight(0xffe8c8, 10, 11, 1.3); yard.position.set(...ST(14.6, G0 + 4.2, 14.4)); scene.add(yard);   // (the yard side of the wall is in its shade: a soft light up by the wall's corner for the duke's face and the shutter)
  const lamp2 = new T.PointLight(0xfff0d8, 7, 11, 1.3); lamp2.position.set(...ST(16.5, G0 + 3.0, 9.5)); scene.add(lamp2);   // (a second, over the pool's middle, for the dim room)
  // the shutter: one board of the game's oak trapdoor, hinged on the window's east edge at the wall's outer face (z 14); open = 0 swung out into the street .. shut = 1 across the window
  const trap = blockMaterial(await blockTex('oak_trapdoor.png')), plank = blockMaterial(await blockTex('oak_planks.png'));
  const [hx, hy, hz] = ST(WX + 1, WY, WZ + 1);
  const shutter = new T.Group(); shutter.position.set(hx, hy, hz); const sb = texBox(scene, [1.0, 1.0, .1], [0, 0, 0], trap); shutter.add(sb); sb.position.set(-.5, .5, -.05); scene.add(shutter);
  const OPENA = 1.75, ease = k => k * k * (3 - 2 * k), clamp01 = k => Math.min(1, Math.max(0, k));
  const setShutter = k => { shutter.rotation.y = OPENA * (1 - ease(clamp01(k))); };   // (pointing -x shut; +90 degrees about y turns it to +z: out into the street)
  setShutter(0);
  // the east gate's two leaves of the game's planks, 2.5 m by 4 m, hinged on the jambs (z -2 and 3), swung open against the town side; shut = 1 across the opening, a small rebound as it bangs
  const [gx, gy, gz0] = ST(GX, G0, -2), [, , gz1] = ST(GX, G0, 3);
  const leaf = (z, dir) => { const g = new T.Group(); g.position.set(gx + .5, gy, z); const m = texBox(scene, [.16, 4.0, 2.5], [0, 0, 0], plank); g.add(m); m.position.set(0, 2.0, dir * 1.25); scene.add(g); g.userData.dir = dir; return g; };
  const gate = { A: leaf(gz0, 1), B: leaf(gz1, -1) };
  const GOPEN = 1.65;
  const setGate = (k, rebound = 0) => { const b = GOPEN * (1 - ease(clamp01(k))) + rebound; gate.A.rotation.y = -b; gate.B.rotation.y = b; };   // (A points +z: -90 degrees turns it to -x, into the town; B points -z: +90; k 0 open .. 1 shut; rebound: the small kick back as it bangs, radians)
  setGate(0);
  const fill = new T.PointLight(0xfff0dc, 0, 7, 1.6); scene.add(fill);   // (a face light that stands by the lens in the close shots)
  return { stage, scene, at: ST, W2, F, W, light, SUN, fill, setShutter, setGate, shutter, gate, lightSources: [{ kind: 'sun', dir: SUN }] };
}
