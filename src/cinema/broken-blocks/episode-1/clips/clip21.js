import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import * as Camera from '../../../cineCrowdShots.js';
import { frameFor, pushIn, shotKind } from '../../../cineShots.js';
import { faceScript } from '../../../cineFaceAct.js';
import { createModelArmy } from '../../../cineArmy.js';
import { createSurfacedArmy } from '../../../cineFigureSurface.js';
import { makeUnit } from '../../../cineArmyBattle.js';
import { EXPRESSIONS } from '../../../claudeFace.js';
import { createRideBeast, ridePath } from '../../../cineRide.js';
import { poseFigure } from '../../../ironFigure.js';
import { createMinecraftSword } from '../../../minecraftWeapons.js';
import { FROG_TONGUE } from '../../../../frogBehavior.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { makeSets } from './clip21/sets.js';
import { makeDrills } from './clip21/drills.js';
import { CARDS, E, END, FPS, FRAMES, LINES, S, SHOTS } from './clip21/timeline.js';
import { MIX, makeSound } from './clip21/sound.js';
export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX };

// Clip 21 (VIII.8-VIII.10, "The summons, and the end"), the speed process, 2026-12-09; VIII.9 re-planned by B-61 (no invented map). Every moment is its skill's: the face facial-acting's (contempt into ambition, a
// closeUp by frameFor with a push-in), the body body-acting's (a read, a scoff, a living idle, the realms' people walking and gesturing as clip 20 has them), the hand arm-gestures' (the carried scroll, the hand opened:
// toRest; a thing tossed), the flare magic-vfx's (cineMagicFx's fire colours and blast light by frame, smoke), the Legion army-rush-battle's ranks given an order, the frog's tongue the game's FROG_MODEL part,
// the lenses camera-shots' (a move on every hold: the crane over the ruins, a low lens on the lava, his look east over Qin's land), the cards the story's own words in English over Chinese.
const sets = await makeSets();
const { stage, scene, FO, fx, ruinsAt, at, groundOf } = sets;
const { PI } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = (a, b, t) => T.MathUtils.smoothstep(t, a, b), lerp = (a, b, k) => a + (b - a) * k;
const F3 = (x, y, z) => V(FO.x + x, FO.y + y, FO.z + z);
const EAST = -PI / 2, NORTH = 0, SOUTH = PI;
const yawTo = (from, to) => Math.atan2(-(to[0] - from[0]), -(to[1] - from[1]));
const AT = { chu: at('chu'), qi: at('qi'), yan: at('yan'), jin: at('jin'), qin: at('qin') };
const G_ = { chu: groundOf('chu'), qi: groundOf('qi'), yan: groundOf('yan'), jin: groundOf('jin'), qin: groundOf('qin') };
const P = (place, x, y, z) => V(...AT[place](x, y, z));
const W2 = (place, x, z) => { const [wx, , wz] = AT[place](x, 0, z); return [wx, wz]; };
const M = (place, x, z, yaw, y = null) => ({ ...(([wx, wz]) => ({ x: wx, z: wz }))(W2(place, x, z)), yaw, y: y ?? G_[place](x, z) });

// ================================================================== the cast: Ignis (the crossbow he carries is put aside: his hands have the summons), and the realms' own people (clip 20's figures, B-61)
const fig = (id, name, k = null, o = {}) => K.makeFigure(id, k, { name, ...o });
const ignis = await K.makeFigure('ignis', null, { name: 'ignis' });
for (const o of Object.values(ignis.props)) if (o) o.visible = false;
const captain = await fig('qinCrossbow', 'captain');
for (const o of Object.values(captain.props)) if (o?.parent === captain.handR || o?.parent === captain.handL) o.visible = false; // (the captain's crossbow put down; his arm is the order)
const scouts = await Promise.all([0, 1, 2].map(i => fig('yanScout', 'yanScout' + i, i))); // (Yan's riders of the wedge: clip 2's scouts)
const qiHeroes = await Promise.all([0, 1, 2].map(i => fig('qiMariner', 'qiHero' + i, i))), chuArchers = await Promise.all([0, 1, 2, 3, 4, 5].map(i => fig('bogArcher', 'chuArcher' + i, i % 3))); // (B-66: the Qi captain and his two, and the rank of Chu)
const cast = [ignis, captain, ...scouts, ...qiHeroes, ...chuArchers];
const story = { id: 'broken-blocks-1-clip21', title: '秦', englishTitle: 'The summons, and the end', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: S.face + 1.4, duration: END, fps: FPS, lines: LINES, labels: [] };
const director = await createDirector({ story, stage, cast, audioDir: 'cinema-broken-g4' });
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q); // (the director reads a body's height from its pose keys)
const upper = p => { const { footL, footR, hips, x, z, yaw, phase, stride, ...rest } = p; return rest; };
const REST = A.addPose(A.POSES.restStand, { lean: .04, spine: .04, headPitch: .06 });
const idle = (() => { const i = A.idle(77, { base: REST, energy: .025, kinds: ['adjust', 'glance'] }); return t => upper(i(t)); })();
const live = (seed, base = REST, energy = .05) => { const i = A.idle(seed, { base, energy, kinds: ['adjust', 'glance'] }); return t => upper(i(t)); };
const idleX = Object.fromEntries(cast.slice(1).map((f, i) => [f.name, live(50 + i, REST, f === captain ? .02 : .05)]));
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };
const handOf = (f, side = 'R') => { f.updateMatrixWorld(true); return f['hand' + side].localToWorld(V(0, -.12, .05)); };
const CARRY = { arm: [.02, -.5, .5] };

