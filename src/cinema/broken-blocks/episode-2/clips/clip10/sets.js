import * as T from 'three';
import { createMinecraftSword } from '../../../../minecraftWeapons.js';
import { blockTex } from '../../../../claudeStage.js';
import { createMapData, exploreMap, MAP_SIZE } from '../../../../../maps.js';
import { buildGoldport, landPlan2 } from '../../sets.js';
import * as K from '../common.js';

// Clip 10's place (III.1): the war room of Goldport as episode 2's sets.js builds it (walls x -14..10, z 4..18, y 6..12; its door south to the hall, its door north, its windows north and east), by morning. Daylight
// reaches it only through its windows, so each is a declared light. The map table (CONTINUITY: "a prop at its middle (-2, 6, 11)") is hand-made, its map the game's own: src/maps.js draws the land round Goldport as the
// game's filled map does (INVENTIONS I10-1..). Galen's markers are the game's emeralds and gold and iron ingots; the realms' pins are hand-made.
export const F = 6;                                  // the floor: a figure stands at y 6
export const TABLE = { x: -2, z: 11, w: 3.2, d: 2.4, top: F + .95 };      // the table's middle, its size, its top's height
export const MAP_W = 2.2;                            // the map's edge on the table
K.SCENE_LIGHT.e2War = { place: 'qi', focus: [-2, 7, 11], fogNear: 140, fogFar: 560, horizon: 0xd8ecf8, shadow: 24 };   // (in this page's memory only: episode 1's file is not edited)
export const PIN = { luvale: [-2.8, 10.1], qi: [-1.25, 10.6], jura: [-2.0, 11.7] };      // where the realms stand on the map (hall x, z)

