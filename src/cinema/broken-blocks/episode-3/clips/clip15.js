import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { createBake } from '../../../cineBake.js';
import { createLookRig } from '../../../cineLook.js';
import { faceScript } from '../../../cineFaceAct.js';
import { route } from '../../../cineGait.js';
import * as R from '../../../cineRide.js';
import * as G from '../../../cineGesture.js';
import * as E2 from '../../episode-2/cast.js';
import { HORSE } from '../../../skillTests/allianceRushCast.js';
import * as A from '../../../cineActing.js';
import { camAxes } from '../../../cineCamera.js';
import { travelCam } from '../../../cineShots.js';
import * as CS from '../../../cineCrowdShots.js';
import { groundY as testGround } from '../../../skillTests/allianceRushPlan.js';
import * as K from './common.js';
import { keepFaceSteps } from './faceSteps.js';
import { mixClip } from './sound.js';
import { createAllyWorld } from './reedBattle/allyWorld.js';
import { makeField, LIGHT_DAWN } from './reedBattle/field.js';
import { dressHaldor } from './reedBattle/kit.js';
import { REED_HAZE } from './reedBattle/haze.js';
import { emptyHands } from './yanBattle/kit.js';
import { CUT, E, END, ENV, FPS, FRAMES, LINES, S } from './clip15/timeline.js';
import { MIX, makeSound } from './clip15/sound.js';
export { END, E, FPS, FRAMES, LINES, S, MIX };
export const SHOTS = CUT;

// Clip 15 (III.3 The Rush, part 1; the full order, round 03, 2026-12-19): Chu's vanguard comes over the levee, the coalition goes with a Qi swordsman, the hoglins run ahead, the dragon takes wing. The
// alliance-rush test's Act II (reedBattle/allyWorld.js: its crest, surge, chuRun, stream, chuDragon, hoglinOver, chuLift, each its own lens, figures and crowd) on the Reedford field (reedBattle/field.js),
// and Tusker's beat of the story (R39) between them: on the hoglin's back he laughs and says "Finally!" (stream), swings down off its right side at the run (tuskOff: HORSE_RIDING S14's shape), throws
// its rein across the hoglin to George, who takes it from the saddle of his white horse and leads the hoglin away (rein: ARM_ACTING G11's toss, catch and flight), and runs at the lens, the axe in his
// right hand as the cast has it (tuskRun: CAMERA_SHOTS S9's travelCam, BODY_ACTING S4's heavy run). Every shot is marked in clip15/ANNOTATED_STORY.md.
const F = await makeField();
const { stage, scene, mg, stage2, OX, OZ, LIFT } = F;
const { PI, sin, cos, min, max, hypot, sqrt } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z), OFF = V(OX, LIFT, OZ);
const clamp = (x, a = 0, b = 1) => min(b, max(a, x)), sm = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); }, lerp = (a, b, k) => a + (b - a) * k;
const place = on => { if (on) mg.position.copy(OFF); else mg.position.set(0, 0, 0); mg.updateMatrixWorld(true); };
const toW = p => p.clone().add(OFF);
const camW = c => { const o = { ...c, pos: toW(c.pos), look: toW(c.look) }; if (c.lens?.focus?.isVector3) o.lens = { ...c.lens, focus: toW(c.lens.focus) }; return o; };
const D2R = PI / 180, cam = (pos, look, fov = 40, roll = 0) => ({ pos: V(...pos), look: V(...look), fov, roll: roll * D2R });
const headOf = (f, up = .32) => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, up, 0)); };
const few = (c, figs, behind = 8, soft = .9) => CS.fewSharp(c, figs.filter(f => f && f.visible !== false).map(f => headOf(f)), { behind, soft, share: .18, min: .22 });

// ================================================================== the figures the clip adds to the test's: George (on his white horse, his staff as the cast has it) and the rein
const mk = (id, name) => K.makeFigure(id, { name });
const george = await mk('george', 'george');
K.robeWalking?.(george);
const horseG = E2.warhorse({ name: 'horse GEORGE', coat: 'white', size: HORSE.size });
const MINE = [george, horseG];
const CORD = []; for (let i = 0; i < 9; i++) { const m = new T.Mesh(new T.BoxGeometry(.03, .03, 1), new T.MeshStandardMaterial({ color: '#8a5a2a', roughness: .85 })); m.name = 'rein' + i; m.castShadow = false; m.userData.noFrame = true; m.visible = false; CORD.push(m); }

