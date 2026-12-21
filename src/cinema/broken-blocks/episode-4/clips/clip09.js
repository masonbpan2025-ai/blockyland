import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import * as Camera from '../../../cineCrowdShots.js';
import { pushIn } from '../../../cineShots.js';
import { faceScript } from '../../../cineFaceAct.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { makeSets } from './clip09/sets.js';
import { makeFlash, CAM as FLASH_CAM } from './clip09/flash.js';
import { makeHorses } from './clip09/horses.js';
import { E, END, FPS, FRAMES, LINES, S, SHOTS } from './clip09/timeline.js';
import { MIX, makeSound } from './clip09/sound.js';
export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX };

// Clip 9 (II.2a, Five-Deer at night, the last bread, 644 BC), the speed process, 2026-12-19. Every moment is its skill's: the FLASH is camera-shots' S12 (9 frames) of clip 1's drop, the same calls on the same marks (clip09/flash.js); the faces are
// facial-acting's S9 (a loyal companion worn and smiling over his hunger; an exile ashamed, then grateful; two close two-shots, then a single on each, at most five sharp); the bread handed over is arm-acting's G6-G7 (Jorah's pickUp of the loaf off
// the bench, his give held out through the line; the game's bread item in his hand) and Caspian's eating is G8-G10's drink with the bread in the cup's place (his hand takes it from Jorah's, to his mouth, chewed, the hand to his lap); the kit has no
// break of a loaf, so Jorah hands over the whole loaf (nothing invented); the light is cinematic-look's natural at night (N5) through siegeNight: the small fire the one declared source, with the game's rain on the film's clock. The two sit on a
// bench of the game's oak slabs (the rig's `sit`), arms at rest but the named moves; every head is levelled by common.js holdHead after the faces.
const sets = await makeSets();
const { stage, scene, at, F, W2 } = sets;
const { PI } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = (x, y, z) => V(...at(x, y, z));
const M = (x, z, yaw, y = F) => { const [wx, wz] = W2(x, z); return { x: wx, z: wz, yaw, y }; };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => T.MathUtils.smoothstep(x, a, b);
const EAST = -PI / 2, CARRY = [.02, -.5, .5];

// ================================================================== the cast (cast.html's figures, made by the same calls)
const [caspian, jorah, farmer] = await Promise.all([K.makeFigure('caspianExile', { name: 'caspian' }), K.makeFigure('jorah', { name: 'jorah' }), K.makeFigure('farmer', { name: 'farmer' })]);
for (const f of [caspian, jorah, farmer]) K.robeWalking(f);
const cast = [caspian, jorah, farmer];
const story = { id: 'broken-blocks-4-clip09', subsEndAtCut: true, title: '破碎方块纪元', englishTitle: 'The Exiled Hegemon \u00b7 The last bread', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: S.eat + 1.5, duration: END, fps: FPS, lines: LINES, labels: [] };
const director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const actR = (f, w, t, q) => { const r = A.resolve(f, { x: w.x, z: w.z, yaw: w.yaw, y: F }, { ...q, y: F }); act(f, { ...w, x: r.x, z: r.z, yaw: r.yaw, y: F }, t, { ...r.q, y: F }); };
const upper = p => { const { footL, footR, hips, x, z, yaw, phase, stride, ...rest } = p; return rest; };
const REST = A.addPose(A.POSES.restStand, { lean: .04, spine: .04, headPitch: .02 });
const live = (seed, base = REST, energy = .05) => { const i = A.idle(seed, { base, energy, kinds: ['adjust', 'glance'] }); return t => upper(i(t)); };
const handOf = (f, side = 'R') => { f.updateMatrixWorld(true); return f['hand' + side].localToWorld(V(0, -.12, .05)); };
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };

