import '../../../cineCanvas.js';
import * as T from 'three';
import { carriedBanner } from './banner.js';
import { stairGait } from './stairs.js';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { route } from '../../../cineGait.js';
import { pushIn, truck, travelCam, framedShot, shotKind } from '../../../cineShots.js';
import { s3Lens, pairLens } from './skillLens.js';
import { faceScript } from '../../../cineFaceAct.js';
import { createLookRig } from '../../../cineLook.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import * as R from '../../../cineRide.js';
import * as SW from '../../../cineSwordFight.js';
import * as EC from '../../episode-2/cast.js';
import * as K from './common.js';
import { createSuncrownHost } from './suncrownHost.js';
import { mixClip } from './sound.js';
import { makeSets } from './clip22/sets.js';
import { flashPockets } from '../pockets.js';
import { E, END, FPS, FRAMES, LINES, S, SHOTS } from './clip23/timeline.js';
import { MARK as YM, QI_DAWN, makeQiFoot, footIdles } from './yanBattle/flashes.js';   // (re-pointed to the new Yan battle, 2026-12-18: the new clip 3's heroLow and E.PING, by name)
import { MIX, makeSound } from './clip23/sound.js';
import { makeBowKit, HOLD } from './bowKit.js';
export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX };

// Clip 23 (row 19 of PLAN.md, IV.1b: the investiture), builder A, 2026-12-15, the speed process, at Suncrown Bluff (clip22/sets.js, imported unchanged; the plan is in clip23/timeline.js). The Envoy climbs the altar's two steps with the tray
// (both hands, walked), reads `ku-meat`, lifts the red bow off the tray with his right hand and gives it (ARM G6-G7: G.pickUp, G.give; Haldor G.take); Haldor raises it on a straight arm at the sun (BODY S7's salute, the lens CAM S4 `hero`), `ha-hegemon-rise`;
// a 9-frame FLASH of the new clip 3's Haldor before Qi's host at Yan's south gate at dawn and its PING (re-pointed 2026-12-18: yanBattle/flashes.js QI_DAWN, by the pocket kit: ../pockets.js); Bors beats his sword on his board and the ring of six armies answers (CAM S5 `answer`, BODY S3, episode 2's `sh`:
// the beat of clip 26's swordsmen). No arm moves but the ones the story names. This is a draft: the lenses and the timings are the first.
const sets = await makeSets();
const { stage, scene, ST, OXs, OZs } = sets;
const { PI, sin, cos, min, max, atan2 } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = (x, y, z) => V(...ST(x, y, z));
const W = (x, z) => ({ x: x + OXs, z: z + OZs });
const YA = (x, y, z) => V(...sets.at(x, y, z)), YW = (x, z) => ({ x: x + sets.OX, z: z + sets.OZ });
const NORTH = 0, SOUTH = PI, WEST = PI / 2;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x));
const sm = (a, b, t) => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); };
const lerp = (a, b, k) => a + (b - a) * k;
const frameAt = t => Math.round(t * FPS) / FPS;
const headingOf = (dx, dz) => atan2(-dx, -dz);
const PY = sets.PLAZA_Y, ALT = PY + 2, LINE_Z = 8.6;
const gA = (wx, wz) => { const g = stage.groundAt?.(wx, wz); return typeof g === 'number' && isFinite(g) ? g : 4; };
const hash = (i, k) => { const v = Math.sin((i + 1) * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };

// ================================================================== the cast
const mk = (id, name) => K.makeFigure(id, { name });
const all = ps => Promise.all(ps);
const [haldor, galen, bors, lucian, corin, aaron, duke, sorin, george, tusker, envoy, hA, cvA, cvB] = await all([['haldor', 'haldor'], ['galen', 'galen'], ['bors', 'bors'], ['lucian', 'lucian'], ['corin', 'corin'], ['aaron', 'aaron'], ['westmarchDuke', 'duke'], ['sorin', 'sorin'], ['george', 'george'], ['tusker', 'tusker'],
  ['royalEnvoy', 'envoy'], ['haldorArmour', 'hA'], ['qiCavalry0', 'cvA'], ['qiCavalry0', 'cvB']].map(([id, n]) => mk(id, n)));
const GUARD_IDS = ['qiSwordsman0', 'luShield0', 'yanScout1', 'westmarchGuard0', 'sorrelSoldier0', 'piglinBrute0'];
const guards = await all(Array.from({ length: 12 }, (_, i) => mk(GUARD_IDS[i % 6], 'g' + i)));
const hide = (f, ks) => { for (const k of ks) if (f.props?.[k]) f.props[k].visible = false; };
for (const f of guards) hide(f, ['spear', 'bow', 'axe', 'arrow', 'quiver']);                      // (their sword and board stay: the armies beat them)
for (const f of [cvA, cvB]) hide(f, ['sword', 'weapon', 'spear', 'shield']);
for (const f of [haldor, galen, lucian, corin, aaron, duke, sorin, envoy, george]) hide(f, ['sword', 'weapon', 'spear', 'shield', 'bow', 'crop', 'arrow', 'quiver']);
hide(bors, ['spear', 'bow', 'axe', 'arrow', 'quiver']); hide(hA, ['sword', 'weapon']); hide(tusker, ['sword', 'spear', 'shield', 'bow', 'crop', 'arrow', 'quiver']);
if (envoy.props?.decree) envoy.props.decree.visible = false;       // (both hands on the tray; the decree card in his right hand went into his forearm, clip 22's grips check)
{ const ax = tusker.props?.axe ?? tusker.props?.weapon; if (ax) { ax.userData.hold = 'upright'; ax.visible = true; } }
{ const st = george.props?.staff; if (st) { st.userData.hold = 'upright'; st.visible = true; } }
const horseOf = { hA: EC.warhorse({ name: 'hhA', coat: 'white' }), bors: EC.warhorse({ name: 'hbors', coat: 'chestnut' }), cvA: EC.warhorse({ name: 'hcvA', coat: 'chestnut' }), cvB: EC.warhorse({ name: 'hcvB', coat: 'chestnut' }) };
for (const h of Object.values(horseOf)) { scene.add(h); h.visible = false; }
const rid = { hA, bors, cvA, cvB };
const LORDS_ALL = [lucian, corin, aaron, duke, sorin, george, tusker];
const QIF = await makeQiFoot(mk, EC.realmShield);   // (re-pointed 2026-12-18: three of Qi's foot with their boards for flashQ)
const cast = [haldor, galen, bors, envoy, ...LORDS_ALL, hA, cvA, cvB, ...guards, ...QIF];
const byName = Object.fromEntries(cast.map(f => [f.name, f]));
const story = { id: 'broken-blocks-3-clip23', subsEndAtCut: true, title: '破碎方块纪元', englishTitle: 'The First Hegemon · The Investiture', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: S.hero + 1.5, duration: END, fps: FPS, lines: LINES, labels: [] };
const director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });
let tNow = 0;
const REST = A.addPose(A.POSES.restStand, { lean: .02, spine: .02, headPitch: .02 });
const lvl = p => ({ ...p, headRoll: 0, tilt: 0, headYaw: 0 });
const noArms = p => { const q = { ...p }; for (const k of ['armL', 'armR', 'elbowL', 'elbowR', 'wristL', 'wristR']) delete q[k]; return q; };
const live = (seed, base = REST, energy = .03) => { const i = A.idle(seed, { base: lvl(base), energy, kinds: ['adjust', 'glance'] }); return t => i(t); };
const idle = Object.fromEntries(cast.map((f, i) => [f.name, live(120 + i, REST, f.name === 'tusker' ? .015 : .03)]));
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };
const shotAt = t => SHOTS.findLast(s => t >= s.at - 1e-6) ?? SHOTS[0];
const keysOfPose = q => Object.fromEntries(['twist', 'lean', 'tilt', 'spine', 'headYaw', 'headPitch', 'headRoll', 'look', 'lookAmt', 'shrugL', 'shrugR', 'liftL', 'liftR'].filter(k => q[k] !== undefined).map(k => [k, q[k]]));
/** a figure at a mark (world x, z, yaw, y), its performer's arms on top of the base pose (the hands of ARM G6-G7) */
function figAt(fig, mark, Pf, base, t) { const y = mark.y ?? gA(mark.x, mark.z), r = A.resolve(fig, { x: mark.x, z: mark.z, yaw: mark.yaw, y }, base), q = Pf ? Pf.pose(t, r, r.q) : r.q; fig.visible = true; act(fig, { x: r.x, z: r.z, yaw: r.yaw, y }, t, { ...q, y }); return { r, q, y }; }
const stand = (fig, mark, base, t) => figAt(fig, mark, null, base, t);
const UPR = h => ({ ['arm' + h]: [.42, .1, 0], ['elbow' + h]: 1.25 });                       // an axe or a staff upright at the hip, the forearm up (the cast page's hold)
const handOfProp = (f, ks) => { const p = ks.map(k => f.props?.[k]).find(Boolean); return p && p.parent === f.handL ? 'L' : 'R'; };
const PF = Object.fromEntries(cast.map(f => [f.name, G.perform(f)]));
const CARRY = [.02, -.5, .5];

