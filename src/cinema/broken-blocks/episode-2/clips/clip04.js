import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { route } from '../../../cineGait.js';
import * as Camera from '../../../cineCrowdShots.js';
import { framedShot, pushIn, shotKind, twoSharp } from '../../../cineShots.js';
import { faceScript } from '../../../cineFaceAct.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { makeSets, F } from './clip04/sets.js';
import { E, END, FPS, FRAMES, LINES, LABELS, S, SHOTS } from './clip04/timeline.js';
import { MIX, makeSound } from './clip04/sound.js';
import { makeMount } from './clip04/mount.js';
import { makePlot } from './clip04/plot.js';
import { luvaleWorld, luvaleFlash } from './flashes/v2/luvale.js';
import { CAST, buildEntry } from '../castIndex.js';
import * as EC from '../cast.js';
export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX };

// Clip 4 (I.4's first half, "The midnight escape"), the speed process, 2026-12-09. Every moment is its skill's: the lenses camera-shots' (twoSharp on a camera that keeps the two walking in frame, a fixed low
// lens at the puddle), the faces facial-acting's (faceScript: panic, urgency, dryness, fuss), the bodies body-acting's / cineGait's (route: the hurried walks, feet stepping, robeWalking for the long robes; a living
// idle), the arms arm-gestures' (cineGesture.js handOn, the hand on a shoulder: armActingMoves.js 176, `G.handOn(bram, { side: 'R', of: tam, spotSide: 'L', hold: 74, pats: 2 })`, here kept 12 s with no pats:
// Bors's hand is on Haldor's shoulder-sleeve and Galen's on Jasper's shoulder, the steering hand; the pot is held in both arms at the carry, armActingMoves.js 116-119 and 133 (G.hold, CARRY)). Nothing here
// types an arm angle or drives a pose by a loop.
const sets = await makeSets(luvaleWorld());   // (the pocket kit, 2026-12-15: Luvale built in this world for the flash under ga-flee, luF)
const LF = luvaleFlash({ sets, shots: SHOTS, fps: FPS }); sets.sky(LF.pk.sky());
console.info('pocket windows', JSON.stringify(LF.windows.map(w => [w.name, +w.at.toFixed(3), +w.end.toFixed(3)])), 'problems', JSON.stringify(LF.problems));
const { stage, at } = sets;
const V = (x, y, z) => new T.Vector3(x, y, z);
const W2 = (x, z) => { const [wx, , wz] = at(x, 0, z); return [wx, wz]; };
const P = (x, y, z) => V(...at(x, y, z));
const SOUTH = Math.PI, WEST = Math.PI / 2;

// ================================================================== the cast (cast.html's figures, made by the same calls)
const [bors, haldor, galen, jasper] = await Promise.all(['bors', 'haldor', 'galen', 'jasper'].map(id => K.makeFigure(id, { name: id })));
// (rule 15, 2026-12-15: Wylan and the two frontier captains for the `plot` cutaway, made by clip 5's calls: cast.html's figures)
const copy = async (id, make, name) => { const entry = { ...CAST.find(e => e.id === id), make }; const { figure } = await buildEntry(entry); figure.name = name; return figure; };
const [wylan, cap0, cap1] = await Promise.all([K.makeFigure('wylan', { name: 'wylan' }), copy('frontierCaptain0', () => EC.frontierCaptain(0), 'cap0'), copy('frontierCaptain0', () => EC.frontierCaptain(1), 'cap1')]);
K.robeWalking(galen); K.robeWalking(jasper);
for (const f of [bors, haldor, galen, jasper]) for (const k of ['sword', 'weapon', 'bow', 'shield', 'mace']) if (f.props?.[k]) f.props[k].visible = false; // (only what the story puts in their hands: the pot, in Jasper's; the sword and shield are not drawn or carried in a flight, the bow is borrowed in I.6; INVENTIONS I4-2)
const cast = [bors, haldor, galen, jasper, wylan, cap0, cap1];
const story = { id: 'broken-blocks-2-clip04', subsEndAtCut: true, title: '临淄', englishTitle: 'The midnight escape', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: S.bors1 + 1.0, duration: END, fps: FPS, lines: LINES, labels: LABELS };
const director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const upper = p => { const { footL, footR, hips, x, z, yaw, phase, stride, ...rest } = p; return rest; };
const REST = A.addPose(A.POSES.restStand, { lean: .05, spine: .05, headPitch: .03 });
const live = (seed, energy = .05) => { const i = A.idle(seed, { base: REST, energy, kinds: ['adjust', 'glance'] }); return t => upper(i(t)); };
const idle = { bors: live(51, .05), haldor: live(52, .2), galen: live(53, .04), jasper: live(54, .15) };
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };
const handOf = (f, side = 'R') => { f.updateMatrixWorld(true); return f['hand' + side].localToWorld(V(0, -.12, .05)); };
const CARRY = [.02, -.5, .5]; // (armActingMoves.js: CARRY = [.02, -.5, .5])
const qy = y => new T.Quaternion().setFromAxisAngle(V(0, 1, 0), y);

