import * as T from 'three';
import { BLOCKS as B } from '../../../../blocks.js';
import { blockMaterial, blockTex, texBox } from '../../../claudeStage.js';
import { buildPlaces, landPlan4, placeAt4, G0, CAIRNHOLD_MARKS, PLACES4 } from '../sets.js';
import * as K from './common.js';

// Cairnhold (episode 4's sets.js `cairnhold`, in the game's land and look), shared by clip 24 (IV.1b: Jin's riders through the east gate, the duke let out of the bathhouse) and clip 26 (IV.1's road outside the walls).
// What this module adds to the place (INVENTIONS I-51..I-53): the EAST GATE as a gatehouse (two stone towers x 42..46 flanking a five-block tunnel with a dark-oak ceiling, the oak doors' two leaves as swinging boxes of the game's planks
// that open flat against the tunnel's walls and can bang shut on the film's clock); the ROAD OUTSIDE (the street run on east, levelled and cleared to x 130 over the game's land: a cobble apron at the gate, then the game's dirt path);
// and, for clip 24 only (`bath: true`), the bathhouse as clip 12 builds it (a skylight over the pool; the window lifted a block with a barrel of the game's under it) with its street door knocked open to three blocks.
// Coordinates are Cairnhold's own: the town wall x -44..44, z -34..34; the street z -2..2; the east gate at x 44; the bathhouse x 12..20, z 5..13. Midday, the sun high in the north-east (clip 12's): the street and the town side of the walls are lit.
export const F = G0;
export const ST = (x, y, z) => placeAt4('cairnhold', [x, y, z]);
export const W2 = (x, z) => placeAt4('cairnhold', x, z);
export const GX = 44, ROAD_END = 130;
const M = CAIRNHOLD_MARKS;
export const SUN = (() => { const v = new T.Vector3(.35, .8, -.45).normalize(); return [v.x, v.y, v.z]; })();
export const DAY = { ...K.LIGHT_I, sun: SUN, sunColor: 0xfff0d4, sunI: 3.0, hemiSky: 0xbcd6ff, hemiGround: 0x8a7a5a, hemiI: .95, top: 0x8cc0f0, glow: 0xe8f0f8, fog: 0xd8e8f4, exposure: 1.0 };
const ease = k => k * k * (3 - 2 * k), clamp01 = k => Math.min(1, Math.max(0, k));

