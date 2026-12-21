import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import * as Camera from '../../../cineCrowdShots.js';
import { pushIn } from '../../../cineShots.js';
import { createLookRig } from '../../../cineLook.js';
import { faceScript } from '../../../cineFaceAct.js';
import { route } from '../../../cineGait.js';
import { circlet } from '../../../cineFigureSurface.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import * as R from '../../../cineRide.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { strip, KIT_PROPS } from './copperHall.js';
import { bannerGroup } from './redwater/props.js';
import { makeEarthWorld, makeEnvoy, makeTray, makeRedBow, bowQuat, lateLook, groundY, EM, EW, F, LOWER, PLAZA } from './earthmound.js';
import { E, END, FPS, FRAMES, LINES, S, SHOTS } from './clip33/timeline.js';
import { MIX, makeSound } from './clip33/sound.js';
import { seatSize, dayHorse } from './qinHost.js';
export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX };

// Clip 33 (V.1a, Earthmound, 632 BC: the lords climb, the red bow), the speed process, 2026-12-20, on the new module `earthmound.js` (the palace Jin built for the Emperor: the terraces, the wide steps, the plaza, the hall's open front; clips 34-36 load it too).
// Three lords ride in on chestnut, cream and brown horses and swing down at the foot of the terrace (HORSE S13); the seven (six lords and Corin) climb the wide steps as a column (CROWD S10-S12), walk to the line before the hall and stand, every face its own (FACE S5);
// Emperor Ilian steps out of the hall with his servant and the silver tray, Caspian climbs to him and kneels (kneelBeside); Ilian lifts the red bow off the tray and places it in his hands (ARM G6-G7); `ep4-crown`, with three 9-frame flashes
// (held on Ilian's face until clips 22, 26 and 32 are loaded in); Caspian on one knee, the bow in his hands. Arms at rest unless the story names the move: the pick, the give, the take.
const sets = await makeEarthWorld();
const { stage, scene } = sets;
const { PI } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = (x, h, z) => V(...EM(x, F + h, z));                           // a point of Earthmound (its own coordinates), h over the ground (the plaza is 6, the lower terrace 3)
const [OX, OZ] = EW(0, 0);
const gy = (x, z) => groundY(x - OX, z - OZ);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => T.MathUtils.smoothstep(x, a, b);
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };
const CARRY = [.02, -.5, .5];
const NORTH = 0, SOUTH = PI, EAST = -PI / 2, WEST = PI / 2;

// ================================================================== the cast
const mk = async (id, name) => strip(await K.makeFigure(id, { name }), KIT_PROPS);
const [magnus, qi, lucian, corin, milo, west, cairn, ilian, caspian] = await Promise.all([['magnus', 'magnus'], ['qiPrince0', 'qi'], ['lucian', 'lucian'], ['corin', 'corin'], ['milo', 'milo'], ['westmarchDuke', 'west'], ['cairnholdDuke', 'cairn'], ['emperorIlian', 'ilian'], ['caspian', 'caspian']].map(([id, n]) => mk(id, n)));
const servant = strip(await makeEnvoy('servant'), KIT_PROPS);
circlet(qi, { colour: '#e0b040', gem: null, seed: 211 });                 // C-7: Haldor's son with a circlet [D]
const GUARD_IDS = ['qiSwordsman0', 'sorrelSoldier0'];
const GUARD_AT = [];
for (const side of [-1, 1]) for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) GUARD_AT.push([side * (10.5 + 2.4 * c + .4 * (r % 2)), 17.0 + 2.3 * r + .15 * ((c * 3) % 2)]);
const guards = await Promise.all(GUARD_AT.map((_, i) => mk(GUARD_IDS[i % 2], 'guard' + i)));
for (const f of [caspian, ilian, qi, lucian, west, cairn, servant, magnus]) K.robeWalking(f);
const cast = [magnus, qi, lucian, corin, milo, west, cairn, ilian, caspian, servant, ...guards];

let director = null;
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const story = { id: 'broken-blocks-4-clip33', subsEndAtCut: true, title: '破碎方块纪元', englishTitle: 'The Exiled Hegemon \u00b7 Earthmound', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: S.tray + 3.0, duration: END, fps: FPS, lines: LINES, labels: [] };
director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });

