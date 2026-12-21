import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector, whipCam } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { route, timed } from '../../../cineGait.js';
import * as Camera from '../../../cineCrowdShots.js';
import { framedShot, pushIn, shotKind, twoSharp, travelCam } from '../../../cineShots.js';
import { faceScript } from '../../../cineFaceAct.js';
import { createLookRig } from '../../../cineLook.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import { CAST, buildEntry } from '../castIndex.js';
import * as EC from '../cast.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { makeSets, STACKS, DOOR, CHEST } from './clip02/sets.js';
import { E, END, FPS, FRAMES, LINES, LABELS, S, SHOTS } from './clip02/timeline.js';
import { MIX, makeSound } from './clip02/sound.js';
import { flashCast, flashScenes } from './clip02/flash.js';
export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX };

// Clip 2 (I.2, "Florin steps down"), the speed process, 2026-12-09. Every moment is its skill's: the lenses camera-shots' (frameFor and shotKind('closeUp'), twoSharp, pushIn; the dolly along the porters is
// CAMERA S2's: truck(framedShot(... shotKind('lineUp')), { across })), the faces facial-acting's (faceScript: S3 the dialogue, the listener's own beat), the bodies body-acting's (route walks and a run, a living idle),
// the arms arm-gestures' (armActingMoves.js Act IV: give and take of the scroll, 116-119; Act VI: toss and flight, 135-142; Act VII/VIII: punch; putDown for the porters' chests with the test's CARRY),
// the light cinematic-look's natural at noon. Nothing here types an arm angle or drives a pose by a loop.
const sets = await makeSets();
const { stage, scene, at, F } = sets;
const { PI } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const yawTo = (from, to) => Math.atan2(-(to[0] - from[0]), -(to[1] - from[1]));
const P = (x, y, z) => V(...at(x, y, z));
const W2 = (x, z) => { const [wx, , wz] = at(x, 0, z); return [wx, wz]; };
const M = (x, z, yaw, y = F) => ({ ...(([wx, wz]) => ({ x: wx, z: wz }))(W2(x, z)), yaw, y });
const WEST = PI / 2, SOUTH = PI, NORTH = 0, EAST = -PI / 2;

// ================================================================== the cast (cast.html's figures, made by the same calls)
// (the porters: FACIAL S5, extras of one rank do not share a face: the cast's courier(k) for k 0-2, built by clip 3's `copy` (clip03.js 36); the skills-fix round, 2026-12-14)
const copy = async (id, make, name) => { const entry = { ...CAST.find(e => e.id === id), make }; const { figure } = await buildEntry(entry); figure.name = name; return figure; };
const [florin, clerk, xander, ...porters] = await Promise.all([
  K.makeFigure('florinSilk', { name: 'florin' }), K.makeFigure('qiScholar1', { name: 'clerk' }), K.makeFigure('xander', { name: 'xander' }),
  ...[0, 1, 2].map(k => copy('courier0', () => EC.courier(k), `porter${k + 1}`)),
]);
K.robeWalking(florin); K.robeWalking(clerk);
if (clerk.props.scroll) clerk.props.scroll.visible = false; // (the cast's own scroll in his left hand: the levy scroll of this clip is the game's paper, in his right fist and then Florin's)
const FC = await flashCast();   // (B-28: Florin in his nightclothes, his pig and carrot: the flashes, clip02/flash.js)
const cast = [florin, clerk, xander, ...porters, ...FC.list];
const story = { id: 'broken-blocks-2-clip02', subsEndAtCut: true, title: '临淄', englishTitle: 'Florin steps down', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: S.steps + 1.0, duration: END, fps: FPS, lines: LINES, labels: LABELS };
const director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const upper = p => { const { footL, footR, hips, x, z, yaw, phase, stride, ...rest } = p; return rest; };
const REST = A.addPose(A.POSES.restStand, { lean: .05, spine: .05, headPitch: .03 });
const live = (seed, energy = .05) => { const i = A.idle(seed, { base: REST, energy, kinds: ['adjust', 'glance'] }); return t => upper(i(t)); };
const idle = { florin: live(71, .05), clerk: live(72, .22), xander: live(73, .04), p1: live(74), p2: live(75), p3: live(76) };
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };
const FL = flashScenes({ cast: FC, scene, place: at }, { beacon: S.beacon, pig: S.pig, pigFace: S.pigFace }), FLASH = FL.shots;
const handOf = (f, side = 'R') => { f.updateMatrixWorld(true); return f['hand' + side].localToWorld(V(0, -.12, .05)); };
const CARRY = [.02, -.5, .5]; // (armActingMoves.js: CARRY = [.02, -.5, .5], where a hand carries a thing)
const qy = y => new T.Quaternion().setFromAxisAngle(V(0, 1, 0), y);
const smooth = (a, b, x) => T.MathUtils.smoothstep(x, a, b);