// ================================================================== VIII.8: he reads, scoffs, opens his hand: the summons falls into the lava channel and burns
const IG = { x: FO.x - .05, z: FO.z + .3, yaw: EAST, y: FO.y };
const pI = G.perform(ignis); G.hold(pI, .05, 'R', CARRY);
const mD = pI.add(E.DROP, G.toRest(ignis, { side: 'R' }));
const bump = (t, a, b) => Math.exp(-(((t - (a + b) / 2) / ((b - a) / 2)) ** 2) * 2);
const LAVA_AT = F3(.85, -.15, .4), HAND0 = F3(.38, FO.y * 0 + 1.0, .55);
const fallT = Math.sqrt(2 * (HAND0.y - LAVA_AT.y) / 9.8);
// the flare, the flames and the smoke are magic-vfx's own (cineMagicFx fire: its colours and blast light by frame, its smoke), a small one where the scroll meets the game's lava (B-63: no hand-made bloom)
fx.fire({ id: 'summons', t: E.FLARE, at: [LAVA_AT.x, LAVA_AT.y, LAVA_AT.z], size: .3, show: .8, cast: .25, scar: false, debris: false }); // (nothing is struck: no scar, no clods)
const BASE = [0xe9d9ad, 0xb82424, 0xe8c040];
function ignisAct(t) {
  const q = pI.pose(t, IG, { ...idle(t), y: IG.y }), sc = bump(t, E.SCOFF - .05, E.SCOFF + .6);
  act(ignis, IG, t, { ...q, headPitch: (q.headPitch ?? 0) - .16 * sc, lean: (q.lean ?? 0) - .05 * sc, spine: (q.spine ?? 0) - .03 * sc });
  const s = sets.scroll; s.visible = true; s.scale.set(1, 1, 1); s.userData.mats.forEach((m, i) => m.color.set(BASE[i]));
  if (t < E.DROP) { s.position.copy(handOf(ignis, 'R')); s.rotation.set(0, IG.yaw, 1.2); }
  else { const u = t - E.DROP, k = clamp(u / fallT);
    if (u < fallT) { s.position.set(lerp(HAND0.x, LAVA_AT.x, k), HAND0.y - 4.9 * u * u, lerp(HAND0.z, LAVA_AT.z, k)); s.rotation.set(0, IG.yaw, 1.2 + u * 5); }
    else { // on the lava: it curls, blackens, sinks and is gone
      const w = u - fallT, burnK = clamp((t - E.FLARE) / 1.3); s.position.set(LAVA_AT.x, LAVA_AT.y + .02 - .06 * burnK, LAVA_AT.z); s.rotation.set(burnK * 1.4, IG.yaw + burnK * .6, 1.2 + .5 * Math.sin(w * 9) * (1 - burnK));
      s.scale.set(1 - .55 * burnK, 1 - .5 * burnK, 1 - .5 * burnK); s.visible = burnK < .98; s.userData.mats.forEach((m, i) => m.color.set(BASE[i]).lerp(new T.Color(0x120a06), burnK * .9)); } }
}

// ================================================================== VIII.9 the five realms train their armies (B-65): clip21/drills.js (each realm's own soldiers, one drill a shot)
const drills = await makeDrills({ scene, stage, AT, G_, fig, act, S, people: { captain, scouts, qiHeroes, chuArchers } });

