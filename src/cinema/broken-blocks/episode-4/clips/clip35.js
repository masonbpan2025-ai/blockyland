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
import { makeEarthWorld, makeLanterns, duskLook, groundY, EM, EW, F } from './earthmound.js';
import { E, END, FPS, FRAMES, LINES, S, SHOTS } from './clip35/timeline.js';
import { MIX, makeSound } from './clip35/sound.js';
import { FLASH } from './clip35/flashFrames.js';
export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX };

// Clip 35 (V.2a, Earthmound's balcony at dusk, 632 BC: the dirt block set on the rail, "the two who went before"), the speed process, 2026-12-20, on `earthmound.js` (dusk state and lanterns added: the lanterns along the terrace are declared lights).
// Caspian, Uncle Hugh and George walk to the stone rail and stand looking east over the plains; Caspian reaches into his cloak and sets a weathered block of dirt (the game's, hand size) on the rail (ARM G7); George eyes it (FACE S9):
// `ep4-end-ge`; under "Westmarch mud" a 9-frame flash of clip 1's drop (CAM S12); `ep4-lesson`, his hand on the block, with a flash of Haldor among the red cushions (episode 3's clip 30) under "Duke Haldor" and of Sorin with his book
// (clip 3) under "Duke Sorin". The flashes are those clips' own bundles' frames, cut in as pictures (clip35/flashFrames.js, made by clip35/looks.ps1). Arms at rest unless the story names the move: the reach, the set-down, the hand on the block.
const sets = await makeEarthWorld({ time: 'dusk' });
const { stage, scene } = sets;
const { PI } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = (x, h, z) => V(...EM(x, F + h, z));
const [OX, OZ] = EW(0, 0);
const gy = (x, z) => groundY(x - OX, z - OZ);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => T.MathUtils.smoothstep(x, a, b);
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };
const NORTH = 0, EAST = -PI / 2;

// ================================================================== the cast
const mk = async (id, name) => strip(await K.makeFigure(id, { name }), KIT_PROPS);
const [caspian, hugh, george] = await Promise.all([['caspian', 'caspian'], ['hugh', 'hugh'], ['george', 'george']].map(([id, n]) => mk(id, n)));
for (const f of [caspian, hugh, george]) K.robeWalking(f);
const cast = [caspian, hugh, george];
let director = null;
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const story = { id: 'broken-blocks-4-clip35', subsEndAtCut: true, title: '破碎方块纪元', englishTitle: 'The Exiled Hegemon \u00b7 Earthmound', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: S.set + 3.0, duration: END, fps: FPS, lines: LINES, labels: [] };
director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });

// ================================================================== the lanterns (declared lights), the banners, the dirt block
const LANT = makeLanterns(scene);
const banners = [];
for (const [x, z, a, b] of [[24, 4, 0x9a2a22, 0xd8b040], [24, -26, 0x2a5a9a, 0xe0d8c0], [27, -17, 0x2a7a4a, 0xe0d8c0], [27, -1, 0x9a2a22, 0xd8b040], [-7.5, 9.0, 0x9a2a22, 0xd8b040], [7.5, 9.0, 0x9a2a22, 0xd8b040]]) {
  const b2 = bannerGroup(a, b, 1); b2.userData.cloth = b2.children[3]; b2.position.set(...EM(x, groundY(x, z) + .8, z)); b2.rotation.y = .3 * Math.sin(x * 3.1 + z); scene.add(b2); banners.push(b2);
}
const BLOCK = .28, RAIL_TOP = 6.875;                                                  // the block is the game's dirt, hand size; the wall's top is 14/16 over the balcony's floor
const block = texBox(scene, [BLOCK, BLOCK, BLOCK], [0, -50, 0], blockMaterial(await blockTex('dirt.png'))); block.name = 'dirt block';
const BZ = -8.4, BLK = P(33.5, RAIL_TOP + BLOCK / 2 + .005, BZ);                          // where the block stands on the rail (Earthmound's own coordinates, rail on x 33.5, the balcony's middle)
const MARK = { caspian: [32.78, BZ], george: [32.78, BZ + 1.85], hugh: [32.78, BZ - 1.9] };
const START = { caspian: [28.1, -.8, 3.9], george: [27.2, -.8, 4.4], hugh: [27.7, -.8, 4.1] };

