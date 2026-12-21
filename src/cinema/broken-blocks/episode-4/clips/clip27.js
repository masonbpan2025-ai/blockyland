import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import * as Camera from '../../../cineCrowdShots.js';
import * as DR from '../../../cineDrum.js';
import { pushIn } from '../../../cineShots.js';
import { faceScript } from '../../../cineFaceAct.js';
import { createLookRig } from '../../../cineLook.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import * as R from '../../../cineRide.js';
import * as AR from '../../../cineArchery.js';
import * as C from '../../../brokenCastGemini4.js';
import { wristFists } from '../../../ironFigure.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import * as CAST from '../cast.js';
import { CAST as CASTX, buildEntry } from '../castIndex.js';
import { tuskerAxeArm } from '../../episode-1/brokenDressGemini4.js';
import { seatSize, dayHorse, fidgetOf } from './qinHost.js';
import * as WD from './redwater/waders.js';
import { makeField, MARKS, at, OX, OZ, G0, standY, SUN } from './wallsford/field.js';
import { buildTemplates, createHosts } from './wallsford/hosts.js';
import { battle, lists, volley, HOGS } from './wallsford/battle.js';
import { createPlan, topLens } from './wallsford/plan.js';
import { chuBanner, chuDrums, createArrows, stickArrow } from './wallsford/props.js';
import { E, END, FPS, FRAMES, LINES, S, SHOTS, DRUMS, W0, wOf } from './clip27/timeline.js';
import { MIX, makeSound } from './clip27/sound.js';
export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX };

// Clip 27 (IV.2a, Wallsford at dawn, 632 BC), the full order, round 01, 2026-12-20: the first clip of the Battle of Wallsford, on the shared module
// (clips/wallsford/: the field, the hosts' copies, one battle clock and one engine run; PLAN.md). Every moment is its test's: the plan from above with the
// lines of what is to come is the hammer-and-anvil test's S01 (the lines as ribbons on the land, I-71); Chu's host coming on and halting is the alliance-rush
// test's chuHost (the engine's copies) and its staff (the banner's butt); Zoltan's sword up in 3 frames and held is ARMY S2's chief; Hugh's point is ARM G3;
// Caspian's face and sword are the test's haldorFace and order; George's straight arm and the archers' draws and releases are T S06-S07 and ARCH S3
// (cineArchery's rankOrder: each at his own moment); the volley over, down on the boards and the peek are T S09-S11 (waders.js's board and peek).
// Arms at rest unless the story names the move (the five above and the boards). Nobody moves over the ground but the engine's copies (their steps are the
// engine's: no foot slides). Every head is levelled by holdHead. The low dawn sun is cheated per shot onto the faces (SUN_OF).
const F = await makeField();
const { stage, scene } = F;
const { PI } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = (x, y, z) => V(...at(x, y, z));                              // a point of the place, its y absolute
const PG = (x, h, z) => V(...at(x, standY(x, z) + h, z));              // a point h over the ground
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const smooth = (a, b, x) => T.MathUtils.smoothstep(x, a, b);
const EAST = -PI / 2, WEST = PI / 2;
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };
const own = v => [v.x - OX, v.z - OZ];
const TY = MARKS.terraceY, RY = MARKS.ridgeY;

// ================================================================== the battle (the engine, played once to the clip's end) and its copies
const B = battle({ to: wOf(END) + 1 });
const TPL = await buildTemplates();
const hosts = createHosts(scene, TPL);
const ARROWS = createArrows(scene);
const PLAN = createPlan(scene);
const FAR_GROUND = new T.Mesh(new T.PlaneGeometry(2400, 2400), new T.MeshLambertMaterial({ color: 0x5d6b39 })); FAR_GROUND.rotation.x = -Math.PI / 2; FAR_GROUND.position.set(OX, G0 - 1.6, OZ); FAR_GROUND.visible = false; scene.add(FAR_GROUND);