// ================================================================== the line of lords (as clip 22 ends), the altar's three, the ring of six armies
const LINE_X = { corin: -6.0, lucian: -4.2, aaron: -2.4, duke: 2.4, sorin: 4.2, george: 6.0, tusker: 8.3 };
const tuskerHold = UPR(handOfProp(tusker, ['axe', 'weapon'])), georgeHold = UPR(handOfProp(george, ['staff']));
const POSE = {};
for (const f of LORDS_ALL) POSE[f.name] = (g, t) => { const w = W(LINE_X[f.name], LINE_Z), b = idle[f.name](t); stand(g, { x: w.x, z: w.z, yaw: NORTH }, f === tusker ? A.addPose(b, tuskerHold) : f === george ? A.addPose(b, georgeHold) : b, t); };
const ALTAR = { haldor: [0, .2], galen: [-1.5, .3], bors: [1.5, .3] };
const altarMark = n => { const w = W(...ALTAR[n]); return { x: w.x, z: w.z, yaw: SOUTH, y: ALT }; };
const RING_R = 12.4, RING_A = Array.from({ length: 12 }, (_, i) => ([-135, -90, -45, 0][Math.floor(i / 3)] + [-9, 0, 9][i % 3]) * PI / 180);
const ringMark = i => { const a = RING_A[i], x = cos(a) * RING_R, z = sin(a) * RING_R, w = W(x, z); return { x: w.x, z: w.z, yaw: headingOf(-x, -z) }; };
// the beat on the boards (clip 26's swordsmen, episode 2's `sh`: the sword, right arm, comes down on the board held at the chest on the beat, each man at his own offset; between beats it lifts again)
const STRIKE = [1.25, -.95, .0, .8], WIND = [1.9, -.1, .2, .5], PERIOD = .55;
const lerpV = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const swordArm = (i, t, b0, ramp = 1, REST) => {
  const off = (hash(i, 9) - .3) * .09, a = (.75 + .25 * hash(i, 10)) * ramp, tt = t - off, wind = lerpV(REST, WIND, Math.min(1, a));
  if (tt < b0 - .6) return REST; if (tt < b0 - .12) return lerpV(REST, wind, sm(b0 - .6, b0 - .12, tt));
  const u = (((tt - b0) / PERIOD) % 1 + 1) % 1;
  if (u < .12) return lerpV(STRIKE, lerpV(STRIKE, wind, .25), sm(0, .12, u)); if (u < .65) return lerpV(lerpV(STRIKE, wind, .25), wind, sm(.12, .65, u)); if (u < .78) return wind; return lerpV(wind, STRIKE, sm(.78, 1, u) ** 2);
};
const kitOf = {};
for (const f of [bors, ...guards]) { kitOf[f.name] = SW.swordKit(f, { hand: 'R', shield: true }); if (f.props?.shield) f.props.shield.visible = true; const sw = f.props?.sword ?? f.props?.weapon; if (sw) sw.visible = true; }
const braced = f => kitOf[f.name].takes.braced;
// the rest between beats is how the crowd test rests a rank's sword: carryArm 'hip' (the fist a hand ahead of the hip, the point low ahead)
const HIP = Object.fromEntries([bors, ...guards].map(f => [f.name, A.carryArm(f, A.posesFor(f).restStand ?? A.POSES.restStand, 'hip')]));
const restOf = f => { const c = HIP[f.name]; return Array.isArray(c.armR) && c.armR.length >= 3 && Number.isFinite(c.elbowR) ? [c.armR[0], c.armR[1], c.armR[2], c.elbowR] : [1.5, 0, .1, .3]; };
// BODY S3's order, copied: the blade levelled on a straight arm, arm and blade one line (the free arm keeps its board)
const armKeys = (q, ks) => Object.fromEntries(ks.filter(k => q[k] !== undefined).map(k => [k, q[k]]));
const LEVELP = Object.fromEntries([bors, ...guards].map(f => { const P0 = A.posesFor(f); const L = A.reach(f, P0.commandRaise, { toward: [1, .62, .18], extend: 1, blade: 'arm', flat: [0, 0, 1], via: 'side' }); return [f.name, armKeys(L, ['armR', 'elbowR', 'wristR'])]; }));      // (the sword arm only: the free arm stays on its board, as the test's four keep theirs)
const beatPose = (f, i, t, b0, ramp) => { const sa = swordArm(i, t, b0, ramp, restOf(f)), c = HIP[f.name]; return A.addPose(A.addPose(A.addPose(idle[f.name](t), braced(f)), c.wristR !== undefined ? { wristR: c.wristR } : {}), { armR: [sa[0], sa[1], sa[2]], elbowR: sa[3] }); };
const ANS = (f, i, t) => { const d = [7, 11, 16, 22][i % 4] / FPS + .12 * hash(i, 5), k = sm(S.answer - .15 + d, S.answer + .25 + d, t) * (1 - sm(S.wide - .1 + d * .5, S.wide + .3 + d * .5, t)), b = beatPose(f, i, t, E.BEAT0, 1); return k < .01 ? b : A.blendPose(b, A.addPose(b, LEVELP[f.name]), k, f); };      // (CAM S5 `answer`, BODY S3: out of the beat the blade is levelled on a straight arm, each man on his own delay of 7-22 frames)      // (the rest: the sword arm forward and a little bent; tried the kit's guard, the cast carry, a hanging arm: the point in the floor or 8-11 cm in the body: this is the cleanest, 2-3 cm in the upper arm)
guards.forEach((g, i) => { POSE[g.name] = (f, t) => stand(f, ringMark(i), ANS(f, i, t), t); });      // (the sword held up across the board between beats: hanging, its point went into the plaza's floor)
POSE.galen = (f, t) => stand(f, altarMark('galen'), idle.galen(t), t);
POSE.bors = (f, t) => stand(f, altarMark('bors'), beatPose(bors, 99, t, E.BORS + .12, 1.1), t);      // (his sword upright before his beat: held forward it went 8 cm into the Envoy's forearm)

