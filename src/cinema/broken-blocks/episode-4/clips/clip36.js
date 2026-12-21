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
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import { texBox, blockMaterial, blockTex } from '../../../claudeStage.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { strip, KIT_PROPS } from './copperHall.js';
import { bannerGroup } from './redwater/props.js';
import { makeEarthWorld, makeLanterns, LANTERN_AT, duskLook, groundY, EM, EW, F } from './earthmound.js';
import { E, END, FPS, FRAMES, LINES, S, SHOTS } from './clip36/timeline.js';
import { MIX, makeSound } from './clip36/sound.js';
import { FLASH } from './clip36/flashFrames.js';
export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX };

// Clip 36 (V.2b, Earthmound's balcony at dusk, 632 BC: "Nineteen years in the dirt", the walk into the lantern light, the end cards), the speed process, 2026-12-20, the same scene as clip 35 (its marks, its dusk and lanterns).
// Hugh's smile cut-in (FACE S3d): `ep4-lesson2`; Caspian looks out over the darkening plains, the tilted close-up pushing in (CAM S14): `ep4-lesson3`, with flashes of Jorah handing over the bread (clip 9) under "who was truly loyal" and of the column
// marching back (clip 26) under "keeping your promises" (those clips' own frames, cut in as pictures: clip36/flashFrames.js, made by clip36/looks.ps1); his hand pats the block one last time (ARM G7's rest), he turns to his old friends and the three walk
// west into the lantern light (BODY S1, robes walked); Jin's banners stir; fade to black; the cards in episode 3's end-card style (cream, shadow, no box). Arms at rest unless the story names the move: the hand on the block.
const sets = await makeEarthWorld({ time: 'dusk' });
const { stage, scene } = sets;
const { PI } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = (x, h, z) => V(...EM(x, F + h, z));
const [OX, OZ] = EW(0, 0);
const gy = (x, z) => groundY(x - OX, z - OZ);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };
const EAST = -PI / 2;

// ================================================================== the cast
const mk = async (id, name) => strip(await K.makeFigure(id, { name }), KIT_PROPS);
const [caspian, hugh, george] = await Promise.all([['caspian', 'caspian'], ['hugh', 'hugh'], ['george', 'george']].map(([id, n]) => mk(id, n)));
for (const f of [caspian, hugh, george]) K.robeWalking(f);
const cast = [caspian, hugh, george];
let director = null;
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const story = { id: 'broken-blocks-4-clip36', subsEndAtCut: true, title: '破碎方块纪元', englishTitle: 'The Exiled Hegemon \u00b7 Earthmound', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: S.a1 + 2.0, duration: END, fps: FPS, lines: LINES, labels: [] };
director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });

// ================================================================== the lanterns (clip 35's, and four more along the way into the light), the banners, the dirt block (still on the rail)
const EXTRA = [[27.6, -12.0, 1, 0], [27.6, -4.8, 1, 0], [24.2, -12.0, 0, 0], [24.2, -4.8, 0, 0]];
const LANT = makeLanterns(scene, [...LANTERN_AT, ...EXTRA]);
const banners = [];
for (const [x, z, a, b] of [[27.4, -1.2, 0x9a2a22, 0xd8b040], [27.4, -15.6, 0x9a2a22, 0xd8b040], [24, 4, 0x9a2a22, 0xd8b040], [24, -26, 0x2a5a9a, 0xe0d8c0], [-7.5, 9.0, 0x9a2a22, 0xd8b040], [7.5, 9.0, 0x9a2a22, 0xd8b040]]) {
  const b2 = bannerGroup(a, b, 1); b2.userData.cloth = b2.children[3]; b2.position.set(...EM(x, groundY(x, z) + .8, z)); b2.rotation.y = .3 * Math.sin(x * 3.1 + z); scene.add(b2); banners.push(b2);
}
const BLOCK = .28, RAIL_TOP = 6.875;
const block = texBox(scene, [BLOCK, BLOCK, BLOCK], [0, -50, 0], blockMaterial(await blockTex('dirt.png'))); block.name = 'dirt block';
const BZ = -8.4, BLK = P(33.5, RAIL_TOP + BLOCK / 2 + .005, BZ);
block.position.copy(BLK); block.rotation.y = .3;
const MARK = { caspian: [32.78, BZ], george: [32.78, BZ + 1.85], hugh: [32.78, BZ - 1.9] };
const GO = { caspian: [24.9, 0], george: [25.4, .45], hugh: [24.4, .3] };           // where they walk to (x) and the delay in leaving the rail

