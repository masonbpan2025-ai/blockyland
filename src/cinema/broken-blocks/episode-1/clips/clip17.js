import '../../../cineCanvas.js';
import * as T from 'three';
import { BLOCKS } from '../../../../blocks.js';
import { createDirector } from '../../../claudeDirector.js';
import { EXPRESSIONS } from '../../../claudeFace.js';
import { wavBase64 } from '../../../claudeSound.js';
import { createModelArmy } from '../../../cineArmy.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { gaitFor, legOf, route } from '../../../cineGait.js';
import * as Camera from '../../../cineCrowdShots.js';
import { pushIn, snapZoom, travelCam, twoSharp } from '../../../cineShots.js';
import { fightTier, finisherSlowMo, impactCam } from '../../../cineCamera.js';
import { faceScript } from '../../../cineFaceAct.js';
import { createSurfacedArmy } from '../../../cineFigureSurface.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import * as SF from '../../../cineSwordFight.js';
import { wristFists } from '../../../ironFigure.js';
import { createMinecraftSword } from '../../../minecraftWeapons.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { makeSets, PLAIN } from './clip17/sets.js';
import { makeFights } from './clip17/fights.js';
import { faceCam, makeDuel, pairCam } from './clip17/duel.js';
import { DF, E, END, FPS, FRAMES, LINES, S, SHOTS } from './clip17/timeline.js';
import { MIX, makeSound } from './clip17/sound.js';
export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX };

// Clip 17, round 02 (B-52, the user's look of 2026-12-08): VII.16-VII.22, the gate and the Harbinger.
//   1. No End-Walker idles: each one shown runs in (army-rush-battle's run, 5.6-6 m/s, his own phase), strikes at a board, fights his
//      single fight (clip17/fights.js), runs on, or lies where he fell. Nobody stands in the gap.
//   2. Every sword fight is built as the sword-fight test's scene and filmed with its lenses: side-on two-shots with both
//      blades on the lens's side, a blow a shot, the blade's smear on every strike, sparks on steel, the finishing cut in the
//      test's slow motion. Bram against Vex-Ahl is clip17/duel.js (the test's S2-S10, stood for these two bodies).
// The line forms at the passage's INNER MOUTH (z 71.2): in the passage, 7 m wide between the towers, no lens can stand 6 m
// off a fight's side (STORY.md, the note of 2026-12-08, round 02).
const sets = await makeSets();
const { stage, scene, at } = sets;
const { PI } = Math, F = 1 / FPS, GY = PLAIN;
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = (x, y, z) => V(...at('citadel', x, y, z));
const W = (x, z) => { const [wx, , wz] = at('citadel', x, 0, z); return [wx, wz]; };
const M = (x, z, yaw = PI) => { const [wx, wz] = W(x, z); return { x: wx, z: wz, yaw }; };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = (a, b, t) => T.MathUtils.smoothstep(t, a, b);
const hash = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const SOUTH = PI, NORTH = 0; // (a figure's yaw: SOUTH faces +z, toward the gate from the city)
const facing = (dx, dz) => Math.atan2(-dx, -dz);
const toward = (a, b) => { const d = [b.x - a.x, b.z - a.z], n = Math.hypot(...d) || 1; return [d[0] / n, d[1] / n]; };
const SOUTHV = toward(M(0, 0), M(0, 1)), EASTV = toward(M(0, 0), M(1, 0)), NORTHV = [-SOUTHV[0], -SOUTHV[1]], WESTV = [-EASTV[0], -EASTV[1]];
const mix = (a, ka, b, kb) => { const v = [a[0] * ka + b[0] * kb, a[1] * ka + b[1] * kb], n = Math.hypot(...v) || 1; return [v[0] / n, v[1] / n]; };
// (a man who faces south has his sword hand to the WEST, a left-handed End-Walker who faces him too: the lens's side of a fight at the line's west end)
if (-SOUTHV[1] * EASTV[0] + SOUTHV[0] * EASTV[1] > 0) throw new Error('clip17: the place is mirrored in the world: the lenses\' sides are the other way round');

// ================================================================== the cast (cast.html's figures, made as the film makes them)
const fig = (id, name, k = null) => K.makeFigure(id, k, { name });
const [bram, emperor, valen, selene, vesper, vex, m0, m1, m2, m3, sergeant, w1, w2, w3, w4, w5, w6, tplWalker] = await Promise.all([
  fig('bram', 'bram'), fig('emperor', 'emperor'), fig('princeValen', 'valen'), fig('consort', 'selene'), fig('vesper', 'vesper'), fig('vexAhl', 'vex'),
  ...[1, 2, 3, 4].map(i => fig('guardSword', 'man' + (i - 1), i)), fig('guardSword', 'sergeant', 5),
  ...[1, 2, 3, 4, 5, 6].map(i => fig('endWalker', 'walker' + i, i)), fig('endWalker', 'tplWalker'),
]);
const men = [m0, m1, m2, m3, sergeant], walkers = [w1, w2, w3, w4, w5, w6];
const cast = [bram, emperor, valen, selene, vesper, vex, ...men, ...walkers];
K.robeWalking(selene); // (guideline 16: a long dress walks by robeWalk)
const story = { id: 'broken-blocks-1-clip17', title: '城门与先驱', englishTitle: 'The Gate and the Harbinger',
  noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0, posterTime: S.overhead + .55, duration: END, fps: FPS, lines: LINES, labels: [] };
const director = await createDirector({ story, stage, cast, audioDir: 'cinema-broken-g4' });
K.keepHeldClear(stage, cast); // (2026-12-11, HELD fix: what a figure holds is turned out of a floor, a step or a wall, common.js keepHeldClear)
const act = (f, w, t, q = {}) => director.act(f, { y: GY, phase: 0, stride: 0, ...w }, t, q); // (a body not travelling: no gait phase)

// the props as cast.html holds them: the Praetorians' swords and boards (the sword kit reads a weapon and its tip). The
// End-Walkers who fight (w1, w2, w3, w5) and Vex-Ahl hold their black blades in the LEFT hand, as the
// sword-fight test's raider does: both blades on the lens's side (clip 15 armed its End-Walkers so; story note of 2026-12-08).
// (every fight's lens stands on the men's sword side: west of a fight on the north-south line, south of one on the east-west line)
const STEEL = { metalness: .26, roughness: .62 };
const tipOf = (prop, len) => { const o = new T.Object3D(); o.position.y = len; prop.add(o); return o; };
for (const g of men) { const w = g.props.sword; g.props.weapon = w; g.props.tip = tipOf(w, .98); A.gripAtGuard?.(w); wristFists(g); }
async function leftBlade(f, len, depth, mat, grip = {}) {
  if (f.props.sword) { f.props.sword.parent?.remove(f.props.sword); delete f.props.sword; }
  const w = await createMinecraftSword(f.handL, 'netherite_sword', { length: len, depth, ...mat }); f.props.weapon = w; f.props.sword = w; f.props.tip = tipOf(w, len); A.gripAtGuard?.(w, grip); wristFists(f);
}
for (const f of [w1, w2, w5]) await leftBlade(f, 1.12, .068, STEEL);
// (round 02, the lead's list: his fist sits 13 cm lower on the long handle, a hand and a half: 30 cm of handle stood out under it and went into his forearm)
await leftBlade(vex, 1.38, .082, { metalness: .45, roughness: .28 }, { gap: .2 });

const FX = makeFights({ GY, pose: (f, w, t, q) => act(f, w, t, q) });
const KQ = new Map(men.map(f => [f, SF.swordKit(f, { hand: 'R', shield: true })]));
const lineIdle = new Map(men.map((f, j) => [f, FX.live(KQ.get(f), 5 + j, KQ.get(f).low)]));
const braced = new Map(men.map((f, j) => [f, FX.live(KQ.get(f), 15 + j, KQ.get(f).takes.braced)]));
const lineBody = f => t => A.blendPose(lineIdle.get(f)(t), braced.get(f)(t), ease(E.BOARDS, E.BOARDS + .27, t), f); // (the boards come up over 8 frames)
const strip = p => { const { footL, footR, hips, x, z, yaw, phase, stride, ...q } = p; return q; }; // (a pose for a walking body: the gait has the legs)

