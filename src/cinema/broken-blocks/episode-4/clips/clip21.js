import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import * as Camera from '../../../cineCrowdShots.js';
import { pushIn, travelCam } from '../../../cineShots.js';
import { createLookRig } from '../../../cineLook.js';
import { faceScript } from '../../../cineFaceAct.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import * as R from '../../../cineRide.js';
import { route } from '../../../cineGait.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { makeBook, strip, KIT_PROPS } from './copperHall.js';
import { makeSets, JP, JW, F } from './clip19/sets.js';
import { E, END, FPS, FRAMES, LINES, S, SHOTS, TAKE } from './clip21/timeline.js';
import { MIX, makeSound } from './clip21/sound.js';
import { seatSize, dayHorse } from './qinHost.js';
export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX };

// Clip 21 (III.2a, Copper Keep's yard by day: the courier and Hugh's "Honor the Emperor", 635 BC), the speed process, 2026-12-20, on clip 19's place (Jin's field outside the keep's south wall, the sun high from the south): the Emperor's courier (episode 2's
// courier0) gallops up the road on his chestnut horse and slides it to a stop (HORSE S4-S5: cineRide's ridePath with its skids and the dust), swings down off it in a hurry (HORSE S13, getOff quick) with the game's written book and runs to the two at the bench,
// where he holds it out (ARM G6-G7: the held out, the taken) and says it, breathless (ep4-courier; under "into East-Hollow" the 9-frame FLASH of the Dire Horde's raiders and the empty throne); Hugh takes it, Caspian stands at once (FACE S6), and Hugh taps the
// book with a bent arm, his eyes gleaming (ARM G4: point with a jab), and says "Honor the Emperor" (ep4-king); the clip ends on Caspian's nod, set and resolved. Arms at rest unless the story names the move: the book carried, held out, taken and tapped.
// Hand-made (INVENTIONS.md): the bench, the flash's square and its empty throne.
const sets = await makeSets();
const { stage } = sets;
const { scene } = stage;
const { PI } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = (x, h, z) => V(...JP(x, F + h, z));                     // a point of Jin's place, own coordinates, h over the ground
const W = (x, z) => JW(x, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const smooth = (a, b, x) => T.MathUtils.smoothstep(x, a, b);
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };
const CARRY = [.02, -.5, .5];
const EAST = -PI / 2, WEST = PI / 2;

// ================================================================== the cast
const mk = async (id, name) => { const f = await K.makeFigure(id, { name }); strip(f, KIT_PROPS); return f; };
const [courier, hugh, caspian] = await Promise.all([mk('courier0', 'courier'), mk('hugh', 'hugh'), mk('caspian', 'caspian')]);
const raiders = await Promise.all([0, 1, 0, 1].map((k, i) => K.makeFigure('direRaider' + k, { name: 'raider' + i })));
for (const f of [hugh, caspian]) K.robeWalking(f);
const book = await makeBook(scene);
const cast = [courier, hugh, caspian, ...raiders];