// ================================================================== the test's world, on the field
const story = { id: 'broken-blocks-3-clip15', subsEndAtCut: true, title: '破碎方块纪元', englishTitle: 'The First Hegemon · The Rush', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: S.rein + .5, duration: END, fps: FPS, lines: LINES, labels: [] };
let D = null, NOW = 0;
const was = stage.groundAt; stage.groundAt = x => testGround(x); place(false);
const W = await createAllyWorld({ stage: stage2, group: mg, root: scene, only: [...new Set(CUT.map(s => s.tid).filter(Boolean))], dress: dressHaldor, quiet: true,
  makeDirector: async cast => { D = await createDirector({ story, stage, cast: [...cast, ...MINE], audioDir: K.AUDIO_DIR }); return D; } });
stage.groundAt = was; place(true);
for (const a of [...W.cast, ...W.beasts, W.dragon, ...MINE, ...CORD]) if (!/^pair /.test(a.parent?.name ?? '')) mg.add(a);   // (the six of the test's duels are children of their pair's group, whose own frame their poses are solved in: not re-parented, or they stand 50 m off)
const { P, GY } = W, TUSK = P.TUSK;
for (const c of CUT) c.s0 = W.S0[c.tid] + c.off;                         // the battle second of each shot's first frame
const act = (f, w, t, q = {}) => D.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const upper = p => { const { footL, footR, hips, x, z, yaw, phase, stride: _s, ...rest } = p; return rest; };
const mixKey = (a, b, k) => Array.isArray(a) ? a.map((x, i) => lerp(x, b[i] ?? x, k)) : lerp(a ?? 0, b ?? 0, k);

// ================================================================== the hoglin's track, the seat, the swing down, the run
const sOf = (sh, t) => sh.s0 + (t - sh.at) * sh.rate;
const shot = id => CUT.find(c => c.id === id);
const OWNSH = ['stream', 'tuskOff', 'rein', 'tuskRun'];
const SD = sOf(shot('stream'), E.OFF), SCATCH = sOf(shot('rein'), E.CATCH);         // the battle seconds his hands leave the hoglin's back, and George has the rein
const clampHP = s => { const h = W.W.HP[1]; return clamp(s, h.t0, h.t1 - 1e-3); };
const hogAt = s => { const st = W.W.HP[1].at(clampHP(s)); return { x: st.x, z: st.z, yaw: st.yaw }; };            // the test's own track of Tusker's hoglin
// (2026-12-30: until the battle's second 0 the hoglin stands, so its way was (0, 0) and George's path began ON the hoglin: his horse spun as it whipped out to its lane, 6.07-6.4 s. A standing hoglin's way is the way it faces)
const fwdAt = s => { const a = hogAt(s - .1), b = hogAt(s + .1), l = hypot(b.x - a.x, b.z - a.z); return l > 1e-3 ? V((b.x - a.x) / l, 0, (b.z - a.z) / l) : V(-sin(a.yaw), 0, -cos(a.yaw)); };
const rightOf = f => V(-f.z, 0, f.x);                                    // his right when he faces f
const speedAt = s => { const a = hogAt(s - .15), b = hogAt(s + .15); return hypot(b.x - a.x, b.z - a.z) / .3; };
// George rides on the hoglin's left, 3.2 m off it, a little behind its shoulder; from the catch he draws away to the left and falls back, and the hoglin follows his horse on the rein (HORSE_RIDING S14: the mount
// pulls up while the rider runs on). The hoglin's own track is the test's until then.
const gBase = s => { const h = hogAt(s), f = fwdAt(s), r = rightOf(f), k = sm(SCATCH - .2, SCATCH + 2.4, s), lat = 3.2 + 2.6 * k, back = .6 + .3 * max(0, s - 1) + .5 * k;
  return { x: h.x - r.x * lat - f.x * back, z: h.z - r.z * lat - f.z * back }; };
