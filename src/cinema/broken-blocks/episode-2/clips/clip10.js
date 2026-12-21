import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { route } from '../../../cineGait.js';
import { frameFor, framedShot, pushIn, shotKind, twoSharp } from '../../../cineShots.js';
import { impactCam } from '../../../cineCamera.js';
import { faceScript } from '../../../cineFaceAct.js';
import { createLookRig } from '../../../cineLook.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import * as K from './common.js';
import * as Camera from '../../../cineCrowdShots.js';
import { mixClip } from './sound.js';
import { makeSets, TABLE, PIN } from './clip10/sets.js';
import { E, END, FPS, FRAMES, LINES, LABELS, MARCH_LEN, S as SH, SHOTS } from './clip10/timeline.js';
import { marchCast, marchFlash } from './flashes/march.js';
import { MIX, makeSound } from './clip10/sound.js';
import { murderCast, murderFlash } from './flashes/murder.js';
import { lordsCast, lordsFlash, BRAZIER_AT } from './clip10/lords.js';
export { END, E, FPS, FRAMES, LINES, MIX };
export const S_ = SH;

// Clip 10 (III.1, "crush Luvale flat"), the speed process, 2026-12-10. Every moment is its skill's: Haldor walks the north side of the map table on cineGait's route, turning on the spot where he stops; his hand goes to his
// own belt to polish the dent (G.handOn); the faces are facial-acting's (S3 an argument, S6 two of different rank); the markers fall under gravity from the sweep.
// B-30 (the user, 2026-12-14; SKILL_CALLS rule 0b): Haldor WEARS his helmet from the first frame (his cast look). At the slam he takes it off his head in both hands at its rim (clip 8's crowning, clips/clip08/transit.js,
// in reverse: both hands go up the head's sides and lift it, the helmet between his two palms every frame), and G.putDown (ARM_ACTING G7, a hand each side) bangs it down on Luvale; on 'ha-snort' G.pickUp (G6, both
// hands) takes it off the map and the crowning move sets it on his head. It is never carried in one fist. B-28 row 4: the doors are shoved open by BODY_ACTING S11's straight-arm shove (clip 2's slam). B-28 row 2:
// FACIAL_ACTING S5's lords in a line under 'every realm sees a bully' (clip10/lords.js). Hand-made (clips/INVENTIONS.md I10-1..): the table and its map, the realms' pins, the doors' leaves, the markers' fall.
const sets = await makeSets({ gain: .55 });
const { stage, scene, at, F } = sets;
const { PI, sin, cos, atan2, min, max, exp, sqrt } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = (x, y, z) => V(...at(x, y, z));
const [OX, , OZ] = at(0, 0, 0);
const W2 = (x, z) => ({ x: x + OX, z: z + OZ });
const lin = (t, a, b) => min(1, max(0, (t - a) / (b - a)));
const NORTH = 0, SOUTH = PI, WEST = PI / 2, EAST = -PI / 2;
const NZ = 9.3;                                                                      // Haldor's side of the table: his line along its north edge (hall z)

// ================================================================== the cast
const [haldor, galen] = await Promise.all([K.makeFigure('haldorArmour', { name: 'haldor' }), K.makeFigure('galen', { name: 'galen' })]);
for (const f of [haldor, galen]) for (const k of ['sword', 'weapon', 'bow', 'shield', 'mace', 'spear', 'staff', 'stick', 'tip']) if (f.props?.[k]) f.props[k].visible = false;   // (no swords at the table: B-02)
const helmet = haldor.props.helmet;   // (on his head from the first frame: his cast look)
haldor.updateMatrixWorld(true);
const HOME = { parent: helmet.parent, pos: helmet.position.clone(), quat: helmet.quaternion.clone(), scale: helmet.scale.clone() };
const WS = helmet.getWorldScale(V(0, 0, 0)).clone();
const hBox = new T.Box3().setFromObject(helmet), hSize = hBox.getSize(V(0, 0, 0)), HH = hSize.y, HBASE = helmet.getWorldPosition(V(0, 0, 0)).y - hBox.min.y;   // its height, and how far its origin is above its base (at rest, upright)
const DROP = .1, RIM = hSize.x / 2 + .06, CEN = HH / 2 - HBASE - DROP;   // (where a palm holds it: at its side plates, whose middle is a tenth under the box's (the crest is in the box); the middle of that above its origin)
// B-28 (2026-12-14): the people of the shared murder flash (flashes/murder.js): Luvale's old duke, his killer, Xander at the table
const MC = await murderCast();
const LC = await lordsCast();   // (B-28 row 2: the realms' lords of the flash under 'every realm sees a bully', clip10/lords.js)
const NC = await marchCast();   // (the lead 2026-12-15: Luvale's column marching, under 'march an army to put him on my throne': flashes/march.js)
const cast = [haldor, galen, ...MC.list, ...LC.list, ...NC.list];
const story = { id: 'broken-blocks-2-clip10', subsEndAtCut: true, title: '临淄', englishTitle: 'Crush Luvale Flat', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: SH.hl1 + 1, duration: END, fps: FPS, lines: LINES, labels: LABELS };
const director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const REST = A.addPose(A.POSES.restStand, { lean: .02, spine: .03, headPitch: .03 });
const PUFF = A.addPose(REST, { lean: -.07, spine: -.05, headPitch: .06 });             // (Haldor's chest puffed out)
const upper = p => { const { footL, footR, hips, x, z, yaw, phase, stride, ...rest } = p; return rest; };
const live = (seed, base, energy = .05) => { const i = A.idle(seed, { base, energy, kinds: ['adjust', 'glance'] }); return t => upper(i(t)); };
const idle = { haldor: live(71, PUFF, .04), galen: live(72, REST, .02) };
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };
const handOf = (f, side = 'R') => { f.updateMatrixWorld(true); return f['hand' + side].localToWorld(V(0, -.12, .05)); };
const END_F = Math.round(END * FPS);
const MU = murderFlash({ cast: MC, act, scene, place: at, headOf }, SH.murder);
const MA = marchFlash({ cast: NC, scene, act, place: at, len: MARCH_LEN }, SH.march);
const LD = lordsFlash({ cast: LC, act, place: at }, SH.lords);   // (FACIAL_ACTING S5: the lords in a line, a dolly along them)   // (under Galen's 'Xander murdered Luvale\'s duke without a reason')