// ================================================================== the Envoy up the altar's steps with the tray (I-10: both hands, walked), the bow (ARM G6-G7), the exit
const TRAY = sets.tray, TRAY_CARRY = { drop: .385, fwd: .5 };
// (B-28, 2026-12-21: "the messenger is not climbing stairs and his body is in the stairs": the altar now has real stairs (sets.js, x -1..1, treads of half a block at z 5-3, tops +.5 to +2) and
// the Envoy takes them foot by foot (stairs.js: each foot planted flat on a tread, the knee rising, the hips going up with the push, the tray level), up at the start and down at E.EXIT)
const EA = W(0, 6.6), EB = W(0, 1.825), EOUT = W(0, 11.2), ET = frameAt(E.EXIT), ED = W(0, 6.95);
// the treads (sets.js, 2026-12-22): z 5-6 +.5, z 4-5 +1, z 3-4 +1.5, the upper tier from z 3 inward +2; the tops by place z, tested against the legs' boxes in clips/stairs-test.mjs (node, no page: no part of the legs, skirt, body or tray deeper than 2 cm)
const treadTop = z => PY + (z >= 6 ? 0 : z >= 5 ? .5 : z >= 4 ? 1 : z >= 3 ? 1.5 : z >= -2 ? 2 : 0);
const STEP = .28, SWING = .24, CLIMB0 = .1, STEPD = .24, SWD = .3;
const UPL = [['R', 5.8, .5], ['L', 5.45, .5], ['R', 4.8, 1], ['L', 4.45, 1], ['R', 3.8, 1.5], ['L', 3.45, 1.5], ['R', 2.75, 2], ['L', 2.3, 2], ['R', 1.9, 2], ['L', 1.75, 2]];
const DNL = [['L', 2.4, 2], ['R', 2.8, 2], ['L', 3.4, 1.5], ['R', 3.85, 1.5], ['L', 4.4, 1], ['R', 4.85, 1], ['L', 5.4, .5], ['R', 5.85, .5], ['L', 6.4, 0], ['R', 6.9, 0], ['L', 7.0, 0]];
const upSteps = UPL.map(([foot, lz, r], i) => ({ foot, s: 6.6 - lz, h: PY + r, t0: CLIMB0 + i * STEP, t1: CLIMB0 + i * STEP + SWING }));
const GC = stairGait(envoy, { O: [EA.x, EA.z], yaw: NORTH, feet: { L: { s: 0, h: PY }, R: { s: 0, h: PY } }, steps: upSteps, clear: sS => treadTop(6.6 - sS), hipPhase: .7, from: 0, to: upSteps.at(-1).t1 + .35, lean: .12, settle: .3 });
const downSteps = DNL.map(([foot, lz, r], i) => ({ foot, s: lz - 1.825, h: PY + r, t0: ET + .75 + i * STEPD, t1: ET + .75 + i * STEPD + SWD }));
const GD = stairGait(envoy, { O: [EB.x, EB.z], yaw: SOUTH, feet: { L: { s: 0, h: ALT }, R: { s: 0, h: ALT } }, steps: downSteps, clear: sS => treadTop(1.825 + sS), hipPhase: .5, from: ET + .6, to: downSteps.at(-1).t1 + .35, lean: .1, settle: .3 });
const RUN = route([[GD.to, ED.x, ED.z, { yaw: SOUTH }], [GD.to + 1.8, EOUT.x, EOUT.z, { yaw: SOUTH }], [END + 30, EOUT.x, EOUT.z, { yaw: SOUTH }]], { leg: envoy, turnTime: .5 });
const turnYaw = t => NORTH + PI * sm(ET, ET + .6, t);
/** where the Envoy is: on the steps (`gait`: the planned legs), on the altar or the plaza (`ground`: the height under him) */
const ENV = t => {
  if (t < GC.to) { const p = GC.at(t); return { x: p.x, z: p.z, yaw: NORTH, stride: 0, phase: 0, gait: p, ground: p.y }; }
  if (t < ET + .6) return { x: EB.x, z: EB.z, yaw: turnYaw(t), stride: 0, phase: 0, ground: ALT };
  if (t < GD.to) { const p = GD.at(t); return { x: p.x, z: p.z, yaw: SOUTH, stride: 0, phase: 0, gait: p, ground: p.y }; }
  return { ...RUN(t), ground: PY };
};
const ENVY = g => g.ground;
const kit = makeBowKit({ scene, TRAY });      // (B-29, 2026-12-22: redBow.js's dragon bow, one size in every shot, lying across the tray's corners on a crimson cloth; bowKit.js)
const oneHand = t => t >= E.PICK - .5 && t < E.EXIT + .4;
function poseEnvoy(f, t) {
  const g = ENV(t), moving = (g.stride ?? 0) > .01, y = ENVY(g), base = noArms(idle.envoy(t)), mark = { x: g.x, z: g.z, yaw: g.yaw, y };
  f.visible = true;
  if (g.gait) { const p = g.gait, q = { ...base, lean: (base.lean ?? 0) + p.lean, legL: p.legL, legR: p.legR, kneeL: p.kneeL, kneeR: p.kneeR, legLz: p.legLz, legRz: p.legRz }, w = { x: g.x, z: g.z, yaw: g.yaw, phase: 0, stride: 0, y: p.y };
    act(f, w, t, { ...q, y: p.y }); const h = K.trayBefore(f, TRAY, TRAY_CARRY); TRAY.update(t); act(f, w, t, { ...q, ...h.ik, y: p.y }); return; }
  if (moving) { const q = { ...base, ...noArms(A.runStyle(g, {})) }, w = { x: g.x, z: g.z, yaw: g.yaw, phase: g.phase ?? 0, stride: g.stride ?? 0, y };
    act(f, w, t, { ...q, y }); const h = K.trayBefore(f, TRAY, TRAY_CARRY); TRAY.update(t); act(f, w, t, { ...q, ...h.ik, y }); return; }
  const first = figAt(f, mark, PF.envoy, base, t); f.updateMatrixWorld(true);
  const h = K.trayBefore(f, TRAY, TRAY_CARRY); TRAY.update(t);
  const ik = oneHand(t) ? { ikL: h.ik.ikL, poleL: h.ik.poleL } : h.ik;
  act(f, { x: first.r.x, z: first.r.z, yaw: first.r.yaw, y }, t, { ...first.q, ...ik, y });
}
POSE.envoy = poseEnvoy;
// the bow: on the tray, in the Envoy's right fist from the grab, in Haldor's right hand from the take
let BOWAT = V(0, ALT + 1, 1.2);
{ tNow = E.PICK - 1.0; poseEnvoy(envoy, tNow); envoy.updateMatrixWorld(true); TRAY.group.updateMatrixWorld(true); kit.onTray(); TRAY.group.updateMatrixWorld(true); kit.bow.group.getWorldPosition(BOWAT); }
const HANDAT = P(0, ALT + 1.02, .96);
const pickM = PF.envoy.add(E.PICK, G.pickUp(envoy, { side: 'R', at: BOWAT.clone(), lean: .08, carry: CARRY, reach: 12, wait: 3 }));
const giveM = PF.envoy.add(E.GIVE, G.give(envoy, { side: 'R', to: HANDAT.clone().add(V(0, -.07, 0)), wait: 14, lean: .04, look: () => headOf(haldor), lookAmt: .8, from: { arm: CARRY } }));
PF.haldor.add(giveM.taken - 12 / FPS, G.take(haldor, { side: 'R', at: HANDAT, off: [0, 0, .12], wait: 5, lean: .03, look: () => headOf(envoy), carry: CARRY }));
// BODY S7: the salute at the sky, the arm straight up and the fist where it stops (here the bow in the fist)
{ stand(haldor, altarMark('haldor'), idle.haldor(0), 0); haldor.updateMatrixWorld(true); const sh = haldor.armR.getWorldPosition(V(0, 0, 0));      // (read his shoulder where he stands: read at the world's origin, the salute pointed sideways)
  const up = V(sh.x + .06, sh.y + 1.2, sh.z + .12), hand = { palm: 'fwd' };
  const salute = HOLD => { const keys = [{ f: 0, arm: CARRY }, { f: 14, world: up, ease: 'inout', hand }, { f: HOLD, world: up, hand }, { f: HOLD + 16, arm: CARRY, ease: 'inout' }];
    const body = [{ f: -6, v: {} }, { f: 8, v: { lean: -.07, spine: -.05, headPitch: -.22, twist: -.05 }, ease: 'inout' }, { f: HOLD, v: { lean: -.07, spine: -.05, headPitch: -.22, twist: -.05 } }, { f: HOLD + 18, v: {}, ease: 'inout' }];
    return { R: keys, body, marks: { end: HOLD + 16 }, frames: HOLD + 16 }; };
  // (BODY S7's hold is the whole line: the arm goes up with the first words and stays at the sky to the end of the speech, 4.6 s, then again for "no neighbor stands alone")
  PF.haldor.add(E.RAISE, salute(Math.round((S.lords2 - .5 - E.RAISE) * FPS)));
  PF.haldor.add(E.RAISE2, salute(Math.round((S.bors + .3 - E.RAISE2) * FPS))); }