const hBase = s => { const g = gBase(s - .6), w = sm(SCATCH - .1, SCATCH + 1.4, s), h = hogAt(s), f = fwdAt(s); return { x: lerp(h.x, g.x - f.x * .5, w), z: lerp(h.z, g.z - f.z * .5, w) }; };
let GP = null, HOGP = null;
const pathOf = (fn, horse, phase) => { const keys = []; for (let s = -.8; s <= 10.01; s += .25) { const p = fn(s); keys.push([s, p.x, p.z]); } return R.ridePath(keys, { horse, groundAt: () => GY, phase, yaw0: R.headingOf(1, 0) }); };
const hogSt = s => s < SD - .05 ? W.W.HP[1].at(clampHP(s)) : HOGP.at(clamp(s, HOGP.t0, HOGP.t1 - 1e-3));
const SEAT = { a: 0, b: 0, hy: 0 }, HS = { y: 0 };
let READY = false, MG = null, CATCHP = null, FLY = null, PT = null, PG = null;
const CARRY = [.02, -.5, .5];
const NOWV = { t: 0 };
const chestW = f => f.chest.getWorldPosition(V(0, 0, 0));
function measure() {                                                       // once, with the world drawn at the second before he lets go
  if (READY) return; READY = true;
  GP = pathOf(gBase, horseG, .5); HOGP = pathOf(hBase, W.G.HG1, .15 + .23);
  MG = R.createMount(horseG, george, q => { const { x, z, yaw, ...rest } = q; act(george, { x, z, yaw, phase: 0, stride: 0 }, NOWV.t, { y: GY, ...rest }); });
  const sh = shot('stream'), t0 = E.OFF - .05; place(false); try { worldOf(sh, sOf(sh, t0), t0); mg.updateMatrixWorld(true);
    const hp = TUSK.hips.getWorldPosition(V(0, 0, 0)), h0 = hogAt(SD - .05), f = fwdAt(SD - .05), r = rightOf(f);
    SEAT.a = (hp.x - h0.x) * f.x + (hp.z - h0.z) * f.z; SEAT.b = (hp.x - h0.x) * r.x + (hp.z - h0.z) * r.z; SEAT.hy = hp.y;
    act(TUSK, { x: 0, z: 0, yaw: 0, y: GY }, t0, { ...A.POSES.restStand, y: GY }); TUSK.updateMatrixWorld(true); HS.y = TUSK.hips.getWorldPosition(V(0, 0, 0)).y;
    // George, seated, at the catch: where his right hand takes the rein (in front of his chest, toward the hoglin)
    NOWV.t = E.CATCH; const sg = sOf(shot('rein'), E.CATCH); MG.ride(GP.at(clamp(sg, GP.t0, GP.t1 - 1e-3)), { path: GP, hands: 'none' }); george.updateMatrixWorld(true);
    const ch = chestW(george), f2 = fwdAt(sg), r2 = rightOf(f2); CATCHP = ch.clone().addScaledVector(r2, .38).addScaledVector(f2, .22).add(V(0, -.12, 0)); } finally { place(true); }
  PT = G.perform(TUSK, { caps: false }); PG = G.perform(george, { caps: false });
  const at = () => CATCHP, REL = 14 / FPS;
  PT.add(E.TOSS - REL - 8 / FPS, { L: [{ f: 0, rest: true }, { f: 8, arm: CARRY, ease: 'inout' }], marks: {} });     // the rein hand comes to its carry in 8 frames, then the toss from it
  PT.add(E.TOSS - REL, G.toss(TUSK, { side: 'L', at, from: { arm: CARRY } }));
  const c = G.catchIt(george, { at: () => catchAt(NOWV.t), from: () => FLYAT(E.TOSS + .2), arrive: 9, keep: 10, rest: true }); delete c.L;
  PG.add(E.CATCH - 9 / FPS, c);
}
const FLYAT = t => FLY ? FLY.at(clamp(t - E.TOSS, 0, FLY.time)) : CATCHP;
const catchAt = t => t < E.CATCH ? FLYAT(t) : CATCHP.clone().addScaledVector(fwdAt(SCATCH), 5.4 * (t - E.CATCH));    // the hand goes where the rein is, then goes with the horse
const HF0 = () => max(.55, SEAT.hy - HS.y);                                 // how high his soles are over the ground when he leaves the seat
const VUP = 1.3, TL = () => (VUP + sqrt(VUP * VUP + 19.6 * HF0())) / 9.8;     // the air time of the drop: a hop of 1.3 m/s up, then gravity
const SIDE = 1.8;                                                          // he gets down on the hoglin's right (the lens's side, as the test's stream is filmed from it) and lands 1.8 m off it
const tuskAt = s => { const tau = s - SD, h = hogAt(SD), f = fwdAt(SD), r = rightOf(f), vh = speedAt(SD), p0 = V(h.x + f.x * SEAT.a + r.x * SEAT.b, 0, h.z + f.z * SEAT.a + r.z * SEAT.b), tl = TL(), vr = max(6.4, vh * 1.05);
  if (tau < 0) return null;
  if (tau < tl) { const u = tau / tl, e = u * u * (3 - 2 * u), p = p0.clone().addScaledVector(f, vh * tau).addScaledVector(r, (SIDE - SEAT.b) * e); return { x: p.x, z: p.z, yaw: Math.atan2(-f.x, -f.z), air: true, u, feet: HF0() + VUP * tau - 4.9 * tau * tau, tau }; }
  const pL = p0.clone().addScaledVector(f, vh * tl).addScaledVector(r, SIDE - SEAT.b), q = pL.clone().addScaledVector(f, vr * (tau - tl)); return { x: q.x, z: q.z, yaw: Math.atan2(-f.x, -f.z), air: false, tau, tl, v: vr }; };
