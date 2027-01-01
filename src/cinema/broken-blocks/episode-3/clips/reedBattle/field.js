// The battle of Reedford's field (B-10, 2026-12-18): Reedford as episode 3's sets.js builds it (the Heron River, the meadow, the levee, the ridge: laid out as the
// alliance-rush test's field, x east, z south, so the test's coordinates ARE the place's, only lifted one block: the test's ground is y 3, Reedford's figure stands at
// y 4), in the game's land, with three changes to the blocks in this world only (clip 21 and the flashes build the place as sets.js has it):
//   - the slope's foot x -72..-65 is laid at the meadow's height: the test's archers stand at x -66..-70 on flat ground;
//   - a mud shelf on the levee's east face, x 61..72, z -11..11, at the levee's height: the dragon's landing and its way up onto the levee (it stands at x 65 behind Chu's
//     host); with a step a block high at x 46..47, z -9..9 where it comes down (the test's STEP);
//   - nothing else: the levee x 48..60, the reeds x 62-63, the shallows x 64..69, the Heron x 70..109 and Fenwall's cliffs are the place's own.
// The test's world is one Group (reedBattle/allyWorld.js) posed in the test's coordinates and moved here by (OX, LIFT, OZ); the test's questions about blocks are put to
// this world where the test's place is (stage2). Used by every clip of the battle (13-20): ONE field, ONE battle.
import * as T from 'three';
import { BLOCKS as B } from '../../../../../blocks.js';
import * as K from '../common.js';
import { buildPlaces, landPlan3, placeAt3, PLACES3, G0, reedSpitTop } from '../../sets.js';

export const LIFT = 1;                    // (the test's ground y 3 -> Reedford's 4)
export const GY = 3;                      // the test's ground
export const LEVEE_X = [48, 60];          // the levee's mud, the test's terrace (BANK x 48)
export const SHELF = { x: [61, 79], z: [-11, 11] }, STEP = { x: [46, 47], z: [-9, 9] };
/** Dawn over the river (CONTINUITY 4, III.1): low gold sun from the south-east, the ridge in it, the river in mist. The mist itself is in the shots' haze and the sheets over the water. */
export const LIGHT_DAWN = { ...K.LIGHT_I, sun: [.38, .3, .78], sunColor: 0xffdcb4, sunI: 2.5, hemiSky: 0xc9d8ea, hemiGround: 0x93a088, hemiI: 1.15, top: 0x9fb9d6, horizon: 0xe2e6e2, glow: 0xffefd2, fog: 0xdfe5e4, exposure: 1.0, hills: 0xa7b4b2 };
/** The morning after the mist burns off (clips 14-19). */
export const LIGHT_MORNING = { ...K.LIGHT_I, sun: [.22, .5, .84], sunColor: 0xffe6c2, sunI: 2.8, hemiSky: 0xbcd6f2, hemiGround: 0x8a9a6a, hemiI: 1.15, top: 0x4b84cc, horizon: 0xe6e2d0, glow: 0xffe2b4, fog: 0xd6dccc, exposure: .95, hills: 0x6f8a80 };

export async function makeField({ also = null, key = 'e3ReedBattle' } = {}) {
  const [OX, , OZ] = placeAt3('reedford', [0, 0, 0]);
  const [bx0, bz0, bx1, bz1] = PLACES3.reedford.box;
  const edit = st => {
    buildPlaces(st, ['reedford']);
    const put = (x, y, z, id) => st.put(x + OX, y, z + OZ, id);
    const MUD = B.PACKED_MUD ?? B.MUD, TOP = G0 - 1;
    // the slope's foot at the meadow's height (the archers' ranks)
    for (let x = -72; x <= -65; x++) for (let z = bz0; z <= bz1; z++) { for (let y = TOP + 1; y <= TOP + 4; y++) put(x, y, z, B.AIR); put(x, TOP, z, B.GRASS); put(x, TOP - 1, z, B.DIRT); }
    // the shelf: the levee's mud carried east over the reeds and the shallows
    for (let x = SHELF.x[0]; x <= SHELF.x[1]; x++) for (let z = SHELF.z[0]; z <= SHELF.z[1]; z++) { for (let y = TOP + 1; y <= TOP + 4; y++) put(x, y, z, B.AIR); for (let y = 1; y <= TOP + 2; y++) put(x, y, z, MUD); const tx = reedSpitTop(x, z); if (tx) put(x, TOP + 2, z, tx); }   // B-23: the shelf's top is grass and a worn track (texture only)
    // the step a block high where the dragon comes down off the levee's west edge
    for (let x = STEP.x[0]; x <= STEP.x[1]; x++) for (let z = STEP.z[0]; z <= STEP.z[1]; z++) put(x, TOP + 1, z, MUD);
    also?.(st);
    st.world.light?.relightAll?.();
  };
  const W = await K.buildWorld({ gameLand: true, merge: true, places: [], edit });
  const { stage } = W, scene = stage.scene;
  if (stage.landPlan) stage.landPlan.places.push(...landPlan3(['reedford']).places);
  stage.camera.far = 700; stage.camera.updateProjectionMatrix();
  K.SCENE_LIGHT[key] = { focus: placeAt3('reedford', [0, 5, 0]), fogNear: 60, fogFar: 520, horizon: 0xe2e6e2, shadow: 125 };
  K.gameLook(stage);
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const at = (x, y, z) => V(...placeAt3('reedford', [x, y, z]));
  const groundY = (x, z) => { const g = stage.groundAt?.(x + OX, z + OZ); return typeof g === 'number' && isFinite(g) ? g : G0; };
  // the test's world: one Group, at the place's origin lifted a block
  const mg = new T.Group(); mg.name = "the battle of Reedford (the alliance-rush test's world)"; scene.add(mg); mg.position.set(OX, LIFT, OZ); mg.updateMatrixWorld(true);
  // the test's questions about blocks (a man lying, a blade in a block) put to this world where the test's place is
  const stage2 = Object.assign(Object.create(stage), { world: { getVoxel: (x, y, z) => stage.world.getVoxel(Math.floor(x + OX), y + LIFT, Math.floor(z + OZ)) } });
  let lastL = null;
  const light = (L = LIGHT_DAWN) => { if (lastL === L) return; lastL = L; stage.groundPlane?.material.color.set(0x7a9a58); K.applyLight(stage, L, key); };
  const forgetLight = () => { lastL = null; };
  return { stage, scene, W, OX, OZ, mg, stage2, at, groundY, light, forgetLight, key, LIFT, GY, G0 };
}