// ================================================================== the cast
const KIT_PROPS = ['sword', 'axe', 'trident', 'dagger', 'daggerL', 'daggerR', 'shield', 'bow', 'spear', 'potion'];
const strip = (f, names) => { for (const k of names) { const p = f.props?.[k]; if (p) { p.parent?.remove(p); delete f.props[k]; } } return f; };
const mk = (id, name) => K.makeFigure(id, { name });
const [caspian, hugh, xavier, george, zoltan, tusker, guard0, guard1] = await Promise.all([mk('caspian', 'caspian'), mk('hugh', 'hugh'), mk('xavier', 'xavier'), mk('george', 'george'), mk('zoltan', 'zoltan'), mk('tusker', 'tusker'), mk('jinAxeman0', 'guard0'), mk('jinAxeman0', 'guard1')]);
const ARCH = await Promise.all([0, 1, 2, 3].map(i => mk('jinArcher0', 'archer' + i)));
const chuMan = async (k, name) => { const { figure } = await buildEntry({ ...CASTX.find(e => e.id === 'chuSwordsman0'), make: () => strip(C.bogBoatman(k), KIT_PROPS) }); figure.name = name; return figure; };
const [bearer, drum0, drum1, peeker] = await Promise.all([chuMan(5, 'bearer'), chuMan(8, 'drum0'), chuMan(12, 'drum1'), chuMan(10, 'peeker')]);
strip(bearer, ['sword']); for (const f of [drum0, drum1]) strip(f, ['sword', 'shield', 'board']);
for (const f of [caspian, george]) wristFists(f);
const SIZE = seatSize(zoltan);
const zHorse = CAST.jinWarhorse({ name: 'zoltanHorse', size: SIZE }); dayHorse(zHorse); scene.add(zHorse);   // (the episode keeps no black horses: a dark bay, brown in this light)
const HOG_SIZE = 1.25;
const HOGF = HOGS.map(([id], k) => { const g = R.createRideBeast({ kind: 'hoglin', name: 'hog' + k, size: HOG_SIZE }); scene.add(g); return g; });
await R.beastsReady();
const DRUMMER = [drum0, drum1];
const cast = [caspian, hugh, xavier, george, zoltan, tusker, guard0, guard1, ...ARCH, bearer, ...DRUMMER, peeker];
const story = { id: 'broken-blocks-4-clip27', subsEndAtCut: true, title: '破碎方块纪元', englishTitle: 'The Exiled Hegemon \u00b7 Today, Jin Ends', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: S.zoltan + 1.0, duration: END, fps: FPS, lines: LINES, labels: [] };
const director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
let NOW = 0;
const upper = p => { const { footL, footR, hips, x, z, yaw, phase, stride, ...rest } = p; return rest; };
const REST = A.addPose(A.POSES.restStand, { lean: .02, spine: .02, headPitch: .02 });
const live = (seed, base = REST, energy = .05) => { const i = A.idle(seed, { base, energy, kinds: ['glance'] }); return t => upper(i(t)); };
const mark = ([x, z], yaw, y = standY(x, z)) => { const [wx, , wz] = at(x, 0, z); return { x: wx, z: wz, yaw, y }; };
/** a's pose keys moved toward b's by k (numbers and arrays of numbers; the rest b's past the half). */
const blend = (a, b, k) => { const o = { ...a }; for (const key in b) { const x = a[key], y = b[key]; o[key] = typeof y === 'number' && typeof (x ?? 0) === 'number' ? lerp(x ?? 0, y, k) : Array.isArray(y) && Array.isArray(x) ? y.map((v, i) => lerp(x[i] ?? 0, v, k)) : k < .5 && x !== undefined ? x : y; } return o; };
function turnBlade(fig, side, want, k) {   // (clip 5's: the blade turned onto the forearm's line, up)
  if (k <= 0) return; const w = fig.props?.weapon ?? fig.props?.sword, hand = fig['hand' + side]; if (!w || !hand) return;
  fig.updateMatrixWorld(true); let o = w; while (o && o !== hand) o = o.parent; if (!o) return;
  const have = V(0, 1, 0).applyQuaternion(w.getWorldQuaternion(new T.Quaternion())).normalize(), to = want().normalize();
  const hw = hand.getWorldQuaternion(new T.Quaternion()), target = new T.Quaternion().setFromUnitVectors(have, to).multiply(hw);
  hand.quaternion.copy(hand.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(hw.slerp(target, Math.min(1, k)))); hand.updateMatrixWorld(true);
}
/** a held prop's local +Y turned onto `dir` in the world (George's staff kept upright in his fist, head end up, as on cast.html) */
function propUp(fig, side, prop, dir = V(0, 1, 0)) {
  const hand = fig['hand' + side]; if (!prop || !hand) return; fig.updateMatrixWorld(true);
  const have = V(0, 1, 0).applyQuaternion(prop.getWorldQuaternion(new T.Quaternion())).normalize(), hw = hand.getWorldQuaternion(new T.Quaternion());
  const target = new T.Quaternion().setFromUnitVectors(have, dir.clone().normalize()).multiply(hw);
  hand.quaternion.copy(hand.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(target)); hand.updateMatrixWorld(true);
}
const bladeUp = (f, k) => turnBlade(f, 'R', () => f.handR.getWorldPosition(V()).sub(f.foreR.getWorldPosition(V())), k);
/** ARMY S2's sword up (clip 5's swordUp: the raised arm, the blade on the forearm's line): the right arm's keys, from the pose q, once per figure. */
const UPS = new Map();
const swordUp = (f, q) => { if (!UPS.has(f)) UPS.set(f, { ...A.reach(f, q, { side: 'R', toward: [.1, 1, .12], extend: .92, blade: null, via: 'side' }), liftR: .04 }); return UPS.get(f); };
const upK = (t, t0, t1 = 99, down = .6) => smooth(t0, t0 + 3 / FPS, t) * (1 - smooth(t1, t1 + down, t));   // (up in 3 frames, held, down over `down` s at t1)

