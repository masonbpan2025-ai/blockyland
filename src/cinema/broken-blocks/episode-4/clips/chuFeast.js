import * as T from 'three';
import { parseBlockState } from '../../../../worldgen/template.js';
import { gameBlockFromState } from '../../../../io/gameBlockStates.js';
import * as A from '../../../cineActing.js';
import * as C from '../../../brokenCastGemini4.js';
import { CUP_PARTS } from '../../../skillTests/armActingMoves.js';
import { staffClear } from '../../episode-3/clips/staffClear.js';
import { MOON, NIGHT } from '../../episode-3/clips/clip01/sets.js';
import { BLOCKS as B } from '../../../../blocks.js';
import { CAST, buildEntry } from '../castIndex.js';
import { buildPlaces, landPlan4, placeAt4 } from '../sets.js';
import * as K from './common.js';

// THE BANQUET ON CHU'S DECK, shared by clip 14 (II.3a: the cup, the question, the promise) and clip 15 (II.3b: Zoltan's "seize", Cyrus's laugh): the same set, cast, marks and lenses in both, so the two clips tile with no gap (clip 15 imports this file;
// nothing in it is clip 14's own). Built 2026-12-19 (clip 14). The deck is episode 1's `chu` place (its stilt fortress over the mangrove swamp: a deck of mangrove planks, x -93..-75, z 33..47, a figure on it stands at y 6, north is -z), as clip 3's opening
// shows it by day, here at night, torchlit. On its open east half: one long table (a thin board, as clip 10's: INVENTIONS I-10b) along z at x -80..-79, its top 0.88 m up, a bench of the game's spruce slabs each side (seats 0.5 m up, the sitters'
// hips at 0.62, so the table is at the sitting pose's height: B-69), the bench's one gap by Caspian's left where the servant stands; four torches (the game's torch on a fence post) at the table's corners, each a flickering warm point light declared to
// the look; the moon (episode 3's siege night) for the cool fill. At the table: Caspian (the exile's dress) on the west bench, King Cyrus across from him (Vira's staff upright in his left fist, its teal gem a soft light, B-05), Marshal Zoltan standing behind
// the king's north shoulder, four of Chu's court seated down the table (episode 1's bog boatmen, as clip 3's court, their swords and boards off), the servant (a fifth boatman) at Caspian's north side. Qi's road (episode 4's `qiGarden`) is built in the
// same world for clip 14's flash: Jin's host riding back by day.
export const DECK = 6, G0 = 4;
export const F = DECK, TY = F + .88, SEAT = F + .62, PI = Math.PI;
export const ST = (x, y, z) => placeAt4('chu', [x, y, z]);
export const W2 = (x, z) => placeAt4('chu', x, z);
export const QI = (x, y, z) => placeAt4('qiGarden', [x, y, z]);
export const QW = (x, z) => placeAt4('qiGarden', x, z);
const V = (x, y, z) => new T.Vector3(x, y, z);
/** The marks, in chu's own coordinates [x, z] (a seated figure's mark is where his hips are). */
export const MK = {
  table: [-79.5, 40.0, 9.0],                          // centre x, centre z, length along z (the board is 1 m wide)
  caspian: [-80.52, 39.2], cyrus: [-78.48, 39.2],      // across the table from each other: he faces east, the king west
  zoltan: [-77.7, 36.9],                               // standing behind the king, north-east of him (the cup side stays clear for Caspian's reverses; clip 15 has him step in to the king's ear)
  servant: [-80.4, 38.62],                             // in the bench's gap at Caspian's north side (his left), facing the table
  court: [[-80.52, 36.0], [-80.52, 42.8], [-78.48, 36.4], [-78.48, 42.3]],   // seated down the table, two each side
  torches: [[-82, 35], [-82, 44], [-77, 35], [-77, 44]],                      // the fence posts' cells
  gap: [-81, 38],                                      // the bench cell left empty
  // the cups: the fist point is where the right hand holds the cup (the origin of cineGesture's cup: its body is .195 to the figure's left of it)
  fistCaspian: [-79.8, 39.3], fistCyrus: [-79.2, 39.0],
};
export const YAW = { caspian: -PI / 2, cyrus: PI / 2, servant: -PI / 2, court: [-PI / 2, -PI / 2, PI / 2, PI / 2], zoltan: Math.atan2(2.82, -2.3) };
export const KIT_PROPS = ['sword', 'axe', 'trident', 'dagger', 'daggerL', 'daggerR', 'shield', 'bow', 'spear', 'potion'];
export const strip = (f, names) => { for (const k of names) { const p = f.props?.[k]; if (p) { p.parent?.remove(p); delete f.props[k]; } } return f; };
/** The faces exposed, not burned: a lower exposure and a cool night fill on the shadow side under the torches' warm key (clip 9's, the lead's look 2026-12-19). */
export const FACE_LOOK = { exposure: .78, ambient: { sky: '#5f7fd8', ground: '#34405e', intensity: 1.2 }, fill: { color: '#5f84e8', intensity: 2.6, az: 28, el: 12 } };
const DAY = { ...K.LIGHT_I, sun: (() => { const v = new T.Vector3(.5, .7, .4).normalize(); return [v.x, v.y, v.z]; })(), sunColor: 0xffe2b4, sunI: 2.3, hemiSky: 0xc4d8f0, hemiGround: 0xa8a070, hemiI: 1.0, top: 0x8cb4e8, glow: 0xe8dcb4, fog: 0xdfe0cc, exposure: 1.0 };