// the hand-made: the bench (oak planks on two trestles), the flash's square (a paved slab) and the empty throne
const wood = new T.MeshStandardMaterial({ color: 0x7a5530, roughness: .9 }), dark = new T.MeshStandardMaterial({ color: 0x3a2616, roughness: .85 }), stone = new T.MeshStandardMaterial({ color: 0x8a867c, roughness: .95 }), gold = new T.MeshStandardMaterial({ color: 0xc9a23c, roughness: .5, metalness: .4 }), red = new T.MeshStandardMaterial({ color: 0x6a1d1d, roughness: .9 });
const box = (g, mat, sx, sy, sz, x, y, z) => { const m = new T.Mesh(new T.BoxGeometry(sx, sy, sz), mat); m.position.set(x, y, z); g.add(m); return m; };
const BENCH = new T.Group(); BENCH.name = 'bench'; scene.add(BENCH);
const SEATTOP = .5;
box(BENCH, wood, .55, .07, 1.7, 0, SEATTOP - .035, 0);
for (const z of [-.7, .7]) { box(BENCH, dark, .45, .43, .08, 0, (SEATTOP - .07) / 2, z); }
box(BENCH, dark, .06, .06, 1.5, -.18, .3, 0);
const THRONE = new T.Group(); THRONE.name = 'the empty throne'; scene.add(THRONE);
box(THRONE, stone, 18, .06, 14, 0, .03, 1);                                                    // the square's paving
box(THRONE, stone, 4.0, .35, 3.0, 0, .2, -2.2); box(THRONE, stone, 3.0, .3, 2.2, 0, .5, -2.4);  // the dais
box(THRONE, dark, 1.3, .22, 1.2, 0, .76, -2.5); box(THRONE, dark, 1.3, 1.6, .22, 0, 1.55, -3.0); // the seat and its high back
for (const x of [-.72, .72]) box(THRONE, dark, .16, .7, 1.1, x, 1.08, -2.5);
box(THRONE, gold, 1.5, .12, .26, 0, 2.43, -3.0); box(THRONE, red, 1.0, .08, 1.0, 0, .84, -2.5);
const FL = [-33, -52];                                                                       // the flash's place in the field (own x, z)
THRONE.position.set(...JP(FL[0], F + .0, FL[1]));
// the Dire Horde in the square, each at his own work (the lead's look: no line-up): [0] runs past the lens with his board up, [1] reaches for the empty throne from the dais's first step, [2] swings his axe at a banner pole, [3] on the second step lifts his torch
const FP = (x, h, z) => P(FL[0] + x, h, FL[1] + z);
const pole = new T.Group(); pole.name = 'banner pole'; scene.add(pole);
box(pole, dark, .14, 3.6, .14, 0, 1.8, 0); box(pole, red, .05, .95, .75, .0, 2.85, -.42); box(pole, gold, .06, .1, .78, 0, 2.35, -.42);
pole.position.set(...JP(FL[0] - 3.6, F, FL[1] + 1.2));
const board = new T.Group(); board.name = 'the horde\'s board'; box(board, dark, .62, .8, .07, 0, 0, 0); box(board, wood, .5, .12, .09, 0, .18, 0); box(board, wood, .5, .12, .09, 0, -.18, 0); raiders[0].handL.add(board); board.position.set(.0, -.02, -.2); board.rotation.set(0, 0, 0);
const pr = raiders.map(r => G.perform(r)), TF = S.flashA - .3, M = { r1: [FL[0] + .8, FL[1] - 1.6], r2: [FL[0] - 2.7, FL[1] + 1.2], r3: [FL[0] - 1.0, FL[1] - 1.5] };
pr[1].add(TF, { R: [{ f: 0, world: FP(.5, 1.0, -1.9) }, { f: 9, world: FP(.62, 1.35, -2.1), ease: 'inout' }, { f: 22, world: FP(.72, 1.43, -2.1) }] });
pr[2].add(TF, { R: [{ f: 0, world: FP(-2.5, 2.2, 1.2) }, { f: 8, world: FP(-2.2, 2.7, 1.2), ease: 'inout' }, { f: 18, world: FP(-3.45, 1.7, 1.2), ease: 'in' }, { f: 22, world: FP(-3.5, 1.65, 1.2) }] });
pr[3].add(TF, { R: [{ f: 0, world: FP(-.6, 2.0, -1.4) }, { f: 10, world: FP(-.5, 2.4, -1.3), ease: 'inout' }, { f: 22, world: FP(-.5, 2.4, -1.3) }] });
pr[0].add(TF, { L: [{ f: 0, arm: CARRY }, { f: 22, arm: CARRY }] });
const RUN = route([[TF - 1.0, ...W(FL[0] - 9.5, FL[1] + 4.8), { yaw: EAST }], [TF + 1.1, ...W(FL[0] + 5, FL[1] + 4.8)]], { leg: raiders[0], accel: .3, turnTime: .4 });
function poseFlash(t) {
  { const w = RUN(t); act(raiders[0], { ...w, y: F }, t, pr[0].pose(t, { ...w, y: F }, { ...A.addPose(REST, { lean: .12 }), y: F })); }
  const put = (i, [x, z], yaw, y, q) => { const w = { x: W(x, z)[0], z: W(x, z)[1], yaw, y }; act(raiders[i], w, t, pr[i].pose(t, w, { ...q, y })); };
  put(1, M.r1, 0, F + .375, A.addPose(REST, { lean: .22, spine: .1 }));
  put(2, M.r2, WEST, F, A.addPose(REST, { lean: .18, spine: .06 }));
  put(3, M.r3, PI, F + .65, A.addPose(REST, { lean: -.08, headPitch: .1 }));
  for (const r of raiders) r.updateMatrixWorld(true);
}

