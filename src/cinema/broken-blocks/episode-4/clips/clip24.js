import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { route } from '../../../cineGait.js';
import * as Camera from '../../../cineCrowdShots.js';
import { pushIn } from '../../../cineShots.js';
import { faceScript } from '../../../cineFaceAct.js';
import { createLookRig } from '../../../cineLook.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import * as R from '../../../cineRide.js';
import { wristFists } from '../../../ironFigure.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import * as CAST from '../cast.js';
import { makeCairnhold, ST, W2, F } from './cairnhold.js';
import { E, END, FPS, FRAMES, LINES, S, SHOTS } from './clip24/timeline.js';
import { MIX, makeSound } from './clip24/sound.js';
import { seatSize, dayHorse } from './qinHost.js';
import { tuskerAxeArm } from '../../episode-1/brokenDressGemini4.js';
export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX };

// Clip 24 (IV.1b, Cairnhold taken, 632 BC), the speed process, 2026-12-20. Every moment is its skill's: Jin's riders through the east gate are HORSE S9 (a column of six, two abreast in the tunnel, at the low end of the gallop band, then
// reined in); Tusker-Khan marching the duke out of the bathhouse by the forearm is BODY S11's grab (his fist IK-closed on the duke's forearm, the duke's arm drawn to it, contact by the engine; the grip eased off when he sets him down); the duke's
// fear is FACE S4 (the jolt of the brows and eyes, a trembling lip, tears; his line speaks through the director's lip-sync); the 9-frame flash is clip 12's peek at the window; the wave is ARM G1 (Caspian's right hand, small swings, his
// head turned to the duke); the scurry is the walk kit's run on a robe. Nobody makes an arm move the story does not name: every arm not in the grab or the wave hangs at rest; the riders' hands are on their reins. Every head is levelled by holdHead.
// The gatehouse, the road and the bathhouse edits are the shared Cairnhold module (cairnhold.js: INVENTIONS I-51 to I-53).
const sets = await makeCairnhold({ bath: true });
const { stage, scene } = sets;
const { PI } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = (x, h, z) => V(...ST(x, F + h, z));                        // a point of Cairnhold, own coordinates, the height h over the ground
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const smooth = (a, b, x) => T.MathUtils.smoothstep(x, a, b);
const WEST = PI / 2;
const yawToward = (dx, dz) => Math.atan2(-dx, -dz);                   // (yaw 0 faces -z; the west is +PI/2, the south PI)
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };

// ================================================================== the cast
const mk = (id, name) => K.makeFigure(id, { name });
const [caspian, tusker, duke] = await Promise.all([mk('caspian', 'caspian'), mk('tusker', 'tusker'), mk('cairnholdDuke', 'duke')]);
const riders = await Promise.all([0, 1, 2, 3, 4, 5].map(i => mk('jinRider0', 'rider' + i)));
for (const f of [caspian, tusker, duke]) K.robeWalking(f);
for (const k of ['sword', 'weapon']) if (caspian.props[k]) caspian.props[k].visible = false;   // (his sword is not in the story: the hand that waves is empty)
for (const f of [caspian, duke]) wristFists(f);
const SIZE = Math.min(...riders.map(r => seatSize(r)));
const HOR = riders.map((r, i) => { const h = CAST.jinWarhorse({ name: 'warhorse' + i, size: SIZE }); dayHorse(h); scene.add(h); return h; });
const cast = [caspian, tusker, duke, ...riders];
const story = { id: 'broken-blocks-4-clip24', subsEndAtCut: true, title: '破碎方块纪元', englishTitle: 'The Exiled Hegemon \u00b7 The Duke Let Go', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: S.wave + 1.2, duration: END, fps: FPS, lines: LINES, labels: [] };
const director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
let NOW = 0;
const MNT = riders.map((f, i) => R.createMount(HOR[i], f, q => { const { x, z, yaw, ...rest } = q; act(f, { x, z, yaw }, NOW, rest); }));

const upper = p => { const { footL, footR, hips, x, z, yaw, phase, stride, ...rest } = p; return rest; };
const REST = A.addPose(A.POSES.restStand, { lean: .02, spine: .02, headPitch: .02 });
const live = (seed, base = REST, energy = .05) => { const i = A.idle(seed, { base, energy, kinds: ['glance'] }); return t => upper(i(t)); };