// ================================================================== the clerk: sprints from the pier along the quay to Florin (route at a run), scroll in his fist; hands it over (give, Act IV)
const FQ = [99.6, 64.4], CQ = [99.6, 62.3], CQ_NEAR = [99.6, 63.1], CQ_OFF = [99.6, 59.9]; // (2.1 m apart to talk; 1.3 m for the hand-over; then the clerk steps back and off)
const RC = route([...timed(E.RUN, E.ARRIVE, [[107, 47], [104.4, 47], [101.2, 47.8], [99.6, 51], CQ].map(p => W2(...p)), { yaw: SOUTH }),
  [E.GIVE - .9, ...W2(...CQ)], [E.GIVE - .15, ...W2(...CQ_NEAR)], [E.GIVE + 1.4, ...W2(...CQ_NEAR), { back: true }], [E.GIVE + 2.2, ...W2(...CQ)], [11.0, ...W2(...CQ), { back: true }], [12.3, ...W2(...CQ_OFF), { yaw: SOUTH }]], { leg: clerk });
const MEET = P(99.6, F + 1.2, 63.75);
const pC = G.perform(clerk);
G.hold(pC, 0, 'R', { arm: CARRY });
const mGive = pC.add(E.GIVE, G.give(clerk, { side: 'R', to: MEET, from: { arm: CARRY }, turn: 0, lean: .03, look: () => headOf(florin), lookAmt: .6 }));
function clerkAct(t) {
  const w = RC(t);
  const q = pC.pose(t, w, { ...idle.clerk(t), y: F });
  act(clerk, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0, y: F }, t, q);
}

