import '../../../cineCanvas.js';
import * as T from 'three';
import { BLOCKS } from '../../../../blocks.js';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { route, timed } from '../../../cineGait.js';
import * as Camera from '../../../cineCrowdShots.js';
import { frameFor, pushIn, shotKind, twoSharp } from '../../../cineShots.js';
import { faceScript } from '../../../cineFaceAct.js';
import * as A from '../../../cineActing.js';
import * as SF from '../../../cineSwordFight.js';
import { wristFists, carryHeld } from '../../../ironFigure.js';
import { createMinecraftSword } from '../../../minecraftWeapons.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { makeSets, FLOOR, BENCH } from './clip18/sets.js';
import { E, END, FPS, FRAMES, LINES, S, SHOTS } from './clip18/timeline.js';
import { MIX, makeSound } from './clip18/sound.js';
export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX };

// Clip 18 (VII.23-VII.29, "The summit"), the speed process, 2026-12-08 (B-53: Gemini Neon's version discarded, made again). Every moment is its
// skill's: the lenses are camera-shots' (frameFor and shotKind('lowHero'), twoSharp, fewSharp, a pushIn on every hold), the faces facial-acting's
// (faceScript), the bodies body-acting's (route walks, collapse 'knees', a living idle), the raised blade sword-fight's kit, the blink clip 15's,
// the crown the game's drop (entities.js spawnDroppedItem: its gravity, its stop on the stone, without the spin), the light the natural look
// by the beacon's fire and the burning city (clip 15's summit set).
const sets = await makeSets();
const { stage, scene, at } = sets;
const { PI } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = (x, y, z) => V(...at(x, y, z));
const W = (x, z) => { const [wx, , wz] = at(x, 4, z); return [wx, wz]; };
const FY = at(0, FLOOR, 0)[1], RY = at(0, FLOOR + 1, 0)[1]; // (the platform's floor; the ring's top, where Pell stands)
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = (a, b, t) => T.MathUtils.smoothstep(t, a, b), lerp = (a, b, k) => a + (b - a) * k;
const TREE = new Set(Object.entries(BLOCKS).filter(([n]) => /LEAVES|LOG$|WOOD$|VINE|MOSS_CARPET/.test(n)).map(([, v]) => v)); // (a pine is not the ground: the land under a world point is the mountain's own blocks)
const GW = (wx, wz) => { const x = Math.floor(wx), z = Math.floor(wz); let y = stage.world.getHighestSolidY(x, z); while (y > 1 && TREE.has(stage.world.getVoxel(x, y, z))) y--; return y + 1; };
const GL = (x, z) => GW(...W(x, z)); // (the same, in the place's coordinates)
const yawTo = (from, to) => Math.atan2(-(to[0] - from[0]), -(to[1] - from[1]));

// ================================================================== the cast (cast.html's figures, made as the film makes them)
const fig = (id, name, k = null) => K.makeFigure(id, k, { name });
const [emperor, valen, selene, pell, vex, ...walkers] = await Promise.all([
  fig('emperor', 'emperor'), fig('princeValen', 'valen'), fig('consort', 'selene'), fig('pell', 'pell'), fig('vexAhl', 'vex'),
  ...[1, 2, 3, 4, 5, 6].map(i => fig('endWalker', 'walker' + i, i)),
]);
const [w1, w2, w3, w4, w5, w6] = walkers, cast = [emperor, valen, selene, pell, vex, ...walkers];
K.robeWalking(selene); // (guideline 16: a long dress walks by robeWalk)
const story = { id: 'broken-blocks-1-clip18', title: '烽火台顶', englishTitle: 'The Summit',
  noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0, posterTime: S.crown + 1.8, duration: END, fps: FPS, lines: LINES, labels: [] };
const director = await createDirector({ story, stage, cast, audioDir: 'cinema-broken-g4' });
K.keepHeldClear(stage, cast); // (2026-12-11, HELD fix: the emperor's sceptre at 8.43 s and Vex's weapon at 30.23 and 50.53 s lay 3 cm or more in the stone: what a figure holds is turned out of it, common.js keepHeldClear)
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q); // (the director reads a body's height from its pose keys, not its walk)

