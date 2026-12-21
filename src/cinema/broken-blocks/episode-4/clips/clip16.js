import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { route } from '../../../cineGait.js';
import * as Camera from '../../../cineCrowdShots.js';
import { pushIn } from '../../../cineShots.js';
import { createLookRig } from '../../../cineLook.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import { wristFists } from '../../../ironFigure.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { makeSets } from './clip16/sets.js';
import { E, END, FPS, FRAMES, LINES, S, SHOTS, TAKE } from './clip16/timeline.js';
import { MIX, makeSound } from './clip16/sound.js';
import { makeQinHost, makeQinRider, makeFarTemplate, farRanks, seatSize, slotsOf, qinAt } from './qinHost.js';
export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX };

// Clip 16 (II.4a, Qin's parade ground, 636 BC), the speed process, 2026-12-19. Every moment is its skill's: the ranks of Qin's riders are CROWD S1 (the near three ranks are full figures, each rider and horse acting on the film's clock; the ranks behind them to the haze are painted
// copies, farRanks, kept soft by the lens: qinHost.js, which clip 17 takes over), the host from above is CAMERA S3 (the company, from behind and above, sinking toward the ranks), Magnus's greeting is FACIAL_ACTING S6 (a ruler impressed, a guest worn but upright), the hand on
// Caspian's shoulder and its two pats on "kings" are ARM G17-G18 (G.handOn: the palm on the shoulder's top, the shoulder dipping under it, G.pressed), the cutaways play "your men" over Caspian's followers standing straight and "Qin's riders" over the ranks, the end is
// Caspian's face as he looks over the riders (the exile's first hope). Nobody makes an arm move the story does not name: Magnus's walk, the followers, Caspian and every rider hold their arms at rest (the riders' hands on their reins). Every head is levelled by holdHead.
// Hand-made: the far ranks' baked copies (INVENTIONS I-40).
const sets = await makeSets();
const { stage, at, F, W2 } = sets;
const { scene } = stage;
const { PI } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = (x, y, z) => V(...at(x, y, z));                       // (a point in Qin's own coordinates, the y over the ground F)
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => T.MathUtils.smoothstep(x, a, b);
const yawToward = (dx, dz) => Math.atan2(-dx, -dz);              // (yaw 0 faces north (-z); PI faces south)
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };

// ================================================================== the cast and the host
const [magnus, caspian, hugh, xavier, jorah] = await Promise.all([['magnus', 'magnus'], ['caspianExile', 'caspian'], ['hugh', 'hugh'], ['xavier', 'xavier'], ['jorah', 'jorah']].map(([id, name]) => K.makeFigure(id, { name })));
for (const f of [magnus, caspian, hugh, xavier, jorah]) { K.robeWalking(f); wristFists(f); }
// the near ranks: three rows of six riders, the front row 5.7 m behind Magnus; the ranks behind them are copies (further down)
const NEAR = slotsOf({ rows: 3, cols: 6, xc: -84, z0: 15, dx: 2.5, dz: 3.4 });
const COATS = NEAR.map((s, i) => (i % 7 === 2 ? 'creamy' : i % 7 === 5 ? 'brown' : null));       // (Qin's own chestnut in iron barding; a few creamy and brown, never black)
const nearRiders = await Promise.all(NEAR.map((s, i) => makeQinRider('qin' + i)));
const tpl = await Promise.all([null, 'creamy', 'brown'].map((c, i) => makeQinRider('tpl' + i)));
const cast = [magnus, caspian, hugh, xavier, jorah, ...nearRiders, ...tpl];
const story = { id: 'broken-blocks-4-clip16', subsEndAtCut: true, title: '破碎方块纪元', englishTitle: 'The Exiled Hegemon \u00b7 Qin\u2019s riders', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: S.pats + .3, duration: END, fps: FPS, lines: LINES, labels: [] };
const director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const host = await makeQinHost({ scene, act, F, slots: NEAR, riders: nearRiders, coats: COATS });
const FAR = [...slotsOf({ rows: 9, cols: 12, xc: -84, z0: 15 + 3.4 * 3, dx: 2.55, dz: 3.4, rowFrom: 3 })];
const farT = await Promise.all([null, 'creamy', 'brown'].map((c, i) => makeFarTemplate({ scene, act, coat: c, size: host.size, seed: i, rider: tpl[i] })));
const farMeshes = farRanks({ scene, F, templates: farT, slots: FAR, pick: (s, i) => (i % 5 === 1 ? 1 : i % 5 === 3 ? 2 : 0) });
console.info('clip16 host', JSON.stringify({ size: host.size, near: NEAR.length, far: FAR.length, farDraws: farMeshes.length }));