// ================================================================== the horse, the ride and the stop (HORSE S4, S5), the dismount (HORSE S13)
let director = null;
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const story = { id: 'broken-blocks-4-clip21', subsEndAtCut: true, title: '破碎方块纪元', englishTitle: 'The Exiled Hegemon \u00b7 Honor the Emperor', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: S.tap + 1.0, duration: END, fps: FPS, lines: LINES, labels: [] };
director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });
let NOW = 0;

const COU = [9.4, -46.0], HUG = [7.8, -46.0], CAS = [3.8, -46.0];           // the marks (own coordinates): the courier's, Hugh's and the bench's (Caspian's hips)
const STOPX = 14.4, RZ = -46.4;                                                // where the horse stops
const GY = F;
const wxz = ([x, z]) => W(x, z);
function build(size) {
  const horse = R.createRideHorse({ name: 'courierHorse', coat: 'chestnut', size }); dayHorse(horse); scene.add(horse);
  const keys = [[-1.0, ...W(78, RZ - .4)], [1.2, ...W(46, RZ - .3)], [2.85, ...W(STOPX + 9.6, RZ)], [3.95, ...W(STOPX, RZ), { stop: true }], [END + 30, ...W(STOPX, RZ)]];
  const path = R.ridePath(keys, { horse, groundAt: () => GY, yaw0: WEST, skids: [[3.1, 3.95]] });
  const [cx, cz] = wxz(COU);
  const mkOff = yaw => R.getOff(horse, courier, path, { at: E.OFF, groundAt: () => GY, quick: true, run: { speed: 5.0, yaw } });
  const o0 = mkOff(WEST), [sx, sz] = o0.spot, off = mkOff(Math.atan2(-(cx - sx), -(cz - sz)));
  return { horse, path, off, cx, cz };
}
let ride = null, lastErr = null;
for (const size of [Math.min(1.5, seatSize(courier)), 1.44, 1.36, 1.28, 1.2, 1.1]) { try { ride = build(size); break; } catch (e) { lastErr = e; console.warn('clip21: horse size ' + size + ': ' + e.message); } }
if (!ride) throw lastErr;
const { horse, path, off, cx, cz } = ride;
const dust = A.createDustInstanced(scene, { color: 0xcdb78c, max: 900, life: .8, opacity: .34 });
for (const e of R.dustEvents(path, { from: path.t0, to: E.STOP + 1.0, amount: 1 })) dust.burst(e);
const mCou = R.createMount(horse, courier, q => { const { x, z, yaw, ...rest } = q; act(courier, { x, z, yaw }, NOW, rest); });
const T_LAND = off.land;
const T_BARR = (() => { let best = off.land, bd = 1e9; for (let t = off.land; t < off.land + 6; t += .01) { const p = off.track(t); const d = Math.hypot(p.x - cx, p.z - cz); if (d < bd) { bd = d; best = t; } } return best; })();
const BRAKE = .5, TB0 = T_BARR - BRAKE / 2, TK = TB0 + BRAKE, stand = off.track(T_BARR);
const RUNYAW = (() => { const a = off.track(T_BARR - .3), b = off.track(T_BARR); return Math.atan2(-(b.x - a.x), -(b.z - a.z)); })();