// ================================================================== the red bow (the game's, as episode 3's card), the silver tray, banners
const bow = makeRedBow(); scene.add(bow);
const TRAY = await makeTray(stage);
scene.add(TRAY.group);
const banners = [];
for (const [x, z, a, b] of [[-7.5, 9.0, 0x9a2a22, 0xd8b040], [7.5, 9.0, 0x9a2a22, 0xd8b040], [-14, 6.5, 0x2a5a9a, 0xe0d8c0], [14, 6.5, 0x7a2a6a, 0xe0d8c0], [-19, 8.5, 0x2a7a4a, 0xe0d8c0], [19, 8.5, 0xc08a2a, 0xf0ead0], [-8.5, 29.5, 0x9a2a22, 0xd8b040], [8.5, 29.5, 0x9a2a22, 0xd8b040], [-22, 28, 0x2a5a9a, 0xe0d8c0], [22, 28, 0x2a7a4a, 0xe0d8c0]]) {
  const b2 = bannerGroup(a, b, 1); b2.userData.cloth = b2.children[3]; const y = x * x > 0 ? groundY(x, z) : F; b2.position.set(...EM(x, y + .8 - F + F, z)); b2.rotation.y = .3 * Math.sin(x * 3.1 + z); scene.add(b2); banners.push(b2);
}
const REST = A.addPose(A.POSES.restStand, { lean: .02, spine: .02, headPitch: .02 });
const upper = p => { const { footL, footR, hips, x, z, yaw, phase, stride, ...rest } = p; return rest; };
const live = (seed, base = REST, energy = .04, kinds = ['glance']) => { const i = A.idle(seed, { base, energy, kinds }); return t => upper(i(t)); };
const noArms = p => { const q = { ...p }; for (const k of ['armL', 'armR', 'elbowL', 'elbowR', 'wristL', 'wristR']) delete q[k]; return q; };
const actR = (f, w, t, q) => { const r = A.resolve(f, { x: w.x, z: w.z, yaw: w.yaw, y: w.y }, { ...q, y: w.y }); act(f, { ...w, x: r.x, z: r.z, yaw: r.yaw, y: w.y }, t, { ...r.q, y: w.y }); };

// ================================================================== the marks (Earthmound's own coordinates, north is -z); the world's by EW
const W = (x, z) => EW(x, z);
const wp = (t, x, z, o) => [t, ...W(x, z), ...(o ? [o] : [])];
const SLOT = { magnus: [-8.0, 3.0], qi: [-5.8, 3.0], lucian: [-3.6, 3.0], corin: [-1.95, 3.55], milo: [2.0, 3.0], west: [4.2, 3.0], cairn: [6.4, 3.0] };
const LANE = { magnus: -1.5, qi: 1.5, lucian: -1.5, corin: 1.5, milo: -1.5, west: 1.5, cairn: 0 };
const ROW = { magnus: 0, qi: 0, lucian: 1, corin: 1, milo: 2, west: 2, cairn: 3 };
const LORD = { magnus, qi, lucian, corin, milo, west, cairn };
const FOOT = { corin: [5.2, 35.3], milo: [7.0, 35.6], west: [8.8, 35.3], cairn: [10.4, 35.6] };           // already down, waiting at the foot of the terrace
const RIDERS = { lucian: { coat: 'creamy', x: 3.2, z: 36.7, k: 0 }, qi: { coat: 'chestnut', x: -.5, z: 36.3, k: 1 }, magnus: { coat: 'brown', x: -4.2, z: 36.8, k: 2 } };

// ================================================================== the three riders: HORSE S4 (they ride in), S13 (they swing down at the foot of the terrace)
const mounts = {}; let NOWR = 0;
const RIDE_ORDER = ['lucian', 'qi', 'magnus'];
for (const name of RIDE_ORDER) {
  const cfg = RIDERS[name], rider = LORD[name], arr = E.ARR[cfg.k], offT = E.OFF[cfg.k];
  let built = null, lastErr = null;
  for (const size of [Math.min(1.5, seatSize(rider)), 1.44, 1.36, 1.28, 1.2, 1.1]) {
    try {
      const horse = R.createRideHorse({ name: name + 'Horse', coat: cfg.coat, size }); dayHorse(horse); scene.add(horse);
      const keys = [[arr - 3.4, ...W(cfg.x - 19, cfg.z + .2)], [arr - .9, ...W(cfg.x - 3.6, cfg.z)], [arr, ...W(cfg.x, cfg.z), { stop: true }], [END + 30, ...W(cfg.x, cfg.z), { stop: true }]];
      const path = R.ridePath(keys, { horse, groundAt: () => F, yaw0: EAST });
      const off = R.getOff(horse, rider, path, { at: offT, groundAt: () => F });
      built = { horse, path, off }; break;
    } catch (e) { lastErr = e; console.warn('clip33: horse size ' + size + ' for ' + name + ': ' + e.message); }
  }
  if (!built) throw lastErr;
  const { horse, path, off } = built;
  const m = R.createMount(horse, rider, q => { const { x, z, yaw, ...rest } = q; act(rider, { x, z, yaw }, NOWR, rest); });
  mounts[name] = { horse, path, off, m };
}
const dust = A.createDustInstanced(scene, { color: 0xcdb78c, max: 700, life: .8, opacity: .3 });
for (const name of RIDE_ORDER) for (const e of R.dustEvents(mounts[name].path, { from: mounts[name].path.t0, to: E.ARR[RIDERS[name].k] + .8, amount: .8 })) dust.burst(e);
const STAND = {};
for (const name of RIDE_ORDER) { const o = mounts[name].off, q = o(Math.min(S.climb1 - .02, E.OFF[RIDERS[name].k] + 3.0)); STAND[name] = { x: q.x, z: q.z, yaw: q.yaw }; }
console.info('clip33 stand', JSON.stringify(Object.fromEntries(Object.entries(STAND).map(([k, v]) => [k, [+(v.x - OX).toFixed(2), +(v.z - OZ).toFixed(2), +v.yaw.toFixed(2)]]))), 'land', RIDE_ORDER.map(n => +mounts[n].off.land.toFixed(2)));