// the blades as clips 15 and 17 arm them: the End-Walkers' black blades in the LEFT hand, Vex-Ahl's long one
const STEEL = { metalness: .26, roughness: .62 };
const tipOf = (prop, len) => { const o = new T.Object3D(); o.position.y = len; prop.add(o); return o; };
async function leftBlade(f, len, depth, mat) {
  if (f.props.sword) { f.props.sword.parent?.remove(f.props.sword); delete f.props.sword; }
  const w = await createMinecraftSword(f.handL, 'netherite_sword', { length: len, depth, ...mat }); f.props.weapon = w; f.props.sword = w; f.props.tip = tipOf(w, len); A.gripAtGuard?.(w); wristFists(f);
}
for (const w of walkers) await leftBlade(w, 1.12, .068, STEEL);
await leftBlade(vex, 1.38, .082, { metalness: .45, roughness: .28 });
for (const k of ['torch', 'lantern']) if (pell.props[k]) pell.props[k].visible = false; // (his torch lit the beacon in VII.11)
const KV = SF.swordKit(vex, { hand: 'L' }), CUT = KV.cut('overhead', { tall: .8 }); // (the sword-fight kit's overhead cut: its wind-up is the raised blade)
const upper = p => { const { footL, footR, hips, x, z, yaw, phase, stride, ...rest } = p; return rest; };
const REST = A.addPose(A.POSES.restStand, { lean: .05, spine: .05, headPitch: .03 });
const live = (seed, base = REST, energy = .06) => { const i = A.idle(seed, { base, energy, kinds: ['adjust', 'glance'] }); return t => upper(i(t)); };
const idle = { emperor: live(11), valen: live(12), selene: live(13, REST, .025), pell: live(14), vex: t => upper(A.posesFor(vex).ready), walkers: walkers.map((w, i) => live(20 + i, A.posesFor(w).ready, .04)) };
const M = (x, z, yaw, y = FY) => ({ ...(([wx, wz]) => ({ x: wx, z: wz }))(W(x, z)), yaw, y });
const stand = (f, m, t, q, extra = {}) => act(f, { x: m.x, z: m.z, yaw: m.yaw, y: m.y }, t, { ...q(t), ...extra });
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };

// ================================================================== the platform's marks (the beacon's 3 x 3 ring at (-81.5, -81.5), floor 44, its lanes 1-2 m wide; the stairs on the east, x -77)
const EK = M(-79.6, -83.4, -2.0), VAK = M(-80.95, -83.95, -1.95), VA = M(-80.95, -83.95, PI), SEK = M(-82.45, -83.95, -2.23), SE = M(-82.45, -83.95, -2.46), PE = M(-80.45, -82.3, -.66, RY);
const STEPPED = M(-79.55, -82.55, PI), VEX_AT = M(-79.5, -80.35, 0);
const RING_AT = [[-83.7, -81.6], [-83.6, -79.7], [-82.0, -79.6], [-84.0, -80.6], [-80.7, -79.6]];
const RING = RING_AT.map(([x, z], i) => ({ ...M(x, z, yawTo(W(x, z), W(-79.55, -82.6))), f: [w1, w2, w3, w4, w5][i], t0: E.BLINK[i] }));
const BENCH_W = M(BENCH.x, BENCH.z, -PI / 2 - .55);