/** The voxel edits (st: the world builder's stage). Run inside K.buildWorld's `edit` after buildPlaces(st, ['cairnhold']). */
export function editCairnhold(st, { bath = false, roadEnd = ROAD_END } = {}) {
  const put = (x, y, z, id) => { const [wx, wy, wz] = ST(x, y, z); st.put(wx, wy, wz, id); };
  const box = (x0, y0, z0, x1, y1, z1, id) => { for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) put(x, y, z, id); };
  // the road outside: chunks past the place's box, cleared above the ground and levelled (the game's land would show through otherwise)
  { const [ax, az] = ST(M.wall[2] + 1, 0, -42), [bx, bz] = ST(roadEnd, 0, 42); for (let cx = Math.min(ax, bx) >> 4; cx <= Math.max(ax, bx) >> 4; cx++) for (let cz = Math.min(az, bz) >> 4; cz <= Math.max(az, bz) >> 4; cz++) st.world.getOrCreateChunk(cx, cz); }
  for (let x = 64; x <= roadEnd; x++) for (let z = -41; z <= 41; z++) {
    for (let y = G0 + 14; y >= G0; y--) { const [wx, wy, wz] = ST(x, y, z); if (st.world.getVoxel(wx, wy, wz)) st.put(wx, wy, wz, B.AIR); }
    const road = Math.abs(z) <= 2, edge = Math.abs(z) === 2;
    put(x, G0 - 1, z, road ? (edge ? B.COARSE_DIRT : B.DIRT_PATH) : B.GRASS);
    for (let y = G0 - 2; y >= G0 - 5; y--) put(x, y, z, B.DIRT);
  }
  // the ground outside the wall, x 47..63 (the place's own land): its trees taken out, so the lens can stand anywhere on the approach
  for (let x = 47; x <= 63; x++) for (let z = -24; z <= 24; z++) for (let y = G0; y <= G0 + 16; y++) { const [wx, wy, wz] = ST(x, y, z); if (st.world.getVoxel(wx, wy, wz)) st.put(wx, wy, wz, B.AIR); }
  // the ground outside the wall, x 47..63 (the place's own land): its trees taken out, so the lens can stand anywhere on the approach
  for (let x = 47; x <= 63; x++) for (let z = -24; z <= 24; z++) for (let y = G0; y <= G0 + 16; y++) { const [wx, wy, wz] = ST(x, y, z); if (st.world.getVoxel(wx, wy, wz)) st.put(wx, wy, wz, B.AIR); }
  // the gatehouse: two towers either side of the tunnel, a walkway over it
  const X0 = GX - 2, X1 = GX + 2;
  for (const [z0, z1] of [[3, 7], [-7, -3]]) {
    box(X0, G0, z0, X1, G0 + 7, z1, B.STONE_BRICKS);
    for (let x = X0; x <= X1; x++) for (let z = z0; z <= z1; z++) if ((x === X0 || x === X1 || z === z0 || z === z1) && (x + z) % 2 === 0) put(x, G0 + 8, z, B.STONE_BRICKS);   // (the crenels)
    for (const x of [X0, X1]) put(x, G0 + 3, (z0 + z1) / 2, B.AIR);                                                                                        // (arrow slits: a dark dent each side)
  }
  box(X0, G0, -2, X1, G0 + 6, 2, B.AIR);                                                                                                                  // (the tunnel: five blocks high)
  box(X0, G0 + 5, -2, X1, G0 + 5, 2, B.DARK_OAK_PLANKS); box(X0, G0 + 6, -2, X1, G0 + 6, 2, B.STONE_BRICKS);                                               // (the ceiling beams and the walkway)
  for (const z of [-2, 2]) for (let x = X0; x <= X1; x++) if ((x + z) % 2 === 0) put(x, G0 + 7, z, B.STONE_BRICKS);                                          // (the walkway's crenels)
  box(GX + 3, G0 - 1, -2, GX + 9, G0 - 1, 2, B.COBBLESTONE); box(GX - 9, G0 - 1, -2, GX - 3, G0 - 1, 2, B.COBBLESTONE);                                  // (the cobble aprons)
  for (const z of [-2, 2]) for (const y of [G0, G0 + 1]) put(GX, y, z, B.AIR);                                                                            // (the voxel doors out: the leaves are swinging boxes)
  for (const z of [-1, 0, 1]) for (const y of [G0, G0 + 1]) put(GX, y, z, B.AIR);
  if (bath) {
    const [px0, pz0, px1, pz1] = M.pool, TOP = G0 + 3, [WX, , WZ] = M.window;
    for (let x = px0; x <= px1; x++) for (let z = pz0; z <= pz1; z++) for (const y of [TOP + 1, TOP + 2]) put(x, y, z, B.AIR);                              // (the skylight over the pool)
    put(WX, G0 + 1, WZ, B.SPRUCE_PLANKS); put(WX, G0 + 2, WZ, B.AIR); put(WX, G0, WZ + 1, B.BARREL);                                                     // (the window lifted a block; a barrel under it outside)
    box(M.bathDoor[0] - 1, G0, M.bathDoor[2], M.bathDoor[0] + 1, G0 + 2, M.bathDoor[2], B.AIR);                                                         // (the door knocked in: three blocks wide, three high)
  }
  st.world.light?.relightAll?.();
}