// ================================================================== the walks (cineGait routes, one per shot: the cut between the flights and the plaza is the film's, no one crosses a cut)
const startOf = n => STAND[n] ? [STAND[n].x - OX, STAND[n].z - OZ, STAND[n].yaw] : [...FOOT[n], NORTH];
const DELAY = [0, .5, 1.0, 1.4];
const segA = n => { const [sx, sz, sy] = startOf(n), d = S.climb1 + DELAY[ROW[n]], ln = LANE[n];
  return route([wp(-1, sx, sz, { yaw: sy }), wp(d, sx, sz), wp(d + .9, ln, 34.3, { yaw: NORTH }), wp(d + 3.1, ln, 30.2, { yaw: NORTH }), wp(END + 30, ln, 30.2)], { leg: LORD[n], accel: .3, turnTime: .45 }); };
const segB = n => { const ln = LANE[n], z0 = 14.2 + 1.5 * ROW[n]; return route([wp(S.climb2 - 1, ln, z0 + 1.4, { yaw: NORTH }), wp(S.climb2, ln, z0, { yaw: NORTH }), wp(S.climb2 + 3.1, ln, z0 - 3.9, { yaw: NORTH }), wp(END + 30, ln, z0 - 3.9)], { leg: LORD[n], accel: .3, turnTime: .4 }); };
const segC = n => { const ln = LANE[n], [sx, sz] = SLOT[n], z0 = 5.5 + .8 * ROW[n], arr = S.top + 2.2 + .35 * ROW[n];
  return route([wp(S.top - 1, ln, z0 + 1.4, { yaw: NORTH }), wp(S.top, ln, z0, { yaw: NORTH }), wp(arr, sx, sz, { yaw: NORTH }), wp(END + 30, sx, sz, { yaw: NORTH })], { leg: LORD[n], accel: .3, turnTime: .4 }); };
const wait = n => { const [sx, sz, sy] = startOf(n); return route([wp(-1, sx, sz, { yaw: sy }), wp(END + 30, sx, sz)], { leg: LORD[n] }); };
const SEG = {}; for (const n of Object.keys(LORD)) SEG[n] = { A: segA(n), B: segB(n), C: segC(n), wait: wait(n) };
const IL_H = route([wp(S.hall - 1, .1, -9.4, { yaw: SOUTH }), wp(S.hall + .1, .1, -8.9), wp(S.hall + 2.1, .1, -5.4, { yaw: SOUTH }), wp(END + 30, .1, -5.4)], { leg: ilian, accel: .3, turnTime: .4 });
const IL_I = route([wp(S.ilian - 1, .1, 3.3, { yaw: SOUTH }), wp(S.ilian, .1, 3.9), wp(S.ilian + 2.9, .1, 8.55, { yaw: SOUTH }), wp(END + 30, .1, 8.55, { yaw: SOUTH })], { leg: ilian, accel: .3, turnTime: .4 });
const SV_YAW = Math.atan2(-(.1 + .95), -(8.55 - 8.1));
const SV_H = route([wp(S.hall - 1, -.95, -10.2, { yaw: SOUTH }), wp(S.hall + .3, -.95, -9.7), wp(S.hall + 2.3, -.95, -6.2, { yaw: SOUTH }), wp(END + 30, -.95, -6.2)], { leg: servant, accel: .3, turnTime: .4 });
const SV_I = route([wp(S.ilian - 1, -.95, 3.9, { yaw: SOUTH }), wp(S.ilian + .1, -.95, 4.4), wp(S.ilian + 3.0, -.95, 8.1, { yaw: SOUTH }), wp(S.ilian + 3.7, -.95, 8.1, { yaw: SV_YAW }), wp(END + 30, -.95, 8.1, { yaw: SV_YAW })], { leg: servant, accel: .3, turnTime: .5 });
const CAS = route([wp(S.capClimb - 1, .2, 16.4, { yaw: NORTH }), wp(S.capClimb, .2, 14.9), wp(S.capClimb + 3.2, .2, 10.35, { yaw: NORTH }), wp(END + 30, .2, 10.35, { yaw: NORTH })], { leg: caspian, accel: .3, turnTime: .4 });