// ================================================================== 1: Jin's riders (HORSE S9)
// the column's own clock u: u = 0 is the lead at x 58 (the right edge of the first shot); the second shot replays the tunnel from u = U0. Six riders, two abreast, the lead on the tunnel's middle line (z 0.5).
const VG = R.sharedSpeed([SIZE], 'gallop', .08), X0 = 62, XB = 36, XS = 27, ZL = .5;
const uB = (X0 - XB) / VG, Tb = 2 * (XB - XS) / VG;
const leadX = u => (u <= uB ? X0 - VG * u : u <= uB + Tb ? XB - VG * (u - uB) + VG / (2 * Tb) * (u - uB) ** 2 : XS);
const LEADK = []; for (let u = -1.6; u <= 15; u += .2) LEADK.push([+u.toFixed(2), ...W2(leadX(u), ZL)]);
const SLOTS = [{ right: 0, back: 0, phase: .05 }, { right: -.95, back: 3.1, phase: .42 }, { right: .95, back: 3.3, phase: .71 }, { right: 0, back: 6.3, phase: .23 }, { right: -.95, back: 9.2, phase: .58 }, { right: .95, back: 9.5, phase: .88 }];
const TK = R.troopKeys(LEADK, SLOTS, { groundAt: () => F, size: SIZE });
const WEDGE = SLOTS.map((sl, i) => ({ it: i, path: R.ridePath(i ? TK[i] : LEADK, { horse: HOR[i], groundAt: () => F, yaw0: WEST, phase: sl.phase, tempo: 1 + (((i * 7) % 10) / 9 - .5) * .08 }) }));
const U = t => (t < S.through ? t : t - S.through + E.U0);
const dust = A.createDustInstanced(scene, { color: 0xcdb78c, max: 900, life: .8, opacity: .34 });
for (const w of WEDGE) for (const e of R.dustEvents(w.path, { from: 0, to: 4.8, amount: .8 })) {
  const ev = { ...e, size: e.size * .5, low: e.low * .55, strength: e.strength * .7 }, n = Math.max(2, Math.round(e.n * .6));
  if (e.t < S.through) dust.burst({ ...ev, t: e.t }, n);
  if (e.t >= E.U0) dust.burst({ ...ev, t: e.t - E.U0 + S.through }, n);
}
console.info('clip24 column', JSON.stringify({ size: SIZE, gallop: +VG.toFixed(2), uB: +uB.toFixed(2), Tb: +Tb.toFixed(2) }));
function rideAt(t) { const u = U(t); for (const w of WEDGE) MNT[w.it].ride(w.path.at(clamp(u, w.path.t0, w.path.t1 - 1e-3)), { path: w.path, hands: 'reins' }); }

// ================================================================== 2: the street (own coordinates; the bathhouse door x 15..17 in its north wall z 5; Caspian waits north of the doorway, the street's grass)
const CASP = [15.9, -1.4], TUSK_MARK = [17.0, .8], DUKE_MARK = [15.85, .75];
const yawGrin = yawToward(10.9 - 18.3, 2.6 - .75);
const tRoute = route([[0, ...W2(17, 7.0), { yaw: 0 }], [S.drag, ...W2(17, 6.7)], [S.drag + .9, ...W2(17, 4.4)], [E.ARRIVE, ...W2(...TUSK_MARK), { yaw: 0 }], [E.REL + .6, ...W2(...TUSK_MARK)], [E.REL + 1.4, ...W2(18.3, .75), { yaw: 0 }], [S.scurry + .3, ...W2(18.3, .75)], [S.scurry + 1.3, ...W2(18.3, .75), { yaw: yawGrin }], [END, ...W2(18.3, .75)]], { leg: tusker, accel: .35 });
const dRoute = route([[0, ...W2(15.9, 6.9), { yaw: 0 }], [S.drag, ...W2(15.9, 6.2)], [S.drag + .9, ...W2(15.9, 4.0)], [E.ARRIVE, ...W2(15.9, 1.45), { yaw: 0 }], [E.REL + .4, ...W2(...DUKE_MARK)], [E.RUN0, ...W2(...DUKE_MARK), { yaw: 0 }],
  [E.RUN0 + .5, ...W2(13.0, 1.0), { yaw: WEST }], [S.scurry + 3.0, ...W2(2.0, 1.3), { yaw: WEST }], [END, ...W2(-14, 1.4), { yaw: WEST }]], { leg: duke, accel: .5, turnTime: .3 });
