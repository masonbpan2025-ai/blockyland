import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import * as Camera from '../../../cineCrowdShots.js';
import { pushIn } from '../../../cineShots.js';
import { faceScript } from '../../../cineFaceAct.js';
import * as G from '../../../cineGesture.js';
import { route } from '../../../cineGait.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { makeFeastWorld, makeFeastCast, makeCups, makeRiches, makeGem, feastBodies, fist, yawQuat, ST, W2, F, SEAT, MK, YAW, LENS, TY } from './chuFeast.js';
import { E, END, FPS, FRAMES, LINES, S, SHOTS, L_C, L_Z, TAKE } from './clip15/timeline.js';
import { MIX, makeSound } from './clip15/sound.js';
export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX };

// Clip 15 (II.3b, Zoltan's "seize" and Cyrus's laugh, 637 BC), the speed process, 2026-12-19, on clip 14's shared module (chuFeast.js): the same deck, table, cups, figures, light and lenses, opening on clip 14's last frame (Zoltan's face, the same lens
// still pushing in). Every moment is its skill's: Zoltan's scowl (FACE S2) and the hand that goes to the hilt (the arm move the story names), his step in to the king's ear (walked), the hiss (the tilted push-in is CAMERA S14), Cyrus's laugh with the head
// back (FACE S4's joy) and his cup lifted to Caspian (ARM G8, shot from the side away from his cup hand, clip 10's lesson), Caspian's cup lifted in answer (G8, from the north, away from his cup hand). Every other arm hangs.
const world = await makeFeastWorld({ dayAt: [-1, -1] });
const { stage } = world;
const cast = await makeFeastCast();
const { caspian, cyrus, zoltan, servant } = cast;
const { PI } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = (x, y, z) => V(...ST(x, F + y, z));
const smooth = (a, b, x) => T.MathUtils.smoothstep(x, a, b);
const yawToward = (dx, dz) => Math.atan2(-dx, -dz);
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };
const CARRY = [.02, -.5, .5];

let director = null;
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const story = { id: 'broken-blocks-4-clip15', subsEndAtCut: true, title: '破碎方块纪元', englishTitle: 'The Exiled Hegemon \u00b7 The seize and the laugh', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: S.seize + 2, duration: END, fps: FPS, lines: LINES, labels: [] };
director = await createDirector({ story, stage, cast: cast.all, audioDir: K.AUDIO_DIR });
const B = feastBodies({ act, cast });
const cups = makeCups(stage, { clay: 0x5a3822, rough: 1 }), gem = makeGem(stage.scene, cyrus), riches = makeRiches(stage.scene);
const capFist = fist('caspian'), cyFist = fist('cyrus'), qE = yawQuat(YAW.caspian);

// ================================================================== the arm moves
const pz = G.perform(zoltan), pc = G.perform(caspian), pcy = G.perform(cyrus);
const HIP = () => G.spot(zoltan, 'hip', { side: 'R' }, V(0, 0, 0));
const HIPPT = () => { zoltan.updateMatrixWorld(true); return zoltan.handR.getWorldPosition(V(0, 0, 0)); };
// (the lead, 2026-12-19: no arm move: the sword stays in his fist at his hip, point down as the cast carries it, and the hand 'closes on the hilt' as the creak under the close shot; the raised hand swung the blade up into a glint)
pcy.add(-1.4, G.pickUp(cyrus, { side: 'R', at: cyFist, carry: CARRY, lean: .05, tempo: .85 }));                                                     // (clip 14's: the cup is in his hand at the carry)
const TOASTPT = V(...ST(-79.15, TY + .4, 38.95));
pcy.add(E.TOAST, { R: [{ f: 0, arm: CARRY }, { f: 13, world: TOASTPT, ease: 'inout', bow: .08, drag: .4 }, { f: 52, world: TOASTPT, live: .004 }, { f: 68, arm: CARRY, ease: 'inout', bow: .1, elbow: 'down', drag: .5 }, { f: 2400, arm: CARRY }],
  body: [{ f: -4, v: {} }, { f: 12, v: { lean: .05, look: TOASTPT, lookAmt: .3 }, ease: 'inout' }, { f: 52, v: { lean: .05 } }, { f: 70, v: {}, ease: 'inout' }] });                  // ARM G8: the cup lifted to Caspian
const mLift = pc.add(E.CASLIFT, G.pickUp(caspian, { side: 'R', at: capFist, carry: CARRY, lean: .05, tempo: .85 }));                                   // ARM G8: Caspian lifts his own in answer

const LIFTPT = V(...ST(-79.93, TY + .56, 39.3));
pc.add(E.CASLIFT + 1.3, { R: [{ f: 0, arm: CARRY }, { f: 14, world: LIFTPT, ease: 'inout', bow: .08, drag: .4 }, { f: 2400, world: LIFTPT, live: .004 }] });   // and raises it a little more to Cyrus, held
function things(t) {
  const c = cups.caspian, k = cups.cyrus;
  if (t < mLift.grab) { c.position.copy(capFist); c.quaternion.copy(qE); } else { caspian.handR.getWorldPosition(c.position); G.cupFrame(caspian, 'R', 0, c.quaternion); }
  cyrus.handR.getWorldPosition(k.position); G.cupFrame(cyrus, 'R', 0, k.quaternion);
}