// ================================================================== Florin: stands on the quay facing the city; takes the scroll (take), reads, lets it go, tosses the crown (toss), then at his villa gate shuts the iron door (punch)
const SPOT = M(FQ[0], FQ[1], WEST);
const pF = G.perform(florin);
G.hold(pF, 0, 'L', { arm: CARRY });                                                // (Goldport's crown in his left hand)
const mTake = pF.add(mGive.taken - 16 / FPS, G.take(florin, { side: 'R', at: MEET, off: [.21, 0, -.03], carry: CARRY, lean: .03, turn: 0, look: () => headOf(clerk) }));   // (.21 m beside the clerk's fist, not .15: there the two fists stood 6 cm in each other at 0:07.2-0:07.6, the scout's INTO, B-37)
const mLet = pF.add(E.LET_GO, G.toRest(florin, { side: 'R', from: { arm: CARRY }, frames: 13 }));
const AIM = P(FQ[0] - 3.2, F + 2.3, FQ[1]);
const mToss = pF.add(E.TOSS, G.toss(florin, { side: 'L', at: AIM, from: { arm: CARRY } }));
const REL = mToss.release;                                                          // (the crown leaves the hand)
// the slam: BODY_ACTING S11's straight-arm shove (bodyActingMoves.js 480-487; its beat at 508), copied with its numbers: the palm drawn back to his ribs, the elbow folded behind it, then a lunge
// onto the left foot with the arm driven out straight (folded 120 degrees to 5 in 3 frames), the other arm thrown back the other way; anticipation 6, top 1, strike 3, hold 6, settle 5.
// (the skills-fix round, 2026-12-14: it was G.punch, a fist blow, with no stance under it.) He stands inside the villa north of the open leaf (it lies along the doorway's north jamb, swung into
// the room) and shoves its free end south: it swings shut away from him, into the doorway. The test's sword arm (carryArm) is his empty right hand here, thrown back by A.reach the same way.
const fwdP = p => ({ ...p, headYaw: (p.headYaw ?? 0) * .3 }), bodyOf = ({ armL, armR, elbowL, elbowR, wristL, wristR, ...b }) => b;   // (bodyActingMoves.js 399-400)
const reachOf = (body, L, R) => { const q = { ...body, ...A.reach(florin, body, { side: 'R', blade: null, ...R }) }; return { ...q, ...A.reach(florin, q, { side: 'L', blade: null, ...L }) }; };
const READY_B = bodyOf(A.addPose(fwdP(A.POSES.ready), { lean: .02 }));
const PUSH_BACK = reachOf(A.addPose(READY_B, { hips: [0, -.04, .07], lean: -.05, twist: .3 }), { toward: [-.3, -.45, .55], extend: .5 }, { toward: [.45, -1, -.1], extend: .78 });
const LUNGE_B = A.addPose(bodyOf(A.mirrorPose(A.POSES.lunge)), { headYaw: .2 });
const PUSH = reachOf(LUNGE_B, { toward: [0, -.03, 1], extend: 1 }, { toward: [.5, -.85, -.5], extend: .97 });
const gateIdle = A.idle(77, { base: REST, energy: .05, kinds: ['adjust', 'glance'] });
const shove = A.act(florin, { base: gateIdle, beats: [{ name: 'the shove', at: E.SLAM, wind: PUSH_BACK, hit: PUSH, anticipation: 6, top: 1, strike: 3, hold: 6, settle: 5, over: .02, sink: .02, reach: 'L' }] });
const playAt = (fig, mark, p, t) => { const r = A.resolve(fig, mark, p); act(fig, { x: r.x, z: r.z, yaw: r.yaw, y: F }, t, { ...r.q, y: F }); }; // (as clip 5's play)
// his mark: measured so his palm, at full stretch in the lunge, is on the leaf's north face by its free end (the test's aheadOf, bodyActingMoves.js 402)
const LEAF_PUSH = P(DOOR.x + 2.6, F + 1.3, DOOR.hinge - .12);
const GATE = (() => { playAt(florin, { x: 0, z: 0, yaw: 0, y: F }, PUSH, 0); florin.updateMatrixWorld(true); const h = florin.handL.getWorldPosition(V(0, 0, 0)); return { x: LEAF_PUSH.x + h.x, z: LEAF_PUSH.z + h.z, yaw: SOUTH, y: F }; })(); // (facing south the offset turns round: x and z change sign)
function florinAct(t) {
  if (t >= S.porters) { playAt(florin, GATE, shove(t), t); return; }
  const q = pF.pose(t, SPOT, { ...idle.florin(t), y: F });
  act(florin, { x: SPOT.x, z: SPOT.z, yaw: SPOT.yaw, phase: 0, stride: 0, y: F }, t, q);
}

// ================================================================== Xander on the palace steps' top: the crown lands at his feet (no arm move: the story gives him none)
const XM = M(27.7, 32.0, EAST, 6);
xander.props.crown.visible = false;
function xanderAct(t) { const q = idle.xander(t); act(xander, { x: XM.x, z: XM.z, yaw: XM.yaw, phase: 0, stride: 0, y: 6 }, t, q); }