// the bow: on the tray (lying across its corners) until the Envoy's right fist closes on the jade, upright in his fist, handed over (one bow moving from fist to fist), then in Haldor's right fist: at his side, and straight up at the sun with the salutes (BODY S7)
const mixPose = (a, b, k) => ({ along: a.along.map((v, i) => v + (b.along[i] - v) * k), back: a.back.map((v, i) => v + (b.back[i] - v) * k) });
const SALUTES = [[E.RAISE, S.lords2 - .5], [E.RAISE2, S.bors + .3]];
const skyK = t => SALUTES.reduce((m, [a, b]) => Math.max(m, sm(a, a + 14 / FPS, t) * (1 - sm(b, b + 16 / FPS, t))), 0);
const bowAt = t => {
  if (t < pickM.grab) kit.onTray();
  else if (t < giveM.taken - .15) kit.hold(envoy, HOLD.give);
  else if (t < giveM.taken + .4) kit.pass(envoy, haldor, t, giveM.taken - .15, giveM.taken + .3, HOLD.give, HOLD.give);
  else kit.hold(haldor, mixPose(mixPose(HOLD.give, HOLD.carry, sm(giveM.taken + .4, giveM.taken + .9, t)), HOLD.sky, skyK(t)));
  const holder = t < pickM.grab ? null : t < giveM.taken - .15 ? envoy : t < giveM.taken + .4 ? (envoy.visible || haldor.visible ? envoy : null) : haldor; if (holder && !holder.visible && !(t < giveM.taken + .4 && haldor.visible)) kit.hide();
  kit.bow.update(t);
};
POSE.haldor = (f, t) => { figAt(f, altarMark('haldor'), PF.haldor, idle.haldor(t), t); };