// ================================================================== VII.23 the climb: the emperor, Valen at his side, Selene behind; the End-Walkers far below on the path
// the mountain is pines: the one lane clear of them runs along its north shoulder (z -87, from the west, y 28 to 36) to the stairs' foot (x -77, y 36), the stairs climbing south to the platform (y 44)
const EMP = [[-97, -87.2], [-92, -87.2], [-85, -87.2], [-80.8, -87.0], [-77.8, -86.2], [-77.4, -83.4], [-77.4, -77.9]];
const VAL = [[-99, -86.4], [-92, -86.4], [-85, -86.4], [-80.8, -86.3], [-77.0, -85.4], [-76.65, -83.4], [-76.65, -77.9]];
const T0 = S.climb - 1.6, T1 = S.top + 2.2;
const empR = route(timed(T0, T1, EMP.map(p => W(...p))), { leg: emperor });
const valR = route(timed(T0, T1, VAL.map(p => W(...p))), { leg: valen });
const selR = route(timed(T0 - .4, T1 + 1.0, [[-100.2, -87.0], ...EMP.map(([x, z]) => [x, z + .1])].map(p => W(...p))), { leg: selene });
const WPATH = [[-100, -87.4], [-94, -87.4], [-88, -87.4], [-83, -87.4]];
const walkR = [0, 1, 2].map(i => route(timed(S.eyes - 2.2 + .7 * i, S.eyes + 3.2 + .7 * i, WPATH.map(([x, z]) => W(x - i * .3, z + (i - 1) * 1.0))), { leg: walkers[i] }));
const ySm = (r, t, span = 1.6) => { let s = 0; for (let i = -4; i <= 4; i++) { const u = t + i * span / 8; s += Math.max(...[-.3, 0, .3].map(d => { const p = r.place(u + d); return GW(p.x, p.z); })); } return s / 9 + .1; }; // (the blocky slope: the upper envelope of the ground, smoothed over 1.6 s: no foot steps 1 m at a frame and none sinks into a riser)
function trio(t, who = ['emperor', 'valen', 'selene']) {
  for (const [name, f, r] of [['emperor', emperor, empR], ['valen', valen, valR], ['selene', selene, selR]]) {
    if (!who.includes(name)) continue; const w = r(t);
    act(f, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase, stride: w.stride, y: ySm(r, t) }, t, { ...A.runStyle(w, {}), lean: (name === 'selene' ? .1 : .2) + (A.runStyle(w, {}).lean ?? 0), headPitch: -.05 });
  }
}
function pursuers(t) {
  walkR.forEach((r, i) => { const w = r(t), f = walkers[i]; if (t < S.eyes - .2 || t > S.eyes + 2.7) return; act(f, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase, stride: w.stride, y: ySm(r, t) }, t, { ...A.runStyle(w, {}), lean: .14 + (A.runStyle(w, {}).lean ?? 0) }); });
}

// ================================================================== VII.24-VII.25 the knees (body-acting's collapse 'knees', he stays), the others standing by
const KNEEL = A.collapse(emperor, { at: E.KNEEL, kind: 'knees', stay: true, from: A.addPose(REST, { lean: .08, headPitch: -.05 }), mark: { x: EK.x, z: EK.z, yaw: EK.yaw }, ground: FY });
function emperorKneels(t) { const r = A.resolve(emperor, { y: FY }, KNEEL(t)), up = ease(E.KNEEL + .45, E.KNEEL + 1.4, t); act(emperor, r, t, { ...r.q, headPitch: lerp(r.q.headPitch ?? 0, -.3, up), lean: lerp(r.q.lean ?? 0, (r.q.lean ?? 0) * .5, up) }); } // (down on his knees, then his head comes up: he stares out at the roads)

// ================================================================== VII.26 the blinks (clip 15's: the game's enderman teleport particles), the ring, the brave step, the raised blade
const blinkAt = m => V(m.x, m.y + 1.4, m.z);
const blinks = [...RING.map(m => ({ at: blinkAt(m), t0: m.t0 })), ...RING.map((m, i) => ({ at: blinkAt(m), t0: E.OUT + .3 * i }))];
const ringStand = (m, t, out) => { const i = RING.indexOf(m); if (t < m.t0 + .12 || (out && t >= E.OUT + .3 * i + .12)) return; act(m.f, { x: m.x, z: m.z, yaw: m.yaw, y: FY }, t, { ...idle.walkers[i](t), lean: .1 }); };
const stepIn = route([[S.ring - 1, EK.x, EK.z, { yaw: PI }], [E.STEP_IN, EK.x, EK.z, { yaw: PI }], [E.STEP_IN + .85, STEPPED.x, STEPPED.z], [END, STEPPED.x, STEPPED.z, { yaw: PI }]], { leg: emperor, turnTime: .4 });
// Vex-Ahl has one path in time, the same in every shot (B-62, 2026-12-09, the user: he showed up on the summit before he climbed): from below up the steps, then on along the summit from exactly where the climb ends
const VEX_TOP = S.steps + 2.4;
const vexPath = route([[S.steps - 3.0, ...W(-77, -88.3)], [VEX_TOP, ...W(-77, -77.7)], [S.selene + .9, ...W(-79.5, -80.35), { yaw: 0 }], [END, ...W(-79.5, -80.35), { yaw: 0 }]], { leg: vex });
const RAISE_AT = S.blade + .2, RAISE_LEN = 1.6; // (the wind-up: the kit's overhead cut, drawn back slowly and held; the black comes before it falls)
const raised = t => A.blendPose(A.addPose(upper(A.posesFor(vex).ready), { lean: .05 }), upper(CUT.wind), ease(RAISE_AT, RAISE_AT + RAISE_LEN, t), vex);
function summitFigures(t, name) {
  if (name === 'kneel' || name === 'why' || name === 'pell') {
    emperorKneels(t); stand(valen, VAK, t, idle.valen, { lean: .02 }); stand(selene, SEK, t, idle.selene); stand(pell, PE, t, idle.pell, { headPitch: .15 });
  } else if (['ring', 'steps', 'brave', 'selene', 'blade'].includes(name)) {
    const e = stepIn(t);
    act(emperor, { x: e.x, z: e.z, yaw: e.yaw, phase: e.phase, stride: e.stride, y: FY }, t, { ...(e.moving ? A.runStyle(e, {}) : idle.emperor(t)), headPitch: -.03 });
    stand(valen, VA, t, idle.valen, { lean: .03 }); stand(selene, SE, t, idle.selene); stand(pell, PE, t, idle.pell, { headPitch: .1 });
    for (const m of RING) ringStand(m, t);
    { const v = vexPath(t), k = t >= RAISE_AT, y = lerp(ySm(vexPath, t), FY, ease(VEX_TOP - .5, VEX_TOP, t)); act(vex, { x: v.x, z: v.z, yaw: v.yaw, phase: v.phase, stride: v.stride, y }, t, k ? raised(t) : { ...A.runStyle(v, {}), lean: t < VEX_TOP ? .1 : .06 }); }
  }
}