// ================================================================== the bodies and the arm moves
const upper = p => { const { footL, footR, hips, x, z, yaw, phase, stride, ...rest } = p; return rest; };
const REST = A.addPose(A.POSES.restStand, { lean: .02, spine: .02, headPitch: .02 });
const live = (seed, base = REST, energy = .04, kinds = ['glance']) => { const i = A.idle(seed, { base, energy, kinds }); return t => upper(i(t)); };
const idle = { courier: live(301, A.addPose(REST, { lean: .12, spine: .08 }), .07, ['adjust']), hugh: live(302, A.addPose(REST, { lean: .04 }), .035), caspian: live(303, A.addPose(REST, { lean: .03 }), .03) };
const pcu = G.perform(courier), ph = G.perform(hugh);
const MEET = P(8.6, 1.1, -46.0), _bp = V(), bookPt = () => _bp.copy(book.g.position).addScaledVector(V(-.8, 0, .6).normalize(), .13).add(V(0, .05, 0));   // (the finger lands on the cover's face, not in the book)
const hold = (p, side, a, b, from = false) => p.add(a, { [side]: [from ? { f: 0, rest: true } : { f: 0, arm: CARRY }, { f: 9, arm: CARRY, ease: 'inout' }, { f: Math.round((b - a) * FPS), arm: CARRY }] });
hold(pcu, 'R', TK, E.GIVE - .05, true);                                                                                                         // the book at his chest, as he stops
const mGive = pcu.add(E.GIVE, G.give(courier, { side: 'R', to: MEET, wait: Math.round((E.TAKE + 16 / FPS - E.GIVE) * FPS) - 11, lean: .06, look: () => headOf(hugh) }));            // ARM G7: held out, let go
const mTake = ph.add(E.TAKE, G.take(hugh, { side: 'L', at: MEET, off: [0, 0, .06], wait: 5, lean: .06, look: () => headOf(courier) }));                                       // ARM G6: Hugh takes it
ph.add(mTake.end, { L: [{ f: 0, arm: CARRY }, { f: 2400, arm: CARRY }] });                                                                       // (he keeps it at his chest)
const mTap1 = ph.add(E.TAP1, G.point(hugh, { side: 'R', at: bookPt, hold: 20, jab: true, extend: .65, lean: .03 }));                              // ARM G4: the tap on the page
const mTap2 = ph.add(E.TAP2, G.point(hugh, { side: 'R', at: bookPt, hold: 16, jab: true, extend: .65, lean: .03 }));                              // (and again on "Honor the Emperor")
const RH = route([[-1, ...W(...HUG), { yaw: EAST }], [E.TURN0, ...W(...HUG)], [E.TURN0 + .8, ...W(...HUG), { yaw: WEST }], [END + 5, ...W(...HUG)]], { leg: hugh, accel: .3, turnTime: .8 });
const RISE = E.RISE, RISE_D = .95, SEAT = F + .62;
const HANDX = f => f.handL ?? f.handR;
const handPt = (f, side, out = V()) => { (side === 'L' ? f.handL : f.handR).getWorldPosition(out); return out.add(V(0, .13, 0)); };
const camPos = () => stage.camera.position;

function poseCourier(t) {
  NOW = t; horse.visible = courier.visible = true;
  if (t < E.OFF) { horse.pose(path.at(t)); mCou.ride(path.at(t), { path, hands: 'reins' }); return; }
  if (t < TK) { const x = Math.max(0, t - TB0), m = t < TB0 ? t : TB0 + x - x * x / (2 * BRAKE), q = off(m); horse.pose(m < off.land + .3 ? off.horse(path.at(t), m) : path.at(t)); act(courier, { x: q.x, z: q.z, yaw: q.yaw }, m, q); off.finish(q); return; }
  horse.pose(path.at(t));
  const w = { x: stand.x, z: stand.z, yaw: RUNYAW + .3 * smooth(TK, TK + .6, t), y: F }; act(courier, w, t, pcu.pose(t, w, { ...idle.courier(t), y: F }));
}
function poseHugh(t) { const w = RH(t); act(hugh, { ...w, y: F }, t, ph.pose(t, { ...w, y: F }, { ...idle.hugh(t), y: F })); hugh.updateMatrixWorld(true); }
function poseCaspian(t) {
  const [x, z] = W(...CAS), u = clamp((t - RISE) / RISE_D);
  if (t < RISE) { act(caspian, { x, z, yaw: EAST }, t, { ...idle.caspian(t), sit: true, seat: SEAT, y: F }); }
  else { const e = u * u * (3 - 2 * u), q = A.addPose(REST, { hips: [0, .14 * (1 - e), .3 * (1 - e)], lean: .38 * (1 - e) * (1 - e), spine: .1 * (1 - e) }); const iq = idle.caspian(t); act(caspian, { x: x + .32 * e, z, yaw: EAST }, t, { ...iq, ...q, lean: q.lean + (iq.lean ?? 0) * u, y: F }); }
  caspian.updateMatrixWorld(true);
}
function itemsAt(t) {
  const inHand = t >= T_LAND - .05;
  book.g.visible = inHand;
  if (!inHand) return;
  if (t < mTake.taken) handPt(courier, 'R', book.g.position); else handPt(hugh, 'L', book.g.position);
  book.face(camPos());
}
const sitePose = {
  jin(t) { poseCourier(t); poseHugh(t); poseCaspian(t); itemsAt(t); poseHugh(t); dust.update(t); },
  flash(t) { NOW = t; poseFlash(t); },
};
const lists = { jin: [courier, hugh, caspian, horse, BENCH, book.g], flash: [...raiders, THRONE, pole] };
BENCH.position.set(...JP(CAS[0] + .02, F, CAS[1]));
const every = new Set(Object.values(lists).flat());