// ================================================================== the flash (re-pointed 2026-12-18): the new clip 3's heroLow and its PING, Haldor before Qi's host on the snow before Yan's south gate (yanBattle/flashes.js QI_DAWN), a pocket
const spriteTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,248,220,1)'); r.addColorStop(.25, 'rgba(255,214,140,.7)'); r.addColorStop(1, 'rgba(255,170,80,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; return tx; })();
const mkSprite = () => { const s = new T.Sprite(new T.SpriteMaterial({ map: spriteTex, blending: T.AdditiveBlending, depthTest: true, depthWrite: false, transparent: true })); s.frustumCulled = false; scene.add(s); s.visible = false; return s; };
const sunS = mkSprite(), pingS = mkSprite();
const gSm9 = (x, z) => { let a = 0; for (const [dx, dz] of [[0, 0], [1.5, 0], [-1.5, 0], [0, 1.5], [0, -1.5], [3, 0], [-3, 0], [0, 3], [0, -3]]) a += gA(x + dx, z + dz); return a / 9; };
const SEATSQ = { hA: QI_DAWN.seats.haldor, bors: QI_DAWN.seats.bors, cvA: QI_DAWN.seats.bearA, cvB: QI_DAWN.seats.bearB };   // (re-pointed 2026-12-18: Haldor before Qi's centre on the open snow, the bearers at his sides)
const still = (k, [x, z]) => { const a = YW(x, z); return R.ridePath([[0, a.x, a.z, { stop: true }], [END + 10, a.x, a.z, { stop: true }]], { horse: horseOf[k], groundAt: gSm9, yaw0: QI_DAWN.yaw }); };
const crest3 = Object.fromEntries(Object.entries(SEATSQ).map(([k, v]) => [k, still(k, v)]));
const t3of = t => YM.PING - .1 + (t - S.flashQ);
const FOOT_IDLE = footIdles(QIF, REST);
{ const banner = (hand, cloth, trim) => carriedBanner(hand, cloth, trim);      // (the shared banner.js: bar and cloth beside the pole, B-27)
  banner(cvA.handR, 0x1e5fbf, 0xd8b040); banner(cvB.handR, 0xb02020, 0xd8b040); }