// ================================================================== the bodies and the gestures
const idle = { magnus: live(611, A.addPose(REST, { lean: .0 }), .03), qi: live(612, REST, .045, ['glance', 'adjust']), lucian: live(613, REST, .04), corin: live(614, REST, .03), milo: live(615, REST, .03),
  west: live(616, REST, .035), cairn: live(617, A.addPose(REST, { lean: .04, spine: .03 }), .05, ['glance', 'adjust']), ilian: live(618, REST, .03), caspian: live(619, REST, .03), servant: live(620, REST, .025) };
const guardIdle = guards.map((g, i) => live(640 + i, REST, .03));
const pI = G.perform(ilian), pC = G.perform(caspian);
// Caspian kneels (a stance: footL / footR / hips, solved by A.resolve) at the top of the steps; his arms hang unless the story gives the bow
const UPRIGHT = { lean: -.24, spine: -.1, twist: 0, tilt: 0, headPitch: .3, headYaw: 0, headRoll: 0, armL: [-.95, .12], elbowL: -.6, armR: [-.55, .2], elbowR: -1.1, wristR: [1.9, 0, 0] };
const KNEEL = A.addPose(A.posesFor(caspian).kneelBeside, UPRIGHT);
const kneelK = t => smooth(E.KNEEL0, E.KNEEL0 + .85, t);
const HANDAT = P(.15, 7.1, 9.32);
let BOWAT = V(0, 0, 0), pickM = null, giveM = null, takeM = null;
function poseServant(t) {
  const hall = t < S.ilian - .5, w = hall ? SV_H(t) : SV_I(t), y = gy(w.x, w.z), base = noArms(idle.servant(t));
  servant.visible = t >= S.hall - .6; TRAY.group.visible = servant.visible;
  const ww = { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0, y };
  act(servant, ww, t, { ...base, y }); servant.updateMatrixWorld(true);
  const h = K.trayBefore(servant, TRAY, { drop: .385, fwd: .5 }); TRAY.update(t); act(servant, ww, t, { ...base, ...h.ik, y });
}
function poseIlian(t) {
  const w = t < S.ilian - .5 ? IL_H(t) : IL_I(t), y = gy(w.x, w.z); ilian.visible = t >= S.hall - .6;
  const ww = { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0, y };
  act(ilian, ww, t, pI.pose(t, ww, { ...idle.ilian(t), y })); ilian.updateMatrixWorld(true);
}
function poseCaspian(t) {
  const w = CAS(t), y = gy(w.x, w.z), ww = { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0, y }; caspian.visible = t >= S.capClimb - .2;
  const k = kneelK(t);
  if (k <= .002) { act(caspian, ww, t, pC.pose(t, ww, { ...idle.caspian(t), y })); caspian.updateMatrixWorld(true); return; }
  const base = A.blendPose(REST, KNEEL, k * .95, caspian), q = pC.pose(t, ww, { ...base, y });
  actR(caspian, { ...ww, phase: 0, stride: 0 }, t, q); caspian.updateMatrixWorld(true);
}
function poseLord(n, t) {
  const f = LORD[n], seg = t < S.climb1 ? SEG[n].wait : t < S.climb2 ? SEG[n].A : t < S.top ? SEG[n].B : SEG[n].C;
  const riding = RIDERS[n] && t < E.OFF[RIDERS[n].k] + 3.0;
  if (riding) {
    const mo = mounts[n]; NOWR = t; mo.horse.visible = f.visible = true;
    if (t < E.OFF[RIDERS[n].k]) { mo.horse.pose(mo.path.at(t)); mo.m.ride(mo.path.at(t), { path: mo.path, hands: 'reins' }); return; }
    const q = mo.off(t); mo.horse.pose(t < mo.off.land + .3 ? mo.off.horse(mo.path.at(t), t) : mo.path.at(t)); act(f, { x: q.x, z: q.z, yaw: q.yaw }, t, q); mo.off.finish(q); return;
  }
  if (RIDERS[n]) mounts[n].horse.pose(mounts[n].path.at(t));
  const w = seg(t), y = gy(w.x, w.z); act(f, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0, y }, t, { ...idle[n](t), y });
}
function poseGuards(t) { guards.forEach((g, i) => { const [x, z] = GUARD_AT[i], [wx, wz] = W(x, z); act(g, { x: wx, z: wz, yaw: NORTH, y: gy(wx, wz) }, t, { ...guardIdle[i](t), y: gy(wx, wz) }); }); }
// the gestures: ARM G6 (Ilian lifts the red bow off the tray), G7 (holds it out and lets go), the take (Caspian's hands)
{ poseServant(E.PICK - .3); servant.updateMatrixWorld(true); TRAY.group.updateMatrixWorld(true); BOWAT.copy(TRAY.group.localToWorld(V(0, .075, 0))); }
pickM = pI.add(E.PICK, G.pickUp(ilian, { side: 'R', at: BOWAT.clone(), lean: .08, carry: CARRY, reach: 12, wait: 3 }));
giveM = pI.add(E.GIVE, G.give(ilian, { side: 'R', to: HANDAT, wait: Math.round((E.TAKE + 16 / FPS - E.GIVE) * FPS) - 11, lean: .05, look: () => headOf(caspian), lookAmt: .8, from: { arm: CARRY } }));
takeM = pC.add(E.TAKE, G.take(caspian, { side: 'R', at: HANDAT, off: [0, 0, .1], wait: 5, lean: .03, look: () => headOf(ilian), carry: CARRY }));
pC.add(takeM.end, { R: [{ f: 0, arm: CARRY }, { f: 2400, arm: CARRY }] });
const LHAND = () => { caspian.updateMatrixWorld(true); return gripOf2(caspian).add(V(-.42, 0, 0)); };
const gripOf2 = f => f.handR.localToWorld(V(0, -.12, .06));
pC.add(E.TAKE + .1, { L: [{ f: 0, rest: true }, { f: 16, world: LHAND, ease: 'inout' }, { f: 2400, world: LHAND }] });                          // the other hand under the bow's far limb (the bow lies across both hands)
// the bow (the archery kit's, red): lying across the tray's diagonal (string up); in Ilian's fist from the grab, held out broadside to the lens (its curve in the picture); across Caspian's two hands from the take (the string up, as an offering)
const UP = V(0, 1, 0), _q = new T.Quaternion(), _qa = new T.Quaternion(), _qb = new T.Quaternion();
const gripOf = f => f.handR.localToWorld(V(0, -.12, .06));
const camPos = () => stage.camera.position;
function bowAt(t) {
  const trayQ = TRAY.group.getWorldQuaternion(_q), diag = V(.8, 0, .6).applyQuaternion(trayQ);
  const posA = TRAY.group.localToWorld(V(0, .075, 0)), qA = bowQuat(diag, UP, _qa.clone());
  const gI = gripOf(ilian), toCam = camPos().clone().sub(gI).setY(0).normalize(), qB = bowQuat(V(.06, 1, 0), toCam.clone().cross(UP), _qb.clone());   // upright, its curve (the Y-Z plane) broadside to the lens
  const hr = gripOf(caspian), across = V(1, 0, 0);                       // Caspian faces north: east-west is across his hands
  const posC = hr.clone().add(V(-.21, .05, 0)), qC = bowQuat(across, UP, new T.Quaternion());
  if (t < pickM.grab) { bow.position.copy(posA); bow.quaternion.copy(qA); }
  else if (t < giveM.taken) { const k = smooth(pickM.grab, pickM.grab + .5, t); bow.position.copy(gI.clone().lerp(posA, 0 * k)); bow.quaternion.copy(qA).slerp(qB, k); }
  else { const k = smooth(giveM.taken, giveM.taken + .5, t); bow.position.copy(gI.clone().lerp(posC, k)); bow.quaternion.copy(qB).slerp(qC, k); }
  bow.visible = TRAY.group.visible; bow.updateMatrixWorld(true);
}