/** The world: chu's deck with the table, benches and torches, and Qi's road; the night's light (the flash's day is its own look). dayAt: [from, to] seconds of the film's clock the game's sky is day (the flash). */
export async function makeFeastWorld({ dayAt = [-1, -1] } = {}) {
  const W = await K.buildWorld({ gameLand: true, merge: true, places: [], edit: st => {
    buildPlaces(st, ['chu', 'qiGarden']);
    const state = (x, y, z, s) => { const b = parseBlockState(s), { id, orientation } = gameBlockFromState(b), [wx, , wz] = ST(x, y, z); st.put(wx, y, wz, id); if (orientation) st.world.applyStructureOrientation?.({ x: wx, y, z: wz, id, name: b.name, ...orientation }); };
    for (const x of [-81, -79]) for (let z = 35; z <= 44; z++) if (!(x === MK.gap[0] && z === MK.gap[1])) state(x, DECK, z, 'minecraft:spruce_slab[type=bottom]');
    for (const [x, z] of MK.torches) { state(x, DECK, z, 'minecraft:spruce_fence'); state(x, DECK + 1, z, 'minecraft:spruce_fence'); state(x, DECK + 2, z, 'minecraft:torch'); }
    // no glass on the hall (it drew as white wire cubes in the wide): every glass block of the deck's region is taken out
    const glass = new Set(Object.entries(B).filter(([n]) => /GLASS/.test(n)).map(([, id]) => id));
    for (let x = -96; x <= -72; x++) for (let z = 30; z <= 50; z++) for (let y = DECK - 1; y <= DECK + 12; y++) { const [wx, , wz] = ST(x, y, z); if (glass.has(st.world.getVoxel(wx, y, wz))) st.put(wx, y, wz, B.AIR); }
    st.world.light?.relightAll?.();
  } });
  const { stage } = W, { scene } = stage;
  if (stage.landPlan) stage.landPlan.places.push(...landPlan4(['chu', 'qiGarden']).places);
  stage.camera.far = 400; stage.camera.updateProjectionMatrix();
  K.SCENE_LIGHT.e4Feast = { focus: ST(-79.5, 7, 40), fogNear: 30, fogFar: 150, horizon: 0x0e1a2a, shadow: 18 };
  K.SCENE_LIGHT.e4Road = { focus: QI(8, 6, 26), fogNear: 90, fogFar: 320, horizon: 0xe4dcb8, shadow: 24 };
  const dayDir = new T.Vector3(...DAY.sun), nightDir = new T.Vector3(-MOON[0], -Math.abs(MOON[1]) - .1, -MOON[2]);
  K.gameLook(stage, { sunDirection: t => (t >= dayAt[0] && t < dayAt[1] ? dayDir : nightDir) });
  // ---- the table: a thin board on four low legs
  const wood = new T.MeshStandardMaterial({ color: 0x5e4126, roughness: .85 }), dark = new T.MeshStandardMaterial({ color: 0x4a3420, roughness: .9 });
  const [tx, tz, tl] = MK.table, [px, , pz] = ST(tx, 0, tz);
  const board = new T.Mesh(new T.BoxGeometry(1, .04, tl), wood); board.position.set(px, TY - .02, pz); board.receiveShadow = board.castShadow = true; scene.add(board);
  for (const dz of [-tl / 2 + .3, tl / 2 - .3]) for (const dx of [-.4, .4]) { const leg = new T.Mesh(new T.BoxGeometry(.08, TY - F - .04, .08), dark); leg.position.set(px + dx, F + (TY - F - .04) / 2, pz + dz); scene.add(leg); }
  // ---- the torches: a warm flickering point light at each flame, declared to the look as a source
  const lamps = MK.torches.map(([x, z]) => { const p = ST(x + .5, DECK + 2.7, z + .5), l = new T.PointLight(0xff9a48, 0, 16, 1.3); l.position.set(...p); scene.add(l); return { l, p }; });
  const SRC = { feast: lamps.map(({ p }) => ({ at: p, kind: 'fire', color: '#ff9a48', intensity: 5 })) };
  let site = null;
  const flicker = t => lamps.forEach(({ l }, i) => { l.intensity = site === 'flash' || (t >= dayAt[0] && t < dayAt[1]) ? 0 : 9 * (1 + .1 * Math.sin(t * 9.1 + i * 1.7) * Math.sin(t * 5.3 + i) + .05 * Math.sin(t * 23 + i * 3)); });
  const night = K.siegeNight(stage, { key: 'e4Feast', moon: MOON, light: NIGHT, sources: [] });
  const light = s => { const want = s === 'flash' ? 'flash' : 'feast'; if (want === site) return; site = want; if (want === 'flash') K.applyLight(stage, DAY, 'e4Road'); else night.apply(NIGHT, 'e4Feast'); };
  /** the night look of a deck shot: subject (the figures it is about), close (a close shot) */
  const lookOf = ({ subject, close }) => ({ ...night.look({ subject, close, sources: SRC.feast }), ...FACE_LOOK });
  return { stage, scene, at: ST, W2, F, W, light, night, SRC, flicker, lamps, board, lookOf, lightSources: [{ kind: 'moon', dir: MOON }] };
}

