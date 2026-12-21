import * as T from 'three';
import { createMinecraftSword } from '../../../../minecraftWeapons.js';
import * as DR from '../../../../cineDrum.js';
import { flag, EMBLEMS } from '../../../../brokenSetsGemini4.js';
import { BLOCKS } from '../../../../../blocks.js';
import { buildLuvale, placeAt2, PLACES2 } from '../../sets.js';
import * as K from '../common.js';
import { DAWN } from '../clip01/sets.js';
import { makeSets as makeRoom, TABLE, F, TOP, HUDDLE } from '../clip21/sets.js';

// Clip 22's place: clip 21's war room exactly as it ends (clip 10's room by way of clip21/sets.js: the huddled pins, the north door open, the wooden pointer, the three realms' markers, the scroll), plus what the blueprint adds
// (clips/INVENTIONS.md I22-1..): Emperor Ilian's crimson standard (a small pole, a cross-bar and a crimson cloth with a gold band, the episode's own banner pattern at table size) and the three emeralds Galen sets down.
// Round B-28 (2026-12-14, "as Galen speaks, his plan is seen"): makeSets({ seen: true }) builds into the same world the places the cutaways are in (clip 23 and later call it without, and get the room alone):
//   the drill: Goldport's parade square (episode 2's sets.js, the square clip 26 musters on), four drums of the drumming test's corps (drummingMoves.js:26-27, makeDrum radius .5) in a row facing the sun;
//   Luvale (episode 2's buildLuvale, as clip 11 builds it): its east gate (the envoy), its highway (the relief column), the gate's top between the towers (the wall that cheers);
//   East-Hollow (episode 1's eastPalace, as clip 1 builds it): Emperor Ilian's small wooden hall, the door made 5 m wide and the two torches at the dais's ends (clip01/sets.js:17-21).
export { TABLE, F, TOP, HUDDLE };
export const SPOT = [[-1.5, 10.3], [-2.05, 10.5], [-2.6, 10.3]], MYAW = [.3, -.2, .5];     // where clip 21 left the markers (hall x, z) and their yaws
export const STD = [-1.5, 10.68], EM = [[-1.35, 9.98], [-2.0, 9.98], [-2.65, 9.98]], EYAW = [.5, -.3, .2];
// ---- the cutaways' marks (B-28)
export const SQ = 4;                                       // the parade square: a figure stands at y 4 (clip26/sets.js FP)
export const DRILL = [-125, 80];                           // the drill's row middle on the square (Goldport x, z); the row runs along x, the drummers face +z (the sun's side)
export const ROW = [4.2, 2.4, -2.4, -4.2];                 // drummingMoves.js:23: the corps' drums along the row (row-local x)
export const LU = 4;                                       // Luvale: a figure stands at y 4 (clip11/sets.js F); the gate's top at 13
export const HALL = { floor: 4, x: [65, 71], z: [-38, -35] };   // East-Hollow's hall (clip01/sets.js HALL)
const LANTERNS = [[70.5, 5, -37.5], [65.5, 5, -37.5]];
K.SCENE_LIGHT.e2Drill22 = { focus: K.placeAt('qi', [DRILL[0], SQ, DRILL[1] - 6]), fogNear: 140, fogFar: 560, horizon: 0xd8ecf8, shadow: 34 };   // (in this page's memory only)
K.SCENE_LIGHT.e2Gate22 = { focus: placeAt2('luvale', [-12, 4, 0]), fogNear: 140, fogFar: 560, horizon: 0xd8ecf8, shadow: 26 };
K.SCENE_LIGHT.e2March22 = { focus: placeAt2('luvale', [60, 4, 0]), fogNear: 160, fogFar: 600, horizon: 0xd8ecf8, shadow: 55 };
K.SCENE_LIGHT.e2Wall22 = { focus: placeAt2('luvale', [-16, 13, 2.5]), fogNear: 160, fogFar: 600, horizon: 0xd8ecf8, shadow: 22 };
K.SCENE_LIGHT.e2Hall22 = { place: 'eastPalace', focus: [68, 4, -36], fogNear: 90, fogFar: 420, horizon: 0xd6e2ea, shadow: 18 };
// (B-33: the raid flash lit as clip 1 lights it: East-Hollow's grey dawn, clip01/sets.js:43-45)
K.SCENE_LIGHT.e2Raid = { place: 'eastPalace', focus: [44, 4, -60], fogNear: 90, fogFar: 420, horizon: 0xd6e2ea, shadow: 26 };
// (B-34 follow-up, 2026-12-15: the place flashes' keys, clip02/sets.js's quay and clip 18's treasury, by day: in this page's memory only)
K.SCENE_LIGHT.e2Quay22 = { place: 'qi', focus: [104, 4, 48], fogNear: 140, fogFar: 560, horizon: 0xd8ecf8, shadow: 26 };
K.SCENE_LIGHT.e2Tre22 = { place: 'qi', focus: [-2, 6, 53], fogNear: 140, fogFar: 560, horizon: 0xd8ecf8, shadow: 18 };
const F_QUAY = 4;   // (the quay's and the pier's surface: clip02/sets.js F)
const LIGHT_KEY = { quay: 'e2Quay22', treasury: 'e2Tre22', drill: 'e2Drill22', gate: 'e2Gate22', march: 'e2March22', wall: 'e2Wall22', hall: 'e2Hall22', raid: 'e2Raid' };