const REST = A.addPose(A.POSES.restStand, { lean: .02, spine: .02, headPitch: .02 });
const upper = p => { const { footL, footR, hips, x, z, yaw, phase, stride, ...rest } = p; return rest; };
const live = (seed, base = REST, energy = .04, kinds = ['glance']) => { const i = A.idle(seed, { base, energy, kinds }); return t => upper(i(t)); };
const W = (x, z) => EW(x, z);
const wp = (t, x, z, o) => [t, ...W(x, z), ...(o ? [o] : [])];
const WALK = n => { const [sx, t0, t1] = START[n], [mx, mz] = MARK[n], f = { caspian, george, hugh }[n];
  return route([wp(t0, sx, mz, { yaw: EAST }), wp(t1, mx, mz, { yaw: EAST }), wp(END + 30, mx, mz, { yaw: EAST })], { leg: f, accel: .3, turnTime: .4 }); };
const WALKS = { caspian: WALK('caspian'), george: WALK('george'), hugh: WALK('hugh') };
const idle = { caspian: live(719, REST, .03), george: live(720, A.addPose(REST, { lean: .03, spine: .03 }), .03), hugh: live(721, REST, .03) };

// ================================================================== Caspian's right hand: into the cloak, out with the block, set down on the rail (G7), then rests on it (the story: "resting his hand on the dirt block")
const pC = G.perform(caspian);
const cloak = { spot: 'sternum', side: 'R', off: [-.04, .0, .1], gap: 0 };
const HOVER = BLK.clone().add(V(-.05, .17, 0)), RESTH = BLK.clone().add(V(0, .165, 0)), LIFT = BLK.clone().add(V(0, .24, 0));
pC.add(E.REACH, { R: [{ f: 0, rest: true }, { f: 12, ...cloak, ease: 'inout' }, { f: 22, ...cloak }, { f: 40, world: HOVER, ease: 'inout', bow: .1 }, { f: 46, world: BLK, ease: 'land' }, { f: 52, world: BLK }, { f: 60, world: LIFT, ease: 'soft' },
  { f: 76, world: RESTH, hand: { palm: 'down' }, ease: 'inout' }, { f: 2400, world: RESTH, hand: { palm: 'down' } }], marks: { end: 2400 }, frames: 2400 });
const gripOf = f => f.handR.localToWorld(V(0, -.12, .06));

function poseFig(f, n, t, extra = {}) {
  const w = WALKS[n](t), y = gy(w.x, w.z), ww = { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0, y };
  const base = n === 'caspian' ? pC.pose(t, ww, { ...idle[n](t), y }) : { ...idle[n](t), y };
  act(f, ww, t, base); f.updateMatrixWorld(true);
}
function props(t) {
  const hold = t >= E.REACH + 28 / FPS && t < E.REACH + 50 / FPS;
  block.visible = t >= E.REACH + 28 / FPS;
  if (hold) block.position.copy(gripOf(caspian).add(V(0, -.02, 0))); else block.position.copy(BLK);
  block.rotation.y = .3; block.updateMatrixWorld(true);
}
function sceneAt(t) {
  poseFig(george, 'george', t); poseFig(hugh, 'hugh', t); poseFig(caspian, 'caspian', t); props(t);
  banners.forEach((b, i) => { const c2 = b.userData.cloth; if (c2) c2.rotation.y = .12 * Math.sin(t * 1.3 + i) + .05 * Math.sin(t * 2.9 + i * 2); });
  LANT.list.forEach((L, i) => { const k = .92 + .05 * Math.sin(t * 7.3 + i * 2.1) + .03 * Math.sin(t * 13.1 + i); if (L.userData.light) L.userData.light.intensity = 3.2 * k; L.userData.glow.material.opacity = .75 * k; });
  for (const f of cast) f.updateMatrixWorld(true);
  applyFaces(t);
}