/** The cast: Caspian, Cyrus (the staff in his left fist), Zoltan, the servant and four of the court. */
export async function makeFeastCast() {
  const bog = async (name, k) => { const entry = CAST.find(e => e.id === 'chuSwordsman0'); const { figure } = await buildEntry({ ...entry, make: () => strip(C.bogBoatman(k), KIT_PROPS) }); figure.name = name; return figure; };
  const [caspian, cyrus, zoltan] = await Promise.all([['caspianExile', 'caspian'], ['cyrus', 'cyrus'], ['zoltan', 'zoltan']].map(([id, name]) => K.makeFigure(id, { name })));
  const court = await Promise.all([1, 2, 3, 4].map((k, i) => bog('court' + i, k)));
  const servant = await bog('servant', 7);
  for (const f of [caspian, cyrus, zoltan]) K.robeWalking(f);
  cyrus.props.staff?.traverse(o => { for (const m of [].concat(o.material ?? [])) if (m?.emissive && m.emissiveIntensity > 0) { m.emissiveIntensity *= .3; } });   // (the gem a soft teal, not a white glow)
  return { caspian, cyrus, zoltan, servant, court, all: [caspian, cyrus, zoltan, servant, ...court] };
}

/** The two cups (the test's cup): the story's own prop. cups.caspian, cups.cyrus: groups added to the scene. */
export function makeCups(stage, { clay: clayColor = 0x9c6a4a, rough = .8 } = {}) {   // (clip 15, the lead 2026-12-20: a darker clay, fully matt, so the toast's cup reads as a cup and does not glow)
  const clay = new T.MeshStandardMaterial({ color: clayColor, roughness: rough, metalness: 0 }), drink = new T.MeshStandardMaterial({ color: 0x5a1c24, roughness: rough < 1 ? .3 : 1 });
  const mk = () => { const g = new T.Group(); for (const [size, pos, m] of CUP_PARTS) { const b = new T.Mesh(new T.BoxGeometry(...size), m === 'drink' ? drink : clay); b.position.set(...pos); b.castShadow = true; g.add(b); } stage.scene.add(g); return g; };
  return { caspian: mk(), cyrus: mk() };
}
/** Where a cup stands on the table (the fist point, world) and its frame (the yaw of the one who holds it). */
export const fist = who => { const [x, z] = MK[who === 'cyrus' ? 'fistCyrus' : 'fistCaspian']; return V(...ST(x, TY + .12, z)); };
export const yawQuat = yaw => new T.Quaternion().setFromAxisAngle(V(0, 1, 0), yaw);

