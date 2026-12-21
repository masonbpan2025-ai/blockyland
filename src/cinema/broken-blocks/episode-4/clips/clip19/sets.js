import * as T from 'three';
import { BLOCKS as B } from '../../../../../blocks.js';
import { buildPlaces, landPlan4, placeAt4, G0 } from '../../sets.js';
import * as K from '../common.js';

// Clip 19's place (III.1b): Copper Keep, episode 1's `jin` (the keep and its copper-crowned wall; episode 4's sets.js reuses it as it is), seen from OUTSIDE its south wall: the open ground in front of the gate (own x -48..63, z -64..-34), levelled
// and cleared (the game's grass, a dirt-path lane along z -46..-45), where the whole montage is filmed: the road and the granary (x 33..52, z -64..-52: an oak-and-spruce barn with big double doors, the game's chests and barrels inside), the drill's post, the butts,
// the piglins, the riders' lane, the three armies' field. Each beat has its own group of props and figures, shown only in its own shots. Late morning, the sun high from the south-south-east (faces lit from the front by the cameras standing south).
export const F = G0;
export const JP = (x, y, z) => placeAt4('jin', [x, y, z]);
export const JW = (x, z) => placeAt4('jin', x, z);
export const X0 = -47, X1 = 62, Z0 = -63, Z1 = -22;
export const GRAN = { x0: 33, x1: 51, z0: -63, z1: -52, door: [40, 45] };     // the granary (own coordinates): its south face on z -52, the doors' opening x 40..45
const SUN = (() => { const v = new T.Vector3(.3, .55, .8).normalize(); return [v.x, v.y, v.z]; })();
const DAY = { ...K.LIGHT_I, sun: SUN, sunColor: 0xffecc8, sunI: 3.1, hemiSky: 0xb8d0f4, hemiGround: 0x9a8a60, hemiI: .95, top: 0x86b4ea, glow: 0xf2e2c8, fog: 0xe6dccb, exposure: 1.0 };
export async function makeSets() {
  const W = await K.buildWorld({ gameLand: true, merge: true, places: [], edit: st => {
    buildPlaces(st, ['jin']);
    { const [ax, az] = JW(X0, Z0), [bx, bz] = JW(X1, Z1); for (let cx = ax >> 4; cx <= bx >> 4; cx++) for (let cz = az >> 4; cz <= bz >> 4; cz++) st.world.getOrCreateChunk(cx, cz); }   // (the chunks beyond the place's own box, so the whole field is levelled)
    // the field: cleared above the ground and levelled (own x -47..62, z -63..-34); the game's grass, the lane a dirt path
    for (let x = X0; x <= X1; x++) for (let z = Z0; z <= Z1; z++) {
      for (let y = G0 + 14; y >= G0; y--) { const [wx, wy, wz] = JP(x, y, z); if (st.world.getVoxel(wx, wy, wz)) st.put(wx, wy, wz, B.AIR); }
      const [wx, wy, wz] = JP(x, G0 - 1, z), lane = z >= -46 && z <= -45 && x >= 26 && x < 52;
      st.put(wx, wy, wz, lane ? B.DIRT_PATH : B.GRASS); const [ax, ay, az] = JP(x, G0 - 2, z); st.put(ax, ay, az, B.DIRT);
    }
    // the granary: spruce walls 5 high, oak corner posts, a dark-oak roof, a floor of oak planks, the opening on the south face; chests and barrels along the back
    const { x0, x1, z0, z1 } = GRAN, put = (x, y, z, id) => { const [a, b, c] = JP(x, y, z); st.put(a, b, c, id); };
    for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
      put(x, G0 - 1, z, B.OAK_PLANKS);
      const wall = x === x0 || x === x1 || z === z0 || z === z1;
      for (let y = G0; y <= G0 + 4; y++) put(x, y, z, wall ? ((x === x0 || x === x1) && (z === z0 || z === z1) ? B.OAK_LOG : B.SPRUCE_PLANKS) : B.AIR);
      for (let y = G0 + 5; y <= G0 + 5; y++) put(x, y, z, B.DARK_OAK_PLANKS);
    }
    for (let x = GRAN.door[0]; x <= GRAN.door[1]; x++) for (let y = G0; y <= G0 + 3; y++) put(x, y, z1, B.AIR);
    for (let x = x0 + 2; x <= x1 - 2; x++) { put(x, G0, z0 + 1, (x * 7) % 5 ? B.CHEST : B.BARREL); if (x % 2 === 0) put(x, G0 + 1, z0 + 1, B.CHEST); }
    for (let x = x0 + 2; x <= x1 - 2; x += 3) { put(x, G0, z0 + 3, B.BARREL); put(x, G0, z0 + 4, B.CHEST); }
    st.world.light?.relightAll?.();
  } });
  const { stage } = W, { scene } = stage;
  if (stage.landPlan) stage.landPlan.places.push(...landPlan4(['jin']).places);
  stage.camera.far = 500; stage.camera.updateProjectionMatrix();
  K.SCENE_LIGHT.e4Jin = { focus: JP(10, 4, -48), fogNear: 160, fogFar: 480, horizon: 0xe6dccb, shadow: 46 };
  K.gameLook(stage);
  const fill = new T.PointLight(0xfff0dc, 0, 7, 2); scene.add(fill);
  let site = null;
  const light = () => { if (site) return; site = 1; K.applyLight(stage, DAY, 'e4Jin'); };
  return { stage, scene, F, W, light, SUN, fill, lightSources: [{ kind: 'sun', dir: SUN }] };
}
