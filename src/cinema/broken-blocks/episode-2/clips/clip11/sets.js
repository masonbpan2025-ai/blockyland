import * as T from 'three';
import { blockTex } from '../../../../claudeStage.js';
import { flag, EMBLEMS } from '../../../../brokenSetsGemini4.js';
import { BLOCKS as B } from '../../../../../blocks.js';
import { buildLuvale, landPlan2, placeAt2, PLACES2, G0 } from '../../sets.js';
import * as K from '../common.js';

// Clip 11's places (III.2), by day: Luvale's stone war hall as episode 2's sets.js luvale builds it (interior x -43..-18, z -31..-13, floor y 4 to stand on, walls to y 13; the tall windows in its east wall, the doorway in its south wall,
// x -32..-28, onto the gate square) and Luvale's city gate in the east wall (x -17..-16, z -3..3). The game's plains round it (gameLook). Daylight reaches the hall only through its windows and its doorway, so each is a declared
// light. Hand-made (clips/INVENTIONS.md I11-1..): the carpet and the wall banners of the hall, the gate's leaves and its bar.
// Round B-24 (2026-12-14, the user: "Why do we need the crops at all? ... maybe some crops on the side"): the big wheat fields along the highway are grass here (their far rows shimmered); one strip of three rows is
// kept at the roadside where the march's low lens passes it, near (x 106..132, z -9..-7). Two small rooms of the Duke's palace, of the game's blocks, outside the south wall where no other shot looks (INVENTIONS I11-6):
// the storehouse (barrels, chests, hay, a plank table with the loaves and the folded silk, lanterns) and the ancestral temple (a quartz altar with two lit candles, lanterns, a cyan runner).
export const F = 4;                                       // a figure stands at y 4
K.SCENE_LIGHT.e2HallLu = { focus: placeAt2('luvale', [-30, 4, -20]), fogNear: 140, fogFar: 560, horizon: 0xd8ecf8, shadow: 30 };    // (in this page's memory only: episode 1's file is not edited)
K.SCENE_LIGHT.e2GateLu = { focus: placeAt2('luvale', [-30, 4, 0]), fogNear: 140, fogFar: 560, horizon: 0xd8ecf8, shadow: 40 };
K.SCENE_LIGHT.e2MarchLu = { focus: placeAt2('luvale', [138, 4, 0]), fogNear: 160, fogFar: 600, horizon: 0xd8ecf8, shadow: 55 };
K.SCENE_LIGHT.e2WallLu = { focus: placeAt2('luvale', [-17, 13, 16]), fogNear: 160, fogFar: 600, horizon: 0xd8ecf8, shadow: 20 };
K.SCENE_LIGHT.e2RoomLu = { focus: placeAt2('luvale', [-71, 4, 47]), fogNear: 140, fogFar: 560, horizon: 0xd8ecf8, shadow: 22 };
export const GATE = { x: -16, z0: -3, z1: 4, h: 7.2 };      // the gate's opening: middle of its wall, hinge posts, height
export const STRIP = (x, z) => x >= 106 && x <= 132 && z >= -9 && z <= -7;     // the wheat kept at the roadside (local x, z)
// the two rooms' furniture marks (local): the table's top, the altar's top (y 5)
export const ROOMS = { table: [[-80, 46], [-80, 47]], altar: [[-65, 46], [-64, 46]], top: G0 + 1 };