// ------------------------------------------------------------------ the faces
const WARM = { lidU: .05, lidL: .05, browY: .22, smile: .55, smirk: 0, mouthW: 1.5, headPitch: -.02 };                   // the Emperor's warm, proud and moved
const POLITE = { lidU: .02, lidL: .12, browY: .32, browTilt: 3, smile: .8, mouthW: 1.3, headRoll: .06, headPitch: .04 };  // Cairnhold: very small, very polite
const EAGER = { lidU: -.05, lidL: 0, browY: .3, smile: .3, mouthW: 1.2, headPitch: -.03 };                              // the young Duke of Qi
const MOVED = { lidU: .07, lidL: .1, browY: .3, browTilt: -4, smile: .1, mouthW: 1.1, headPitch: -.04 };                  // Caspian kneeling to the bow: set and moved
const SNIFF = { lidU: .3, lidL: .08, browY: .12, smirk: .2, smile: .0, mouthW: 1.1, headPitch: -.05 };                  // Westmarch
const faceActors = { magnus, qi, lucian, corin, milo, west, cairn, ilian, caspian, servant };
const FAR = () => P(0, 7.2, 22);
const BEATS = [
  ['magnus', 0, 'resolve', .6, FAR], ['magnus', S.faceA - .2, 'resolve', .8, () => P(-8, 8, -9)], ['magnus', S.hall + .4, 'resolve', .6, () => headOf(ilian)],
  ['qi', 0, 'calm', .5, FAR], ['qi', S.faceA + 1.0, EAGER, 1, () => P(-5.8, 8, -9)], ['qi', S.hall + .4, EAGER, .8, () => headOf(ilian)],
  ['lucian', 0, 'calm', .5, FAR], ['lucian', S.faceA + 2.2, 'listening', .8, () => P(-3.6, 8, -9)], ['lucian', S.hall + .4, 'listening', .8, () => headOf(ilian)],
  ['corin', 0, 'calm', .4, FAR], ['corin', S.faceA + 2.3, 'calm', .8, () => P(-2, 8, -9)], ['corin', S.hall + .4, 'notice', .5, () => headOf(ilian)],
  ['milo', 0, 'calm', .5, FAR], ['milo', S.faceB + .0, 'resolve', .5, () => P(2, 8, -9)], ['milo', S.hall + .4, 'calm', .7, () => headOf(ilian)],
  ['west', 0, 'calm', .4, FAR], ['west', S.faceB + 1.2, SNIFF, 1, () => P(4.2, 8, -9)], ['west', S.hall + .4, SNIFF, .7, () => headOf(ilian)],
  ['cairn', 0, POLITE, .6, FAR], ['cairn', S.faceB + 2.4, POLITE, 1, () => P(6.4, 7.8, -9)], ['cairn', S.hall + .4, POLITE, .9, () => headOf(ilian)],
  ['ilian', S.hall - .6, 'calm', .6, () => P(0, 7.4, 16)], ['ilian', S.ilian + 2.6, WARM, .6, () => headOf(caspian)], ['ilian', S.tray + 2.2, WARM, .9, () => headOf(caspian)], ['ilian', L_C0(), WARM, 1, () => P(0, 7.4, 16)],
  ['caspian', S.capClimb - .2, 'calm', .6, () => headOf(ilian)], ['caspian', S.kneel, 'resolve', .5, () => headOf(ilian)], ['caspian', S.tray + 2.3, 'calm', .8, () => bow.getWorldPosition(V(0, 0, 0))], ['caspian', S.c5, MOVED, .9, () => headOf(ilian)],
  ['servant', S.hall - .6, 'calm', .5, () => headOf(ilian)],
].map(([who, t, emotion, amount, look]) => ({ who, t, emotion, amount, ...(look ? { look } : {}) }));
function L_C0() { return S.c1 - .05; }
const face = faceScript({ cast: faceActors, duration: END, cuts: SHOTS.slice(1).map(s => s.at), opening: { magnus: 'resolve', qi: 'calm', lucian: 'calm', corin: 'calm', milo: 'calm', west: 'calm', cairn: POLITE, ilian: 'calm', caspian: 'calm', servant: 'calm' }, beats: BEATS,
  lines: [{ ...LINES[0], emotion: WARM, amount: 1, after: WARM, look: () => P(0, 7.4, 16) }] });