// ================================================================== the marks (Qin's own coordinates; yaw 0 faces the gate, north)
const CASP = [-84, 7.9], MAG0 = [-78.4, 12.4], MAG1 = [-84, 9.25];                                 // Magnus 1.35 m south of Caspian (the test's two stand 1.31 apart)
const FOL = { hugh: [-86.2, 6.9], xavier: [-88.0, 6.6], jorah: [-84.5, 5.6] };                    // his men a pace behind him, straight
const SQUARE = { footL: [-.1, .01, 0], footR: [.1, -.01, 0], hips: [0, 0, .01], lean: .015, armR: [.04, .08], elbowR: .25, armL: [.04, -.08], elbowL: .25, headPitch: .02 };
const live = (seed, energy = .04) => A.idle(seed, { base: SQUARE, energy, kinds: ['glance'] });
const idleM = live(161, .035), idleC = live(162, .035), idleF = { hugh: live(163), xavier: live(164), jorah: live(165) };
const yawWalk = yawToward(MAG1[0] - MAG0[0], MAG1[1] - MAG0[1]);
const [m0x, m0z] = W2(...MAG0), [m1x, m1z] = W2(...MAG1);
const walkR = route([[E.WALK0, m0x, m0z, { yaw: yawWalk }], [E.WALK1, m1x, m1z, { yaw: yawWalk }], [E.WALK1 + .5, m1x, m1z, { yaw: 0 }]], { leg: magnus });
const [cx, cz] = W2(...CASP);

// the hand on the shoulder (ARM G17-G18, the arm-acting test's `comfort`): it comes over from above, lands palm down on Caspian's left shoulder (17 f), stays; two pats keep time with "kings."; it lifts off and goes home. The shoulder dips under it (G.pressed).
const PM = G.perform(magnus), PC = G.perform(caspian);
const mHand = PM.add(E.HAND, G.handOn(magnus, { side: 'R', of: caspian, spotSide: 'L', hold: 280, pats: 2, lean: .07 }));
PC.add(E.HAND, G.pressed(caspian, { side: 'L', at: [mHand.on, mHand.pat1, mHand.pat2].map(s => (s - E.HAND) * 30) }));
console.info('clip16 hand marks', JSON.stringify({ on: +mHand.on.toFixed(2), pat1: +mHand.pat1.toFixed(2), pat2: +mHand.pat2.toFixed(2), off: +mHand.off.toFixed(2), kings: +(E.LINE + 4.9).toFixed(2) }));

function bodies(t) {
  // Magnus: stands before his riders, strides across to Caspian, turns to face him (north), the hand
  const w = walkR(Math.min(t, E.WALK1 + .5)), wm = { x: w.x, z: w.z, yaw: w.yaw, phase: t < E.WALK0 ? 0 : w.phase, stride: t < E.WALK0 ? 0 : w.stride, y: F };
  act(magnus, wm, t, PM.pose(t, wm, { ...idleM(t), y: F, look: headOf(caspian), lookAmt: .6 }));
  const wc = { x: cx, z: cz, yaw: PI, y: F };
  act(caspian, wc, t, PC.pose(t, wc, { ...idleC(t), y: F, look: t < E.THRONE - .2 ? headOf(magnus) : P(-83, F + 1.7, 26), lookAmt: t < E.THRONE - .2 ? .7 : .55 }));
  for (const [f, k] of [[hugh, 'hugh'], [xavier, 'xavier'], [jorah, 'jorah']]) { const [x, z] = W2(...FOL[k]); act(f, { x, z, yaw: PI, y: F }, t, { ...idleF[k](t), y: F, look: headOf(magnus), lookAmt: .4 }); }
  host.pose(t);
  for (const f of cast) if (f.visible) f.updateMatrixWorld(true);
}

