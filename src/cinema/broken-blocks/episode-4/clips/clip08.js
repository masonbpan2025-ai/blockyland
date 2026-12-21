import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { route, timed } from '../../../cineGait.js';
import * as Camera from '../../../cineCrowdShots.js';
import { pushIn, travelCam } from '../../../cineShots.js';
import { faceScript } from '../../../cineFaceAct.js';
import { createLookRig } from '../../../cineLook.js';
import * as A from '../../../cineActing.js';
import * as R from '../../../cineRide.js';
import * as AR from '../../../cineArchery.js';
import { wristFists } from '../../../ironFigure.js';
import { blockMaterial, blockTex } from '../../../claudeStage.js';
import * as C from '../../../brokenCastGemini4.js';
import { CAST, buildEntry } from '../castIndex.js';
import { jinAssassin } from '../cast.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { makeSets } from './clip08/sets.js';
import { createFights } from './clip08/fight.js';
import { makeRide, LANE_Z } from './clip08/ride.js';
import { E, END, FPS, FRAMES, LINES, S, SHOTS, TAKE } from './clip08/timeline.js';
import { MIX, makeSound } from './clip08/sound.js';
export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX };

// Clip 8 (II.1b, the night garden and the flight, Copper Keep, 655 BC), the speed process, 2026-12-19. Every moment is its skill's: the fight is fight-scenes' II (one against three: episode 3's bors.js on Xavier, three hooded men over the wall,
// every blow the engine's), the fourth's cut at Caspian is body-acting's S14 (the lean back, as the engine's `void`), the gate and the leaves are I-17, the vault and the gallop are horse-riding's S2 `hurry` (clip02/mount.js for four) and S4,
// the arrows are archery's S1/S3, the lenses camera-shots' (travelCam S7, fixed lenses, fewSharp), the light cinematic-look's night (N5, as clip 7). No arm moves but the push of Hugh's two hands on the leaves; every other arm hangs.
const sets = await makeSets();
const { stage, scene, at, F, W2 } = sets;
const { PI } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = (x, y, z) => V(...at(x, y, z));
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => T.MathUtils.smoothstep(x, a, b);
const yawToward = (dx, dz) => Math.atan2(-dx, -dz);                        // (yaw 0 faces -z: forward = -(sin yaw, cos yaw); the west is +PI/2)
const NORTH = 0, WEST = PI / 2;
const [OX, OZ] = W2(0, 0), inv = (wx, wz) => [wx - OX, wz - OZ], WP = (x, z) => { const [a, b] = W2(x, z); return { x: a, z: b }; };

// ================================================================== the cast
const KIT_PROPS = ['sword', 'axe', 'trident', 'dagger', 'daggerL', 'daggerR', 'shield', 'bow', 'spear', 'potion'];
const strip = (f, names) => { for (const k of names) { const p = f.props?.[k]; if (p) { p.parent?.remove(p); delete f.props[k]; } } return f; };
const [caspian, hugh, xavier, jorah] = await Promise.all([['caspianExile', 'caspian'], ['hugh', 'hugh'], ['xavier', 'xavier'], ['jorah', 'jorah']].map(([id, name]) => K.makeFigure(id, { name })));
const assassins = await Promise.all([0, 1, 2, 3].map(async k => { const { figure } = await buildEntry({ ...CAST.find(e => e.id === 'jinAssassin0'), make: () => jinAssassin(k) }); figure.name = 'a' + k; return figure; }));
const [a0, a1, a2, a4] = assassins;
const tipOf = (prop, len) => { const o = new T.Object3D(); o.position.y = len; prop.add(o); return o; };
const arm = g => { const w = g.props.sword; g.props.weapon = w; g.props.tip = tipOf(w, .98); A.gripAtGuard?.(w); wristFists(g); };
for (const g of [xavier, ...assassins]) arm(g);
for (const g of [xavier, ...assassins]) g.props.weapon.traverse(o => { for (const m of [].concat(o.material ?? [])) { if (m?.emissive) m.emissiveIntensity *= .2; if (m?.color) m.color.multiplyScalar(.7); } });   // (steel without a white bloom)
xavier.props.shield.userData.face ??= .185;
caspian.props.sword = C.sword(caspian.handR); caspian.props.sword.rotation.x = -PI / 2; arm(caspian); caspian.props.sword.visible = false;   // (a sword that is never drawn: the engine's fourth cut needs the kit of the man it is cut at; his hands come up empty)
hugh.legL.position.x = -.125; hugh.legR.position.x = .125;   // (his hips are .19 m apart, narrower than the seat plan's .25: no horse seats him; his legs stand 3 cm wider each side)
const cast = [caspian, hugh, xavier, jorah, ...assassins];
for (const f of cast) K.robeWalking(f);
const story = { id: 'broken-blocks-4-clip08', subsEndAtCut: true, title: '破碎方块纪元', englishTitle: 'The Exiled Hegemon \u00b7 The flight', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: S.comeOn + 2, duration: END, fps: FPS, lines: LINES, labels: [] };
const director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const upper = p => { const { footL, footR, hips, x, z, yaw, phase, stride, ...rest } = p; return rest; };
const REST = A.addPose(A.POSES.restStand, { lean: .04, spine: .04, headPitch: .02 });
const live = (seed, base = REST, energy = .05) => { const i = A.idle(seed, { base, energy, kinds: ['adjust', 'glance'] }); return t => upper(i(t)); };
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };

