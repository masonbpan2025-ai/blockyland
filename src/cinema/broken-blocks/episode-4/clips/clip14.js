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
import { TY, QI, makeFeastWorld, makeFeastCast, makeCups, makeRiches, makeGem, feastBodies, fist, yawQuat, ST, W2, F, SEAT, MK, YAW, LENS } from './chuFeast.js';
import { makeFlash, CAM as FLASH_CAM } from './clip14/flash.js';
import { E, END, FPS, FRAMES, LINES, LS_A, LS_R, S, SHOTS } from './clip14/timeline.js';
import { MIX, makeSound } from './clip14/sound.js';
export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX };

// Clip 14 (II.3a, the banquet in Chu, Caspian's promise, 637 BC), the speed process, 2026-12-19. The set, cast, marks and lenses are the shared module's (chuFeast.js), which clip 15 takes over. Every moment is its skill's: the feast's wide and the court
// (FACE S5: four of Chu's court seated down the table, soft behind the five who matter), the servant's cup set before Caspian is arm-acting's G7 (putDown, the servant's hand at the carry on the cut), Caspian's taking it up and setting it down calmly is G.pickUp and G10's
// putDown, Cyrus's cup lifted is G8's pickUp (shot from the side away from his cup hand, clip 10's lesson), Cyrus's question and Caspian's reply are facial-acting's S3 over the shoulder, held on Cyrus between the parts, Caspian's firm reply close; the 9-frame
// FLASH under "fall back three full days' march" is camera-shots' S12 (clip14/flash.js: Jin's riders from the horse-riding kit, by day); the look is cinematic-look's natural night (LOOK N5, as clip 9) through siegeNight with the four torches the declared
// sources, the moon's cool fill, the faces' own look (FACE_LOOK). No arm move the story does not name: the servant, Caspian and Cyrus move one arm each for their cups; everyone else's arms hang.
const world = await makeFeastWorld({ dayAt: [S.flash, E.FLASH_END] });
const { stage, scene } = world;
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
const flash = await makeFlash({ scene, act, F, t0: S.flash });
const story = { id: 'broken-blocks-4-clip14', subsEndAtCut: true, title: '破碎方块纪元', englishTitle: 'The Exiled Hegemon \u00b7 The banquet in Chu', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: S.askA + 1, duration: END, fps: FPS, lines: LINES, labels: [] };
const everyone = [...cast.all, ...flash.riders];
director = await createDirector({ story, stage, cast: everyone, audioDir: K.AUDIO_DIR });
const B = feastBodies({ act, cast });
const cups = makeCups(stage), gem = makeGem(scene, cyrus), riches = makeRiches(scene);
const capFist = fist('caspian'), cyFist = fist('cyrus'), qE = yawQuat(YAW.caspian), qW = yawQuat(YAW.cyrus);

// ================================================================== the arm moves (marks come back in film seconds)
const ps = G.perform(servant), pc = G.perform(caspian), pcy = G.perform(cyrus);
const mServe = ps.add(E.SERVE, G.putDown(servant, { side: 'R', at: capFist, from: { arm: CARRY }, lean: .08 }));                     // G7: the full cup set before the guest
const mTake = pc.add(E.TAKE, G.pickUp(caspian, { side: 'R', at: capFist, carry: CARRY, lean: .05, tempo: .85 }));                     // he takes it up
const mDown = pc.add(E.CASDOWN, G.putDown(caspian, { side: 'R', at: capFist, from: { arm: CARRY }, lean: .04, tempo: .8, rest: false }));          // G10: set down calmly, the hand left on the table a beat
pc.add(E.CASREST, G.toRest(caspian, { side: 'R', from: { world: capFist } }));
const mCy = pcy.add(E.CYPICK, G.pickUp(cyrus, { side: 'R', at: cyFist, carry: CARRY, lean: .05, tempo: .85 }));                       // G8: Cyrus lifts his own, and keeps it in hand (clip 15 lifts it to Caspian)
for (const [name, got, want, tol] of [['serve down', mServe.down, E.SERVE + .5, .08], ['take grab', mTake.grab, E.TAKE + .67, .1], ['casdown', mDown.down, E.CASDOWN + .62, .12]]) if (Math.abs(got - want) > tol) console.warn(`clip14: ${name} at ${got.toFixed(2)} s, planned ${want.toFixed(2)}`);