// ================================================================== the bodies
const ZM = W2(...MK.zoltan), ZN = W2(-78.15, 38.2), ZY = yawToward(MK.cyrus[0] + 78.15, MK.cyrus[1] - 38.2);
const ZO = route([[0, ZM[0], ZM[1], { yaw: YAW.zoltan }], [E.STEP, ZM[0], ZM[1]], [E.STEPEND, ZN[0], ZN[1], { yaw: ZY }], [E.BACK, ZN[0], ZN[1]], [E.BACK + 1.4, ZM[0], ZM[1], { yaw: YAW.zoltan }], [END, ZM[0], ZM[1]]], { leg: zoltan, accel: .3, turnTime: .35 });
const SV = W2(-84.4, 39.6);
const leanZ = t => .52 * (smooth(E.STEP + .5, E.STEPEND + .35, t) - smooth(E.BACK, E.BACK + .9, t));
const laughK = t => smooth(L_C - .1, L_C + .3, t) * (1 - smooth(L_C + 2.3, L_C + 3.2, t));
function poseDeck(t) {
  { const w = B.m(...MK.caspian, YAW.caspian); B.seat(caspian, MK.caspian, YAW.caspian, t, pc.pose(t, w, { ...B.idle.caspian(t), ...B.ARMS, sit: true, seat: SEAT, y: F })); }
  { const w = B.m(...MK.cyrus, YAW.cyrus), k = laughK(t), idle = B.idle.cyrus(t);
    B.seat(cyrus, MK.cyrus, YAW.cyrus, t, pcy.pose(t, w, { ...idle, ...B.ARMS, lean: (idle.lean ?? 0) - .1 * k + .02 * k * Math.sin(t * 17), sit: true, seat: SEAT, y: F })); B.staff(); }
  { const w = ZO(t), idle = B.idle.zoltan(t); act(zoltan, { ...w, y: F }, t, pz.pose(t, { ...w, y: F }, { ...idle, lean: (idle.lean ?? 0) + leanZ(t), y: F })); zoltan.updateMatrixWorld(true); }
  act(servant, { x: SV[0], z: SV[1], yaw: PI / 2, y: F }, t, { ...B.idle.servant(t), y: F }); servant.updateMatrixWorld(true);
  B.court(t); things(t); gem.update(true); world.flicker(t);
}

// ================================================================== faces
const STERN = { lidU: .3, lidL: .25, browY: -.5, browTilt: 16, smile: -.15, mouthW: 1.9, headRoll: 0 };
const SCOWL = { lidU: .36, lidL: .36, browY: -.65, browTilt: 18, smile: -.4, mouthW: 1.9, headRoll: 0 };
const AMUSED = { lidU: .3, lidL: .32, browY: .12, browTilt: -2, mouthW: 2.3, smile: .8, headPitch: .02, headRoll: 0 };
const LAUGH = { lidU: .46, lidL: .42, browY: .3, browTilt: -4, mouthOpen: .8, mouthW: 2.8, smile: 1, teeth: 1, blush: .15, headPitch: .26, headRoll: .05 };   // FACE S4: the joy, the head going back with it
const caspHead = () => headOf(caspian), cyHead = () => headOf(cyrus), zoHead = () => headOf(zoltan);
const faceActors = { caspian, cyrus, zoltan, servant };
const BEATS = [
  ['caspian', 0, 'resolve', .6, cyHead], ['caspian', S.cas, 'calm', .7, zoHead], ['caspian', S.cas + .9, 'calm', .75, cyHead], ['caspian', S.casR + .6, 'smile', .3, cyHead], ['caspian', E.CASLIFT + .9, 'smile', .5, cyHead],
  ['cyrus', 0, STERN, .6, caspHead], ['cyrus', L_Z + 2.4, STERN, .75, caspHead], ['cyrus', S.laugh - .15, LAUGH, 1, caspHead], ['cyrus', L_C + 2.6, AMUSED, .95, caspHead],
  ['zoltan', 0, 'fury', .8, caspHead], ['zoltan', S.hilt, SCOWL, .9, caspHead], ['zoltan', L_Z - .4, SCOWL, .85, cyHead], ['zoltan', E.BACK - .1, SCOWL, .8, caspHead], ['zoltan', S.zEnd, 'fury', .8, caspHead],
  ['servant', 0, 'calm', .4, caspHead],
].map(([who, t, emotion, amount, look]) => ({ who, t, emotion, amount, ...(look ? { look } : {}) }));
const face = faceScript({ cast: faceActors, duration: END, cuts: SHOTS.slice(1).map(s => s.at), opening: { caspian: 'resolve', cyrus: STERN, zoltan: 'fury', servant: 'calm' }, beats: BEATS,
  lines: [{ ...LINES[0], emotion: SCOWL, amount: .9, after: SCOWL, look: cyHead }, { ...LINES[1], emotion: LAUGH, amount: .85, after: AMUSED, look: caspHead }] });