/** The bodies at the table: idles, seat(), stand(), the court's own, the staff kept off the king's forearm. */
export function feastBodies({ act, cast }) {
  const upper = p => { const { footL, footR, hips, x, z, yaw, phase, stride, ...rest } = p; return rest; };
  const REST = A.addPose(A.POSES.restStand, { lean: .02, spine: .02, headPitch: .02 });
  const live = (seed, base = REST, energy = .04, kinds = ['glance']) => { const i = A.idle(seed, { base, energy, kinds }); return t => upper(i(t)); };
  const ARMS = { armR: [.04, .08], elbowR: .25, armL: [.04, -.08], elbowL: .25 };
  const idle = { caspian: live(101, A.addPose(REST, { lean: .03, headPitch: .03 }), .035), cyrus: live(102, A.addPose(REST, { lean: -.02, headPitch: -.01 }), .03), zoltan: live(103, A.addPose(REST, { lean: .03 }), .025),
    servant: live(104, REST, .03), court: [0, 1, 2, 3].map(i => live(110 + i, A.addPose(REST, { lean: .02 * (i % 2 ? 1 : -1) }), .045, ['glance', 'adjust'])) };
  const m = (x, z, yaw, y = F) => { const [wx, wz] = W2(x, z); return { x: wx, z: wz, yaw, y }; };
  const seat = (fig, [x, z], yaw, t, pose) => { const w = m(x, z, yaw); act(fig, w, t, { ...pose, sit: true, seat: SEAT, y: F }); fig.updateMatrixWorld(true); return w; };
  const stand = (fig, [x, z], yaw, t, pose) => { const w = m(x, z, yaw); act(fig, w, t, { ...pose, y: F }); fig.updateMatrixWorld(true); return w; };
  const court = t => cast.court.forEach((f, i) => seat(f, MK.court[i], YAW.court[i], t, { ...idle.court[i](t), ...ARMS }));
  const _q = new T.Quaternion();
  const staff = () => { const st = cast.cyrus.props.staff; if (!st) return 0; cast.cyrus.updateMatrixWorld(true); const qf = cast.cyrus.getWorldQuaternion(_q), out = V(-.55, 0, -.75).applyQuaternion(qf); return staffClear(cast.cyrus, { side: 'L', lean: out.toArray() }); };
  return { upper, REST, live, ARMS, idle, m, seat, stand, court, staff };
}
/** Chu's riches on the board (clip 14's cutaway under "all the gold, jade and ivory under heaven"): gold goblets in two rows, two gold dishes with ingots, a jade disc and an ivory tusk. Small boxes in the game's blocky way. */
export function makeRiches(scene) {
  const gold = new T.MeshStandardMaterial({ color: 0xe0ac28, metalness: .7, roughness: .3, emissive: 0x4a3004, emissiveIntensity: .9 }),
    jade = new T.MeshStandardMaterial({ color: 0x3fae7a, roughness: .35, emissive: 0x0f4a2c, emissiveIntensity: .8 }), ivory = new T.MeshStandardMaterial({ color: 0xefe4c6, roughness: .5, emissive: 0x2a2418, emissiveIntensity: .6 });
  const box = (g, m, [w, h, d], [x, y, z]) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = true; g.add(b); return b; };
  const put = (g, x, z) => { g.position.set(...ST(x, TY, z)); scene.add(g); return g; };
  const goblet = (x, z) => { const g = new T.Group(); box(g, gold, [.1, .018, .1], [0, .009, 0]); box(g, gold, [.032, .09, .032], [0, .06, 0]); box(g, gold, [.14, .1, .14], [0, .16, 0]); box(g, gold, [.15, .02, .15], [0, .22, 0]); return put(g, x, z); };
  const dish = (x, z, ingots) => { const g = new T.Group(); box(g, gold, [.46, .03, .46], [0, .015, 0]); for (let i = 0; i < ingots; i++) box(g, gold, [.16, .06, .09], [-.1 + (i % 3) * .1, .06 + Math.floor(i / 3) * .06, (i % 2 ? .06 : -.06)]); return put(g, x, z); };
  const out = [[-79.72, 36.6], [-79.28, 37.1], [-79.72, 37.6], [-79.28, 41.0], [-79.72, 41.5], [-79.28, 42.0], [-79.72, 42.5]].map(([x, z]) => goblet(x, z));
  out.push(dish(-79.5, 38.0, 6), dish(-79.5, 40.4, 5));
  { const g = new T.Group(); box(g, jade, [.22, .03, .22], [0, .015, 0]); box(g, jade, [.1, .1, .03], [0, .08, 0]); out.push(put(g, -79.5, 36.0 + .0)); }
  { const g = new T.Group(); box(g, ivory, [.07, .07, .5], [0, .05, 0]); box(g, ivory, [.05, .05, .3], [0, .08, -.34]); g.rotation.y = .5; out.push(put(g, -79.5, 43.2)); }
  return out;
}
/** The teal gem's soft light, riding the staff. */
export function makeGem(scene, cyrus) {
  const GEM = new T.PointLight(0x40e8d8, 0, 3.2, 1.6); GEM.name = 'staff gem glow'; scene.add(GEM);
  const at = () => { const st = cyrus.props.staff; st.updateMatrixWorld(true); return st.localToWorld(V(0, 1.7, 0)); };
  return { GEM, at, update: on => { GEM.intensity = on ? 1.3 : 0; GEM.position.copy(at()); } };
}