// ================================================================== the ridge: Caspian between Hugh (north, his left) and Xavier (south), two guards behind
const idle = { caspian: live(271, REST, .035), hugh: live(272, REST, .04), xavier: live(273, REST, .035), guard0: live(274, REST, .04), guard1: live(275, REST, .04), george: live(276, REST, .035) };
const PH = G.perform(hugh);
const POINT_AT = PG(52, 2.0, -34);                                        // Chu's right wing (the allies' foot at the bank)
const holdFr = Math.round((S.tusker - E.POINT - .9) * FPS);
const mPoint = PH.add(E.POINT, G.point(hugh, { side: 'L', at: POINT_AT, hold: holdFr, turn: .35, lean: .03, tempo: 1 }));
const CAS_DOWN = S.volleySky + .1;                                         // (his sword comes down off screen, between the order and the end)
const NW_LOOK = PG(-92, 4.0, -84);
function ridgeAct(t) {
  for (const [f, m, yaw] of [[xavier, MARKS.xavier, EAST - .08], [guard0, MARKS.guards[0], EAST], [guard1, MARKS.guards[1], EAST]]) { const w = mark(m, yaw); act(f, w, t, { ...idle[f.name](t), y: w.y }); }
  const wh = mark(MARKS.hugh, EAST + .1); act(hugh, wh, t, PH.pose(t, wh, { ...idle.hugh(t), y: wh.y }));
  const wc = mark(MARKS.caspian, EAST), q = { ...idle.caspian(t), y: wc.y }, k = upK(t, E.CAS_UP, CAS_DOWN);
  act(caspian, wc, t, k > 0 ? blend(q, swordUp(caspian, q), k) : q); if (k > 0) bladeUp(caspian, k);
}

// ================================================================== George and the four archers nearest him (the archery kit; the rest are the engine's copies)
const V1 = volley(B, { order: wOf(E.GEO_DOWN) });
const ORDER_W = wOf(E.GEO_DOWN);
const archersNow = B.list('jinArch', ORDER_W).sort((a, b) => b.z - a.z);
const NEAR = archersNow.slice(0, 4).map(st => st.id);
const NEAR_SET = new Set(NEAR);
const ORD = AR.rankOrder(4, { order: E.GEO_DOWN, react: [.2, .5], seed: 5, since: S.archersReady });
for (const a of ARCH) { a.props.bow?.parent?.remove(a.props.bow); delete a.props.bow; }
const ARCHER = ARCH.map(fig => ({ fig, t: 0, archer: null }));
ARCHER.forEach(k => { k.archer = AR.createArcher(k.fig, { hand: 'L', root: scene, quiver: false, fists: false, cheek: k.fig.userData.cheek ?? .04, pose: q => { const { x, z, yaw, phase = 0, stride = 0, run, back, ...rest } = q; act(k.fig, { x, z, yaw, phase, stride, run, back }, k.t, rest); } }); });
const proxy = new T.Object3D(); proxy.position.set(...at(-10, G0 + 1, 0)); scene.add(proxy); proxy.updateMatrixWorld(true);
const PBOX = { min: [-10, -2, -26], max: [10, 3.5, 26] };
const ARCH_BODY = NEAR.map((id, i) => {
  const st = archersNow[i], kneel = B.byId(id).row === 0, [wx, , wz] = at(st.x, 0, st.z), y = standY(st.x, st.z);
  const KN = { footL: [-.19, .12, 0], footR: [.17, -.2, 0], hips: [0, -.03, .44] }, ST = { footL: [-.2, .03, 0], footR: [.2, -.03, 0], hips: [0, 0, .04] };
  const r = A.resolve(ARCH[i], { x: wx, z: wz, yaw: PI + .3, y }, kneel ? KN : ST);
  return s => ({ ...r.q, x: r.x, z: r.z, yaw: r.yaw, y, lean: (kneel ? .05 : 0) + .012 * Math.sin(s * 1.7 + i), tilt: .012 * Math.sin(s * 1.3 + i * 2.1), spine: -.012 * Math.sin(s * 2.3 + i * 3.3) });
});
const SEQ = ARCHER.map((k, i) => {
  // (the kit's release is his: the copies' arrow for him is flown again from the same place at the same moment, for the shots that do not show the band)
  const a = V1.arrows.find(x => x.by === NEAR[i]), dur = a.hit - a.release; a.release = ORD[i].release - W0; a.f = AR.flightArc({ from: a.f.from, to: a.f.to, release: a.release, time: dur }); a.hit = a.f.hit;
  return k.archer.shots([{ release: ORD[i].release, time: dur, beats: { ...ORD[i].beats }, bodyAt: ARCH_BODY[i], sink: .12, name: `volley1.${i}`, target: P(...a.tip), stick: { part: proxy, poseAt: () => {}, box: PBOX, sink: .1 } }]);
});
SEQ.forEach(q => q.solveAll());
const GEO_UP_AT = () => { const w = mark(MARKS.george, EAST); return V(w.x + .1, w.y + 2.3, w.z - .3); };
const GEO_DOWN_AT = () => { const w = mark(MARKS.george, EAST); return V(w.x + .74, w.y + 1.0, w.z - .3); };
const GUP = new Map();
const georgeArm = (q, which) => { if (!GUP.has(which)) GUP.set(which, A.reach(george, q, which === 'up' ? { side: 'L', toward: [-.1, 1, .1], extend: .97, blade: null, via: 'side' } : { side: 'L', toward: [-.12, -.12, 1], extend: .97, blade: null, via: 'front' })); return GUP.get(which); };
function archersAct(t) {
  const w = mark(MARKS.george, EAST), q = { ...idle.george(t), y: w.y };
  const ku = smooth(E.GEO_UP, E.GEO_UP + 6 / FPS, t), kd = smooth(E.GEO_DOWN, E.GEO_DOWN + 4 / FPS, t), kr = smooth(E.GEO_DOWN + 1.4, E.GEO_DOWN + 2.2, t);
  let p = q; if (ku > 0) p = blend(q, georgeArm(q, 'up'), ku); if (kd > 0) p = blend(p, georgeArm(q, 'down'), kd); if (kr > 0) p = blend(p, q, kr);
  act(george, w, t, p); propUp(george, 'R', george.props.staff, V(.06, 1, 0));
  ARCHER.forEach((k, i) => { k.t = t; SEQ[i].at(t, ARCH_BODY[i](t)); });
}