// ================================================================== VII.27 the crown: the game's drop (entities.js spawnDroppedItem: gravity 18 m/s2, a stop on the stone, no spin), simulated once
const CROWN = (() => {
  const g = 18, r = .18, floor = FY + r, start = V(...at(-79.65, FLOOR + 1.9, -83.2)), v = V(.35, 3.5, -.25), p = start.clone(), path = []; // (the game's own pop: 3.5 m/s up, a little aside)
  let land = null;
  for (let i = 0; i <= 600; i++) { const t = i / 240; path.push([t, p.x, p.y, p.z]); if (land === null && t > .1 && p.y <= floor) { land = t; p.y = floor; v.set(0, 0, 0); } if (land !== null) continue; v.y -= g / 240; p.addScaledVector(v, 1 / 240); }
  return { path, land, rest: p.clone(), at: t => { const u = Math.max(0, t - E.CROWN), k = Math.min(path.length - 1, Math.round(u * 240)), q = path[k]; return V(q[1], q[2] - r + .03, q[3]); } };
})();
const crownMesh = (() => { // (the crown on the ground, the emperor's gold: a ring of four bars and five points, .36 m across, as the game would drop it)
  const g = new T.Group(), m = new T.MeshStandardMaterial({ color: 0xe0b030, metalness: .75, roughness: .3, emissive: 0x3a2808, emissiveIntensity: .5 }), box = (w, h, d, x, y, z) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y, z); g.add(b); };
  box(.36, .09, .04, 0, .045, .16); box(.36, .09, .04, 0, .045, -.16); box(.04, .09, .28, .16, .045, 0); box(.04, .09, .28, -.16, .045, 0);
  for (const [x, z] of [[-.16, -.16], [.16, -.16], [-.16, .16], [.16, .16], [0, .16]]) box(.05, .08, .05, x, .13, z);
  g.visible = false; scene.add(g); return g; })();
const CROWN_T = E.CROWN + CROWN.land;
sets.ash.position.set(CROWN.rest.x, FY + .0, CROWN.rest.z);