// ================================================================== Haldor: his route (strut along the north side; the sweep; the slam; the pacing; the stride to the doors, and a shove on them)
const G0 = W2(-5.6, 12.9), SWEEP0 = 6.1, SWEEP1 = 7.0;
const rt = (t, x, z, yaw) => [t, W2(x, z).x, W2(x, z).z, ...(yaw !== undefined ? [{ yaw }] : [])];
// the shove on the doors (B-28 row 4, 2026-12-14): BODY_ACTING S11's straight-arm shove (bodyActingMoves.js 480-487; beat at 508), as clip 2's slam copies it (clip02.js:86-106), with its numbers: the palm drawn back to his ribs,
// the elbow folded behind it, then a lunge onto the left foot with the arm driven out straight (folded 120 degrees to 5 in 3 frames), the other arm thrown back; anticipation 6, top 1, strike 3, hold 6, settle 5. He stops
// before the doors (the route's end, his feet planted), shoves the east leaf, and strides on through when they have flown open (it was: the leaves swung open by themselves, INVENTIONS I10-3).
const fwdP = p => ({ ...p, headYaw: (p.headYaw ?? 0) * .3 }), bodyOf = ({ armL, armR, elbowL, elbowR, wristL, wristR, ...b }) => b;   // (bodyActingMoves.js 399-400)
const reachOf = (body, L, R) => { const q = { ...body, ...A.reach(haldor, body, { side: 'R', blade: null, ...R }) }; return { ...q, ...A.reach(haldor, q, { side: 'L', blade: null, ...L }) }; };
const READY_B = bodyOf(A.addPose(fwdP(A.POSES.ready), { lean: .02 }));
const PUSH_BACK = reachOf(A.addPose(READY_B, { hips: [0, -.04, .07], lean: -.05, twist: .3 }), { toward: [-.3, -.45, .55], extend: .5 }, { toward: [.45, -1, -.1], extend: .78 });
const LUNGE_B = A.addPose(bodyOf(A.mirrorPose(A.POSES.lunge)), { headYaw: .2 });
const PUSH = reachOf(LUNGE_B, { toward: [0, -.03, 1], extend: 1 }, { toward: [.5, -.85, -.5], extend: .97 });
const gateIdle = A.idle(78, { base: PUFF, energy: .04, kinds: ['adjust', 'glance'] });
const shove = A.act(haldor, { base: gateIdle, beats: [{ name: 'the shove', at: E.DOORS, wind: PUSH_BACK, hit: PUSH, anticipation: 6, top: 1, strike: 3, hold: 6, settle: 5, over: .02, sink: .02, reach: 'L' }] });
const playAt = (fig, mark, p, t) => { const r = A.resolve(fig, mark, p); act(fig, { x: r.x, z: r.z, yaw: r.yaw, y: F }, t, { ...r.q, y: F }); };   // (as clip 2's playAt)
const LEAF_PUSH = P(-.9, F + 1.3, 18.3);   // (the east leaf's north face, a hand's width from its free end: the leaf lies x -1.5..0 at z 18.5)
const GATE = (() => { playAt(haldor, { x: 0, z: 0, yaw: 0, y: F }, PUSH, 0); haldor.updateMatrixWorld(true); const h = haldor.handL.getWorldPosition(V(0, 0, 0)); return { x: LEAF_PUSH.x + h.x, z: LEAF_PUSH.z + h.z, yaw: SOUTH, y: F }; })();   // (his mark: the palm at full stretch on the leaf; facing south the offset turns round)
const GX = GATE.x - OX, GZ = GATE.z - OZ;
const wH = route([
  rt(0, -5.6, 12.9, NORTH), rt(1.3, -5.6, NZ), rt(3.0, -0.9, NZ), rt(3.5, -0.9, NZ, SOUTH), rt(5.7, -0.9, NZ, SOUTH),
  rt(6.05, -0.9, NZ, WEST), rt(SWEEP1, -2.9, NZ), rt(7.5, -2.9, NZ, SOUTH), rt(10.0, -2.9, NZ, SOUTH),
  rt(10.4, -2.9, NZ, EAST), rt(12.4, 0.4, NZ), rt(12.9, 0.4, NZ, WEST), rt(16.5, -2.9, NZ), rt(17.0, -2.9, NZ, SOUTH), rt(58.2, -2.9, NZ, SOUTH),
  rt(58.6, -2.9, NZ, WEST), rt(59.6, -5.0, NZ), rt(61.4, -5.0, 14.2), rt(63.55, GX, GZ), rt(63.9, GX, GZ, SOUTH), rt(64.95, GX, GZ, SOUTH), rt(66.4, GX, 21.0, SOUTH),
], { leg: haldor });
const pHa = G.perform(haldor);
// polishing the dent with his left hand (G.handOn on his own belt)
const belt = () => G.spot(haldor, 'belt', { side: 'L', by: haldor });
const gPol = G.handOn(haldor, { side: 'L', of: haldor, spot: 'belt', spotSide: 'L', hold: 44, pats: 2, lean: .08 }); gPol.body = gPol.body.map(b => b.v?.look ? { ...b, v: { ...b.v, look: belt } } : b);
const mPol = pHa.add(E.POL, gPol);
// the sweep: his left arm out over the map's north edge, along it as he strides west (its return to rest is 6 frames quicker than it was, so the left hand is free to go up to the helmet)
const SW_Y = TABLE.top + .12, SW_Z = 10.1;
const gSweep = { L: [{ f: 0, rest: true }, { f: 4, world: P(-1.25, SW_Y, SW_Z), ease: 'inout', bow: .1, hand: { palm: 'down' }, drag: .5 }, { f: 21, world: P(-3.9, SW_Y, SW_Z), ease: 'linear', bow: 0, drag: 0, hand: { palm: 'down' } }, { f: 26, world: P(-4.1, SW_Y + .1, SW_Z + .05), ease: 'out', bow: 0, drag: 0 }, { f: 34, rest: true, ease: 'inout', bow: .08, poleLead: 2 }],
  body: [{ f: -6, v: {} }, { f: 4, v: { lean: .16, twist: -.2, look: P(-2.6, SW_Y, SW_Z), lookAmt: .8 }, ease: 'inout' }, { f: 24, v: { lean: .2, twist: -.15, look: P(-3.9, SW_Y, SW_Z), lookAmt: .8 } }, { f: 40, v: {}, ease: 'inout' }], marks: { pass: 4, end: 40 }, frames: 40 };
