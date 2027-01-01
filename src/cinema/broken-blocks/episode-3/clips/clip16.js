import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { createBake } from '../../../cineBake.js';
import { createLookRig } from '../../../cineLook.js';
import { faceScript } from '../../../cineFaceAct.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import { framedShot, pushIn, shotKind, frameFor } from '../../../cineShots.js';
import { camAxes, impactCam } from '../../../cineCamera.js';
import * as CS from '../../../cineCrowdShots.js';
import { groundY as testGround } from '../../../skillTests/allianceRushPlan.js';
import * as K from './common.js';
import { keepFaceSteps } from './faceSteps.js';
import { mixClip } from './sound.js';
import { createAllyWorld } from './reedBattle/allyWorld.js';
import { makeField, LIGHT_DAWN } from './reedBattle/field.js';
import { dressHaldor, dressBors } from './reedBattle/kit.js';
import { REED_HAZE } from './reedBattle/haze.js';
import { emptyHands } from './yanBattle/kit.js';
import { makeVariant as MKV } from './variants.js';
import * as SW from '../../../cineSwordFight.js';
import { createMinecraftSword } from '../../../minecraftWeapons.js';
import * as IF from '../../../ironFigure.js';
import { CUT, E, END, FPS, FRAMES, LINES, S } from './clip16/timeline.js';
import { MIX, makeSound } from './clip16/sound.js';
export { END, E, FPS, FRAMES, LINES, S, MIX };
export const SHOTS = CUT;

// Clip 16 (III.3 The Rush, part 2: the meeting; the full order, 2026-12-19): the alliance-rush test's Act II end, III and IV on the Reedford field (reedBattle/allyWorld.js: its `cavalry`, `aerial`, `meet`,
// `clashB`, `apart`, `bind`, `duck`, `cut`, `slow`, `tossed`, `tossedDown`, `breath`, each its own lens, figures and crowd), and between them the clip's own two shots of Vira's order (the story's III.3 line):
// she stands behind Chu's front with her two shamans, the staff planted in her left hand, and raises her right fist on "Sound the drums"; Chu's drums double on the cut (DRUMMING section 8: the order is a shot of
// the one who gives it, the doubled beat starts on the cut). Every shot is marked in clip16/ANNOTATED_STORY.md.
const F = await makeField();
const { stage, scene, mg, stage2, OX, OZ, LIFT } = F;
const { PI, sin, cos, min, max, hypot, sqrt } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z), OFF = V(OX, LIFT, OZ);
const clamp = (x, a = 0, b = 1) => min(b, max(a, x)), ease = k => { k = clamp(k); return k * k * (3 - 2 * k); }, sm = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); }, lerp = (a, b, k) => a + (b - a) * k;
const place = on => { if (on) mg.position.copy(OFF); else mg.position.set(0, 0, 0); mg.updateMatrixWorld(true); };
const toW = p => p.clone().add(OFF);
const camW = c => { const o = { ...c, pos: toW(c.pos), look: toW(c.look) }; if (c.lens?.focus?.isVector3) o.lens = { ...c.lens, focus: toW(c.lens.focus) }; return o; };
const D2R = PI / 180, cam = (pos, look, fov = 40, roll = 0) => ({ pos: V(...pos), look: V(...look), fov, roll: roll * D2R });
const headOf = (f, up = .32) => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, up, 0)); };
const few = (c, figs, behind = 8, soft = .9) => CS.fewSharp(c, figs.filter(f => f && f.visible !== false).map(f => headOf(f)), { behind, soft, share: .18, min: .22 });

// ================================================================== the test's world, on the field
const story = { id: 'broken-blocks-3-clip16', subsEndAtCut: true, title: '破碎方块纪元', englishTitle: 'The First Hegemon · The Meeting', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: S.viraA + 1.5, duration: END, fps: FPS, lines: LINES, labels: [] };
let D = null, NOW = 0;
const was = stage.groundAt; stage.groundAt = x => testGround(x); place(false);
// Tusker takes PG1's place in the test's Act IV pair 'one' (the story's: he leaps onto a Chu board and his axe splits it): a figure of his own, the game's golden axe in the hand the cast page gives him (his RIGHT:
// brokenCastSheetGemini4 `armR`), named PG1 and marked raiderHand 'R' so that swordFightMoves.createMoves solves the leap, the skid, the overhead and the roar for his size and his hand (clip 21 builds him the same way)
async function tuskerRight() { const f = await K.makeFigure('tusker', { name: 'PG1' }); for (const k of ['weapon', 'axe', 'tip', 'sword', 'shield', 'bow']) { const p = f.props?.[k]; if (p) { p.removeFromParent(); f.props[k] = null; } }
  f.props.weapon = await createMinecraftSword(f.handR, 'golden_axe', { length: 1.1, depth: .09, hand: 'R', metalness: .26, roughness: .62 }); const tip = new T.Object3D(); tip.position.y = 1.1; f.props.weapon.add(tip); f.props.tip = tip;
  IF.wristFists?.(f); f.userData.hand = 'R'; f.userData.raiderHand = 'R'; f.userData.carryArms = false; f.userData.kitName = 'tusker'; return f; }