// ================================================================== the cups
function things(t) {
  const c = cups.caspian, k = cups.cyrus;
  if (t < mServe.down) { servant.handR.getWorldPosition(c.position); G.cupFrame(servant, 'R', 0, c.quaternion); c.quaternion.slerp(qE, smooth(mServe.down - .3, mServe.down, t)); }
  else if (t < mTake.grab || t >= mDown.down) { c.position.copy(capFist); c.quaternion.copy(qE); }
  else { caspian.handR.getWorldPosition(c.position); G.cupFrame(caspian, 'R', 0, c.quaternion); }
  if (t < mCy.grab) { k.position.copy(cyFist); k.quaternion.copy(qW); } else { cyrus.handR.getWorldPosition(k.position); G.cupFrame(cyrus, 'R', 0, k.quaternion); }
}

// ================================================================== the bodies
// the servant, his cup down, steps back and walks out west through the bench's gap to the hall's front (walked: feet planted each step), so he is not in every shot of Caspian
const SM = W2(...MK.servant), SERV = route([[0, SM[0], SM[1], { yaw: YAW.servant }], [E.SERVE + 1.25, SM[0], SM[1]], [E.SERVE + 1.7, ...W2(-80.9, 38.7), { yaw: PI / 2 }], [E.SERVE + 3.2, ...W2(-83.0, 39.0)], [E.SERVE + 4.6, ...W2(-84.4, 39.6)], [END, ...W2(-84.4, 39.6)]], { leg: servant, accel: .3, turnTime: .35 });
const sitP = (fig, key, yaw, pm, idle, t) => { const w = B.m(...MK[key], yaw); B.seat(fig, MK[key], yaw, t, pm.pose(t, w, { ...idle(t), ...B.ARMS, sit: true, seat: SEAT, y: F })); };
function poseDeck(t) {
  flash.show(false);
  sitP(caspian, 'caspian', YAW.caspian, pc, B.idle.caspian, t);
  sitP(cyrus, 'cyrus', YAW.cyrus, pcy, B.idle.cyrus, t); B.staff();
  { const w = SERV(t); act(servant, { ...w, y: F }, t, ps.pose(t, { ...w, y: F }, { ...B.idle.servant(t), y: F })); servant.updateMatrixWorld(true); }
  B.stand(zoltan, MK.zoltan, YAW.zoltan, t, B.idle.zoltan(t));
  B.court(t); things(t); gem.update(true); world.flicker(t);
}
const poseFlash = t => { gem.update(false); flash.pose(t); world.flicker(t); };

// ================================================================== faces (S3 over the shoulder: Cyrus smooth and testing, Caspian calm and dignified; S5/S6 the court and the ruler with his counsellor; Zoltan scowling)
const SMOOTH = { lidU: .3, lidL: .3, browY: .1, browTilt: -4, smile: .42, mouthW: 2.1, headRoll: 0 };         // the king's smooth smile, testing his guest
const STERN = { lidU: .3, lidL: .25, browY: -.5, browTilt: 16, smile: -.15, mouthW: 1.9, headRoll: 0 };
const SCOWL = { lidU: .36, lidL: .36, browY: -.65, browTilt: 18, smile: -.4, mouthW: 1.9, headRoll: 0 };
const HUNGRY = { lidU: .24, lidL: .34, browY: -.42, browTilt: 14, smile: .3, mouthW: 2.0, stare: 1.15, headRoll: 0 };
const caspHead = () => headOf(caspian), cyHead = () => headOf(cyrus), zoHead = () => headOf(zoltan);
const faceActors = { caspian, cyrus, zoltan, servant };
const BEATS = [
  ['caspian', 0, 'calm', .55, cyHead], ['caspian', E.TAKE, 'calm', .6, () => capFist], ['caspian', S.cyrus, 'calm', .6, cyHead], ['caspian', LS_A + 7, 'calm', .7, cyHead], ['caspian', S.askD, 'calm', .8, cyHead], ['caspian', E.CASDOWN, 'calm', .7, () => capFist],
  ['caspian', E.CASDOWN + 1.0, 'calm', .8, cyHead], ['caspian', LS_R + 22.4, 'resolve', .65, cyHead],
  ['cyrus', 0, SMOOTH, .55, caspHead], ['cyrus', S.cyrus, SMOOTH, .75, caspHead], ['cyrus', S.askD, SMOOTH, .45, caspHead], ['cyrus', LS_R + 5.8, 'notice', .35, caspHead], ['cyrus', LS_R + 9.0, STERN, .55, caspHead],
  ['cyrus', LS_R + 17.0, HUNGRY, .5, caspHead], ['cyrus', LS_R + 21.4, 'doubt', .5, caspHead], ['cyrus', LS_R + 24.5, STERN, .6, caspHead],
  ['zoltan', 0, SCOWL, .5, caspHead], ['zoltan', S.cyrus, SCOWL, .65, caspHead], ['zoltan', LS_R + 8.0, SCOWL, .75, caspHead], ['zoltan', LS_R + 22.5, 'fury', .55, caspHead], ['zoltan', S.zoltan, 'fury', .8, caspHead],
  ['servant', 0, 'calm', .4, () => capFist], ['servant', E.SERVE + 1.2, 'calm', .4, caspHead],
].map(([who, t, emotion, amount, look]) => ({ who, t, emotion, amount, ...(look ? { look } : {}) }));
const face = faceScript({ cast: faceActors, duration: END, cuts: SHOTS.slice(1).map(s => s.at), opening: { caspian: 'calm', cyrus: SMOOTH, zoltan: SCOWL, servant: 'calm' }, beats: BEATS,
  lines: [{ ...LINES[0], emotion: SMOOTH, amount: .85, after: SMOOTH, look: caspHead }, { ...LINES[1], emotion: 'calm', amount: .8, after: 'calm', look: cyHead }] });