// ================================================================== VII.28 down the far side: Selene between two End-Walkers, her look back; VII.29: Vex-Ahl passes Pell
const DPATH = [[-84, -87.2], [-88.8, -87.2], [-93.6, -87.2]], DEND = S.passes; // (1.3 m/s: the pace a long dress between two guards can keep with its feet)
const dLane = k => DPATH.map(([x, z]) => [x, z + k * 1.35]);
const dnS = route(timed(S.down - .6, DEND, DPATH.map(p => W(...p))), { leg: selene });
const dnA = route(timed(S.down - .6, DEND, dLane(1).map(p => W(...p))), { leg: w1 }), dnB = route(timed(S.down - .6, DEND, dLane(-1).map(p => W(...p))), { leg: w2 });
const LOOKB = t => ease(E.LOOK, E.LOOK + .55, t) * (1 - ease(S.passes - .9, S.passes - .3, t));
function goingDown(t) {
  for (const [f, r] of [[selene, dnS], [w1, dnA], [w2, dnB]]) { const w = r(t); act(f, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase, stride: w.stride, y: ySm(r, t) }, t, f === selene ? { lean: .03, headYaw: 1.25 * LOOKB(t), twist: .3 * LOOKB(t), headPitch: -.02 } : { lean: .04 }); }
}
const passVex = route([[S.passes - 1.2, ...W(-79.5, -84.3), { yaw: PI }], [S.passes + 2.2, ...W(-79.45, -79.4), { yaw: PI }], [END, ...W(-79.45, -79.4), { yaw: PI }]], { leg: vex });
function passes(t) {
  const v = passVex(t); act(vex, { x: v.x, z: v.z, yaw: v.yaw, phase: v.phase, stride: v.stride, y: FY }, t, { ...A.runStyle(v, {}), lean: .06, headPitch: .0 });
  stand(pell, PE, t, idle.pell, { headPitch: .12, headYaw: .35 * ease(S.passes + .6, S.passes + 1.6, t) });
  for (const m of RING) ringStand(m, t, true);
}
// the next picture: Pell seated on his bench (I-206: clip 5's, his hands on his knees), alone; the chapter's card over him
function benchShot(t) {
  const sit = { x: BENCH_W.x, z: BENCH_W.z, yaw: BENCH_W.yaw }, pose = { ...idle.pell(t), lean: .1, headPitch: .12 };
  const lapL = V(...at(BENCH.x + .02, FLOOR + .64, BENCH.z - .32)), lapR = V(...at(BENCH.x + .02, FLOOR + .64, BENCH.z + .32));
  pose.reachR = [lapR.x, lapR.y, lapR.z, 1]; pose.poleR = [.6, -.8, .3]; pose.reachL = [lapL.x, lapL.y, lapL.z, 1]; pose.poleL = [-.9, .2, -.5];
  const r = A.resolve(pell, sit, pose); act(pell, r, t, { ...r.q, sit: true, seat: at(0, BENCH.seat, 0)[1], y: FY });
}

// ================================================================== faces (facial-acting: the emperor's broken bewilderment, Pell's sorrow, Selene's stillness)
const actors = { emperor, valen, selene, pell };
const BEACON_PT = () => P(-81.5, 47.2, -81.5);
const face = faceScript({ cast: actors, duration: END, cuts: SHOTS.slice(1).map(s => s.at),
  opening: { emperor: 'fear', valen: 'fear', selene: 'alarm', pell: 'grief' },
  beats: [
    { who: 'emperor', t: S.top + 1.0, emotion: 'alarm', amount: .8 },
    { who: 'emperor', t: E.KNEEL - .2, emotion: 'grief', amount: .8, look: () => P(-70, 44.5, -72) },     // on his knees, staring out at the roads and the dark: nothing coming
    { who: 'valen', t: S.kneel, emotion: 'fear', amount: .8, look: () => headOf(emperor) },
    { who: 'selene', t: S.kneel, emotion: 'neutral', amount: 1, look: () => P(-70, 46, -72) },
    { who: 'pell', t: S.kneel, emotion: 'grief', amount: .55, look: () => headOf(emperor) },
    { who: 'emperor', t: S.ring + .15, emotion: 'alarm', amount: .9, look: () => headOf(w1) },
    { who: 'valen', t: S.ring + .15, emotion: 'alarm', amount: 1, look: () => headOf(w4) },
    { who: 'emperor', t: E.STEP_IN - .2, emotion: 'resolve', amount: 1, look: () => headOf(vex) },       // the one brave thing he does in his life
    { who: 'valen', t: E.STEP_IN, emotion: 'fear', amount: 1, look: () => headOf(vex) },
    { who: 'selene', t: S.selene - .1, emotion: 'neutral', amount: 1, look: () => headOf(vex) },          // she stands still: she does not run, and she does not weep
    { who: 'selene', t: E.LOOK, emotion: 'neutral', amount: 1, look: BEACON_PT },                           // her look back: the head leads, the eyes follow
    { who: 'pell', t: S.passes, emotion: 'grief', amount: .7, look: () => headOf(vex) },
    { who: 'pell', t: S.bench, emotion: 'grief', amount: .55 },
  ],
  lines: [
    { ...LINES[1], emotion: 'doubt', amount: .85, after: 'grief' },
    { ...LINES[2], emotion: 'grief', amount: .7, to: 'emperor', react: [{ who: 'emperor', emotion: 'grief', at: 1.0, look: 'pell' }, { who: 'emperor', emotion: 'fear', at: 2.4, look: 'pell' }], after: 'grief' },
  ],
});
function applyFaces(t, names) { const on = names.filter(n => actors[n].visible); for (const n of on) actors[n].updateMatrixWorld(true); face.apply(t, on, { headShare: .2 }); }