// ================================================================== VII.16 the five thrown men get up and fall back, stepping, to the line at the inner mouth
// (clip 16 threw them 3.0 m back from the leaves onto their backs at z ~74.45: sword-fight's knockdown, here with its rise)
const FROM_X = [27.2, 28.4, 29.6, 30.8, 31.9], FROM_Z = 77.95, DIRS = [[-.06, -1], [-.12, -1], [.1, -1], [.12, -1], [.04, -1]];
const RISEN = men.map((f, j) => { const [fx, fz] = W(FROM_X[j], FROM_Z);
  const tL0 = -2 + 7 * F, lie = Math.round((E.RISE + .12 * j - tL0) * FPS);
  return SF.knockdown(f, { at: -2, from: [fx, fz], dir: DIRS[j], dist: 3.0, apex: .4, slide: .5, ground: GY, yaw: SOUTH, air: 7, lie, rise: { knees: 6, feet: 7, into: KQ.get(f).guard } }); });
const ZL = 70.8, SLOT = [27.3, 28.5, 29.9, 31.3, 32.6].map((x, j) => M(x, ZL + (j ? 0 : .8))), // (the west man 0.8 m in front: clear of the men behind him for the west lens)
   T_UP = j => E.RISE + .12 * j + 14 * F, T_LINE = j => (j ? S.boards + .1 : E.L1 - .05);
const BACKP = men.map((f, j) => { const [x, z] = RISEN[j].spot, t0 = T_UP(j), t1 = T_LINE(j);
  return FX.walked(f, lineBody(f), SF.markPath([{ t: t0, x, z, yaw: SOUTH }, { t: t0 + .12, x, z, yaw: SOUTH }, { t: t1, x: SLOT[j].x, z: SLOT[j].z, yaw: SOUTH, ease: 'smooth' }, { t: t1 + 1, x: SLOT[j].x, z: SLOT[j].z, yaw: SOUTH }]), t0, t1 + .5); });
function standInLine(f, t, mark = null) {
  const j = men.indexOf(f);
  if (t < T_UP(j)) { const k = RISEN[j](t); act(f, { ...k, y: k.y ?? GY, stride: 0, phase: 0 }, t, k); return; }
  if (!mark && t < T_LINE(j) + .5) { FX.play(f, BACKP[j](t), t); return; }
  FX.play(f, { ...lineBody(f)(t), ...(mark ?? SLOT[j]) }, t);
}

// ================================================================== the End-Walkers who are not in a single fight: runners, two who strike at boards, the flood at the end
// (army-rush-battle's run: 5.6-6 m/s, each at his own phase. A runner is drawn only while he runs: nobody stands in the gap.)
const EW = createSurfacedArmy(scene, createModelArmy, { n: 40, figures: [() => tplWalker], faceSets: EXPRESSIONS, weapon: null }).army;
const RUNV = 5.8, LEG = legOf(tplWalker);
function runner(key, pts, { arrive = null, start = null, v = RUNV, from = -Infinity, until = Infinity, brandish = 0 } = {}) {
  const Q = pts.map(([x, z]) => W(x, z)), seg = Q.slice(1).map((p, i) => Math.hypot(p[0] - Q[i][0], p[1] - Q[i][1])), len = seg.reduce((a, b) => a + b, 0), g = gaitFor(v, LEG), t0 = start ?? arrive - len / v, t1 = t0 + len / v;
  return { key, t0, arrive: t1, at(t) {
    if (t < from || t >= until || t < t0 || t >= t1) return null;
    let d = (t - t0) * v, i = 0; while (i < seg.length - 1 && d > seg[i]) d -= seg[i++];
    const a = Q[i], b = Q[i + 1], k = d / seg[i];
    return { key, x: a[0] + (b[0] - a[0]) * k, y: GY, z: a[1] + (b[1] - a[1]) * k, yaw: facing(b[0] - a[0], b[1] - a[1]), phase: ((t - t0) * v / g.step + 2 * hash(key, 3)) * PI, stride: g.stride, expr: 'angry', ...(brandish ? { brandish } : {}) };
  } };
}
// VII.16: two run in beside the ram and strike at the boards of the line's east end (from the west lens they are 4-5 m beyond the fight); three more are seen in the lane, running, in the first shot only
const HIT_Z = ZL + 1.95, HA = runner(1, [[27.6, 96], [27.6, 78.2], [31.3, HIT_Z]], { arrive: 3.4, brandish: 1 }), HB = runner(2, [[31.7, 97], [31.7, 78.2], [32.6, HIT_Z]], { arrive: 3.6 });
const FAR = [0, 1, 2].map(i => runner(3 + i, [[[27.3, 26.7, 27.6][i], 100 + i], [[27.3, 26.7, 27.6][i], 74]], { arrive: 3.6 + .3 * i, until: S.shields, brandish: i === 1 ? 1 : 0 }));
const striking = (rn, x, seed) => t => { // he strikes at the board in front of him, again and again (a swing of 0.6 s, a breath, the next)
  if (t < rn.arrive || t >= S.flight) return null; const [wx, wz] = W(x, HIT_Z), u = ((t - rn.arrive) / .95 + hash(seed, 1)) % 1;
  return { key: rn.key, x: wx, y: GY, z: wz, yaw: NORTH, phase: 0, stride: 0, attack: u < .62 ? Math.max(.02, u / .62) : 0, lean: .1, expr: 'angry' }; };
const STRIKERS = [striking(HA, 31.3, 1), striking(HB, 32.6, 2)];
// VII.22: they pour past, up the avenue, on both sides of the ram and of the fallen man (from the moment he lies)
const FLOOD = Array.from({ length: 26 }, (_, j) => { const west = j % 2 === 0, x0 = west ? 26.6 + 1.1 * hash(j, 7) : 31.5 + 1.1 * hash(j, 7), x1 = west ? 26.6 + 1.8 * hash(j, 9) : 32.9 + .6 * hash(j, 9); // (east of the fallen man's head, west of the avenue's post)
  return runner(10 + j, [[x0, 99], [x0, 77.5], [x1, 70], [x1 + (west ? .4 : -.8), 60], [x1 + (west ? .4 : -1.0), 50]], { start: S.over - 1.4 + .21 * j + .15 * hash(j, 6), v: 5.6 + .4 * hash(j, 5), from: S.over, brandish: j % 5 === 0 ? 1 : 0 }); });
const hordeAt = t => (t < S.flight ? [HA.at(t), HB.at(t), ...FAR.map(r => r.at(t)), ...STRIKERS.map(h => h(t))] : t >= S.over ? FLOOD.map(r => r.at(t)) : []).filter(Boolean);
// a cast End-Walker's run in to his fight: beside the ram and on to his first mark, at the same speed, his blade carried
function runIn(f, pts, end, arrive) {
  const Q = [...pts.map(([x, z]) => W(x, z)), [end.x, end.z]], d = [0]; for (let i = 1; i < Q.length; i++) d.push(d[i - 1] + Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1]));
  const t0 = arrive - d.at(-1) / RUNV, rt = route(Q.map((p, i) => [t0 + d[i] / RUNV, p[0], p[1]]), { leg: f, accel: .12 }), left = FX_HAND(f) === 'L';
  return { t0, arrive, draw(t) { const w = rt(t), q = A.runStyle(w, { carry: 'weapon' }); act(f, w, t, left ? A.mirrorPose(q) : q); } };
}
function FX_HAND(f) { let o = f.props.weapon; while (o && o !== f.handL && o !== f.handR) o = o.parent; return o === f.handL ? 'L' : 'R'; }