const mSw = pHa.add(SWEEP0 + .05, gSweep);

// ---- the helmet (B-30): where it sits on his head, and the points a palm holds it at (both hands at its sides, as clip 8's crowning: clips/clip08/transit.js:60, 95-99, a world key each, from the head's own frame)
const LUV = P(PIN.luvale[0], TABLE.top, PIN.luvale[1]);
const UPV = V(0, 1, 0), fwdOf = y => V(-sin(y), 0, -cos(y)), rightOf = y => V(cos(y), 0, -sin(y));
const onHead = () => { HOME.parent.updateWorldMatrix(true, false); const hq = HOME.parent.getWorldQuaternion(new T.Quaternion()); return { pos: HOME.parent.localToWorld(HOME.pos.clone()), quat: hq.clone().multiply(HOME.quat), right: V(1, 0, 0).applyQuaternion(hq) }; };
const rimHead = s => () => { const o = onHead(); return o.pos.add(V(0, CEN, 0)).addScaledVector(o.right, s * RIM); };                 // its sides, on his head
const rimUp = s => () => rimHead(s)().add(V(0, .15, 0)).addScaledVector(fwdOf(haldor.rotation.y), .12);                                // lifted clear of the head and a hand's breadth forward
const CT = LUV.clone().add(V(0, HH / 2 - DROP, 0));                                                                                           // its middle, standing on the map at Luvale
const rimTable = s => () => CT.clone().addScaledVector(rightOf(SOUTH), s * RIM);                                                      // its sides, on the map (he stands south-facing at the table's north edge)
// the take-off (clip 8's crowning in reverse; ARM_ACTING's reach and grip): both hands from rest to its sides on his head (8 frames), the grip (3), up and clear of it (8), held a beat (3). 22 frames, then the slam.
const key2 = (s, fs) => fs.map(([f, w, o]) => ({ f, world: w(s), ease: o?.ease ?? 'inout', bow: o?.bow ?? 0, drag: o?.drag ?? 0 }));
const offSide = s => [{ f: 0, rest: true }, ...key2(s, [[8, rimHead, { bow: .1, drag: .3 }], [11, rimHead, { ease: 'snap' }], [19, rimUp], [22, rimUp]])];
const gOff = { R: offSide(1), L: offSide(-1), marks: { grip: 11, lift: 19, end: 22 }, frames: 22 };
// the slam: ARM_ACTING G7's set-down, a hand each side (G.putDown: the kit's tempo .7, its 14 frames to the map in 10, a deeper lean), struck down on Luvale. Its `down` mark is E.SLAM, so the slam's sound is where it was
const gSlamR = G.putDown(haldor, { side: 'R', at: rimTable(1), from: { world: rimUp(1), drag: 0 }, lean: .2, tempo: .6 });
const gSlamL = G.putDown(haldor, { side: 'L', at: rimTable(-1), from: { world: rimUp(-1), drag: 0 }, lean: .2, tempo: .6 }); delete gSlamL.body;   // (one lean for the two arms)
const S0 = E.SLAM - gSlamR.marks.down / FPS;
const mTk = pHa.add(S0 - gOff.frames / FPS, gOff);
const mSl = pHa.add(S0, gSlamR); pHa.add(S0, gSlamL);
// the put-on, 'ha-snort' ("snatching his gilded helmet back off the map and slamming it onto his head"): G6's take (G.pickUp, a hand each side: a 10-frame reach, 3 on it), up in both hands, and the crowning move
// onto his head (clip 8's, both hands at the sides); then the hands let go and go to rest
const gSnR = G.pickUp(haldor, { side: 'R', at: rimTable(1), carry: null, lean: .16, reach: 10, wait: 3 });
const gSnL = G.pickUp(haldor, { side: 'L', at: rimTable(-1), carry: null, reach: 10, wait: 3 }); delete gSnL.body;
const mSn = pHa.add(E.SNATCH, gSnR); pHa.add(E.SNATCH, gSnL);
const onSide = s => [{ f: 0, world: rimTable(s) }, { f: 12, world: rimUp(s), ease: 'inout', bow: .1, drag: .3 }, { f: 16, world: rimUp(s), drag: 0 }, { f: 20, world: rimHead(s), ease: 'snap', bow: 0, drag: 0 }, { f: 24, world: rimHead(s), drag: 0 },
  { f: 28, world: rimHead(s), off: [0, .06, 0], ease: 'soft', bow: 0 }, { f: 40, rest: true, ease: 'inout', bow: .08, poleLead: 2 }];
