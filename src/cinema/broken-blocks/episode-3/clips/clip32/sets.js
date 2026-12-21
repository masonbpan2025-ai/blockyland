import * as T from 'three';
import { BLOCKS as B } from '../../../../../blocks.js';
import { texBox, blockMaterial, blockTex } from '../../../../claudeStage.js';
import { buildPlaces, landPlan3, placeAt3 } from '../../sets.js';
import * as K from '../common.js';
import { F, MOON, NIGHT, BRICK, STACK } from '../clip01/sets.js';

// Clip 32's place (VI.2, the wall across the door): clip 1's chambers and corridor, the same night and the same two wall torches (clip01/sets.js is imported, never edited; its constants are used as they are), with
// the one change the story needs: the oak door is a leaf that swings, so the three can SHUT it (the game's door block, closed, cannot). The two door cells are cleared in the world and a hinged leaf of the game's
// own oak_door textures stands in them: hinge on the north jamb (as the block's hinge=left), 3/16 thick, closed at x -6 .. -5.81, opened into the corridor. Hand-made (INVENTIONS I-5, the bricks; I-32, the leaf).
// The bricks: the same half-block stone-brick cubes as clip 1's; twelve of the stack's are carried to the doorway, four courses of three.
export { F, MOON, NIGHT, BRICK, STACK };
export const HINGE = [-5.906, -2.0];                     // the leaf's turning line (x, z) in the chambers' own coordinates: its centre line at the north jamb
export const OPEN = 78 * Math.PI / 180;                  // wide, the leaf standing across the corridor's mouth at about z -1.8
const ST = (x, y, z) => placeAt3('chambers', [x, y, z]);
/** { also(st): more of the world (clip 33 raises the sickroom bed and episode 2's gorge), plans: more land plans } */
export async function makeSets({ also, plans = [] } = {}) {
  const W = await K.buildWorld({ gameLand: true, merge: true, places: [], edit: st => {
    buildPlaces(st, ['chambers']);
    st.fill(...ST(-3, F, 3), ...ST(-2, F + 1, 4), B.AIR);                    // clip 1's stack of whole blocks is taken out: the stack is half-block bricks (props)
    st.fill(...ST(-6, F, -2), ...ST(-6, F + 1, -2), B.AIR);                  // the door block's two cells: the swinging leaf takes its place
    also?.(st);
    st.world.light?.relightAll?.();
  } });
  const { stage } = W, { scene } = stage;
  if (stage.landPlan) stage.landPlan.places.push(...landPlan3(['chambers']).places, ...plans);
  stage.groundPlane.material.color.set(0xc9b98a);
  stage.camera.far = 400; stage.camera.updateProjectionMatrix();
  K.SCENE_LIGHT.e3Chambers = { focus: ST(-11, 6, -1), fogNear: 80, fogFar: 300, horizon: 0x0e1224, shadow: 14 };
  K.gameLook(stage, { sunDirection: () => new T.Vector3(...MOON).normalize() });
  const at = (x, y, z) => ST(x, y, z);
  // ---- the lights: the corridor's two wall torches, a faint cool bounce where the moon's bar lands, the door's cool spill, and one warm fill on the men's faces (the torch light that comes through the doorway: LOOK N5)
  const TORCHES = [[-1.9, F + 2.9, -6.5], [-1.9, F + 2.9, 1.5]];
  const sources = TORCHES.map(([x, y, z]) => ({ at: at(x, y, z), kind: 'lamp', color: '#ffb066', intensity: 4.5 }));
  for (const s of sources) { const l = new T.PointLight(0xffa860, 4.5, 5.0, 1.6); l.position.set(...s.at); scene.add(l); }
  const bounce = new T.PointLight(0x7f95d8, 3.2, 7, 1.5); bounce.position.set(...at(-10.5, F + 1.6, -1.2)); scene.add(bounce);
  const beam = new T.SpotLight(0xbfd0ff, 55, 16, .075, .55, 1); beam.position.set(...at(-19.4, F + 4.5, -2.5)); beam.target.position.set(...at(-10.4, F, -1.2)); scene.add(beam, beam.target);
  const door = new T.PointLight(0x6f84c8, 3.4, 2.6, 1.2); door.position.set(...at(-7.6, F + 2.3, -3.4)); scene.add(door);
  const fill = new T.PointLight(0xffa060, 2.6, 6.5, 1.5); fill.position.set(...at(-5.7, F + 2.1, -1.6)); scene.add(fill);
  const night = K.siegeNight(stage, { key: 'e3Chambers', moon: MOON, light: NIGHT, sources });
  let lit = false;
  const light = () => { if (!lit) { lit = true; night.apply(); } };
  const forgetLight = () => { lit = false; };
  // ---- the bricks (I-5): texBox cubes in the game's stone-bricks texture, the stack as clip 1's
  const mat = blockMaterial(await blockTex('stone_bricks.png'));
  const stack = new T.Group(); scene.add(stack);
  const bricks = new Map();
  for (const y of STACK.y) for (const x of STACK.x) for (const z of STACK.z) {
    const m = texBox(stack, [BRICK, BRICK, BRICK], at(x, F + y, z), mat); bricks.set(`${x}:${z}:${y}`, m);
  }
  // ---- the leaf (I-32): the game's oak_door_bottom / oak_door_top, hinged on the north jamb. angle 0 = shut (the leaf along z, x -6 .. -5.81), OPEN = swung east into the corridor
  const [lo, up] = await Promise.all([blockTex('oak_door_bottom.png'), blockTex('oak_door_top.png')]);
  const leaf = new T.Group(); scene.add(leaf);
  const [hx, hz] = HINGE; leaf.position.set(...at(hx, F, hz));
  texBox(leaf, [.1875, 1, 1], [0, .5, .5], blockMaterial(lo));
  texBox(leaf, [.1875, 1, 1], [0, 1.5, .5], blockMaterial(up));
  /** The leaf's turn, 0 (shut) .. OPEN. */
  const setDoor = a => { leaf.rotation.y = a; };
  setDoor(OPEN);
  return { stage, scene, at, W, light, forgetLight, night, F, mat, bricks, stack, sources, setDoor, leaf, beam, bounce, fill, lightSources: [...sources, { kind: 'moon', dir: MOON }] };
}