// ================================================================== faces (the director's own expression pass: keys of its vocabulary, blended)
const EX = (o = {}) => ({ eyeOpen: 1, browY: 0, browTilt: 0, mouthOpen: 0, smile: 0, happy: 0, round: 0, teeth: 0, gazeX: 0, gazeY: 0, tears: 0, ...o });
const keyed = list => t => { let a = list[0][1]; for (const [t0, e, ramp] of list) { if (t < t0) { const u = smooth(t0 - ramp, t0, t), o = {}; for (const k in e) o[k] = a[k] + (e[k] - a[k]) * u; return o; } a = e; } return a; };
const magnusFace = keyed([[0, EX({ browY: .1, eyeOpen: .95 }), .1], [E.WALK0 + 1.5, EX({ browY: -.2, eyeOpen: 1.05, smile: .25, happy: .15 }), .8], [E.LINE, EX({ browY: -.25, eyeOpen: 1.06, smile: .5, happy: .4 }), .6],
  [E.LINE + 5.3, EX({ browY: -.2, eyeOpen: 1.0, smile: .65, happy: .5 }), .4], [E.THRONE, EX({ browY: -.3, eyeOpen: 1.05, smile: .8, happy: .6 }), .4], [END, EX({ browY: -.15, smile: .55, happy: .4 }), 1.0]]);
const caspianFace = keyed([[0, EX({ browY: .08, eyeOpen: .88 }), .1], [E.LINE + .6, EX({ browY: -.1, eyeOpen: 1.0, smile: .05 }), .5], [E.LINE + 4.8, EX({ browY: -.22, eyeOpen: 1.05, smile: .12, happy: .1 }), .6],
  [E.THRONE, EX({ eyeOpen: 1.1, browTilt: -.4, browY: -.4, smile: .25, happy: .15, tears: .15 }), .5], [END, EX({ eyeOpen: 1.12, browTilt: -.5, browY: -.42, smile: .38, happy: .25, tears: .3 }), 2.2]]);
const proud = EX({ browY: -.05, eyeOpen: .98, smile: .1, happy: .05 });
const sceneAt = t => {
  bodies(t); magnus.userData.faceOverride = magnusFace(t); caspian.userData.faceOverride = caspianFace(t); for (const f of [hugh, xavier, jorah]) f.userData.faceOverride = proud;
  for (const f of [magnus, caspian, hugh, xavier, jorah, ...nearRiders]) if (f.visible) K.holdHead(f.head);
};
const directors = { parade: t => sceneAt(t) };

// ================================================================== the lenses
const fixed = (pos, look, fov, rate = .01, from = 0) => pushIn(() => ({ pos, look, fov }), { from, rate });
const few = (cam, list) => (t, k) => Camera.fewSharp(cam(t, k), list.map(f => (typeof f === 'function' ? f() : headOf(f))), { behind: 6 });
const row0 = [3, 4].map(c => nearRiders[c]);
const CAMS = {
  wide: (t, k) => { const e = k * k * (3 - 2 * k); return Camera.deepLens({ pos: P(-88 + 4 * e, F + 27 - 14 * e, 82 - 18 * e), look: P(-84, F + 5.2 - 2.6 * e, 14 - 1 * e), fov: 44 }, P(-84, F + 1, 32), 9); },   // a crane down, 4 s: the haze and the fortress at the top of the frame (the caption sits over them)
  ranks: few(fixed(P(-72.5, F + 1.3, 8.6), P(-85, F + 1.9, 17), 34, .004, S.ranks), row0),                                                                                                          // CROWD S1: the front rank close, the horses and riders at their ease
  walk: few(fixed(P(-72.5, F + 1.5, 9.0), P(-81.6, F + 1.45, 9.6), 42, .004, S.walk), [magnus, caspian]),                                                                                           // Magnus strides across to Caspian's party
  meet: few(fixed(P(-80.9, F + 1.78, 6.1), P(-83.7, F + 1.72, 9.1), 25, .006, S.meet), [magnus]),                                                                               // FACE S6: Magnus alone, front three-quarter, lit warm by the low sun behind the lens, his eyes sharp                                                                                                // FACE S6 two-shot in profile: the hand lands
  men: few(fixed(P(-91.5, F + 1.4, 9.6), P(-86.4, F + 1.5, 6.4), 40, .004, S.men), [hugh, xavier, jorah]),                                                                                       // "your men": the three standing straight
  pats: few(fixed(P(-79.6, F + 1.85, 5.6), P(-83.9, F + 1.7, 8.6), 31, .006, S.pats), [magnus, caspian]),                                                                       // over Caspian’s shoulder from the east: Magnus’s face and the hand on the shoulder                                                                                           // ARM G18: the hand on the shoulder, the two pats
  host: few((t, k) => ({ pos: P(-73.5 - 7 * k, F + 2.6, 10.0), look: P(-79.5 - 7 * k, F + 2.15, 15), fov: 40 }), [1, 2, 3, 4].map(c => nearRiders[c]).concat([]).slice(0, 4)),     // a slow dolly along the front rank: the riders whole, faces in                                                                                                       // "Qin's riders": the ranks, to the haze
  face: few((t, k) => { const h = headOf(caspian); return { pos: P(-87.8, F + 1.62, 11.5), look: h.clone().add(V(0, .02, 0)), fov: 21 - 2.5 * k }; }, [caspian]),                                // FACE S3: his face as he looks over the riders
};
const CLOSE = ['walk', 'meet', 'men', 'pats', 'face'];
const shots = SHOTS.map(shot => ({ ...shot, cam: (t, k) => {
  if (stage.camera.near !== .15) { stage.camera.near = .15; stage.camera.updateProjectionMatrix(); }
  const c = CAMS[shot.name](t, k); sets.fill.position.copy(c.pos).add(V(0, .12, 0)); sets.fill.intensity = shot.name === 'meet' || shot.name === 'pats' ? .9 : CLOSE.includes(shot.name) ? 2.2 : 0; return c; } }));