// ================================================================== VII.16 the first fights, at the line's two ends (sword-fight S6 then S10; S6 then S7)
// the line's west end, filmed from the west (the men's sword side). First an End-Walker's cut laid across m0's board, m0's step in and his
// level cut, the End-Walker thrown down on his back (S6, S10); then the next one's cut on the same board and the board driven into him (S6, S7)
const UW = mix(SOUTHV, 1, EASTV, .3); // (the End-Walkers come at the line's west end from the gap's middle: 17 degrees east of south, clear of the west tower's corner for the lens)
const L1 = FX.boardThenCut({ q: m0, r: w1, QM: { ...SLOT[0] }, u: UW, t0: E.L1, f1: 16, f2: 36, until: S.lookUp, down: 'back', fallDir: mix(SOUTHV, .6, EASTV, 1), lead: 0, seed: 1 });
const W1RUN = runIn(w1, [[26.9, 99], [26.9, 78.2]], L1.perfR(E.L1), E.L1);
const DB_T0 = S.bash - .37, DB_F2 = Math.round((E.BASH - DB_T0) * FPS);
const DBF = FX.cutThenBash({ q: m0, r: w2, QM: { ...SLOT[0] }, u: UW, t0: DB_T0, f1: DB_F2 - 12, f2: DB_F2, until: S.chest, seed: 9, back: .7 });
const W2RUN = runIn(w2, [[26.4, 99], [26.4, 78.4]], DBF.perfR(DB_T0), DB_T0);
// the one the bash drove back comes on again at the same board (a copy, from the next shot on: striking, as the two at the east end do)
const M0_END = DBF.perfQ(S.runDown), UWN = Math.hypot(...UW);
STRIKERS.push(t => { if (t < S.lookUp || t >= S.flight) return null; const u = ((t - S.lookUp) / .95 + .37) % 1;
  return { key: 6, x: M0_END.x + UW[0] / UWN * 1.95, y: GY, z: M0_END.z + UW[1] / UWN * 1.95, yaw: Math.atan2(UW[0], UW[1]), phase: 0, stride: 0, attack: u < .62 ? Math.max(.02, u / .62) : 0, lean: .1, expr: 'angry' }; });
// between the two, m0 steps back to his place in the line (two quick steps back, his board coming up)
const TJ0 = L1.T2 + 7 * F, TJ1 = TJ0 + 12 * F, j0 = L1.perfQ(TJ0), j1 = DBF.perfQ(TJ1);
const m0Back = FX.walked(m0, t => A.blendPose(strip(L1.perfQ(t)), strip(DBF.perfQ(t)), ease(TJ0, TJ1 - 2 * F, t), m0),
  SF.markPath([{ t: TJ0, x: j0.x, z: j0.z, yaw: j0.yaw }, { t: TJ1, x: j1.x, z: j1.z, yaw: j1.yaw, ease: 'smooth' }, { t: TJ1 + 1, x: j1.x, z: j1.z, yaw: j1.yaw }]), TJ0, TJ1 + .1);

// ================================================================== VII.17 Bram looks up; the emperor; the order; the flight
const B0 = M(28.6, 69.9, SOUTH), KBR = SF.swordKit(bram, { hand: 'R', shield: true }), bramIdle = FX.live(KBR, 3, KBR.low);
const empRun = route([[S.runDown - .2, ...W(21.6, 73.4)], [S.runDown + .9, ...W(23.9, 72.6)], [S.order + .1, ...W(26.6, 68.6)], [S.order + 1.4, ...W(28.0, 64.6)], [S.order + 3.4, ...W(28.6, 56.2)]], { leg: emperor });
const NW = .8; // (facing the emperor as he runs past to the north-west)
const bramTurn = route([[S.lookUp, B0.x, B0.z, { yaw: SOUTH }], [S.order - .05, B0.x, B0.z, { yaw: SOUTH }], [S.order + .25, B0.x, B0.z, { yaw: NW }],
  [E.TURN, B0.x, B0.z, { yaw: NW }], [E.TURN + .55, B0.x, B0.z, { yaw: SOUTH }], [S.flight + 2, B0.x, B0.z, { yaw: SOUTH }]], { leg: bram, turnTime: .5 });
const FL0 = S.flight - .3;
const empFlight = route([[FL0, ...W(29.0, 62.2)], [S.flight + 2.2, ...W(29.0, 53.6)]], { leg: emperor });
const valFlight = route([[FL0, ...W(30.15, 62.0)], [S.flight + 2.2, ...W(30.15, 53.4)]], { leg: valen });
const selFlight = route([[FL0, ...W(29.7, 64.3)], [S.flight + 2.2, ...W(29.7, 59.8)]], { leg: selene });
const runQ = { lean: .22, headPitch: -.06 }, fearRunQ = { ...runQ, armL: [.35, -.1], armR: [.35, .1] };
// while the picture is away (VII.18), two of the line go back wounded and fall behind it, up the avenue's sides: the line has thinned when we return
const GONE = [[m1, M(26.3, 66.0)], [m2, M(34.6, 65.6)]].map(([f, to], i) => { const j = men.indexOf(f), t1 = S.chest + .3 + .2 * i, td = t1 + 3.7;
  return { f, t1, td, rt: route([[t1, SLOT[j].x, SLOT[j].z], [t1 + 3.4, to.x, to.z, { yaw: SOUTH }], [td + 1, to.x, to.z, { yaw: SOUTH }]], { leg: f }), fall: SF.goDown(f, { kind: 'cut', on: 'body', weight: 2 }, { kind: 'fold', at: td, from: KQ.get(f).guard, mark: { ...to }, ground: GY }) }; });

// ================================================================== VII.18 the chest, the emeralds, the shadow (the game's chest and drops; arm-gestures G6)
let VES_LAST = null;
const VES = { ...M(29.3, 8.15, NORTH), y: GY }, PV = A.posesFor(vesper), pVes = G.perform(vesper);
sets.gems.setBurst(E.BURST);
{ const [cx, cy, cz] = at('citadel', 29.3, 5.45, 6.55); sets.chips.set({ t0: E.BURST, at: [cx, cy, cz], dir: [0, .6], up: 2.2, spread: 1.4, ground: at('citadel', 0, 5, 0)[1] }); }
const gemNear = (x, z, not = -1) => { let best = 0, bd = Infinity; sets.gems.paths.forEach((p, i) => { if (i === not) return; const e = p.at(-1), d = Math.hypot(e[0] - x, e[2] - z); if (d < bd) { bd = d; best = i; } }); return best; };
const GEM_R = gemNear(29.75, 7.55), GEM_L = gemNear(28.85, 7.55, GEM_R);
const gemW = i => { const e = sets.gems.paths[i].at(-1); return P(e[0], e[1] + .02, e[2]); };
const pickR = pVes.add(E.PICK_R, G.pickUp(vesper, { side: 'R', at: gemW(GEM_R), carry: [.05, -.35, .45], lean: .12 }));
const pickL = pVes.add(E.PICK_L, G.pickUp(vesper, { side: 'L', at: gemW(GEM_L), carry: [-.05, -.35, .45], lean: .12 }));
const grabT = (g, t0) => t0 + (g.marks?.grab ?? 20) * F;
const TG_R = grabT(pickR, E.PICK_R), TG_L = grabT(pickL, E.PICK_L);
sets.gems.take(GEM_R, t => (t >= TG_R ? vesper.handR.localToWorld(V(0, -.08, 0)) : null));
sets.gems.take(GEM_L, t => (t >= TG_L ? vesper.handL.localToWorld(V(0, -.08, 0)) : null));
pVes.add(E.UP - 7 * F, G.look(vesper, { at: () => w6.head.getWorldPosition(V(0, 0, 0)), hold: 40, amt: 1, turn: .45, into: 8, out: 10 }));
const w6Route = route([[S.shadow - 1.4, ...W(28.75, 15.2)], [E.LOOMS + .35, ...W(28.95, 10.75)], [END, ...W(28.95, 10.75)]], { leg: w6 });
function forum(t) {
  EW.hide(); sets.ram.frame.visible = false; hideSmears();
  sets.gems.update(t, true); sets.chips.update(t, true); sets.board.update(t, false); sets.sparks.update(t, []);
  const kneel = ease(E.KNEEL, E.KNEEL + 8 * F, t), base = A.blendPose(PV.ready, PV.kneelBeside, kneel, vesper);
  const q = { y: GY, ...A.addPose(base, { headPitch: .1 * kneel }) };
  const posed = pVes.pose(t, VES, q); VES_LAST = { base, q, posed }; act(vesper, VES, t, posed);
  if (t > S.shadow - 1.5) { const r = w6Route(t); act(w6, { ...r, y: GY }, t, { headPitch: .12 }); }
  applyFaces(t, ['vesper']);
}