function applyFaces(t) {
  const on = ['caspian', 'cyrus', 'zoltan', 'servant'];
  for (const n of on) faceActors[n].updateMatrixWorld(true);
  face.apply(t, on, { headShare: .22 });
  for (const n of on) if (faceActors[n].head) K.holdHead(faceActors[n].head);
  face.apply(t, on, { headShare: .22, eyesOnly: true });
}
const directors = { deck: t => { poseDeck(t); applyFaces(t); } };

// ================================================================== the lenses
const fixed = (pos, look, fov, rate = .01, from = 0) => pushIn(() => ({ pos, look, fov }), { from, rate });
const few = (cam, list, o = { behind: 6 }) => (t, k) => Camera.fewSharp(cam(t, k), list.map(f => (typeof f === 'function' ? f() : headOf(f))), o);
const lens = (name, shot, { fov = LENS[name].fov, rate = .008, pos = LENS[name].pos, look = LENS[name].look, from = S[shot] } = {}) => fixed(P(pos[0], pos[1] + (name === 'caspianR' ? .28 : 0), pos[2]), P(...look), fov, rate, from);   // (the reverses over the cup side are shot a little high, over Cyrus's raised cup)
const tilt = (cam, from, r0, rate) => (t, k) => ({ ...cam(t, k), roll: r0 + rate * (t - from) });   // CAMERA S14: the horizon leaning further as the lens pushes in
const CAMS = {
  zface: few(lens('zoltan', 'zface', { rate: .01, from: -2.5 }), [zoltan]),
  hilt: few(lens('zoltan', 'hilt', { pos: [-81.8, 2.4, 40.2], look: [-77.72, 1.45, 36.9], fov: 19, rate: .01, from: -.5 }), [zoltan], { behind: 6, share: .06, soft: .45 }),
  seize: few(tilt(lens('askA', 'seize', { pos: [-81.2, 1.75, 37.6], look: [-78.3, 1.65, 38.75], fov: 30, rate: .05 }), S.seize, .02, .05), [zoltan, cyrus]),
  cas: few(lens('caspianSide', 'cas', { pos: [-77.5, 3.0, 35.7], look: [-80.4, 1.45, 39.2], fov: 19, rate: .01 }), [caspian]),
  laugh: few(lens('cyrus', 'laugh', { fov: 19, pos: [-81.6, 1.65, 41.5], look: [-78.5, 1.65, 39.2], rate: .012 }), [cyrus]),
  casR: few(lens('caspianR', 'casR', { pos: [-76.9, 1.72, 37.0], fov: 17, rate: .01 }), [caspian]),
  toast: few(lens('cyrus', 'toast', { fov: 26, pos: [-82.4, 1.7, 42.4], look: [-79.0, 1.55, 39.2], rate: .008 }), [cyrus]),
  casLift: few(lens('downIns', 'casLift', { pos: [-79.5, 1.75, 35.0], look: [-80.1, 1.5, 39.3], fov: 20, rate: .006 }), [caspian, () => LIFTPT], { behind: 6, share: .05, soft: .4 }),
  zEnd: few(lens('zoltan', 'zEnd', { rate: .008 }), [zoltan]),
  wide: few(lens('wide', 'wide', { rate: .006 }), [caspian, cyrus, zoltan]),
};
const shots = SHOTS.map(shot => ({ ...shot, cam: (t, k) => { if (stage.camera.near !== .15) { stage.camera.near = .15; stage.camera.updateProjectionMatrix(); } return CAMS[shot.name](t, k); } }));
const SUBJ = { zface: [zoltan], hilt: [zoltan], seize: [zoltan, cyrus], cas: [caspian], laugh: [cyrus], casR: [caspian], toast: [cyrus], casLift: [caspian], zEnd: [zoltan], wide: [caspian, cyrus, zoltan] };
const CLOSE = ['zface', 'hilt', 'seize', 'cas', 'laugh', 'casR', 'toast', 'casLift', 'zEnd'];
const litShots = world.night.rig.shots(shots.map(sh => ({ ...sh, look: world.lookOf({ subject: SUBJ[sh.name], close: CLOSE.includes(sh.name) }) })));

compactCast(cast.all, { skipHidden: true });
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 415, ...MIX, ...opts });
await director.mount({ shots: litShots, light: (site, t) => world.light('deck'), directors, soundtrack, wavBase64, reset() {} });
Object.assign(window.pilot, { cast: cast.all, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS, debug: { face, poseDeck, applyFaces, headOf, F, stage, world, cast, cups, gem, CAMS, B, pz, pcy, pc } });