// ================================================================== Chu: Zoltan on his dark bay, the bearer and the banner, the two drummers, all at their posts in the centre's gap
const zMount = R.createMount(zHorse, zoltan, q => { const { x, z, yaw, ...rest } = q; act(zoltan, { x, z, yaw }, NOW, rest); });
const zw = mark(MARKS.zoltan, WEST, TY), zSt0 = R.standState(SIZE, { x: zw.x, z: zw.z, yaw: WEST, G: TY }), zFid = fidgetOf(277);
const ZO_DOWN = S.bank + 1.0;
const SEAT_ARM = { armR: [.45, .28], elbowR: 1.05 };
function zoltanAct(t) {
  const f = zFid(zSt0, t), q = zMount.keys(f.st, { hands: 'left', extra: { ...f.extra, ...SEAT_ARM } }), k = upK(t, E.ZO_UP, ZO_DOWN);
  zHorse.pose(f.st); zMount.put(k > 0 ? blend(q, swordUp(zoltan, q), k) : q); zoltan.updateMatrixWorld(true); if (k > 0) bladeUp(zoltan, k);
}
const BANNER = chuBanner(); scene.add(BANNER);
const PB = G.perform(bearer), bw = mark(MARKS.bearer, WEST, TY), BFW = V(-1, 0, 0), BRT = V(0, 0, -1);
const POLE = () => V(bw.x, TY + .98 + .22 * (1 - smooth(E.BUTT - 4 / FPS, E.BUTT, NOW)), bw.z).addScaledVector(BRT, .3).addScaledVector(BFW, .24);   // (carried a hand up, driven down at the halt)
G.hold(PB, 0, 'R', { world: POLE, elbow: 'down' });
const idleB = live(278, REST, .04);
const handOf = (f, s) => { f.updateMatrixWorld(true); return f['hand' + s].getWorldPosition(V()); };
function bearerAct(t) {
  act(bearer, bw, t, PB.pose(t, bw, { ...idleB(t), y: TY }));
  const p = handOf(bearer, 'R'); BANNER.position.set(p.x, p.y - .3, p.z); BANNER.rotation.set(0, WEST + .06 * Math.sin(t * .2), 0);
  const c = BANNER.userData.cloth; if (c) c.rotation.y = .12 * Math.sin(t * 1.3) + .05 * Math.sin(t * 2.9);
}
const DRUM = chuDrums(scene, MARKS.chuDrums, TY, PI / 2);
scene.updateMatrixWorld(true);
const PLAYERS = DRUMMER.map((f, i) => DR.drummer(f, { drum: DRUM[i], strikes: DRUMS[i].strikes, seed: 21 + 5 * i, lift: [1.06, .98][i], y: TY }));
function drumsAct(t) { DRUMMER.forEach((f, i) => { const { r, q } = PLAYERS[i].pose(t); act(f, { ...r, phase: 0, stride: 0, y: TY }, t, { ...q, y: TY }); DR.drumAnswer(DRUM[i], DRUMS[i].strikes, t); }); }