const REST = A.addPose(A.POSES.restStand, { lean: .02, spine: .02, headPitch: .02 });
const upper = p => { const { footL, footR, hips, x, z, yaw, phase, stride, ...rest } = p; return rest; };
const live = (seed, base = REST, energy = .04, kinds = ['glance']) => { const i = A.idle(seed, { base, energy, kinds }); return t => upper(i(t)); };
const W = (x, z) => EW(x, z);
const wp = (t, x, z, o) => [t, ...W(x, z), ...(o ? [o] : [])];
const WALK = n => { const [mx, mz] = MARK[n], [gx, dl] = GO[n], f = { caspian, george, hugh }[n], t0 = E.LEAVE + dl, WEST = PI / 2;
  return route([wp(-1, mx, mz, { yaw: EAST }), wp(t0, mx, mz, { yaw: EAST }), wp(t0 + .9, mx - 1.0, mz, { yaw: WEST }), wp(S.ban + 1.4, gx, mz, { yaw: WEST }), wp(END + 30, gx, mz, { yaw: WEST })], { leg: f, accel: .35, turnTime: .5 }); };
const WALKS = { caspian: WALK('caspian'), george: WALK('george'), hugh: WALK('hugh') };
const idle = { caspian: live(729, REST, .03), george: live(730, A.addPose(REST, { lean: .03, spine: .03 }), .03), hugh: live(731, REST, .03) };

// ================================================================== Caspian's right hand: on the block, the pat (up and down on it once), on it again, then away as he turns
const pC = G.perform(caspian);
const ff = s => Math.round(s * FPS);
const RESTH = BLK.clone().add(V(0, .165, 0)), UPH = BLK.clone().add(V(0, .27, 0)), DOWNH = BLK.clone().add(V(0, .15, 0));
const PALM = { palm: 'down' };
pC.add(0, { R: [{ f: 0, world: RESTH, hand: PALM }, { f: ff(E.PAT - .35), world: RESTH, hand: PALM }, { f: ff(E.PAT), world: UPH, hand: PALM, ease: 'inout' }, { f: ff(E.PAT + .3), world: DOWNH, hand: PALM, ease: 'land' }, { f: ff(E.PAT + .75), world: RESTH, hand: PALM, ease: 'soft' },
  { f: ff(E.LEAVE - .15), world: RESTH, hand: PALM }, { f: ff(E.LEAVE + .45), rest: true, ease: 'inout' }, { f: 2400, rest: true }], marks: { end: 2400 }, frames: 2400 });

function poseFig(f, n, t) {
  const w = WALKS[n](t), y = gy(w.x, w.z), ww = { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0, y };
  const base = n === 'caspian' ? pC.pose(t, ww, { ...idle[n](t), y }) : { ...idle[n](t), y };
  act(f, ww, t, base); f.updateMatrixWorld(true);
}
function sceneAt(t) {
  poseFig(george, 'george', t); poseFig(hugh, 'hugh', t); poseFig(caspian, 'caspian', t);
  banners.forEach((b, i) => { const c2 = b.userData.cloth; if (c2) c2.rotation.y = .16 * Math.sin(t * 1.3 + i) + .07 * Math.sin(t * 2.9 + i * 2); });
  LANT.list.forEach((L, i) => { const k = .92 + .05 * Math.sin(t * 7.3 + i * 2.1) + .03 * Math.sin(t * 13.1 + i); if (L.userData.light) L.userData.light.intensity = 3.2 * k; L.userData.glow.material.opacity = .75 * k; });
  for (const f of cast) f.updateMatrixWorld(true);
  applyFaces(t);
}

// ------------------------------------------------------------------ the faces (Caspian's quiet lines take the inner brow ends up: browTilt < 0, the warmth of FACIAL_ACTING)
const QUIET = { lidU: .06, lidL: .1, browY: .32, browTilt: -10, smile: .08, mouthW: 1.05, headPitch: .02 };
const WARM = { lidU: .06, lidL: .12, browY: .34, browTilt: -11, smile: .3, mouthW: 1.2, headPitch: .02 };
const SOFT = { lidU: .04, lidL: .1, browY: .14, smile: .4, mouthW: 1.25, headPitch: .02 };                                 // Hugh: smiling softly
const FOND = { lidU: .04, lidL: .12, browY: .12, smile: .3, smirk: .2, mouthW: 1.2, headPitch: .02 };                      // George
const faceActors = { caspian, hugh, george };
const PLAINS = () => P(70, 7.5, BZ), BLOCKP = () => BLK.clone(), HG = () => headOf(george), HC = () => headOf(caspian), HH = () => headOf(hugh), HALL = () => P(14, 7.6, -8.4);
const BEATS = [
  ['caspian', 0, QUIET, .7, PLAINS], ['caspian', S.hu + 1.2, QUIET, .8, HH], ['caspian', S.a1, QUIET, .9, PLAINS], ['caspian', S.a5 + 2.4, WARM, 1, PLAINS], ['caspian', S.hand, WARM, .8, BLOCKP], ['caspian', E.LEAVE - .3, FOND, .8, HG], ['caspian', S.walk + 1.5, FOND, .6, HALL],
  ['hugh', 0, SOFT, .8, HC], ['hugh', S.a1, SOFT, .6, HC], ['hugh', S.walk, SOFT, .6, HALL],
  ['george', 0, FOND, .7, HC], ['george', S.a3, FOND, .6, HC], ['george', S.walk, FOND, .6, HALL],
].map(([who, t, emotion, amount, look]) => ({ who, t, emotion, amount, ...(look ? { look } : {}) }));
const face = faceScript({ cast: faceActors, duration: END, cuts: SHOTS.slice(1).map(s => s.at), opening: { caspian: QUIET, hugh: SOFT, george: FOND }, beats: BEATS,
  lines: [{ ...LINES[0], emotion: SOFT, amount: 1, after: SOFT, look: HC }, { ...LINES[1], emotion: QUIET, amount: .9, after: WARM, look: PLAINS }] });