// ================================================================== the porters: in file along the quay with a chest each (both arms at the carry), then in at the gate, each chest set down on its stack (putDown, each arm)
const FILE = [24, 21.1, 18.2];
const STAND = [[90.2, 80.4], [88.8, 80.4], [87.4, 80.4]];
const SPEED = 1.45, SPAN = S.gate * SPEED;
const Q1 = FILE.map((z0, i) => route(timed(0, S.gate, [[101.2, z0], [101.2, z0 + SPAN]].map(p => W2(...p)), { yaw: SOUTH }), { leg: porters[i], accel: .01 }));
const pathIn = i => [[83.2, 72.5], [83.2, 79.2], [86.8, 79.2], [STAND[i][0], 79.2], STAND[i]];
const lenOf = pts => pts.slice(1).reduce((s, p, k) => s + Math.hypot(p[0] - pts[k][0], p[1] - pts[k][1]), 0);
const Q2 = STAND.map((st, i) => { const pts = pathIn(i), arrive = E.DOWN[i] - .5 - .3; return route(timed(arrive - lenOf(pts) / SPEED, arrive, pts.map(p => W2(...p)), { yaw: SOUTH }), { leg: porters[i], accel: .01 }); });
const pP = porters.map(p => G.perform(p));
const right = yaw => [Math.cos(yaw), -Math.sin(yaw)];
const TOPS = STAND.map((st, i) => [P(STACKS[i][0] - .1, F + CHEST.h * 1.5 + .05, STACKS[i][1] - .2), P(STACKS[i][0] + .1, F + CHEST.h * 1.5 + .05, STACKS[i][1] - .2)]); // (right hand, left hand; porters face south, their right is west)
const mDown = pP.map((P_, i) => {
  G.hold(P_, 0, 'R', { arm: CARRY }); G.hold(P_, 0, 'L', { arm: CARRY });
  const t0 = E.DOWN[i] - .5, a = P_.add(t0, G.putDown(porters[i], { side: 'R', at: TOPS[i][0], from: { arm: CARRY }, lean: .06 }));
  P_.add(t0, G.putDown(porters[i], { side: 'L', at: TOPS[i][1], from: { arm: CARRY }, lean: .06 })); return a;
});
function portersAct(t) {
  porters.forEach((p, i) => {
    const arrive = E.DOWN[i] - .5 - .3, w = t < S.gate ? Q1[i](t) : t < arrive ? Q2[i](t) : M(STAND[i][0], STAND[i][1], SOUTH);
    const q = pP[i].pose(t, w, { ...idle['p' + (i + 1)](t), y: F });
    act(p, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0, y: F }, t, q);
  });
}

// ================================================================== the things: the scroll (clerk's fist, Florin's, falling), the crown (Florin's left hand, in the air, on the steps), the chests, the iron door's leaf
const LAND_AT = P(29.3, 5.5 + .1, 32.4), STEPS_FROM = P(42.0, 9.6, 30.2);
const crown = new T.Group(); scene.add(crown);
{ const cm = xander.props.crown.clone(true); cm.position.set(0, 0, 0); cm.rotation.set(0, 0, 0); cm.visible = true; cm.scale.copy(xander.props.crown.getWorldScale(V(0, 0, 0))); crown.add(cm); }
let outFlight = null, inFlight = null, ground = null, startHand = null;
function prepFlights() {
  bodies(REL); startHand = handOf(florin, 'L');
  outFlight = G.flight(startHand, P(FQ[0] - 6.0, F + 2.6, FQ[1] - .2), { time: .5 });
  inFlight = G.flight(STEPS_FROM, LAND_AT, { time: .8 });
  bodies(E.LET_GO + .25); ground = G.flight(handOf(florin, 'R'), P(FQ[0] - .35, F + .03, FQ[1] + .2), { time: .45 });
}
function things(t) {
  // the scroll
  const sc = sets.scroll; sc.visible = true;
  if (t < mGive.taken) { sc.position.copy(handOf(clerk, 'R')); sc.quaternion.copy(qy(clerk.rotation.y)); }
  else if (t < E.LET_GO + .25) { sc.position.copy(handOf(florin, 'R')); sc.quaternion.copy(qy(florin.rotation.y)); }
  else { const k = t - (E.LET_GO + .25); sc.position.copy(ground.at(k)); sc.quaternion.copy(qy(florin.rotation.y)).slerp(sets.FLAT.clone().premultiply(qy(florin.rotation.y)), smooth(0, .45, k)); }
  // the crown
  if (t < REL) { crown.visible = true; crown.position.copy(handOf(florin, 'L')); crown.quaternion.copy(qy(florin.rotation.y)); }
  else if (t < REL + outFlight.time) { crown.visible = true; crown.position.copy(outFlight.at(t - REL)); crown.rotation.set(0, t * 7, 0); }
  else if (t < E.LAND - inFlight.time) crown.visible = false;
  else { crown.visible = true; crown.position.copy(inFlight.at(t - (E.LAND - inFlight.time))); crown.rotation.set(0, t * 7 * (t < E.LAND ? 1 : 0), 0); }
  // the chests
  sets.carried.forEach((c, i) => {
    const p = porters[i];
    if (t < E.DOWN[i]) { c.visible = true; c.position.copy(handOf(p, 'R').lerp(handOf(p, 'L'), .5)); c.quaternion.copy(qy(p.rotation.y)); c.position.y += .0; }
    else { c.visible = true; c.position.set(...at(STACKS[i][0], F + CHEST.h * 1.5, STACKS[i][1])); c.quaternion.copy(qy(PI)); }
  });
  // the iron door's leaf: open, then shut by the shove (its hit is E.SLAM)
  const u = Math.min(1, Math.max(0, (t - E.SLAM) / .22)); sets.setLeaf(PI / 2 * (1 - u * u));
}

