import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { route } from '../../../cineGait.js';
import * as Camera from '../../../cineCrowdShots.js';
import { frameFor, pushIn, twoSharp } from '../../../cineShots.js';
import { framedShot, pushIn as pushInC } from '../../../cineCamera.js';
import { faceScript } from '../../../cineFaceAct.js';
import { studioLogoSoundtrack } from '../../../cineStudioLogo.js';
import * as A from '../../../cineActing.js';
import * as AR from '../../../cineArchery.js';
import { archerShot } from '../../../cineArcherShot.js';
import * as G from '../../../cineGesture.js';
import * as SF from '../../../cineSwordFight.js';
import { wristFists } from '../../../ironFigure.js';
import { createMinecraftSword } from '../../../minecraftWeapons.js';
import { fire } from '../../../brokenSetsGemini4.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { makeSets, PLAIN, WALK } from './clip00/sets.js';
import { unlit } from './clip15/sets.js';
import { makeFights } from './clip17/fights.js';
import { makeDuel, pairCam } from './clip17/duel.js';
import * as T15 from './clip15/timeline.js';
import * as T17 from './clip17/timeline.js';
import { B4, BLOWS, BURST, E, END, FPS, FRAMES, LINES, S, SHOTS } from './clip00/timeline.js';
import { MIX, makeSound } from './clip00/sound.js';
export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX };

// Clip 0 (the opening; B-64, 2026-12-09), the speed process: the Blocky Studio logo as its skill's test plays it (the module's picture, light and sound), then the siege's highlights, each cut from the clip that built it and
// played at ITS time (a hook's source time = the clip's own film time: `src` below), the set, figures, paths and lenses copied from that clip (ANNOTATED_STORY.md names them), then black and the title card. Nothing is made new.
const sets = await makeSets();
const { stage, scene, at, logo } = sets;
const { PI } = Math, F = 1 / FPS, GY = PLAIN, GYW = WALK;
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = (x, y, z) => V(...at('citadel', x, y, z));
const W = (x, z) => { const [wx, , wz] = at('citadel', x, 0, z); return [wx, wz]; };
const M = (x, z, yaw = PI) => { const [wx, wz] = W(x, z); return { x: wx, z: wz, yaw }; };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = (a, b, t) => T.MathUtils.smoothstep(t, a, b);
const hash = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const SOUTH = PI, facing = (dx, dz) => Math.atan2(-dx, -dz);
const toward = (a, b) => { const d = [b.x - a.x, b.z - a.z], n = Math.hypot(...d) || 1; return [d[0] / n, d[1] / n]; };
const SOUTHV = toward(M(0, 0), M(0, 1)), EASTV = toward(M(0, 0), M(1, 0)), NORTHV = [-SOUTHV[0], -SOUTHV[1]], WESTV = [-EASTV[0], -EASTV[1]];
const mix = (a, ka, b, kb) => { const v = [a[0] * ka + b[0] * kb, a[1] * ka + b[1] * kb], n = Math.hypot(...v) || 1; return [v[0] / n, v[1] / n]; };

// ================================================================== the cast of the hooks (clips 15, 17: the same figures, made as they made them)
const fig = (id, name, k = null) => K.makeFigure(id, k, { name });
const [boy, leader, emperor, bram, vex, m3, sergeant] = await Promise.all([
  fig('archer', 'boy'), fig('endWalker', 'leader'), fig('emperor', 'emperor'), fig('bram', 'bram'), fig('vexAhl', 'vex'), fig('guardSword', 'man3', 4), fig('guardSword', 'sergeant', 5)]);
const cast = [boy, leader, emperor, bram, vex, m3, sergeant];
const story = { id: 'broken-blocks-1-clip00', title: '破碎方块纪元', englishTitle: 'The Age of Broken Blocks', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: S.gate + .8, duration: END, fps: FPS, lines: LINES, labels: [] };
const director = await createDirector({ story, stage, cast, audioDir: 'cinema-broken-g4' });
const act = (f, w, t, q = {}) => director.act(f, { y: GY, phase: 0, stride: 0, ...w }, t, q);
// the clips' own props: the Praetorians' swords and boards, Vex-Ahl's long blade in the left hand (clip 17), the emperor's laurel crooked (clip 15)
const STEEL = { metalness: .26, roughness: .62 };
const tipOf = (prop, len) => { const o = new T.Object3D(); o.position.y = len; prop.add(o); return o; };
for (const g of [m3, sergeant]) { const w = g.props.sword; g.props.weapon = w; g.props.tip = tipOf(w, .98); A.gripAtGuard?.(w); wristFists(g); }
{ if (vex.props.sword) { vex.props.sword.parent?.remove(vex.props.sword); delete vex.props.sword; }
  const w = await createMinecraftSword(vex.handL, 'netherite_sword', { length: 1.38, depth: .082, metalness: .45, roughness: .28 }); vex.props.weapon = w; vex.props.sword = w; vex.props.tip = tipOf(w, 1.38); A.gripAtGuard?.(w, { gap: .2 }); wristFists(vex); }