const FACE_NAMES = Object.keys(faceActors);
function applyFaces(t) {
  for (const n of FACE_NAMES) faceActors[n].updateMatrixWorld(true);
  face.apply(t, FACE_NAMES, { headShare: .22 });
  for (const n of FACE_NAMES) K.holdHead(faceActors[n].head);
  face.apply(t, FACE_NAMES, { headShare: .22, eyesOnly: true });
}
const directors = { em: t => sceneAt(t) };
sceneAt(0);

// ================================================================== the lenses: one table (pos, look, fov, rate, tilt degrees, list, opts), the key from the lens side
const fixed = (pos, look, fov, rate = .004, from = 0, tilt = 0) => { const b = pushIn(() => ({ pos, look: typeof look === 'function' ? look() : look, fov }), { from, rate }); return tilt ? (t, k) => ({ ...b(t, k), roll: tilt * PI / 180 }) : b; };
const few = (cam, list, o = { behind: 6 }) => (t, k) => Camera.fewSharp(cam(t, k), list.map(f => (typeof f === 'function' ? f() : headOf(f))), o);
const blockPt = () => block.getWorldPosition(V(0, 0, 0));
const HANDP = () => gripOf(caspian);
const gripOf = f => f.handR.localToWorld(V(0, -.12, .06));
const HEADC = () => headOf(caspian).add(V(0, .06, 0));    // FACE S4's close: the whole head and the crown, room above, the lens in front at three-quarters (the look follows the head)
const DEF = {   // name: [pos, look, fov, rate, tilt, list, opts]
  hu: [P(36.8, 7.85, -12.9), P(32.7, 7.6, -10.75), 20, .003, 0, [hugh], { behind: 8, share: .3, soft: .4 }],
  a1: [P(36.2, 7.8, -5.6), P(32.7, 7.6, -8.4), 34, .012, 4, [caspian], { behind: 8, share: .3, soft: .4 }],
  a2: [P(36.6, 7.8, -11.3), P(32.7, 7.55, -8.4), 31, .004, 0, [caspian], { behind: 8, share: .3, soft: .4 }],
  a3: [P(41.0, 7.3, -8.3), P(32.9, 7.7, -8.4), 28, .003, 0, [caspian, george, hugh], { behind: 12, share: .4, soft: .5 }],
  a4: [P(36.5, 7.8, -6.7), HEADC, 21, .003, -2, [caspian], { behind: 8, share: .3, soft: .4 }],
  a5: [P(36.3, 7.75, -7.4), HEADC, 21, .003, 2, [caspian], { behind: 8, share: .3, soft: .4 }],
  hand: [P(37.2, 7.6, -9.6), P(33.2, 7.55, -8.4), 22, .003, 0, [blockPt, HANDP], { behind: 5, share: .3, soft: .3 }],
  walk: [P(30.5, 8.7, -19.0), P(28.6, 7.5, -8.4), 34, .002, 0, [caspian, george, hugh], { behind: 14, share: .4, soft: .5 }],
  ban: [P(38.5, 9.0, -1.4), P(27.2, 8.6, -6.5), 34, .003, 0, [caspian, george, hugh], { behind: 16, share: .4, soft: .5 }],
};
const SAME = { fl1: 'a2', fl2: 'a4', fade: 'ban', c1: 'ban', c2: 'ban', c3: 'ban', c4: 'ban' };
const CAMS = {}, SUN_OF = {}, FILL = { hu: 2.0, a1: 2.0, a2: 2.0, a3: 1.6, a4: 2.0, a5: 2.0, hand: 1.6, walk: 1.2, ban: 1.0 };
for (const n of Object.keys(DEF)) { const [pos, look, fov, rate, tilt, list, o] = DEF[n]; CAMS[n] = few(fixed(pos, look, fov, rate, S[n], tilt), list, o);
  const d = pos.clone().sub(typeof look === 'function' ? look() : look).setY(0).normalize(), a = .3, c = Math.cos(a), s = Math.sin(a); SUN_OF[n] = [d.x * c - d.z * s, .2, d.x * s + d.z * c]; }