// ================================================================== the routes (cineGait route: each key [t, x, z, { yaw }]; the legs step at the pace, accelerating from rest, turning at the corners)
// Room on the paths (film/README.md guideline 2): the two pairs start 4.5 m apart and go opposite ways; each pair walks 1.2 m apart (shoulder to shoulder 0.4 m clear); the nearest lamp post to Bors's lane is 3.2 m
// off (x -36, z 56: his lane stops at z 54); the puddle (x -60..-57, z 32..34) is 1.1 m from Jasper's lane and 2.3 m from Galen's.
const paced = (t0, pts, speed, yaw) => { let t = t0; return pts.map((p, i) => { if (i) t += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) / speed; return i ? [t, ...W2(...p)] : [t, ...W2(...p), { yaw }]; }); };
const SA = 2.0, SB = 1.7;
const RA = { bors: route(paced(E.A_GO, [[-40.2, 34], [-40.2, 54]], SA, SOUTH), { leg: bors }), haldor: route(paced(E.A_GO, [[-39.6, 33.55], [-39.6, 53.55]], SA, SOUTH), { leg: haldor }) }; // (Haldor at Bors's left, .6 m off and half a step behind him)
const JP = [[-44.5, 32.8], [-53, 32.8], [-56, 30.9], [-61, 30.9], [-64, 32.8], [-76, 32.8]], GP = JP.map(([x, z]) => [x + .5, z - .85]); // (Galen on Jasper's far side and a little behind: the puddle's lens sees both)
const RB = { jasper: route(paced(E.B_GO, JP, SB, WEST), { leg: jasper }), galen: route(paced(E.B_GO, GP, SB, WEST), { leg: galen }) };

// ================================================================== the arms: Bors's left hand on Haldor's shoulder-sleeve (handOn, kept), Galen's left on Jasper's right shoulder; the prince hugs the pot (the carry, held)
const pBo = G.perform(bors), pGa = G.perform(galen), pJa = G.perform(jasper), pHa = G.perform(haldor);
const mHand = pGa.add(E.B_GO - .5, G.handOn(galen, { side: 'L', of: jasper, spotSide: 'R', hold: 400, pats: 0, lean: .03 }));
G.hold(pJa, 0, 'R', { arm: CARRY }); G.hold(pJa, 0, 'L', { arm: CARRY });
// the hand answered: ARM G18 (armActingMoves.js 177, G.pressed on the receiver at the hand's landing: the shoulder dips and comes back; the skills-fix round, 2026-12-14)
pJa.add(E.B_GO - .5, G.pressed(jasper, { side: 'R', at: [(mHand.on - (E.B_GO - .5)) * FPS] }));
// Bors's grab: BODY_ACTING S11's grab (bodyActingMoves.js 489-499; its beat at 509; the hold at 528-530), copied with its numbers: the hand out at full stretch to the other man's arm (wind-up 2
// frames, out in 4, held 4, settle 8), and from the arrival the fist held there by IK (`reachL: [x, y, z, k]` with the test's 2-frame ramp, gripOn), here Haldor's upper arm; then he steps off
// with him (E.A_GO). (The skills-fix round, 2026-12-14: before, the hand was on the arm by IK from frame 0 and no grab was ever seen.)
const smoothT = (a, b, x) => T.MathUtils.smoothstep(x, a, b);
const armPoint = () => { haldor.updateMatrixWorld(true); const a = haldor.armR.getWorldPosition(V(0, 0, 0)), f = haldor.foreR.getWorldPosition(V(0, 0, 0)), b = bors.armL.getWorldPosition(V(0, 0, 0)); const p = a.lerp(f, .45); return p.addScaledVector(b.sub(p).setY(0).normalize(), .07); };
const withReach = (body, o) => ({ ...body, ...A.reach(bors, body, { side: 'L', blade: null, ...o }) });
// (the lean and twist are set, not added: REST stands with a lean and twist of its own, and S11's are over a ready stance of lean .02; the hold before and after is the speed build's, lean .1, twist -.12)
const HOLD = t => ({ ...idle.bors(t), lean: .1, twist: -.12 }), R0 = { ...REST, lean: .1, twist: -.12 };
const GRAB_WIND = withReach({ ...R0, lean: .1, twist: .1 }, { toward: [-.25, -.4, .8], extend: .58 }), GRAB = withReach({ ...R0, lean: .22, twist: -.3, headPitch: (REST.headPitch ?? 0) - .04 }, { toward: [-.9, -.25, -.05], extend: .97 });
const grab = A.act(bors, { base: HOLD, beats: [{ name: 'the grab', at: E.GRAB, wind: GRAB_WIND, hit: GRAB, anticipation: 2, top: 0, strike: 4, hold: 4, settle: 8, over: 0, sink: 0, reach: 'L', then: HOLD }] });
const gripOn = t => smoothT(E.GRAB - 1 / FPS, E.GRAB + 1 / FPS, t);   // (bodyActingMoves.js 499)
const gripBors = { pose: (t, w, q) => { const p = { ...q, ...upper(grab(t)) }, k = gripOn(t); if (k > .001) { const c = armPoint(); p.reachL = [c.x, c.y, c.z, k]; } return p; } };
const pullHaldor = { pose: (t, w, q) => ({ ...q, lean: -.2 * smoothT(E.GRAB, E.A_GO + .25, t), headPitch: -.05 }) }; // (dragged: once he is held, his body leans back against the pull, his feet still step)
const walker = (fig, route_, perf, id) => t => { const w = route_(t); let q = perf.pose(t, w, { ...idle[id](t), y: F });
  if (q.reachL) { const { footL, footR, hips, reachL, ...armsQ } = q, r = A.resolve(fig, { x: w.x, z: w.z, yaw: w.yaw, y: F }, { ...armsQ, reachL }); q = { ...armsQ, footL, footR, hips, ikL: r.q.ikL }; } // (the reach solved as A.resolve does it, the legs left to the gait)
  act(fig, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0, y: F }, t, q); return w; };
