import * as T from 'three';
import { BLOCKS as B } from '../../../../../blocks.js';
import { parseBlockState } from '../../../../../worldgen/template.js';
import { gameBlockFromState } from '../../../../../io/gameBlockStates.js';
import { buildPlaces, landPlan4, placeAt4, G0 } from '../../sets.js';
import * as K from '../common.js';

// Clip 22's place (III.2b): East-Hollow, episode 1's Eastern Keep as episode 4's world places it (`eastPalace`, own x 32..95, z -80..-1; probed by clip22/probe-place.mjs):
// a small timber hall (walls x 64..72, z -39..-34, its roof x 63..73, z -40..-33) inside a cobble wall one block high (x 60..76, z -42..-25), the wall's gate in its south side
// at x 67..69, a cobble path from the gate to the hall's door (x 66..70). What this clip adds, in this page's world only (INVENTIONS.md, clip 22):
//   - the town's SQUARE in front of the gate, paved in the game's cobblestone (own x 34..93, z -23..-2), with barrels and hay along its edges, and the road the riders come in on
//     (a meadow and a dirt road west of it, x -60..33, and a meadow south and east of it, so no lens sees the world's edge);
//   - the hall's door made 5 m wide (episode 2's B-59), its floor a block higher (the floor at G0 + 1) with the game's stone-brick stairs at the door (x 66..70, z -33): the story's
//     "up the steps"; the dais along its back wall a block higher again, a torch at each end of it;
//   - Ilian's wooden throne (episode 2's chair, clip01/sets.js: seat top .33 over the floor, side boards, a high back) on the hall's floor, facing the door.
export const F = G0;
export const EP = (x, y, z) => placeAt4('eastPalace', [x, y, z]);
export const EW = (x, z) => placeAt4('eastPalace', x, z);
export const HALL = { floor: G0 + 1, x: [65, 72], z: [-38, -34], door: [66, 71], stairZ: -33 };   // (own; cells: the door is x 66..70, the stair the cells z -33)
export const THRONE = { x: 68.5, z: -36.6, seat: .33 };                                             // the throne's seat centre (own), its top .33 over the hall's floor
export const SQUARE = { x0: 34, x1: 93, z0: -23, z1: -2 };
const SUN = (() => { const v = new T.Vector3(-.28, .62, .73).normalize(); return [v.x, v.y, v.z]; })();   // (high in the south-south-west: the riders, coming east, are lit on their right)
const DAY = { ...K.LIGHT_I, sun: SUN, sunColor: 0xfff0d2, sunI: 3.0, hemiSky: 0xb8d0f4, hemiGround: 0x8c8068, hemiI: 1.0, top: 0x86b4ea, glow: 0xf2e2c8, fog: 0xe2dccd, exposure: 1.0 };

/** The ground's height (the top of the walking surface, world y) at own (x, z): the hall's floor, its stair (a ramp over the stair's metre: the robes hide the two steps), else G0. */
export function groundY(x, z) {
  if (x >= 65 && x < 72 && z < -33 && z > -38) return G0 + 1;
  if (x >= 66 && x < 71 && z <= -32 && z >= -33) return G0 + T.MathUtils.smoothstep(-32 - z, 0, 1);
  return G0;
}

