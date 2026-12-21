import * as T from 'three';
import { BLOCKS as B } from '../../../../../blocks.js';
import { buildGoldport, landPlan2 } from '../../sets.js';
import * as K from '../common.js';

// Clip 18's place (III.7, the treasury at night): Goldport's treasury as episode 2's sets.js builds it (walls x -14..10, z 46..60, the hall's door at x -3..-1 in z 46, the game's chests and barrels along the walls, small high windows,
// gold block piles), at night: episode 1's siege night (the moon the key, which the ceiling shuts out), cinematic-look's natural over it, four hanging lamps declared as its sources (the game's lanterns hung on iron bars from the
// ceiling, each 1.5 m or more from a wall and 2.5 m under the ceiling: no lamp near a face or a bright stone). Hand-made (clips/INVENTIONS.md I18-1..): the desk's ledgers, the stool, the stamp, the ink well and brush.
export const F = 6;
// (G-1, 2026-12-16, the grip sweep's SUNK in `hal`: Haldor's left forearm 9-10 cm inside the helmet on the low table, which stood at (-7.0, 51.6), 1.0 m from him; the helmet is .6 m across and lies turned, so its box reaches .8 m
// across) the low table and the helmet on it stand .3 m behind and .2 m further north: the nearest part of the helmet to Haldor is 15 cm or more in every frame (gs1grid.mjs); the helmet's turn, its dent and its height are as they were.
export const STOOL2 = { x: -7.3, z: 51.4 };
K.SCENE_LIGHT.e2Treasury = { place: 'qi', focus: [-2, 7, 53], fogNear: 70, fogFar: 300, horizon: 0x141a30, shadow: 22 };   // (in this page's memory only: episode 1's file is not edited)
export const MOON = [.5, .3, -.8];
export const NIGHT = { sun: MOON, sunColor: 0x9db2ee, sunI: .6, exposure: 1.2, hemiSky: 0x5a6a9c, hemiGround: 0x3a3646, hemiI: .42, top: 0x0a1030, fog: 0x141a30, glow: 0x20274a, hills: 0x161a30 };
export const LAMPS = [[-6.5, 51.5], [3.4, 54.4], [-0.5, 49.0], [6.0, 50.5]];   // the four hanging lamps' cells (x, z): the lanterns at y 9, their bars up to the ceiling at y 12
export const DESK = { x0: 2, x1: 4, z: 57 };                                    // the desk's cells (x 2..4 at z 57): top at y 7, its south edge at z 58