const walk = { bors: walker(bors, RA.bors, gripBors, 'bors'), haldor: walker(haldor, RA.haldor, pullHaldor, 'haldor'), galen: walker(galen, RB.galen, pGa, 'galen'), jasper: walker(jasper, RB.jasper, pJa, 'jasper') };
const MT = makeMount({ scene: stage.scene, act, at, F, bors, haldor, S0: S.mount, atB: E.MOUNT_B, atH: E.MOUNT_H });   // (B-28: the quick mount and the gallop start, clip04/mount.js)
const PL = makePlot({ act, at, F, wylan, cap0, cap1, S0: S.plot, len: 1.5, REST, upper });   // (rule 15: the cutaway under "rebellion is already at the gate", clip04/plot.js)
const bodies = t => { walk.haldor(t); walk.bors(t); walk.jasper(t); walk.galen(t); }; // (the gripped man first: the hand goes to where his arm is)

// ================================================================== the pot in the prince's arms
function things(t) {
  const pot = sets.pot; pot.visible = true;
  pot.position.copy(handOf(jasper, 'R').lerp(handOf(jasper, 'L'), .5)); pot.position.y += .02; pot.quaternion.copy(qy(jasper.rotation.y));
}

// ================================================================== faces (facial-acting: panic, urgency, dryness, fuss)
const actors = { bors, haldor, galen, jasper, wylan, cap0, cap1 };
const BACK = () => P(-28, 8, 32);
const face = faceScript({ cast: actors, duration: END, cuts: SHOTS.slice(1).map(s => s.at),
  opening: { bors: 'resolve', haldor: 'fear', galen: 'neutral', jasper: 'doubt', wylan: 'contempt', cap0: 'resolve', cap1: 'resolve' },
  beats: [
    { who: 'haldor', t: .5, emotion: 'alarm', amount: .8, look: BACK },
    { who: 'haldor', t: 3.0, emotion: 'fear', amount: .75, look: () => headOf(bors) },
    { who: 'haldor', t: 6.0, emotion: 'alarm', amount: .7, look: BACK },
    { who: 'haldor', t: 9.0, emotion: 'grief', amount: .6, look: () => headOf(bors) },
    { who: 'bors', t: E.GA - .3, emotion: 'resolve', amount: .6, look: () => P(-40, 5.6, 56) },
    { who: 'jasper', t: 2.0, emotion: 'doubt', amount: .6, look: () => headOf(galen) },
    { who: 'jasper', t: E.B_GO + 1.5, emotion: 'fear', amount: .45, look: () => headOf(galen) },
    { who: 'jasper', t: E.PUDDLE - 1.2, emotion: 'alarm', amount: .6, look: () => P(-58.5, 4.2, 33) },
    { who: 'jasper', t: E.PUDDLE + 1.4, emotion: 'grief', amount: .45, look: () => headOf(galen) },
    { who: 'galen', t: E.B_GO, emotion: 'contempt', amount: .3, look: () => headOf(jasper) },
    { who: 'galen', t: E.PUDDLE, emotion: 'contempt', amount: .4, look: () => P(-58.5, 4.2, 33) },
    { who: 'galen', t: E.GA + 4.5, emotion: 'resolve', amount: .5, look: () => P(-70, 5.5, 31) },
    { who: 'bors', t: S.mount - .2, emotion: 'resolve', amount: .7, look: () => P(-130, 5.8, 36) },   // (B-28: the mount: Bors set on the gate, Haldor afraid to the last)
    { who: 'haldor', t: S.mount - .2, emotion: 'fear', amount: .7, look: () => P(-130, 5.8, 36) },
    { who: 'haldor', t: E.MOUNT_H + .3, emotion: 'alarm', amount: .6, look: () => P(-140, 6.2, 36) },
    // (rule 15: the plotters' faces, FACIAL S5: each held on what he watches, the hall's door; Wylan's sneer, the captains hard)
    { who: 'wylan', t: S.plot - .3, emotion: 'contempt', amount: .65, look: () => P(-18, 7.65, 32) },
    { who: 'cap0', t: S.plot - .3, emotion: 'resolve', amount: .7, look: () => P(-18, 7.65, 32) },
    { who: 'cap1', t: S.plot - .3, emotion: 'resolve', amount: .55, look: () => P(-18, 7.65, 32) },
    { who: 'wylan', t: S.plot + .7, emotion: 'smile', amount: .35, look: () => P(-18, 7.65, 32) },
  ],
  lines: [{ ...LINES[0], to: 'haldor', emotion: 'fury', amount: .45, after: 'resolve' }, { ...LINES[1], to: 'jasper', emotion: 'contempt', amount: .35, after: 'resolve' }] });