// ------------------------------------------------------------------ the faces
const SMIRK = { lidU: .08, lidL: .2, browY: .22, smirk: .5, smile: .3, mouthW: 1.3, headPitch: .03, headRoll: .05 };         // George: half-smiling, teasing and fond
const FOND = { lidU: .05, lidL: .12, browY: .3, browTilt: -9, smile: .3, mouthW: 1.2, headPitch: .02 };                                    // Caspian: a quiet smile at the old man's tease
const QUIET = { lidU: .04, lidL: .1, browY: .3, browTilt: -10, smile: .06, mouthW: 1.0, headPitch: .02 };                                  // Caspian: quiet, wise
const SOFT = { lidU: .04, lidL: .1, browY: .12, smile: .35, mouthW: 1.2, headPitch: .02 };                                   // Hugh: smiling softly
const faceActors = { caspian, hugh, george };
const PLAINS = () => P(70, 7.5, BZ), BLOCKP = () => BLK.clone(), HG = () => headOf(george), HC = () => headOf(caspian);
const BEATS = [
  ['caspian', 0, 'calm', .6, PLAINS], ['caspian', S.set, 'calm', .6, BLOCKP], ['caspian', S.ge1, FOND, .7, BLOCKP], ['caspian', S.blk + 1.0, FOND, .9, HG], ['caspian', S.cas, FOND, 1, BLOCKP], ['caspian', E.LESSON - .1, QUIET, .8, HG],
  ['caspian', E.LESSON + 3.2, QUIET, .8, PLAINS], ['caspian', S.l3, QUIET, .8, HG], ['caspian', S.l4, QUIET, .8, PLAINS], ['caspian', S.l5, QUIET, .9, HG], ['caspian', S.l6, QUIET, .9, PLAINS], ['caspian', S.end, FOND, .8, BLOCKP],
  ['george', 0, 'calm', .5, PLAINS], ['george', S.set + 1.6, 'notice', .5, BLOCKP], ['george', S.ge1 - .2, SMIRK, .8, BLOCKP], ['george', S.l1, 'listening', .6, HC], ['george', S.l3 - .5, SMIRK, .4, HC],
  ['hugh', 0, 'calm', .5, PLAINS], ['hugh', S.set + 1.6, 'notice', .5, BLOCKP], ['hugh', S.ge1, SOFT, .6, HC], ['hugh', S.l1, SOFT, .7, HC],
].map(([who, t, emotion, amount, look]) => ({ who, t, emotion, amount, ...(look ? { look } : {}) }));
const face = faceScript({ cast: faceActors, duration: END, cuts: SHOTS.slice(1).map(s => s.at), opening: { caspian: 'calm', hugh: 'calm', george: 'calm' }, beats: BEATS,
  lines: [{ ...LINES[0], emotion: SMIRK, amount: 1, after: SMIRK, look: BLOCKP }, { ...LINES[1], emotion: QUIET, amount: .9, after: QUIET, look: HG }] });
const FACE_NAMES = Object.keys(faceActors);
function applyFaces(t) {
  for (const n of FACE_NAMES) faceActors[n].updateMatrixWorld(true);
  face.apply(t, FACE_NAMES, { headShare: .22 });
  for (const n of FACE_NAMES) K.holdHead(faceActors[n].head);
  face.apply(t, FACE_NAMES, { headShare: .22, eyesOnly: true });
}
const directors = { em: t => sceneAt(t) };
sceneAt(0);

// ================================================================== the lenses: one table (pos, look, fov), the key sun from the lens side
const fixed = (pos, look, fov, rate = .004, from = 0) => pushIn(() => ({ pos, look, fov }), { from, rate });
const few = (cam, list, o = { behind: 6 }) => (t, k) => Camera.fewSharp(cam(t, k), list.map(f => (typeof f === 'function' ? f() : headOf(f))), o);
const blockPt = () => block.getWorldPosition(V(0, 0, 0));
const HANDP = () => gripOf(caspian);
const DEF = {   // name: [pos, look, fov, rate, list, opts]
  dusk: [P(40.5, 8.9, -2.2), P(30.8, 7.35, -8.2), 34, .003, [caspian, george, hugh], { behind: 14, share: .4, soft: .5 }],
  set: [P(37.4, 8.05, -12.0), P(33.0, 7.15, -8.3), 30, .003, [blockPt, caspian], { behind: 8, share: .35, soft: .4 }],
  ge1: [P(37.2, 7.85, -9.5), P(32.5, 7.6, -6.3), 19, .003, [george], { behind: 8, share: .3, soft: .4 }],
  blk: [P(36.6, 7.95, -10.8), P(33.2, 7.35, -7.6), 26, .003, [blockPt, george], { behind: 6, share: .35, soft: .35 }],
  cas: [P(36.0, 7.8, -5.6), P(32.7, 7.6, -8.4), 22, .003, [caspian], { behind: 8, share: .3, soft: .4 }],
  l1: [P(36.6, 7.8, -11.3), P(32.7, 7.55, -8.4), 31, .003, [caspian], { behind: 8, share: .3, soft: .4 }],
  l2: [P(39.0, 7.9, -17.8), P(33.0, 7.5, -8.3), 26, .003, [hugh, caspian, george], { behind: 12, share: .4, soft: .5 }],
  l3: [P(36.8, 7.75, -9.7), P(32.6, 7.55, -6.35), 18, .003, [george], { behind: 8, share: .3, soft: .4 }],
  l4: [P(35.4, 7.85, -5.4), P(32.7, 7.6, -8.3), 20, .003, [caspian], { behind: 8, share: .3, soft: .4 }],
  l5: [P(41.0, 7.3, -8.3), P(32.9, 7.7, -8.4), 28, .003, [blockPt, caspian, george, hugh], { behind: 12, share: .4, soft: .5 }],
  l6: [P(36.4, 7.9, -12.2), P(32.8, 7.55, -8.5), 31, .003, [caspian], { behind: 8, share: .3, soft: .4 }],
  end: [P(37.2, 7.5, -9.6), P(33.2, 7.45, -8.4), 21, .003, [blockPt, HANDP], { behind: 5, share: .3, soft: .3 }],
};
const SAME = { fl1: 'blk', fl2: 'l1', fl3: 'l4' };                                   // under a flash the lens is the shot's before (the picture is the other clip's)
const CAMS = {}, SUN_OF = {}, FILL = { dusk: 1.2, set: 1.8, ge1: 2.0, blk: 1.8, cas: 2.0, l1: 2.0, l2: 1.6, l3: 2.0, l4: 2.0, l5: 1.6, l6: 2.0, end: 1.6 };
for (const n of Object.keys(DEF)) { const [pos, look, fov, rate, list, o] = DEF[n]; CAMS[n] = few(fixed(pos, look, fov, rate, S[n]), list, o);
  const d = pos.clone().sub(look).setY(0).normalize(), a = n === 'dusk' ? .4 : .3, c = Math.cos(a), s = Math.sin(a); SUN_OF[n] = [d.x * c - d.z * s, .2, d.x * s + d.z * c]; }