// ================================================================== VII.19 the melee: Bram's board and cut; the duck and the man beside; a man lost
// In this order: the man at the line's west end is struck down (filmed from the west); the End-Walker who did it comes on at Bram, who
// takes the cut on his board, steps in and cuts it down (the same lens); and where the east end was, the young man and the sergeant, turned to
// an End-Walker who has come round it (filmed from the passage: that fight's line runs east, the men's sword hands to the south)
const LOSTQ = M(26.7, 71.5);
const LOST = FX.boardThenStruck({ q: m0, r: w5, QM: { ...LOSTQ }, u: UW, t0: E.STRUCK, f1: 14, f2: 32, until: E.B19 + .1, seed: 6 });
const w5From = (p => ({ x: p.x, z: p.z }))(LOST.perfR(E.B19));
const F19 = FX.boardThenCut({ q: bram, r: w5, QM: { x: B0.x, z: B0.z }, u: SOUTHV, t0: E.B19, f1: 16, f2: 36, until: S.thins + 1.6, down: 'back', fallDir: mix(WESTV, 1, SOUTHV, .2), lead: 0, r0: w5From, seed: 4 });
const DK0 = S.struck - .3, DKF = t => Math.round((t - DK0) * FPS);
const DUCKF = FX.duckThenBeside({ q: m3, q2: sergeant, r: w2, QM: M(31.5, 71.7), u: EASTV, t0: DK0, f1: DKF(E.DUCK), f2: DKF(E.BESIDE), until: S.harbinger + .8, lead: 0, M2: M(31.2, 70.5), fallKind: 'back', fallDir: mix(EASTV, 1, NORTHV, .3), seed: 5 });
const DUCK_T0 = S.duck - .3; // (the End-Walker is in the picture from here: he comes in the last metre and cuts)
// Bram steps back to his place behind where the line was when his man is down
const TB1 = F19.T2 + .6, bramFrom = F19.perfQ(TB1), bramBack = route([[TB1, bramFrom.x, bramFrom.z], [TB1 + 1.6, B0.x, B0.z, { yaw: SOUTH }], [TB1 + 4, B0.x, B0.z, { yaw: SOUTH }]], { leg: bram, turnTime: .5 });

// ================================================================== VII.20 the Harbinger: in stooping past the ram, straightened (body-acting's rise); the sweep
const LOCKM = [M(31.0, 71.0), M(31.85, 71.0)];
const SW_T0 = E.LOCK + .15, SW_F1 = Math.round((E.SWEEP - SW_T0) * FPS);
const SWEEP = FX.sweepTwoBoards({ r: vex, q1: m3, q2: sergeant, M1: LOCKM[0], M2: LOCKM[1], u: SOUTHV, t0: SW_T0, f1: SW_F1, f2: SW_F1 + Math.round((E.BACKSWING - E.SWEEP) * FPS), lockF: 9, until: S.alone, seed: 7,
  dirs: [mix(NORTHV, 1, WESTV, .1), mix(NORTHV, .95, EASTV, .3)] }); // (thrown north, behind where the two will fight, and clear of it)
const vexIn = route([[S.harbinger - .2, ...W(31.85, 83.0)], [S.harbinger + 1.0, ...W(31.85, 77.9)], [E.RISEUP + .3, ...W(31.8, 76.6)], [SW_T0, SWEEP.start.x, SWEEP.start.z]], { leg: vex, accel: .6 });
const stoop = t => { const h = 1 - ease(E.RISEUP, E.RISEUP + .45, t), hd = 1 - ease(E.RISEUP + .12, E.RISEUP + .65, t); return { lean: .5 * h, spine: .28 * h, headPitch: -.42 * hd + .05 }; };
const VEXQ = { ...SF.swordKit(vex, { hand: 'L' }).low };
// the two who lock their shields step together (the young man from his fight, the sergeant from his)
const wrapA = a => Math.atan2(Math.sin(a), Math.cos(a));
const T_CLOSE = S.harbinger + .6, toLock = [[m3, DUCKF.perfQ(T_CLOSE), LOCKM[0]], [sergeant, DUCKF.m.Q2(T_CLOSE), LOCKM[1]]].map(([f, a, b]) => { const y1 = a.yaw + wrapA(SOUTH - a.yaw); // (they turn from the End-Walker they cut down to the gate)
  return [f, FX.walked(f, lineBody(f), SF.markPath([{ t: T_CLOSE, x: a.x, z: a.z, yaw: a.yaw }, { t: S.lock - .1, x: b.x, z: b.z, yaw: y1, ease: 'smooth' }, { t: S.lock + 1, x: b.x, z: b.z, yaw: y1 }]), T_CLOSE, S.lock + .2)]; });

// ================================================================== VII.21 alone: Bram and Vex-Ahl (clip17/duel.js: the sword-fight test's S2-S10, stood for these two)
const OD = M(30.2, 69.9), DN = [-EASTV[1], EASTV[0]]; // (the fight's line runs east; its lens stands to the south, in the passage, looking into the city: no End-Walker is in these pictures)
const DUEL = makeDuel({ q: bram, r: vex, GY, pose: (f, w, t, q) => act(f, w, t, q), O: OD, u: EASTV, t0: S.alone, DF, V0: { x: SWEEP.V2.x, z: SWEEP.V2.z }, endT: END });
const T_BREAK = DUEL.TBREAK, T_FIND = DUEL.TF, BREAK_AT = DUEL.blows.find(b => b.f === DF.O).point;
sets.board.set({ t0: T_BREAK, at: BREAK_AT, dir: [-.4 * EASTV[0], -.4 * EASTV[1]], up: 2.6, spread: 2.2, ground: GY });
// the clock: the finishing cut in the test's slow motion (15 frames at a fifth, from one frame after it); then he is on his
// knees for a breath (a fifth again, 1.1 s), goes forward at 0.6, and lies
const slow = finisherSlowMo([{ t: T_FIND, weight: 3, res: 'hit', on: 'body', finisher: true }]), KN = T_FIND + 4 * F;
const sF = t => { const w = t <= T_FIND ? t : slow(t); if (w <= KN) return w; const a = w - KN; if (a <= 33 * F) return KN + a * 7 / 33; if (a <= 54 * F) return KN + 7 * F + (a - 33 * F) * .6; return KN + 19.6 * F + (a - 54 * F); };
const filmOf = s => { let lo = S.alone, hi = END + 2; for (let i = 0; i < 44; i++) { const m = (lo + hi) / 2; if (sF(m) < s) lo = m; else hi = m; } return (lo + hi) / 2; };
const T_FLAT = filmOf(DUEL.down.flat ?? T_FIND + 22 * F);
const bramLies = (() => { const p = DUEL.perfB(T_FIND + 4); return { x: p.x, z: p.z }; })();

// ================================================================== VII.22 he walks past the fallen man's shoulder and on up the avenue
const vexFrom = DUEL.perfV(sF(S.over + .35)), [bx, bz] = [bramLies.x, bramLies.z];
const vexOver = route([[S.over + .35, vexFrom.x, vexFrom.z], [S.over + 1.5, vexFrom.x + .3 * WESTV[0] + 1.1 * NORTHV[0], vexFrom.z + .3 * WESTV[1] + 1.1 * NORTHV[1]], [S.over + 2.6, ...W(31.8, 66.0)], [S.over + 4.6, ...W(30.3, 62.0)], [END, ...W(29.7, 56.5)]], { leg: vex }); // (past the fallen man's head and shoulder, between the two men he threw, and on up the avenue)

// ================================================================== the blows, where they land (the smears, sparks on steel, the lenses' kicks, the sound)
const BLOWS = [...[L1, DBF, F19, DUCKF, LOST, SWEEP].flatMap(fg => fg.blows.map(b => ({ ...b, draw: s => fg.draw(s) }))), ...DUEL.blows];
const BURSTS = BLOWS.filter(b => b.on === 'blade' || b.stopped && b.on === 'body' || b.on === 'board' && b.at >= S.alone)
  .flatMap((b, i) => (b.stopped && b.on === 'body' ? [0, 1, 2].map(k => ({ t: b.at, at: b.point, seed: 40 + 3 * i + k, size: 2.2 })) : [{ t: b.at, at: b.point, seed: i + 1 }])); // (the pauldron's burst: three times the streaks, twice the size)
