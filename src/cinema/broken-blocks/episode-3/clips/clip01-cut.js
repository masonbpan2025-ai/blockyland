import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { route, timed } from '../../../cineGait.js';
import * as Camera from '../../../cineCrowdShots.js';
import { framedShot, pushIn, shotKind, twoSharp, travelCam } from '../../../cineShots.js';
import { faceScript } from '../../../cineFaceAct.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import * as AR from '../../../cineArchery.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { placeAt3 } from '../sets.js';
import { makeSets, ROW, STACK, BRICK } from './clip01/sets.js';
import { E, END, FPS, FRAMES, LINES, MEN_PLAN, S, SHOTS, Z0, PICK_END, WALK_V } from './clip01/timeline.js';
import { MIX, makeSound } from './clip01/sound.js';
export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX };

// Clip 1 (P.1-P.2, the cold open and the title), the speed process, 2026-12-14. Every moment is its skill's: Haldor's walk is cineGait's route, slow, with the stoop of body-acting; his going down to the door is
// archery's fallForward (ARCHERY S8, the champion driven to his knees: the kneel only, over 1.7 s, as the test's woundedAdvance walk and kneel); his knock is arm-acting's point with its jab (ARM_ACTING G4's `jab`,
// slowed to 1.6) on the other arm than the one that holds the buckle; the three set the bricks as arm-acting's pickUp / putDown (G6-G7: both arms, the carry [.02, -.5, .5]) with the stance of acting's kneelBeside;
// the faces are facial-acting's (faceScript: pain, grief, smile), the lenses camera-shots' (framedShot with shotKind, pushIn on every hold, twoSharp / fewSharp), the light cinematic-look's natural over the siege night.
const sets = await makeSets();
const { stage, scene, at, F } = sets;
const { PI } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const EAST = -PI / 2, WEST = PI / 2, SOUTH = PI, NORTH = 0;
const P = (x, y, z) => V(...at(x, y, z));
const W2 = (x, z) => placeAt3('chambers', x, z);
const M = (x, z, yaw, y = F) => { const [wx, wz] = W2(x, z); return { x: wx, z: wz, yaw, y }; };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => T.MathUtils.smoothstep(x, a, b);
const qy = y => new T.Quaternion().setFromAxisAngle(V(0, 1, 0), y);

// ================================================================== the cast (cast.html's figures, made by the same calls)
const [haldor, yorick, slythe, kaelen] = await Promise.all([K.makeFigure('haldorOld', { name: 'haldor' }), K.makeFigure('yorick', { name: 'yorick' }), K.makeFigure('slythe', { name: 'slythe' }), K.makeFigure('kaelen', { name: 'kaelen' })]);
for (const f of [haldor, yorick, slythe, kaelen]) K.robeWalking(f);
if (slythe.props?.key) slythe.props.key.visible = false;              // (the palace key is his on cast.html; both his hands carry a brick here)
const cast = [haldor, yorick, slythe, kaelen];
const buckle = sets.takeBuckle(haldor);                                // (C-2: the dented buckle is in his hand, off his belt)
const story = { id: 'broken-blocks-3-clip01', subsEndAtCut: true, title: '破碎方块纪元', englishTitle: 'The First Hegemon · The Cold Open', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: S.line2 + 1.0, duration: END, fps: FPS, lines: LINES, labels: [] };
const director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const upper = p => { const { footL, footR, hips, x, z, yaw, phase, stride, ...rest } = p; return rest; };
const REST = A.addPose(A.POSES.restStand, { lean: .04, spine: .04, headPitch: .02 });
const live = (seed, base = REST, energy = .05) => { const i = A.idle(seed, { base, energy, kinds: ['adjust', 'glance'] }); return t => upper(i(t)); };
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };
const handOf = (f, side = 'R') => { f.updateMatrixWorld(true); return f['hand' + side].localToWorld(V(0, -.12, .05)); };
const CARRY = [.02, -.5, .5];                                          // (armActingMoves.js: where a hand carries a thing)
const smile = { amount: .5 };