const FACES = { luF: [], plot: ['wylan', 'cap0', 'cap1'], plaza: ['bors', 'haldor', 'galen', 'jasper'], bors1: ['bors', 'haldor'], bors2: ['bors', 'haldor'], galen1: ['galen', 'jasper'], puddle: ['galen', 'jasper'], galen2: ['galen', 'jasper'], mount: ['bors', 'haldor'] };
// (the skills-fix round's tilt follow-up, 2026-12-14: a head's roll held within 10 degrees, the rule clips 15 and 16 keep by clamping the head's own roll. Here the roll that is held is
//  the eye line's against the horizontal, so a roll the neck or the body carries (a sprawl, a lunge, a recoil) is held too: the head's own roll is turned back by what is over.)
const ROLL_MAX = 10 * Math.PI / 180, _hr = new T.Vector3(), _hq = new T.Quaternion();
const eyeRoll = h => { _hr.set(1, 0, 0).applyQuaternion(h.getWorldQuaternion(_hq)); return Math.asin(Math.max(-1, Math.min(1, _hr.y))); };
function holdRoll(h) { for (let i = 0; i < 3; i++) { const r = eyeRoll(h), over = r - Math.max(-ROLL_MAX, Math.min(ROLL_MAX, r)); if (Math.abs(over) < .003) return; const z0 = h.rotation.z; h.rotation.z = z0 - over; if (Math.abs(eyeRoll(h)) > Math.abs(r)) h.rotation.z = z0 + over; } }
function applyFaces(t, names) { const on = names.filter(n => actors[n].visible); for (const n of on) actors[n].updateMatrixWorld(true); face.apply(t, on, { headShare: .22 }); for (const n of on) if (actors[n].head) holdRoll(actors[n].head); }

// ================================================================== the scene, shot by shot
const shotAt = t => SHOTS.findLast(s => t >= s.at - 1e-6) ?? SHOTS[0];
function pose(name, t) { bodies(t); things(t); const gone = t > S.galen1; bors.visible = haldor.visible = !gone; if (name === 'mount') MT.pose(t); else MT.off(); if (name === 'plot') PL.pose(t); else PL.off(); }   // (B-28: in mount the two are posed on the parade square by clip04/mount.js) // (past the plaza's shot the pair are out of every frame, off south: hidden so none is cut by an edge)
const directors = { keep: t => { LF.pk.sync(t); const n = shotAt(t).name; pose(n, t); applyFaces(t, FACES[n] ?? []); } };