for (const [a, b] of Object.entries(SAME)) { CAMS[a] = CAMS[b]; SUN_OF[a] = SUN_OF[b]; FILL[a] = FILL[b]; }
const shots = SHOTS.map(shot => ({ ...shot, cam: (t, k) => {
  if (stage.camera.near !== .15) { stage.camera.near = .15; stage.camera.updateProjectionMatrix(); }
  const c = CAMS[shot.name](t, k); sets.fill.position.copy(c.pos).add(V(0, .12, 0)); sets.fill.intensity = FILL[shot.name] ?? 0; return c; } }));
const rig = createLookRig(stage, { default: 'natural' });
const SUBJ = { dusk: [caspian, george, hugh], set: [caspian], ge1: [george], blk: [george], cas: [caspian], l1: [caspian], l2: [caspian, george, hugh], l3: [george], l4: [caspian], l5: [caspian, george, hugh], l6: [caspian], end: [caspian] };
const CLOSE = ['set', 'ge1', 'blk', 'cas', 'l1', 'l3', 'l4', 'l6', 'end'];
const litShots = rig.shots(shots.map(sh => { const n = SAME[sh.name] ?? sh.name; return { ...sh, look: duskLook(SUN_OF[sh.name], { subject: SUBJ[n], sources: LANT.sources.slice(0, 4), close: CLOSE.includes(n), exposure: 1.06 }) }; }));

// ------------------------------------------------------------------ the flashes (CAM S12): the other clips' own frames cut in as pictures, 9 frames each, over the picture (the letterbox is drawn on top)
const loadImgs = async list => Promise.all(list.map(async src => { const im = new Image(); im.src = src; await im.decode(); return im; }));
const FL = { fl1: await loadImgs(FLASH.f1), fl2: await loadImgs(FLASH.f2), fl3: await loadImgs(FLASH.f3) };
function overlay(ink, t, shot) {
  const imgs = FL[shot?.name]; if (!imgs?.length) return;
  const i = Math.min(imgs.length - 1, Math.max(0, Math.floor((t - S[shot.name]) * FPS + 1e-6)));
  ink.save(); ink.drawImage(imgs[i], 0, 0, 1280, 720); ink.restore();
}

compactCast(cast, { skipHidden: true });
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 435, ...MIX, ...opts });
await director.mount({ shots: litShots, light: (site, t) => sets.light(site), directors, soundtrack, wavBase64, overlay, reset() {} });
Object.assign(window.pilot, { cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS, debug: { face, applyFaces, headOf, F, stage, cast, caspian, hugh, george, block, BLK, LANT, CAMS, WALKS, pC, gripOf } });