function applyFaces(t) {
  const on = ['caspian', 'cyrus', 'zoltan', 'servant'];
  for (const n of on) faceActors[n].updateMatrixWorld(true);
  face.apply(t, on, { headShare: .22 });
  for (const n of on) if (faceActors[n].head) K.holdHead(faceActors[n].head);
  face.apply(t, on, { headShare: .22, eyesOnly: true });
}
const directors = { deck: t => { poseDeck(t); applyFaces(t); }, flash: t => { poseFlash(t); } };

// ================================================================== the lenses (camera-shots: held, a slow push, a few sharp)
const fixed = (pos, look, fov, rate = .01, from = 0) => pushIn(() => ({ pos, look, fov }), { from, rate });
const few = (cam, list, o = { behind: 6 }) => (t, k) => Camera.fewSharp(cam(t, k), list.map(f => (typeof f === 'function' ? f() : headOf(f))), o);
const lens = (name, shot, { fov = LENS[name].fov, rate = .008, pos = LENS[name].pos, look = LENS[name].look } = {}) => fixed(P(pos[0], pos[1] + (name === 'caspianR' ? .28 : 0), pos[2]), P(...look), fov, rate, S[shot]);   // (the reverses over the cup side are shot a little high, over Cyrus's raised cup)
const CAMS = {
  outside: few(lens('outside', 'outside', { rate: .01 }), []),
  wide: few(lens('wide', 'wide', { rate: .006 }), [caspian, cyrus, zoltan, servant]),
  cupIns: few(lens('cupIns', 'cupIns', { rate: .008 }), [() => capFist]),
  cup: few(lens('cup', 'cup', { rate: .01 }), [caspian]),
  cyrus: few(lens('cyrus', 'cyrus'), [cyrus, zoltan]),
  askA: few(lens('askA', 'askA'), [cyrus, zoltan]),
  askB: few(lens('askA', 'askB', { fov: 17, pos: [-81.9, 1.68, 40.3], look: [-78.4, 1.62, 39.1], rate: .012 }), [cyrus, zoltan]),
  askC: few(lens('cyrus', 'askC', { fov: 20, pos: [-81.6, 1.66, 41.2], look: [-78.5, 1.62, 39.2], rate: .01 }), [cyrus, zoltan]),
  askD: few(lens('caspianR', 'askD', { fov: 19, rate: .01 }), [caspian]),
  downIns: few(lens('downIns', 'downIns', { rate: .006 }), [() => capFist]),
  down: few(lens('caspianR', 'down', { fov: 17, pos: [-76.9, 1.66, 37.9], rate: .01 }), [caspian]),
  rA: few(lens('caspianR', 'rA', { rate: .012 }), [caspian]),
  rich: few(lens('riches', 'rich', { rate: .012 }), [() => V(...ST(-79.5, TY + .12, 38.0)), gem.at]),
  rA2: few(lens('caspianR', 'rA2', { fov: 17, pos: [-76.9, 1.7, 37.7], rate: .012 }), [caspian]),
  rB: few(lens('caspianR', 'rB', { fov: 15, pos: [-76.9, 1.7, 37.5], rate: .012 }), [caspian]),
  rC: few(lens('askA', 'rC', { fov: 17, pos: [-81.9, 1.68, 40.3], look: [-78.4, 1.62, 39.1], rate: .008 }), [cyrus]),
  rD1: few(lens('caspianR', 'rD1', { fov: 19, pos: [-77.2, 1.78, 37.4], rate: .012 }), [caspian]),
  rD2: few(lens('caspianR', 'rD2', { fov: 17, pos: [-76.5, 1.9, 37.9], rate: .012 }), [caspian]),
  rE: few(lens('caspianR', 'rE', { fov: 16, pos: [-76.9, 1.7, 37.5], rate: .014 }), [caspian]),
  flash: few(fixed(V(...QI(FLASH_CAM.pos[0], F + FLASH_CAM.pos[1], FLASH_CAM.pos[2])), V(...QI(FLASH_CAM.look[0], F + FLASH_CAM.look[1], FLASH_CAM.look[2])), FLASH_CAM.fov, .01, S.flash), flash.riders.slice(0, 3)),
  rE2: few(lens('caspianR', 'rE2', { fov: 18, pos: [-77.2, 1.78, 37.4], rate: .012 }), [caspian]),
  rF: few(lens('askA', 'rF', { fov: 16, pos: [-81.9, 1.68, 40.3], look: [-78.4, 1.62, 39.1], rate: .006 }), [cyrus]),
  rH: few(lens('caspianR', 'rH', { fov: 13, pos: [-77.0, 1.66, 37.8], rate: .01 }), [caspian]),
  zoltan: few(lens('zoltan', 'zoltan', { rate: .01 }), [zoltan]),
};
// the reply's slow push-in (the lead, 2026-12-19): from the cutaway's end the lens closes a little all the way to the last shot, across the cuts (the fov shrinks to 85% by the end of rH)
const PUSHED = ['rA2', 'rB', 'rD1', 'rD2', 'rE', 'rE2', 'rH'], PUSH0 = S.rA2, PUSH1 = S.rH + 5.5;
const push = t => 1 - .15 * smooth(0, 1, (t - PUSH0) / (PUSH1 - PUSH0));
const shots = SHOTS.map(shot => ({ ...shot, cam: (t, k) => { if (stage.camera.near !== .15) { stage.camera.near = .15; stage.camera.updateProjectionMatrix(); } const c = CAMS[shot.name](t, k); return PUSHED.includes(shot.name) ? { ...c, fov: c.fov * push(t) } : c; } }));