// ================================================================== the faces
const HOPE = { lidU: .08, lidL: .04, browY: .38, browTilt: -3, smile: .3, mouthW: 2.0, headRoll: 0 };           // Hugh, eyes gleaming
const NOTE = { lidU: .12, lidL: .08, browY: .3, browTilt: -5, smile: .08, mouthW: 1.85, headRoll: 0 };           // Hugh with the book: the news, weighed
const PANT = { lidU: .04, lidL: .02, browY: .42, browTilt: -8, smile: -.18, mouthW: 1.8, headRoll: 0 };          // the courier, breathless
const SET = { lidU: .3, lidL: .12, browY: -.12, browTilt: 5, smile: -.05, mouthW: 1.85, headRoll: 0 };           // Caspian's decision, set
const NODD = { ...SET, lidU: .42, browY: -.05, smile: .08, headPitch: .3 };
const cHead = () => headOf(caspian), hHead = () => headOf(hugh), uHead = () => headOf(courier);
const faceActors = { courier, hugh, caspian };
const BEATS = [
  ['courier', 0, PANT, .8, null], ['courier', E.OFF, PANT, 1, () => P(12, 1.5, -46)], ['courier', S.courier, PANT, .9, hHead], ['courier', E.TAKE + .4, 'fear', .5, hHead], ['courier', S.casRise, 'alarm', .45, cHead],
  ['hugh', 0, 'calm', .5, uHead], ['hugh', S.off, 'notice', .6, () => P(11, 1.5, -46)], ['hugh', S.courier, 'alarm', .45, uHead], ['hugh', E.TAKE, NOTE, .8, () => book.g.position], ['hugh', E.TAKE + 1.2, NOTE, .85, () => book.g.position], ['hugh', S.casRise + .4, 'alarm', .35, cHead], ['hugh', E.TAP1 - .3, HOPE, .9, cHead],
  ['caspian', 0, 'calm', .55, hHead], ['caspian', S.off, 'notice', .5, () => P(12, 1.5, -46)], ['caspian', S.courier, 'listening', .7, uHead], ['caspian', E.TAKE + 1.0, 'surprise', .6, uHead], ['caspian', E.RISE - .2, 'alarm', .5, uHead], ['caspian', E.RISE + .8, 'thinking', .6, hHead],
  ['caspian', L_K0(), 'listening', .6, hHead], ['caspian', S.hughF, 'thinking', .7, hHead], ['caspian', S.casL2, 'resolve', .55, hHead], ['caspian', S.casL2 + 2.4, SET, .8, hHead], ['caspian', E.NOD, NODD, 1, hHead], ['caspian', E.NOD + .6, SET, .9, hHead], ['caspian', E.NOD + 1.8, SET, .9, hHead],
].map(([who, t, emotion, amount, look]) => ({ who, t, emotion, amount, ...(look ? { look } : {}) }));
function L_K0() { return LINES[1].start - .2; }
const face = faceScript({ cast: faceActors, duration: END, cuts: SHOTS.slice(1).map(s => s.at), opening: { courier: PANT, hugh: 'calm', caspian: 'calm' }, beats: BEATS,
  lines: [{ ...LINES[0], emotion: PANT, amount: 1, after: 'fear', look: hHead }, { ...LINES[1], emotion: HOPE, amount: .95, after: HOPE, look: cHead }] });