// ================================================================== the marks (copperHall's own coordinates; the fights take world coordinates)
const GARDEN = { caspian: [.1, -15.6], hugh: [-1.2, -16.2], xavier: [1.4, -16.2] };   // (clip 7's; Jorah went to the lane for the horses after the laughter)
const HAp = [3.6, -17.6], HA = WP(...HAp), CAS = WP(...GARDEN.caspian), FROM4 = W2(-2.0, -23.5), AWAY = W2(-11.5, -23.6);
const FROM = [[HAp[0] + 8, -24.6], [HAp[0] + .4, -24.6], [HAp[0] - 8, -24.6]].map(p => W2(...p));   // (the wall's foot, where each lands: its garden side, z -25)
const GATE_X = -.2, JORAH = [1.0, -29.4];
const T_GEND = E.T2 + 216 / 30 + 1.6;
const FX = createFights({ xavier, assassins, caspian, GY: F, act, HA, T2: E.T2, T4: E.FOURTH, CAS, FROM4, FROM, AWAY, T_END: T_GEND, T4_END: S.gate });
const XEND = FX.melee.where(xavier, T_GEND - .1);

// ================================================================== the bodies
const IDLE = { caspian: live(81, A.addPose(REST, { lean: -.05, headPitch: .06 }), .05), hugh: live(82, A.addPose(REST, { lean: .04, tilt: -.02 }), .05), xavier: live(83, REST, .04), jorah: live(84, A.addPose(REST, { lean: .03 }), .05) };
const place = (f, [x, z], yaw, q, t) => { const [wx, wz] = W2(x, z); act(f, { x: wx, z: wz, yaw, y: F }, t, { ...q, y: F }); };
// Xavier steps out in front of them, onto his mark, and draws into his guard (the engine's from the first frame of the fight)
const xHeading = (() => { const d = [FROM[0][0] - HA.x, FROM[0][1] - HA.z]; return yawToward(d[0], d[1]); })();
const T_XW0 = S.wall + 1.2, T_XW1 = S.wall + 2.5;
const xRoute = route([[0, ...W2(...GARDEN.xavier), { yaw: NORTH }], ...timed(T_XW0, T_XW1, [W2(...GARDEN.xavier), [HA.x, HA.z]], { yaw: xHeading })], { leg: xavier });
function xavierAct(t) {
  if (t < T_XW1) { const w = xRoute(Math.max(t, 0)), b = IDLE.xavier(t); act(xavier, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0, y: F }, t, { ...b, y: F }); return; }
  if (t < E.T2) { const k = smooth(T_XW1, E.T2, t), r = A.resolve(xavier, { x: HA.x, z: HA.z, yaw: xHeading, y: F }, A.blendPose(REST, FX.K.x.guard, k, xavier)); act(xavier, r, t, { ...r.q, y: F }); return; }
  if (t < T_GEND - .02) return;   // (the engine's)
  FX.play(xavier, { x: XEND.x, z: XEND.z, yaw: XEND.yaw, ...A.blendPose(FX.K.x.guard, REST, smooth(S.fourth + 1.0, S.fourth + 2.0, t), xavier) }, t);
}
const flinch = (t, a, k = 1) => ({ lean: -.05 * k * smooth(a, a + .25, t), spine: -.03 * k * smooth(a, a + .25, t) });
function gardenAct(name, t) {   // the friends at the wall: they turn to it, caught
  const f = { caspian, hugh }[name], [x, z] = GARDEN[name], b = IDLE[name](t), fl = flinch(t, S.wall + .3, name === 'caspian' ? 1.4 : .7);
  place(f, [x, z], yawToward(-x + (name === 'caspian' ? .6 : 1.0), -25 - z), { ...b, lean: (b.lean ?? 0) + fl.lean, spine: (b.spine ?? 0) + fl.spine }, t);
}
const PUSH = (() => { const p = (side, x) => A.reach(hugh, REST, { side, toward: [x, .12, 1], extend: .95, blade: null }); return { ...REST, ...p('R', .22), ...p('L', -.22) }; })();
const pushK = t => smooth(S.gate + .15, S.gate + .5, t) * (1 - smooth(S.gate + 1.1, S.gate + 1.6, t));
const pushKeys = t => { const k = pushK(t); if (k <= 0) return {}; const q = A.blendPose(REST, PUSH, k, hugh), o = {}; for (const ch of ['armR', 'elbowR', 'wristR', 'armL', 'elbowL', 'wristL']) if (q[ch] !== undefined) o[ch] = q[ch]; return o; };