// ================================================================== faces (facial-acting: S3 a dialogue: the speaker's line, the listener's own beat; the clerk panting, Florin's snort, Xander's notice)
const actors = { florin, clerk, xander, florinNight: FC.florin };
const R0 = E.RETIRE;
const face = faceScript({ cast: actors, duration: END, cuts: SHOTS.slice(1).map(s => s.at), opening: { florin: 'neutral', clerk: 'alarm', xander: 'neutral', ...FL.opening },
  beats: [
    ...FL.beats,
    { who: 'florin', t: .2, emotion: 'neutral', amount: 1, look: () => headOf(clerk) },
    { who: 'florin', t: E.LEVY + 1.0, emotion: 'notice', amount: .5, look: () => headOf(clerk) },
    { who: 'florin', t: E.LEVY + 4.4, emotion: 'doubt', amount: .5, look: () => handOf(clerk, 'R') },
    { who: 'florin', t: S.read + .2, emotion: 'neutral', amount: 1, look: () => handOf(florin, 'R') },
    { who: 'florin', t: S.read + 1.5, emotion: 'contempt', amount: .8, look: () => handOf(florin, 'R') },
    { who: 'clerk', t: E.LEVY + 8.6, emotion: 'fear', amount: .5, look: () => headOf(florin) },
    { who: 'florin', t: R0 + 4.7, emotion: 'contempt', amount: .9, look: () => P(FQ[0] - 3, F + 1.8, FQ[1]) },
    { who: 'florin', t: R0 + 6.2, emotion: 'resolve', amount: .6, look: () => P(FQ[0] - 5, F + 2.2, FQ[1]) },
    { who: 'florin', t: R0 + 10.3, emotion: 'smile', amount: .55, look: () => P(FQ[0] - 3, F + 1.8, FQ[1]) },
    { who: 'florin', t: R0 + 14.3, emotion: 'smile', amount: .7, look: () => P(DOOR.x + 2.6, F + 1.4, DOOR.hinge) },
    { who: 'xander', t: E.LAND - .6, emotion: 'notice', amount: .6, look: () => LAND_AT },
    { who: 'xander', t: E.LAND + .5, emotion: 'surprise', amount: .6, look: () => LAND_AT },
    { who: 'xander', t: E.LAND + 1.6, emotion: 'contempt', amount: .45, look: () => P(36, 6.4, 32) },
  ],
  lines: [{ ...LINES[0], to: 'florin', emotion: 'alarm', amount: .5, after: 'fear' }, { ...LINES[1], emotion: 'fury', amount: .55, after: 'smile' }] });