export async function makeSets() {
  const edit = st => {
    buildGoldport(st);
    const put = (x, y, z, id) => { const [wx, , wz] = K.placeAt('qi', [x + .5, 0, z + .5]); st.put(wx, y, wz, id); };
    for (const [x, z] of LAMPS) { put(x, F + 3, z, B.LANTERN); put(x, F + 4, z, B.IRON_BARS); put(x, F + 5, z, B.IRON_BARS); }
    for (let x = DESK.x0; x <= DESK.x1; x++) put(x, F, DESK.z, B.DARK_OAK_PLANKS);
    st.world.light?.relightAll?.();
  };
  const W = await K.buildWorld({ gameLand: true, merge: true, places: ['qi'], edit });
  const { stage } = W, { scene } = stage;
  if (stage.landPlan) stage.landPlan.places.push(...landPlan2(['goldport']).places);
  stage.groundPlane.material.color.set(0xd6c58e);
  stage.camera.far = 700; stage.camera.updateProjectionMatrix();
  const at = (x, y, z) => K.placeAt('qi', [x, y, z]);
  K.gameLook(stage, { sunDirection: () => (lit && lit !== 'night' ? new T.Vector3(...K.LIGHT_I.sun) : new T.Vector3(.5, -.2, -.8)).normalize() });   // (B-28 follow-up: on a flash's frames the game's sky is aimed at the day's sun, routs.js FLASH_KEY; the night's below the horizon again at the cut back)
  // ---- the lamps' real lights (warm, 1.5 m or more from any wall, 2.5 m under the ceiling), declared to the look
  const sources = LAMPS.map(([x, z]) => ({ at: at(x + .5, F + 3.5, z + .5), kind: 'lamp', color: '#ffb870', intensity: 12 }));
  for (const s of sources) { const l = new T.PointLight(0xffb060, 12, 14, 1.6); l.position.set(...s.at); scene.add(l); }
  const night = K.siegeNight(stage, { key: 'e2Treasury', moon: MOON, light: NIGHT, sources });
  let lit = null;
  const light = (site, t, flashKey = null) => { const k = flashKey ?? 'night'; if (k !== lit) { lit = k; if (flashKey) K.applyLight(stage, K.LIGHT_I, flashKey); else night.apply(); } };   // (B-28 follow-up: a flash's own day sky, routs.js FLASH_KEY; the night again at the cut back)
  // ---- the furniture (hand-made boxes; the desk itself is the game's dark oak planks)
  const wd = (c, r = .85) => new T.MeshStandardMaterial({ color: c, roughness: r });
  const box = (parent, w, h, d, x, y, z, m) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; };
  const stool = new T.Group(); scene.add(stool); stool.position.set(...at(-7.0, F, 52.6));
  box(stool, .5, .05, .5, 0, .395, 0, wd(0x6a4a2a)); for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(stool, .06, .37, .06, sx * .2, .185, sz * .2, wd(0x422c1a));
  const stool2 = new T.Group(); scene.add(stool2); stool2.position.set(...at(STOOL2.x, F, STOOL2.z));   // (the second stool, a low table for his helmet)
  box(stool2, .5, .05, .5, 0, .395, 0, wd(0x6a4a2a)); for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(stool2, .06, .37, .06, sx * .2, .185, sz * .2, wd(0x422c1a));
  const TOP = F + 1;                                                              // the desk's top (y 7)
  const ledgers = [[2.75, 57.45, .1], [3.3, 57.5, -.08]].map(([x, z, ry]) => { const g = new T.Group(); scene.add(g); g.position.set(...at(x, TOP + .03, z)); g.rotation.y = ry;
    box(g, .36, .06, .28, 0, 0, 0, wd(0x3a2a1a)); box(g, .33, .03, .25, .005, .04, 0, wd(0xe0d6bc, .95)); return g; });
  const inkwell = new T.Group(); scene.add(inkwell); inkwell.position.set(...at(2.35, TOP, 57.35)); box(inkwell, .09, .07, .09, 0, .035, 0, wd(0x181418, .4)); box(inkwell, .012, .2, .012, .05, .1, .01, wd(0x6b4a2a)).rotation.z = -.35;
  // ---- the stamp (I18-1): a wooden handle and a block base, level in Galen's fist (clip 1's way: the thing at the hand each frame); its base is .09 under the fist's middle
  const stamp = new T.Group(); scene.add(stamp);
  box(stamp, .045, .15, .045, 0, 0, 0, wd(0x6a4428)); box(stamp, .065, .03, .065, 0, .09, 0, wd(0x3a2412)); box(stamp, .07, .035, .05, 0, -.075, 0, wd(0x8a5a30));
  // the red ink of each stamp, laid on its ledger's page from the stamp's down on (flat, .1 x .08)
  const inkMat = new T.MeshStandardMaterial({ color: 0xa8281e, roughness: .6 });
  const marks = [];
  const markAt = (x, z) => { const m = new T.Mesh(new T.BoxGeometry(.09, .004, .07), inkMat); m.position.set(...at(x, TOP + .082, z)); m.visible = false; scene.add(m); marks.push(m); return m; };
  return { stage, scene, at, W, light, night, F, TOP, stool, ledgers, inkwell, stamp, markAt, marks, box, wd, sources, lightSources: sources };
}