const gCrown = { R: onSide(1), L: onSide(-1), body: [{ f: -2, v: {} }, { f: 12, v: { lean: -.08, headPitch: -.1 }, ease: 'inout' }, { f: 20, v: { lean: -.03 } }, { f: 40, v: {}, ease: 'inout' }], marks: { crown: 20, end: 40 }, frames: 40 };
const mCr = pHa.add(E.SNATCH + 16 / FPS, gCrown);

function haldorAt(t) {
  if (t >= E.DOORS - .42 && t < E.DOORS + .45) { playAt(haldor, GATE, shove(t), t); return; }   // (the shove: A.act's whole body, on his mark)
  const w = wH(t), q = { ...idle.haldor(t), y: 6 };
  act(haldor, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0, run: w.run, y: 6 }, t, pHa.pose(t, { x: w.x, z: w.z, yaw: w.yaw }, q));
}
// ---- the helmet: on his head; in both his hands between the palms (off his head, down onto the map); on the map (it lands on its base with a small settle); in both hands again; on his head
const settle = k => (k < 0 ? 0 : exp(-k * 9) * cos(k * 22));
const smoothK = k => k * k * (3 - 2 * k);
const mid = () => handOf(haldor, 'R').add(handOf(haldor, 'L')).multiplyScalar(.5);
function helmetAt(t) {
  const world = () => { helmet.parent !== scene && scene.add(helmet); helmet.scale.copy(WS); };
  const level = new T.Quaternion().setFromAxisAngle(UPV, haldor.rotation.y).multiply(HOME.quat);
  const held = (qFrom, qTo, u) => { world(); helmet.position.copy(mid()).addScaledVector(UPV, -CEN); helmet.quaternion.copy(qFrom).slerp(qTo, smoothK(min(1, max(0, u)))); };
  if (t >= mTk.grip && t < mSl.down) held(onHead().quat, level, (t - mTk.grip) / (mTk.lift - mTk.grip));
  else if (t >= mSl.down && t < mSn.grab) { world(); const k = t - mSl.down; helmet.position.set(LUV.x, TABLE.top + HBASE + .004 + .012 * max(0, settle(k)), LUV.z); helmet.quaternion.setFromEuler(new T.Euler(.06 * settle(k), haldor.rotation.y, -.04 * settle(k))).multiply(HOME.quat); }
  else if (t >= mSn.grab && t < mCr.crown) held(level, onHead().quat, (t - (mCr.crown - 8 / FPS)) / (8 / FPS));
  else { if (helmet.parent !== HOME.parent) HOME.parent.add(helmet); helmet.position.copy(HOME.pos); helmet.quaternion.copy(HOME.quat); helmet.scale.copy(HOME.scale); }
  sets.pins.luvale.visible = t < mSl.down || t >= mSn.grab;
}