/** The lenses both clips share (chu's coordinates, y above the deck): name -> { pos, look, fov }. */
export const LENS = {
  wide: { pos: [-72.2, 3.8, 46.0], look: [-79.4, 1.1, 39.6], fov: 34 },              // the feast from the south-east, high
  cup: { pos: [-80.0, 2.6, 43.6], look: [-79.9, 1.05, 38.9], fov: 26 },            // the servant's hand, the cup, Caspian's shoulders and the king across the table: high from the south-west
  cyrus: { pos: [-81.7, 1.65, 41.6], look: [-78.5, 1.6, 39.2], fov: 26 },           // the king (and Zoltan behind him), from Caspian's right front, away from the king's cup hand
  askA: { pos: [-82.2, 1.7, 40.6], look: [-78.3, 1.6, 38.9], fov: 22 },             // over Caspian's shoulder: Cyrus, Zoltan behind
  caspianOts: { pos: [-76.8, 1.7, 40.3], look: [-80.5, 1.6, 39.2], fov: 22 },       // over Cyrus's shoulder: Caspian
  caspian: { pos: [-77.0, 1.65, 37.9], look: [-80.5, 1.62, 39.1], fov: 20 },        // Caspian from the king's side, nearer
  caspianSide: { pos: [-79.4, 1.75, 35.2], look: [-80.2, 1.35, 39.1], fov: 22 },      // Caspian and his cup from the north end of the table once the servant has gone
  zoltan: { pos: [-81.8, 2.4, 40.2], look: [-77.7, 1.8, 36.9], fov: 18 },          // Zoltan's face behind the king
  caspianR: { pos: [-76.8, 1.7, 37.7], look: [-80.5, 1.6, 39.2], fov: 18 },         // Caspian over Cyrus's RIGHT (cup) side, north of the king: the sceptre (his left) never enters the frame
  cupIns: { pos: [-77.0, 1.9, 37.6], look: [-80.1, 1.1, 39.0], fov: 30 },           // the insert: the servant's hand setting the cup on the table, across the table from the north-east
  downIns: { pos: [-79.2, 1.75, 36.4], look: [-80.0, 1.15, 39.4], fov: 20 },        // the insert: Caspian's hand setting his cup down, from the north (away from his cup hand)
  riches: { pos: [-79.9, 3.9, 36.4], look: [-79.5, .95, 39.7], fov: 38 },          // the table's gold, from its north-west end, low along the board: goblets and dishes sharp, Cyrus's gem beyond
  outside: { pos: [-66.0, -1.4, 53.0], look: [-80.5, 1.2, 40.5], fov: 40 },         // the stilts over the swamp, the torchlit deck above the black water
};