const dress = async env => { await dressHaldor(env); await dressBors(env); env.P.PG1 = await tuskerRight(); };
// (E, 2026-12-22, the lead: Vira stood close behind the fighting with an emptied strip in front of her) her guard: three men of Chu, their boards up, between her and the fight, on her left hand's side of the lens
const GUARDS = await Promise.all([4, 5, 6].map((k, i) => MKV('chuSwordsman', k, 'guard' + i)));
const W = await createAllyWorld({ stage: stage2, group: mg, root: scene, only: [...new Set(CUT.map(s => s.tid).filter(Boolean))], dress, quiet: true,
  makeDirector: async cast => { D = await createDirector({ story, stage, cast: [...cast, ...GUARDS], audioDir: K.AUDIO_DIR }); return D; } });
stage.groundAt = was; place(true);
for (const a of [...W.cast, ...W.beasts, W.dragon]) if (!/^pair /.test(a.parent?.name ?? '')) mg.add(a);
for (const f of GUARDS) { mg.add(f); f.visible = false; }   // (the two of a duel are children of their pair's group, whose own frame their poses are solved in)
const { P, GY } = W, WIT = P.WITCH, SH1 = P.SH1, SH2 = P.SH2, CMD = W.W.CMD, TUSK = P.TUSK, PG1 = P.PG1;   // (PG1 is Tusker, from the dress hook; TUSK is the test's rider on his hoglin, who is in no shot of this clip)
for (const c of CUT) c.s0 = W.S0[c.tid] + c.off;                         // the battle second of each shot's first frame
const act = (f, w, t, q = {}) => D.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const upper = p => { const { footL, footR, hips, x, z, yaw, phase, stride: _s, ...rest } = p; return rest; };
const sOf = (sh, t) => sh.s0 + (t - sh.at) * sh.rate;
const shot = id => CUT.find(c => c.id === id);
const mixKey = (a, b, k) => Array.isArray(a) ? a.map((x, i) => lerp(x, b[i] ?? x, k)) : lerp(a ?? 0, b ?? 0, k);