const runQ = w => A.runStyle(w, { carry: 'weapon', weight: 1, heavy: .8 });   // the axe stays on the arm that holds it (the cast's: his right)
function tuskerPose(sh, s, t) {
  if (!['tuskOff', 'rein', 'tuskRun'].includes(sh.id)) return;
  const st = tuskAt(s); if (!st) return;                                    // (before his hands leave the back the test's own seat stands)
  let w, q;
  if (st.air) { const pre = A.blendPose(A.POSES.takeOff, A.POSES.leapTuck, clamp(st.u * 2), TUSK), post = A.blendPose(A.POSES.leapTuck, A.POSES.crouchLand, clamp(st.u * 2 - 1), TUSK);
    w = { x: st.x, z: st.z, yaw: st.yaw, y: GY + max(0, st.feet) }; q = { ...(st.u < .5 ? pre : post), y: w.y }; }
  else if (st.tau - st.tl < .1) { w = { x: st.x, z: st.z, yaw: st.yaw, y: GY }; q = { ...A.POSES.crouchLand, y: GY }; }      // (down in a crouch for the first frames, then away at the run)
  else { w = { x: st.x, z: st.z, yaw: st.yaw, y: GY, phase: (st.tau * 3.1) % 1 * 2 * PI, stride: 1, run: 1, speed: st.v }; q = { ...runQ(w), y: GY }; }
  q = PT.pose(t, w, q);                                                     // the toss, G11's: the rein hand's carry and throw, the body's share of it
  act(TUSK, w, t, q); }
function georgeAt(sh, t, s) {
  const on = OWNSH.includes(sh.id); george.visible = horseG.visible = on; if (!on) return;
  NOWV.t = t; const st = GP.at(clamp(s, GP.t0, GP.t1 - 1e-3)); horseG.pose(st);
  const q = MG.keys(st, { path: GP, hands: 'none' }), w = { x: q.x, z: q.z, yaw: q.yaw, y: q.y ?? GY };
  const q2 = PG.pose(t, w, q); MG.put(q2); }