// ================================================================== Haldor (P.1): up beside the bed, the buckle clutched in his right fist, walking slowly to the door (route, 0.9 m/s), down on both knees against it (fallForward, ARCHERY S8)
const START = [-16.9, 1.6], MID = [-12.2, -.2], DOOR_X = -6.0, DOOR_Z = -1.5;
const STOOP = A.addPose(A.POSES.restStand, { lean: .15, spine: .12, headPitch: -.1, tilt: .03 });
const idleH = live(71, STOOP, .06);
const pH = G.perform(haldor);
G.hold(pH, 0, 'R', { arm: CARRY });                                    // (the buckle in his right fist, at the carry, all the clip)
const DOOR_HIT = P(DOOR_X - .22, F + .95, DOOR_Z);
let KX = -6.78, hRoute = null, hKnocks = null;
const kneelOf = t => clamp((t - E.KNEEL) / 1.7);
function haldorBase(t, w) {
  const q = idleH(t), kn = kneelOf(t), e = kn * kn * (3 - 2 * kn), ff = kn > 0 ? AR.fallForward(e, 0, haldor) : null;
  const sway = t > E.KNEEL ? .012 * Math.sin((t - E.KNEEL) * 2.1) : 0;
  return { ...q, ...(ff ? { legL: ff.legL, legR: ff.legR, kneeL: ff.kneeL, kneeR: ff.kneeR, crouch: ff.crouch } : {}),
    lean: (q.lean ?? .15) + (ff ? ff.lean * .45 - .06 * e : 0) + sway, spine: (q.spine ?? .12) + (ff ? ff.spine * .4 - .05 * e : 0), headPitch: (q.headPitch ?? -.1) + (ff ? ff.headPitch * .5 : 0), y: F };
}
function initHaldor() {
  if (hRoute) return;
  // the kneeling place is found, not typed: his left fist must reach the oak with the arm all but straight (as armActingMoves.js Act VIII finds the punch's)
  const len = G.armDims(haldor).R * haldor.baseScale, stand = () => M(KX, DOOR_Z, EAST);
  for (let i = 0; i < 8; i++) {
    const w = stand(); act(haldor, w, E.KNOCK1, haldorBase(E.KNOCK1, w)); haldor.updateMatrixWorld(true);
    const sh = haldor.armL.getWorldPosition(V(0, 0, 0)), d = sh.distanceTo(DOOR_HIT);
    if (Math.abs(d - .93 * len) < .008) break; KX += (d - .93 * len) * .9;
  }
  const sh = haldor.armL.getWorldPosition(V(0, 0, 0)), ext = clamp(sh.distanceTo(DOOR_HIT) / len, .55, .997);
  const pts = [START, MID, [KX, DOOR_Z]].map(p => W2(...p));
  hRoute = route(timed(E.WALK, E.ARRIVE, pts, { yaw: EAST }), { leg: haldor });
  const TEMPO = 1.6, CONTACT = 29;                                      // (point's jab touches at frame 14 + round(hold * .4) + 7 = 29 for hold 20)
  hKnocks = [E.KNOCK1, E.KNOCK2].map(tc => pH.add(tc - CONTACT * TEMPO / FPS, G.point(haldor, { side: 'L', at: DOOR_HIT, jab: true, hold: 20, extend: ext, lean: .04, tempo: TEMPO })));
}
function haldorAct(t) {
  initHaldor();
  const w = t < E.ARRIVE ? hRoute(t) : M(KX, DOOR_Z, EAST), base = haldorBase(t, w);
  const q = pH.pose(t, { ...w, y: F }, base);
  act(haldor, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0, y: F }, t, q);
}