// ================================================================== Vira, her two shamans and the order: where the test leaves them (the end of the centre block's run), the staff planted, the fist up
const VIRA_SHOTS = ['viraA', 'viraA2', 'viraB'], isVira = id => VIRA_SHOTS.includes(id);
const STAND = []; let READY = false;
const STAFFP = {}, STAFFK = {}, PERF = {};
const idle = [A.idle(31, { base: A.POSES.restStand, energy: .03, kinds: ['adjust', 'glance'] }), A.idle(32, { base: A.POSES.restStand, energy: .03, kinds: ['adjust', 'glance'] }), A.idle(33, { base: A.POSES.restStand, energy: .03, kinds: ['adjust', 'glance'] })];
function measure() {                                                       // once, under place(false)
  if (READY) return; READY = true;
  for (const c of CMD) { const r = c.run.route(10); STAND.push({ c, x: r.x, z: r.z }); }
  Object.assign(STAFFP, A.reach(WIT, {}, { side: 'L', toward: [-.5, -.8, .36], extend: W.W.staffPlant?.extend ?? .8, blade: [0, 1, 0] }));
  // her staff, not a fist (the hat makes her head a block taller and a fist beside it ended at the brim): the alliance-rush test's own staff poses (allianceRushActsA.js: plant, dip, up, level) on "Sound the drums-" up (the dip, then up in 3 frames, held), and on "push through" driven level toward Chu's push
  // (her left hand all the way: her right hangs, her face is clear of the staff). Her two captains cheer with a fist in turn after her (BODY_ACTING S3: no two together): .18 s and .36 s after the staff goes up.
  const reachL = (toward, extend, blade) => A.reach(WIT, {}, { side: 'L', toward, extend, blade });
  STAFFK.dip = reachL([-.5, -.5, .1], .7, [-.1, .95, -.3]); STAFFK.up = reachL([-.2, 1, .1], 1, 'arm'); STAFFK.level = reachL([-.1, .02, 1], 1, 'arm');
  const cheer = (fig, side, at) => G.cheer(fig, { side, pumps: 0, hold: 12, tempo: 1.15 });   // (pumps 0: the pump's low point was the fist at the hat's brim; the fist stays above it, in the hold G.cheer's own `live` keeps)
  PERF[0] = G.perform(WIT); PERF[1] = G.perform(SH1); PERF[2] = G.perform(SH2);
  const AT2 = S.viraB + .12;
  PERF[1].add(E.FIST + .18, cheer(SH1, 'R')); PERF[1].add(AT2 + .18, cheer(SH1, 'R'));
  PERF[2].add(E.FIST + .36, cheer(SH2, 'L')); PERF[2].add(AT2 + .36, cheer(SH2, 'L'));
}
const YAW = PI / 2;                                                        // they face west, at the fight (yaw 0 faces -z; forward is (-sin yaw, -cos yaw))
const mixW = (a, b, k) => A.blendPose(a, b, clamp(k), WIT, true);
function staffArm(t) { const F8 = 8 / FPS, F3 = 3 / FPS, AT2 = S.viraB + .12;
  if (t < E.FIST - F8) return STAFFP; if (t < E.FIST) return mixW(STAFFP, STAFFK.dip, ease((t - E.FIST + F8) / F8)); if (t < E.FIST + F3) return mixW(STAFFK.dip, STAFFK.up, ((t - E.FIST) / F3) ** 1.3);
  if (t < AT2) return A.addPose(STAFFK.up, { armL: [.03 * sin((t - E.FIST) * 9), .03 * cos((t - E.FIST) * 9)] });
  if (t < AT2 + 13 / FPS) return mixW(STAFFK.up, STAFFK.level, ease((t - AT2) / (13 / FPS))); return A.addPose(STAFFK.level, { armL: [.012 * sin(t * 5), 0] }); }
function viraBody(t) {
  STAND.forEach(({ c, x, z }, k) => { const fig = c.fig, q = { ...upper(idle[k](t)) }, base = c.Pp.heroStand, w = { x, z, yaw: YAW + (k === 0 ? 0 : (k === 1 ? .12 : -.12)), y: GY };
    const pose = { ...base, ...q, lean: .04, y: GY };
    if (k === 0) { const sa = staffArm(t); for (const n of ['armL', 'elbowL', 'wristL']) if (sa[n] !== undefined) pose[n] = sa[n]; }   // the staff: planted, lifted, driven level (her left hand all through)
    const r = A.resolve(fig, w, pose), kq = PERF[k].pose(t, r, r.q);                                               // the captains' fists are G.cheer's; Vira has none (her staff is in `staffArm`)
    act(fig, r, t, kq); });
}

// her guard (E, 2026-12-22): [m west of her, m south of her, the way he looks off west]: clear of her staff's reach (levelled west in `viraB`) and of her captain; each braced behind his board, alive, never two alike
const GUARD_AT = [[1.4, 1.65, .10], [.2, 2.95, -.06], [-1.0, 3.5, .16]];      // (a rank from before her round her left side: in the lens at the right, one behind the other, each face and board seen)
const GBRACE = { ...A.POSES.shieldBrace, twist: -.3, headYaw: .2, lean: .12, headRoll: 0 };
const GB = GUARDS.map((f, i) => SW.grip(f, A.addPose(GBRACE, { lean: [0, .05, -.03][i], headPitch: [0, .04, -.02][i] }), { side: 'R', blade: [0, 1, -.06], flat: [1, 0, 0] })), GI = GB.map((base, i) => A.idle(61 + 9 * i, { base, energy: .12, kinds: ['glance'], carry: { L: 'board' } }));
const guardAt = i => { const v = STAND[0], [w, z, y] = GUARD_AT[i]; return { x: v.x - w, z: v.z + z, yaw: YAW + y, y: GY }; };
function guardPose(t) { GUARDS.forEach((f, i) => { const w = guardAt(i), r = A.resolve(f, w, { ...GB[i], ...upper(GI[i](t)), y: GY }); act(f, r, t, r.q); }); }
// Qi's horse riding round Chu's south (the test's flank ride) came out of the levee behind her, as if Qi were at her back: not drawn in her three shots (they are in the cuts before and after)
const QI_HORSE = new Set(W.B.men.filter(m => m.unit === 'qiCav').map(m => m.id));

