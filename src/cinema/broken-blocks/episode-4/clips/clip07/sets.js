import * as T from 'three';
import { BLOCKS as B } from '../../../../../blocks.js';
import { buildPlaces, landPlan4, placeAt4, G0, COPPER_HALL } from '../../sets.js';
import { MOON, NIGHT } from '../../../episode-3/clips/clip01/sets.js';
import * as K from '../common.js';

// Clip 7's places (II.1a): Copper Keep's palace (episode 4's sets.js `copperHall`, in the game's land and look): the old duke's chamber x 15..25, z -1..11 (stone bricks, dark oak floor, his chair (23, 4, 4) facing west, the game's
// campfire for a brazier at (19, 4, 8), its one fire) and the night garden x -15..15, z -25..-7 inside its wall. Both at night (LOOK N5): the moon of episode 3's siege night (its NIGHT light), the brazier the one source of the chamber
// (a warm point light and a declared 'fire' source), two standing torches of the game's by the garden wall (II.1's wall torches) its lamps. Nothing is hand-made.
export const F = G0;
export const ST = (x, y, z) => placeAt4('copperHall', [x, y, z]);
export const W2 = (x, z) => placeAt4('copperHall', x, z);
const H = COPPER_HALL, BRAZ = [H.brazier[0] + .5, F + .75, H.brazier[2] + .5], TORCHES = [[-4.5, -19.5], [5.5, -19.5]];
export async function makeSets() {
  const W = await K.buildWorld({ gameLand: true, merge: true, places: [], edit: st => {
    buildPlaces(st, ['copperHall']);
    for (const [x, z] of TORCHES) { const [wx, , wz] = ST(Math.floor(x), F, Math.floor(z)); st.put(wx, F, wz, B.TORCH); }
    st.world.light?.relightAll?.();
  } });
  const { stage } = W, { scene } = stage;
  if (stage.landPlan) stage.landPlan.places.push(...landPlan4(['copperHall']).places);
  stage.camera.far = 400; stage.camera.updateProjectionMatrix();
  K.SCENE_LIGHT.e4Chamber = { focus: ST(21, 6, 5), fogNear: 40, fogFar: 160, horizon: 0x0e1224, shadow: 14 };   // (in this page's memory only: episode 1's file is not edited)
  K.SCENE_LIGHT.e4Garden = { focus: ST(0, 6, -15), fogNear: 50, fogFar: 200, horizon: 0x0e1224, shadow: 22 };
  K.gameLook(stage, { sunDirection: () => new T.Vector3(-MOON[0], -Math.abs(MOON[1]) - .1, -MOON[2]) });   // (the game's sky at night: its sun below the horizon, its moon where the film's moon is)
  const bw = ST(...BRAZ), SRC = {
    chamber: [{ at: bw, kind: 'fire', color: '#ff9a48', intensity: 14 }],
    garden: TORCHES.map(([x, z]) => ({ at: ST(x, F + 1.0, z), kind: 'lamp', color: '#ffb066', intensity: 6 })),
  };
  const fire = new T.PointLight(0xff9a48, 26, 22, 1.2); fire.position.set(...bw); scene.add(fire);
  for (const s of SRC.garden) { const l = new T.PointLight(0xffa860, 7, 10, 1.5); l.position.set(...s.at); scene.add(l); }
  const night = K.siegeNight(stage, { key: 'e4Chamber', moon: MOON, light: NIGHT, sources: [] });
  let site = null;
  const light = s => { const want = s === 'garden' ? 'garden' : 'chamber'; if (want === site) return; site = want; night.apply(NIGHT, want === 'garden' ? 'e4Garden' : 'e4Chamber'); };
  // a flicker on the brazier's point light, on the film's clock (the game's fire flickers)
  const flicker = t => { fire.intensity = 26 * (1 + .1 * Math.sin(t * 9.1) * Math.sin(t * 5.3 + 1) + .05 * Math.sin(t * 23)); };
  return { stage, scene, at: ST, W2, F, W, light, night, SRC, flicker, bw, lightSources: [{ kind: 'moon', dir: MOON }] };
}