// ================================================================== Galen: at the table's south side; he points with G.point at what he names
const GM = { ...W2(-2.0, 13.3), yaw: NORTH };
const pGa = G.perform(galen);
// (the skills fix, the lead's call of 2026-12-14: the story names no point (the user's B-34, guideline 17), so his four G.point gestures at the realms (E.P) are gone: his arms rest, his face and head do the work)
function galenAt(t) { const w = { x: GM.x, z: GM.z, yaw: GM.yaw, y: 6 }; act(galen, w, t, pGa.pose(t, w, { ...idle.galen(t), y: 6 })); }

// ================================================================== the markers (INVENTIONS I10-4): at rest on the map until the sweeping hand passes; then each flies off at the hand's speed, falls, bounces on the table or the floor
const FLOOR = 6 + .02, TOP = TABLE.top + .015, TX = [TABLE.x - TABLE.w / 2, TABLE.x + TABLE.w / 2], TZ = [TABLE.z - TABLE.d / 2, TABLE.z + TABLE.d / 2];
let FLY = null;
function simulateMarkers() {
  const dt = 1 / 120, hand = [], T0 = SWEEP0, T1 = SWEEP0 + 1.4;
  for (let t = T0; t <= T1; t += 1 / 60) { haldorAt(t); hand.push([t, handOf(haldor, 'L')]); }
  const out = sets.markers.map((g, i) => {
    const hx = g.userData.home, hit = hand.findIndex(([, p]) => p.x <= hx.x + .06 && p.z > hx.z - .5), idx = hit < 0 ? hand.length - 2 : max(1, hit), vel = hand[idx][1].clone().sub(hand[idx - 1][1]).multiplyScalar(60 * .85);
    const t0 = hand[idx][0], p = hx.clone(), v = vel.clone().add(V((i % 2 ? -.4 : .3), 1.2 + (i % 3) * .5, (i % 4 - 1.5) * .6)), rot = [0, g.userData.yaw, 0], spin = V(5 + i, 3 + (i % 3) * 2, 7 - i % 4), trace = [];
    for (let n = 0; n < 600; n++) { trace.push([p.x, p.y, p.z, rot[0], rot[1], rot[2]]); v.y -= 9.8 * dt; p.addScaledVector(v, dt); rot[0] += spin.x * dt; rot[1] += spin.y * dt; rot[2] += spin.z * dt;
      const inT = p.x > OX + TX[0] && p.x < OX + TX[1] && p.z > OZ + TZ[0] && p.z < OZ + TZ[1], floor = inT ? TOP : FLOOR;
      if (p.y <= floor) { p.y = floor; if (v.y < -.5) { v.y *= -.35; v.x *= .8; v.z *= .8; } else { v.y = 0; const f = exp(-(inT ? 2.5 : 4) * dt); v.x *= f; v.z *= f; spin.multiplyScalar(exp(-12 * dt)); } } }
    return { t0, trace };
  });
  haldorAt(0); return out;
}
function markersAt(t) {
  sets.markers.forEach((g, i) => { const f = FLY[i], k = t - f.t0; if (k < 0) { g.position.copy(g.userData.home); g.rotation.set(0, g.userData.yaw, 0); return; }
    const q = f.trace[min(f.trace.length - 1, Math.round(k * 120))]; g.position.set(q[0], q[1], q[2]); g.rotation.set(q[3] * 0, q[4], q[5] * 0); if (q[1] > FLOOR + .03 && q[1] > TOP + .03) g.rotation.set(q[3], q[4], q[5]); });
}
// ---- the doors bang open (INVENTIONS I10-3): out toward the hall in .2 s, past their stop and back
const doorsAt = t => { const k = t - E.DOORS; sets.doors.set(k < 0 ? 0 : k < .2 ? 1.95 * sin(k / .2 * PI / 2) : 1.75 + .2 * exp(-(k - .2) * 6) * cos((k - .2) * 15)); };

// ================================================================== the scene's bodies
function bodies(t) { if (!FLY) FLY = simulateMarkers(); haldorAt(t); galenAt(t); helmetAt(t); markersAt(t); doorsAt(t); }