// (B-28 fix, the lead 2026-12-14; the user on clip 11: "Why do we need the crops at all? ... maybe some crops on the side"): the wheat fields along Luvale's highway are grass in this world (the relief column's,
// clips 22 and 23), but for clip 11's strip by the road (clip11/sets.js:29-32, copied). Clips 10 and 21 do not build Luvale: their worlds are as they were.
const ROADSIDE = (x, z) => x >= 106 && x <= 132 && z >= -9 && z <= -7;
function fieldsToGrass(st) {
  const [LX, LZ] = PLACES2.luvale.offset, p = (x, y, z, id) => st.put(x + LX, y, z + LZ, id);
  for (const [x0, x1] of [[4, 62], [72, 134], [146, 180]]) for (const [z0, z1] of [[7, 30], [-30, -7]]) for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
    if (ROADSIDE(x, z)) continue; p(x, 4, z, BLOCKS.AIR); p(x, 3, z, BLOCKS.GRASS);
  }
}
// B-34 follow-up (2026-12-15, the lead: the flash under "salt" must show salt, not an empty pier): Qi's salt works on the quay's pier (INVENTIONS I22-12), in the game's own blocks: a row of
// brine pans (the game's water cauldron) along the pier and white heaps of salt (the game's calcite) beside them, two blocks high on one side, one on the other; each on a cell of the pier's
// own surface found from the blocks (solid at y 3, open at y 4 and 5), not assumed. Their steam is clip 9's brine steam (INVENTIONS I9-1), rising squares over each pan (makeSets: saltUpdate)
export const SALT = { pans: [], heaps: [] };
function saltWorks(st) {
  const ch = (x, z) => st.world.getChunk(Math.floor(x / 16), Math.floor(z / 16)), vox = (x, y, z) => st.world.getVoxel(x, y, z);
  const put = (x, y, z, id) => ch(x, z)?.setVoxel((x % 16 + 16) % 16, y, (z % 16 + 16) % 16, id);
  const W = (x, z) => K.placeAt('qi', [x + .5, 0, z + .5]).map(Math.floor);
  const surf = (x, z) => { const [wx, , wz] = W(x, z), g = vox(wx, 3, wz); return !!g && g !== BLOCKS.WATER && !vox(wx, 4, wz) && !vox(wx, 5, wz); };
  for (const x of [103, 105, 107, 109, 111]) {
    const zs = []; for (let z = 42; z <= 52; z++) if (surf(x, z)) zs.push(z);
    if (zs.length < 2) continue;
    const zp = zs[Math.floor((zs.length - 1) / 2)], hs = [zs.find(z => z === zp - 1), zs.find(z => z === zp + 1)];
    const [px, , pz] = W(x, zp); put(px, 4, pz, BLOCKS.WATER_CAULDRON); SALT.pans.push([x + .5, zp + .5]);
    hs.forEach((z, k) => { if (z === undefined) return; const [hx, , hz] = W(x, z); put(hx, 4, hz, BLOCKS.CALCITE); if (k === 0) put(hx, 5, hz, BLOCKS.CALCITE); SALT.heaps.push([x + .5, z + .5, k === 0 ? 2 : 1]); });
  }
}
const seenWorld = ({ east = true, luvale = true, salt = false } = {}) => st => {
  if (salt) saltWorks(st);
  if (luvale) { buildLuvale(st); fieldsToGrass(st); }
  if (!east) { st.world.light?.relightAll?.(); return; }
  // East-Hollow's hall as clip 1 leaves it (clip01/sets.js:18-20): the door 5 m wide and 4 m high, the game's torch at each end of the dais
  const set = (x, y, z, id) => { const [wx, , wz] = K.placeAt('eastPalace', [x + .5, y + .5, z + .5]); st.world.getChunk(Math.floor(Math.floor(wx) / 16), Math.floor(Math.floor(wz) / 16))?.setVoxel((Math.floor(wx) % 16 + 16) % 16, y, (Math.floor(wz) % 16 + 16) % 16, id); };
  for (let x = 66; x <= 70; x++) for (let y = 4; y <= 7; y++) set(x, y, -34, 0);
  for (const [x, y, z] of LANTERNS) set(Math.floor(x), y, Math.floor(z), BLOCKS.TORCH);
  // B-33 (2026-12-15): the raid flash under Haldor's "rescuing neighbors from raiders" is clip 1's, on its own ground (clip01/sets.js:22-33, copied): the border hamlet (own x 32..57, z -80..-30),
  // cleared and grassed at y 4, its four huts (oak-plank walls on a cobblestone course, a spruce-plank roof in two steps, a door's gap)
  for (let x = 32; x <= 57; x++) for (let z = -80; z <= -30; z++) { set(x, 2, z, BLOCKS.DIRT); set(x, 3, z, BLOCKS.GRASS); for (let y = 4; y <= 16; y++) set(x, y, z, 0); }
  const hut = (x0, z0, x1, z1, door) => {
    for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) { if (x === x0 || x === x1 || z === z0 || z === z1) { set(x, 4, z, BLOCKS.COBBLESTONE); set(x, 5, z, BLOCKS.OAK_PLANKS); set(x, 6, z, BLOCKS.OAK_PLANKS); } set(x, 7, z, BLOCKS.SPRUCE_PLANKS); }
    for (let x = x0 + 1; x < x1; x++) for (let z = z0 + 1; z < z1; z++) set(x, 8, z, BLOCKS.SPRUCE_PLANKS);
    for (const [x, z] of door) { set(x, 4, z, 0); set(x, 5, z, 0); }
  };
  hut(32, -78, 35, -73, [[35, -75]]); hut(49, -77, 53, -72, [[49, -74]]); hut(32, -70, 35, -66, [[35, -68]]); hut(50, -69, 54, -65, [[50, -67]]);
  st.world.light?.relightAll?.();
};