// the blade's own smear on every strike (the test's: the surface its edge swept in the last two frames)
const SMEAR = new Map(), smearOf = f => { if (!SMEAR.has(f)) SMEAR.set(f, SF.createSweep(scene, { color: f === bram || men.includes(f) ? 0xdfefff : 0xcdb8ff })); return SMEAR.get(f); };
const edgeOf = f => { const w = f.props.weapon, len = f.props.tip.position.y; return [w.localToWorld(V(0, len * .22, 0)), w.localToWorld(V(0, len, 0))]; };
const hideSmears = () => { for (const sw of SMEAR.values()) sw.hide(); };
function smearsBefore(s, t) {
  const live = BLOWS.filter(b => b.kind === 'cut' && s > b.at - 3.5 * F && s < b.at + (b.on === 'air' || b.on === 'body' && !b.stopped || b.on === 'board' && b.weight >= 3 && b.at < S.alone ? 4.5 : 1.5) * F); // (the giant's sweep goes on through the boards it throws)
  for (const b of live) { const samples = []; for (let i = 8; i >= 1; i--) { b.draw(s - i * F / 4, t); b.by.updateMatrixWorld(true); samples.push(edgeOf(b.by)); } b.pending = samples; }
  return live;
}
function smearsShow(live) {
  for (const [f, sw] of SMEAR) if (!live.some(b => b.by === f)) sw.hide();
  for (const b of live) { if (!b.by.visible) continue; b.by.updateMatrixWorld(true); smearOf(b.by).show([...b.pending, edgeOf(b.by)], { strength: b.weight >= 3 ? 1.25 : 1 }); }
}

// ================================================================== who is where, shot by shot (the gate)
const shotAt = t => SHOTS.findLast(s => t >= s.at - 1e-6) ?? SHOTS[0];
const within = (t, a, b) => t >= a && t < b;
function gate(t) {
  const name = shotAt(t).name, s = t >= S.alone ? sF(t) : t;
  sets.ram.frame.visible = true; sets.gems.update(t, false); sets.chips.update(t, false);
  const live = smearsBefore(s, t);
  EW.draw(hordeAt(t));
  // ---- the men of the line
  if (t >= E.STRUCK) FX.play(m0, LOST.perfQ(t), t);
  else if (t >= S.chest) standInLine(m0, t, LOSTQ);
  else if (t < E.L1) standInLine(m0, t);
  else if (t < TJ0) L1.draw(t, [m0]);
  else if (t < TJ1) FX.play(m0, m0Back(t), t);
  else DBF.draw(t, [m0]);
  for (const g of GONE) { if (t < g.t1) standInLine(g.f, t); else if (t < g.td) act(g.f, g.rt(t), t, strip(lineIdle.get(g.f)(t))); else FX.play(g.f, g.fall(t), t); }
  if (t >= S.lock) SWEEP.draw(t, [m3, sergeant]);
  else if (t >= T_CLOSE) for (const [f, perf] of toLock) FX.play(f, perf(t), t);
  else if (t >= S.chest) DUCKF.draw(Math.max(t, DK0), [m3, sergeant]);
  else { standInLine(m3, t); standInLine(sergeant, t); }
  // ---- the End-Walkers of the single fights: each runs in, fights, and lies where he fell
  if (t >= E.L1) L1.draw(t, [w1]); else if (t >= W1RUN.t0) W1RUN.draw(t);
  if (t >= DUCK_T0) DUCKF.draw(t, [w2]); else if (within(t, DB_T0, S.lookUp)) DBF.draw(t, [w2]); else if (within(t, W2RUN.t0, DB_T0)) W2RUN.draw(t);
  if (t >= E.B19) F19.draw(t, [w5]); else if (t >= E.STRUCK) LOST.draw(t, [w5]);
  // ---- Bram
  if (bram.props.shield) bram.props.shield.visible = true;
  if (within(t, S.lookUp, S.chest)) act(bram, bramTurn(t), t, strip(bramIdle(t)));
  else if (within(t, S.chest, E.B19)) FX.play(bram, { ...bramIdle(t), ...B0 }, t);
  else if (within(t, E.B19, TB1)) F19.draw(t, [bram]);
  else if (within(t, TB1, TB1 + 1.6)) act(bram, bramBack(t), t, strip(bramIdle(t)));
  else if (within(t, TB1 + 1.6, S.alone)) FX.play(bram, { ...bramIdle(t), ...B0 }, t);
  // ---- the emperor, Valen, Selene
  if (name === 'runDown' || name === 'order') act(emperor, empRun(t), t, fearRunQ);
  if (name === 'flight') { act(emperor, empFlight(t), t, fearRunQ); act(valen, valFlight(t), t, runQ); act(selene, selFlight(t), t, { lean: .12 }); }
  // ---- Vex-Ahl
  if (within(t, S.harbinger - .2, SW_T0)) { const r = vexIn(t); act(vex, r, t, strip(A.addPose(VEXQ, stoop(t)))); }
  else if (within(t, SW_T0, S.alone)) SWEEP.draw(t, [vex]);
  // ---- the two of them
  if (t >= S.alone) {
    DUEL.draw(s, t);
    if (t >= S.over + .35) { const r = vexOver(t); act(vex, r, t, strip(VEXQ)); }
  }
  sets.board.update(t, s >= T_BREAK && t >= S.alone);
  sets.sparks.update(t, BURSTS);
  applyFaces(t, FACE_NAMES);
  smearsShow(live);
}