if (emperor.props.crown) { emperor.props.crown.rotation.z += .28; emperor.props.crown.position.x += .03; }

// ================================================================== P.5 the sweep and P.6 the shield (clip 17's FX, SWEEP and DUEL, played at clip 17's time)
const FX = makeFights({ GY, pose: (f, w, t, q) => act(f, w, t, q) });
const LOCKM = [M(31.0, 71.0), M(31.85, 71.0)], SW_T0 = T17.E.LOCK + .15, SW_F1 = Math.round((T17.E.SWEEP - SW_T0) * FPS);
const SWEEP = FX.sweepTwoBoards({ r: vex, q1: m3, q2: sergeant, M1: LOCKM[0], M2: LOCKM[1], u: SOUTHV, t0: SW_T0, f1: SW_F1, f2: SW_F1 + Math.round((T17.E.BACKSWING - T17.E.SWEEP) * FPS), lockF: 9, until: T17.S.alone, seed: 7,
  dirs: [mix(NORTHV, 1, WESTV, .1), mix(NORTHV, .95, EASTV, .3)] });
const OD = M(30.2, 69.9), DN = [-EASTV[1], EASTV[0]];
const DUEL = makeDuel({ q: bram, r: vex, GY, pose: (f, w, t, q) => act(f, w, t, q), O: OD, u: EASTV, t0: T17.S.alone, DF: T17.DF, V0: { x: SWEEP.V2.x, z: SWEEP.V2.z }, endT: T17.END });
const T_BREAK = DUEL.TBREAK, BREAK_AT = DUEL.blows.find(b => b.f === T17.DF.O).point;
sets.board.set({ t0: T_BREAK, at: BREAK_AT, dir: [-.4 * EASTV[0], -.4 * EASTV[1]], up: 2.6, spread: 2.2, ground: GY });
const HB = [...SWEEP.blows.map(b => ({ ...b, draw: s => SWEEP.draw(s) })), ...DUEL.blows];
const BURSTS = HB.filter(b => b.on === 'blade' || b.stopped && b.on === 'body' || b.on === 'board' && b.at >= T17.S.alone)
  .flatMap((b, i) => (b.stopped && b.on === 'body' ? [0, 1, 2].map(k => ({ t: b.at, at: b.point, seed: 40 + 3 * i + k, size: 2.2 })) : [{ t: b.at, at: b.point, seed: i + 1 }]));
const SMEAR = new Map(), smearOf = f => { if (!SMEAR.has(f)) SMEAR.set(f, SF.createSweep(scene, { color: f === bram || f === m3 || f === sergeant ? 0xdfefff : 0xcdb8ff })); return SMEAR.get(f); };
const edgeOf = f => { const w = f.props.weapon, len = f.props.tip.position.y; return [w.localToWorld(V(0, len * .22, 0)), w.localToWorld(V(0, len, 0))]; };
const hideSmears = () => { for (const sw of SMEAR.values()) sw.hide(); };
function smearsBefore(s, t) {
  const live = HB.filter(b => b.kind === 'cut' && s > b.at - 3.5 * F && s < b.at + (b.on === 'air' || b.on === 'body' && !b.stopped || b.on === 'board' && b.weight >= 3 && b.at < T17.S.alone ? 4.5 : 1.5) * F);
  for (const b of live) { const samples = []; for (let i = 8; i >= 1; i--) { b.draw(s - i * F / 4, t); b.by.updateMatrixWorld(true); samples.push(edgeOf(b.by)); } b.pending = samples; }
  return live;
}
function smearsShow(live) {
  for (const [f, sw] of SMEAR) if (!live.some(b => b.by === f)) sw.hide();
  for (const b of live) { if (!b.by.visible) continue; b.by.updateMatrixWorld(true); smearOf(b.by).show([...b.pending, edgeOf(b.by)], { strength: b.weight >= 3 ? 1.25 : 1 }); }
}