/** The world, the lights and the gate. Returns { stage, scene, at, W2, F, W, light(site), fill, SUN, setGate(k, rebound), gate, lightSources }. */
export async function makeCairnhold({ bath = false, edit = null, roadEnd = ROAD_END } = {}) {
  // the place's box is taken east over the road and the plain (in this page's memory only: sets.js is not edited): the place's own ground (the street's path, grass) is laid there and its chunks are meshed; blocks put outside the box are not drawn, and the game's land stood over them from x 64 (clip 26, 2026-12-20; I-52)
  { const [x0, z0, x1, z1] = PLACES4.cairnhold.box; PLACES4.cairnhold.box = [x0, z0, Math.max(x1, roadEnd + 1), z1]; }
  const W = await K.buildWorld({ gameLand: true, merge: true, places: [], edit: st => { buildPlaces(st, ['cairnhold']); editCairnhold(st, { bath, roadEnd }); edit?.(st); } });
  const { stage } = W, { scene } = stage;
  if (stage.landPlan) {
    stage.landPlan.places.push(...landPlan4(['cairnhold']).places);
  }
  stage.camera.far = 500; stage.camera.updateProjectionMatrix();
  K.SCENE_LIGHT.e4CairnGate = { focus: ST(52, 4, 0), fogNear: 140, fogFar: 440, horizon: 0xd8ecf8, shadow: 46 };    // (in this page's memory only: episode 1's file is not edited)
  K.SCENE_LIGHT.e4CairnStreet = { focus: ST(18, 4, 2), fogNear: 140, fogFar: 440, horizon: 0xd8ecf8, shadow: 34 };
  K.SCENE_LIGHT.e4CairnBath = { focus: ST(16, 4, 9), fogNear: 120, fogFar: 420, horizon: 0xd8ecf8, shadow: 24 };
  K.gameLook(stage);
  const KEY = { gate: 'e4CairnGate', street: 'e4CairnStreet', bath: 'e4CairnBath' };
  const inside = []; // the bathhouse's soft lights, on only in its own shots
  if (bath) {
    const bounce = new T.PointLight(0xffe2b8, 6, 14, 1.3); bounce.position.set(...ST(17.4, G0 + 2.3, 9.4)); scene.add(bounce);
    const lamp = new T.PointLight(0xfff0d8, 7, 11, 1.3); lamp.position.set(...ST(16.5, G0 + 3.0, 9.5)); scene.add(lamp);
    const yard = new T.PointLight(0xffe8c8, 10, 11, 1.3); yard.position.set(...ST(14.6, G0 + 4.2, 14.4)); scene.add(yard);
    inside.push([bounce, 6], [lamp, 7], [yard, 10]);
  }
  let site = null;
  const light = s => { const want = KEY[s] ? s : 'street'; if (want === site) return; site = want; K.applyLight(stage, DAY, KEY[want]); for (const [l, i] of inside) l.intensity = want === 'bath' ? i : 0; };
  // the east gate's two leaves of the game's planks, 2.5 m by 4.6 m, hinged on the tunnel's jambs (z -2 and 3), open flat against the tunnel's walls; shut = 1 across the opening, a small rebound as it bangs
  const plank = blockMaterial(await blockTex('oak_planks.png'));
  const [gx, gy, gz0] = ST(GX, G0, -2), [, , gz1] = ST(GX, G0, 3);
  const leaf = (z, dir) => { const g = new T.Group(); g.position.set(gx + .5, gy, z); const m = texBox(scene, [.16, 4.6, 2.5], [0, 0, 0], plank); g.add(m); m.position.set(0, 2.3, dir * 1.25); scene.add(g); return g; };
  const gate = { A: leaf(gz0, 1), B: leaf(gz1, -1) }, GOPEN = Math.PI / 2 - .07;
  const setGate = (k, rebound = 0) => { const b = GOPEN * (1 - ease(clamp01(k))) + rebound; gate.A.rotation.y = -b; gate.B.rotation.y = b; };
  setGate(0);
  const fill = new T.PointLight(0xfff0dc, 0, 7, 1.6); scene.add(fill);   // (a face light that stands by the lens in the close shots)
  return { stage, scene, at: ST, W2, F, W, light, SUN, fill, setGate, gate, lightSources: [{ kind: 'sun', dir: SUN }] };
}