// (2026-12-14, B-28, clip 22's cutaways: a later clip may add places to this world, { places, edit, land }; with none it is clip 10's world exactly as before)
// gain: the windows' and the lamp's intensity, 1 as clip 21 has it; clip 10 passes .55 (2026-12-14, the user's no-white-wash rule: the scout found 15-22% of hl1, hl2 and hr1 near-white under the full lights)
export async function makeSets({ places = ['qi'], edit = null, land = [], gain = 1 } = {}) {
  const W = await K.buildWorld({ gameLand: true, merge: true, places, edit: st => { buildGoldport(st); edit?.(st); } });
  const { stage } = W, { scene } = stage;
  if (stage.landPlan) stage.landPlan.places.push(...landPlan2(['goldport', ...land]).places);
  stage.groundPlane.material.color.set(0xd6c58e);
  stage.camera.far = 700; stage.camera.updateProjectionMatrix();
  const at = (x, y, z) => K.placeAt('qi', [x, y, z]);
  K.gameLook(stage);
  let lit = null;
  const light = (site, t, key = 'e2War', L = K.LIGHT_I) => { if (lit !== key) { lit = key; K.applyLight(stage, L, key); } };   // (B-28: the murder flash names its own key)
  // ---- the windows' daylight (north x -11 -7 3 7 at z 4; east z 7 11 15 at x 10; y 8..10) and a lamp over the table
  const sources = [];
  const win = (x, y, z, intensity, range) => { const l = new T.PointLight(0xfff0d8, intensity, range, 1.5); l.position.set(...at(x, y, z)); scene.add(l); sources.push({ at: at(x, y, z), kind: 'window', color: '#fff0d8', intensity }); };
    for (const x of [-11, -7, 3, 7]) win(x + .5, 9.4, 5.2, 15 * gain, 14);
  for (const z of [7, 11, 15]) win(8.6, 9.4, z + .5, 14 * gain, 14);
  win(TABLE.x, 10.8, TABLE.z, 13 * gain, 14);
  // ---- a carpet of the realm's azure under the table and the realm's flags at the corners (the game's flag cloth of episode 1's common.js)
  { const c = new T.Mesh(new T.BoxGeometry(14, .03, 9), new T.MeshStandardMaterial({ color: 0x1f3c88, roughness: .95 })); c.position.set(...at(TABLE.x, F + .015, TABLE.z)); c.receiveShadow = true; scene.add(c); }
  for (const [x, z, yaw] of [[-12.4, 5.6, 0], [6.6, 5.6, 0], [-12.4, 16.4, Math.PI], [6.6, 16.4, Math.PI]]) K.poleFlag(scene, 'qi', at(x, F, z), { yaw, h: 5.2, w: 2 });
  // ---- the table (oak planks of the game, dark) with a rim, and the map on it
  const wood = await blockTex('dark_oak_planks.png'), plank = new T.MeshStandardMaterial({ map: wood, roughness: .8 });
  const box = (w, h, d, mat, x, y, z) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat); m.position.set(...at(x, y, z)); m.castShadow = m.receiveShadow = true; scene.add(m); return m; };
  box(TABLE.w, .12, TABLE.d, plank, TABLE.x, TABLE.top - .06, TABLE.z);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(.18, TABLE.top - F - .12, .18, plank, TABLE.x + sx * (TABLE.w / 2 - .18), F + (TABLE.top - F - .12) / 2, TABLE.z + sz * (TABLE.d / 2 - .18));
  const [cx, , cz] = at(TABLE.x, 0, TABLE.z), md = createMapData(cx, cz, 2);
  for (const gx of [-192, -96, 0, 96, 192]) for (const gz of [-192, -96, 0, 96, 192]) exploreMap(md, stage.world, md.centerX + gx, md.centerZ + gz, { columns: MAP_SIZE, top: 63 });   // (the holder walked across it: the game draws only near him)
  const cv = document.createElement('canvas'); cv.width = cv.height = MAP_SIZE; const g2 = cv.getContext('2d'), img = g2.createImageData(MAP_SIZE, MAP_SIZE);
  for (let i = 0; i < MAP_SIZE * MAP_SIZE; i++) { const c = md.colors[i], o = c ? [(c >> 16) & 255, (c >> 8) & 255, c & 255] : [214, 196, 150]; img.data.set([...o, 255], i * 4); }
  g2.putImageData(img, 0, 0);
  const tex = new T.CanvasTexture(cv); tex.magFilter = T.NearestFilter; tex.colorSpace = T.SRGBColorSpace;
  const face = new T.Mesh(new T.PlaneGeometry(MAP_W, MAP_W), new T.MeshStandardMaterial({ map: tex, roughness: .9 })); face.rotation.x = -Math.PI / 2; face.position.set(...at(TABLE.x, TABLE.top + .004, TABLE.z)); face.receiveShadow = true; scene.add(face);
  const rim = new T.MeshStandardMaterial({ color: 0x3a2a18, roughness: .8 });
  for (const [w, d, x, z] of [[MAP_W + .1, .05, 0, -MAP_W / 2 - .025], [MAP_W + .1, .05, 0, MAP_W / 2 + .025], [.05, MAP_W, -MAP_W / 2 - .025, 0], [.05, MAP_W, MAP_W / 2 + .025, 0]]) box(w, .02, d, rim, TABLE.x + x, TABLE.top + .01, TABLE.z + z);
  // ---- the realms' pins (INVENTIONS I10-2): a stick and a small flag of the realm's colour, on the map where the realm stands
  const pins = {}, colour = { luvale: 0x1d8a88, qi: 0x2a62c4, jura: 0xc8a040 };
  for (const [k, [x, z]] of Object.entries(PIN)) { const g = new T.Group(), stick = new T.Mesh(new T.BoxGeometry(.015, .3, .015), rim), cloth = new T.Mesh(new T.BoxGeometry(.16, .1, .01), new T.MeshStandardMaterial({ color: colour[k], roughness: .7 }));
    stick.position.y = .15; cloth.position.set(.088, .25, 0); g.add(stick, cloth); g.position.set(...at(x, TABLE.top + .005, z)); scene.add(g); pins[k] = g; }
  // ---- Galen's markers: the game's emeralds, gold and iron ingots, lying on the map in a strip along its north edge (the sweep's path)
  const KINDS = ['emerald', 'gold_ingot', 'iron_ingot', 'gold_ingot', 'emerald', 'iron_ingot', 'emerald', 'gold_ingot', 'iron_ingot'];
  const markers = [];
  for (let i = 0; i < KINDS.length; i++) { const item = await createMinecraftSword(null, KINDS[i], { length: .2, depth: .04, metalness: .3, roughness: .5 }), g = new T.Group(); item.rotation.x = -Math.PI / 2; g.add(item);
    const x = -2.95 + i * .23, z = 10.02 + (i % 3) * .07; g.userData.home = new T.Vector3(...at(x, TABLE.top + .02, z)); g.userData.yaw = i * 1.3; g.position.copy(g.userData.home); g.rotation.y = g.userData.yaw; scene.add(g); markers.push(g); }
  // ---- the doors (INVENTIONS I10-3): two leaves of the game's dark oak planks in each door of the room (south to the hall, north), hinged on the jambs, shut; `doors.set(theta)` swings the south ones out toward the hall
  const leaf = side => { const m = new T.Mesh(new T.BoxGeometry(1.5, 3.9, .2), plank); m.position.set(side * .75, 1.95, 0); m.castShadow = m.receiveShadow = true; const band = new T.Mesh(new T.BoxGeometry(1.5, .1, .24), new T.MeshStandardMaterial({ color: 0xb8902c, metalness: .5, roughness: .4 })); band.position.set(side * .75, 2.6, 0); const g = new T.Group(); g.add(m, band); return g; };
  const hinge = (x, z, side) => { const g = leaf(side); g.position.set(...at(x, F, z)); scene.add(g); return g; };
  const south = [hinge(-3, 18.5, 1), hinge(0, 18.5, -1)], north = [hinge(-3, 4.5, 1), hinge(0, 4.5, -1)];
  const doors = { south, set(theta) { south[0].rotation.y = -theta; south[1].rotation.y = theta; } };
  void north;
  return { stage, scene, at, W, light, F, TABLE, pins, markers, doors, lightSources: sources, face };
}