// ================================================================== P.2 the boy (clip 15's archery kit and archerShot, the shot at the leading End-Walker)
const [OX] = at('citadel', 0, 0, 0);
const sideOn = (from, to) => Math.atan2(to[1] - from.z, -(to[0] - from.x));
const STANCE = { footL: [-.2, .03, 0], footR: [.2, -.03, 0], hips: [0, 0, .04] };
function standBody(f, mark, toward_, seed, gy = GYW) {
  const R = A.resolve(f, { x: mark.x, z: mark.z, yaw: sideOn(mark, toward_), y: gy }, STANCE);
  return s => ({ ...R.q, x: R.x, z: R.z, yaw: R.yaw, y: gy, lean: .012 * Math.sin(s * 1.7 + seed), tilt: .012 * Math.sin(s * 1.3 + seed * 2.1), spine: -.012 * Math.sin(s * 2.3 + seed * 3.3) });
}
const { TM } = T15;
const boyArch = boy.userData.archer, BOY = { x: W(-10.5, 77.35)[0], z: W(-10.5, 77.35)[1] };
const LX = -20.0, LZ = 89.0, LV = 5.6, HIT_S = TM.release + TM.flight;
const boyBody = standBody(boy, BOY, W(LX, LZ), 3);
const boyTake = T15.E.NOCK + .5, boyNock = boyArch.shots([{ release: 1e3, target: P(LX, PLAIN + 1.5, LZ), bodyAt: boyBody,
  beats: { take: 6, grasp: 3, nock: 8, hold: 10, set: Math.round((1e3 - boyTake) * FPS) - (10 + AR.SHOT.draw - AR.SHOT.overlap + AR.SHOT.raise + 8 + 3 + 6) } }]);
scene.add(boyNock.list[0].mesh);
const leadRoute = route([[HIT_S - 8, ...W(LX - .6, LZ + LV * 8)], [HIT_S, ...W(LX, LZ)]], { leg: leader });
const hitsOnLeader = [{ t: HIT_S, dir: [0, -1], w: 1.2, side: .2 }];
function leaderAt(b, t = b) {
  if (b < HIT_S) { const w = leadRoute(b), st = AR.stagger(hitsOnLeader, b, { facing: 0 }); act(leader, w, t, { y: PLAIN, ...A.runStyle(w, { carry: 'weapon' }), lean: .42 + st.lean }); return; }
  const u = b - HIT_S, slide = 1.5 * (1 - Math.exp(-u / .22)), kneel = clamp(u / .32), fall = clamp((u - .26) / .42), keys = AR.fallForward(kneel, fall, leader), [x, z] = W(LX, LZ - slide);
  act(leader, { x, z, yaw: 0, phase: 0, stride: 0 }, t, { ...keys, y: PLAIN + (keys.yLift ?? 0) });
}
leaderAt(HIT_S - F); leader.updateMatrixWorld(true);
const depthOf = f => f.spec?.torso?.size?.[2] ?? .3;
const AIM = leader.chest.localToWorld(V(.04, .3, -depthOf(leader) / 2 - .03));
const SEQ = archerShot({ archer: boy, base: { x: BOY.x, z: BOY.z }, target: leader, aim: AIM, times: TM, side: -1,
  shooter: boyArch.shooter({ body: boyBody, then: 'lower', stick: { ...AR.bodyBox(leader, 'chest', { armour: .03 }), poseAt: sc => leaderAt(sc), sink: .1 }, sink: .14, clear: .3 }) });
SEQ.loose.shots.solveAll();
scene.add(SEQ.arrow); if (SEQ.streak) scene.add(SEQ.streak);
const clock15 = t => SEQ.clock(t);
const boyScene = c => { boy.visible = true; leaderAt(clock15(c), c); boyNock.hideArrows(); SEQ.directAt(c); }; // (clip 15's order: the leader first, the arrow stuck in him after)