// ================================================================== faces (facial-acting; the sword-fight test's beats: the one who strikes shouts just before his blow, the one who takes it shows it)
const actors = { bram, emperor, valen, selene, vesper, sergeant, man0: m0, man1: m1, man2: m2, man3: m3 };
const FACE_NAMES = ['bram', 'emperor', 'valen', 'selene', 'sergeant', 'man0', 'man1', 'man2', 'man3'];
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };
const dT = n => S.alone + n * F, atVex = { look: () => headOf(vex).add(V(0, -.62, 0)) }; // (he watches the giant's chest, as a swordsman does: looking up at a head 3 m high put his eyes under his brows)
const face = faceScript({ cast: actors, duration: END, cuts: SHOTS.slice(1).map(s => s.at),
  opening: { bram: 'resolve', emperor: 'fear', valen: 'fear', selene: 'alarm', vesper: 'fear', sergeant: 'pain', man0: 'pain', man1: 'pain', man2: 'pain', man3: 'pain' },
  beats: [
    ...['man0', 'man1', 'man2', 'man3', 'sergeant'].map((n, j) => ({ who: n, t: E.RISE + .3 + .1 * j, emotion: 'resolve', amount: .8 })),
    { who: 'sergeant', t: E.SHIELDS - .1, emotion: 'shout', amount: .95 }, { who: 'sergeant', t: E.SHIELDS + 1.1, emotion: 'fury', amount: .7 },
    { who: 'man0', t: L1.T1 - .2, emotion: 'fury', amount: .8 }, { who: 'man0', t: L1.T1 + .02, emotion: 'pain', amount: .6 }, { who: 'man0', t: L1.T2 - .15, emotion: 'shout', amount: .9 }, { who: 'man0', t: L1.T2 + .3, emotion: 'fury', amount: .7 },
    { who: 'man0', t: DBF.T1 + .02, emotion: 'pain', amount: .5 }, { who: 'man0', t: E.BASH - .2, emotion: 'shout', amount: .95 }, { who: 'man0', t: E.BASH + .4, emotion: 'fury', amount: .7 },
    { who: 'bram', t: S.lookUp, emotion: 'resolve', amount: .7 }, { who: 'bram', t: E.LOOK, emotion: 'notice', amount: .8, look: () => P(27.7, 15.7, 76.5) }, { who: 'bram', t: E.LOOK + .2, emotion: 'alarm', amount: .85, look: () => P(27.7, 15.7, 76.5) },
    { who: 'emperor', t: S.runDown, emotion: 'fear', amount: 1 },
    { who: 'bram', t: E.GO - .1, emotion: 'shout', amount: .9, look: () => headOf(emperor) }, { who: 'bram', t: E.TURN, emotion: 'resolve', amount: .95, look: () => P(29.5, 5.8, 80) },
    { who: 'valen', t: S.flight, emotion: 'fear', amount: .9 }, { who: 'selene', t: S.flight, emotion: 'fear', amount: .8 },
    { who: 'vesper', t: S.chest, emotion: 'surprise', amount: .8, look: () => P(29.3, 5.3, 6.6) }, { who: 'vesper', t: E.KNEEL, emotion: 'fear', amount: .7, look: () => P(29.3, 4.2, 7.6) },
    { who: 'vesper', t: E.UP - .1, emotion: 'alarm', amount: .9, look: () => w6.head.getWorldPosition(V(0, 0, 0)) }, { who: 'vesper', t: E.UP + .25, emotion: 'fear', amount: 1, look: () => w6.head.getWorldPosition(V(0, 0, 0)) },
    { who: 'bram', t: S.bramBlock, emotion: 'fury', amount: .8 }, { who: 'bram', t: F19.T1 + .02, emotion: 'pain', amount: .6 }, { who: 'bram', t: F19.T2 - .15, emotion: 'shout', amount: .9 }, { who: 'bram', t: F19.T2 + .4, emotion: 'resolve', amount: .8 },
    { who: 'man3', t: E.DUCK - .3, emotion: 'fear', amount: .9 }, { who: 'sergeant', t: E.BESIDE - .2, emotion: 'shout', amount: .95 }, { who: 'sergeant', t: E.BESIDE + .3, emotion: 'fury', amount: .7 },
    { who: 'man0', t: LOST.T1 - .2, emotion: 'resolve', amount: .7 }, { who: 'man0', t: LOST.T1 + .02, emotion: 'alarm', amount: .9 }, { who: 'man0', t: LOST.T2 + .02, emotion: 'pain', amount: 1 },
    { who: 'sergeant', t: S.harbinger + .6, emotion: 'alarm', amount: .9 }, { who: 'sergeant', t: E.LOCK, emotion: 'shout', amount: 1 }, { who: 'man3', t: S.lock, emotion: 'fear', amount: .85 },
    { who: 'man3', t: SWEEP.T1 + .02, emotion: 'pain', amount: 1 }, { who: 'sergeant', t: SWEEP.T1 + .05, emotion: 'fear', amount: 1 }, { who: 'sergeant', t: SWEEP.T2 + .02, emotion: 'pain', amount: 1 },
    // the duel
    { who: 'bram', t: S.alone, emotion: 'resolve', amount: 1, ...atVex }, { who: 'bram', t: dT(78), emotion: 'fury', amount: .8, ...atVex },
    { who: 'bram', t: dT(DF.A1), emotion: 'pain', amount: .55, ...atVex }, { who: 'bram', t: dT(DF.A2 - 4), emotion: 'shout', amount: .9, ...atVex }, { who: 'bram', t: dT(DF.A3), emotion: 'pain', amount: .6, ...atVex }, { who: 'bram', t: dT(DF.A3 + 7), emotion: 'fury', amount: .85, ...atVex },
    { who: 'bram', t: dT(DF.B1), emotion: 'pain', amount: .9, ...atVex }, { who: 'bram', t: dT(DF.OFF - 3), emotion: 'shout', amount: 1, ...atVex }, { who: 'bram', t: dT(DF.B2 + 1), emotion: 'alarm', amount: .7, ...atVex },
    { who: 'bram', t: dT(DF.S), emotion: 'pain', amount: .6, ...atVex }, { who: 'bram', t: dT(DF.H - 3), emotion: 'alarm', amount: .85, ...atVex }, { who: 'bram', t: dT(DF.P - 4), emotion: 'shout', amount: 1, ...atVex }, { who: 'bram', t: dT(DF.P + 8), emotion: 'fury', amount: .8, ...atVex },
    { who: 'bram', t: dT(DF.O - 7), emotion: 'alarm', amount: .9, ...atVex }, { who: 'bram', t: dT(DF.O), emotion: 'pain', amount: 1 }, { who: 'bram', t: S.rises + .5, emotion: 'pain', amount: .85 },
    { who: 'bram', t: S.oath - .1, emotion: 'pain', amount: .75, ...atVex }, { who: 'bram', t: E.OATH + 1.6, emotion: 'resolve', amount: .95, ...atVex },
    { who: 'bram', t: E.CRY - .05, emotion: 'shout', amount: 1, ...atVex }, { who: 'bram', t: dT(DF.C1 + 2), emotion: 'fury', amount: 1, ...atVex }, { who: 'bram', t: dT(DF.C2 - 2), emotion: 'shout', amount: .95, ...atVex },
    { who: 'bram', t: T_FIND, emotion: 'pain', amount: 1 }, { who: 'bram', t: E.BREATH + .4, emotion: 'grief', amount: .6 }, { who: 'bram', t: T_FLAT, emotion: 'asleep', amount: 1 },
  ],
  lines: LINES.filter(l => l.face).map(l => ({ ...l, emotion: { bram: l.id === 'b-oath' ? 'resolve' : 'shout', sergeant: 'shout', vesper: 'fear' }[l.face], amount: .85, ...(l.id === 'b-oath' ? { after: 'resolve' } : {}) })),
});
function applyFaces(t, names) { for (const n of names) { if (!actors[n]?.visible) continue; actors[n].updateMatrixWorld(true); } face.apply(t, names.filter(n => actors[n]?.visible), { headShare: .25 }); }

// ================================================================== the lenses
// Every fight is filmed as the sword-fight test films its own: the two side-on and whole, both blades on the lens's side, a gap
// between the bodies, a turn and a push on every hold (pairCam = the test's pairRaw), both sharp (twoSharp), a face close-up
// before a fight (faceCam = the test's face), a blow a shot. The distances are the test's times these bodies' height.
const deep = c => Camera.deepLens(c, c.pos.distanceTo(c.look), 8);
const fixed = (pos, look, fov, rate = .05, from = 0) => pushIn(() => ({ pos: P(...pos), look: P(...look), fov }), { from, rate });
const sharpOn = (cam, f, fstop = 3.2) => (t, k) => { const c = cam(t, k); return { ...c, lens: { fstop, focus: c.pos.distanceTo(headOf(f)) } }; };
const lazy = (make) => { let c = null; return (t, k) => (c ??= make())(t, k); };
const xz = p => ({ x: p.x, z: p.z });
const NW_SIDE = [-SOUTHV[1], SOUTHV[0]], NE_SIDE = [-NW_SIDE[0], -NW_SIDE[1]]; // (the west of a fight on the north-south line: the men's sword hands; and the east: their boards)
const still = (fg, tRef, a = 'perfQ', b = 'perfR') => { const w = { a: xz(fg[a](tRef)), b: xz(fg[b](tRef)) }; return () => w; };
const westOf = (fg, tRef, o, t0) => pairCam(still(fg, tRef), SOUTHV, NW_SIDE, GY)(o, t0), eastOf = (fg, tRef, o, t0) => pairCam(still(fg, tRef), SOUTHV, NE_SIDE, GY)(o, t0);
const DW = t => DUEL.where(sF(t)), pairD = pairCam(DW, EASTV, DN, GY), faceD = faceCam(DW, DN, GY);
const southOf = (fg, tRef, o, t0, b = 'perfR') => pairCam(still(fg, tRef, 'perfQ', b), EASTV, DN, GY)(o, t0);
const follow = (make, opts) => (t, k) => pushIn(() => make(t), opts)(t, k);
// a face, as the test films one before a fight: the lens holds on the head itself, wherever the body has put it, 36 degrees round from the other's eyes
const duelPose = t => DUEL.draw(sF(t), t);
const headCam = (f, other, { az = 36, d = 2.6, dh = 0, up = .02, fov = 27, push = .15, side = DN, prep = duelPose } = {}, t0 = 0) => t => { prep?.(t); const h = headOf(f), o = headOf(other), fx = o.x - h.x, fz = o.z - h.z, n = Math.hypot(fx, fz) || 1, k = az * PI / 180, dd = d * (1 - push * clamp((t - t0) / 2));
  const dx = fx / n * Math.cos(k) + side[0] * Math.sin(k), dz = fz / n * Math.cos(k) + side[1] * Math.sin(k); return { pos: V(h.x + dx * dd, h.y + dh, h.z + dz * dd), look: V(h.x, h.y + up, h.z), fov }; };