const FACES = { beacon: [], retireB: ['florin'], pig: ['florinNight'], pigFace: ['florinNight'], quay: ['florin', 'clerk'], levy1: ['clerk', 'florin'], levy2: ['florin', 'clerk'], read: ['florin'], retire1: ['florin'], retire2: ['florin'], toss: ['florin'], steps: ['xander'], porters: [], gate: ['florin'], slam: ['florin'] };
// (the skills-fix round's tilt follow-up, 2026-12-14: a head's roll held within 10 degrees, the rule clips 15 and 16 keep by clamping the head's own roll. Here the roll that is held is
//  the eye line's against the horizontal, so a roll the neck or the body carries (a sprawl, a lunge, a recoil) is held too: the head's own roll is turned back by what is over.)
const ROLL_MAX = 10 * Math.PI / 180, _hr = new T.Vector3(), _hq = new T.Quaternion();
const eyeRoll = h => { _hr.set(1, 0, 0).applyQuaternion(h.getWorldQuaternion(_hq)); return Math.asin(Math.max(-1, Math.min(1, _hr.y))); };
function holdRoll(h) { for (let i = 0; i < 3; i++) { const r = eyeRoll(h), over = r - Math.max(-ROLL_MAX, Math.min(ROLL_MAX, r)); if (Math.abs(over) < .003) return; const z0 = h.rotation.z; h.rotation.z = z0 - over; if (Math.abs(eyeRoll(h)) > Math.abs(r)) h.rotation.z = z0 + over; } }
function applyFaces(t, names) { const on = names.filter(n => actors[n].visible); for (const n of on) actors[n].updateMatrixWorld(true); face.apply(t, on, { headShare: .22 }); for (const n of on) if (actors[n].head) holdRoll(actors[n].head); }

// ================================================================== the scene, shot by shot
const shotAt = t => SHOTS.findLast(s => t >= s.at - 1e-6) ?? SHOTS[0];
const bodies = t => { clerkAct(t); florinAct(t); xanderAct(t); portersAct(t); };
function pose(name, t) { const fl = FLASH[name]; FL.off(); if (fl) { fl.pose(t); return; } bodies(t); if (outFlight) things(t); }   // (a flash poses only its own: the director hides the rest)
const scene_ = () => t => { const n = shotAt(t).name; pose(n, t); applyFaces(t, FACES[n] ?? []); };
const directors = { keep: scene_() };
prepFlights();