// ================================================================== P.3 fire out of the sky (clip 15's arrows: AR.flightArc, the flame on each, onto the burning roofs of the avenue)
const NEGZ = V(0, 0, -1), UP = V(0, 1, 0), looseA = [];
function arrowOf({ from, to, release, speed = 46, time = null, arc = 'low', flame = false }) {
  const mesh = AR.makeWarArrow({ glow: flame ? 1 : 0 }); scene.add(mesh); mesh.visible = false;
  const fl = AR.flightArc({ from, to, release, speed, time, arc }), o = { mesh, fl, to, release, flame: flame ? unlit(fire(scene, [0, 0, 0], { size: typeof flame === 'number' ? flame : .2, light: 0 })) : null };
  if (o.flame) { scene.remove(o.flame); mesh.add(o.flame); o.flame.position.set(0, 0, -.42); }
  looseA.push(o); return o;
}
const ROOF_PTS = [[.5, 15.95, 63.5], [16.5, 16.95, 63.5], [18.5, 15.95, 64.5], [2.5, 14.95, 64.5], [14.5, 15.95, 64.5], [-1.5, 14.95, 64.4]];
for (let n = 0; n < 12; n++) { const rel = S.fire - 1.9 + .17 * n + .1 * hash(n, 3), x = -2 + 20 * hash(n, 4), p = ROOF_PTS[n % 6];
  arrowOf({ from: P(x, PLAIN + 1.55, 101 + 2 * hash(n, 5)), to: P(p[0] + .8 * (hash(n, 14) - .5), p[1], p[2] + .6 * (hash(n, 16) - .5)), release: rel, time: 2.1, arc: 'high', flame: .32 }); }
// (clip 15's emperor shot: "arrows hiss past", three fire arrows across the picture behind him, from the plain into the city)
for (let n = 0; n < 3; n++) { const t0 = S.emperor + .12 + .45 * n, y = WALK + 2.7 + .5 * n, z = 74.6 - .7 * n; arrowOf({ from: P(17 - 2 * n, y, z + 3), to: P(46, WALK - 3, 62 - 3 * n), release: t0, speed: 24, arc: 'low', flame: .26 }); }
function arrowsAt(t, on) {
  for (const o of looseA) {
    if (!on || t < o.release) { o.mesh.visible = false; continue; }
    const e = o.fl.at(t); o.mesh.visible = !e.done; if (e.done) continue;
    AR.placeArrow(o.mesh, e.pos, e.dir); if (o.flame) { o.flame.quaternion.copy(o.mesh.quaternion).invert(); o.flame.userData.update?.(t, 1); }
  }
}

// ================================================================== P.4 the emperor's cry (clip 15's gatehouse: his hands on the parapet)
const IMP = { x: W(28.3, 77.5)[0], z: W(28.3, 77.5)[1] }, pE = G.perform(emperor);
const holdOn = (side, pt, n = 90) => ({ [side]: [{ f: 0, rest: true }, { f: 7, world: pt, ease: 'out' }, { f: n, world: pt }], marks: { on: 7 }, frames: n });
pE.add(T15.S.emperor - .35, holdOn('L', P(27.85, 15.06, 78.12))); pE.add(T15.S.emperor - .3, holdOn('R', P(28.75, 15.06, 78.12)));
function emperorAt(c15, t) { const r = A.resolve(emperor, { x: IMP.x, z: IMP.z, yaw: PI, y: GYW }, { lean: .16, headPitch: .12, tilt: .04 }); act(emperor, { ...r, y: GYW }, t, pE.pose(c15, r, r.q)); }

// ================================================================== time: a hook's source (the clip's own film time) at the shot's start
const SRC = { boyDraw: TM.release - .63, boyHit: TM.hit - .1, emperor: T15.S.emperor, sweep: T17.E.SWEEP - .45, shatter: T_BREAK - .5 };
const shotAt = t => SHOTS.findLast(s => t >= s.at - 1e-6) ?? SHOTS[0];
const srcT = (t, name) => t - S[name] + SRC[name];