// ================================================================== the marks (Five-Deer's own coordinates: the bench of two oak slabs x -16, z 16 and 17, both facing east to the fire at (-13.5, 16.5))
const CASP = [-15.5, 16.5], JOR = [-15.5, 17.5], SEAT = F + .62;
const BREAD0 = P(-15.38, F + .56, 17.2);                                  // the loaf on Jorah's slab, by his left knee
const BREAD_AT = P(-15.12, F + 1.0, 16.98);                               // held out between them, at the height of his hand
const LAP = P(-15.2, F + .8, 16.66);                                      // Caspian's right hand goes back to his lap
const fireAt = () => V(...sets.fw), lapAt = () => LAP.clone(), breadAt = () => BREAD_AT.clone();
const caspHead = () => headOf(caspian), jorHead = () => headOf(jorah), jorBelly = () => headOf(jorah).add(V(0, -.8, 0));
let tNow = 0;

// ================================================================== the horses, tethered at the trunk's east side (the oak (-12, 18)), blowing at the camp's first beat
const HORSES = makeHorses({ scene, F, specs: [
  { name: 'hA', coat: 'creamy', size: 1.5, ...(([x, z]) => ({ x, z }))(W2(-9.2, 19.6)), yaw: PI / 2, blowAt: E.SNORT + .5, seed: 0 },
  { name: 'hB', coat: 'chestnut', size: 1.42, ...(([x, z]) => ({ x, z }))(W2(-10.4, 22.0)), yaw: .5, blowAt: E.SNORT + 1.6, seed: 2 }] });

// ================================================================== the flash: clip 1's drop, by day
const flash = makeFlash({ sets, act, actR, REST, live, handOf, caspian, farmer });

// ================================================================== the bodies: they sit; Caspian ashamed, head down; Jorah takes the loaf (G6), holds it out (G7) through the line; Caspian takes it and eats (G8-G10's drink)
const idleC = live(91, A.addPose(REST, { lean: .13, spine: .1, headPitch: .26 }), .04), idleJ = live(92, A.addPose(REST, { lean: .02, spine: .02, headPitch: .06 }), .05);
const pj = G.perform(jorah), pc = G.perform(caspian);
const pickJ = pj.add(E.PICK, G.pickUp(jorah, { side: 'L', at: () => BREAD0, carry: CARRY, lean: .12, turn: .0 }));
const WAIT = Math.round((E.GRAB - E.GIVE) * FPS) - 11 - 1;               // held out until Caspian's hand closes on it
const giveJ = pj.add(E.GIVE, G.give(jorah, { side: 'L', to: () => BREAD_AT, from: { arm: CARRY }, wait: WAIT, lean: .05, turn: .1, look: caspHead, lookAmt: .4 }));
const cupNow = () => (tNow < E.GRAB + 1.4 ? BREAD_AT : LAP);
const drink = pc.add(E.DRINK, G.drink(caspian, { side: 'R', cup: cupNow, rim: [0, 0, .15], tip: 0, sip: 12, pause: 8, lean: .06 }));
const CH0 = E.DRINK + 39 / FPS, CH1 = 16.0, CHEST = E.DRINK + 66 / FPS;   // the bite, the chewing's end, the swallow
const growlK = t => smooth(E.GROWL - .05, E.GROWL + .2, t) * (1 - smooth(E.GROWL + .8, E.GROWL + 1.3, t));   // the glance down at his belly, a small stoop
function jorahAct(t) { const w = M(JOR[0], JOR[1], EAST), b = idleJ(t), k = growlK(t); act(jorah, w, t, { ...pj.pose(t, w, { ...b, lean: (b.lean ?? 0) + .06 * k, headPitch: (b.headPitch ?? 0) + .3 * k, sit: true, seat: SEAT, y: F }), sit: true, seat: SEAT, y: F }); }
function caspianAct(t) { const w = M(CASP[0], CASP[1], EAST); act(caspian, w, t, { ...pc.pose(t, w, { ...idleC(t), sit: true, seat: SEAT, y: F }), sit: true, seat: SEAT, y: F }); }
function props(t) {
  const b = sets.bread; b.visible = true; b.scale.setScalar(1); b.rotation.set(0, .35, 0);
  if (t < pickJ.grab) b.position.copy(BREAD0);
  else if (t < E.GRAB - 1 / FPS) b.position.copy(handOf(jorah, 'L')).add(V(0, .02, 0));
  else if (t < CHEST) {
    // at his mouth the loaf is held up in front of his lips, turned to face the lens (the bite, seen close): between the hand and the lips, tilted up from flat
    const hand = handOf(caspian, 'R').add(V(0, .02, 0)), grip = caspian.handR.getWorldPosition(V(0, 0, 0)), w = smooth(E.DRINK + 30 / FPS, E.DRINK + 36 / FPS, t) * (1 - smooth(CH0 + .35, CH0 + .6, t));
    b.position.copy(hand).lerp(grip, w); b.rotation.set(0, .35 * (1 - w), -1.5 * w); if (t >= CH0) b.scale.setScalar(.55);
  }
  else b.visible = false;
}
const poseCamp = t => { tNow = t; sets.rainUpdate(t); sets.flicker(t); HORSES.pose(t); jorahAct(t); caspianAct(t); props(t); };
const poseFlash = t => { sets.rainUpdate(t); flash.pose(t); sets.flicker(t); };