// the rein's flight: from his rein hand at the second of the release (read once, from the posed figure) to George's catch point, as G11's G.flight
function ensureFly() {
  if (FLY || !PT) return; const sh = shot('rein'), t = E.TOSS, s = sOf(sh, t);
  worldOf(sh, s, t); mg.updateMatrixWorld(true); tuskerPose(sh, s, t); TUSK.updateMatrixWorld(true);
  FLY = G.flight(TUSK.handL.getWorldPosition(V(0, 0, 0)), CATCHP, { time: E.CATCH - E.TOSS });
}
function cordAt(sh, t, s) {
  const on = OWNSH.includes(sh.id); for (const m of CORD) m.visible = on; if (!on) return;
  const hs = hogSt(s), f = fwdAt(s), head = V(hs.x + f.x * 1.75, GY + 1.0, hs.z + f.z * 1.75);
  TUSK.updateMatrixWorld(true); george.updateMatrixWorld(true);
  let a, slack = .3;
  if (t < E.TOSS) a = TUSK.handL.getWorldPosition(V(0, 0, 0)), slack = .18;
  else if (t < E.CATCH) { a = FLYAT(t).clone(); slack = .5; }
  else a = george.handR.getWorldPosition(V(0, 0, 0));
  const b = head, N = CORD.length; let prev = a.clone();
  for (let i = 1; i <= N; i++) { const u = i / N, p = a.clone().lerp(b, u); p.y -= slack * 4 * u * (1 - u) * (1.0 + (a.distanceTo(b) < 2.2 ? 0 : -.3)); const m = CORD[i - 1], d = p.clone().sub(prev), l = d.length() || .01; m.position.copy(prev).addScaledVector(d, .5); m.scale.set(1, 1, l); m.lookAt(p); prev = p; }
}
// Tusker's painted piglin face does not act through faceScript: its mouth is driven by the line's own loudness (open on the words, shut in the pauses), its brows and smile by what he says
const FACE0 = { smile: 0, happy: 0, browY: 0, browTilt: 0, eyeOpen: 1, gazeX: 0, gazeY: 0, mouthOpen: 0, teeth: 0, round: 0, blush: 0, tears: 0, pout: 0, asym: 0, wink: 0 };
const envAt = u => { const f = u * FPS, i = Math.floor(f), a = +(ENV[i] ?? 0) / 9, b = +(ENV[i + 1] ?? 0) / 9; return lerp(a, b, f - i); };
function tuskFace(t) {
  if (!TUSK.visible || !TUSK.face?.set) return;
  const u = t - E.TU, e = envAt(u), mo = clamp(e * 1.25 - .12);
  if (u < 1.75) TUSK.face.set({ ...FACE0, smile: .9, happy: .8, teeth: .6, eyeOpen: .6, browTilt: -.2, mouthOpen: clamp(mo * 1.1) });              // the laugh
  else if (u < 3.4) TUSK.face.set({ ...FACE0, smile: .55, happy: .4, browTilt: .7, teeth: .4, mouthOpen: mo * .9 });                                  // "Finally!"
  else if (u < 5.3) TUSK.face.set({ ...FACE0, browTilt: .9, mouthOpen: mo });                                                                       // "Hold my hoglin, George-"
  else TUSK.face.set({ ...FACE0, browTilt: 1.25, teeth: .3, mouthOpen: max(.25, mo) });                                                              // "I'm splitting their swamp-boards in half!"
}