const CAMS = {
  // VII.16 (camera-shots S8: from among the defenders, low: the men getting up and falling back to the lens, the first End-Walkers running in beside the ram)
  pour: fixed([27.9, 6.7, 66.0], [27.6, 5.2, 80], 50, .04, S.pour), // (over the helmets of the men getting up and falling back: the lane west of the ram, the first of them running in through the gap)
  shields: sharpOn(follow(t => { standInLine(sergeant, t); const h = headOf(sergeant); return { pos: V(h.x + SOUTHV[0] * 2.5 + WESTV[0] * .9, h.y - .1, h.z + SOUTHV[1] * 2.5 + WESTV[1] * .9), look: h.clone().add(V(0, -.04, 0)), fov: 34 }; }, { from: S.shields, rate: .06 }), sergeant), // (the lead's list: his crest inside the picture; from his sword side, the board not across his face)
  boards: twoSharp(westOf(L1, L1.T1, { az: 18, d: 6.6, h: 1.15, up: 1.4, fov: 40, roll: -.03, turn: 4, push: .4 }, S.boards), m0, w1),           // S6, S10 (the test's block and cut5 lenses; 1.15 m up: the feet over the gate bar's half that lies between)
  boardsCut: twoSharp(westOf(L1, L1.T2, { az: 24, d: 5.2, h: 1.25, up: 1.4, fov: 36, roll: .03, bias: .25, turn: -3, push: .5 }, S.boardsCut), m0, w1), // S10 (cut on action: his cut, nearer; the next man of the line out of the picture)
  bash: twoSharp(westOf(DBF, DBF.T2, { az: 22, d: 6.2, h: 1.2, up: 1.4, fov: 42, roll: .04, bias: .15, turn: -3, push: .4 }, S.bash), m0, w2),   // S6, S7 (the test's bash lens)
  // VII.17
  lookUp: sharpOn(follow(() => ({ pos: P(27.45, 4.5, 70.65), look: headOf(bram).add(V(0, .1, 0)), fov: 36 }), { from: S.lookUp, rate: .06 }), bram, 3.5), // (camera-shots S4: low, from his front left, looking up: the side his face shows from as he looks up)
  runDown: travelCam(t => empRun(t), { side: 1, dist: .5, height: .25, ground: GY, lookUp: 1.35, ahead: 6.5, gain: -3.6, aim: 1, fov: 34, tilt: 9, from: S.runDown }),
  order: sharpOn(follow(() => ({ pos: P(28.2, 5.7, 66.6), look: headOf(bram).add(V(0, -.05, 0)), fov: 42 }), { from: S.order, rate: .04 }), bram), // (the lead's list: his whole head. From up the avenue, where the emperor runs to: his face as he shouts after him, the gate behind him as he turns back to it)
  flight: travelCam(t => empFlight(t), { side: 1, dist: 4.4, height: .6, ground: GY, lookUp: 1.35, ahead: 1.2, gain: -.6, aim: .5, fov: 44, from: S.flight }), // (the lead's list: further off, the heads inside)
  // VII.18 (the lead's list: each lens a third further off, the heads inside)
  chest: fixed([26.5, 4.95, 11.3], [29.3, 5.4, 6.7], 46, .04, S.chest),
  snatch: sharpOn(fixed([32.7, 5.45, 9.25], [29.25, 5.1, 7.8], 46, .05, S.snatch), vesper), // (side-on: the hands going to the gems on the step)
  shadow: sharpOn(fixed([31.45, 5.95, 6.55], [29.1, 6.0, 9.4], 56, .04, S.shadow), vesper, 5.6),
  // VII.19
  bramBlock: twoSharp(westOf(F19, F19.T1, { az: -6, d: 6.6, h: 1.15, up: 1.4, fov: 40, roll: .03, turn: -4, push: .4 }, S.bramBlock), bram, w5), // S6, S10
  bramCut: twoSharp(westOf(F19, F19.T2, { az: -14, d: 5.4, h: 1.2, up: 1.35, fov: 38, roll: -.03, turn: 3, push: .4 }, S.bramCut), bram, w5),       // S10 (cut on action: his cut, nearer, from his face's side; 0.8 m off the west tower)
  duck: twoSharp(southOf(DUCKF, DUCKF.T1, { az: 24, d: 4.6, h: 1.2, up: 1.4, fov: 40, roll: -.04, turn: -4, push: .3 }, S.duck), m3, w2),          // S9 (the test's duck5 lens; north of the gate's east leaf, which stood in the picture's right)
  beside: twoSharp(southOf(DUCKF, DUCKF.T1, { az: 34, d: 4.2, h: 1.4, up: 1.4, fov: 40, roll: .03, turn: 3, push: .2 }, S.beside), sergeant, w2),  // S10 (the test's cut5 lens: from the men's sword side, the End-Walker's fall in the picture)
  struck: twoSharp(westOf(LOST, LOST.T1, { az: 18, d: 6.2, h: 1.2, up: 1.35, fov: 40, roll: -.03, turn: 4, push: .4 }, S.struck), m0, w5),       // S6, S10 (the End-Walker's)
  struckCut: twoSharp(westOf(LOST, LOST.T2, { az: 23, d: 5.0, h: 1.3, up: 1.25, fov: 38, roll: .04, turn: -3, push: .4 }, S.struckCut), m0, w5),  // S10 (cut on action: the cut into him, nearer)
  thins: (c => (t, k) => deep(c(t, k)))(fixed([29.8, 12.6, 63.6], [29.8, 4.2, 73.4], 44, .03, S.thins)),
  // VII.20 (camera-shots S11: a hard cut, then the snap 15% tighter in two frames, low)
  harbinger: snapZoom(pushIn(() => ({ pos: P(30.2, 4.4, 72.9), look: P(31.75, 6.3, 77.6), fov: 44 }), { from: S.harbinger, rate: .05, arc: 3 }), { at: E.RISEUP + .25, by: .15, frames: 2 }),
  lock: sharpOn(fixed([32.9, 5.6, 74.3], [31.5, 5.85, 71.0], 40, .05, S.lock), sergeant, 4), // (from the giant's side: the two faces, the two boards closing)
  sweep: fixed([25.9, 5.4, 73.1], [31.3, 5.6, 72.8], 48, .05, S.sweep), // (side-on from the west: his blade arm, the two boards, the men thrown north)
  // VII.21: the test's shots, one for one (S2 circle and two faces; S3 clashA, clashB; apart; S4 bind, off; S6; S9 duck5, cut5; S8 the blow and over4; S9's faces; S8's run in; S3; S10 slow5)
  alone: twoSharp(fixed([30.3, 5.2, 77.0], [30.2, 5.7, 70.0], 46, .08, S.alone), bram, vex), // (from the passage: Bram alone, and the giant's back coming into the picture)
  faceB: sharpOn(headCam(bram, vex, { az: 36, d: 2.7, fov: 27 }, S.faceB), bram, 2.8),
  faceV: sharpOn(headCam(vex, bram, { az: 40, d: 2.4, dh: .05, fov: 30 }, S.faceV), vex, 2.8), // (level with his eyes: Bram's sword arm under the picture)
  clashA: twoSharp(pairD({ az: -16, d: 5.6, h: .9, up: 1.6, fov: 44, roll: -.04, push: .4 }, S.clashA), bram, vex), // (5.6 m: at 6.8 m the lens stood in the gate's east leaf)
  clashB: twoSharp(pairD({ az: -34, d: 5.0, h: .85, up: 1.75, fov: 46, roll: .05, turn: 4, push: .3 }, S.clashB), bram, vex),
  apart: twoSharp(pairD({ az: -14, d: 6.2, h: .9, up: 1.5, fov: 48, turn: -4, push: .3 }, S.apart), bram, vex),
  bind: twoSharp(pairD({ az: -26, d: 5.0, h: 1.0, up: 2.0, fov: 48, roll: .04, turn: 4, push: .3 }, S.bind), bram, vex), // (the giant's head and his blade inside the picture)
  off: twoSharp(pairD({ az: 16, d: 6.9, h: .9, up: 1.55, fov: 42, roll: -.04, turn: -7, push: .4 }, S.off), bram, vex), // (the giant's: his face and his blade)
  low: twoSharp(pairD({ az: -30, d: 6.2, h: .9, up: 1.15, fov: 40, roll: .03, turn: 5, push: .4 }, S.low), bram, vex),
  under: twoSharp(pairD({ az: -26, d: 6.4, h: .8, up: 1.4, fov: 40, roll: -.04, turn: -5, push: .5 }, S.under), bram, vex),
  pauldron: twoSharp(pairD({ az: -20, d: 5.6, h: 1.0, up: 1.9, fov: 40, roll: .04, turn: 5, push: .4 }, S.pauldron), bram, vex),
  overhead: twoSharp(pairD({ az: -18, d: 6.9, h: .95, up: 1.95, fov: 50, turn: 4, push: .3 }, S.overhead), bram, vex),
  rises: sharpOn(pairD({ az: -28, d: 4.8, h: .9, up: .9, fov: 36, bias: -1, turn: 6, push: .3 }, S.rises), bram, 4), // (the lead's list: one clear figure, Bram, getting up)
  oath: sharpOn(headCam(bram, vex, { az: 30, d: 2.7, fov: 30, push: .14 }, S.oath), bram, 2.4),
  faceV2: sharpOn(headCam(vex, bram, { az: 32, d: 2.5, dh: .05, fov: 30 }, S.faceV2), vex, 2.8),
  oathB: sharpOn(headCam(bram, vex, { az: 18, d: 2.9, fov: 27, push: .2 }, S.oathB), bram, 2.4),
  charge: twoSharp(pairD({ az: -18, d: 6.4, h: .9, up: 1.35, fov: 40, roll: .16, turn: 4, push: 1.0 }, S.charge), bram, vex), // (0.6 m and more west of the east leaf: at 28 degrees the lens grazed it)
  steel: twoSharp(pairD({ az: -26, d: 5.8, h: .8, up: 1.6, fov: 38, roll: -.05, turn: 6, push: .5 }, S.steel), bram, vex),
  finds: twoSharp(pairD({ az: -36, d: 5.4, h: .9, up: 1.35, fov: 40, roll: .04, turn: -3, push: .3 }, S.finds), bram, vex),
  falls: sharpOn(pairD({ az: -26, d: 4.6, h: .9, up: .75, fov: 36, bias: -1, turn: 3, push: .15 }, S.falls), bram, 3.5),
  // VII.22 (crowd-shots S1: a big view that moves)
  over: pushIn(() => ({ pos: V(bx + 2.3 * WESTV[0] + 3.7 * NORTHV[0], GY + 3.6, bz + 2.3 * WESTV[1] + 3.7 * NORTHV[1]), look: V(bx + .9 * EASTV[0], GY + .3, bz + .9 * EASTV[1]), fov: 50 }), { from: S.over, rate: .04 }), // (high, from up the avenue: the fallen man, the giant going by his shoulder, the rest pouring in round them both)
  pours: (() => { const fl = Camera.flight([{ t: S.pours, pos: at('citadel', 36.75, 14.55, 62.3), look: at('citadel', 29.5, 4.5, 68.25), fov: 50 }, { t: END, pos: at('citadel', 36.0, 15.0, 60.5), look: at('citadel', 29.5, 4.5, 66.0), fov: 50 }]); return t => deep(fl(t)); })(), // (the last 30% of the first flight: its start stood inside a roof, 1.5 s of black)
};
// ---- the impacts (camera-shots §4: impactCam with fightTier: no stop on steel; the heavy blows heaviest; no quiet shot shaken)
const IMP = BLOWS.filter(b => b.on !== 'air').map(b => ({ t: b.at, weight: b.weight, res: b.on === 'board' ? 'block' : b.on === 'blade' ? 'parry' : 'hit', on: b.on, at: b.point ?? at('citadel', 29.5, 5.5, 72), dir: [0, -.2, 1], finisher: !!b.finisher }));
const THROWN_LAND = SWEEP.throws.map(th => ({ t: th.land, weight: 1, stop: 0, shake: .06, at: [th.spot[0], GY + .3, th.spot[1]], dir: [0, -1, 0] }));
const BREAK_IMP = [{ t: T_BREAK, weight: 3, felt: true, stop: 0, shake: .22, punch: .05, at: BREAK_AT, dir: [0, -.6, -1] }];
for (const n of ['boards', 'boardsCut', 'bash', 'bramBlock', 'bramCut', 'struckCut', 'duck', 'beside', 'struck', 'clashA', 'clashB', 'bind', 'off', 'low', 'under', 'pauldron', 'steel', 'finds']) CAMS[n] = impactCam(CAMS[n], IMP, { tier: fightTier });
CAMS.overhead = impactCam(CAMS.overhead, [...IMP, ...BREAK_IMP], { tier: fightTier });
CAMS.sweep = impactCam(CAMS.sweep, [...IMP, ...THROWN_LAND], { tier: fightTier });
CAMS.falls = impactCam(CAMS.falls, [{ t: T_FLAT, weight: 1, stop: 0, shake: .05, at: [bx, GY + .2, bz], dir: [0, -1, 0] }]);
const shots = SHOTS.map(shot => { const c = CAMS[shot.name]; return { ...shot, cam: (t, k) => { const o = c(t, k); return o.lens ? o : deep(o); } }; });