// ================================================================== faces (facial-acting S9: Jorah loyal, worn, a small smile over his hunger; Caspian ashamed, then grateful)
const faceActors = { caspian, jorah, farmer };
const farmerHead = () => headOf(farmer), blockNow = () => sets.block.position.clone();
const BEATS = [
  // the flash (clip 1's drop): Caspian's pain at the held bowl, the farmer's contempt
  ['caspian', 0, 'pain', .5, farmerHead], ['farmer', 0, 'contempt', .8, blockNow],
  // the camp: both quiet and worn; Caspian ashamed, looking into the fire, then down at his lap
  ['caspian', S.camp, 'grief', .35, fireAt], ['jorah', S.camp, 'calm', .5, fireAt], ['caspian', 3.4, 'grief', .45, lapAt], ['jorah', 3.8, 'calm', .55, fireAt],
  ['caspian', S.two, 'grief', .5, lapAt], ['jorah', E.PICK, 'calm', .55, () => BREAD0], ['jorah', E.PICK + 1.1, 'calm', .5, caspHead], ['caspian', E.GIVE + .3, 'doubt', .4, breadAt],
  ['jorah', E.GIVE, 'smile', .3, caspHead],
  // Caspian's single: ashamed, the bread under his eyes; the pause; his eyes come up to Jorah; he takes it
  ['caspian', S.caspian, 'grief', .55, breadAt], ['caspian', S.caspian + .8, 'notice', .45, breadAt], ['caspian', S.caspian + 1.4, 'grief', .6, jorHead], ['caspian', E.GRAB + .5, 'grief', .45, breadAt],
  // the eating: chewing slowly, Jorah watching with his small smile; the growl
  ['caspian', CH0 + .3, 'grief', .3, lapAt], ['jorah', S.caspian + .6, 'smile', .45, caspHead], ['jorah', 11.9, 'smile', .45, caspHead],
  ['caspian', 13.0, 'smile', .3, fireAt], ['jorah', E.GROWL - .4, 'smile', .35, caspHead], ['jorah', E.GROWL + .05, 'surprise', .55, jorBelly], ['jorah', E.GROWL + .9, 'smile', .45, jorBelly], ['jorah', E.GROWL + 1.7, 'smile', .7, caspHead],
  ['caspian', E.GROWL + .1, 'notice', .4, jorBelly], ['caspian', E.GROWL + .9, 'smile', .45, jorHead],
  // Jorah's end: the small smile that hides the hunger; Caspian's: grateful
  ['jorah', S.jorahEnd, 'smile', .4, caspHead], ['jorah', 19.6, 'calm', .55, fireAt], ['jorah', 20.5, 'smile', .4, caspHead], ['caspian', 18.8, 'grief', .35, fireAt],
  ['caspian', S.caspianEnd, 'grief', .5, jorHead], ['caspian', 22.5, 'smile', .5, jorHead], ['caspian', 24.0, 'joy', .25, jorHead],
].map(([who, t, emotion, amount, look]) => ({ who, t, emotion, amount, look }));
const face = faceScript({ cast: faceActors, duration: END, cuts: SHOTS.slice(1).map(s => s.at), opening: { caspian: 'calm', jorah: 'calm', farmer: 'calm' }, beats: BEATS,
  lines: [{ ...LINES[0], emotion: 'calm', amount: .75, after: 'smile' }] });