// ================================================================== the lenses: the camera skill's own calls (CAMERA_SHOTS; the pattern clips 12 and 16 now use; the skills-fix round, 2026-12-14)
// framedShot / frameFor with a shotKind, solved on the figures as the film poses them (cineShots.js 145, 197), each hold moving (8 % a second on a face, 5 % on two). One subject: no lens of the
// clip's own, so the look rig gives it its lens focused on the face (cineLook.js 988, 1047-1059; B-36); two: twoSharp (cineShots.js 486, CAMERA S15 cameraShotsFight.js 210); a group: fewSharp
// (cineCrowdShots.js 94, as armyRushBattleFocus.js 30). No `fixed`, `sharpOn` or f/8 `deep` any more.
const lazy = make => { let c = null; return (t, k) => { if (!c) { c = make(); pose(shotAt(t).name, t); } return c(t, k); }; };
const LENSES = [];
const framed = (what, subject, keys, { from, rate = .08, arc = 0, ease = true } = {}) => lazy(() => {
  const c = framedShot({ pose: t => pose('x', t), subject, keys, ease });
  LENSES.push({ what, keys: c.keys.map(q => ({ t: +q.of.toFixed(2), pos: q.c.pos.toArray().map(v => +v.toFixed(2)), size: +q.c.fit.size.toFixed(2), dist: +q.c.fit.dist.toFixed(2), short: q.c.fit.short })) });
  console.info('clip02 lens', what, JSON.stringify(LENSES.at(-1).keys.filter((q, i, a) => i === 0 || i === a.length - 1)));
  return rate || arc ? pushIn(c, { from, rate, arc }) : c;
});
const few = (cam, list, o = { behind: 6 }) => (t, k) => Camera.fewSharp(cam(t, k), list.map(f => (typeof f === 'function' ? f() : f.isVector3 ? f : headOf(f))), o);
const close = (what, fig, t0, o, from, rate = .08) => framed(what, fig, [{ t: t0, ...shotKind('closeUp'), ...o }], { from, rate });
const MID = [(FQ[0] + CQ[0]) / 2, (FQ[1] + CQ[1]) / 2];
const LEAF_FREE = [P(DOOR.x + 3, F + .05, DOOR.hinge), P(DOOR.x + 3, F + 2.6, DOOR.hinge)];   // (the open leaf's free end, its foot and its top: inside the slam's picture)
// (the tilt follow-up, 2026-12-14: a close-up's Dutch tilt is the closeUp kind's 10 degrees (cineShots.js 560), turned against the head where the head leans the lens's way (tilt: -10),
//  so the picture never adds the two: before, the duke's sprawl and the lens leaned the same way, 21-34 degrees in the picture)
const CAMS = {
  // quay: the clerk's run to Florin, framedShot on the two (a key as he sets off, one as he arrives: the lens goes with him), from the quay's north end as before; twoSharp
  // quay (B-28, 2026-12-14, the scene-max audit's row 2): CAMERA S7 `travel` as the test calls it (cameraShotsFilm.js:328-329, 353): a tilted close-up on the runner (a key every 7 frames,
  // even between), a 5-frame whip, then the lens travelling beside him at 7.6 m on his left, gaining .5 m/s, until he pulls up at Florin. The whip is where his route turns straight down the
  // quay (1.5 s: beside a turning run the lens would swing round the corner); from the quay's open side (east), Florin coming in at the frame's left as the clerk reaches him; at chest height over the quay's bollards (at the test's knee height they hid him), as `porters`; twoSharp on the two
  quay: (() => { const W = S.quay + 45 / 30;
    const closeOnRun = framed('quayRun', clerk, [0, 7, 14, 21, 28, 35, 42, 49].map(n => ({ t: S.quay + n / 30, ...shotKind('closeUp'), tilt: 0, height: 1.0, side: -28, x: -.1 })), { from: S.quay, rate: 0, ease: false });
    const besideRun = travelCam(RC, { side: -1, dist: 7.6, height: 1.35, ground: F, lookUp: 1.15, ahead: -1.5, gain: .5, fov: 40, from: W });
    return twoSharp(whipCam(closeOnRun, besideRun, W, 5 / 30), clerk, florin); })(),
// (the tilt sweep, 2026-12-15, PARITY_ROUND.md item 6: CAMERA_SHOTS.md, a roll "in the chaos of a battle, never in calm dialogue": every talking face here level (tilt 0), its push kept; the clerk's run too)
  levy1: close('levy1', clerk, S.levy1 + .5, { size: 1.5, side: 65, height: 'chest', tilt: 0 }, S.levy1),
  // levy2: CAMERA S15's two-shot (cameraShotsFight.js 188: frameFor(pair, { side: -24, size: 1.2, height: 'chest', fov: 40 }), twoSharp at 210), from the south-west, 45 degrees off each man's front (side -12: at -24 Florin's head hid the clerk's face)
  levy2: twoSharp(framed('levy2', [florin, clerk], [{ t: S.levy2 + .6, ...shotKind('twoShot'), size: 1.1, height: 'chest', fov: 40, facing: 3 * PI / 4, side: 8 }], { from: S.levy2, rate: .06 }), florin, clerk),
  read: close('read', florin, S.read + .4, { size: 1.5, side: 'frontRight', height: 'chest', headroom: .1, tilt: 0 }, S.read),
  retire1: close('retire1', florin, S.retire1 + .5, { size: 1.4, side: 'frontLeft', height: 'chest', headroom: .1, tilt: 0 }, S.retire1),
  retireB: close('retireB', florin, S.retireB + .5, { size: 1.7, side: 'frontLeft', height: 'chest', headroom: .1, tilt: 0 }, S.retireB),
  beacon: FLASH.beacon.cam, pig: FLASH.pig.cam, pigFace: FLASH.pigFace.cam,   // (B-28: the montage's own lenses, clip02/flash.js)
  retire2: close('retire2', florin, S.retire2 + .5, { size: 1.0, side: 'frontRight', height: 'chest', tilt: 0 }, S.retire2),
  toss: close('toss', florin, E.TOSS + .45, { size: .85, side: 'frontLeft', height: 'chest', tilt: 0 }, S.toss, .05),
  // steps: Xander framed with the crown's landing inside (`also`), big enough for his three beats (size .62); both sharp
  steps: few(framed('steps', xander, [{ t: E.LAND + .3, ...shotKind('free'), size: .62, height: 'chest', fov: 40, side: 15, also: [LAND_AT] }], { from: S.steps, rate: .05 }), [xander, LAND_AT], { behind: 4 }),
  // porters: CAMERA S2's line-up (cameraShotsFilm.js 338: framedShot with shotKind('lineUp')) travelling with the file as cameraShotsFilm.js 328 does a runner (a key every 7 frames, even between),
  // from ahead of them on the quay's open side, at chest height over the bollards (at the line-up's shin height they filled the picture); fewSharp on the three
  porters: few(framed('porters', porters, Array.from({ length: 15 }, (_, i) => ({ t: S.porters + i * 7 / FPS, ...shotKind('lineUp'), whole: false, size: .6, height: 'chest', side: -20, facing: SOUTH })), { from: S.porters, rate: 0, ease: false }), porters, { behind: 4 }),
  // gate: the chests set down inside, Florin waiting by the open leaf; fewSharp on the four
  gate: few(framed('gate', porters, [{ t: E.DOWN[1], ...shotKind('free'), size: .5, height: 'chest', fov: 55, facing: yawTo([88.8, 80.4], [91.0, 75.2]), side: 0, also: [florin] }], { from: S.gate, rate: .05 }), [florin, ...porters], { behind: 4 }),
  // slam: side-on to the shove (BODY S11's own side: the arm and the door both read), framedShot on Florin with the leaf's free end inside
  slam: framed('slam', florin, [{ t: E.SLAM, ...shotKind('free'), size: .78, height: 'chest', fov: 40, side: -90, also: LEAF_FREE }], { from: S.slam, rate: .05 }),
};
const shots = SHOTS.map(shot => ({ ...shot, cam: CAMS[shot.name] }));