const FACE_NAMES = Object.keys(faceActors);
function applyFaces(t) {
  for (const n of FACE_NAMES) faceActors[n].updateMatrixWorld(true);
  face.apply(t, FACE_NAMES, { headShare: .22 });
  for (const n of FACE_NAMES) K.holdHead(faceActors[n].head);
  face.apply(t, FACE_NAMES, { headShare: .22, eyesOnly: true });
}
function sceneAt(t) {
  poseGuards(t); for (const n of Object.keys(LORD)) poseLord(n, t);
  poseServant(t); poseIlian(t); poseCaspian(t); bowAt(t); dust.update(t);
  banners.forEach((b, i) => { const c2 = b.userData.cloth; if (c2) c2.rotation.y = .12 * Math.sin(t * 1.3 + i) + .05 * Math.sin(t * 2.9 + i * 2); });
  for (const f of cast) f.updateMatrixWorld(true);
  applyFaces(t); for (const g of guards) K.holdHead(g.head);
  TRAY.group.updateMatrixWorld(true);
}
const directors = { em: t => sceneAt(t) };
sceneAt(0);

// ================================================================== the lenses
const fixed = (pos, look, fov, rate = .01, from = 0) => pushIn(() => ({ pos, look, fov }), { from, rate });
const few = (cam, list, o = { behind: 6 }) => (t, k) => Camera.fewSharp(cam(t, k), list.map(f => (typeof f === 'function' ? f() : headOf(f))), o);
const lerp = (a, b, u) => a + (b - a) * u;
// the lens passes along the line: from x0 to x1 at z, at head height, looking at each lord in turn (heads held one after another)
const SHOTLEN = { faceA: 3.6, faceB: 3.6 };
function passCam(shot, who, { x0, x1, z, h, dz = 3.4, fov = 30, dy = 0 }) {
  return t => {
    const u = clamp((t - S[shot]) / (SHOTLEN[shot])), n = who.length, f = u * n, i = Math.min(n - 1, Math.floor(f)), j = Math.min(n - 1, i + 1), k = smooth(.62, 1, f - i);
    const a = headOf(who[i]), b = headOf(who[j]), look = a.clone().lerp(b, i === j ? 0 : k).add(V(0, dy, 0));
    return { pos: P(lerp(x0, x1, u), h, z), look, fov };
  };
}
const CAMS = {
  plain: few(fixed(P(14, 5.6, 56), P(-2, 6.2, 20), 50, .004, S.plain), [], { behind: 30, share: .3, soft: .6 }),
  off: few(fixed(P(.4, 4.4, 30.0), P(-.3, 2.2, 36.4), 44, .003, S.off), [lucian, qi, magnus], { behind: 9, share: .4, soft: .5 }),
  climb1: few(fixed(P(4.5, 6.0, 26.0), P(-.5, 2.4, 32.0), 42, .003, S.climb1), [magnus, qi], { behind: 8, share: .4, soft: .5 }),
  climb2: few(fixed(P(-8.6, 8.0, 15.5), P(-.2, 6.0, 11.5), 38, .003, S.climb2), [magnus, qi], { behind: 10, share: .4, soft: .5 }),
  top: few(fixed(P(8.8, 7.7, -1.5), P(-1.5, 7.3, 5.0), 42, .003, S.top), [qi, lucian], { behind: 10, share: .4, soft: .5 }),
  faceA: few(passCam('faceA', [magnus, qi, lucian], { x0: -8.6, x1: -3.4, z: -.2, h: 7.75, fov: 30 }), [magnus, qi, lucian], { behind: 8, share: .5, soft: .5 }),
  faceB: few(passCam('faceB', [milo, west, cairn], { x0: 1.9, x1: 6.5, z: -.2, h: 7.7, fov: 30 }), [milo, west, cairn], { behind: 8, share: .5, soft: .5 }),
  hall: few(fixed(P(.1, 7.4, 1.0), P(.1, 7.6, -6.5), 32, .003, S.hall), [ilian], { behind: 10, share: .3, soft: .5 }),
  ilian: few(fixed(P(6.5, 7.7, 10.5), P(0, 7.4, 6.3), 40, .003, S.ilian), [ilian], { behind: 8, share: .4, soft: .5 }),
  capClimb: few(fixed(P(8.6, 8.0, 15.0), P(.3, 6.4, 11.0), 38, .003, S.capClimb), [caspian], { behind: 10, share: .4, soft: .5 }),
  kneel: few(fixed(P(5.2, 7.2, 9.5), P(.1, 7.0, 9.45), 36, .003, S.kneel), [ilian, caspian], { behind: 8, share: .4, soft: .5 }),
  tray: few(fixed(P(-3.0, 8.4, 11.0), P(-.1, 7.3, 8.9), 34, .003, S.tray), [() => bow.getWorldPosition(V(0, 0, 0)), ilian], { behind: 6, share: .3, soft: .4 }),
  c1: few(fixed(P(2.4, 7.85, 11.6), P(.1, 7.6, 8.55), 24, .003, S.c1), [ilian], { behind: 8, share: .3, soft: .4 }),
  f1: few(fixed(P(-1.6, 7.75, 11.2), P(.1, 7.6, 8.55), 22, .003, S.f1), [ilian], { behind: 8, share: .3, soft: .4 }),
  c2: few(fixed(P(4.6, 7.8, 9.2), P(.1, 7.0, 9.3), 36, .003, S.c2), [ilian, caspian], { behind: 8, share: .4, soft: .5 }),
  f2: few(fixed(P(2.6, 7.4, 10.6), P(.1, 7.6, 8.55), 20, .003, S.f2), [ilian], { behind: 8, share: .3, soft: .4 }),
  c3: few(fixed(P(3.6, 7.8, -.4), P(4.2, 7.6, 3.0), 30, .003, S.c3), [milo, west, cairn], { behind: 8, share: .5, soft: .5 }),
  f3: few(fixed(P(-2.0, 8.2, 11.8), P(.1, 7.6, 8.55), 22, .003, S.f3), [ilian], { behind: 8, share: .3, soft: .4 }),
  c4: few(fixed(P(-3.2, 6.5, 12.2), P(.1, 8.1, 8.5), 40, .003, S.c4), [ilian], { behind: 9, share: .4, soft: .5 }),
  c5: few(fixed(P(2.8, 8.0, 6.0), P(.2, 7.1, 10.3), 30, .003, S.c5), [caspian], { behind: 6, share: .3, soft: .4 }),
  end: few(fixed(P(2.7, 7.55, 7.9), P(.15, 7.55, 10.3), 30, .003, S.end), [caspian, () => bow.getWorldPosition(V(0, 0, 0))], { behind: 6, share: .3, soft: .4 }),
};
const FILL = { climb1: 1.6, climb2: 1.6, top: 1.6, faceA: 2.1, faceB: 2.1, hall: 1.4, ilian: 1.8, capClimb: 1.8, kneel: 2.0, tray: 2.1, c1: 2.2, f1: 2.2, c2: 2.0, f2: 2.2, c3: 2.0, f3: 2.2, c4: 1.8, c5: 2.1, end: 2.1 };
const shots = SHOTS.map(shot => ({ ...shot, cam: (t, k) => {
  if (stage.camera.near !== .15) { stage.camera.near = .15; stage.camera.updateProjectionMatrix(); }
  const c = CAMS[shot.name](t, k); sets.fill.position.copy(c.pos).add(V(0, .12, 0)); sets.fill.intensity = FILL[shot.name] ?? 0; return c; } }));