// ================================================================== the faces (facial-acting: clip 15's and 17's beats for these moments, at this clip's times)
const actors = { boy, emperor, bram, sergeant, man3: m3 };
const face = faceScript({ cast: actors, duration: END, cuts: SHOTS.slice(1).map(s => s.at),
  opening: { boy: 'fear', emperor: 'alarm', bram: 'resolve', sergeant: 'resolve', man3: 'fear' },
  beats: [
    { who: 'boy', t: S.boyDraw, emotion: 'fury', amount: .75 }, { who: 'boy', t: S.boyHit + .15, emotion: 'surprise', amount: .6 },
    { who: 'emperor', t: S.emperor + .05, emotion: 'alarm', amount: 1, blink: false },
    { who: 'sergeant', t: S.sweep - .05, emotion: 'shout', amount: 1 }, { who: 'man3', t: S.sweep, emotion: 'fear', amount: .85 },
    { who: 'bram', t: S.shatter + .1, emotion: 'shout', amount: .9 }, { who: 'bram', t: S.shatter + .5, emotion: 'pain', amount: .7 },
  ],
  lines: LINES.filter(l => l.face).map(l => ({ ...l, emotion: 'alarm', amount: .9, after: 'alarm' })) });
const applyFaces = (t, names) => { for (const n of names) actors[n].updateMatrixWorld(true); face.apply(t, names, { headShare: .2 }); };

// ================================================================== the scene of each shot
function siege(t) {
  const name = shotAt(t).name;
  sets.gate.update(name === 'gate' ? BURST(t) : B4 + 3, BLOWS);          // (clip 16's burst; the leaves as they lie after it in the later hooks)
  sets.ram.frame.visible = ['sweep', 'shatter'].includes(name);   // (clip 16's ram has rolled on through the gap after the burst)
  sets.gems.update(t, false); sets.chips.update(t, false);
  const c17 = name === 'sweep' || name === 'shatter' ? srcT(t, name) : null;
  sets.board.update(c17 ?? 0, name === 'shatter' && c17 >= T_BREAK); sets.sparks.update(c17 ?? 0, c17 == null ? [] : BURSTS);
  arrowsAt(t, name === 'fire' || name === 'emperor');
  if (name === 'boyDraw' || name === 'boyHit') { boyScene(srcT(t, name)); applyFaces(t, ['boy']); }
  if (name === 'emperor') { emperorAt(srcT(t, name), t); applyFaces(t, ['emperor']); }
  if (c17 != null) {
    const live = smearsBefore(c17, c17);
    if (bram.props.shield) bram.props.shield.visible = name === 'shatter' ? c17 < T_BREAK : true;
    if (name === 'sweep') { SWEEP.draw(c17, [m3, sergeant]); SWEEP.draw(c17, [vex]); applyFaces(t, ['sergeant', 'man3']); }
    else { DUEL.draw(c17, c17); applyFaces(t, ['bram']); }
    smearsShow(live);
  } else hideSmears();
}
const directors = { logo: t => logo.update(t), siege };

// ================================================================== the lenses (each the source clip's own)
const deep = c => Camera.deepLens(c, c.pos.distanceTo(c.look), 8);
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };
const eyesOf = f => () => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .3, -.12)); };
const BURST_A = { pos: P(25.8, 6.8, 67.5), look: P(29.8, 5.4, 77.8), fov: 52 };                 // (clip 16's burst: from inside the passage, the leaves coming at the lens)
const burstCam = t => { const u = ease(B4 + .9, B4 + 1.5, t); return { pos: BURST_A.pos.clone(), look: BURST_A.look.clone().lerp(P(29.6, 5.0, 76.0), u), fov: BURST_A.fov }; };
const seqCam = id => { const s = SEQ.shots.find(x => x.id === id); return (t, name) => s.cam(srcT(t, name), clamp((srcT(t, name) - s.at) / ((s.frames ?? 30) / FPS))); };
const framedEmp = (() => { const cam = pushInC(framedShot({ pose: c15 => emperorAt(c15, c15 - SRC.emperor + S.emperor), subject: emperor, keys: [{ t: T15.S.emperor + .3, side: 'front', size: 1.2, height: 'chest' }] }), { from: T15.S.emperor, rate: .05 });
  return (t, k) => Camera.fewSharp(cam(srcT(t, 'emperor'), k), [eyesOf(emperor)()], { behind: 3, min: 1.6 }); })();