// ================================================================== the lenses: the camera skill's own calls (CAMERA_SHOTS; the pattern clips 12 and 16 now use; the skills-fix round, 2026-12-14)
// framedShot / frameFor with a shotKind, solved on the figures as the film poses them (cineShots.js 145, 197). A pair walking: a key every 7 frames, even between (cameraShotsFilm.js 328, the runner's
// close-up), so the lens goes with them; a hold: pushIn. One subject: the look rig's lens on the face (cineLook.js 1047-1059); two: twoSharp (cineShots.js 486); four: fewSharp (cineCrowdShots.js 94).
// No `fixed`, `chase` or f/8 `deep` on a figure any more.
const lazy = make => { let c = null; return (t, k) => { if (!c) { c = make(); pose(shotAt(t).name, t); } return c(t, k); }; };
const LENSES = [];
const framed = (what, subject, keys, { from = 0, rate = .08, arc = 0, ease = true } = {}) => lazy(() => {
  const c = framedShot({ pose: t => pose('x', t), subject, keys, ease });
  LENSES.push({ what, keys: c.keys.map(q => ({ t: +q.of.toFixed(2), pos: q.c.pos.toArray().map(v => +v.toFixed(2)), size: +q.c.fit.size.toFixed(2), dist: +q.c.fit.dist.toFixed(2), short: q.c.fit.short })) });
  console.info('clip04 lens', what, JSON.stringify(LENSES.at(-1).keys.filter((q, i, a) => i === 0 || i === a.length - 1)));
  return rate || arc ? pushIn(c, { from, rate, arc }) : c;
});
const few = (cam, list, o = { behind: 6 }) => (t, k) => Camera.fewSharp(cam(t, k), list.map(f => (f.isVector3 ? f : headOf(f))), o);
const walkKeys = (t0, len, o) => Array.from({ length: Math.ceil(len * FPS / 7) + 1 }, (_, i) => ({ t: t0 + i * 7 / FPS, ...o }));
const PUDDLE = [P(-60, F, 32), P(-57, F, 34)];
// (parity round, 2026-12-15) FACIAL_ACTING S3a/S3b's over-the-shoulder singles (facialActingFilm.js 282-286: fov 27-28, the lens behind the other at eye height, looking at
// the face's eyes a little under, the other's head soft at the edge; 'he listens' goes in .25 m). Walking side by side, the face looks at the other: the lens on the line through the other's
// head, 15 degrees toward their way and .3 m to that side (the test's .2), so the other's head is soft at the edge (first build: 45 degrees put the lens in front, the face in profile). The lens's ground point from the roots (no bob); its height the eyes' at the start.
const otsCam = (name, X, Y, t0, len, { D0 = 2.6, D1 = 2.6, a = 15, side = .3, fov = 27, dy = -.06 } = {}) => lazy(() => {
  pose(name, t0); const p0 = X.position.clone(); pose(name, t0 + len); const fwd = X.position.clone().sub(p0).setY(0).normalize(); let y0 = null;
  return t => { pose(name, t); const xe = headOf(X), d = Y.position.clone().sub(X.position).setY(0).normalize(), r = a * Math.PI / 180, u = d.multiplyScalar(Math.cos(r)).addScaledVector(fwd, Math.sin(r)).normalize(), w = V(-u.z, 0, u.x).multiplyScalar(Math.sign(fwd.dot(V(-u.z, 0, u.x))) * side),
    k = Math.min(1, Math.max(0, (t - t0) / len)), D = D0 + (D1 - D0) * k; y0 ??= xe.y + .14;   // (headOf is the head's middle: the eyes are .14 over it)
    return { pos: V(X.position.x + u.x * D + w.x, y0, X.position.z + u.z * D + w.z), look: V(xe.x, y0 + dy, xe.z), fov, roll: 0 }; };
});
const CAMS = {
  // plaza: a framed wide that turns (CAMERA section 20): framedShot on Bors and Haldor with the second pair inside (`also`), from the street's south-east, pushed in and turning 4 degrees a second
  plaza: few(framed('plaza', [bors, haldor], [{ t: 1.6, ...shotKind('free'), size: .42, height: 3.0, fov: 45, side: -45, also: [galen, jasper] }], { from: S.plaza, rate: .05, arc: 4 }), [bors, haldor, galen, jasper]),
  // bors1, bors2: from Haldor's side (the pair's left), so his face clears Bors's head and the grip between them is in the picture; the second more side-on
  // plot (rule 15, 2026-12-15): CAMERA S1's `watch` (clip04/plot.js), the rack focus from Wylan to the first captain
  plot: lazy(PL.camMake),
  // bors1, bors2 (parity round): FACIAL S3a 'she speaks' on Bors past Haldor's head, then S3b 'he listens' on Haldor past Bors's (his caption on his face)
  bors1: otsCam('bors1', bors, haldor, S.bors1, S.bors2 - S.bors1, { D0: 2.7, D1: 2.6, a: 75, fov: 27, dy: -.06 }),   // (Bors leads, Haldor dragged a step behind: the line to him is behind Bors, so the lens stands ahead, 15 degrees off their way, Haldor soft over his shoulder)
  bors2: otsCam('bors2', haldor, bors, S.bors2, S.galen1 - S.bors2, { D0: 2.5, D1: 2.3, a: 100, side: 0, fov: 28, dy: -.1 }),   // (B-49: at 15 degrees Bors's head, leading, stood between the lens and Haldor's face: the picture showed Bors's, soft; 50 puts Bors at the frame's edge, Haldor's eyes clear)
  galen1: twoSharp(framed('galen1', [galen, jasper], walkKeys(S.galen1, 3.8, { ...shotKind('twoShot'), size: 1.0, height: 'chest', fov: 40, side: -22 }), { rate: 0, ease: false }), galen, jasper),
  // puddle: framedShot on the two with the puddle inside (`also`), a key as they come to it and one as they are round it, from ahead on Galen's side (from Jasper's side Galen was behind him); pushed in
  puddle: twoSharp(framed('puddle', [galen, jasper], [-.8, 1.2].map(d => ({ t: E.PUDDLE + d, ...shotKind('free'), size: .65, height: 'chest', fov: 42, side: 35, also: PUDDLE })), { from: S.puddle, rate: .04 }), galen, jasper),
  // galen2: the prince and his pot, close, going with him
  galen2: framed('galen2', jasper, walkKeys(S.galen2, 2.0, { ...shotKind('closeUp'), size: 1.3, height: 'chest', tilt: 0, side: -25 }), { rate: 0, ease: false }),
  // mount (B-28): HORSE_RIDING's hurry lens (clip04/mount.js), both sharp
  mount: twoSharp(MT.cam, bors, haldor),
  luF: LF.cam,   // (CAMERA S12's flash, the montage's wide, pushed 30% a second: clips/flashes/v2/luvale.js)
};
const shots = SHOTS.map(shot => ({ ...shot, cam: CAMS[shot.name] }));