// ================================================================== the scene, shot by shot
// the beacon's glow on the slope below it: a warm point light that goes down the lane with the three (a declared source; INVENTIONS)
const slopeGlow = new T.PointLight(0xffa860, 55, 22, 1.6); slopeGlow.visible = false; scene.add(slopeGlow);
const shotAt = t => SHOTS.findLast(s => t >= s.at - 1e-6) ?? SHOTS[0];
const FACES = { climb: ['emperor', 'valen', 'selene'], city: ['emperor', 'valen', 'selene'], top: ['emperor', 'valen', 'selene'], kneel: ['emperor', 'valen', 'selene', 'pell'], why: ['emperor', 'valen', 'selene', 'pell'], pell: ['emperor', 'valen', 'selene', 'pell'],
  ring: ['emperor', 'valen', 'selene', 'pell'], steps: ['emperor', 'valen', 'selene', 'pell'], brave: ['emperor', 'valen', 'selene', 'pell'], selene: ['emperor', 'valen', 'selene', 'pell'], blade: ['emperor', 'valen', 'selene', 'pell'],
  down: ['selene'], lookBack: ['selene'], passes: ['pell'], bench: ['pell'] };
function summit(t) {
  const name = shotAt(t).name;
  sets.roofs(t, [-9, -9, -9]); sets.siteFires(t, sets.sites.map(() => -9)); // (the city burns, far below: clip 15's roofs, all alight)
  slopeGlow.visible = name === 'down' || name === 'lookBack'; if (slopeGlow.visible) { const w = dnS(t); slopeGlow.position.set(w.x + 4.5, ySm(dnS, t) + 4.5, w.z - 1.0); }
  sets.dome.visible = name === 'black'; sets.bench.visible = name === 'bench';
  sets.ash.visible = name === 'crown' || name === 'down'; crownMesh.visible = name === 'crown';
  if (name === 'crown') { crownMesh.position.copy(CROWN.at(t)); crownMesh.rotation.y = .5; }
  if (['climb', 'city', 'top'].includes(name)) trio(t);
  if (name === 'eyes') { pursuers(t); }
  if (['kneel', 'why', 'pell', 'ring', 'steps', 'brave', 'selene', 'blade'].includes(name)) summitFigures(t, name);
  if (name === 'down' || name === 'lookBack') goingDown(t);
  if (name === 'passes') passes(t);
  if (name === 'bench') benchShot(t);
  sets.blinkFx(blinks.filter(b => (name === 'ring' || name === 'steps' || name === 'passes') && Math.abs(t - b.t0) < 2), t);
  applyFaces(t, FACES[name] ?? []);
  if (emperor.visible) carryHeld(emperor, {}); // (the sceptre stands head up in his fist whatever his pose did: ironFigure's 'upright' hold, grips-upright)
}