const skyFire = Camera.flight([{ t: S.fire, pos: at('citadel', 10, PLAIN + 6.5, 128), look: at('citadel', 10, 15, 70), fov: 46 }, { t: S.fire + 1.1, pos: at('citadel', 10, PLAIN + 6.2, 126.5), look: at('citadel', 10, 15.4, 70), fov: 44 }]);
const fixedC = (pos, look, fov, rate, from) => pushIn(() => ({ pos: P(...pos), look: P(...look), fov }), { from, rate });
const sweepCam = fixedC([25.9, 5.4, 73.1], [31.3, 5.6, 72.8], 48, .05, SRC.sweep);
const pairD = pairCam(t => DUEL.where(t), EASTV, DN, GY);
const overCam = twoSharp(pairD({ az: -18, d: 6.9, h: .95, up: 1.95, fov: 50, turn: 4, push: .3 }, SRC.shatter - .1), bram, vex);
const kOf = (t, name) => clamp((t - S[name]) / (SHOTS.find(s => s.name === name).end - S[name]));
const still = (pos, look, fov) => () => ({ pos, look, fov });
const CAMS = {
  gate: burstCam,
  boyDraw: (t, k) => seqCam('draw')(t, 'boyDraw'), boyHit: (t, k) => seqCam('hit')(t, 'boyHit'),
  fire: t => skyFire(t), emperor: (t, k) => framedEmp(t, kOf(t, 'emperor')),
  sweep: (t, k) => sweepCam(srcT(t, 'sweep'), kOf(t, 'sweep')), shatter: (t, k) => overCam(srcT(t, 'shatter'), kOf(t, 'shatter')),
  black: still(P(25, 12, 60), P(29.5, 12, 80), 45), title: still(P(25, 12, 60), P(29.5, 12, 80), 45),
};
const shots = SHOTS.map(shot => shot.name === 'logo'
  ? { ...shot, cam: t => logo.cameraAt(t - S.logo), lens: { focus: 12.0, aperture: 0.015 } }
  : { ...shot, cam: (t, k) => { const o = CAMS[shot.name](t, k); return o.lens ? o : deep(o); } });

// ================================================================== black, then the title card (P.7)
function overlay(ink, t) {
  if (t >= S.black) { const a = clamp((t - S.black) / .25); ink.save(); ink.globalAlpha = a; ink.fillStyle = '#000'; ink.fillRect(0, 0, 1280, 720); ink.restore(); }
  const at0 = E.CARD, len = E.CARD_LEN; if (t < at0 || t > at0 + len + .02) return;
  const k = clamp(Math.min((t - at0) / .6, (at0 + len - t) / .5)); ink.save(); ink.globalAlpha = k; ink.textAlign = 'center'; ink.textBaseline = 'alphabetic'; ink.fillStyle = '#f3e7c8'; ink.shadowColor = 'rgba(0,0,0,.6)'; ink.shadowBlur = 6;
  const SER = (px, it = false) => `${it ? 'italic ' : ''}${px}px Georgia, "Times New Roman", serif`, CJK = px => `${px}px "Microsoft YaHei", "PingFang SC", sans-serif`;
  ink.font = SER(64, true); ink.fillText('The Age of Broken Blocks', 640, 290);
  ink.font = SER(30); ink.fillText('Episode 1 · Ashes of the Oath', 640, 350);
  ink.font = CJK(34); ink.fillText('破碎方块纪元 · 第一集 · 誓言之烬', 640, 418);
  ink.font = SER(22); ink.fillText('Based on real history of ancient China', 640, 480); ink.font = CJK(20); ink.fillText('取材自中国古代的真实历史', 640, 514);
  ink.restore();
}

compactCast(cast, { skipHidden: true });
const SOUND = makeSound({ boy: { draw: S.boyDraw + .05, release: S.boyDraw + .63, hit: S.boyHit + (TM.hit - SRC.boyHit) }, sweepHit: S.sweep + .45, shatterHit: S.shatter + (T_BREAK - SRC.shatter) });
const soundtrack = async (opts = {}) => {
  const out = await mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 100, ...MIX, ...opts });
  const lg = await studioLogoSoundtrack(4.0); // (the skill's own soundtrack, over the logo's 4 s and its 0.25 s tail)
  for (let c = 0; c < Math.min(out.buffer.numberOfChannels, lg.buffer.numberOfChannels); c++) { const o = out.buffer.getChannelData(c), l = lg.buffer.getChannelData(c); for (let i = 0; i < l.length && i < o.length; i++) o[i] += l[i]; }
  return out;
};
await director.mount({ shots, directors, reset: () => { logo.update(0); hideSmears(); }, light: (site, t) => sets.light(site, t), grade: () => 'none', soundtrack, wavBase64, overlay });
Object.assign(window.pilot, { cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS, debug: { stage, sets, logo, SRC, T_BREAK } });