// ================================================================== the riders (their routes, place coordinates; the horses wait in the lane facing west, the near side to the wall)
const casEnd = FX.pair4.where(S.gate - .02).b, [cex, cez] = inv(casEnd.x, casEnd.z), [xex, xez] = inv(XEND.x, XEND.z);
const HX = { caspian: 3.4, hugh: 5.6, xavier: 7.8, jorah: 10.0 };
const AT = { caspian: S.mount - .3, hugh: S.mount + .4, xavier: S.mount + 1.1, jorah: S.mount + 1.8 };
const stepMat = blockMaterial(await blockTex('stone_bricks.png'));
const SEG = [{ from: S.gallop, to: S.gateArrows, x0: 30, v: 11 }, { from: S.ride1 - .05, to: S.ride2, x0: 20, v: 7 }, { from: S.ride2, to: S.last, x0: 22, v: 7 }, { from: S.last, to: END, x0: 14, v: 5.5 }];
const RIDERS = [
  { name: 'caspian', fig: caspian, coat: 'chestnut', hx: HX.caspian, at: AT.caspian, zOff: LANE_Z - .6, xOff: 0, keys: [[S.gate, cex, cez, { yaw: yawToward(GATE_X - cex, -26 - cez) }], [S.gate + 1.1, GATE_X, -25.3], [S.gate + 1.7, GATE_X, -29.0]] },
  { name: 'hugh', fig: hugh, coat: 'creamy', hx: HX.hugh, at: AT.hugh, zOff: LANE_Z + 1.0, xOff: .6, keys: [[S.after + .1, ...GARDEN.hugh, { yaw: NORTH }], [S.fourth + .9, GATE_X, -24.6], [S.gate - .05, GATE_X, -24.6], [S.gate + .3, GATE_X, -26.15], [S.gate + 1.0, GATE_X, -26.15], [S.gate + 1.9, GATE_X, -29.0]] },
  { name: 'xavier', fig: xavier, coat: 'chestnut', hx: HX.xavier, at: AT.xavier, zOff: LANE_Z, xOff: -4.0, keys: [[S.gate + .7, xex, xez, { yaw: yawToward(GATE_X - xex, -26 - xez) }], [S.gate + 2.0, GATE_X, -25.3], [S.gate + 2.9, GATE_X, -29.0]] },
  { name: 'jorah', fig: jorah, coat: 'white', hx: HX.jorah, at: AT.jorah, zOff: LANE_Z + .9, xOff: -6.5, keys: [[S.gate - 1.5, ...JORAH, { yaw: yawToward(GATE_X - JORAH[0], -26.5 - JORAH[1]) }], [S.mount - .6, ...JORAH], [S.mount + .5, 7.0, -28.9]] },
];
RIDERS.find(r => r.name === 'hugh').arms = pushKeys;
RIDERS.find(r => r.name === 'caspian').extra = t => R.duckKeys(smooth(HISS.t - .5, HISS.t - .15, t) * (1 - smooth(HISS.t + .2, HISS.t + .7, t)), -1);
const HISS = { t: S.gallop + 2.5 };
const segAt = (name, t) => { const it = ride.by[name], sg = [...it.segs].reverse().find(s => t >= s.from - 1e-6) ?? it.segs[0]; return sg.path.sample(t); };
const ride = makeRide({ scene, act, W2, F, riders: RIDERS, segments: SEG, stepMat });
// ================================================================== the wall's guards (archery S1/S3): three of them on the wall walk loose after the riders; most arrows thunk into the open gate's oak, one hisses past Caspian
const archerFigs = await Promise.all([2, 3, 5].map(async (k, i) => { const { figure } = await buildEntry({ ...CAST.find(e => e.id === 'jinArcher0'), make: () => strip(C.jinWarden(k), KIT_PROPS) }); figure.name = 'g' + i; return figure; }));
let tNowA = 0;
const GY3 = F + 3, AXZ = [[-3.5, -26.0], [-5.0, -26.0], [-6.5, -26.0]];
const leafR = sets.leaves.R, poseGate = s => { sets.setGate(smooth(E.LEAF0, E.LEAF1, s)); leafR.updateMatrixWorld(true); };
const LEAFBOX = { min: [-1, 0, -.07], max: [0, 2, .07] };
const leafPt = (x, y) => s => { poseGate(s); return leafR.localToWorld(V(x, y, .07)); };
const riderHead = (name, s, dx = 0, dy = 0, dz = 0) => { const p = segAt(name, s); return V(p.x + dx, F + dy, p.z + dz); };
const hits = [];
const ARCH = archerFigs.map((fig, i) => {
  const [x, z] = AXZ[i], [wx, wz] = W2(x, z), yaw = Math.atan2(-3.6, -9.0);
  const kit = AR.createArcher(fig, { hand: 'L', root: scene, cheek: .045, pose: q => { const { x: qx, z: qz, yaw: qy, phase = 0, stride = 0, run, ...rest } = q; act(fig, { x: qx, z: qz, yaw: qy, phase, stride, run, y: q.y }, tNowA, rest); } });
  const Rz = A.resolve(fig, { x: wx, z: wz, yaw, y: GY3 }, { footL: [-.2, .03, 0], footR: [.2, -.03, 0], hips: [0, 0, .04] });
  const body = s => ({ ...Rz.q, x: Rz.x, z: Rz.z, yaw: Rz.yaw, y: GY3, lean: .012 * Math.sin(s * 1.7 + i) });
  return { fig, kit, body };
});
const G = S.gallop;
const SHOTSA = [
  [[G + .4, leafPt(-.5, 1.2), 'leaf'], [G + 2.4, s => riderHead('caspian', s, 3.4, .1, -.2), 'hiss'], [G + 4.6, leafPt(-.3, 1.5), 'leaf']],
  [[G + 1.0, leafPt(-.75, .9), 'leaf'], [G + 3.0, leafPt(-.5, 1.6), 'leaf'], [G + 5.0, leafPt(-.8, 1.1), 'leaf']],
  [[G + 1.6, leafPt(-.3, 1.3), 'leaf'], [G + 3.7, leafPt(-.65, 1.35), 'leaf'], [G + 5.8, leafPt(-.45, .75), 'leaf']],
];
const SEQS = ARCH.map((a, i) => a.kit.shots(SHOTSA[i].map(([t, target, kind]) => ({ release: AR.releaseAt(t), target, speed: 52, bodyAt: a.body, beats: { hold: 10 }, ...(kind === 'leaf' ? { stick: { part: leafR, poseAt: poseGate, box: LEAFBOX, sink: .06 } } : {}),
  onSolved: sh => { hits.push({ kind, t: sh.flight.hit }); if (kind === 'hiss') HISS.t = sh.flight.hit; } }))));