// ================================================================== faces (facial-acting: S3 an argument, S6 a ruler and his minister)
const actors = { haldor, galen, luvaleDuke: MC.duke, [MC.killer.name]: MC.killer, xander: MC.xander, ...Object.fromEntries(LC.list.map(f => [f.name, f])), ...Object.fromEntries(NC.list.map(f => [f.name, f])) };
const toHal = () => headOf(haldor), toGal = () => headOf(galen), toBelt = () => belt(), toMap = () => P(-2.0, TABLE.top, 11.0), toLuv = () => LUV;
const face = faceScript({ cast: actors, duration: END, cuts: SHOTS.slice(1).map(s => s.at),
  opening: { haldor: 'smile', galen: 'calm', xander: 'smile', ...MU.opening, ...LD.opening, ...MA.opening },
  beats: [
    ...MU.beats, ...LD.beats, ...MA.beats,
    { who: 'haldor', t: .2, emotion: 'smile', amount: .55, look: toGal },
    { who: 'haldor', t: E.POL, emotion: 'joy', amount: .5, look: toBelt },
    { who: 'galen', t: E.WINCE, emotion: 'pain', amount: .45, look: toBelt },
    { who: 'galen', t: E.WINCE + 1.3, emotion: 'calm', amount: .3, look: toHal },
    { who: 'haldor', t: E.SW, emotion: 'fury', amount: .5, look: toMap },
    { who: 'haldor', t: E.SLAM - .3, emotion: 'shout', amount: .55, look: toLuv },
    { who: 'haldor', t: E.HL + 3.4, emotion: 'fury', amount: .6, look: toGal },
    { who: 'haldor', t: E.HL + 7.8, emotion: 'joy', amount: .7, look: toGal },
    { who: 'haldor', t: E.HL + 12.0, emotion: 'shout', amount: .8, look: toGal },
    { who: 'galen', t: E.HL + 2.0, emotion: 'listening', amount: .4, look: toHal },
    { who: 'galen', t: E.HL + 12.0, emotion: 'doubt', amount: .35, look: toHal },
    { who: 'galen', t: E.GN - .3, emotion: 'calm', amount: .4, look: toHal },
    { who: 'galen', t: E.GN + 1.7, emotion: 'resolve', amount: .45, look: toHal },
    { who: 'galen', t: E.GN + 9.2, emotion: 'resolve', amount: .6, look: toHal },
    { who: 'galen', t: E.GN + 18.0, emotion: 'contempt', amount: .3, look: toHal },
    { who: 'galen', t: E.GN + 22.6, emotion: 'resolve', amount: .75, look: toHal },
    { who: 'haldor', t: E.GN + .8, emotion: 'doubt', amount: .35, look: toGal },
    { who: 'haldor', t: E.GN + 6.0, emotion: 'contempt', amount: .55, look: toGal },
    { who: 'haldor', t: E.GN + 13.0, emotion: 'fury', amount: .4, look: toGal },
    { who: 'haldor', t: E.GN + 18.0, emotion: 'doubt', amount: .45, look: toGal },
    { who: 'haldor', t: E.GN + 24.0, emotion: 'fury', amount: .65, look: toGal },
    { who: 'haldor', t: E.HS - .1, emotion: 'shout', amount: .75, look: toGal },
    { who: 'haldor', t: E.HS + 3.4, emotion: 'joy', amount: .75, look: toGal },
    { who: 'haldor', t: E.HS + 4.1, emotion: 'contempt', amount: .8, look: toGal },
    { who: 'haldor', t: E.HS + 9.2, emotion: 'joy', amount: .85, look: toGal },
    { who: 'galen', t: E.HS + .3, emotion: 'resolve', amount: .35, look: toHal },
    { who: 'galen', t: E.HS + 8.0, emotion: 'doubt', amount: .4, look: toHal },
    { who: 'galen', t: E.HS + 11.0, emotion: 'calm', amount: .4, look: toHal },
  ],
  lines: [{ ...LINES[0], to: 'galen', emotion: 'shout', amount: .6, after: 'fury' }, { ...LINES[1], to: 'haldor', emotion: 'resolve', amount: .45, after: 'resolve' }, { ...LINES[2], to: 'galen', emotion: 'shout', amount: .75, after: 'joy' }] });
const FACES = Object.fromEntries(SHOTS.map(s => [s.name, s.name === 'murder' ? MU.faces : s.name === 'lords' ? LD.faces : s.name === 'march' ? MA.faces : ['haldor', 'galen']]));
function applyFaces(t, names) { for (const n of names) actors[n].updateMatrixWorld(true); face.apply(t, names, { headShare: .22 }); }

// ================================================================== the scene, shot by shot
const shotAt = t => SHOTS.findLast(s => t >= s.at - 1e-6) ?? SHOTS[0];
const directors = { keep: t => { const n = shotAt(t).name; if (n === 'murder') { LD.off(); MA.off(); MU.pose(t); } else if (n === 'lords') { MU.off(); MA.off(); LD.pose(t); } else if (n === 'march') { MU.off(); LD.off(); MA.pose(t); } else { MU.off(); LD.off(); MA.off(); bodies(t); } applyFaces(t, FACES[n] ?? []); } };   // (the flash poses only its own people)