for (const [a, b] of Object.entries(SAME)) { CAMS[a] = CAMS[b]; SUN_OF[a] = SUN_OF[b]; FILL[a] = FILL[b]; }
const shots = SHOTS.map(shot => ({ ...shot, cam: (t, k) => {
  if (stage.camera.near !== .15) { stage.camera.near = .15; stage.camera.updateProjectionMatrix(); }
  const c = CAMS[shot.name](t, k); sets.fill.position.copy(c.pos).add(V(0, .12, 0)); sets.fill.intensity = FILL[shot.name] ?? 0; return c; } }));
const rig = createLookRig(stage, { default: 'natural' });
const SUBJ = { hu: [hugh], a1: [caspian], a2: [caspian], a3: [caspian, george, hugh], a4: [caspian], a5: [caspian], hand: [caspian], walk: [caspian, george, hugh], ban: [caspian, george, hugh] };
const CLOSE = ['hu', 'a1', 'a2', 'a4', 'a5', 'hand'];
const litShots = rig.shots(shots.map(sh => { const n = SAME[sh.name] ?? sh.name; return { ...sh, look: duskLook(SUN_OF[sh.name], { subject: SUBJ[n], sources: LANT.sources.slice(0, 4), close: CLOSE.includes(n), exposure: 1.06 }) }; }));

// ------------------------------------------------------------------ the flashes (CAM S12: the other clips' own frames) and the cards (episode 3's end-card style: cream, a shadow, no box, over black)
const loadImgs = async list => Promise.all(list.map(async src => { const im = new Image(); im.src = src; await im.decode(); return im; }));
const FL = { fl1: await loadImgs(FLASH.f1), fl2: await loadImgs(FLASH.f2) };
const SER = (px, it = false) => `${it ? 'italic ' : ''}${px}px Georgia, "Times New Roman", serif`, CJK = px => `${px}px "Microsoft YaHei", "PingFang SC", sans-serif`;
const CARDS = {
  c1: [[SER(44, true), '632 BC \u00b7 Earthmound', 330], [CJK(34), '公元前六三二年 · 践土', 390]],
  c2: [[SER(38, true), 'Real strength is forged in hardship, proven by a kept promise,', 300], [SER(38, true), 'and kept by never forgetting where you came from.', 350], [CJK(32), '真正的强大，在苦难中锻造，靠守信立身，以不忘本而长久。', 420]],
  c3: [[SER(54), 'END OF EPISODE 4', 340], [CJK(30), '第四集 完', 396]],
  c4: [[SER(42, true), 'Next time: Episode 5 \u00b7 The Western Wolf', 330], [CJK(34), '下集预告：第五集 · 西方之狼', 392]],
};
const LEN = Object.fromEntries(SHOTS.map((s, i) => [s.name, (SHOTS[i + 1]?.at ?? END) - s.at]));
function overlay(ink, t, shot) {
  const n = shot?.name;
  const imgs = FL[n];
  if (imgs?.length) { const i = Math.min(imgs.length - 1, Math.max(0, Math.floor((t - S[n]) * FPS + 1e-6))); ink.save(); ink.drawImage(imgs[i], 0, 0, 1280, 720); ink.restore(); return; }
  if (n === 'fade') { ink.fillStyle = `rgba(0,0,0,${clamp((t - S.fade) / (S.c1 - S.fade))})`; ink.fillRect(0, 0, 1280, 720); return; }
  const card = CARDS[n]; if (!card) return;
  ink.fillStyle = '#000'; ink.fillRect(0, 0, 1280, 720);
  const k = clamp(Math.min((t - S[n]) / .5, (S[n] + LEN[n] - t) / .45)); if (k <= 0) return;
  ink.save(); ink.globalAlpha = k; ink.textAlign = 'center'; ink.textBaseline = 'alphabetic'; ink.fillStyle = '#f3e7c8'; ink.shadowColor = 'rgba(0,0,0,.6)'; ink.shadowBlur = 6;
  for (const [font, text, y] of card) { ink.font = font; ink.fillText(text, 640, y); }
  ink.restore();
}

compactCast(cast, { skipHidden: true });
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 436, ...MIX, ...opts });
await director.mount({ shots: litShots, light: (site, t) => sets.light(site), directors, soundtrack, wavBase64, overlay, reset() {} });
Object.assign(window.pilot, { cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS, debug: { face, applyFaces, headOf, F, stage, cast, caspian, hugh, george, block, BLK, LANT, CAMS, WALKS, pC, gripOf } });