// ---- the light: cinematic-look's natural at night (N5) through siegeNight, the four torches the declared sources, the moon's cool fill; the flash is the day (natural)
const SUBJ = { outside: [caspian, cyrus], cupIns: [servant, caspian], downIns: [caspian], wide: [caspian, cyrus, zoltan, servant], cup: [servant, caspian], cyrus: [cyrus, zoltan], askA: [cyrus, zoltan], askB: [cyrus, zoltan], askC: [cyrus, zoltan], askD: [caspian], down: [caspian], rA: [caspian], rich: [cyrus], rA2: [caspian], rB: [caspian], rC: [cyrus],
  rD1: [caspian], rD2: [caspian], rE: [caspian], rE2: [caspian], rF: [cyrus], rH: [caspian], zoltan: [zoltan] };
const CLOSE = ['cupIns', 'downIns', 'askB', 'askC', 'askD', 'down', 'rA', 'rA2', 'rB', 'rC', 'rD1', 'rD2', 'rE', 'rE2', 'rF', 'rH', 'zoltan'];
const litShots = world.night.rig.shots(shots.map(sh => ({ ...sh, look: sh.name === 'flash' ? { name: 'natural', time: 'day', subject: flash.riders, close: false } : world.lookOf({ subject: SUBJ[sh.name], close: CLOSE.includes(sh.name) }) })));

compactCast(everyone, { skipHidden: true });
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 414, ...MIX, ...opts });
await director.mount({ shots: litShots, light: (site, t) => world.light(site), directors, soundtrack, wavBase64, reset() {} });
Object.assign(window.pilot, { cast: everyone, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS, debug: { face, poseDeck, poseFlash, applyFaces, headOf, F, stage, world, cast, flash, cups, gem, CAMS, marks: { mServe, mTake, mDown, mCy }, B } });