// ================================================================== the directors: the test's piece at its battle second; Vira and her two over it in the two shots of the order
// in her two shots the strip between the lens and her is cleared of the test's copies and named men (a fallen man's sword lay in the lens's foreground); the cut before and the cut after show them
const clearZone = (x, z) => x > 2.5 && x < 10.8 && Math.abs(z) < 5;
function world(sh, s, t) { const pid = sh.tid, run = W.TT[pid] + max(0, s - W.S0[pid]), vz = isVira(sh.id);
  W.drawAt(pid, s, run, vz ? { drop: e => clearZone(e.x, e.z), hide: new Set([...(W.HIDE[pid] ?? []), ...QI_HORSE]) } : undefined);
  for (const f of GUARDS) f.visible = vz;
  if (vz) for (const n of ['HALDOR', 'QC1', 'QC2', 'QC3']) { if (W.H[n]) W.H[n].visible = false; if (P[n]) P[n].visible = false; }
  TUSK.visible = false;
  if (vz) for (const a of [...W.cast, ...W.beasts]) if (![WIT, SH1, SH2].includes(a) && a.visible && clearZone(a.position.x, a.position.z)) a.visible = false;
  if (!isVira(sh.id) && s >= 9.5) for (const f of [WIT, SH1, SH2]) f.visible = false; }       // (the test draws the three only to 9.5 s: past it they are in no shot but Vira's)
const actors = { vira: WIT, sh1: SH1, sh2: SH2, tusk: PG1, guard0: GUARDS[0], guard1: GUARDS[1], guard2: GUARDS[2] };
const face = faceScript({ cast: actors, duration: END, cuts: CUT.slice(1).map(s => s.at), opening: { vira: 'smile', sh1: 'fury', sh2: 'fury', tusk: 'fury', guard0: 'resolve', guard1: 'fury', guard2: 'alarm' },
  beats: [{ who: 'tusk', t: S.leap, emotion: 'fury', amount: 1, blink: false }, { who: 'tusk', t: S.leap + .33, emotion: 'shout', amount: 1, blink: false }, { who: 'tusk', t: S.leap + 1.75, emotion: 'fury', amount: 1, blink: false }, { who: 'tusk', t: S.leap + 2.2, emotion: 'shout', amount: 1, blink: false },
    { who: 'vira', t: S.viraA, emotion: 'smile', amount: .9, look: null }, { who: 'vira', t: E.FIST + .15, emotion: 'shout', amount: .9, blink: false }, { who: 'vira', t: E.DOUBLE + .2, emotion: 'smile', amount: 1 },
    { who: 'vira', t: S.viraB, emotion: 'fury', amount: .8, blink: false }, { who: 'sh1', t: E.FIST + .33, emotion: 'shout', amount: .8 }, { who: 'sh2', t: E.FIST + .51, emotion: 'shout', amount: .8 },
    { who: 'sh1', t: S.viraB + .3, emotion: 'shout', amount: .9 }, { who: 'sh2', t: S.viraB + .5, emotion: 'fury', amount: .9 }],
  lines: [{ ...LINES[0], emotion: 'shout', amount: .85, after: 'fury', look: () => V(-30, GY + 1.8, 0) }] });
const POSED = { t: -1 };
const FACED = [...W.cast, ...GUARDS];
const directors = { battle: t => { NOW = t; const sh = CUT.findLast(c => t >= c.at - 1e-6) ?? CUT[0], s = sOf(sh, t);
  place(false);
  try {
    measure();
    world(sh, s, t);
    if (sh.id === 'leap' || sh.id === 'onBack') face.apply(t, ['tusk'], { headShare: .4 });
    if (isVira(sh.id)) { for (const f of [WIT, SH1, SH2]) f.visible = true; viraBody(t); guardPose(t); const NM = ['vira', 'sh1', 'sh2', 'guard0', 'guard1', 'guard2']; for (const n of NM) actors[n].updateMatrixWorld(true); face.apply(t, NM, { headShare: .4 }); }
  } finally { place(true); }
  keepFaceSteps(FACED);   // (2026-12-24: last, after the layers' watch and the faces: a face's pieces before its skin, the hair before the head: faceSteps.js)
  POSED.t = t;
} };
const poseAt = t => { if (POSED.t !== t) directors.battle(t); mg.updateMatrixWorld(true); };
const reset = t => { NOW = t; place(false); try { W.reset(); } finally { place(true); } };
const light = () => F.light(LIGHT_DAWN);