const idleT = live(131, A.addPose(REST, { lean: .03 }), .04), idleC = live(132, REST, .04), idleD = live(133, A.addPose(REST, { lean: .04 }), .04);
const PC = G.perform(caspian);
const mWave = PC.add(E.WAVE, G.wave(caspian, { side: 'R', to: duke, swings: 3, high: .75, tempo: 1 }));
console.info('clip24 wave', JSON.stringify({ up: +mWave.up.toFixed(2), down: +mWave.down.toFixed(2), end: +mWave.end.toFixed(2), line: [+E.LINE2.toFixed(2), +(E.LINE2 + 3.57).toFixed(2)] }));
const CY = PI;                                                       // Caspian faces the south (the street's door side), at the mark
function caspianAt(t) { const w = { x: W2(...CASP)[0], z: W2(...CASP)[1], yaw: CY, y: F }; act(caspian, w, t, PC.pose(t, w, { ...idleC(t), y: F })); }
const world = (lx, lz, mx, mz, yaw) => [mx + lx * Math.cos(yaw) + lz * Math.sin(yaw), mz - lx * Math.sin(yaw) + lz * Math.cos(yaw)];
const gripK = t => 1 - smooth(E.REL - .05, E.REL + .35, t);
const tremble = t => { const a = smooth(E.ARRIVE - .3, E.ARRIVE + .3, t) * (1 - smooth(S.scurry + .35, E.RUN0, t)); return { tilt: .03 * a * Math.sin(t * 43), spine: .025 * a * Math.sin(t * 37 + 1), shrugL: .05 * a * (.5 + .5 * Math.sin(t * 41)), shrugR: .05 * a * (.5 + .5 * Math.sin(t * 39 + 2)), lean: .015 * a * Math.sin(t * 29) }; };
const forearmOf = f => { f.updateMatrixWorld(true); return f.foreR.getWorldPosition(V(0, 0, 0)).lerp(f.handR.getWorldPosition(V(0, 0, 0)), .55).add(V(0, .05, 0)); };
function streetBodies(t) {
  const wT = tRoute(Math.max(t, 0)), wD = dRoute(Math.max(t, 0)), k = gripK(t), dragging = t < E.REL + .4 && t >= 0;
  // the duke first: his right hand is drawn to Tusker's left side; the forearm that results is where Tusker's fist closes
  const hd = world(-.4, -.06, wT.x, wT.z, wT.yaw), pulled = smooth(S.drag - .3, S.drag + .2, t) * k;
  const fear = tremble(t), dBase = idleD(t);
  const lean = t < E.ARRIVE ? -.2 : -.2 * (1 - smooth(E.ARRIVE, E.REL, t)) + .12 * smooth(E.REL - .1, E.REL + .2, t) * (1 - smooth(E.REL + .3, E.REL + .9, t));
  const dq = { ...dBase, lean: (dBase.lean ?? 0) + lean * (dragging ? 1 : 0) + fear.lean, spine: (dBase.spine ?? 0) + fear.spine, tilt: (dBase.tilt ?? 0) + fear.tilt, shrugL: fear.shrugL, shrugR: fear.shrugR, headPitch: (dBase.headPitch ?? 0) + (dragging ? .12 : .05), y: F };
  if (pulled > .01) dq.reachR = [hd[0], F + 1.0, hd[1], pulled];
  const dres = A.resolve(duke, { x: wD.x, z: wD.z, yaw: wD.yaw, y: F }, dq).q;
  act(duke, { x: wD.x, z: wD.z, yaw: wD.yaw, phase: wD.phase, stride: wD.stride, run: wD.run, y: F }, t, dres);
  duke.updateMatrixWorld(true);
  const tq = { ...idleT(t), ...tuskerAxeArm(0), lean: (idleT(t).lean ?? 0) + (t > E.ARRIVE - .2 && t < E.REL + .2 ? .08 : 0), y: F };
  if (k > .01 && t >= 0) { const c = forearmOf(duke); tq.reachL = [c.x, c.y, c.z, k]; }
  const { wristR: _wR, freeR: _fR, ikR: _iR, ...tres } = A.resolve(tusker, { x: wT.x, z: wT.z, yaw: wT.yaw, y: F }, tq).q;   // (the axe's hand is left free of the wrist: the game's axe is then held upright as on the cast page)
  act(tusker, { x: wT.x, z: wT.z, yaw: wT.yaw, phase: wT.phase, stride: wT.stride, run: wT.run, y: F }, t, tres);
  caspianAt(t);
}
// the flash: clip 12's peek: the duke on his barrel at the window, giggling
function flashAt(t) { const w = W2(16.5, 14.5); act(duke, { x: w[0], z: w[1], yaw: 0, y: F + 1 }, t, { ...idleD(t), lean: .1 + .03 * Math.sin(t * 17), y: F + 1 }); }