const [LX, LZ] = PLACES2.luvale.offset;
function edits(st) {
  const p = (x, y, z, id) => st.put(x + LX, y, z + LZ, id);
  const f = (x0, y0, z0, x1, y1, z1, id) => st.fill(Math.min(x0, x1) + LX, Math.min(y0, y1), Math.min(z0, z1) + LZ, Math.max(x0, x1) + LX, Math.max(y0, y1), Math.max(z0, z1) + LZ, id);
  // ---- the fields: grass, but for the strip by the road
  for (const [x0, x1] of [[4, 62], [72, 134], [146, 180]]) for (const [z0, z1] of [[7, 30], [-30, -7]]) for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
    if (STRIP(x, z)) continue; p(x, G0, z, B.AIR); p(x, G0 - 1, z, B.GRASS);
  }
  // ---- a room: walls of `wall` to y G0+1 and `upper` above, a roof at G0+5 (the inside 5 m high), the floor of `floor`; any tree of the plain cleared first
  const room = (x0, z0, x1, z1, { floor, wall, upper, band, roof }) => {
    f(x0 - 3, G0, z0 - 3, x1 + 3, G0 + 18, z1 + 3, B.AIR);
    f(x0, G0 - 1, z0, x1, G0 - 1, z1, floor);
    f(x0, G0, z0, x1, G0 + 1, z1, wall); f(x0, G0 + 2, z0, x1, G0 + 4, z1, upper); if (band) f(x0, G0 + 2, z0, x1, G0 + 2, z1, band);
    f(x0 + 1, G0, z0 + 1, x1 - 1, G0 + 4, z1 - 1, B.AIR);
    f(x0, G0 + 5, z0, x1, G0 + 5, z1, roof);
  };
  // the storehouse: inside x -84..-73, z 43..51
  room(-85, 42, -72, 52, { floor: B.SPRUCE_PLANKS, wall: B.STONE_BRICKS, upper: B.SPRUCE_PLANKS, roof: B.DARK_OAK_PLANKS });
  for (const x of [-83, -78, -75]) f(x, G0 + 2, 52, x, G0 + 3, 52, B.GLASS);
  for (const [x, z] of ROOMS.table) p(x, G0, z, B.OAK_PLANKS);
  for (const x of [-84, -83, -82]) p(x, G0, 43, B.BARREL); p(-84, G0 + 1, 43, B.BARREL); p(-83, G0 + 1, 43, B.BARREL);
  p(-81, G0, 43, B.CHEST); p(-80, G0, 43, B.CHEST);
  for (const x of [-76, -75, -74, -73]) { p(x, G0, 43, B.HAY_BLOCK); p(x, G0 + 1, 43, B.HAY_BLOCK); } p(-74, G0 + 2, 43, B.HAY_BLOCK); p(-73, G0 + 2, 43, B.HAY_BLOCK);
  for (const z of [44, 45, 46]) p(-84, G0, z, B.BARREL); for (const z of [49, 50, 51]) p(-84, G0, z, B.HAY_BLOCK);
  for (const z of [44, 45, 46, 47]) { p(-73, G0, z, B.HAY_BLOCK); p(-73, G0 + 1, z, B.HAY_BLOCK); } for (const z of [49, 50, 51]) p(-73, G0, z, B.BARREL);
  p(-82, G0 + 1, 43, B.LANTERN); p(-75, G0 + 2, 43, B.LANTERN); p(-73, G0 + 1, 50, B.LANTERN);
  // the ancestral temple: inside x -69..-58, z 43..51; the altar before its north wall, the runner to it from the south
  room(-70, 42, -57, 52, { floor: B.POLISHED_ANDESITE, wall: B.STONE_BRICKS, upper: B.STONE_BRICKS, band: B.CHISELED_STONE_BRICKS, roof: B.DARK_OAK_PLANKS });
  for (const x of [-66, -61]) f(x, G0 + 2, 52, x, G0 + 3, 52, B.GLASS);
  for (const [x, z] of ROOMS.altar) { p(x, G0, z, B.QUARTZ_BLOCK); p(x, G0 + 1, z, B.CANDLE_LIT); }
  f(-65, G0, 48, -64, G0, 51, B.CYAN_CARPET);
  p(-67, G0, 44, B.LANTERN); p(-61, G0, 44, B.LANTERN);
}