// ---- the light: cinematic-look's natural over the film's own light (noon; the shadow box follows the shots)
const rig = createLookRig(stage, { default: 'natural' });
const SUBJECT = { beacon: null, retireB: florin, pig: FC.florin, pigFace: FC.florin, quay: [florin, clerk], levy1: clerk, levy2: [florin, clerk], read: florin, retire1: florin, retire2: florin, toss: florin, steps: xander, porters: porters, gate: [florin, ...porters], slam: florin };
const litShots = rig.shots(shots.map(sh => ({ ...sh, look: { name: 'natural', ...(SUBJECT[sh.name] ? { subject: SUBJECT[sh.name] } : {}), sources: FLASH[sh.name]?.sources ?? [] } })));

compactCast(cast, { skipHidden: true });
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 202, ...MIX, ...opts });
await director.mount({ shots: litShots, light: (site, t) => sets.light(site, t, shotAt(t).name, FLASH[shotAt(t).name]), directors, soundtrack, wavBase64, reset() {} });
Object.assign(window.pilot, { cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS, debug: { FL, FC, stage, sets, florin, clerk, xander, porters, pF, pC, pP, shove, mToss, mGive, mTake, mDown, REL, MEET, LEAF_PUSH, GATE, LENSES, handOf, headOf, crown } });
