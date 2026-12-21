import * as T from 'three';
import { BLOCKS as B } from '../../../../../blocks.js';
import { blockMaterial, blockTex, texBox } from '../../../../claudeStage.js';
import { buildPlaces, landPlan4, placeAt4, G0, COPPER_HALL } from '../../sets.js';
import { MOON, NIGHT } from '../../../episode-3/clips/clip01/sets.js';
import * as K from '../common.js';

// Clip 8's places (II.1b): copperHall at night as clip 7 (its night garden x -15..15, z -25..-7 inside the wall, two standing torches of the game's) with the garden GATE (x -1..0, z -27) opened up: the voxel doors it is built with
// are taken out and two leaves of the game's oak planks hang in their place on their outer hinges, shut on the lane face, to be swung open (INVENTIONS I-17); the LANE (z -32..-28) north of the wall, a torch of the game's at each end.
export const F = G0;
export const ST = (x, y, z) => placeAt4('copperHall', [x, y, z]);
export const W2 = (x, z) => placeAt4('copperHall', x, z);
const H = COPPER_HALL, TORCHES = [[-4.5, -19.5], [5.5, -19.5]], LANE_TORCHES = [[-12.5, -26.5], [9.5, -26.5]];
export async function makeSets() {
  const W = await K.buildWorld({ gameLand: true, merge: true, places: [], edit: st => {
    buildPlaces(st, ['copperHall']);
    for (const [x, z] of TORCHES) { const [wx, , wz] = ST(Math.floor(x), F, Math.floor(z)); st.put(wx, F, wz, B.TORCH); }
    for (const x of [-1, 0]) for (const y of [F, F + 1]) { const [wx, wy, wz] = ST(x, y, -27); st.put(wx, wy, wz, B.AIR); }   // (the voxel doors out: the leaves below are theirs)
    st.world.light?.relightAll?.();
  } });
  const { stage } = W, { scene } = stage;
  if (stage.landPlan) stage.landPlan.places.push(...landPlan4(['copperHall']).places);
  stage.camera.far = 400; stage.camera.updateProjectionMatrix();
  K.SCENE_LIGHT.e4Garden = { focus: ST(0, 6, -15), fogNear: 50, fogFar: 200, horizon: 0x0e1224, shadow: 22 };
  K.SCENE_LIGHT.e4Lane = { focus: ST(0, 6, -29), fogNear: 50, fogFar: 200, horizon: 0x0e1224, shadow: 22 };
  K.gameLook(stage, { sunDirection: () => new T.Vector3(-MOON[0], -Math.abs(MOON[1]) - .1, -MOON[2]) });
  const SRC = { garden: TORCHES.map(([x, z]) => ({ at: ST(x, F + 1.0, z), kind: 'lamp', color: '#ffb066', intensity: 6 })), lane: LANE_TORCHES.map(([x, z]) => ({ at: ST(x, F + 3.2, -31.5), kind: 'lamp', color: '#ffb066', intensity: 7 })) };
  for (const s of SRC.garden) { const l = new T.PointLight(0xffa860, 7, 10, 1.5); l.position.set(...s.at); scene.add(l); }
  for (const s of SRC.lane) { const l = new T.PointLight(0xffa860, 9, 14, 1.4); l.position.set(...s.at); scene.add(l); }
  const night = K.siegeNight(stage, { key: 'e4Garden', moon: MOON, light: NIGHT, sources: [] });
  let site = null;
  const light = s => { const want = s === 'lane' ? 'lane' : 'garden'; if (want === site) return; site = want; night.apply(NIGHT, want === 'lane' ? 'e4Lane' : 'e4Garden'); };
  // the gate's two leaves: hinged on the outer edges of the opening (x -1 and 1), flush with the lane face (z -27); open = 0 shut .. 1 swung 100 degrees out into the lane
  const oakB = blockMaterial(await blockTex('oak_door_bottom.png')), oakT = blockMaterial(await blockTex('oak_door_top.png')), [hxL, hy, hz] = ST(-1, F, -27), [hxR] = ST(1, F, -27);
  const leaf = (hx, dir) => { const g = new THREE_Group(); g.position.set(hx, hy, hz - .07); for (const [mat, y] of [[oakB, .5], [oakT, 1.5]]) { const m = texBox(scene, [1.0, 1.0, .14], [0, 0, 0], mat); g.add(m); m.position.set(dir * .5, y, 0); } scene.add(g); g.userData.dir = dir; return g; };
  const leaves = { L: leaf(hxL, 1), R: leaf(hxR, -1) };
  const ease = k => k * k * (3 - 2 * k), OPEN = 100 * Math.PI / 180;
  const setGate = k => { const a = ease(Math.min(1, Math.max(0, k))) * OPEN; leaves.L.rotation.y = a; leaves.R.rotation.y = -a; };   // (left: +x swung to -z is +y; right: -x to -z is -y)
  setGate(0);
  return { stage, scene, at: ST, W2, F, W, light, night, SRC, leaves, setGate, lightSources: [{ kind: 'moon', dir: MOON }] };
}
const THREE_Group = T.Group;