export async function makeSets() {
  const W = await K.buildWorld({ gameLand: true, merge: true, places: ['qi'], edit: st => { buildLuvale(st); edits(st); st.world.light?.relightAll?.(); } });
  const { stage } = W, { scene } = stage;
  if (stage.landPlan) stage.landPlan.places.push(...landPlan2(['luvale']).places);
  stage.groundPlane.material.color.set(0xd6c58e);
  stage.camera.far = 700; stage.camera.updateProjectionMatrix();
  const at = (x, y, z) => placeAt2('luvale', [x, y, z]);
  K.gameLook(stage);
  let key = null;
  const KEY = { march: 'e2MarchLu', palace: 'e2GateLu', wall: 'e2WallLu', store1: 'e2RoomLu', store2: 'e2RoomLu', temple: 'e2RoomLu', people: 'e2GateLu', g1: 'e2GateLu', g2: 'e2GateLu' };
  const light = (site, t, shot) => { const k = KEY[shot] ?? 'e2HallLu'; if (k !== key) { key = k; K.applyLight(stage, K.LIGHT_I, k); } };
  // ---- the windows' daylight (east wall z -28 -25 -22 -19 -16 at x -17; north x -39 -33 -27 -21 at z -31, high) and the doorway's; the rooms' lanterns, candles and windows
  const sources = [];
  const lamp = (x, y, z, intensity, range, color = 0xfff0d8, kind = 'window') => { const l = new T.PointLight(color, intensity, range, 1.5); l.position.set(...at(x, y, z)); scene.add(l); sources.push({ at: at(x, y, z), kind, color: '#' + color.toString(16).padStart(6, '0'), intensity }); };
  for (const z of [-28, -25, -22, -19, -16]) lamp(-19.2, 8, z, 16, 16);
  for (const x of [-39, -33, -27, -21]) lamp(x, 9, -30.2, 8, 12);
  lamp(-29.5, 7.5, -12.6, 14, 14);
  lamp(-78.5, 7.4, 46.5, 14, 12, 0xffd8a0, 'lamp'); lamp(-82, 5.8, 43.6, 6, 6, 0xffb868, 'lamp'); lamp(-75, 6.8, 43.6, 6, 6, 0xffb868, 'lamp'); lamp(-78, 6.6, 51.3, 10, 10);
  lamp(-64.5, 5.25, 46.2, 1.6, 4, 0xffb050, 'fire'); lamp(-67, 4.7, 44.4, 5, 7, 0xffc070, 'lamp'); lamp(-61, 4.7, 44.4, 5, 7, 0xffc070, 'lamp'); lamp(-63.5, 7.4, 49.5, 9, 11);
  // ---- the hall's carpet (teal, a white edge) from the north wall to the doorway, and Luvale's banners on the north wall (INVENTIONS I11-1); the temple's cloth behind its altar (I11-6)
  const teal = new T.MeshStandardMaterial({ color: 0x1d7c82, roughness: .95 }), white = new T.MeshStandardMaterial({ color: 0xf0f0e8, roughness: .9 }), rod = new T.MeshStandardMaterial({ color: 0x6b4a2a, roughness: .8 });
  const slab = (w, h, d, mat, x, y, z, shadow = false) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat); m.position.set(...at(x, y, z)); m.receiveShadow = true; m.castShadow = shadow; scene.add(m); return m; };
  slab(3.4, .03, 18, white, -29.5, F + .015, -21.8); slab(3.0, .05, 18, teal, -29.5, F + .055, -21.8);   // (a 5 cm carpet on a 3 cm border: the two never share a plane)
  for (const x of [-37, -29.5, -22]) { slab(1.9, 5.2, .06, teal, x, 9.3, -30.85); slab(.5, 5.2, .07, white, x, 9.3, -30.82); slab(2.1, .12, .1, rod, x, 12.0, -30.82); }
  for (const x of [-66.6, -61.4]) { slab(1.5, 3.2, .06, teal, x, 6.9, 43.07); slab(.36, 3.2, .07, white, x, 6.9, 43.1); slab(1.7, .1, .1, rod, x, 8.55, 43.1); }
  // ---- the gate (INVENTIONS I11-2): two leaves of the game's dark oak planks hinged on the jambs, shut; a bar across them on two iron brackets; gate.set(open 0..1, bar 0..1)
  const wood = await blockTex('dark_oak_planks.png'), plank = new T.MeshStandardMaterial({ map: wood, roughness: .8 }), iron = new T.MeshStandardMaterial({ color: 0x3a3a40, roughness: .5, metalness: .6 });
  const leaf = (side, z) => { const g = new T.Group(), w = (GATE.z1 - GATE.z0) / 2; const m = new T.Mesh(new T.BoxGeometry(.3, GATE.h, w), plank); m.position.set(0, GATE.h / 2, side * w / 2); m.castShadow = m.receiveShadow = true;
    for (const y of [1.2, 3.6, 6.0]) { const b = new T.Mesh(new T.BoxGeometry(.36, .22, w), iron); b.position.set(0, y, side * w / 2); g.add(b); }
    g.add(m); g.position.set(...at(GATE.x, F, z)); scene.add(g); return g; };
  const leaves = [leaf(1, GATE.z0), leaf(-1, GATE.z1)];
  const bar = new T.Mesh(new T.BoxGeometry(.4, .4, GATE.z1 - GATE.z0 + 1.6), new T.MeshStandardMaterial({ map: wood, roughness: .85, color: 0xb0a090 })); bar.castShadow = true; scene.add(bar);
  for (const z of [GATE.z0 - .5, GATE.z1 + .5]) { const b = new T.Mesh(new T.BoxGeometry(.5, .8, .5), iron); b.position.set(...at(GATE.x - 1.2, 7.2, z)); scene.add(b); }
  const gate = { leaves, bar, set(open, lift) { leaves[0].rotation.y = open * 1.75; leaves[1].rotation.y = -open * 1.75; bar.position.set(...at(GATE.x - 1.2, 7.2 + 3.2 * lift, (GATE.z0 + GATE.z1) / 2)); } };
  gate.set(0, 0);
  // ---- the carried banner (clip 12's, INVENTIONS I12-1): Qi's anchor on azure as episode 1's flag() draws it, on a pole a man holds in his fist; head end up
  const banner = (hand, { h = 3.5, w = 1.05, below = .3 } = {}) => {
    const g = new T.Group(); g.name = 'banner'; g.userData.hold = 'upright'; hand.add(g);
    const fl = flag(g, [0, -below, 0], '#2a5ab0', EMBLEMS.anchor, h, { w }); fl.name = 'anchor banner';
    fl.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = false; } });
    g.userData.flag = fl; return g;
  };
  const silkTex = await blockTex('red_wool.png');
  return { stage, scene, at, W, light, F, gate, banner, silkTex, lightSources: sources };
}