// ================================================================== Tusker-Khan on his great hoglin in the hollow behind the north-west hills, the four hoglins beside him
const groundW = (x, z) => standY(x - OX, z - OZ);
const HP = HOGS.map(([, x, z], k) => { const [wx, , wz] = at(x, 0, z); return R.ridePath([[0, wx, wz, { stop: true }], [END + 2, wx, wz, { stop: true }]], { horse: HOGF[k], groundAt: groundW, phase: .15 + .23 * k, yaw0: R.headingOf(1, .12 * (k - 2)) }); });
const TUSKER_RIDE = (raise = 0) => ({ hands: 'none', steady: .76, extra: { armL: [.36, -.27], elbowL: .73, ...tuskerAxeArm(raise) } });
const TM = R.createMount(HOGF[0], tusker, q => { const { x, z, yaw, ...rest } = q; act(tusker, { x, z, yaw }, NOW, { ...rest }); });
function hogsAct(t) { HOGF.forEach((g, k) => { const st = HP[k].at(Math.min(t, END + 1)); if (k === 0) TM.ride(st, { path: HP[0], ...TUSKER_RIDE(0) }); else g.pose(st); }); }

// ================================================================== the man under the board (T S11): the copy of the centre's south block's front rank nearest the gap, at its stand
const PEEK_ID = B.list('chuCenS', ORDER_W).filter(s => B.byId(s.id).row === 0).sort((a, b) => a.z - b.z)[1].id;
const peekSt = B.list('chuCenS', wOf(E.PEEK)).find(s => s.id === PEEK_ID);
const pw = mark([peekSt.x, peekSt.z], WEST + .12);
const PUP = WD.boardUp(peeker, 1), PBROW = WD.boardBrow(peeker);
const peekK = t => smooth(E.PEEK, E.PEEK + .5, t);
function peekerAct(t) {
  const up = V1.boardsOf(PEEK_ID, wOf(t)), k = peekK(t);
  let q = { ...REST, ...PUP }; if (up < 1) q = blend({ ...REST }, PUP, up);
  if (k > 0) q = A.addPose(q, { headPitch: .3 * k, lean: -.05 * k, spine: -.03 * k });
  act(peeker, pw, t, { ...q, y: pw.y });
}
// the arrow that stands in his board: the volley's arrow nearest him is sent into his board as it is held at the landing, and stays in it
let PEEK_ARROW = null;
const peekArrowOf = V1.arrows.filter(a => a.kind === 'board').sort((a, b) => Math.hypot(a.tip[0] - peekSt.x, a.tip[2] - peekSt.z) - Math.hypot(b.tip[0] - peekSt.x, b.tip[2] - peekSt.z))[0];
{
  const tl = peekArrowOf.hit + W0; peekerAct(tl); peeker.updateMatrixWorld(true);
  const board = peeker.props.shield ?? peeker.props.board, c = board.getWorldPosition(V()).add(V(0, .06, 0)), [cx, cz] = own(c);
  const f = AR.flightArc({ from: peekArrowOf.f.from, to: V(cx, c.y, cz), release: peekArrowOf.release, time: peekArrowOf.hit - peekArrowOf.release });
  const d = f.at(f.hit - 1e-3).dir; Object.assign(peekArrowOf, { f, tip: [cx, c.y, cz], dir: [d.x, d.y, d.z], peek: true });
  PEEK_ARROW = stickArrow(scene, board, [c.x, c.y, c.z], [d.x, d.y, d.z]); PEEK_ARROW.visible = false;
}