const rig = createLookRig(stage, { default: 'natural' });
const SUBJ = { plain: [lucian, qi, magnus], off: [lucian, qi, magnus], climb1: [magnus, qi, lucian], climb2: [magnus, qi], top: [qi, lucian, corin], faceA: [magnus, qi, lucian], faceB: [milo, west, cairn], hall: [ilian], ilian: [ilian], capClimb: [caspian], kneel: [ilian, caspian], tray: [ilian, caspian],
  c1: [ilian], f1: [ilian], c2: [ilian, caspian], f2: [ilian], c3: [milo, west, cairn], f3: [ilian], c4: [ilian], c5: [caspian], end: [caspian] };
const CLOSE = ['faceA', 'faceB', 'ilian', 'kneel', 'tray', 'c1', 'f1', 'c2', 'f2', 'c3', 'f3', 'c4', 'c5', 'end', 'hall', 'capClimb', 'top', 'climb1', 'climb2'];
const SW_ = [-.8, .38, .34], SUN_OF = { plain: SW_, off: [.1, .5, -.8], climb1: [.5, .5, -.6], climb2: [-.7, .5, .3], top: [.5, .5, -.6], faceA: [.2, .5, -.8], faceB: [.2, .5, -.8], hall: [-.2, .5, .8], ilian: [.8, .5, .2], capClimb: [.8, .45, .3],
  kneel: [.7, .5, .4], tray: [-.5, .55, .65], c1: [.3, .5, .8], f1: [-.3, .5, .7], c2: [.7, .5, .4], f2: [.3, .5, .8], c3: [.4, .5, -.7], f3: [-.4, .5, .7], c4: [-.6, .5, .6], c5: [.4, .5, -.8], end: [.45, .5, -.75] };