const upOf = (f, i) => { const s = SW.armed(f, A.POSES.restStand, { toward: [.08 + .02 * (i % 3), 1, .12], extend: .98, blade: [0, 1, 0], side: 'R' }); return Object.fromEntries(['armR', 'elbowR', 'wristR'].filter(n => s[n] !== undefined).map(n => [n, s[n]])); };
const UPS = { hA: upOf(hA, 0), bors: upOf(bors, 1), cvA: upOf(cvA, 2), cvB: upOf(cvB, 3) };      // (the two bearers hold their banners upright in the fist, as clip 8's: the scout's GRIP)
const mountOf = {}; for (const k of Object.keys(rid)) mountOf[k] = R.createMount(horseOf[k], rid[k], q => { const { x, z, yaw, ...rest } = q; act(rid[k], { x, z, yaw }, tNow, rest); });
let buckleObj = null; hA.traverse(o => { if (!buckleObj && o.name === 'gold buckle') buckleObj = o; });
const glint = t3 => { sunS.visible = false;   // (no sun over a crest: the new clip 3's dawn is the light itself)
  const d = t3 - YM.PING, f = d < -.05 ? 0 : d < .12 ? sm(-.05, .12, d) : Math.exp(-(d - .12) / .35); pingS.visible = f > .01 && !!buckleObj; if (buckleObj) { hA.updateMatrixWorld(true); pingS.position.copy(buckleObj.getWorldPosition(V(0, 0, 0))); } pingS.scale.setScalar(1.7 * f + .1); pingS.material.opacity = min(1, f); };
function flashQ(t) { const t3 = t3of(t); { const sw = hA.props?.sword ?? hA.props?.weapon; if (sw) sw.visible = true; } QIF.forEach((f, i) => { const m = YW(...QI_DAWN.foot[i]); stand(f, { x: m.x, z: m.z, yaw: QI_DAWN.yaw }, FOOT_IDLE[i](t), t); }); for (const k of Object.keys(SEATSQ)) { const st = crest3[k].at(t3); horseOf[k].pose(st); horseOf[k].visible = true;
  mountOf[k].ride(st, { hands: k === 'cvA' || k === 'cvB' ? 'left' : 'reins', path: crest3[k], extra: { ...keysOfPose(REST), lean: -.05, ...(UPS[k] ?? {}) } }); } glint(t3); }   // (re-pointed: no lunge, the new clip 3's Haldor sits his horse before his centre; the PING after the riders are posed)
const heroLow = t3 => { const st = crest3.hA.at(t3), g = gA(st.x, st.z); return QI_DAWN.lens(st, g, gA, max(0, t3 - (YM.PING - .1))); };   // (the new clip 3's heroLow: low in front of him, looking up)

// ================================================================== which figures are in which shot
const RINGG = guards.map(g => g.name), LN = LORDS_ALL.map(f => f.name), TR = ['haldor', 'galen', 'bors'];
const VIS = { open: ['envoy', ...TR, ...LN], env: ['envoy', 'haldor'], lords: LN, ring: RINGG, envC: ['envoy', 'haldor'], alt: [...TR], pick: ['envoy', 'haldor'], give: ['envoy', 'haldor', 'galen'], hero: ['haldor', 'galen', 'bors', 'envoy'],
  lords2: ['lucian', 'corin', 'aaron', 'duke', 'sorin'], ringB: RINGG, flashQ: [], heroB: ['haldor', 'galen', 'bors'], bors: ['bors', 'haldor', 'galen'], answer: [...RINGG], wide: [...RINGG.filter(n => !['g1', 'g4', 'g7', 'g10'].includes(n)), ...TR, ...LN] };      // (the far shot over the 700-draw budget with 23 figures: 803)
function bodiesAt(t) {
  tNow = t; const nm = shotAt(t).name, vis = new Set(VIS[nm] ?? []);
  for (const f of cast) f.visible = false; for (const h of Object.values(horseOf)) h.visible = false; TRAY.group.visible = false; sunS.visible = false; pingS.visible = false;
  sets.bannersAt(t);
  { const sw = hA.props?.sword ?? hA.props?.weapon; if (sw) sw.visible = false; }
  if (nm === 'flashQ') { flashQ(t); return; }
  if (vis.has('envoy')) POSE.envoy(envoy, t);
  for (const n of vis) { if (n === 'envoy') continue; const f = byName[n]; if (f) POSE[n]?.(f, t); }
  bowAt(t);
}