// ================================================================== the directors: the test's piece at its battle second, the clip's own people over it, the faces
// in the clip's own shots the strip between the lens and what it looks at is cleared of the test's copies and named men (they are in the crowd of the cut before and the cut after; nobody is in the picture when it goes)
function zoneOf(sh, s) {
  if (!OWNSH.includes(sh.id)) return null;
  const run = sh.id === 'tuskRun', st = run ? tuskAt(s) : null, h = hogAt(s), ref = run ? { x: st.x, z: st.z } : h, f = run ? fwdAt(SD) : fwdAt(s), r = rightOf(f);
  const [l0, l1, a0, a1] = sh.id === 'stream' ? [-7.5, -1.6, -9, 7] : run ? [-9, 4.2, -9, 24] : [-9, 15, -14, 16];
  return (x, z) => { const dx = x - ref.x, dz = z - ref.z, la = dx * r.x + dz * r.z, al = dx * f.x + dz * f.z; return la >= l0 && la <= l1 && al >= a0 && al <= a1; };
}
function worldOf(sh, s, t) { const pid = sh.tid, run = W.TT[pid] + max(0, s - W.S0[pid]), zone = zoneOf(sh, s);
  W.drawAt(pid, s, run, zone ? { drop: e => zone(e.x, e.z) } : undefined);
  const hg = W.G.HG1;
  if (zone) for (const a of [...W.cast, ...W.beasts]) if (a !== TUSK && a !== hg && a.visible && zone(a.position.x, a.position.z)) a.visible = false;
  if (!OWNSH.includes(sh.id) && s >= SD) TUSK.visible = false;               // (he is on foot from the dismount on: never on the hoglin in a shot that is not his)
}
function world(sh, s, t) {
  if (!READY) measure();
  worldOf(sh, s, t);
  if (sh.id !== 'stream' && OWNSH.includes(sh.id)) { W.G.HG1.visible = true; W.G.HG1.rotation.set(0, 0, 0); W.G.HG1.pose(hogSt(s)); }
}
const actors = { george };
const face = faceScript({ cast: actors, duration: END, cuts: CUT.slice(1).map(s => s.at), opening: { george: 'calm' },
  beats: [{ who: 'george', t: S.stream, emotion: 'calm', amount: .8 }, { who: 'george', t: E.OFF, emotion: 'alarm', amount: .6 }, { who: 'george', t: E.CATCH - .3, emotion: 'resolve', amount: .9 }, { who: 'george', t: E.CATCH + .2, emotion: 'smile', amount: .6 }],
  lines: [] });
const POSED = { t: -1 };
const FACED = [...W.cast, ...MINE];
const directors = { battle: t => { NOW = t; const sh = CUT.findLast(c => t >= c.at - 1e-6) ?? CUT[0], s = sOf(sh, t);
  place(false);
  try {
    if (!READY) { measure(); place(false); } ensureFly();
    world(sh, s, t);
    george.visible = horseG.visible = false; for (const m of CORD) m.visible = false;
    if (OWNSH.includes(sh.id)) { TUSK.visible = true;
      if (sh.id !== 'stream') { tuskerPose(sh, s, t); }
      georgeAt(sh, t, s); cordAt(sh, t, s); george.updateMatrixWorld(true); if (george.visible) face.apply(t, ['george'], { headShare: .4 });
      tuskFace(t); }
  } finally { place(true); }
  keepFaceSteps(FACED);   // (2026-12-24: last, after the layers' watch and the faces: a face's pieces before its skin, the hair before the head: faceSteps.js)
  POSED.t = t;
} };
const poseAt = t => { if (POSED.t !== t) directors.battle(t); mg.updateMatrixWorld(true); };
const reset = t => { NOW = t; place(false); try { W.reset(); } finally { place(true); } };
const light = () => F.light(LIGHT_DAWN);

// ================================================================== the lenses (the test's frame; each through the group's offset)
const OWN = {};
const hogBand = (k = 0) => t => { const sh = CUT.findLast(c => t >= c.at - 1e-6) ?? CUT[0], s = sOf(sh, t), h = hogSt(s), f = fwdAt(s); return { x: h.x + f.x * k, z: h.z + f.z * k }; };
// tuskOff: the S14 lens, 3/4 from ahead on the right (his getting-down side), nobody between it and him; the whole hoglin and its rider in frame, headroom
{ const tc = travelCam(hogBand(.5), { side: 1, dist: 4.4, height: 1.0, ground: GY, lookUp: 1.55, ahead: 4.3, gain: -.5, aim: 1, from: S.tuskOff, fov: 46, tilt: 2 });
  OWN.tuskOff = t => few(tc(t), [TUSK, george], 5); }
// rein: the toss across the hoglin's back and the catch, both faces in view, air between them
{ const tc = travelCam(hogBand(.4), { side: 1, dist: 8.2, height: 1.4, ground: GY, lookUp: 1.8, ahead: 5.8, gain: -.4, aim: 1, from: S.rein, fov: 40, tilt: 1 });
  OWN.rein = t => few(tc(t), [TUSK, george], 6); }