const litShots = rig.shots(shots.map(sh => ({ ...sh, look: lateLook(SUN_OF[sh.name] ?? sets.SUN, { subject: SUBJ[sh.name], sources: [], close: CLOSE.includes(sh.name), exposure: 1.04 }) })));

// ------------------------------------------------------------------ the caption on first sight: top left, English at (56,90), Chinese at (56,124), one at a time (the episode's style: text with a shadow, no box)
function overlay(ink, t) {
  const a = Math.min(1, (t - E.CAPTION) / .5, (E.CAPTION + 2.9 - t) / .5); if (a <= 0) return;
  const g = ink; g.save(); g.globalAlpha = clamp(a); g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 6; g.fillStyle = '#f3dcae'; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  g.font = '26px Georgia, serif'; const en = () => g.fillText('Earthmound \u00b7 632 BC', 56, 90), zh = () => g.fillText('践土 · 公元前六三二年', 56, 124);
  g.shadowColor = 'rgba(20,10,0,.95)'; g.shadowBlur = 10; g.fillStyle = '#f3dcae'; for (let i = 0; i < 3; i++) { g.font = '26px Georgia, serif'; en(); g.font = '24px "Microsoft YaHei", "PingFang SC", sans-serif'; zh(); }   // (a denser shadow, the lead's note: pale text on the bright sky)
  g.restore();
}

compactCast(cast, { skipHidden: true });
const SOUND = makeSound({ off: E.OFF, arr: E.ARR });
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 433, ...MIX, ...opts });
await director.mount({ shots: litShots, light: (site, t) => sets.light(site), directors, soundtrack, wavBase64, overlay, reset() {} });
Object.assign(window.pilot, { cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS, debug: { face, applyFaces, headOf, F, stage, cast, magnus, qi, lucian, corin, milo, west, cairn, ilian, caspian, servant, mounts, STAND, TRAY, bow, guards, banners, HANDAT, BOWAT, pickM, giveM, takeM, CAMS, SEG, CAS, IL_H, IL_I } });