AR.solveShots(SEQS);
const archersAt = t => { const on = t >= S.gallop - 1.4; for (const a of ARCH) a.fig.visible = on; if (!on) return; tNowA = t; poseGate(t); ARCH.forEach((a, i) => SEQS[i].at(t, a.body(t))); };
const TC = FX.pair4.contacts[0]?.t ?? E.FOURTH + .05;   // (the contact of the fourth's cut at his head: the engine's)
const LEANP = { ...FX.AFRAID, lean: -.42, spine: -.12, hips: [0, .02, .16], headPitch: -.2, headYaw: 0 };
function leanBack(t) {
  const w = FX.pair4.where(t), ca = w.b, aa = w.a, k = smooth(TC - .12, TC - .03, t) * (1 - smooth(TC + .2, TC + .7, t));
  let dx = ca.x - aa.x, dz = ca.z - aa.z; const d = Math.hypot(dx, dz) || 1; dx /= d; dz /= d;
  FX.play(caspian, { x: ca.x + dx * .03 * k, z: ca.z + dz * .03 * k, yaw: yawToward(aa.x - ca.x, aa.z - ca.z), ...A.blendPose(FX.AFRAID, LEANP, k, caspian) }, t);
}
const missAt = t => { world(t); const w = a4.props.weapon, tip = a4.props.tip, p = V(), q = V(), h = headOf(caspian); w.getWorldPosition(p); tip.getWorldPosition(q); let m = 9, at = null; for (let i = 0; i <= 20; i++) { const x = p.clone().lerp(q, i / 20), d = x.distanceTo(h); if (d < m) { m = d; at = x; } } return { t, nearest: +(m - .22).toFixed(3), blade: [p.toArray().map(n => +n.toFixed(2)), q.toArray().map(n => +n.toFixed(2))], head: h.toArray().map(n => +n.toFixed(2)) }; };
const beforeRun = (name, t) => {   // before his run begins: the stand where the story left him
  if (name === 'caspian') { if (t < E.FOURTH - 2.5) gardenAct('caspian', t); else FX.play(caspian, { x: CAS.x, z: CAS.z, yaw: yawToward(FROM4[0] - CAS.x, FROM4[1] - CAS.z), ...FX.AFRAID }, t); return; }
  if (name === 'hugh') { gardenAct('hugh', t); return; }
  if (name === 'xavier') { xavierAct(t); return; }
  if (name === 'jorah') { place(jorah, JORAH, yawToward(GATE_X - JORAH[0], -26.5 - JORAH[1]), { ...IDLE.jorah(t) }, t); }
};