// tuskRun: CAMERA_SHOTS S9's travelCam (cameraShotsFilm.js:319), low, from ahead, aimed at him: he runs at the lens
{ const sh = shot('tuskRun'), subj = t => { const st = tuskAt(sOf(sh, t)); return { x: st.x, z: st.z }; };
  const tc = travelCam(subj, { side: 1, dist: .5, height: .24, ground: GY, lookUp: 1.4, ahead: 9.2, gain: -1.25, aim: 1, fov: 34, tilt: 8, from: S.tuskRun });
  OWN.tuskRun = t => few(tc(t), [TUSK], 5); }
const SUN = { dir: LIGHT_DAWN.sun, color: '#ffdcb4', intensity: 2.5 }, HAZE = { start: 22, reach: 190 };
const LENS = {}, LOOK = {}, pcOf = id => W.pieces[id], subjectOf = id => ({ tuskOff: [TUSK, george], rein: [TUSK, george], tuskRun: [TUSK] }[id] ?? []);
for (const sh of CUT) {
  if (OWN[sh.id]) LENS[sh.id] = t => { poseAt(t); let c; place(false); try { c = OWN[sh.id](t); if (![c.pos.x, c.pos.y, c.pos.z, c.look.x, c.look.y, c.look.z, c.fov].every(Number.isFinite)) c = cam([-30, GY + 1.2, 6], [-24, GY + 1.4, 0], 42); } finally { place(true); } return camW(c); };
  else { const pc = pcOf(sh.tid); LENS[sh.id] = t => { poseAt(t); place(false); let c; try { c = pc.cam(W.TT[sh.tid] + (sOf(sh, t) - W.S0[sh.tid])); } finally { place(true); } return camW(c); }; }
  const subj = OWN[sh.id] ? subjectOf(sh.id) : pcOf(sh.tid)?.subject, big = ['crest', 'surge', 'chuRun', 'stream', 'hoglinOver'].includes(sh.id) && !OWN[sh.id];
  LOOK[sh.id] = { name: 'natural', time: 'day', sun: sh.id === 'chuLift' || sh.id === 'crest' ? SUN : { ...SUN, intensity: 2.2 }, subject: subj?.length ? subj : (t => LENS[sh.id](t).look), ...(big ? {} : { side: 'face' }), haze: REED_HAZE, air: { strength: .08 } };
}
{ const c0 = LENS.stream; LENS.stream = t => ({ ...c0(t), lens: { fstop: 11, focus: 4 } }); }      // (2026-12-30: stopped down, near and far: Qi's men run between the lens and Tusker for a second, and they were a blur)
const rig = createLookRig(stage, { default: 'natural' });
const shots = rig.shots(CUT.map(sh => ({ at: sh.at, scene: 'battle', name: sh.id, cam: LENS[sh.id], look: LOOK[sh.id] })));
compactCast([...W.cast, ...W.beasts, ...MINE], { rig, skipHidden: true });
directors.battle = W.steady(directors.battle, CUT, END);      // (nobody of the crowds comes or goes inside a shot: reedBattle/allyWorld.js)
const physics = createBake({ duration: END, from: 0 });

// ================================================================== the sound
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: makeSound(), seed: 315, ...MIX, ...opts });
await D.mount({ shots, directors, reset, light, physics, soundtrack, wavBase64, watch: [] });
Object.assign(window.pilot, { cast: [...W.cast, ...MINE], fps: FPS, sound: makeSound(), solidsAllow: [], compact: compactPilot(), times: { ...S, ...E }, shotsList: CUT, debug: { W, D, mg, stage, F, camW, george, TUSK },
  probe: () => { measure(); const r = v => v && [+v.x.toFixed(2), +v.y.toFixed(2), +v.z.toFixed(2)], par = o => o?.parent?.name ?? null; return { S0: W.S0, SD, SCATCH, SEAT, HS, tl: TL(), CATCHP: r(CATCHP), georgeProps: Object.entries(george.props ?? {}).map(([k, p]) => [k, p?.parent?.name ?? null, par(p?.parent)]), tusk: [0, .2, .4, .6, .8, 1.2, 2].map(d => [d, tuskAt(SD + d)]) }; } });