// ================================================================== the faces
const actors = { haldor, galen, bors, envoy, lucian, corin, aaron, duke, sorin, george, tusker };
const toH = () => headOf(haldor), toE = () => headOf(envoy);
const face = faceScript({ cast: actors, duration: END, cuts: SHOTS.slice(1).map(s => s.at),
  opening: { haldor: 'resolve', galen: 'calm', bors: 'resolve', envoy: 'calm', lucian: 'smile', corin: 'resolve', aaron: 'calm', duke: 'calm', sorin: 'notice', george: 'smile', tusker: 'contempt' },
  beats: [{ who: 'haldor', t: S.alt, emotion: 'resolve', amount: 1, look: toE }, { who: 'haldor', t: giveM.taken, emotion: 'joy', amount: .8, look: toE }, { who: 'envoy', t: giveM.taken, emotion: 'smile', amount: .5, look: toH }, { who: 'lucian', t: S.lords2, emotion: 'smile', amount: 1 }, { who: 'aaron', t: S.lords2 + .5, emotion: 'joy', amount: .7 }, { who: 'corin', t: S.lords2 + .8, emotion: 'resolve', amount: .9 },
    { who: 'bors', t: E.BORS, emotion: 'joy', amount: .9 }, { who: 'galen', t: E.BORS + .6, emotion: 'smile', amount: .6 }, { who: 'tusker', t: E.BEAT0 + .6, emotion: 'joy', amount: .8 }, { who: 'george', t: E.BEAT0 + .9, emotion: 'joy', amount: .8 }],
  lines: LINES.map(l => ({ ...l, to: l.who === 'envoy' ? 'haldor' : 'lucian', emotion: l.who === 'envoy' ? 'resolve' : 'joy', amount: l.who === 'envoy' ? .6 : .9, after: l.who === 'envoy' ? 'calm' : 'resolve' })) });
const FACES = { open: ['envoy'], env: ['envoy', 'haldor'], lords: LN, ring: [], envC: ['envoy'], alt: ['haldor', 'galen', 'bors'], pick: ['envoy', 'haldor'], give: ['envoy', 'haldor'], hero: ['haldor', 'galen', 'bors'], lords2: ['lucian', 'aaron', 'corin', 'duke', 'sorin'], ringB: [], heroB: ['haldor', 'galen', 'bors'], bors: ['bors', 'haldor', 'galen'], answer: [], wide: [] };
function applyFaces(t, names) { const on = names.filter(n => actors[n]?.visible); for (const n of on) actors[n].updateMatrixWorld(true); face.apply(t, on, { headShare: .22 }); }