// ---- the light: episode 1's siege night (the moon the key), cinematic-look's natural over it, the lamps declared as its sources; each shot names its subject
const SUBJECT = { luF: null, plot: [wylan, cap0], plaza: [bors, haldor, galen, jasper], bors1: bors, bors2: haldor, galen1: [galen, jasper], puddle: [galen, jasper], galen2: jasper, mount: [bors, haldor] };
const litShots = sets.night.rig.shots(shots.map(sh => ({ ...sh, look: sh.name === 'luF' ? LF.look() : sets.night.look({ subject: SUBJECT[sh.name], close: sh.name !== 'plaza' && sh.name !== 'mount' && sh.name !== 'puddle' }) })));

compactCast(cast, { skipHidden: true });
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 404, ...MIX, ...opts });
K.glareGuard(stage, { mount: { exposure: 1.5 } });   // (parity round: the hurry test is a day scene; at night the black horse was lost on the dark wall: the lens opened up for the mount)
await director.mount({ shots: litShots, light: LF.pk.light((site, t) => sets.light(site, t)), directors, soundtrack, wavBase64, reset() {} });
Object.assign(window.pilot, { solidsAllow: [{ a: 'bors', b: 'haldor', from: 0, to: S.galen1, why: 'Bors grips Haldor by the upper arm (S11 grab) and drags him' }, { a: 'galen', b: 'jasper', from: 0, to: END, why: 'Galen steers Jasper by the shoulder' }], cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS, debug: { stage, sets, bors, haldor, galen, jasper, pBo, pGa, pJa, handOf, headOf, RA, RB, grab, LENSES } });