export async function makeSets() {
  const W = await K.buildWorld({ gameLand: true, merge: true, places: [], edit: st => {
    buildPlaces(st, ['eastPalace']);
    const [ax, az] = EW(-104, -60), [bx, bz] = EW(116, 24);
    for (let cx = ax >> 4; cx <= bx >> 4; cx++) for (let cz = az >> 4; cz <= bz >> 4; cz++) st.world.getOrCreateChunk(cx, cz);
    const put = (x, y, z, id) => { const [wx, , wz] = EP(x, y, z); st.put(wx, y, wz, id); };
    const get = (x, y, z) => { const [wx, , wz] = EP(x, y, z); return st.world.getVoxel(wx, y, wz); };
    const state = (x, y, z, s) => { const b = parseBlockState(s), { id, orientation } = gameBlockFromState(b), [wx, , wz] = EP(x, y, z); st.put(wx, y, wz, id); if (orientation) st.world.applyStructureOrientation?.({ x: wx, y, z: wz, id, name: b.name, ...orientation }); };
    const PLANT = new Set([B.SHORT_GRASS, B.DANDELION, B.POPPY].filter(v => v !== undefined));
    const lay = (x, z, top) => { put(x, G0 - 2, z, B.DIRT); put(x, G0 - 1, z, top); for (let y = G0; y <= G0 + 14; y++) if (get(x, y, z)) put(x, y, z, B.AIR); };
    // the meadow round the place's own box (west: the road in; south and east), levelled at G0
    for (let x = -60; x <= 112; x++) for (let z = -40; z <= 20; z++) {
      if (x >= 32 && x <= 95 && z >= -80 && z <= -1) continue;
      lay(x, z, z >= -15 && z <= -10 && x <= 34 ? B.DIRT_PATH : B.GRASS);
    }
    // (round 02, M5: the road west laid out to x -100, where the riders come from; the land's generator keeps off it, below)
    for (let x = -100; x < -60; x++) for (let z = -25; z <= 2; z++) lay(x, z, z >= -15 && z <= -10 ? B.DIRT_PATH : B.GRASS);
    // the square: cleared and paved, a border of stone bricks, a few gravel patches worn into it
    for (let x = SQUARE.x0; x <= SQUARE.x1; x++) for (let z = SQUARE.z0; z <= SQUARE.z1; z++) {
      const edge = x === SQUARE.x0 || x === SQUARE.x1 || z === SQUARE.z0 || z === SQUARE.z1, h = (x * 73 + z * 151) % 17;
      lay(x, z, edge ? B.STONE_BRICKS : h === 0 || h === 5 ? B.GRAVEL : B.COBBLESTONE);
    }
    for (let x = 32; x < SQUARE.x0; x++) for (let z = -15; z <= -10; z++) lay(x, z, B.DIRT_PATH);   // (the road's last metres in the place's box)
    // the market's leavings along the square's edges, out of the riders' lanes (z -21.5..-3.5): barrels and hay
    for (const [x, z, id] of [[36, -23, B.BARREL], [37, -23, B.BARREL], [36, -22, B.HAY_BLOCK], [44, -23, B.HAY_BLOCK], [45, -23, B.HAY_BLOCK], [52, -23, B.BARREL], [84, -23, B.BARREL], [85, -23, B.HAY_BLOCK], [91, -23, B.BARREL],
      [40, -2, B.HAY_BLOCK], [41, -2, B.HAY_BLOCK], [58, -2, B.BARREL], [76, -2, B.BARREL], [77, -2, B.BARREL], [90, -2, B.HAY_BLOCK]]) put(x, G0, z, id);
    put(36, G0 + 1, -23, B.BARREL); put(91, G0 + 1, -23, B.HAY_BLOCK);
    // the yard: the plants off the path and the lawn either side of it (the three walk it; the standard falls on it)
    for (let x = 61; x <= 75; x++) for (let z = -32; z <= -26; z++) for (let y = G0; y <= G0 + 1; y++) if (PLANT.has(get(x, y, z))) put(x, y, z, B.AIR);
    for (let x = 60; x <= 77; x++) for (let z = -24; z <= -24; z++) for (let y = G0; y <= G0 + 1; y++) if (PLANT.has(get(x, y, z))) put(x, y, z, B.AIR);
    // the hall: the door 5 m wide (x 66..70), the floor a block up (G0 + 1), the dais along the back wall a block above that, its torches; the stair at the door
    for (let x = 66; x <= 70; x++) { put(x, G0, -34, B.STONE_BRICKS); for (let y = G0 + 1; y <= G0 + 3; y++) put(x, y, -34, B.AIR); }
    for (let x = 65; x <= 71; x++) for (let z = -38; z <= -35; z++) { put(x, G0, z, B.SPRUCE_PLANKS); for (let y = G0 + 1; y <= G0 + 3; y++) if (z > -38) put(x, y, z, B.AIR); }
    for (let x = 65; x <= 71; x++) { put(x, G0 + 1, -38, B.SPRUCE_PLANKS); put(x, G0 + 2, -38, B.AIR); put(x, G0 + 3, -38, B.AIR); }
    put(65, G0 + 2, -38, B.TORCH); put(71, G0 + 2, -38, B.TORCH);
    for (let x = 66; x <= 70; x++) state(x, G0, -33, 'minecraft:stone_brick_stairs[facing=north,half=bottom]');
    // (round 02, M7: the troopers gallop on off the square: the place's last strip east of it (x 94-95) laid as the meadow beyond, so no block stands in their lanes)
    for (let x = 94; x <= 95; x++) for (let z = -22; z <= -2; z++) lay(x, z, B.GRASS);
    // (round 02, m3: the Eastern Keep's wooden post in the yard, right of the path, the frame a rider peered round in `steps` and that stood in the end shot, taken out)
    { const NAME = Object.fromEntries(Object.entries(B).map(([k, v]) => [v, k])), out = [];
      for (let x = 62; x <= 67; x++) for (let z = -33; z <= -27; z++) for (let y = G0; y <= G0 + 4; y++) { const n = NAME[get(x, y, z)] ?? ''; if (/OAK|SPRUCE|BIRCH|FENCE|LOG|PLANK/.test(n) && !/STONE|BRICK/.test(n)) { put(x, y, z, B.AIR); out.push(`${n}@${x},${y - G0},${z}`); } }
      console.log('clip22 post cleared', out.length, out.join(' ')); }
    st.world.light?.relightAll?.();
  } });
  const { stage } = W, { scene } = stage;
  // (round 02, M5/M7: the game's land is built outside the place's keep only: the riders' road and meadow west (x -100..32) and the meadow east where the troopers pull up (x 94..112) are
  // kept as this clip lays them, flat and open, so no generated hill, tower or trunk stands in the riders' way or in the HERO lens)
  if (stage.landPlan) { const ps = landPlan4(['eastPalace']).places, R = (x0, z0, x1, z1) => [...EW(x0, z0), ...EW(x1, z1)]; ps[0]?.keep?.push(R(-100, -25, 32, 2), R(94, -25, 112, 2)); stage.landPlan.places.push(...ps); }
  stage.groundPlane.material.color.set(0x5d7a3e);
  stage.camera.far = 600; stage.camera.updateProjectionMatrix();
  K.gameLook(stage);
  K.SCENE_LIGHT.e22Road = { focus: EP(24, G0, -12), fogNear: 170, fogFar: 520, horizon: 0xe2dccd, shadow: 40 };
  K.SCENE_LIGHT.e22Square = { focus: EP(66, G0, -13), fogNear: 170, fogFar: 520, horizon: 0xe2dccd, shadow: 34 };
  K.SCENE_LIGHT.e22Yard = { focus: EP(68, G0, -30), fogNear: 150, fogFar: 520, horizon: 0xe2dccd, shadow: 14 };
  const KEY = { road: 'e22Road', flash: 'e22Road', square: 'e22Square', yard: 'e22Yard' };
  let lit = null;
  const light = site => { const k = KEY[site] ?? 'e22Square'; if (lit !== k) { lit = k; K.applyLight(stage, DAY, k); } };
  // the hall's own light: the torches' warmth at the dais and a soft lamp over the throne (the door's daylight is the sky's)
  const lamps = [65, 71].map(x => { const l = new T.PointLight(0xffb066, 6, 7, 1.6); l.position.set(...EP(x + .5, G0 + 2.7, -37.5)); scene.add(l); return l; });
  const hallFill = new T.PointLight(0xffe6c8, 7, 9, 1.4); hallFill.position.set(...EP(68.5, G0 + 3.3, -35.2)); scene.add(hallFill);
  const fill = new T.PointLight(0xfff0dc, 0, 7, 2); scene.add(fill);
  // ---- Ilian's throne: episode 2's chair (clip01/sets.js), its seat top .33 over the floor, facing the door (south)
  const wd = (c, r = .85) => new T.MeshStandardMaterial({ color: c, roughness: r }), dark = wd(0x422c1a), mid = wd(0x5c4028), cush = wd(0x6c2424);
  const box = (parent, w, h, d, x, y, z, m) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; };
  const throne = new T.Group(); throne.name = 'throne'; scene.add(throne); throne.position.set(...EP(THRONE.x, HALL.floor, THRONE.z + .115)); throne.rotation.y = Math.PI;   // (turned to face the door, its seat's middle at THRONE)
  box(throne, .7, .30, .63, 0, .15, .115, mid); box(throne, .7, .03, .63, 0, .315, .115, cush); box(throne, 1.4, 1.1, .12, 0, .55, .42, dark);
  for (const sx of [-1, 1]) box(throne, .06, .63, .6, sx * .67, .315, .12, dark);
  box(throne, .5, .15, .3, 0, .075, -.35, mid);
  return { stage, scene, F, W, light, SUN, fill, lamps, hallFill, throne, lightSources: [{ kind: 'sun', dir: SUN }, ...[65, 71].map(x => ({ at: EP(x + .5, G0 + 2.7, -37.5), kind: 'lamp', color: '#ffb066', intensity: 6 }))] };
}