// ================================================================== faces (facial-acting): contempt, then something much bigger; and the realms' people
const EASTPT = () => F3(40, 1.0, 0);
const actors = Object.fromEntries(cast.map(f => [f.name, f]));
const face = faceScript({ cast: actors, duration: END, cuts: SHOTS.slice(1).map(s => s.at), opening: { ignis: 'contempt', captain: 'resolve', yanScout0: 'resolve', yanScout1: 'resolve', yanScout2: 'resolve', qiHero0: 'resolve', qiHero1: 'smile', qiHero2: 'resolve', ...Object.fromEntries([0, 1, 2, 3, 4, 5].map(i => ['chuArcher' + i, 'resolve'])) },
  beats: [
    { who: 'ignis', t: .1, emotion: 'contempt', amount: .45, look: () => handOf(ignis, 'R') },
    { who: 'ignis', t: E.SCOFF, emotion: 'contempt', amount: 1, look: () => handOf(ignis, 'R') },
    { who: 'ignis', t: E.DROP + .2, emotion: 'contempt', amount: .9, look: () => LAVA_AT },
    { who: 'ignis', t: S.face + .1, emotion: 'contempt', amount: .8, look: () => LAVA_AT.clone().add(V(0, 1.1, 0)) },
    { who: 'ignis', t: E.EAST - .25, emotion: 'resolve', amount: .55, look: () => F3(4, 1.4, 0) },
    { who: 'ignis', t: E.EAST + .55, emotion: 'resolve', amount: 1, look: EASTPT },
  ],
  lines: [{ ...LINES[0], emotion: 'contempt', amount: .75, after: 'resolve' }] });
const FACES = { read: ['ignis'], drop: ['ignis'], lava: ['ignis'], face: ['ignis'], road: ['ignis'], qin: ['captain'], chu: [0, 1, 2, 3, 4, 5].map(i => 'chuArcher' + i), qi: ['qiHero0', 'qiHero1', 'qiHero2'], yan: ['yanScout0', 'yanScout1', 'yanScout2'] };
function applyFaces(t, names) { const on = names.filter(n => actors[n].visible); for (const n of on) actors[n].updateMatrixWorld(true); face.apply(t, on, { headShare: .25 }); }

// ================================================================== the scene, shot by shot
const shotAt = t => SHOTS.findLast(s => t >= s.at - 1e-6) ?? SHOTS[0];
const FORTSHOTS = new Set(['read', 'drop', 'lava', 'face', 'road']);
function pose(name, t) {
  sets.update(t);
  for (const f of cast) f.visible = false;
  sets.scroll.visible = false; if (sets.barrel) sets.barrel.visible = false; if (sets.lectern) sets.lectern.visible = false;
  ruinsAt.show(name === 'ruins' || name === 'chord' || name.startsWith('card'), t);
  switch (name) {
    case 'qin': case 'chu': case 'qi': case 'yan': case 'jin': drills.show(name, t); break;
    default: if (FORTSHOTS.has(name)) ignisAct(t);
  }
}
const scene_ = () => t => { const n = shotAt(t).name; pose(n, t); applyFaces(t, FACES[n] ?? []); };
const directors = { fort: scene_(), ruins: scene_(), qin: scene_(), chu: scene_(), qi: scene_(), yan: scene_(), jin: scene_() };

// ================================================================== the lenses (camera-shots: a move on every hold; the lens by frameFor on the face)
const deep = c => Camera.deepLens(c, c.pos.distanceTo(c.look), 8);
const fixed = (g, pos, look, fov, rate = .05, from = 0) => pushIn(() => ({ pos: g(...pos), look: g(...look), fov }), { from, rate });
const fixedP = (place, pos, look, fov, rate = .05, from = 0) => pushIn(() => ({ pos: P(place, ...pos), look: P(place, ...look), fov }), { from, rate });
const sharpOn = (cam, f, fstop = 3.2) => (t, k) => { const c = cam(t, k); return { ...c, lens: { fstop, focus: c.pos.distanceTo(headOf(f)) } }; };
const few = (cam, list) => (t, k) => Camera.fewSharp(cam(t), list().map(p => (p.isVector3 ? p : headOf(p))), { behind: 8 });
const faceCam = (fig, name, t0, o, from, fstop, rate = .05) => { let c = null; return (t, k) => { if (!c) { pose(name, t0); const f = frameFor(fig, { ...shotKind('closeUp'), ...o }); c = sharpOn(pushIn(() => ({ pos: f.pos.clone(), look: f.look.clone(), fov: f.fov }), { from, rate }), fig, fstop); pose(name, t); } return c(t, k); }; };
const CIT = (x, y, z) => V(...ruinsAt.at(x, y, z)), CIT_G = (x, z) => ruinsAt.ground(x, z);
const CAMS = {
  // VIII.8 (his face by the lava's light from across the channel; the drop from the side; the low lens on the lava; the close-up that pushes in; the window and his road)
  read: sharpOn(fixed(F3, [3.4, 1.5, 1.3], [-.05, 1.35, .3], 44, .04, S.read), ignis, 3.0),
  drop: fixed(F3, [1.8, 1.6, 4.3], [.25, 1.2, .35], 48, .03, S.drop),
  lava: fixed(F3, [1.95, .75, 1.45], [.85, -.05, .35], 40, .05, S.lava),
  face: faceCam(ignis, 'face', S.face + .8, { size: 1.25, side: 'front', height: 'chest' }, S.face, 3.0, .06),
  road: fixed(F3, [3.9, 1.7, 0], [40, 1.05, 0], 42, .35, S.road),
  // VIII.9 "And so began the Age of Broken Blocks": the Hallowed Citadel's ruins and their smoke, from outside the broken gate, one slow crane up and in over the avenue
  ruins: t => { const u = ease(0, 1, clamp((t - S.ruins) / (S.qin - S.ruins))); return { pos: CIT(29.5, lerp(12, 24, u), lerp(106, 92, u)), look: CIT(29.5, lerp(8, 10, u), 40), fov: 46 }; },
  // "when every realm fought to become the First Hegemon": each realm in its own place, its own people (clip 20's lenses, quicker)
  qin: few(drills.cams.qin, drills.focus.qin), chu: few(drills.cams.chu, drills.focus.chu), qi: few(drills.cams.qi, drills.focus.qi), yan: few(drills.cams.yan, drills.focus.yan), jin: few(drills.cams.jin, drills.focus.jin),
  // the last full chord: the ruins again, from high, the crane going on out; the cards over the black the picture goes to
  chord: t => { const u = clamp((t - S.chord) / 2.4); return { pos: CIT(29.5, lerp(30, 40, u), lerp(100, 108, u)), look: CIT(29.5, 6, 40), fov: 48 }; },
  card1: t => ({ pos: CIT(29.5, 40, 108), look: CIT(29.5, 6, 40), fov: 48 }),
  card2: t => ({ pos: CIT(29.5, 40, 108), look: CIT(29.5, 6, 40), fov: 48 }),
};
const shots = SHOTS.map(shot => ({ ...shot, cam: (t, k) => { const o = CAMS[shot.name](t, k); return o.lens ? o : deep(o); } }));

