import * as T from 'three';
import { BLOCKS as B } from '../../../../../blocks.js';
import { texBox, blockMaterial, blockTex } from '../../../../claudeStage.js';
import { buildPlaces, landPlan3, placeAt3, G0 } from '../../sets.js';
import * as K from '../common.js';

// Clip 1's place (P.1-P.2): the palace's bedchamber and the corridor outside its oak door (episode 3's sets.js `chambers`: sandstone walls, spruce floor and ceiling, the game's red bed, the game's iron bars as the high
// window, the game's oak door, two wall torches in the corridor), built 1.63 km from Goldport as interiors: the window shows only sky (C-7). Lit as episode 1's siege night is (the moon the key, which the ceiling shuts out
// except through the one window: its bar falls on the floor), cinematic-look's natural over it, the corridor's two torches declared as its sources. Hand-made (clips/INVENTIONS.md I-5): the bricks, the buckle in the hand.
export const F = G0;
export const MOON = [-.9, .42, -.12];                                         // toward the moon: west and 25 degrees up, so the window's bar lands on the floor at about x -10
export const NIGHT = { sun: MOON, sunColor: 0x9db2ee, sunI: 1.15, exposure: 1.4, hemiSky: 0x4a5a8c, hemiGround: 0x2e2a3a, hemiI: .38, top: 0x0a1030, fog: 0x0e1224, glow: 0x161c38, hills: 0x121628 };
const ST = (x, y, z) => placeAt3('chambers', [x, y, z]);
// the bricks: half-block cubes of the game's stone bricks (the carried brick and the set brick are one size). The stack stands against the corridor's east wall; the row goes in front of the door.
export const BRICK = .5;
export const STACK = { x: [-3.75, -3.25, -2.75, -2.25, -1.75, -1.25], z: [2.25, 2.75], y: [.25, .75, 1.25] };       // (centres, above the floor: the stack at the corridor's south end)
export const TAKEN = [-3.75, -2.75, -1.75];                                   // x of the near column's top bricks that the three take (Kaelen, Yorick, Slythe)
export const ROW = [[-4.75, -1.0], [-4.75, -1.5], [-4.75, -2.0]];            // the first row, centres (x, z): in front of the door, which is at z -2..-1, in the wall cell x -6
export async function makeSets() {
  const W = await K.buildWorld({ gameLand: true, merge: true, places: [], edit: st => {
    buildPlaces(st, ['chambers']);
    st.fill(...ST(-3, F, 3), ...ST(-2, F + 1, 4), B.AIR);                    // the set's own stack of whole blocks is taken out: the stack is half-block bricks (props), so what is carried is what is set
    st.world.light?.relightAll?.();
  } });
  const { stage } = W, { scene } = stage;
  if (stage.landPlan) stage.landPlan.places.push(...landPlan3(['chambers']).places);
  stage.groundPlane.material.color.set(0xc9b98a);
  stage.camera.far = 400; stage.camera.updateProjectionMatrix();
  K.SCENE_LIGHT.e3Chambers = { focus: ST(-11, 6, -1), fogNear: 80, fogFar: 300, horizon: 0x0e1224, shadow: 14 };   // (in this page's memory only: episode 1's file is not edited)
  K.gameLook(stage, { sunDirection: () => new T.Vector3(...MOON).normalize() });
  const at = (x, y, z) => ST(x, y, z);
  // ---- the lights: the corridor's two wall torches (warm, the game's torch blocks), and a faint cool bounce where the moon's bar lands
  const TORCHES = [[-1.9, F + 2.9, -6.5], [-1.9, F + 2.9, 1.5]];
  const sources = TORCHES.map(([x, y, z]) => ({ at: at(x, y, z), kind: 'lamp', color: '#ffb066', intensity: 4.5 }));
  for (const s of sources) { const l = new T.PointLight(0xffa860, 4.5, 5.0, 1.6); l.position.set(...s.at); scene.add(l); }
  const bounce = new T.PointLight(0x7f95d8, 3.2, 7, 1.5); bounce.position.set(...at(-10.5, F + 1.6, -1.2)); scene.add(bounce);
  // the bar of moonlight: the moon through the one window, a narrow cool beam from the window's cell to the floor at about x -10 (the sun's own shadow-mapped bar does not read at this size)
  const beam = new T.SpotLight(0xbfd0ff, 55, 16, .075, .55, 1); beam.position.set(...at(-19.4, F + 4.5, -2.5)); beam.target.position.set(...at(-10.4, F, -1.2)); scene.add(beam, beam.target);
  const door = new T.PointLight(0x6f84c8, 3.4, 2.6, 1.2); door.position.set(...at(-7.6, F + 2.3, -3.4)); scene.add(door);
  const night = K.siegeNight(stage, { key: 'e3Chambers', moon: MOON, light: NIGHT, sources });
  let lit = false;
  const light = () => { if (!lit) { lit = true; night.apply(); } };
  // ---- the bricks (I-5): texBox cubes in the game's stone-bricks texture, one texel to 1/16 block whatever the size
  const mat = blockMaterial(await blockTex('stone_bricks.png'));
  const stack = new T.Group(); scene.add(stack);
  const bricks = new Map();                                                  // key 'x:z:y' -> mesh
  for (const y of STACK.y) for (const x of STACK.x) for (const z of STACK.z) {
    const m = texBox(stack, [BRICK, BRICK, BRICK], at(x, F + y, z), mat); bricks.set(`${x}:${z}:${y}`, m);
  }
  const taken = TAKEN.map(x => bricks.get(`${x}:${STACK.z[0]}:${STACK.y[2]}`));
  taken.forEach(m => { m.userData.home = m.position.clone(); });
  // ---- the buckle in Haldor's hand: the four plates of the figure's own belt buckle (gold, emerald, the dent's rim and its dent), cloned off the belt and stood in a group; the belt's own are hidden
  function takeBuckle(fig) {
    const belt = fig.props.buckle, names = ['gold buckle', 'buckle emerald', 'arrow dent rim', 'arrow dent'], g = new T.Group(), parts = names.map(n => belt.getObjectByName(n)).filter(Boolean);
    const c = parts[0].position.clone();
    for (const p of parts) { const q = p.clone(); q.position.sub(c); q.scale.multiplyScalar(1); g.add(q); p.visible = false; }
    g.traverse(o => { o.castShadow = true; }); scene.add(g); return g;
  }
  return { stage, scene, at, W, light, night, F, mat, bricks, taken, stack, takeBuckle, sources, lightSources: [...sources, { kind: 'moon', dir: MOON }] };
}