// ================================================================== faces
const DX = (o = {}) => ({ eyeOpen: 1, browY: 0, browTilt: 0, mouthOpen: 0, smile: 0, happy: 0, round: 0, teeth: 0, gazeX: 0, gazeY: 0, tears: 0, ...o });
const TUSK_GRIN = DX({ eyeOpen: .85, happy: 1.0, smile: 1.6, mouthOpen: .3, teeth: 1, browTilt: .35 });
const DREX = [DX({ eyeOpen: .9, browTilt: .3 }), DX({ eyeOpen: .82, browTilt: .45, smile: -.1 })];
const faceActors = { caspian, hugh, xavier, george, zoltan, peeker, bearer };
const CHU_RIGHT = () => PG(52, 2, -31), CHU_CENTRE = () => PG(-14, 1.8, 0), JIN_FRONT = () => PG(-49, 1.7, 0);
const face = faceScript({ cast: faceActors, duration: END, cuts: SHOTS.slice(1).map(s => s.at),
  opening: { caspian: 'calm', hugh: 'calm', xavier: 'calm', george: 'resolve', zoltan: 'contempt', peeker: WD.GRIM, bearer: WD.GRIM },
  beats: [
    { who: 'zoltan', t: .2, emotion: 'contempt', amount: .6, look: JIN_FRONT },
    { who: 'zoltan', t: E.ZO_LINE + 2.9, emotion: 'resolve', amount: .7, look: JIN_FRONT },
    { who: 'bearer', t: .2, emotion: WD.GRIM, amount: .8, look: JIN_FRONT },
    { who: 'hugh', t: .2, emotion: 'calm', amount: .4, look: CHU_CENTRE },
    { who: 'hugh', t: E.POINT - .1, emotion: 'resolve', amount: .45, look: CHU_RIGHT },
    { who: 'hugh', t: S.hughPoint + .2, emotion: 'joy', amount: .35, look: CHU_RIGHT },
    { who: 'caspian', t: .2, emotion: 'calm', amount: .5, look: CHU_CENTRE },
    { who: 'caspian', t: S.ridge + .6, emotion: 'calm', amount: .5, look: () => headOf(hugh) },
    { who: 'caspian', t: S.hughPoint + .4, emotion: 'calm', amount: .45, look: CHU_RIGHT },
    { who: 'caspian', t: S.caspianFace + .2, emotion: 'resolve', amount: .6, look: CHU_CENTRE },
    { who: 'caspian', t: E.LOOK, emotion: 'resolve', amount: .45, look: () => NW_LOOK },
    { who: 'xavier', t: .2, emotion: 'resolve', amount: .35, look: CHU_CENTRE },
    { who: 'george', t: .2, emotion: 'resolve', amount: .5, look: CHU_CENTRE },
    { who: 'peeker', t: S.volleyLands, emotion: 'fear', amount: .7, look: () => PG(-30, 6, 0) },
    { who: 'peeker', t: E.PEEK + .3, emotion: 'alarm', amount: .7, look: () => (PEEK_ARROW ? PEEK_ARROW.getWorldPosition(V()) : CHU_CENTRE()) },
  ],
  lines: [{ ...LINES[0], emotion: 'resolve', amount: .7, after: 'contempt' }, { ...LINES[1], emotion: 'resolve', amount: .45, after: 'calm' }] });
function applyFaces(t, on) {
  for (const n of on) faceActors[n].updateMatrixWorld(true);
  const cheat = { toward: stage.camera.position, by: .35 };
  face.apply(t, on, { headShare: .4, cheat }); for (const n of on) if (faceActors[n].head) K.holdHead(faceActors[n].head);
  face.apply(t, on, { headShare: .4, eyesOnly: true, cheat });
}

// ================================================================== the scenes
const shotAt = t => { let n = SHOTS[0].name; for (const s of SHOTS) if (t >= s.at - 1e-6) n = s.name; return n; };
const RIDGE = [caspian, hugh, xavier, guard0, guard1], CHU = [zoltan, zHorse, bearer, BANNER, ...DRUMMER, ...DRUM], TUSK = [tusker, ...HOGF], BAND = [george, ...ARCH];
const SHOW = { plan: [...RIDGE, ...CHU, ...TUSK, george], chuHost: CHU, halt: CHU, zoltan: CHU, bank: CHU, ridge: RIDGE, centre: CHU, rightWing: [], hughPoint: RIDGE, tusker: TUSK,
  caspianFace: RIDGE, order: RIDGE, archersReady: BAND, firstVolley: BAND, volleySky: BAND, volleyLands: [peeker], peek: [peeker], end: RIDGE };
const every = new Set([...RIDGE, ...CHU, ...TUSK, ...BAND, peeker]);
const FACES_ON = { ridge: ['caspian', 'hugh', 'xavier'], hughPoint: ['caspian', 'hugh', 'xavier'], caspianFace: ['caspian', 'hugh', 'xavier'], order: ['caspian', 'hugh', 'xavier'], end: ['caspian', 'hugh', 'xavier'],
  chuHost: ['zoltan', 'bearer'], halt: ['zoltan', 'bearer'], zoltan: ['zoltan', 'bearer'], bank: ['zoltan', 'bearer'], centre: ['zoltan', 'bearer'], archersReady: ['george'], firstVolley: ['george'], volleySky: ['george'],
  volleyLands: ['peeker'], peek: ['peeker'] };