// seen: true (clip 22: every place), or { east, luvale } (clip 23 shares the drill and the column: no East-Hollow)
export async function makeSets({ seen = false, more = [], edits = [] } = {}) {   // (edits: more world edits after the cutaways', B-34 follow-up: clip 25's snowField, clip24/sets.js, places.js yanSnow)   // (more: other places raised with the cutaways', B-34: clip 25's ['yan'] for its pocket flash)
  const want = seen === true ? {} : seen || {}, east = want.east !== false, lu = want.luvale !== false;
  const sets = await makeRoom(seen ? { places: [...(east ? ['qi', 'eastPalace'] : ['qi']), ...more], edit: edits.length ? st => { seenWorld({ east, luvale: lu, salt: seen === true })(st); for (const e of edits) e(st); st.world.light?.relightAll?.(); } : seenWorld({ east, luvale: lu, salt: seen === true }), land: lu ? ['luvale'] : [] } : undefined), { scene, at, stage } = sets;
  sets.markers.forEach((m, i) => { m.visible = true; m.rotation.y = MYAW[i]; m.position.set(...at(SPOT[i][0], TOP + .06, SPOT[i][1])); });      // landed, as at clip 21's end
  const part = (g, sz, p, c, s = 1) => { const m = new T.Mesh(new T.BoxGeometry(...sz), new T.MeshLambertMaterial({ color: c, side: T.DoubleSide })); m.position.set(...p); m.castShadow = true; g.add(m); return m; };
  // ---- Emperor Ilian's crimson standard (I22-1): 0.8 m, its origin at the foot; a brass foot, the oak pole, a cross-bar, a crimson cloth with a gold band and a brass cap
  const standard = new T.Group(); standard.name = 'standard'; scene.add(standard);
  part(standard, [.1, .03, .1], [0, .015, 0], 0xb8902c); part(standard, [.022, .8, .022], [0, .4, 0], 0x6b4a2a); part(standard, [.04, .05, .04], [0, .82, 0], 0xb8902c);
  part(standard, [.02, .03, .34], [0, .74, 0], 0x6b4a2a); part(standard, [.012, .3, .28], [0, .57, 0], 0xa8182c); part(standard, [.024, .06, .32], [0, .66, 0], 0xe0b838); part(standard, [.024, .04, .32], [0, .45, 0], 0xe0b838);
  // ---- the three emeralds (I22-2): the game's emerald, 0.5 m, lying flat, as clip 21's markers
  const emeralds = [];
  for (let i = 0; i < 3; i++) { const it = await createMinecraftSword(null, 'emerald', { length: .5, depth: .09, metalness: .3, roughness: .5 }), g = new T.Group(); it.rotation.x = -Math.PI / 2; g.add(it); g.name = 'emerald' + i; scene.add(g); emeralds.push(g); }
  const out = { ...sets, standard, emeralds, STDP: at(STD[0], TOP, STD[1]) };
  if (!seen) return out;
  // ================================================================== B-28: the cutaways' things
  // ---- the drill's corps: four drums as the drumming test's (drummingMoves.js:26: radius .5, the skin at the drummer's hips, four shells), turned so the drummers stand on their -z side facing +z
  const dW = (lx, lz) => at(DRILL[0] - lx, SQ, DRILL[1] - lz);       // row-local (the test's: the row on z 0, the drummers facing -z, the lens on -z) to the square (turned half round)
  const drums = ROW.map((x, i) => { const d = DR.makeDrum({ name: 'drill drum ' + (i + 1), radius: .5, head: .86, seed: 3 + i, shell: ['#8a2c20', '#7e2a24', '#8e3320', '#84281e'][i] }); d.position.set(...dW(x, 0)); d.rotation.y = Math.PI; scene.add(d); d.updateMatrixWorld(true); return d; });
  // ---- the envoy's gift (I22-7): the game's gold ingot, 0.3 m, as the arm-acting test's bread is a game item of that size (armActingMoves.js:69)
  const ingot = await createMinecraftSword(null, 'gold_ingot', { length: .36, depth: .06, metalness: .4, roughness: .45 }), gift = new T.Group(); gift.add(ingot); gift.name = 'gift'; scene.add(gift);
  // ---- the carried banner (clip 11's and clip 12's, INVENTIONS I12-1): Qi's anchor on azure as episode 1's flag() draws it, on a pole a man holds in his fist; head end up
  // (crimson: Emperor Ilian's standard, as clip 26's on the parade square (clip26/sets.js): crimson with two gold bands and a gold square, carried beside the azure in the relief column)
  const CRIMSON = g => { g.r(0, .14, 1, .1, '#e0b838'); g.r(0, .76, 1, .1, '#e0b838'); g.r(.4, .4, .2, .2, '#e0b838'); };
  const banner = (hand, { h = 3.5, w = 1.05, below = .3, crimson = false } = {}) => {
    const g = new T.Group(); g.name = 'banner'; g.userData.hold = 'upright'; hand.add(g);
    const fl = crimson ? flag(g, [0, -below, 0], '#a8182c', CRIMSON, h, { w }) : flag(g, [0, -below, 0], '#2a5ab0', EMBLEMS.anchor, h, { w }); fl.name = crimson ? 'crimson standard' : 'anchor banner';
    fl.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = false; } });
    g.userData.flag = fl; return g;
  };
  // ---- East-Hollow's hall: its door's grey light, a fill, a lamp's warmth at each torch (clip01/sets.js:28-30)
  const eastAt = (x, y, z) => K.placeAt('eastPalace', [x, y, z]), FH = HALL.floor, hallSources = [];
  const pl = (c, i, r, d, p, kind) => { const l = new T.PointLight(c, i, r, d); l.position.set(...p); scene.add(l); hallSources.push({ at: p, kind, color: '#' + new T.Color(c).getHexString(), intensity: i }); return l; };
  if (east) pl(0xcfd9e8, 10, 9, 1.5, eastAt(68.5, FH + 2.2, -33.4), 'window'), pl(0xdfe4ee, 5, 10, 1.4, eastAt(68.5, FH + 2.9, -35.6), 'lamp');
  if (east) for (const [x, y, z] of LANTERNS) pl(0xffb066, 5.5, 6.5, 1.6, eastAt(Math.floor(x) + .5, y + .6, Math.floor(z) + .5), 'torch');
  // ---- the light: the war room's, or each cutaway's own sun box and fog (clip 26's way: clip26/sets.js light)
  let key = null;
  const light = (site, t, kk = null, L = null) => { const k = kk ?? LIGHT_KEY[site] ?? 'e2War'; if (k !== key) { key = k; K.applyLight(stage, L ?? (k === 'e2Raid' ? DAWN : K.LIGHT_I), k); } };   // (kk, L: a pocket's own light, cinePocket's realmLight)
  // ---- the salt pans' steam (clip 9's brine steam, INVENTIONS I9-1: squares that rise and fade, each a function of the film's time), over each pan
  const puffGeo = new T.BoxGeometry(1, 1, 1), frac = u => u - Math.floor(u);
  const steam = SALT.pans.map(([x, z], j) => { const [wx, , wz] = K.placeAt('qi', [x, 0, z]), base = new T.Vector3(wx, F_QUAY + 1.0, wz);
    const ms = Array.from({ length: 9 }, () => { const q = new T.Mesh(puffGeo, new T.MeshBasicMaterial({ color: new T.Color(.88, .9, .93), transparent: true, depthWrite: false, opacity: 0 })); q.frustumCulled = false; q.userData.noFrame = true; scene.add(q); return q; });
    return { base, ms, j }; });
  const saltUpdate = t => steam.forEach(({ base, ms, j }) => ms.forEach((q, i) => { const u = frac(t * .45 + i / ms.length + j * .37), a = i * 2.399 + j; q.position.set(base.x + Math.cos(a) * .22 * u, base.y + 1.7 * u, base.z + Math.sin(a) * .22 * u); q.scale.setScalar(.3 * (.35 + u)); q.material.opacity = .5 * Math.sin(Math.PI * u); }));
  console.info('salt works', SALT.pans.length, 'pans', SALT.heaps.length, 'heaps', JSON.stringify(SALT.pans));
  return { ...out, light, drums, dW, gift, banner, hallSources, eastAt, luAt: (x, y, z) => placeAt2('luvale', [x, y, z]), saltUpdate, SALT };
}