// ================================================================== the lenses
const fixed = (pos, look, fov, rate = .012, from = 0) => pushIn(() => ({ pos, look, fov }), { from, rate });
const ringCam = (a0, a1, from, len) => t => { const k = sm(from, from + len, t), a = lerp(a0, a1, k) * PI / 180, da = 17 * PI / 180, pr = 9.2; return { pos: P(cos(a - da) * pr, PY + 1.5, sin(a - da) * pr), look: P(cos(a + da * .6) * RING_R, PY + 1.35, sin(a + da * .6) * RING_R), fov: 46, roll: 0 }; };      // (CROWD S1 standArc: from over the altar's far side, turning with the arc)
const lineCam = t => { const k = sm(S.lords, S.lords + 3.0, t), x = lerp(-5.6, 7.8, k); return { pos: P(x, PY + 1.5, 4.8), look: P(x + .3, PY + 1.65, LINE_Z), fov: 46, roll: 0 }; };
const heroCamAt = (t0, s0 = 1) => t => { const n = clamp((t - t0) * FPS, 0, 38), size = s0 + (1.5 - s0) * sm(0, 38, n), d = 5.4 / size; return { pos: P(-1.7 * d / 4.6, ALT + .5, .2 + d), look: P(.1, ALT + 2.45, .2), fov: 58, roll: 0 }; }, heroCam = heroCamAt(S.hero);      // (CAM S4 `hero`: from his knee, frontLeft x .2, fov 56, the push 1.0 to 1.5 in 38 frames)
const answerCam = t => { const k = clamp((t - S.answer) / 3.0), a = -48 * PI / 180, tx = lerp(-.9, .9, k); return { pos: P(cos(a) * 6.4 + tx, PY + .48, sin(a) * 6.4), look: P(cos(a) * RING_R + tx * .3, PY + 1.15, sin(a) * RING_R), fov: 40, roll: .12 }; };      // (CAM S5 `answer`: his men from the shin, tilted 7 degrees, a dolly across them)
const CAMS = {
  open: t => { const g = ENV(t), rise = ENVY(g) - PY, zE = clamp(g.z - OZs, 2.5, 6.4); return { pos: P(-4.5, PY + 1.25 + rise * .85, zE), look: P(0, PY + .95 + rise, zE), fov: 36, roll: 0 }; },      // (2026-12-22, the user: "the messenger doesn't climb": a lens low at the west, in profile, level with his knees, trucking with him: his feet, the treads and the knee rising are in the picture the whole climb; the tray's tier hides nothing above the lens)
  env: pairLens(P(0, ALT, 1.7), P(0, ALT, .2), { from: S.env, len: 4, side: -1, floor: ALT, eyeY: 1.66 }),      // (FACIAL S6 `pairCam`: the ruler and the one who speaks to him side by side, 2.4 m off at the eyes, fov 30, a push of 0.3 m)
  lords: lineCam, ring: ringCam(-52, 10, S.ring, 3.6),
  envC: s3Lens('reply', P(0, ALT + 1.62, 1.7), P(0, ALT + 1.62, .2), { from: S.envC, side: -1 }),      // (FACIAL S3c `she is sure`: over the listener's shoulder onto the speaker's face, 28 degrees off, fov 27, roll -2.3, the push)
  alt: pairLens(P(-1.5, ALT, .3), P(0, ALT, .2), { from: S.alt, len: 3.4, side: 1, floor: ALT, eyeY: 1.66 }),      // (FACIAL S6 again: Haldor and Galen, the ruler and his wary counsellor; the Envoy is off the picture, between the lens and them)
  pick: fixed(P(2.2, ALT + 4.3, 5.2), P(0, ALT + 1.5, .9), 36, .004, S.pick),      // (2026-12-22: from the south over the Envoy's head and a little east: the bow, lifted on the east side, is never between the lens and Haldor's face)
  give: t => { const d = t - S.give, cut = d >= 1.6;      // (round 4, 2026-12-22: no swing: the south-west profile while the bow passes (both fists on the jade, the whole bow), held to 25.6 s, then a CUT to a high lens on the same side, further south and over Galen (his z .3 is 1.7 m off the ray) and clear of the Envoy's body (.8 m off at his z 1.35): the bow in Haldor's fist, his face and hands from the first frame, a slow drift on)
    return cut ? { pos: P(-3.3 + .2 * (d - 1.6), ALT + 3.7, 4.5), look: P(-.1, ALT + 1.7, .4), fov: 34, roll: 0 } : { pos: P(-4.5 + .12 * d, ALT + 2.2, 3.0), look: P(0, ALT + 1.15, .8), fov: 30, roll: 0 }; },
  hero: heroCam,
  lords2: s3Lens('listens', P(-3.3, PY + 1.62, LINE_Z), P(0, PY + 1.62, .2), { from: S.lords2, yaw: NORTH, dist: 3.8 }),      // (FACIAL S3b `he listens`: the listener's reaction held, 40 degrees off the line, fov 28, the slow push; 3.8 m, not 2.8, to hold Aaron and Corin beside Lucian)
  ringB: ringCam(10, -52, S.ringB, 4.2),      // (the other arc of the ring: the same CROWD S1 lens turning back; it sat at the end of the `lords2` comment, so the Theater found no lens at 35.0, sweep B-15, 2026-12-20)
  flashQ: t => heroLow(t3of(t)),
  heroB: heroCamAt(S.heroB, 1.25),      // (CAM S4 `hero` again, the second half of the push: 1.25 to 1.5 in 38 frames, from his knee)
  bors: truck(framedShot({ pose: bodiesAt, subject: bors, keys: [{ t: E.BORS + .35, size: .8, height: 'shin', side: 'frontRight', tilt: 7, fov: 40, weapon: 1 }] }), { from: S.bors + .1, across: .9 }),      // (CAM S5 `answer`: the man from the shin, tilted 7 degrees, a dolly across him; BODY S3: his blow on the board)
  answer: answerCam,
  wide: truck(fixed(P(0, PY + 6.8, 26), P(0, PY + 2.4, 0), 46, 0, S.wide), { from: S.wide, up: .45, along: .2, pan: 0 }),      // (CAM S3 `crowd`: from above the heads, a crane of .45 m/s that keeps looking at the same faces)
};
const NEAR = {};
const shots = SHOTS.map(shot => ({ ...shot, cam: (t, k) => { const nn = NEAR[shot.name] ?? .3; if (stage.camera.near !== nn) { stage.camera.near = nn; stage.camera.updateProjectionMatrix(); } return CAMS[shot.name](t, k); } }));
const SUBJ = { open: [envoy], env: [envoy, haldor], lords: [lucian, aaron], ring: [guards[2], guards[5]], envC: [envoy], alt: [haldor], pick: [envoy], give: [envoy, haldor], hero: [haldor], lords2: [lucian, aaron], ringB: [guards[1], guards[4]], flashQ: [hA], heroB: [haldor], bors: [bors], answer: [guards[7], guards[8]], wide: [] };
const CLOSE = ['env', 'lords', 'envC', 'alt', 'pick', 'give', 'hero', 'lords2', 'heroB', 'bors'];
const SUN_GOLD = { dir: [-.5, .36, .6], color: '#ffc884', intensity: 1.9, shadow: .9, soft: .05 };
const EXPO = { open: 1.1, ring: 1.15, ringB: 1.15, answer: 1.15, wide: 1.1 };
const FP = flashPockets({ stage, shots: SHOTS, byShot: { flashQ: 'ridge' } });
const rig = createLookRig(stage, { default: 'natural' });
const litShots = rig.shots(shots.map(sh => ({ ...sh, look: sh.name === 'flashQ' ? { ...FP.look('flashQ'), subject: SUBJ.flashQ, close: false } : { name: 'natural', time: 'day', sun: SUN_GOLD, subject: SUBJ[sh.name], sources: sets.lightSources, close: CLOSE.includes(sh.name), exposure: EXPO[sh.name] ?? 1.2 } })));
console.log('clip23 windows', JSON.stringify(FP.windowCheck([...SHOTS.map(x => x.at), SHOTS.end])));
// the six realms' hosts round the bluff (B-32, 2026-12-21: suncrownHost.js, one module for clips 1 and 22-25: the same army stands there all day)
const host = await createSuncrownHost({ stage, scene, sets, makeFigure: mk });
const directors = { suncrown: t => { FP.sync(t); bodiesAt(t); applyFaces(t, FACES[shotAt(t).name] ?? []); if (!FP.pk.pocketAt(t)) sets.light(); host.at(t, { raise: E.BEAT0, pump: [[E.BEAT0 + 1.2, END + 5]] }); } };

compactCast(cast, { skipHidden: true });
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 2300, ...MIX, ...opts });
await director.mount({ shots: litShots, light: FP.light((site, t) => sets.light(site, t), sets.forgetLight), directors, soundtrack, wavBase64, reset() { for (const h of Object.values(horseOf)) h.visible = false; } });
Object.assign(window.pilot, { cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS,
  debug: { stage, sets, haldor, envoy, bors, guards, ET, GC, GD, ENV, horses: horseOf, bodiesAt, TRAY, kit, pickM, giveM, BOWAT, HANDAT, altarMark, ringMark } });