compactCast(cast, { skipHidden: true });
const SOUND = makeSound({ blows: BLOWS.map(({ draw, by, to, pending, ...b }) => b), thrown: THROWN_LAND.map(l => l.t), shieldBreak: T_BREAK, find: T_FIND, grabs: [TG_R, TG_L], kneelFall: T_FLAT });
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 117, ...MIX, ...opts });
K.glareGuard(stage, { bash: { exposure: 0.5, bloom: { threshold: 3 } }, struckCut: { exposure: 0.5, bloom: { threshold: 3 } }, bramBlock: { exposure: 0.5, bloom: { threshold: 3 } }, sweep: { exposure: 0.45, bloom: { threshold: 3 } } }); // (2026-12-11, the glare fix: a soldier's, an End-Walker's and Vex's face washed by a flash and its bloom; common.js glareGuard)
await director.mount({
  shots, light: (site, t) => sets.light(site, t), directors: { gate, forum }, soundtrack, wavBase64,
  reset() { EW.hide(); hideSmears(); },
});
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
const r2 = v => +(+v).toFixed(2), back = (wx, wz) => { const o = W(0, 0); return [r2((wx - o[0]) * EASTV[0] + (wz - o[1]) * EASTV[1]), r2((wx - o[0]) * SOUTHV[0] + (wz - o[1]) * SOUTHV[1])]; }; // (world -> the place's x, z)
Object.assign(window.pilot, { cast, fps: FPS, sound: SOUND, compact: compactPilot(), checkSolids, times: E, shotsList: SHOTS,
  debug: { stage, sets, BLOWS, IMP, T_BREAK, T_FIND, T_FLAT, GEM_R, GEM_L, SF, A, DUEL, sF, filmOf, back, L: { ground: GY, show: FX.place },
    report: () => [...L1.report, ...DBF.report, ...F19.report, ...DUCKF.report, ...LOST.report, ...SWEEP.report, ...DUEL.report],
    // who is where at film time t, in the place's own x and z: [feet, head] of everyone shown, and the copies
    layout: t => { window.pilot.renderFrame(t); const out = {}; for (const a of cast) { if (!a.visible) continue; a.updateMatrixWorld(true); const h = a.head.getWorldPosition(V(0, 0, 0)); out[a.name] = [...back(a.position.x, a.position.z), ...back(h.x, h.z), r2(h.y - GY)]; } out.copies = hordeAt(t).map(i => [i.key, ...back(i.x, i.z), i.attack ? 'strikes' : 'runs']); return out; },
    // how near a dodged blade passes the head it was cut at (sword-fight known limit 11b): [frame from the contact, blade to head centre (m), head height, blade height there]
    pass: (att, tgt, T0, n0 = -4, n1 = 6) => { const out = []; for (let i = n0; i <= n1; i++) { window.pilot.renderFrame(T0 + i * F); att.updateMatrixWorld(true); tgt.updateMatrixWorld(true);
      const a = att.props.weapon.getWorldPosition(V(0, 0, 0)), b = att.props.tip.getWorldPosition(V(0, 0, 0)), h = tgt.head.getWorldPosition(V(0, 0, 0)), ab = b.clone().sub(a), k = clamp(h.clone().sub(a).dot(ab) / ab.lengthSq()), c = a.clone().addScaledVector(ab, k);
      out.push([i, r2(c.distanceTo(h)), r2(h.y - GY), r2(c.y - GY)]); } return out; },
    dodges: () => { const d = window.pilot.debug; return { 'the rising cut he steps back from': d.pass(vex, bram, S.alone + DF.B2 * F), 'the head cut he ducks': d.pass(vex, bram, S.alone + DF.H * F), 'the young man\'s duck': d.pass(w2, m3, DUCKF.T1) }; } } });