// Caspian's mouth chews while he eats (the script has no chew): the mouth opens a little and closes, from the bite to the swallow
function chew(t) {
  const a = smooth(CH0 + .1, CH0 + .4, t) * (1 - smooth(CH1 - .5, CH1, t)); if (a <= 0) return;
  const tr = face.track('caspian')(t); caspian.face?.pose?.({ ...tr, mouthOpen: Math.max(tr.mouthOpen ?? 0, a * (.04 + .14 * Math.sin(t * 9.5) ** 2)) });
}
function applyFaces(t, scene = 'camp') {
  const on = scene === 'flash' ? ['caspian', 'farmer'] : ['caspian', 'jorah'];
  for (const n of on) faceActors[n].updateMatrixWorld(true);
  face.apply(t, on, { headShare: .22 }); for (const n of on) if (faceActors[n].head) K.holdHead(faceActors[n].head); face.apply(t, on, { headShare: .22, eyesOnly: true });
  if (scene === 'camp') chew(t); return on;
}

// ================================================================== the scenes
const directors = { flash: t => { poseFlash(t); applyFaces(t, 'flash'); }, camp: t => { poseCamp(t); applyFaces(t, 'camp'); } };

// ================================================================== the lenses (camera-shots: held two-shots and singles, each a slow push, a few sharp)
const lazy = make => { let c = null; return (t, k) => { if (!c) { c = make(); poseCamp(t); } return c(t, k); }; };
const fixed = (pos, look, fov, rate = .01, from = 0) => pushIn(() => ({ pos, look, fov }), { from, rate });
const few = (cam, list, o = { behind: 6 }) => (t, k) => Camera.fewSharp(cam(t, k), list.map(f => (typeof f === 'function' ? f() : headOf(f))), o);
const CAMS = {
  flash: few(fixed(P(FLASH_CAM.pos[0], F + FLASH_CAM.pos[1], FLASH_CAM.pos[2]), P(FLASH_CAM.look[0], F + FLASH_CAM.look[1], FLASH_CAM.look[2]), FLASH_CAM.fov, .012, 0), [caspian, farmer]),
  // camp: from the road side and a little back: the fire, the pair on their bench at its far side, the oak and the horses beyond (the push is slow)
  camp: few(fixed(P(-7.6, F + 1.65, 12.4), P(-13.8, F + 1.05, 17.4), 44, .008, S.camp), [caspian, jorah]),
  // two (FACE S9): the pair close, three-quarters from the fire's side, the loaf by his knee
  two: few(fixed(P(-12.6, F + 1.35, 14.4), P(-15.5, F + 1.28, 17.0), 30, .02, S.two), [caspian, jorah]),
  // jorah: his face and the held-out arm toward Caspian, from the fire's side
  jorah: few(fixed(P(-12.2, F + 1.5, 17.7), P(-15.3, F + 1.34, 17.4), 25, .02, S.jorah), [jorah]),
  // caspian: his face down at the bread, the hand coming in
  caspian: few(fixed(P(-12.2, F + 1.5, 15.9), P(-15.5, F + 1.34, 16.6), 27, .02, S.caspian), [caspian]),
  // bite: near profile from his left (35 degrees off his nose, away from the eating hand): the arm is behind his face line and the loaf shows past his profile, its end at his lips
  bite: few(fixed(P(-12.9, F + 1.4, 14.6), P(-15.45, F + 1.36, 16.5), 22, .012, S.bite), [caspian]),
  // eat: the two together, he chews, Jorah beside watching
  eat: few(fixed(P(-12.3, F + 1.45, 15.0), P(-15.5, F + 1.3, 16.9), 27, .01, S.eat), [caspian, jorah]),
  // jorahEnd: the growl on his face: a glance down, an embarrassed smile (pulled back so the head is whole)
  jorahEnd: few(fixed(P(-11.9, F + 1.5, 17.8), P(-15.4, F + 1.34, 17.4), 28, .012, S.jorahEnd), [jorah]),
  caspianEnd: few(fixed(P(-11.9, F + 1.5, 15.9), P(-15.4, F + 1.34, 16.6), 28, .012, S.caspianEnd), [caspian]),
};
const shots = SHOTS.map(shot => ({ ...shot, cam: (t, k) => { if (stage.camera.near !== .15) { stage.camera.near = .15; stage.camera.updateProjectionMatrix(); } return CAMS[shot.name](t, k); } }));