// ================================================================== faces (S4: the jolt of the brows and eyes, the trembling lip; the duke by the director's own expression pass, as clip 12's)
const DX = (o = {}) => ({ eyeOpen: 1, browY: 0, browTilt: 0, mouthOpen: 0, smile: 0, happy: 0, round: 0, teeth: 0, gazeX: 0, gazeY: 0, tears: 0, ...o });
const FEAR = DX({ eyeOpen: 1.45, browY: -1.3, browTilt: -.55, mouthOpen: .3, smile: -.55, teeth: .15, tears: .35, gazeY: .1 }), JOY = DX({ smile: 1.0, happy: .8, browY: -.3, eyeOpen: .9, mouthOpen: .15 });
const RELIEF = DX({ eyeOpen: .55, browY: .35, browTilt: -.2, mouthOpen: .45, smile: .25, happy: .2, tears: .2 }), ALARM = DX({ eyeOpen: 1.6, browY: -1.6, mouthOpen: .7, smile: -.3, teeth: .3 });
const DKEYS = [[0, FEAR, .1], [E.FLASH, JOY, .02], [E.FLASH + .3, FEAR, .02], [S.wave + 2.7, FEAR, .1], [S.scurry + .1, RELIEF, .35], [E.RUN0, ALARM, .15]];
function dukeExpr(t) {
  let a = DKEYS[0][1];
  for (const [t0, e, ramp] of DKEYS) { if (t < t0) { const u = smooth(t0 - ramp, t0, t), o = {}; for (const key in e) o[key] = a[key] + (e[key] - a[key]) * u; return o; } a = e; }
  return a;
}
const faceActors = { caspian };
const face = faceScript({ cast: faceActors, duration: END, cuts: SHOTS.slice(1).map(s => s.at), opening: { caspian: 'calm' },
  beats: [
    { who: 'caspian', t: S.drag + 1.5, emotion: 'calm', amount: .5, look: () => headOf(duke) },
    { who: 'caspian', t: S.look, emotion: 'contempt', amount: .35, look: () => headOf(duke) },
    { who: 'caspian', t: S.look + 1.6, emotion: 'doubt', amount: .3, look: () => headOf(duke) },
    { who: 'caspian', t: E.LINE2 - .3, emotion: 'resolve', amount: .35, look: () => headOf(duke) },
    { who: 'caspian', t: E.LINE2 + 2.4, emotion: 'smile', amount: .35, look: () => headOf(duke) },
    { who: 'caspian', t: S.scurry, emotion: 'smile', amount: .45, look: () => headOf(duke) },
  ],
  lines: [{ ...LINES[1], emotion: 'calm', amount: .5, after: 'calm' }] });
const ONF = { gate: [], bath: [], street: ['caspian'] };
// Tusker-Khan's piglin face by the director's expression pass (as clip 19's piglins): stern while he drags, a smirk as he lets go, the grin
const TKEYS = [[0, DX({ eyeOpen: .85, browTilt: .4, browY: .05 }), .1], [E.REL, DX({ eyeOpen: .9, browTilt: .2, smile: .4, happy: .2 }), .3], [S.scurry + .2, DX({ eyeOpen: .9, smile: .7, happy: .5, mouthOpen: .2, teeth: .5 }), .4], [E.GRIN - .2, DX({ eyeOpen: .8, smile: 1.7, happy: 1.0, mouthOpen: .75, teeth: 1, browY: -.7, eyeOpen: 1.15, browTilt: .05 }), .3]];
function tuskExpr(t) { let a = TKEYS[0][1]; for (const [t0, e, ramp] of TKEYS) { if (t < t0) { const u = smooth(t0 - ramp, t0, t), o = {}; for (const key in e) o[key] = a[key] + (e[key] - a[key]) * u; return o; } a = e; } return a; }
function applyFaces(t, site) {
  const on = ONF[site]; for (const n of on) faceActors[n].updateMatrixWorld(true);
  const cheat = { toward: stage.camera.position, by: .35 };
  face.apply(t, on, { headShare: .4, cheat }); for (const n of on) if (faceActors[n].head) K.holdHead(faceActors[n].head);
  face.apply(t, on, { headShare: .4, eyesOnly: true, cheat });
}