// ---- the light: cinematic-look's natural, a late afternoon sun low from the east
const rig = createLookRig(stage, { default: 'natural' });
const SUBJ = { wide: [], ranks: row0, walk: [magnus, caspian], meet: [magnus], men: [hugh, xavier, jorah], pats: [magnus, caspian], host: row0, face: [caspian] };
const litShots = rig.shots(shots.map(sh => ({ ...sh, look: { name: 'natural', time: 'day', sun: sets.SUN, subject: SUBJ[sh.name], sources: [], close: CLOSE.includes(sh.name), exposure: sh.name === 'meet' || sh.name === 'pats' ? .78 : .88 } })));

// ---- the captions (rule 16: the place on first sight; Magnus's when he is first seen close; top left, text with a shadow, the episode's style as clip07.js)
const CAPTIONS = [[E.CAP1, E.CAP1 + 2.8, 'Qin  \u00b7  636 BC', '秦国  \u00b7  公元前六三六年'], [E.CAP2, E.CAP2 + 2.8, 'Duke Magnus of Qin', '秦穆公']];
function overlay(ink, t) {
  const SER = px => `${px}px Georgia, "Times New Roman", serif`, CJK = px => `${px}px "Microsoft YaHei", "PingFang SC", sans-serif`;
  for (const [a, b, en, zh] of CAPTIONS) if (t > a && t < b) {
    const k = clamp(Math.min((t - a) / .4, (b - t) / .4)); ink.save(); ink.globalAlpha = k; ink.textAlign = 'left'; ink.fillStyle = '#fff0cc'; ink.shadowColor = 'rgba(0,0,0,.95)'; ink.shadowBlur = 14;
    ink.font = SER(26); ink.lineJoin = 'round'; ink.strokeStyle = 'rgba(24,8,0,.7)'; ink.lineWidth = 6; ink.strokeText(en, 56, 90); ink.fillText(en, 56, 90); ink.fillText(en, 56, 90); ink.font = CJK(24); ink.strokeText(zh, 56, 124); ink.fillText(zh, 56, 124); ink.fillText(zh, 56, 124); ink.restore();
  }
}

for (const f of tpl) f.visible = false;
compactCast(cast, { skipHidden: true });
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 416, ...MIX, ...opts });
await director.mount({ shots: litShots, light: () => sets.light(), directors, soundtrack, wavBase64, overlay, reset() {} });
Object.assign(window.pilot, { cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS, debug: { headOf, F, stage, sets, magnus, caspian, host, farMeshes, marks: { mHand }, CAMS } });