// ================================================================== the three (P.2): at the stack, a brick in both arms (pickUp), up the corridor in single file, down on a knee at the door, the brick set (putDown)
const BR = (x, z, y) => P(x, F + y, z);                                  // a brick's centre
const MEN = MEN_PLAN.map((m, i) => ({ ...m, fig: [kaelen, yorick, slythe][i], spot: ROW[2 - i] }));
for (const [i, m] of MEN.entries()) {
  m.idle = live(81 + i, REST, .04);
  m.pm = G.perform(m.fig);
  const bx = m.x0, bz = STACK.z[0], by = STACK.y[2];
  m.brick = sets.taken[i];
  m.home = m.brick.userData.home.clone();
  const hR = P(bx - .27, F + by + .02, bz - .06), hL = P(bx + .27, F + by + .02, bz - .06);       // (facing south, his right is west)
  m.pickR = m.pm.add(m.pick, G.pickUp(m.fig, { side: 'R', at: hR, lean: .1, carry: CARRY }));
  m.pickL = m.pm.add(m.pick, G.pickUp(m.fig, { side: 'L', at: hL, lean: .1, carry: CARRY }));
  const pts = [[m.x0, Z0], ...m.via, m.stop].map(p => W2(...p));
  m.route = route([[0, ...W2(m.x0, Z0), { yaw: SOUTH }], ...timed(m.walk0, m.arrive, pts, { yaw: WEST })], { leg: m.fig });
  const [sx, sz] = m.spot, ry = F + BRICK / 2;
  const spotR = P(sx + .03, ry + .04, sz - .27), spotL = P(sx + .03, ry + .04, sz + .27);          // (facing west, his right is north)
  m.putR = m.pm.add(m.arrive, G.putDown(m.fig, { side: 'R', at: spotR, from: { arm: CARRY }, lean: .3 }));
  m.putL = m.pm.add(m.arrive, G.putDown(m.fig, { side: 'L', at: spotL, from: { arm: CARRY }, lean: .3 }));
  m.spotP = P(sx, ry, sz);
  m.stand = M(m.stop[0], m.stop[1], WEST);
}
const KNEEL_POSE = fig => A.posesFor(fig).kneelBeside;
function menAct(m, t) {
  const w = t < m.arrive ? m.route(t) : m.stand;
  const k = smooth(m.arrive - .2, m.arrive + .5, t) * (1 - smooth(m.down + .15, m.down + .75, t));
  const base = k > .002 ? A.blendPose(REST, KNEEL_POSE(m.fig), k * .9, m.fig) : m.idle(t);
  const q = m.pm.pose(t, { ...w, y: F }, { ...base, y: F });
  act(m.fig, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0, y: F }, t, q);
}
function bricksAt(t) {
  for (const m of MEN) {
    const b = m.brick;
    if (t < m.grab + .02) { b.position.copy(m.home); continue; }
    if (t < m.down) {
      const mid = handOf(m.fig, 'R').lerp(handOf(m.fig, 'L'), .5); mid.y -= .02;
      b.position.copy(mid).lerp(m.spotP, smooth(m.down - .3, m.down, t) * smooth(m.arrive, m.down, t)); continue;
    }
    b.position.copy(m.spotP);
  }
}
function buckleAt() {
  buckle.position.copy(handOf(haldor, 'R')).add(V(0, .03, 0)); buckle.quaternion.copy(qy(haldor.rotation.y)); buckle.visible = true;
}
function pose(name, t) { sets.update?.(t); haldorAct(t); for (const m of MEN) menAct(m, t); bricksAt(t); buckleAt(); }

// ================================================================== faces (facial-acting: pain, grief, smile; the speaker's line, the others' own beats)
const actors = { haldor, yorick, slythe, kaelen };
const face = faceScript({ cast: actors, duration: END, cuts: SHOTS.slice(1).map(s => s.at), opening: { haldor: 'pain', yorick: 'smile', slythe: 'smile', kaelen: 'smile' },
  beats: [
    { who: 'haldor', t: .2, emotion: 'pain', amount: .45, look: () => P(DOOR_X, F + 1.5, DOOR_Z) },
    { who: 'haldor', t: S.face + .2, emotion: 'pain', amount: .7, look: () => P(DOOR_X, F + 1.5, DOOR_Z) },
    { who: 'haldor', t: E.KNEEL + .2, emotion: 'grief', amount: .6, look: () => DOOR_HIT },
    { who: 'haldor', t: E.LINE + 5.2, emotion: 'grief', amount: .75, look: () => DOOR_HIT },
    { who: 'kaelen', t: S.corr + .1, emotion: 'smile', amount: .5, look: () => P(-3.75, F + 1.3, STACK.z[0]) },
    { who: 'yorick', t: S.corr + .15, emotion: 'smile', amount: .6, look: () => P(-2.75, F + 1.3, STACK.z[0]) },
    { who: 'slythe', t: S.corr + .2, emotion: 'smile', amount: .45, look: () => P(-1.75, F + 1.3, STACK.z[0]) },
    { who: 'kaelen', t: MEN[0].walk0 + .4, emotion: 'smile', amount: .55, look: () => P(-4.4, F + .9, MEN[0].spot[1]) },
    { who: 'yorick', t: MEN[1].walk0 + .4, emotion: 'smile', amount: .6, look: () => P(-4.4, F + .9, MEN[1].spot[1]) },
    { who: 'slythe', t: MEN[2].walk0 + .4, emotion: 'smile', amount: .5, look: () => P(-4.4, F + .9, MEN[2].spot[1]) },
  ],
  lines: [{ ...LINES[0], emotion: 'grief', amount: .6, after: 'grief' }] });