const directors = {
  field: t => {
    NOW = t; const name = shotAt(t), w = wOf(t), on = new Set(SHOW[name] ?? []);
    for (const o of every) o.visible = on.has(o);
    const band = on.has(george), peek = on.has(peeker);
    hosts.draw(lists(B, w, { hide: id => (band && NEAR_SET.has(id)) || (peek && id === PEEK_ID), volley: V1 }));
    ARROWS.show(V1.at(w, { skip: a => (band && NEAR_SET.has(a.by)) || (a.peek && w >= a.hit) }).map(a => ({ ...a, tip: [a.tip[0] + OX, a.tip[1], a.tip[2] + OZ] })));
    if (PEEK_ARROW) PEEK_ARROW.visible = peek && w >= peekArrowOf.hit;
    PLAN.draw(name === 'plan' ? t - S.plan : null); FAR_GROUND.visible = name === 'plan';
    if (on.has(caspian)) ridgeAct(t);
    if (on.has(george)) archersAct(t);
    if (on.has(zoltan)) { zoltanAct(t); bearerAct(t); drumsAct(t); }
    if (on.has(tusker)) hogsAct(t);
    if (peek) peekerAct(t);
    tusker.userData.faceOverride = TUSK_GRIN;
    DRUMMER.forEach((f, i) => { f.userData.faceOverride = DREX[i]; });
    const fon = (FACES_ON[name] ?? []).filter(n => faceActors[n].visible);
    if (fon.length) applyFaces(t, fon);
    for (const f of [tusker, ...DRUMMER, guard0, guard1, ...ARCH]) if (f.visible) K.holdHead(f.head, f === tusker ? { pitch: [-.3, .6] } : undefined);
    for (const o of every) if (o.visible && o.isObject3D) o.updateMatrixWorld(true);
  },
};

// ================================================================== the lenses
const fixed = (pos, look, fov, rate = .006, from = 0) => pushIn(() => ({ pos, look, fov }), { from, rate });
const few = (cam, list, o = {}) => (t, k) => Camera.fewSharp(cam(t, k), (typeof list === 'function' ? list(t) : list).map(f => (typeof f === 'function' ? f() : f.isVector3 ? f : headOf(f))), { behind: 6, ...o });
const plan = t => { const k = clamp((t - S.plan) / 6); return topLens(lerp(-32, -28, k), lerp(4, 2, k), { up: lerp(178, 160, smooth(0, 1, k)), fov: 64, tip: .16 }); };
const bandAt = (x, h, z) => PG(x, h, z);
const ga = MARKS.george, a0 = own(ARCH_BODY[0](0)), a1 = own(ARCH_BODY[3](0));
const bandMid = [(ga[0] + a0[0] + a1[0]) / 3, (ga[1] + a0[1] + a1[1]) / 3];
const ps = own(V(pw.x, 0, pw.z));
const CAMS = {
  plan,
  chuHost: few(fixed(P(42.4, TY + 1.3, -6.6), P(52.5, TY + 1.9, 2.0), 40, .004, S.chuHost), [zoltan, bearer], { behind: 14 }),
  halt: fixed(P(46.4, TY + .6, 5.6), P(50.7, TY + 1.6, 1.8), 54, .004, S.halt),
  zoltan: few((tt, k) => { const h = headOf(zoltan); return { pos: PG(44.2, 2.3, -3.4), look: h.clone().add(V(0, .25, 0)), fov: 34 }; }, [zoltan], { behind: 10 }),
  bank: fixed(PG(41.0, 1.0, 7.5), P(48.6, TY + .9, 10.5), 44, .004, S.bank),
  ridge: few(fixed(P(-131.0, RY + .9, 3.6), P(-137.5, RY + 1.55, -.6), 34, .004, S.ridge), [hugh, caspian], { behind: 6 }),
  centre: fixed(PG(20.0, 1.3, -2.5), PG(34.0, 1.5, 6.0), 40, .006, S.centre),
  rightWing: fixed(PG(40.5, 1.5, -20.0), P(52.0, TY + 1.4, -36.0), 42, .004, S.rightWing),
  hughPoint: few(fixed(P(-137.9, RY + 1.7, -7.4), P(-136.4, RY + 1.5, -1.6), 34, .004, S.hughPoint), [hugh], { behind: 4 }),
  tusker: few((tt, k) => { const h = headOf(tusker); return { pos: PG(-78.6, 1.7, -88.0), look: h.clone().add(V(0, -.35, 0)), fov: 38 }; }, [tusker], { behind: 10 }),
  caspianFace: few((tt, k) => { const h = headOf(caspian); return { pos: P(-133.4, RY + 1.65, 1.8), look: h.clone().add(V(0, -.05, 0)), fov: 22 }; }, [caspian], { behind: 3 }),
  order: few(fixed(P(-132.6, RY + .9, 2.4), P(-137.2, RY + 1.95, 0), 36, .004, S.order), [caspian], { behind: 5 }),
  archersReady: few(fixed(bandAt(ga[0] + 6.2, 1.6, ga[1] - 3.8), bandAt(ga[0] - 1.0, 1.55, ga[1] - 4.4), 40, .004, S.archersReady), () => [george, ARCH[0], ARCH[1]], { behind: 6 }),
  firstVolley: few(fixed(bandAt(ga[0] + 4.8, 1.9, ga[1] - 3.0), bandAt(ga[0] - 1.4, 1.7, ga[1] - 2.6), 44, .004, S.firstVolley), () => [george, ARCH[0]], { behind: 6 }),
  volleySky: fixed(PG(-40.0, 1.5, 10.0), PG(-29.0, 8.5, 0.0), 62, .002, S.volleySky),
  volleyLands: fixed(PG(ps[0] - 4.6, 2.0, ps[1] + 4.4), PG(ps[0] + .5, 1.7, ps[1] - .8), 44, .004, S.volleyLands),
  peek: few((tt, k) => { const h = headOf(peeker); return { pos: PG(ps[0] - 2.4, 1.55, ps[1] + 1.9), look: h.clone().add(V(0, .12, 0)), fov: 30 }; }, [peeker], { behind: 4 }),
  end: few(fixed(P(-134.4, RY + 1.7, 3.0), P(-140.5, RY + 1.3, -7.5), 30, .003, S.end), [caspian], { behind: 30 }),
};
const CLOSE = ['zoltan', 'hughPoint', 'tusker', 'caspianFace', 'order', 'peek', 'archersReady', 'firstVolley'];
const fill = new T.PointLight(0xffe4c8, 0, 10, 1.6); scene.add(fill);
const shots = SHOTS.map(shot => ({ ...shot, cam: (t, k) => {
  if (stage.camera.near !== .15) { stage.camera.near = .15; stage.camera.updateProjectionMatrix(); }
  const c = CAMS[shot.name](t, k); fill.position.copy(c.pos).add(V(0, .15, 0)); fill.intensity = CLOSE.includes(shot.name) ? 2.6 : 0; return c; } }));