function applyFaces(t, names) {
  for (const n of names) faceActors[n].updateMatrixWorld(true);
  face.apply(t, names, { headShare: .22 });
  for (const n of names) if (faceActors[n].head) K.holdHead(faceActors[n].head, n === 'caspian' && t > E.NOD - .5 ? { pitch: [-8 * PI / 180, 26 * PI / 180] } : undefined);
  face.apply(t, names, { headShare: .22, eyesOnly: true });
}
function sceneAt(t, site) {
  for (const o of every) o.visible = false;
  for (const o of lists[site]) o.visible = true;
  sitePose[site](t);
  if (site === 'jin') { book.g.visible = t >= T_LAND - .05; applyFaces(t, ['courier', 'hugh', 'caspian']); }
  else for (const r of raiders) K.holdHead(r.head);
  for (const o of lists[site]) if (o.isObject3D) o.updateMatrixWorld(true);
}
const directors = { jin: t => sceneAt(t, 'jin'), flash: t => sceneAt(t, 'flash') };
sceneAt(0, 'jin');

// ================================================================== the lenses
const fixed = (pos, look, fov, rate = .01, from = 0) => pushIn(() => ({ pos, look, fov }), { from, rate });
const few = (cam, list, o = { behind: 6 }) => (t, k) => Camera.fewSharp(cam(t, k), list.map(f => (typeof f === 'function' ? f() : headOf(f))), o);
const L = (shot, pos, look, fov, rate = .008) => fixed(P(pos[0], pos[1], pos[2]), P(look[0], look[1], look[2]), fov, rate, S[shot]);
// (a lens that keeps its place and looks at a head: the figure stands up, nods, and the head stays in the frame)
const Lh = (shot, pos, who, fov, dy = 0, rate = .004) => pushIn(() => ({ pos: P(pos[0], pos[1], pos[2]), look: (typeof who === 'function' ? who() : headOf(who)).add(V(0, dy, 0)), fov }), { from: S[shot], rate });
const runAt = t => { const p = path.at(clamp(t, path.t0, path.t1 - 1e-3)); return { x: p.x, z: p.z }; };
const tc = travelCam(runAt, { side: -1, dist: 7.2, height: 1.15, ground: F, lookUp: 1.55, ahead: .6, gain: .5, fov: 34, from: 0 });
const bookAt = () => book.g.position;
const CAMS = {
  gallop: (t, k) => { const p = runAt(t); return Camera.fewSharp(tc(t), [V(p.x, F + 2.3, p.z)], { behind: 6 }); },
  slide: few(L('slide', [10.2, .85, -41.0], [15.6, 1.35, -46.3], 36, .004), [courier]),
  off: few(L('off', [12.0, 1.25, -39.6], [11.9, 1.2, -46.2], 40, .003), [() => P(12.0, 1.3, -46.2)], { behind: 9, share: .5, soft: .5 }),
  courier: few(L('courier', [6.0, 1.5, -40.2], [9.4, 1.45, -46.0], 21, .004), [courier]),
  flashA: few(fixed(FP(.9, 1.2, 8.3), FP(-.5, 1.5, -1.0), 38, .02, S.flashA), [raiders[2], raiders[3], raiders[1]]),
  take: few(L('take', [8.6, 1.4, -41.9], [8.6, 1.4, -46.0], 31, .003), [bookAt], { behind: 6, share: .3, soft: .4 }),
  casRise: few(L('casRise', [6.1, 1.35, -43.4], [3.9, 1.2, -46.0], 40, .004), [caspian]),
  tap: few(Lh('tap', [4.5, 1.5, -43.9], hugh, 30, -.27, .003), [hugh]),
  casL: few(Lh('casL', [6.4, 1.78, -43.7], caspian, 25, -.02), [caspian]),
  hughF: few(Lh('hughF', [4.9, 1.62, -44.4], hugh, 24, .03, .004), [hugh]),
  book: few(Lh('book', [4.9, 1.42, -44.3], () => bookAt().clone(), 33, .36, .002), [bookAt, hugh], { behind: 6, share: .25, soft: .4 }),
  hughC: few(Lh('hughC', [4.3, 1.66, -45.1], hugh, 23, .06, .003), [hugh]),
  casL2: few(Lh('casL2', [6.3, 1.78, -44.2], caspian, 28, .02), [caspian]),
  decision: few(Lh('decision', [5.9, 1.78, -44.5], caspian, 28, .1, .002), [caspian]),
};
const shots = SHOTS.map(shot => ({ ...shot, cam: (t, k) => {
  if (stage.camera.near !== .15) { stage.camera.near = .15; stage.camera.updateProjectionMatrix(); }
  const c = CAMS[shot.name](t, k); sets.fill.position.copy(c.pos).add(V(0, .12, 0)); sets.fill.intensity = ['courier', 'casL', 'hughF', 'hughC', 'casL2', 'decision', 'tap', 'book', 'casRise'].includes(shot.name) ? 2.2 : 0; return c; } }));