// ================================================================== the lenses (the test's frame; each through the group's offset)
const OWN = {};
const standOf = k => { const q = STAND[k]; return V(q.x, GY, q.z); };
// Vira's lenses by the camera skill: viraA/viraA2 one continuous two-shot of the three, CAMERA_SHOTS S1's kind with the push of DRUMMING S6 (pushIn); viraB a low hero (S4, shotKind('lowHero'), the staff in)
const lensOf = {};
const viraPose = tt => { for (const f of [WIT, SH1, SH2]) f.visible = true; viraBody(tt); for (const f of [WIT, SH1, SH2]) f.updateMatrixWorld(true); };
const overHat = () => { viraPose(E.FIST + .4); WIT.props.staff.updateWorldMatrix(true, false); return WIT.props.staff.localToWorld(V(0, 1.8, 0)); };       // the staff's tip when it is up: inside the frame
const viraLens = id => { if (lensOf[id]) return lensOf[id];
  const top = overHat();
  if (id === 'viraB') lensOf[id] = framedShot({ pose: viraPose, subject: WIT, ease: false, keys: [{ t: S.viraB, ...shotKind('lowHero'), side: 'frontRight', x: .1, weapon: 1, size: .95, also: [top] }, { t: S.viraB + 2.7, ...shotKind('lowHero'), side: 'frontRight', x: .1, weapon: 1, size: 1.05, also: [top] }] });
  else lensOf[id] = pushIn(framedShot({ pose: viraPose, subject: [WIT, SH1, SH2], ease: false, keys: [{ t: S.viraA, ...shotKind('twoShot'), side: 'frontRight', size: .6, height: 'chest', fov: 38, also: [top] }, { t: E.FIST + .4, ...shotKind('twoShot'), side: 'frontRight', size: .6, height: 'chest', fov: 38, also: [top] }] }), { from: S.viraA, rate: .015 });
  viraPose(NOW);                                                           // (the keys posed the three at their own seconds: back to this frame's)
  return lensOf[id]; };
OWN.viraA = OWN.viraA2 = t => few(viraLens('viraA')(t), [WIT, SH1, SH2], 6);
OWN.viraB = t => few(viraLens('viraB')(t), [WIT], 5);
const SUN = { dir: LIGHT_DAWN.sun, color: '#ffdcb4', intensity: 2.5 }, HAZE = { start: 22, reach: 190 };
const LENS = {}, LOOK = {}, pcOf = id => W.pieces[id], subjectOf = id => ({ viraA: [WIT, SH1, SH2], viraA2: [WIT, SH1, SH2], viraB: [WIT], leap: [P.C3, PG1], onBack: [P.C3, PG1] }[id] ?? []);
for (const sh of CUT) {
  if (OWN[sh.id]) LENS[sh.id] = t => { poseAt(t); let c; place(false); try { c = OWN[sh.id](t); if (![c.pos.x, c.pos.y, c.pos.z, c.look.x, c.look.y, c.look.z, c.fov].every(Number.isFinite)) c = cam([6, GY + 1.2, 3], [12, GY + 1.8, 0], 42); } finally { place(true); } return camW(c); };
  else { const pc = pcOf(sh.tid); LENS[sh.id] = t => { poseAt(t); place(false); let c; try { c = pc.cam(W.TT[sh.tid] + (sOf(sh, t) - W.S0[sh.tid])); } finally { place(true); } return camW(c); }; }
  const subj = OWN[sh.id] || subjectOf(sh.id).length ? subjectOf(sh.id) : pcOf(sh.tid)?.subject, big = ['aerial', 'breath'].includes(sh.id) && !OWN[sh.id];
  LOOK[sh.id] = { name: 'natural', time: 'day', sun: { ...SUN, intensity: 2.2 }, subject: subj?.length ? subj : (t => LENS[sh.id](t).look), ...(big ? {} : { side: 'face' }), haze: REED_HAZE, air: { strength: .08 } };
}
// the blow on the board: the kit's lens with CAMERA_SHOTS S13's impactCam on the frame the axe meets it (the board goes to planks on the next two: T_BLOW = T_BREAK - 2 frames, T_BREAK between 12.467 and 12.5 on this clip's clock);
// onBack: the kit's lens (the test's `over4`) put again by frameFor so that Tusker's head, his raised axe and the man on his back are all inside
const T_BLOW = 12.42;
let LEAPSHAKE = null, ONBACK = null;
const baseOf = id => { const sh = shot(id), pc = pcOf(sh.tid); return t => pc.cam(W.TT[sh.tid] + (sOf(sh, t) - W.S0[sh.tid])); };
function buildLeap() { directors.battle(T_BLOW); place(false); let at;
  try { P.C3.props.shield.updateWorldMatrix(true, false); at = P.C3.props.shield.getWorldPosition(V(0, 0, 0)); } finally { place(true); }
  LEAPSHAKE = impactCam(baseOf('leap'), [{ t: T_BLOW, weight: 3, at: [at.x, at.y, at.z], dir: [1, .15, 0] }]); }