const FACES = { bed: ['haldor'], walk: ['haldor'], face: ['haldor'], door: ['haldor'], line1: ['haldor'], line2: ['haldor'], corr: ['kaelen', 'yorick', 'slythe'], carry: ['kaelen', 'yorick', 'slythe'], set: ['kaelen', 'yorick', 'slythe'], title: [] };
const ROLL_MAX = 10 * PI / 180, _hr = new T.Vector3(), _hq = new T.Quaternion();
const eyeRoll = h => { _hr.set(1, 0, 0).applyQuaternion(h.getWorldQuaternion(_hq)); return Math.asin(Math.max(-1, Math.min(1, _hr.y))); };
function holdRoll(h) { for (let i = 0; i < 3; i++) { const r = eyeRoll(h), over = r - Math.max(-ROLL_MAX, Math.min(ROLL_MAX, r)); if (Math.abs(over) < .003) return; const z0 = h.rotation.z; h.rotation.z = z0 - over; if (Math.abs(eyeRoll(h)) > Math.abs(r)) h.rotation.z = z0 + over; } }
function applyFaces(t, names) { const on = names.filter(n => actors[n].visible); for (const n of on) actors[n].updateMatrixWorld(true); face.apply(t, on, { headShare: .22 }); for (const n of on) if (actors[n].head) holdRoll(actors[n].head); }

// ================================================================== the scene, shot by shot
const shotAt = t => SHOTS.findLast(s => t >= s.at - 1e-6) ?? SHOTS[0];
const scene_ = () => t => { const n = shotAt(t).name; pose(n, t); applyFaces(t, FACES[n] ?? []); };
const directors = { chambers: scene_() };

// ================================================================== the lenses: the camera skill's own calls (framedShot with a shotKind, pushIn on every hold, twoSharp / fewSharp on the lit groups)
const lazy = make => { let c = null; return (t, k) => { if (!c) { c = make(); pose(shotAt(t).name, t); } return c(t, k); }; };
const LENSES = [];
const framed = (what, subject, keys, { from, rate = .06, arc = 0, ease = true } = {}) => lazy(() => {
  const c = framedShot({ pose: t => pose('x', t), subject, keys, ease });
  LENSES.push({ what, keys: c.keys.map(q => ({ t: +q.of.toFixed(2), pos: q.c.pos.toArray().map(v => +v.toFixed(2)), size: +q.c.fit.size.toFixed(2), dist: +q.c.fit.dist.toFixed(2), short: q.c.fit.short })) });
  console.info('clip01 lens', what, JSON.stringify(LENSES.at(-1).keys));
  return pushIn(c, { from, rate, arc });
});
const few = (cam, list, o = { behind: 6 }) => (t, k) => Camera.fewSharp(cam(t, k), list.map(f => (typeof f === 'function' ? f() : headOf(f))), o);
const THREE = [kaelen, yorick, slythe];
const CAMS = {
  // bed: P.1's opening: the old man up beside the bed in the dark, the bar of moonlight on the floor beyond (a wide, from his front-left, high enough to see the room)
  bed: framed('bed', haldor, [{ t: S.bed + 1.3, ...shotKind('free'), size: .44, height: 'waist', fov: 46, side: -52 }], { from: S.bed, rate: .05 }),
  // walk: CAMERA S10-style track beside a walker: his profile crossing the room, the moonlight on the floor (his left side, level with his waist), a key at each end of the shot
  walk: travelCam(t => hRoute(Math.min(t, E.ARRIVE)), { side: -1, dist: 4.2, height: 1.0, ground: F, lookUp: 1.12, ahead: -.2, gain: .12, aim: 0, lookAhead: 0, fov: 42, from: S.walk }),      // CAM S7 `travel`: beside the walker, level, his profile crossing the room (his left side)
  // face: CAMERA S22's slow face: his close-up ahead of him as he walks into the moonlit bar, a key at each end
  face: framed('face', haldor, [S.face + .2, S.face + 2.8].map(t => ({ t, ...shotKind('closeUp'), size: 1.6, height: 'eye', fov: 32, side: -36, x: -.08 })), { from: S.face, rate: .05 }),
  // door: he reaches the oak and goes to his knees: profile from his left, a key walking in and one kneeling
  door: framed('door', haldor, [S.door + .5, E.KNEEL + 1.5].map(t => ({ t, ...shotKind('free'), size: .55, height: 'waist', fov: 42, side: -90 })), { from: S.door, rate: .03 }),
  // line1: "Water... someone...": the fist on the oak, his face and the arm, from his left, a little behind (the lens stays in the room)
  line1: framed('line1', haldor, [{ t: E.KNOCK1, ...shotKind('free'), size: .6, height: 'chest', fov: 40, side: -96 }], { from: S.line1, rate: .04 }),
  // line2: his face, slowly closer (CAMERA S22): the close-up in profile, the sorrow
  line2: framed('line2', haldor, [{ t: S.line2 + .5, ...shotKind('closeUp'), size: 1.9, height: 'eye', fov: 30, side: -78, x: -.1 }], { from: S.line2, rate: .07 }),
  // corr: the three at the stack, seen over it from the corridor's south end, the torch behind them
  corr: few(framed('corr', THREE, [{ t: S.corr + 1.0, ...shotKind('free'), size: .6, height: 'high', fov: 60, facing: SOUTH, side: 30 }], { from: S.corr, rate: .04 }), THREE),
  // carry: they come up the corridor toward the lens, a brick in both arms
  carry: few(framed('carry', [kaelen, yorick], [S.carry + .6, S.carry + 3.4].map(t => ({ t, ...shotKind('free'), size: .52, height: 'waist', fov: 44, facing: NORTH, side: 14 })), { from: S.carry, rate: .03 }), [kaelen, yorick, slythe]),
  // set: the first row going down, from the corridor's far side
  set: few(framed('set', THREE, [S.set + .8, S.set + 2.4].map(t => ({ t, ...shotKind('free'), size: .5, height: 'waist', fov: 50, facing: WEST, side: 120 })), { from: S.set, rate: .03 }), THREE),
};
CAMS.title = (t, k) => CAMS.set(S.set + 2.4, k);
const shots = SHOTS.map(shot => ({ ...shot, cam: CAMS[shot.name] }));