// ================================================================== the scene, every frame
const shotAt = t => SHOTS.reduce((a, s) => (t >= s.at ? s : a), SHOTS[0]).name;
function world(t) {
  ride.pose(t, beforeRun);                         // the horses, the riders' routes and vaults; where they stand until then (Hugh, Caspian, Xavier, Jorah)
  archersAt(t);
  FX.direct(t);                                    // the three men on the wall, over it, and the engine's fight with Xavier from its first frame
  a4.visible = t >= FX.tA4 - FX.run4 - .02 && t < S.gate;
  if (t < S.gate) FX.direct4(t);                   // the fourth, and Caspian once he is in reach (the engine's)
  if (t >= TC - .6 && t < TC + 1.0) leanBack(t);   // (BODY S14, a lean: the engine's void keeps him standing, so the lean is his own over the engine's pose)
  for (const f of [caspian, hugh, xavier, jorah, a0, a1, a2]) f.visible = true;
  for (const f of [a0, a1, a2, a4]) { const w = f.props.weapon ?? f.props.sword; if (w) w.visible = t < S.gate; }   // (the fallen men's swords leave the gate's foreground)
}
const directors = Object.fromEntries(['garden', 'gate', 'lane'].map(s => [s, t => { sets.setGate(smooth(E.LEAF0, E.LEAF1, t)); world(t); applyFaces(t); }]));
const reset = t => { dust.update(t); };
const dust = A.createDust(scene, { color: 0x3e4636, max: 120, life: .8 });
for (const l of FX.landings) for (const e of l.fn.events ?? []) dust.burst({ n: 6, low: .3, back: .2, size: .35, ...e }, 12);