function buildOnBack() { const sh = shot('onBack'), pose = tt => { directors.battle(tt); place(false); mg.updateMatrixWorld(true); };
  try { pose(S.onBack + .3); const c0 = baseOf('onBack')(S.onBack + .3); PG1.updateMatrixWorld(true);
    const pp = PG1.getWorldPosition(V(0, 0, 0)), f = PG1.getWorldDirection(V(0, 0, 0)).multiplyScalar(-1); f.y = 0; f.normalize(); const r = V().crossVectors(f, V(0, 1, 0)), d = V(c0.pos.x - pp.x, 0, c0.pos.z - pp.z).normalize();
    const side = Math.atan2(d.dot(r), d.dot(f)) / D2R, facing = Math.atan2(-f.x, -f.z), key = (t, size) => ({ t, size, side, height: 'chest', fov: c0.fov, facing, weapon: 1, x: 0, margin: .07, also: [headOf(PG1, .5).add(V(0, .9, 0))] });
    ONBACK = pushIn(framedShot({ pose, subject: [PG1, P.C3], ease: false, keys: [key(S.onBack, .62), key(S.onBack + 1.0, .66)] }), { from: S.onBack, rate: .03 }); }
  finally { place(true); } }
const rig = createLookRig(stage, { default: 'natural' });
LENS.leap = t => { if (!LEAPSHAKE) buildLeap(); poseAt(t); let c; place(false); try { c = LEAPSHAKE(t); } finally { place(true); } return camW(c); };
LENS.onBack = t => { if (!ONBACK) { buildOnBack(); POSED.t = -1; } poseAt(t); let c; place(false); try { c = few(ONBACK(t), [PG1, P.C3], 6); } finally { place(true); } return camW(c); };
const shots = rig.shots(CUT.map(sh => ({ at: sh.at, scene: 'battle', name: sh.id, cam: LENS[sh.id], look: LOOK[sh.id] })));
compactCast([...W.cast, ...W.beasts, ...GUARDS], { rig, skipHidden: true });
// sparks where steel meets steel or a board, the wood of the board that breaks: the test's own (W.ctx.sparks, on its film clock), moved to this clip's seconds by the shot each falls in, baked from the meeting on (as allianceRushFilm.js does)
const sparks = [];
for (const e of W.ctx.sparks) for (const [i, sh] of CUT.entries()) { if (!sh.tid || sh.id === 'bend') continue; const f0 = W.TT[sh.tid] + sh.off, len = ((CUT[i + 1]?.at ?? END) - sh.at) * sh.rate;
  if (e.t >= f0 && e.t < f0 + len) { sparks.push({ ...e, t: sh.at + (e.t - f0) / sh.rate, at: [e.at[0] + OX, e.at[1] + LIFT, e.at[2] + OZ] }); break; } }
directors.battle = W.steady(directors.battle, CUT, END);      // (nobody of the crowds comes or goes inside a shot: reedBattle/allyWorld.js)
const physics = createBake({ duration: END, from: S.meet - .1 });
if (sparks.length) physics.debris({ ground: () => GY + LIFT, events: sparks });

// ================================================================== the sound
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: makeSound(), seed: 316, ...MIX, ...opts });
await D.mount({ shots, directors, reset, light, physics, soundtrack, wavBase64, watch: [] });
Object.assign(window.pilot, { cast: [...W.cast, ...GUARDS], fps: FPS, sound: makeSound(), solidsAllow: [], compact: compactPilot(), times: { ...S, ...E }, shotsList: CUT, debug: { W, D, mg, stage, F, camW },
  probe: () => { measure(); const board = []; for (let k = 0; k <= 30; k++) { const t = 12.3 + k / 30; poseAt(t); board.push([+t.toFixed(3), P.C3.props.shield.visible]); } return { board, S0: W.S0, STAND: STAND.map(q => [q.x, q.z]), STAFFP: Object.keys(STAFFP), sparks: sparks.length, plant: W.W.staffPlant ?? null }; } });
