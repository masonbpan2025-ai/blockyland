import * as T from 'three';
import { BLOCKS as B } from '../../../../../blocks.js';
import { plate } from '../../../../cineFigureSurface.js';
import { texBox, blockMaterial, blockTex } from '../../../../claudeStage.js';
import { buildGoldport, landPlan2 } from '../../../episode-2/sets.js';
import { buildPlaces as buildPlaces3, landPlan3, placeAt3 } from '../../../episode-3/sets.js';
import { BRICK, STACK, TAKEN, MOON, NIGHT, ROW } from '../../../episode-3/clips/clip01/sets.js';
import { G0 } from '../../sets.js';
import * as K from '../common.js';

// Clip 2's places. I.1 / I.1b (643 and 642 BC): Goldport's palace yard and gate, episode 2's own set imported (sets.js goldport: the parade square inside the front gate, x -162..-74 in its coordinates, the gate at x -168), in the
// game's land and look, at midday (LOOK N1, a plain day: the sun high). Hand-made (clips/INVENTIONS.md I-8, reused): the dented gold buckle as a free thing between two fists (the plates of episode 2's goldBuckle and episode 3's
// dentBuckle, off the belt); (I-14, B-06) the palace steps in the game's stone bricks at the yard's east end, shown in 642 BC only (three low tiers across it).
// The FLASH of B-06 (PLAN 4.4: "episode 3's three setting the bricks into Haldor's doorway"): episode 3's chambers (its sets.js, the bedchamber and the corridor outside its oak door) are built in this same world, 1.63 km off, with
// episode 3's own half-block bricks (clip01/sets.js: the stack, the row), and lit as episode 3's clip 1 lights it (the siege night, the corridor's two torches, the moon's bar).
export const F = G0;
const at = (x, y, z) => K.placeAt('qi', [x, y, z]);
export const W2 = (x, z) => { const [wx, , wz] = at(x, F, z); return [wx, wz]; };
const DAY = { ...K.LIGHT_I, exposure: 1.0 };
const ST = (x, y, z) => placeAt3('chambers', [x, y, z]);
export const STEPS = [[-83.0, -81.0, .5], [-81.0, -79.0, 1.0], [-79.0, -72.5, 1.5]], STEPS_Z = [24, 44];       // the palace steps: x from, to, height; across z 24..44
export async function makeSets() {
  const W = await K.buildWorld({ gameLand: true, merge: true, places: ['qi'], edit: st => {
    buildGoldport(st); buildPlaces3(st, ['chambers']);
    st.fill(...ST(-3, F, 3), ...ST(-2, F + 1, 4), B.AIR);                    // (episode 3's: the set's own stack of whole blocks is taken out: the stack is half-block bricks, props)
    st.world.light?.relightAll?.();
  } });
  const { stage } = W, { scene } = stage;
  if (stage.landPlan) stage.landPlan.places.push(...landPlan2(['goldport']).places, ...landPlan3(['chambers']).places);
  stage.groundPlane.material.color.set(0xd6c58e);
  stage.camera.far = 700; stage.camera.updateProjectionMatrix();
  K.SCENE_LIGHT.e4Yard = { focus: at(-90, 4, 36), fogNear: 120, fogFar: 520, horizon: 0xd8ecf8, shadow: 40 };   // (in this page's memory only: episode 1's file is not edited)
  K.SCENE_LIGHT.e3Chambers = { focus: ST(-11, 6, -1), fogNear: 80, fogFar: 300, horizon: 0x0e1224, shadow: 14 };
  K.gameLook(stage);
  // ---- the day over the yard, the siege night over the chambers (the film's light() calls this with the shot's scene name; the light is changed only when the site changes)
  const TORCHES = [[-1.9, F + 2.9, -6.5], [-1.9, F + 2.9, 1.5]];
  const sources = TORCHES.map(([x, y, z]) => ({ at: ST(x, y, z), kind: 'lamp', color: '#ffb066', intensity: 4.5 }));
  for (const s of sources) { const l = new T.PointLight(0xffa860, 4.5, 5.0, 1.6); l.position.set(...s.at); scene.add(l); }
  const bounce = new T.PointLight(0x7f95d8, 3.2, 7, 1.5); bounce.position.set(...ST(-10.5, F + 1.6, -1.2)); scene.add(bounce);
  const night = K.siegeNight(stage, { key: 'e3Chambers', moon: MOON, light: NIGHT, sources });
  let site = null;
  const light = s => { const want = s === 'chambers' ? 'chambers' : 'goldport'; if (want === site) return; site = want; if (want === 'chambers') night.apply(); else K.applyLight(stage, DAY, 'e4Yard'); };
  // ---- the buckle: a gold plate 24 x 18 x 4 cm with its emerald and the arrow's dent (episode 2's goldBuckle, episode 3's dentBuckle), free, between two fists
  const buckle = new T.Group(); buckle.name = 'dented buckle';
  plate(buckle, [.24, .18, .04], [0, 0, 0], { kind: 'gold', colour: '#e8b830', name: 'gold buckle', bevel: .012 });
  plate(buckle, [.07, .07, .02], [-.045, 0, -.03], { kind: 'cloth', colour: '#1fc85a', name: 'buckle emerald', bevel: .006 });
  plate(buckle, [.05, .05, .006], [.06, .02, -.023], { kind: 'gold', colour: '#8a6410', name: 'arrow dent rim', bevel: .002 });
  plate(buckle, [.024, .024, .006], [.06, .02, -.025], { kind: 'steel', colour: '#2a1e08', name: 'arrow dent', bevel: .001 });
  scene.add(buckle);
  // ---- the palace steps (I-14): three tiers of the game's stone bricks across the yard's east end, only in 642 BC
  const mat = blockMaterial(await blockTex('stone_bricks.png'));
  const steps = new T.Group(); steps.name = 'palace steps'; scene.add(steps);
  const z0 = (STEPS_Z[0] + STEPS_Z[1]) / 2, zl = STEPS_Z[1] - STEPS_Z[0];
  for (const [xa, xb, h] of STEPS) texBox(steps, [xb - xa, h, zl], at((xa + xb) / 2, F + h / 2, z0), mat);
  steps.visible = false;
  // ---- the FLASH's bricks (episode 3's clip01/sets.js, the same calls): half-block cubes of the game's stone bricks, the stack against the corridor's east wall and the three that are taken
  const stack = new T.Group(); scene.add(stack);
  const bricks = new Map();
  for (const y of STACK.y) for (const x of STACK.x) for (const z of STACK.z) { const m = texBox(stack, [BRICK, BRICK, BRICK], ST(x, F + y, z), mat); bricks.set(`${x}:${z}:${y}`, m); }
  const taken = TAKEN.map(x => bricks.get(`${x}:${STACK.z[0]}:${STACK.y[2]}`));
  taken.forEach(m => { m.userData.home = m.position.clone(); });
  return { stage, scene, at, W2, F, W, light, buckle, steps, night, bricks, taken, ST, stack, lightSources: [{ kind: 'sun', dir: DAY.sun }], SUN: DAY.sun, ROW, BRICK };
}