// ================================================================== faces
const FACEWHO = { caspian, hugh, xavier, jorah, a0, a1, a2, a3: a4 };
const beats = [];
const B = b => beats.push({ ...b });
B({ t: 0, who: 'caspian', emotion: 'alarm', amount: .7, snap: true }); B({ t: E.FOURTH - .4, who: 'caspian', emotion: 'fear', amount: 1 }); B({ t: E.FOURTH + 1.3, who: 'caspian', emotion: 'alarm', amount: 1, blink: false }); B({ t: E.FOURTH + 2.5, who: 'caspian', emotion: 'fear', amount: .9 });
B({ t: S.gallop, who: 'caspian', emotion: 'fear', amount: .85 }); B({ t: S.ride2 + 1.0, who: 'caspian', emotion: 'resolve', amount: .5 });
B({ t: 0, who: 'hugh', emotion: 'alarm', amount: .55, snap: true }); B({ t: S.gate, who: 'hugh', emotion: 'resolve', amount: .9 }); B({ t: S.ride1, who: 'hugh', emotion: 'resolve', amount: .55 });
B({ t: 0, who: 'xavier', emotion: 'resolve', amount: .8, snap: true }); B({ t: E.T2 - .3, who: 'xavier', emotion: 'fury', amount: .8 }); B({ t: E.T2 + 8.4, who: 'xavier', emotion: 'resolve', amount: .9 }); B({ t: S.mount, who: 'xavier', emotion: 'resolve', amount: .8 });
B({ t: S.gate - 1.0, who: 'jorah', emotion: 'alarm', amount: .8, snap: true }); B({ t: S.gate + 1.4, who: 'jorah', emotion: 'resolve', amount: .8 });
for (const a of [a0, a1, a2, a4]) B({ t: 0, who: a.name, emotion: 'fury', amount: .65, snap: true });
for (const c of FX.melee.contacts) { if (!c.toFig || !FACEWHO[c.toFig.name]) continue;
  B({ t: c.t - .1, who: c.byFig.name, emotion: c.byFig === xavier ? 'fury' : 'shout', amount: c.byFig === xavier ? .9 : .7, blink: false });
  B({ t: c.t, who: c.toFig.name, emotion: c.take === 'down' ? 'pain' : c.take === 'void' ? 'alarm' : 'fury', blink: false, ...(c.take === 'down' ? { look: null } : {}) });
}
beats.sort((x, y) => x.t - y.t);
const gh = n => () => { const f = FACEWHO[n]; f.updateMatrixWorld(true); return headOf(f); };
const face = faceScript({ cast: FACEWHO, duration: END, cuts: SHOTS.slice(1).map(s => s.at), opening: { caspian: 'alarm', hugh: 'alarm', xavier: 'resolve', jorah: 'alarm', a0: 'fury', a1: 'fury', a2: 'fury', a3: 'fury' }, beats,
  lines: [{ ...LINES[0], emotion: 'fear', amount: .9, after: 'fear', look: () => V(...at(30, F + 1.2, LANE_Z)) }, { ...LINES[1], emotion: 'resolve', amount: .75, after: 'resolve', look: () => V(...at(30, F + 1.2, LANE_Z)) }] });