// ================================================================== the lenses (camera-shots: a move on every hold, focus on the eyes or the few, impactCam on nothing: no blow lands in this clip)
const deep = c => Camera.deepLens(c, c.pos.distanceTo(c.look), 8);
const fixed = (pos, look, fov, rate = .05, from = 0) => pushIn(() => ({ pos: P(...pos), look: P(...look), fov }), { from, rate });
const onHead = (f, pos, fov, rate, from, up = 0) => pushIn(() => ({ pos: P(...pos), look: headOf(f).add(V(0, up, 0)), fov }), { from, rate });
const sharpOn = (cam, f, fstop = 3.2) => (t, k) => { const c = cam(t, k); return { ...c, lens: { fstop, focus: c.pos.distanceTo(headOf(f)) } }; };
const few = (cam, list) => (t, k) => Camera.fewSharp(cam(t, k), list.map(f => (typeof f === 'function' ? f() : headOf(f))), { behind: 6 });
// a face's lens by camera-shots' frameFor (a close-up, a side and a height), made once the figures stand as they do in the shot
const faceCam = (fig, name, t0, o, from, fstop, rate = .05) => { let c = null; return (t, k) => { if (!c) { (POSE[name] ?? (u => summitFigures(u, name)))(t0); const f = frameFor(fig, { ...shotKind('closeUp'), ...o }); c = sharpOn(pushIn(() => ({ pos: f.pos.clone(), look: f.look.clone(), fov: f.fov }), { from, rate }), fig, fstop); (POSE[name] ?? (u => summitFigures(u, name)))(t); applyFaces(t, FACES[name]); } return c(t, k); }; };
const POSE = { lookBack: goingDown }; // (the shots that are not on the platform pose their figures with their own function)
const lazy = make => { let c = null; return (t, k) => (c ??= make())(t, k); };
const hill = (x, z, h) => [x, GL(x, z) + h, z];
const CAMS = {
  // VII.23 (camera-shots: a lens beside the lane; one ahead of them as they run at it; the pursuers' eyes; the stairs from above, between the pines)
  climb: sharpOn(pushIn(() => ({ pos: P(...hill(-85.5, -90.4, 3.8)), look: headOf(emperor).add(V(0, -.1, 0)), fov: 42 }), { from: S.climb, rate: .05 }), emperor, 5),
  city: few(pushIn(() => ({ pos: P(...hill(-76.0, -90.0, 1.2)), look: P(-84.5, 37.0, -87.0), fov: 36 }), { from: S.city, rate: .04 }), [() => headOf(emperor), () => headOf(valen)]),
  eyes: few(pushIn(() => ({ pos: P(...hill(-84.5, -90.6, 3.2)), look: P(-90.5, 33.4, -87.4), fov: 42 }), { from: S.eyes, rate: .05 }), [() => headOf(walkers[0]), () => headOf(walkers[1]), () => headOf(walkers[2])]),
  top: few(pushIn(() => ({ pos: P(-72.0, 47.0, -88.5), look: P(-77.2, 40.6, -82.0), fov: 46 }), { from: S.top, rate: .05 }), [() => headOf(emperor), () => headOf(valen)]),
  // VII.24 (the beacon behind him; he faces out: his face to the lens), the face (FACIAL S1: eyes first), the two-shot (S3's listener's reaction on screen)
  kneel: sharpOn(fixed([-75.2, 45.9, -83.1], [-79.7, 45.5, -83.3], 46, .05, S.kneel), emperor, 4.5),
  why: sharpOn(onHead(emperor, [-77.5, 45.3, -82.0], 30, .06, S.why), emperor, 2.4),
  pell: faceCam(pell, 'pell', S.pell + 1.2, { size: 1.9, side: 'front', height: 'chest' }, S.pell, 2.8, .05),
  // VII.26 (the ring from above and the east; the last steps from the stair's top, low; the step; her stillness; the blade)
  ring: few(fixed([-74.7, 48.3, -80.8], [-81.0, 45.4, -82.0], 52, .03, S.ring), [() => headOf(emperor), () => headOf(w1), () => headOf(w4)]),
  steps: sharpOn(fixed([-70.5, 49.5, -75.0], [-78.0, 43.0, -81.5], 55, .04, S.steps), vex, 6),
  brave: twoSharp(fixed([-74.4, 45.9, -82.0], [-79.6, 45.4, -82.2], 42, .04, S.brave), emperor, valen),
  selene: faceCam(selene, 'selene', S.selene + .8, { size: 1.9, side: 'front', height: 'over' }, S.selene, 2.8, .04),
  blade: twoSharp(fixed([-74.2, 45.5, -81.5], [-79.5, 45.6, -81.5], 46, .04, S.blade), emperor, vex),
  // VII.27 (black: the lens inside a black sphere), then the foot of the beacon, low
  black: () => ({ pos: sets.BLACK.clone(), look: sets.BLACK.clone().add(V(0, 0, -10)), fov: 40 }),
  // VII.28: from below and ahead, looking up at the three coming down with the beacon above; then behind her, as she looks back
  down: few(pushIn(() => ({ pos: P(...hill(-95.8, -87.2, 1.4)), look: P(-89.5, 35.0, -87.2), fov: 40 }), { from: S.down, rate: .04 }), [() => headOf(selene), () => headOf(w1), () => headOf(w2)]),
  lookBack: faceCam(selene, 'lookBack', S.lookBack + 1.4, { size: 1.5, side: 'front', height: 'chest', also: [w1, w2] }, S.lookBack, 3.2, .04), // (ahead of her on the lane, the beacon's pillar behind her: her head turns back toward it)
  // VII.29
  passes: twoSharp(fixed([-77.2, 45.9, -81.6], [-79.8, 46.3, -82.3], 44, .04, S.passes), pell, vex),
  bench: sharpOn(pushIn(() => ({ pos: P(-75.8, 45.0, -80.4), look: headOf(pell).add(V(0, .05, 0)), fov: 32 }), { from: S.bench, rate: .04 }), pell, 3.2),
};
// (the crown's lens focuses on the crown itself, not a face)
CAMS.crown = (() => { const c = fixed([-78.2, 46.7, -81.8], [-79.42, 44.4, -83.37], 36, .03, S.crown); return (t, k) => { const o = c(t, k); return { ...o, lens: { fstop: 3.5, focus: o.pos.distanceTo(CROWN.rest) } }; }; })();
const shots = SHOTS.map(shot => { const c = CAMS[shot.name]; let lift = null; return { ...shot, cam: (t, k) => { const o = c(t, k); if (lift === null) { lift = 0; const p = o.pos; while (lift < 8 && stage.world.getVoxel(Math.floor(p.x), Math.floor(p.y + lift), Math.floor(p.z))) lift++; }
  if (lift) o.pos = o.pos.clone().add(V(0, lift, 0)); return o.lens ? o : deep(o); } }; });