// ---- the light: cinematic-look's natural over the siege night, each close shot naming its subject
const SUBJECT = { bed: haldor, walk: haldor, face: haldor, door: haldor, line1: haldor, line2: haldor, corr: THREE, carry: THREE, set: THREE, title: haldor };
const CLOSE = ['face', 'line2'];
const litShots = sets.night.rig.shots(shots.map(sh => ({ ...sh, look: sets.night.look({ subject: SUBJECT[sh.name], close: CLOSE.includes(sh.name) }) })));

// ---- the title card over black (a hard cut from the last brick: no fade at the seam; the card itself fades in .6 s)
function overlay(ink, t) {
  if (t < S.title - 1e-6) return;
  ink.fillStyle = '#000'; ink.fillRect(0, 0, 1280, 720);
  const k = clamp(Math.min((t - E.TITLE) / .7, (END - t) / .4)); if (k <= 0) return;
  ink.save(); ink.globalAlpha = k; ink.textAlign = 'center'; ink.textBaseline = 'alphabetic'; ink.fillStyle = '#f3e7c8'; ink.shadowColor = 'rgba(0,0,0,.6)'; ink.shadowBlur = 6;
  const SER = (px, it = false) => `${it ? 'italic ' : ''}${px}px Georgia, "Times New Roman", serif`, CJK = px => `${px}px "Microsoft YaHei", "PingFang SC", sans-serif`;
  ink.font = SER(64, true); ink.fillText('The Age of Broken Blocks', 640, 290);
  ink.font = SER(32); ink.fillText('Episode 3 · The First Hegemon', 640, 352);
  ink.font = CJK(34); ink.fillText('破碎方块纪元 · 第三集 · 第一霸主', 640, 420);
  ink.font = SER(22); ink.fillText('Based on real history of ancient China', 640, 482); ink.font = CJK(20); ink.fillText('取材自中国古代的真实历史', 640, 516);
  ink.restore();
}

compactCast(cast, { skipHidden: true });
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 301, ...MIX, ...opts });
await director.mount({ shots: litShots, light: (site, t) => sets.light(site, t), directors, soundtrack, wavBase64, overlay, reset() {} });
Object.assign(window.pilot, { cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS, debug: { stage, sets, haldor, yorick, slythe, kaelen, pH, MEN, LENSES, hKnocks: () => hKnocks, buckle, DOOR_HIT } });