const FACES = { wall: ['caspian', 'hugh', 'xavier', 'a0'], drop: ['a0'], comeOn: ['xavier', 'a0'], cut1: ['xavier', 'a0'], second: ['xavier', 'a1'], rise2: ['xavier', 'a1'], third: ['xavier', 'a2'], over3: ['xavier', 'a2'], after: ['xavier', 'a2'], fourth: ['a3', 'caspian', 'xavier'], gate: ['hugh', 'jorah'], mount: ['caspian', 'hugh', 'xavier', 'jorah'], gallop: ['caspian', 'hugh'], gateArrows: [], ride1: ['caspian', 'hugh'], ride2: ['hugh', 'caspian'], last: ['caspian', 'hugh'] };
function applyFaces(t) {
  const on = (FACES[shotAt(t)] ?? []).filter(n => FACEWHO[n].visible); if (!on.length) return;
  for (const n of on) FACEWHO[n].updateMatrixWorld(true);
  face.apply(t, on, { headShare: .22 }); for (const n of on) K.holdHead(FACEWHO[n].head); face.apply(t, on, { headShare: .22, eyesOnly: true });
}

// ================================================================== the lenses
const few = (cam, list, o = { behind: 6 }) => (t, k) => Camera.fewSharp(cam(t, k), list.map(f => (typeof f === 'function' ? f() : headOf(f))), o);
const fixed = (pos, look, fov, rate = .01, from = 0) => pushIn(() => ({ pos, look, fov }), { from, rate });
const HEADH = R.mountMeasure(ride.items[0].horse, caspian).head;
const faceCam = (name, from, aim = 1, o = {}) => { const dist = o.dist ?? 2.3, ahead = o.ahead ?? 4.0, hy = F + (o.h ?? .5) * HEADH, ly = F + .84 * HEADH;   // (the lens ahead of him and beside him on the lane's north side, square to the lane: travelCam's heading flipped when he passed x 1 and put the lens inside the wall)
  return (t, k) => { const p = segAt(name, Math.max(t, from)); return { pos: V(p.x - ahead, hy, p.z - dist), look: V(p.x, ly, p.z), fov: 32, roll: 0 }; }; };
const gal = travelCam(t => segAt('caspian', t), { side: 1, dist: 5.0, height: .45 * HEADH, ground: F, lookUp: .62 * HEADH, ahead: .6, gain: 0, from: S.gallop, fov: 38 });
const lastCam = (t, k) => { const p = segAt('xavier', Math.max(t, S.last)); return { pos: V(p.x - 1.5 + .4 * (t - S.last), F + .5 * HEADH, p.z - 6.4), look: V(p.x, F + .62 * HEADH, p.z), fov: 34, roll: 0 }; };   // (same reason as faceCam)
const CAMS = {
  wall: few(fixed(P(3.6, F + 1.1, -8.5), P(3.6, F + 2.3, -24), 46, .006, 0), [xavier, a0, caspian]),
  drop: few((t, k) => { const h = headOf(a0), g = V(h.x, F + .9, h.z); return { pos: P(14.3, F + .45, -21.6), look: g, fov: 42, roll: 0 }; }, [a0]),
  ...FX.cams, rise2: FX.cams.rise2b,
  after: few(fixed(P(XEND.x - OX + 4.2, F + 2.0, XEND.z - OZ + 4.4), P(XEND.x - OX - .4, F + 1.0, XEND.z - OZ - .4), 36, .01, S.after), [xavier]),
  gate: few(fixed(P(-3.4, F + 1.25, -17.0), P(.3, F + 1.2, -28.5), 33, .008, S.gate), [hugh, jorah]),
  mount: few((t, k) => { const x = lerpX(t); return { pos: P(x, F + 2.6, -39.5), look: P(x - 1.0, F + 1.5, LANE_Z + .3), fov: 36, roll: 0 }; }, [caspian, hugh, xavier, jorah]),
  gallop: few(gal, [caspian, hugh]),
  gateArrows: few(fixed(P(-4.2, F + 1.5, -31.6), P(.9, F + 1.3, -27.8), 34, .012, S.gateArrows), [() => P(.9, F + 1.3, -27.6)]),
  ride1: few(faceCam('caspian', S.ride1 - .05), [caspian]),
  ride2: few(faceCam('hugh', S.ride2, 1, { dist: 3.0, h: .95, ahead: 3.2 }), [hugh]),
  last: few(lastCam, [xavier, jorah]),
};
function lerpX(t) { return 6.4 - 4.0 * smooth(S.mount + 1.5, S.mount + 6.0, t); }
const lamp = new T.PointLight(0xffc890, 0, 9, 1.4); scene.add(lamp);   // (a warm lamp that rides with the lens on the riding shots: the faces and the near horse read)
const LAMPED = new Set(['mount', 'gallop', 'ride1', 'ride2', 'last']);
const shots = SHOTS.map(shot => ({ ...shot, cam: (t, k) => { if (stage.camera.near !== .15) { stage.camera.near = .15; stage.camera.updateProjectionMatrix(); } const c = CAMS[shot.name](t, k); if (LAMPED.has(shot.name) && c?.pos) { lamp.intensity = 9; lamp.position.set(c.pos.x, c.pos.y + .5, c.pos.z); } else lamp.intensity = 0; return c; } }));
const SUBJ = { wall: [xavier, a0], ...FX.subjects, after: [xavier], gate: [hugh, jorah], mount: [caspian, hugh], gallop: [caspian, hugh], gateArrows: null, drop: [a0], ride1: [caspian], ride2: [hugh], last: [xavier, jorah] };
const CLOSE = ['cut1', 'rise2', 'over3', 'fourth', 'gallop', 'ride1', 'mount'];   // ('last' left out: its exposure on two faces that are not in the frame blew the lens out to beige at the cut)
const litShots = sets.night.rig.shots(shots.map(sh => ({ ...sh, look: sets.night.look({ subject: SUBJ[sh.name], close: CLOSE.includes(sh.name), sources: sh.scene === 'lane' ? sets.SRC.lane : sets.SRC.garden }) })));