const rig = createLookRig(stage, { default: 'natural' });
// the low sun from the east-south-east lights Jin's faces (they face it); Chu's faces have it behind them: the shots on Chu take it from the lens's side, low and warm
const SUN_OF = { zoltan: [-.62, .42, .66], chuHost: [-.55, .4, .73], halt: [-.4, .5, .77], bank: [-.5, .45, .74], rightWing: [-.6, .42, .68], centre: [-.55, .4, .73], volleyLands: [-.5, .5, .7], peek: [-.55, .5, .67],
  tusker: [.55, .55, .63], end: [.6, .3, .74] };
const SUBJ = { chuHost: [zoltan, bearer], halt: [bearer], zoltan: [zoltan], bank: [], ridge: [hugh, caspian], centre: [], rightWing: [], hughPoint: [hugh], tusker: [tusker], caspianFace: [caspian], order: [caspian],
  archersReady: [george, ...ARCH], firstVolley: [george, ...ARCH], volleySky: [], volleyLands: [peeker], peek: [peeker], end: [caspian], plan: [] };
const litShots = rig.shots(shots.map(sh => ({ ...sh, look: { name: 'natural', time: sh.name === 'plan' ? 'day' : 'dusk', sun: SUN_OF[sh.name] ?? SUN, subject: SUBJ[sh.name], sources: [], close: CLOSE.includes(sh.name), exposure: sh.name === 'plan' ? 1.12 : .98,
  ...(sh.name === 'plan' ? { haze: { from: 260, reach: 1400, terrain: true }, air: { strength: 0 } } : {}) } })));
// ---- the caption on the plan (English and Chinese, top left, text with a dense shadow, no box)
const CAP = { at: S.plan + .6, to: S.plan + 5.6, en: 'Wallsford \u00b7 632 BC', zh: '城濮 \u00b7 公元前六三二年' };
function overlay(ink, t) {   // (clip 22's: the ink is the director's 2D layer, in its own pixels)
  if (!ink || t < CAP.at || t > CAP.to) return;
  const k = Math.min(1, Math.max(0, Math.min((t - CAP.at) / .4, (CAP.to - t) / .4)));
  ink.save(); ink.globalAlpha = k; ink.textAlign = 'left'; ink.fillStyle = '#f3dcae'; ink.shadowColor = 'rgba(0,0,0,.92)'; ink.shadowBlur = 10; ink.shadowOffsetX = 1; ink.shadowOffsetY = 1;
  ink.font = '26px Georgia, "Times New Roman", serif'; ink.fillText(CAP.en, 56, 90); ink.font = '24px "Microsoft YaHei", "PingFang SC", sans-serif'; ink.fillText(CAP.zh, 56, 124); ink.restore();
}

compactCast(cast, { skipHidden: true });
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 427, ...MIX, ...opts });
await director.mount({ shots: litShots, light: () => F.light(), directors, soundtrack, wavBase64, overlay, reset() {} });
Object.assign(window.pilot, { cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS, debug: { headOf, stage, F, B, V1, hosts, CAMS, face, caspian, hugh, george, zoltan, tusker, peeker, NEAR, PEEK_ID, marks: { mPoint } } });