// ---- the light: cinematic-look's natural at night (N5) through siegeNight: the small fire the one declared source; the flash's is clip 1's grey afternoon (natural, overcast)
const SUBJ = { flash: [caspian, farmer], camp: [caspian, jorah], two: [caspian, jorah], jorah: [jorah], caspian: [caspian], bite: [caspian], eat: [caspian, jorah], jorahEnd: [jorah], caspianEnd: [caspian] };
const CLOSE = ['two', 'jorah', 'caspian', 'bite', 'eat', 'jorahEnd', 'caspianEnd'];
// the faces exposed, not burned: a lower exposure and a cool night fill on the shadow side under the fire's warm key (the lead's look, 2026-12-19)
const FACE_LOOK = { exposure: .82, ambient: { sky: '#6e86c4', ground: '#3a3852', intensity: .8 }, fill: { color: '#7890d4', intensity: 1.0, az: 200, el: 14 } };
const litShots = sets.night.rig.shots(shots.map(sh => ({ ...sh, look: sh.name === 'flash' ? { name: 'natural', time: 'overcast', subject: SUBJ.flash, close: false } : { ...sets.night.look({ subject: SUBJ[sh.name], close: CLOSE.includes(sh.name), sources: sets.SRC.camp }), ...FACE_LOOK } })));

// ---- the caption on first sight (the place, the night after; top left, one at a time)
const CAPTIONS = [[E.CAP, E.CAP + 2.9, 'Five-Deer Field, Westmarch  \u00b7  644 BC  \u00b7  the night after', '卫国，五鹿  \u00b7  公元前六四四年  \u00b7  当夜']];
function overlay(ink, t) {
  const SER = (px, it = false) => `${it ? 'italic ' : ''}${px}px Georgia, "Times New Roman", serif`, CJK = px => `${px}px "Microsoft YaHei", "PingFang SC", sans-serif`;
  for (const [a, b, en, zh] of CAPTIONS) if (t > a && t < b) {
    const k = clamp(Math.min((t - a) / .4, (b - t) / .4)); ink.save(); ink.globalAlpha = k; ink.textAlign = 'left'; ink.fillStyle = '#f3dcae'; ink.shadowColor = 'rgba(0,0,0,.7)'; ink.shadowBlur = 6;
    ink.font = SER(26); ink.fillText(en, 56, 90); ink.font = CJK(24); ink.fillText(zh, 56, 124);   // (top left, never on the subtitle rows)
    ink.restore();
  }
}

compactCast(cast, { skipHidden: true });
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 409, ...MIX, ...opts });
await director.mount({ shots: litShots, light: (site, t) => sets.light(site, t), directors, soundtrack, wavBase64, overlay, reset() {} });
Object.assign(window.pilot, { cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS, debug: { face, pose: poseCamp, poseFlash, applyFaces, headOf, handOf, F, stage, sets, caspian, jorah, farmer, CAMS, HORSES, drink, pickJ, giveJ } });