// ================================================================== the lenses (camera-shots: a move on every hold; focus on the face)
// The skills fix of 2026-12-14 (the user's B-21; AUDIT.md group B, G-2: typed lenses in the room's coordinates, a typed f-stop on the head's middle, the rest at f/8). Now the camera skill's way, as clips 12 and 16
// (clip16.js:482-498): frameFor on the figures as they stand at the beat, a push on every hold (8 % a second on a close-up), framedShot's keys on a man who walks (skillTests/cameraShotsFilm.js:336); one face
// in focus is the look rig's (no lens of our own), the two of them twoSharp's (skillTests/cameraShotsFight.js:210); FACIAL S3's over-the-shoulder (skillTests/facialActingFilm.js:283-286) for Galen's long speech
const lazy = make => { let c = null; return (t, k) => { if (!c) { c = make(); bodies(t); } return c(t, k); }; };
const framed = (subj, t0, o, { from = t0, rate = .08, roll = null } = {}) => lazy(() => { bodies(t0); const q = frameFor(subj, o); return pushIn(() => ({ pos: q.pos.clone(), look: q.look.clone(), fov: q.fov, roll: roll ?? q.roll ?? 0 }), { from, rate }); });
const followed = (subj, keys, rate = 0) => lazy(() => { const c = framedShot({ pose: t => bodies(t), subject: subj, keys }); return rate ? pushIn(c, { from: keys[0].t, rate }) : c; });
const CU = o => ({ ...shotKind('closeUp'), tilt: 0, fov: 27, height: 'eye', ...o });   // (parity round 2026-12-15: FACIAL S3c/S3b's close-up lens, fov 27-28 at the eyes, facialActingFilm.js:283-290)
const two = cam => twoSharp(cam, haldor, galen);
// over a shoulder onto the speaker (FACIAL S3 "she speaks", line 283: the lens a little behind and beside the listener's head, on the speaker's eyes, fov 27, a slow push)
const overShoulder = (near, far, t0, { back = 1.0, beside = .55, from = t0, rate = .05 } = {}) => lazy(() => { bodies(t0); const a = headOf(near), b = headOf(far), d = a.clone().sub(b).setY(0).normalize(), r = V(-d.z, 0, d.x);
  const pos = a.clone().addScaledVector(d, back).addScaledVector(r, beside).add(V(0, .02, 0)), look = b.clone().add(V(0, -.06, 0)); return pushIn(() => ({ pos: pos.clone(), look: look.clone(), fov: 27, roll: 0 }), { from, rate }); });