compactCast(cast, { skipHidden: true });
const SOUND = makeSound({ crownLands: CROWN_T, stepIn: E.STEP_IN + .15 });
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 118, ...MIX, ...opts });
await director.mount({
  shots, light: (site, t) => sets.light(site, t), directors: { summit }, soundtrack, wavBase64,
  overlay(ink, t) { K.chapterCard(ink, t, { at: E.CARD, len: END - E.CARD + .3, fade: .35, en: 'VIII · Ashes of the Oath', zh: '八 · 誓言之烬', band: [.055, .265] }); },
  reset() {},
});
K.glareGuard(stage, Object.fromEntries(['kneel', 'why', 'pell', 'ring', 'steps', 'brave', 'selene', 'blade', 'passes', 'bench'].map(n => [n, { exposure: 0.55, beam: 0.15, fire: 0.1, bloom: { threshold: 3 } }]))); // (2026-12-11, the glare fix: the lit beacon's bloom washed Pell's, Selene's and the End-Walkers' faces through the whole clip; common.js glareGuard)
const passable = new Set(['TORCH', 'WALL_TORCH', 'LANTERN', 'IRON_BARS', 'SHORT_GRASS', 'TALL_GRASS', 'WATER', 'DEAD_BUSH', 'SNOW_LAYER'].map(name => BLOCKS[name]).filter(Boolean));
async function checkSolids({ from = 0, to = END, step = .1, times } = {}) {
  const findings = [], list = times ?? Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => from + i * step);
  for (const t of list) {
    window.pilot.renderFrame(t);
    for (const a of cast) {
      if (!a.visible) continue;
      for (const h of [.18, .48, .76].map(k => k * a.height * a.scale.y)) {
        const p3 = [a.position.x, a.position.y + h, a.position.z].map(Math.floor), id = stage.world.getVoxel(...p3);
        if (id && !passable.has(id)) { const through = 'block ' + id + ' [' + p3.join(', ') + ']', last = findings.findLast(f => f.what === a.name && f.through === through);
          if (last && t - last.to < step * 1.5) last.to = t; else findings.push({ what: a.name, through, from: t, to: t }); break; }
      }
    }
    await new Promise(resolve => setTimeout(resolve, 0));
  }
  return findings;
}
Object.assign(window.pilot, { cast, fps: FPS, sound: SOUND, compact: compactPilot(), checkSolids, times: E, shotsList: SHOTS,
  debug: { stage, sets, at, crownMesh, CROWN, CROWN_T, ground: GL, cells: (y, x0 = -90, x1 = -72, z0 = -90, z1 = -72) => { const rows = []; for (let z = z0; z <= z1; z++) { let r = String(z).padStart(4) + ' '; for (let x = x0; x <= x1; x++) { const [wx, , wz] = at(x, 0, z), [, wy] = at(0, y, 0); const id = stage.world.getVoxel(Math.floor(wx), Math.floor(wy), Math.floor(wz)); r += id ? (id % 36).toString(36) : '.'; } rows.push(r); } return rows.join('\n'); } } });