const rig = createLookRig(stage, { default: 'natural' });
const SUBJ = { gallop: [courier], slide: [courier], off: [courier], courier: [courier], flashA: raiders, take: [courier, hugh], casRise: [caspian], tap: [hugh], casL: [caspian], hughF: [hugh], book: [hugh], hughC: [hugh], casL2: [caspian], decision: [caspian] };
// (the faces that look away from the sun are lit from the lens's side: the light of the close shot, not the sky's)
const SW = [-.5, .62, .6], SE = [.5, .62, .65];
const SUN_OF = { tap: SW, hughF: SW, book: SW, hughC: SW, casRise: SE, casL: SE, casL2: SE, decision: SE };
const CLOSE = ['courier', 'take', 'casRise', 'tap', 'casL', 'hughF', 'book', 'hughC', 'casL2', 'decision'];
const litShots = rig.shots(shots.map(sh => ({ ...sh, look: { name: 'natural', time: 'day', sun: SUN_OF[sh.name] ?? sets.SUN, subject: SUBJ[sh.name], sources: [], close: CLOSE.includes(sh.name), exposure: .9 } })));

// ---- the caption on first sight (rule 16: the courier; English and Chinese, top left, one at a time, 2.5 s or more)
const CAPTIONS = [[S.off + .8, S.off + 3.4, 'The Emperor\u2019s courier', '天子的信使']];
function overlay(ink, t) {
  const SER = px => `${px}px Georgia, "Times New Roman", serif`, CJK = px => `${px}px "Microsoft YaHei", "PingFang SC", sans-serif`;
  for (const [a, b, en, zh] of CAPTIONS) if (t > a && t < b) {
    const k = Math.min(1, Math.max(0, Math.min((t - a) / .5, (b - t) / .5))); ink.save(); ink.globalAlpha = k; ink.textAlign = 'left'; ink.fillStyle = '#f3dcae'; ink.shadowColor = 'rgba(0,0,0,.7)'; ink.shadowBlur = 6;
    ink.font = SER(26); ink.fillText(en, 56, 90); ink.font = CJK(24); ink.fillText(zh, 56, 124); ink.restore();
  }
}

compactCast(cast, { skipHidden: true });
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 421, ...MIX, ...opts });
await director.mount({ shots: litShots, light: (site, t) => sets.light(site), directors, soundtrack, wavBase64, overlay, reset() {} });
Object.assign(window.pilot, { cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS, debug: { face, applyFaces, headOf, F, stage, cast, courier, hugh, caspian, horse, path, off, book, CAMS, pcu, ph, mGive, mTake, mTap1, mTap2, T_LAND, T_BARR, TB0, TK, stand, dust, raiders, THRONE, BENCH } });