const HTOP = P(-2.9, F + 2.9, NZ), LUVP = [LUV.x, LUV.y, LUV.z], SLAM_HIT = [{ t: E.SLAM, weight: 2, at: LUVP, dir: [0, -1, 0], felt: true }];
const DOORP = P(-1.5, 7.2, 18.0), DOOR_HIT = [{ t: E.DOORS, weight: 2, at: [DOORP.x, DOORP.y, DOORP.z], dir: [0, 0, 1], felt: true }];
const EAST_FACING = EAST, EXIT_FACING = .84;                                       // (a pair facing each other has no front of its own: the wide and the side two-shot stand to the east, looking west, clear of the windows (north and east walls) and their glare; the exit from the north-west)
const CAMS = {
  wide: two(followed([haldor, galen], [{ t: .4, size: .4, side: 'front', facing: EAST_FACING, height: 'over', fov: 44 }, { t: 3.0, size: .4, side: 'front', facing: EAST_FACING, height: 'over', fov: 44 }], .03)),
  buckle: framed(haldor, SH.buckle + .6, CU({ size: 1.6, side: 'front' })),   // (from his front: from the front-left the north window at x -7 stood white behind his head)
  wince: framed(galen, SH.wince + .4, CU({ size: 1.75, side: 'front' })),
  // the sweep from above his front-left, the map under the arm (high: the windows stay out of it)
  sweep: followed(haldor, [{ t: SH.sweep + .1, size: .6, side: 'frontLeft', height: 'over', fov: 40 }, { t: 7.6, size: .6, side: 'frontLeft', height: 'over', fov: 40 }], .04),
  // the slam: his face and Luvale in the picture (frameFor's `also`), impactCam on the helmet's landing (CAMERA_SHOTS S10, skillTests/cameraShotsFight.js:211-213)
  slam: impactCam(framed(haldor, SH.slam + .3, { size: 1.0, side: 'front', height: 'eye', fov: 40, also: [LUV, HTOP] }, { rate: .05 }), SLAM_HIT),   // (B-30: the helmet lifted over his head stays in the picture: HTOP, a hand above the helmet's top as it is lifted)
  // the audit's first fault: framedShot's keys on him as he paces east (cameraShotsFilm.js:336), always from his front: his face, the west wall behind him, never the east window
  hl1: followed(haldor, [{ t: 9.6, ...CU({ size: 1.6, side: 'front' }) }, { t: 11.0, ...CU({ size: 1.6, side: 'front' }) }, { t: 12.4, ...CU({ size: 1.6, side: 'front' }) }], .04),   // (from his south or south-east the north and east windows stood white behind him: from his front, east, the lens has the west wall; he turns back west in the shot's last 9 frames)
  hl2: two(followed([haldor, galen], [{ t: 15.3, size: 1.0, side: 'front', facing: EAST_FACING, height: 'eye', fov: 30 }, { t: 17.9, size: 1.0, side: 'front', facing: EAST_FACING, height: 'eye', fov: 30 }], .05)),   // (parity round: FACIAL S6's pair lens, a two-shot at the eyes' height pushing in, fov 30, facialActingFilm.js:307-309)
  hl3: framed(haldor, SH.hl3 + .5, CU({ size: 1.6, side: 'front' }), { rate: .06, roll: -.04 }),   // (from the front: the north wall between its windows behind him)
  ga1: framed(galen, SH.ga1 + .5, CU({ size: 1.75, side: 'front' })),
  gaw1: overShoulder(haldor, galen, SH.gaw1 + .3, { back: 1.25, beside: .9 }),
  hr1: framed(haldor, SH.hr1 + .5, CU({ size: 1.6, side: 'front' })),
  ga2: framed(galen, SH.ga2 + .5, CU({ size: 1.75, side: 'front' })),
  gaw2: two(framed([haldor, galen], SH.gaw2 + .5, { size: 1.0, side: 'front', facing: EAST_FACING, height: 'eye', fov: 30 }, { rate: .05 })),   // (parity round: FACIAL S3e's cheated two-shot, fov 30)
  hr2: framed(haldor, SH.hr2 + .5, CU({ size: 1.6, side: 'front' })),
  ga3: framed(galen, SH.ga3 + .5, CU({ size: 1.75, side: 'front' })),
  ga4: two(framed([galen, haldor], SH.ga4 + .5, { size: 1.0, side: 'front', facing: EAST_FACING, height: 'eye', fov: 30 }, { rate: .05 })),   // (parity round: FACIAL S6's pair lens)
  snatch: framed(haldor, SH.snatch + .4, { size: 1.0, side: 'front', height: 'eye', fov: 40, also: [LUV, HTOP] }, { rate: .05 }),
  helmet: framed(haldor, SH.helmet + .5, CU({ size: 1.5, side: 'front' }), { roll: -.04 }),
  gh: framed(galen, SH.gh + .5, CU({ size: 1.75, side: 'front' })),
  hw: followed(haldor, [{ t: 59.4, size: .55, side: 'frontLeft', height: 'chest', fov: 40 }, { t: 61.6, size: .55, side: 'frontLeft', height: 'chest', fov: 40 }], .03),
  // the doors: behind him as he strides to them, impactCam on their bang
  exit: impactCam(followed(haldor, [{ t: 62.3, size: .55, side: 'front', facing: EAST, height: 'chest', fov: 40 }, { t: 64.2, size: .55, side: 'front', facing: EAST, height: 'chest', fov: 40 }], .02), DOOR_HIT),   // (B-28 row 4: from his left side, the east: the shove's arm and the leaf both read, as clip 2's slam from BODY S11's own side; Galen is out of it)   // (from his back-left Galen stood across the lens)
};
CAMS.murder = MU.cam; CAMS.lords = LD.cam; CAMS.march = MA.cam;   // (the flash's own lens: SWORD S10's onStruck, flashes/murder.js)
const shots = SHOTS.map(shot => ({ ...shot, cam: (t, k) => CAMS[shot.name](t, k) }));   // (no f/8 and no typed f-stop: a lens without its own is focused by the look rig on its subject's face)
const ONE = { buckle: haldor, wince: galen, sweep: haldor, slam: haldor, hl1: haldor, hl3: haldor, ga1: galen, gaw1: galen, hr1: haldor, ga2: galen, hr2: haldor, ga3: galen, snatch: haldor, helmet: haldor, gh: galen, hw: haldor, exit: haldor };
const SUBJ = Object.fromEntries(SHOTS.map(s => [s.name, s.name === 'murder' ? MU.subject : s.name === 'lords' ? LD.subject : s.name === 'march' ? MA.subject : ONE[s.name] ?? [haldor, galen]]));
const CLOSE = ['buckle', 'wince', 'hl1', 'ga1', 'hr1', 'ga2', 'hr2', 'ga3', 'helmet', 'gh', 'slam', 'snatch'];
const rig = createLookRig(stage, { default: 'natural' });
LD.lamps.push(...BRAZIER_AT.map(([x, y, z, i]) => rig.practical({ at: at(x, y, z), color: '#ff8a38', intensity: i, distance: 11, size: [.5, .35, .5], glow: 2.4, unlit: null })));   // (FACIAL S5's two braziers, facialActingFilm.js:71-72: the flash's light, lit only in it)
LD.off();
const litShots = rig.shots(shots.map(sh => ({ ...sh, look: sh.name === 'march' ? { name: 'natural', subject: MA.subject, sources: [], close: false } : sh.name === 'lords' ? t => ({ name: 'natural', subject: LD.nearest(t), time: 'interior', side: 'face', sources: LD.lamps, close: true }) : { name: 'natural', subject: SUBJ[sh.name], sources: sh.name === 'murder' ? MU.sources : sets.lightSources, close: CLOSE.includes(sh.name) } })));   // (the flash's look: the hall's own, FACIAL S5's HALL: interior, the face side, the two braziers)

compactCast(cast, { skipHidden: true });
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 1010, ...MIX, ...opts });
await director.mount({ shots: litShots, light: (site, t) => (shotAt(t).name === 'murder' ? sets.light(site, t, MU.key) : shotAt(t).name === 'lords' ? sets.light(site, t, LD.key) : shotAt(t).name === 'march' ? sets.light(site, t, MA.key) : sets.light(site, t)), directors, soundtrack, wavBase64, reset() {} });
Object.assign(window.pilot, { solidsAllow: [], cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS,
  debug: { MU, MC, MA, NC, LD, LC, GATE, shove, rims: { pHa, rimHead, rimUp, rimTable, onHead, CEN, HH, HBASE, RIM, mTk, mSl, mSn, mCr, mid }, stage, at, sets, haldor, galen, helmet, wH, mSl, mSn, mSw, hand: handOf, poseAt: t => directors.keep(t) } });