// ---- the captions on first sight (rule 16: top left, one at a time, 2.7 s each)
const CAPTIONS = [[E.CAP_X, E.CAP_X + 2.7, 'Xavier  \u00b7  Caspian\u2019s sword', '先轸  \u00b7  晋国壮士'], [E.CAP_J, E.CAP_J + 2.7, 'Jorah  \u00b7  a loyal companion', '介子推  \u00b7  重耳随从']];
function overlay(ink, t) {
  const SER = px => `${px}px Georgia, "Times New Roman", serif`, CJK = px => `${px}px "Microsoft YaHei", "PingFang SC", sans-serif`;
  for (const [a, b, en, zh] of CAPTIONS) if (t > a && t < b) {
    const k = clamp(Math.min((t - a) / .4, (b - t) / .4)); ink.save(); ink.globalAlpha = k; ink.textAlign = 'left'; ink.fillStyle = '#f3dcae'; ink.shadowColor = 'rgba(0,0,0,.7)'; ink.shadowBlur = 6;
    ink.font = SER(26); ink.fillText(en, 56, 90); ink.font = CJK(24); ink.fillText(zh, 56, 124); ink.restore();
  }
}

compactCast(cast, { skipHidden: true });
const SOUND = makeSound({ arrows: { thunks: hits.filter(h => h.kind === 'leaf').map(h => h.t), hiss: HISS.t }, contacts: FX.melee.contacts.map(c => ({ t: c.t, take: c.take, blow: c.blow, tool: c.tool, on: c.on })), pair4: FX.pair4.contacts.map(c => ({ t: c.t, take: c.take })), landings: FX.landings.map(l => l.at), ride: ride.items.map(it => ({ name: it.r.name, at: it.r.at, qs: it.QS })) });
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 408, ...MIX, ...opts });
await director.mount({ shots: litShots, light: (site, t) => sets.light(site, t), directors, reset, soundtrack, wavBase64, overlay });
Object.assign(window.pilot, { cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS, debug: { TC, missAt, hits, SEQS, ARCH, face, FX, ride, sets, caspian, hugh, xavier, jorah, a0, a1, a2, a4, CAMS, world, applyFaces, headOf, F, stage, HA, XEND, segAt } });