// ================================================================== the cards (VIII.10): each follows its own text, English over Chinese, over the black the picture has gone to
function endCard(ink, t, { at, len, en, zh, italic }, last = false) {
  if (t < at || t > at + len + .02) return;
  const a = clamp(Math.min((t - at) / .5, last ? 1 : (at + len - t) / .4)), W = 1280, H = 720, maxW = 1000;
  ink.save(); ink.globalAlpha = a; ink.textAlign = 'center'; ink.textBaseline = 'alphabetic'; ink.fillStyle = '#f3e7c8'; ink.shadowColor = 'rgba(0,0,0,.6)'; ink.shadowBlur = 6;
  const SERIF = '40px Georgia, "Times New Roman", serif', ITAL = 'italic 40px Georgia, "Times New Roman", serif', CJK = '30px "Microsoft YaHei", "PingFang SC", sans-serif';
  const wrap = (text, font) => { ink.font = font; const words = text.split(' '), lines = []; let cur = ''; for (const w of words) { const tryIt = cur ? cur + ' ' + w : w; if (ink.measureText(tryIt).width > maxW && cur) { lines.push(cur); cur = w; } else cur = tryIt; } if (cur) lines.push(cur); return lines; };
  let y = H * .44;
  if (italic && en.includes(italic)) { const pre = en.slice(0, en.indexOf(italic)); ink.font = SERIF; const w0 = ink.measureText(pre).width; ink.font = ITAL; const w1 = ink.measureText(italic).width, x0 = W / 2 - (w0 + w1) / 2;
    ink.textAlign = 'left'; ink.font = SERIF; ink.fillText(pre, x0, y); ink.font = ITAL; ink.fillText(italic, x0 + w0, y); ink.textAlign = 'center'; y += 54; }
  else for (const line of wrap(en, SERIF)) { ink.font = SERIF; ink.fillText(line, W / 2, y); y += 52; }
  y += 14; ink.font = CJK; for (const line of wrap(zh.replace(/([，。])/g, '$1 '), CJK)) { ink.fillText(line.trim(), W / 2, y); y += 42; }
  ink.restore();
}
function overlay(ink, t) {
  const a = clamp((t - S.card1) / 1.1); if (a > 0) { ink.save(); ink.globalAlpha = a; ink.fillStyle = '#000'; ink.fillRect(0, 0, 1280, 720); ink.restore(); }
  CARDS.forEach((c, i) => endCard(ink, t, c, i === CARDS.length - 1));
}

compactCast(cast, { skipHidden: true });
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 121, ...MIX, ...opts });
await director.mount({ shots, light: (site, t) => sets.light(site, t), directors, soundtrack, wavBase64, overlay, reset() {} });
Object.assign(window.pilot, { cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS, debug: { stage, sets, ignis, pI, ruinsAt, drills } });