// ================================================================== the scenes
const lists = { gate: [...riders, ...HOR], street: [caspian, tusker, duke, ...riders, ...HOR], bath: [duke] };
const every = new Set(Object.values(lists).flat());
const directors = Object.fromEntries(Object.keys(lists).map(site => [site, t => {
  NOW = t; dust.update(t);
  for (const o of every) o.visible = false; for (const o of lists[site]) o.visible = true;
  if (site === 'gate') { rideAt(t); sets.setGate(0); }
  else if (site === 'street') { rideAt(t); streetBodies(t); sets.setGate(0); }
  else flashAt(t);
  duke.userData.faceOverride = dukeExpr(t); tusker.userData.faceOverride = tuskExpr(t);
  applyFaces(t, site);
  if (duke.visible) K.holdHead(duke.head);
  if (tusker.visible) K.holdHead(tusker.head, { pitch: [-.3, .6] });
  for (const o of lists[site]) if (o.isObject3D) o.updateMatrixWorld(true);
}]));

// ================================================================== the lenses
const fixed = (pos, look, fov, rate = .01, from = 0) => pushIn(() => ({ pos, look, fov }), { from, rate });
const few = (cam, list) => (t, k) => Camera.fewSharp(cam(t, k), (typeof list === 'function' ? list(t) : list).map(f => (typeof f === 'function' ? f() : f.isVector3 ? f : headOf(f))), { behind: 6 });
const dukeAt = t => dRoute(Math.max(t, 0));
const CAMS = {
  ride: few(fixed(P(58.0, 1.5, -11.0), P(49.0, 2.0, -.5), 42, .004, S.ride), () => riders),
  through: few(fixed(P(38.0, 1.6, 3.0), P(45.5, 1.8, .4), 46, .003, S.through), () => riders),
  drag: few(fixed(P(9.0, 1.55, -2.7), P(17.6, 1.2, 5.0), 32, .004, S.drag), [tusker, duke]),
  fear: few(fixed(P(13.3, 1.62, -3.2), P(15.85, 1.5, .75), 22, .002, S.fear), [duke]),
  flash: few(fixed(P(16.0, 1.5, 11.2), P(16.5, 2.45, 14.3), 26, .01, S.flash), [duke]),
  look: few(fixed(P(13.6, 1.65, 1.9), P(15.9, 1.62, -1.4), 24, .003, S.look), [caspian]),
  wave: few(fixed(P(14.4, 1.7, 2.4), P(15.7, 1.6, -1.4), 32, .003, S.wave), [caspian]),
  scurry: few((t, k) => { const d = dukeAt(t); return { pos: V(W2(0, 0)[0], F + 1.5, W2(0, 3.2)[1]), look: V(W2(8, 0)[0], F + 1.3, W2(0, 1.0)[1]), fov: 44 }; }, [() => headOf(duke)]),
  grin: few(fixed(P(10.9, 2.15, 2.6), P(17.0, 2.2, .8), 34, .004, S.grin), [tusker]),
};
const CLOSE = ['through', 'fear', 'flash', 'look', 'grin', 'wave', 'scurry'];
const shots = SHOTS.map(shot => ({ ...shot, cam: (t, k) => {
  if (stage.camera.near !== .15) { stage.camera.near = .15; stage.camera.updateProjectionMatrix(); }
  const c = CAMS[shot.name](t, k); sets.fill.position.copy(c.pos).add(V(0, .12, 0)); sets.fill.intensity = CLOSE.includes(shot.name) ? 4 : shot.name === 'drag' ? 1.5 : 0; return c; } }));
const rig = createLookRig(stage, { default: 'natural' });
const SUBJ = { ride: [], through: riders, drag: [tusker, duke], fear: [duke], flash: [duke], look: [caspian], wave: [caspian, duke], scurry: [duke], grin: [tusker] };
const litShots = rig.shots(shots.map(sh => ({ ...sh, look: { name: 'natural', time: 'day', sun: sets.SUN, subject: SUBJ[sh.name], sources: [], close: CLOSE.includes(sh.name), exposure: .96 } })));
function overlay() {}

compactCast(cast, { skipHidden: true });
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 424, ...MIX, ...opts });
await director.mount({ shots: litShots, light: s => sets.light(s), directors, soundtrack, wavBase64, overlay, reset() {} });
Object.assign(window.pilot, { cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS, debug: { headOf, F, stage, sets, caspian, tusker, duke, riders, WEDGE, CAMS, face, marks: { mWave } } });
