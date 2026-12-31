import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import * as Camera from '../../../cineCrowdShots.js';
import { framedShot, pushIn, shotKind, twoSharp, snapZoom } from '../../../cineShots.js';
import { impactCam, fightTier } from '../../../cineCamera.js';
import { faceScript } from '../../../cineFaceAct.js';
import { route } from '../../../cineGait.js';
import { panicRun } from '../../../cineCatapultOpusPanic.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import * as S from '../../../cineSwordFight.js';
import { createMinecraftSword } from '../../../minecraftWeapons.js';
import { wristFists } from '../../../ironFigure.js';
import { CAST, buildEntry } from '../castIndex.js';
import * as EC from '../cast.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { makeSets, DAIS } from './clip05/sets.js';
import { CUTS, E, END, FPS, FRAMES, LINES, S as SH, SHOTS, warp, film } from './clip05/timeline.js';
import { MIX, makeSound } from './clip05/sound.js';
export { END, E, FPS, FRAMES, LINES, MIX, warp, film };
export const S_ = SH;

// Clip 5 (I.4's second half, "The double coup"), re-made 2026-12-27 on the user's note (NOTES B-55; the plan: clip05/ANNOTATED_STORY.md). Every moment is its skill's:
// the seat is clip 3's (Xander's sprawl on the same throne; Wylan takes the very same pose); the runs are cineGait's route with cineActing's runStyle; the two finishers are SWORD_FIGHT S10
// (swordFightMoves.js 295-335, 365-371, 426: standCut, goDown, onStruck, the man on the ground, finisherSlowMo); the catch and the jam ARM_GESTURES' catchIt and handOn; the panic CATAPULT's panicRun;
// the faces FACIAL_ACTING's; the lenses CAMERA_SHOTS'. The bodies run on scene time, the film on warp(t) (timeline.js).
const sets = await makeSets();
const { stage, scene, at } = sets;
const { PI, min, max, hypot, atan2, sin, cos } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = (x, y, z) => V(...at(x, y, z));
const [OX, , OZ] = at(0, 0, 0);
const W2 = (x, z) => { const [wx, , wz] = at(x, 0, z); return { x: wx, z: wz }; };
const yawTo = (a, b) => atan2(-(b.x - a.x), -(b.z - a.z));
const GY = DAIS, NAVE = 6, EAST = -PI / 2, WEST = PI / 2, F_ = 1 / FPS;
const lin = (t, a, b) => min(1, max(0, (t - a) / (b - a))), smooth01 = (a, b, x) => T.MathUtils.smoothstep(x, a, b);
/** The floor under a man: the nave, the three half-steps of the dais (clip 9's stepY), the dais. */
const floorAt = (wx, wz) => { const x = wx - OX, z = wz - OZ; return z < 24.5 || z > 39.5 ? NAVE : NAVE + [[8.3, 8.7], [9.3, 9.7], [10.3, 10.7], [11.3, 11.7]].reduce((y, [a, b]) => y + .5 * lin(x, a, b), 0); };

// ================================================================== the cast (cast.html's figures, made by the same calls)
const copy = async (id, make, name) => { const entry = { ...CAST.find(e => e.id === id), make }; const { figure } = await buildEntry(entry); figure.name = name; return figure; };
const N_NOBLES = 8, N_GUARDS = 8;   // (five ministers speak or shake their heads; three more stand across the runner; two of the guards are the throne's own)
const [xander, wylan, cap0, cap1, ...rest5] = await Promise.all([
  K.makeFigure('xander', { name: 'xander' }), K.makeFigure('wylan', { name: 'wylan' }),
  copy('frontierCaptain0', () => EC.frontierCaptain(0), 'cap0'), copy('frontierCaptain0', () => EC.frontierCaptain(1), 'cap1'),
  ...Array.from({ length: N_NOBLES }, (_, k) => copy('qiNoble0', () => EC.qiNoble(k), `noble${k}`)),
  ...Array.from({ length: N_GUARDS }, (_, k) => copy('qiSwordsman0', () => EC.qiSwordsman(k), `guard${k}`)),
]);
const nobles = rest5.slice(0, N_NOBLES), guards = rest5.slice(N_NOBLES), caps = [cap0, cap1];
xander.props.crown.visible = true;
// the game's iron sword in the right fist, with the tip the sword-fight kit reads; hidden until it is drawn (INVENTIONS I5-1); the guards come with theirs out
async function arm(f) {
  for (const k of ['sword', 'weapon', 'spear']) if (f.props?.[k]) { f.props[k].parent?.remove(f.props[k]); delete f.props[k]; }
  const sw = await createMinecraftSword(f.handR, 'iron_sword', { length: .98, depth: .062 });
  const pommel = new T.Object3D(); pommel.name = 'PommelGrip'; pommel.position.set(0, -.12, 0); sw.add(pommel); sw.userData.pommelGrip = pommel;
  sw.userData.mcSword = true; sw.userData.hold = 'upright';
  f.props.sword = sw; f.props.weapon = sw; const tip = new T.Object3D(); tip.position.y = .98; sw.add(tip); f.props.tip = tip;
  A.gripAtGuard(sw); wristFists(f); sw.visible = false;
}
const armed = [wylan, cap0, cap1, ...guards];
await Promise.all(armed.map(arm));
const cast = [xander, wylan, ...caps, ...nobles, ...guards];
for (const f of cast) for (const k of ['shield', 'bow']) if (f.props?.[k]) f.props[k].visible = false;
for (const f of [xander, ...nobles]) for (const k of ['sword', 'weapon']) if (f.props?.[k]) f.props[k].visible = false;   // (the court carries no blades: B-02)
const story = { id: 'broken-blocks-2-clip05', subsEndAtCut: true, title: '临淄', englishTitle: 'The double coup', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: SH.seat + 1.0, duration: END, fps: FPS, lines: LINES, labels: [], draftVoice: 'take' };
const director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const REST = A.addPose(A.POSES.restStand, { lean: .05, spine: .05, headPitch: .03 });
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };
const END_S = warp(END) + .1, END_F = Math.round(END_S * FPS), fr = t => Math.round(t * FPS);
const play = (fig, p, t = 0, y = GY) => { const r = A.resolve(fig, { y }, p); act(fig, { x: r.x, z: r.z, yaw: r.yaw, y }, t, { ...r.q, y, ...(p.lie ? { lie: p.lie } : {}) }); return r; };
const place = (fig, p, mark, t = 0) => play(fig, { ...p, x: mark.x, z: mark.z, yaw: mark.yaw }, t);
const L = { ground: GY, show: place };
const upper = p => { const { footL, footR, hips, x, z, yaw, phase, stride, ...rest } = p; return rest; };

// ================================================================== standing and going about: a route, a living idle where it stands, a run's own carriage where it goes
const idleOf = (seed, { energy = .12, base = REST, carry = null } = {}) => A.idle(seed, { base, kinds: ['glance', 'adjust', 'shiftFoot'], energy, alive: .8, arms: .3, ...(carry ? { carry } : {}) });
const go = (fig, keys, o = {}) => { const r = route(keys.map(([t, x, z, k]) => { const w = W2(x, z); return [t, w.x, w.z, k]; }), { leg: fig, accel: o.accel ?? .35, turnTime: o.turn ?? .4 });
  return { r, idle: o.idle, carry: o.carry ?? 'pump', way: o.way, who: o.who ?? {}, add: o.add }; };
function goAt(fig, g, t) {
  const w = g.r(t), y = floorAt(w.x, w.z), more = g.add?.(t) ?? null;
  if (!w.moving) { const p = { ...g.idle(t), x: w.x, z: w.z, yaw: w.yaw }; play(fig, more ? { ...A.addPose(p, more), x: w.x, z: w.z, yaw: w.yaw } : p, t, y); return; }
  const q = g.way ? panicRun(w, g.way, g.who, t) : A.runStyle(w, { carry: g.carry, who: g.who });
  act(fig, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase, stride: w.stride, run: w.run, y }, t, { ...q, y, ...(more ?? {}) });
}

// ================================================================== the throne: clip 3's sprawl (clip03.js SPRAWL), for whoever sits there
const SEAT = { ...W2(15.45, 32), yaw: WEST }, SEAT_H = .69;
const sprawl = f => ({ crouch: (f.legLen + (f.spec.hipLift ?? 0)) * f.scale.x - SEAT_H, legL: 1.5, kneeL: 1.5, legR: 1.5, kneeR: 1.5, lean: -.2, spine: -.05, headPitch: .05, headRoll: .1, legLz: -.3, legRz: .3 });
const sitAt = (f, idle, t, more = {}) => act(f, { ...SEAT, y: GY }, t, { ...upper(idle(t)), ...sprawl(f), ...more, y: GY });

// ================================================================== sword-fight's helpers (army-rush-battle, as episode 1 clip 17's fights.js)
const live = (seed, base = REST, carry = null) => A.idle(seed, { base, kinds: ['shiftFoot', 'adjust'], energy: .6, alive: 1.5, rate: .55, period: 1.1, arms: .3, ...(carry ? { carry } : {}) });
function script(fig, t0, to, seed = 1, leads = A.SWING_LEAD) {
  const keys = []; let played = null;
  const body = () => {
    if (played) return played;
    const ph = S.phrase(fig, keys, { t0, life: S.breath(seed, .6), leads });
    const Kk = [...keys].sort((a, b) => a.f - b.f), all = []; for (let i = 1; i < Kk.length; i++) if (Kk[i].f > Kk[i - 1].f && Kk[i].pose !== Kk[i - 1].pose) all.push({ from: t0 + Kk[i - 1].f * F_, to: t0 + Kk[i].f * F_, ease: Kk[i].ease ?? 'smooth' });
    return (played = S.keepBlade(fig, ph, all));
  };
  const api = {
    key(f, p, e, name) { keys.push({ f, pose: p, ease: e, name }); return api; },
    cut(c, f, { from, then = from, stopped = false, hold = 2, settle = 4, wind, top } = {}) { const fr_ = { ...(wind !== undefined ? { wind } : {}), ...(top !== undefined ? { top } : {}) }; keys.push(...S.blowKeys(c, f, { from, then, stopped, hold, press: stopped ? 0 : .03, frames: { settle, ...fr_ } })); return api; },
    perf(mark) { const fw = S.footwork(fig, body(), mark, { from: t0, to }); const fn = t => { const p = fw(t); if (p.x !== undefined) return p; const m = mark(t); return { ...p, x: m.x, z: m.z, yaw: m.yaw }; }; fn.steps = fw.steps; return fn; },
  };
  return api;
}
const facingMarks = (kA, kB, t0) => { const pa = S.markPath(kA, { t0 }), pb = S.markPath(kB, { t0 }); return [S.markPath(kA, { t0, face: t => { const p = pb(t); return [p.x, p.z]; } }), S.markPath(kB, { t0, face: t => { const p = pa(t); return [p.x, p.z]; } })]; };
const mk = (f, m, o = {}) => ({ f, x: m.x, z: m.z, ...(m.turn !== undefined ? { yaw: m.turn } : {}), ...o });
const inAt = (f, m) => [mk(f - 5, m, { ease: 'smooth' }), mk(f, m)];
const settle = build => { let m = build(null); for (let i = 0; i < 2; i++) m = build(m); return m; };
/** S10's finisher: `by` comes from `start`, cuts `on` at time T as he stands at `mark`, along `line`; then he draws off to `off`. On `on`'s side: alarm, his guard if he has one. */
function finisher({ by, on, T: Tc, start, mark, line, off, offAt = 60, offIn = 40, seeds, guardOf = null }) {
  const kit = S.swordKit(by, { hand: 'R' }), c = kit.cut('level'), f = fr(Tc), ALARM = guardOf ?? A.addPose(REST, { lean: -.1, spine: -.05, headPitch: -.1 });
  const out = settle(prev => {
    const s = S.standCut(by, c, on, { on: 'body', taking: prev ? prev.O(f * F_) : ALARM, mark, line, at: Tc, ...L }), C = s.attacker;
    const [mB, mO] = facingMarks([mk(0, start), mk(f - 15, start), ...inAt(f, C), mk(f + offAt, C), ...(off ? [mk(f + offAt + offIn, off, { ease: 'smooth' })] : []), mk(END_F, off ?? C)], [mk(0, mark), mk(END_F, mark)], 0);
    const gB = live(seeds[0], kit.guard, 'R'), lO = live(seeds[1], ALARM, guardOf ? 'R' : null);
    const sB = script(by, 0, END_S, seeds[0]).key(0, gB).key(f - 20, gB, 'smooth').cut(c, f, { from: kit.guard, then: c.through, hold: 2, settle: 5, wind: 8 }).key(f + 16, kit.guard, 'smooth');
    const sO = script(on, 0, END_S, seeds[1]).key(0, lO).key(END_F, lO);
    return { sB, sO, B: null, O: sO.perf(mO), mB, mO, C, rep: s };
  });
  return { ...out, kit };
}

// ================================================================== the first coup
const XM = W2(14.0, 34.3), W_IN = W2(12.95, 32.5);
const fA = finisher({ by: wylan, on: xander, T: E.T1, start: W_IN, mark: XM, line: [.42, .9], seeds: [3, 4] });
const KW = fA.kit;
{ const lowW = live(12, KW.low, 'R'); fA.sB.key(fr(E.CAT + .4), live(8, KW.guard, 'R'), 'smooth').key(fr(E.CAT + 1.3), lowW, 'smooth', 'the sword dropped to his hip').key(END_F, lowW); }
const perfWA = fA.sB.perf(fA.mB);
const fallX = S.goDown(xander, { kind: 'cut', on: 'body', weight: 2 }, { kind: 'back', at: E.T1, from: fA.O(E.T1), mark: fA.mO(E.T1), dir: [.12, .99], ground: GY });

// ================================================================== the second: the first guard up the steps
const WM = W2(13.9, 30.3), G_IN = W2(12.1, 31.5);
const fB = finisher({ by: guards[0], on: wylan, T: E.T2, start: G_IN, mark: WM, line: [.72, -.69], off: W2(12.3, 33.5), offAt: 14, offIn: 34, seeds: [9, 10], guardOf: KW.guard });
fB.sB.key(END_F, live(11, fB.kit.guard, 'R')); const perfG0 = fB.sB.perf(fB.mB);
const fallW = S.goDown(wylan, { kind: 'cut', on: 'body', weight: 2 }, { kind: 'back', at: E.T2, from: fB.O(E.T2), mark: fB.mO(E.T2), dir: [.25, -.97], ground: GY });

// ================================================================== where everyone else is (hall coordinates)
// the ministers: five north of the runner, three south of it, clear of the braziers and the pillars; in the chaos each in a lane of his own; then five in a row before the empty throne
const N0 = [[7.0, 27.9], [6.2, 28.4], [5.4, 28.9], [4.6, 29.4], [3.8, 29.9], [6.5, 35.0], [5.2, 35.6], [3.9, 35.0]];
const ROW = [[12.7, 32], [13.1, 30.1], [12.8, 31.05], [13.1, 33.9], [12.8, 32.95]];                                  // (noble0 the eldest in the middle; noble1 for Haldor, noble3 for Jasper at the ends)
const BACK_AT = [.42, .1, 0, .22, .06].map(d => E.BACK + d);
const toThrone = ([x, z]) => yawTo({ x, z }, { x: 15.4, z: 32 });
const nIdle = nobles.map((_, i) => idleOf(31 + i * 3, { energy: .1, base: i % 2 ? A.mirrorPose(REST) : REST }));
// five heads say no, each at his own moment and pace (FACIAL_ACTING: the head's own turn, as a pose key under the look)
const NO = [.55, 0, .3, .12, .75], noAt = (i, t) => { const k = t - E.SHAKE - NO[i], n = [1.1, 1.35, 1.15, 1.5, 1.25][i]; return i < 5 && k > 0 && k < n ? { headYaw: .38 * sin(k * [10.5, 13, 11.5, 14.5, 12][i]) * smooth01(0, .12, k) * (1 - smooth01(n - .25, n, k)) } : null; };
const C0 = CUTS.chaos, LANE = [[-6.5, 5.6, 29.3, 'reel'], [6.6, -5, 28.2, 'cover'], [6.8, -5.6, 34.6, 'back'], [-7, 5, 35.7, 'chest'], null, [-9, 1.5, 30.4, 'pump'], [8, -3.5, 33.5, 'cover'], [2, -10, 36.6, 'back']];
const nGo = nobles.map((n, i) => {
  const stand = go(n, [[-1, ...N0[i], { yaw: toThrone(N0[i]) }]], { idle: nIdle[i], add: t => noAt(i, t) });
  let run;
  if (i === 4) { const ring = Array.from({ length: 29 }, (_, k) => [C0 - .6 + k * .235, 4.2 + 1.35 * sin(k * PI / 5), 32 + 1.35 * cos(k * PI / 5)]); run = go(n, ring, { idle: nIdle[i], way: 'arms', accel: .05, who: { phase: .7 } }); }   // (round and round on the carpet)
  else { const [x0, x1, z, way] = LANE[i]; run = go(n, [[C0 - .5, x0, z], [C0 + 3.6, x1, z + .25 * (i % 2 ? 1 : -1)]], { idle: nIdle[i], way, accel: .1, who: { phase: i * 1.3 } }); }
  const spot = ROW[i] ?? [[5.4, 35.2], [4.0, 35.6], [2.7, 35.1]][i - 5], row = go(n, i < 5
    ? [[-1, ...spot, { yaw: toThrone(spot) }], [BACK_AT[i], ...spot, { back: true }], [BACK_AT[i] + .55, spot[0] - .55, spot[1], { yaw: toThrone(spot) }]]
    : [[-1, ...spot, { yaw: toThrone(spot) }]], { idle: nIdle[i], accel: .15 });
  return t => (t < C0 ? stand : t < CUTS.ring ? run : row);
});
// the captains: behind Wylan; up with their swords to hold the court off; then, with the guards at the door, one bolts for the side door and the other after him
const capGo = caps.map((c, i) => { const f0 = E.FLEE + (i ? 0 : .45), idle0 = idleOf(21 + i), idle1 = live(23 + i, S.swordKit(c, { hand: 'R' }).guard, 'R');
  return go(c, [[-1, 4.7, i ? 32.95 : 31.05, { yaw: EAST }], [E.GO + .1 * i, 4.7, i ? 32.95 : 31.05], [E.GO + 1.0 + .1 * i, 7.6, i ? 34.1 : 32.9, { yaw: WEST }], [f0, 7.6, i ? 34.1 : 32.9], [f0 + (i ? .75 : .95), 7.7, 38.2], [f0 + (i ? 1.3 : 1.5), 9.7, 40.8], [f0 + 2.9, 17.6, 43], [f0 + 3.9, 23, 43]],
    { idle: t => (t < E.DRAW + .1 ? idle0(t) : idle1(t)), carry: 'weapon', who: { phase: i * 2 } }); });
// the guards: in by the main door in two files, the first straight up to the throne; the rest fill the nave. In the chaos they run every way; then they stand, and look at each other
const RUN = 6.1, gIdle = guards.map((g, i) => live(51 + 2 * i, S.swordKit(g, { hand: 'R' }).guard, 'R')), gRest = guards.map((_, i) => idleOf(71 + 2 * i, { energy: .06, carry: 'R' }));
const G_TO = [[10.9, 31.2], [10.9, 32.9], [8.0, 30.9], [8.0, 33.2], [6.4, 31.1], [6.4, 33.0], [4.8, 30.9], [4.8, 33.2]];
const G_RUN = [null, null, [-2, -13, 31.4], [-4, -15, 32.6], [-14, -2, 30.5], [-16, -4, 33.6], [-1, -12, 34.8], [-3, -14, 29.3]];
const G_STAND = [[16.4, 27.6], [16.4, 36.4], [6, 29.6], [6, 34.4], [3.2, 29.8], [3.2, 34.2], [.4, 29.6], [.4, 34.4]];   // (two flank the throne; six along the runner, as a guard of honour for nobody)
const gGo = guards.map((g, i) => {
  const lane = i % 2 ? 32.8 : 31.2, rank = i >> 1, [tx, tz] = G_TO[i], x0 = -9 - rank * 1.7 - (i % 2) * .7, t0 = CUTS.doors - .3, d = hypot(tx - x0, tz - lane);
  const inn = go(g, [[t0, x0, lane], [t0 + d * .75 / RUN, x0 + (tx - x0) * .75, lane], [t0 + d / RUN + .1, tx, tz, { yaw: yawTo({ x: tx, z: tz }, { x: 14.5, z: 31.5 }) }]], { idle: gIdle[i], carry: 'weapon', accel: .12, who: { phase: i * 1.1 } });
  const run = G_RUN[i] ? go(g, [[C0 - .4, G_RUN[i][0], G_RUN[i][2]], [C0 + 3.5, G_RUN[i][1], G_RUN[i][2]]], { idle: gIdle[i], carry: 'weapon', accel: .1, who: { phase: i } }) : null;
  const s = G_STAND[i], post = go(g, [[-1, ...s, { yaw: i < 2 ? WEST : yawTo({ x: s[0], z: s[1] }, { x: 12.5, z: 32 }) }]], { idle: gRest[i] });
  return t => (t < C0 ? inn : t < CUTS.ring ? run ?? post : post);
});

// ================================================================== the crown: Xander's head, in the air to Wylan's hand, on Wylan's head sideways, then in the air to the throne's cushion and a roll to rest (clip 8 lifts it from there)
const pW = G.perform(wylan);
const crown = xander.props.crown, HOME = { parent: crown.parent, pos: crown.position.clone(), quat: crown.quaternion.clone(), scale: crown.scale.clone() };
const WS = crown.getWorldScale(V(0, 0, 0)).clone(), qy = y => new T.Quaternion().setFromAxisAngle(V(0, 1, 0), y), qa = (axis, a) => new T.Quaternion().setFromAxisAngle(axis, a);
let flightA = null, mJ = null, flightB = null, dropS = null, AT = V(0, 0, 0), LAND = null, ROLL = null, twin = null, T_JAM = Infinity;
const T_LEAVE = E.T1 + .04, T_FLY2 = E.T2 + .06, FLY2 = .7, ROLL_T = .95;
function prepare() {
  bodies(T_LEAVE); const cs = crown.getWorldPosition(V(0, 0, 0));
  bodies(E.CAT); const wh = headOf(wylan), wp = wylan.position, dir = V(XM.x - wp.x, 0, XM.z - wp.z).normalize();
  AT = V(wh.x + dir.x * .45, wh.y - .5, wh.z + dir.z * .45);
  flightA = G.flight(cs, AT, { time: E.CAT - T_LEAVE });
  const gC = G.catchIt(wylan, { at: AT, arrive: 9, keep: 10, rest: false }); delete gC.R;
  pW.add(E.CAT - gC.marks.caught / FPS, gC);
  mJ = pW.add(E.CAT + .5, G.handOn(wylan, { side: 'L', of: wylan, spot: 'crown', hold: 8, pats: 0, lean: .02 })); T_JAM = mJ.on;
  bodies(T_FLY2); const hd = headOf(wylan); LAND = P(15.25, DAIS + .58, 32.45);
  flightB = G.flight(hd, LAND, { time: FLY2 });
  ROLL = { d: new T.Vector2(.8, -.6).normalize(), len: .4 };
  const LET_GO = E.T2 + .12; bodies(LET_GO); const sw = wylan.props.sword; sw.updateMatrixWorld(true);   // (his sword leaves his hand: SWORD S10's dropPath)
  dropS = A.dropPath({ from: { pos: sw.getWorldPosition(V(0, 0, 0)), quat: sw.getWorldQuaternion(new T.Quaternion()) }, at: LET_GO, ground: GY, dir: [.25, -.97], frames: 8, far: .45 });
}
function crownAt(t) {
  const setWorld = (p, q) => { if (crown.parent !== scene) scene.add(crown); crown.position.copy(p); crown.quaternion.copy(q); crown.scale.copy(WS); };
  if (t < T_LEAVE || !flightA) { if (crown.parent !== HOME.parent) HOME.parent.add(crown); crown.position.copy(HOME.pos); crown.quaternion.copy(HOME.quat); crown.scale.copy(HOME.scale); }
  else if (t < E.CAT) { const k = t - T_LEAVE; setWorld(flightA.at(k), qy(k * 9).multiply(qa(V(1, 0, 0), k * 11))); }
  else if (t < T_JAM) { if (crown.parent !== wylan.handL) wylan.handL.add(crown); crown.position.set(0, -.1, 0); crown.quaternion.identity(); crown.scale.copy(WS).divideScalar(wylan.scale.x); }
  else if (t < T_FLY2) { if (crown.parent !== wylan.head) wylan.head.add(crown); crown.position.copy(HOME.pos); crown.position.x = 0; crown.position.y -= .02; crown.quaternion.setFromAxisAngle(V(0, 0, 1), .95); crown.scale.copy(WS).multiplyScalar(.75).divideScalar(wylan.scale.x); }
  else if (t < T_FLY2 + FLY2) { const k = t - T_FLY2; setWorld(flightB.at(k), qy(k * 7).multiply(qa(V(1, 0, 0), k * 13))); }
  else { // lands on the cushion on its rim, rolls a hand's breadth, wobbles twice and lies flat (INVENTIONS I5-4)
    const k = min(1, (t - T_FLY2 - FLY2) / ROLL_T), e = (1 - k) * (1 - k), tilt = 1.25 * e * (.5 + .5 * cos(4 * PI * k)), ax = V(ROLL.d.y, 0, -ROLL.d.x).normalize();
    setWorld(LAND.clone().add(V(ROLL.d.x * ROLL.len * (1 - e), 0, ROLL.d.y * ROLL.len * (1 - e))), qa(ax, tilt).multiply(qy(k * 5 * (1 - k))));
  }
}
function things(t) {
  wylan.props.sword.visible = t >= E.DRAW && t < E.T2 + .12; caps.forEach((c, i) => { c.props.sword.visible = t >= E.DRAW + .12 + .1 * i; }); guards.forEach(g => { g.props.sword.visible = true; });
  crownAt(t);
  if (twin) { const d = dropS ? dropS(t) : null; twin.visible = !!d; if (d) { twin.position.copy(d.pos); twin.quaternion.copy(d.quat); } }   // (Wylan's sword, let go)
  sets.fires.forEach((f, i) => { f.userData.update(t + i * .37, 1); if (sets.dim[i] !== 1) f.traverse(o => { if (o.isPointLight) o.intensity *= sets.dim[i]; }); });   // (the two lamps by the throne: a brazier's own light at a quarter, by a white wall)
}

// ================================================================== bodies
const xIdle = A.idle(31, { base: REST, energy: .04, kinds: ['adjust', 'glance'] }), wSit = A.idle(33, { base: REST, energy: .06, kinds: ['glance'], carry: 'R' });
const xRun = go(xander, [[E.BOLT, 14.5, 32.0], [E.AT + .1, 14.0, 34.3]], { idle: idleOf(5), accel: .1 });
const wDrawn = live(14, KW.guard, 'R'), wIdle = idleOf(7);
const wRun = go(wylan, [[-1, 7.4, 32, { yaw: EAST }], [E.GO, 7.4, 32], [E.AT, 12.95, 32.5]], { carry: 'weapon', accel: .2, idle: t => { const k = smooth01(E.DRAW, E.DRAW + .2, t); return k <= 0 ? wIdle(t) : k >= 1 ? wDrawn(t) : A.blendPose(wIdle(t), wDrawn(t), k, wylan); } });
const lain = p => (p.lie === 'back' ? { ...p, kneeL: 0, kneeR: 0, legL: max(0, p.legL ?? 0), legR: max(0, p.legR ?? 0) } : p);   // (BODY_ACTING's lying man: bodyActingBasics.js:262-271)
const flatSooner = (fall, t, p) => (!p.lie && Math.abs(p.fly ?? 0) > 1.1 && fall.flat ? fall(max(t + 1 / 30, fall.flat + 1e-4)) : p);
/** A man cut down, grounded on the dais top within 1 cm (the grip sweep, B-38). */
function downAt(f, fall, t) {
  const p = lain(flatSooner(fall, t, fall(t))), r = A.resolve(f, { y: GY }, p), w = { x: r.x, z: r.z, yaw: r.yaw, y: GY }, q = { ...r.q, y: GY, ...(p.lie ? { lie: p.lie } : {}) }; act(f, w, t, q);
  f.updateMatrixWorld(true); const under = GY - A.lowestOf(f); if (under > .012) { if (p.lie) { f.position.y += under - .008; f.updateMatrixWorld(true); } else act(f, w, t, { ...q, crouch: (q.crouch ?? 0) - (under - .008) }); }
}
function xanderAt(t) {
  if (t > E.T1) return downAt(xander, fallX, t);
  if (t >= CUTS.cut) return play(xander, fA.O(t), t);
  if (t >= E.BOLT) return goAt(xander, xRun, t);
  const k = smooth01(E.RISE, E.BOLT, t), start = smooth01(E.DRAW + .1, E.DRAW + .25, t); if (k <= 0) return sitAt(xander, xIdle, t, { lean: -.2 - .08 * start, headPitch: .05 - .1 * start, headRoll: .1 * (1 - start) });
  const sit = { ...upper(xIdle(t)), ...sprawl(xander), legLz: -.3, legRz: .3 }, up = { ...upper(REST), crouch: 0, legL: 0, legR: 0, kneeL: 0, kneeR: 0, legLz: 0, legRz: 0, lean: .15 }, p = A.blendPose(sit, up, k, xander), m = W2(15.45 - .95 * k, 32);
  act(xander, { ...m, yaw: WEST, y: GY }, t, { ...p, y: GY });
}
function wylanAt(t) {
  if (t > E.T2) return downAt(wylan, fallW, t);
  if (t >= CUTS.blow) return play(wylan, fB.O(t), t);
  if (t >= CUTS.seat) return sitAt(wylan, wSit, t);
  if (t < CUTS.cut) return goAt(wylan, wRun, t);
  const r = A.resolve(wylan, { y: GY }, perfWA(t)), w = { x: r.x, z: r.z, yaw: r.yaw, y: GY };
  act(wylan, w, t, pW.pose(t, w, { ...r.q, y: GY }));
}
function bodies(t) {
  xanderAt(t); wylanAt(t); caps.forEach((c, i) => goAt(c, capGo[i], t)); nobles.forEach((n, i) => goAt(n, nGo[i](t), t));
  guards.forEach((g, i) => { g.visible = t >= CUTS.doors - .05; if (g.visible) { if (!i && t >= CUTS.blow && t < C0) play(g, perfG0(t), t); else goAt(g, gGo[i](t), t); } });
}

// ================================================================== faces (FACIAL_ACTING)
const nn = i => `noble${i}`, actors = { xander, wylan, cap0, cap1, ...Object.fromEntries(nobles.map((n, i) => [nn(i), n])), ...Object.fromEntries(guards.map((g, i) => [`guard${i}`, g])) };
const look = f => () => headOf(f), atCrown = () => P(15.5, DAIS + .6, 32.2);
const each = (list, f) => list.flatMap((n, i) => f(n, i));
const five = [0, 1, 2, 3, 4], R3 = [0, .13, .27, .08, .2, .33, .17, .24];
const face = faceScript({ cast: actors, duration: END_S, cuts: SHOTS.slice(1).map(s => warp(s.at)),
  opening: { xander: 'contempt', wylan: 'calm', cap0: 'resolve', cap1: 'resolve', ...Object.fromEntries(nobles.map((_, i) => [nn(i), 'neutral'])), ...Object.fromEntries(guards.map((_, i) => [`guard${i}`, 'fury'])) },
  beats: [
    { who: 'xander', t: .2, emotion: 'smile', amount: .5, look: look(wylan) },
    { who: 'xander', t: E.DRAW + .1, emotion: 'alarm', amount: 1, look: look(wylan) }, { who: 'xander', t: E.BOLT, emotion: 'fear', amount: 1, look: look(wylan) },
    { who: 'xander', t: E.T1 + .1, emotion: 'pain', amount: .9, look: look(wylan) },
    { who: 'wylan', t: .3, emotion: 'smile', amount: .6, look: look(xander) }, { who: 'wylan', t: E.WN + 2.05, emotion: 'neutral', amount: 1, look: look(xander) },   // (the smile goes out: half a second of nothing before the sword)
    { who: 'wylan', t: E.DRAW, emotion: 'fury', amount: 1, look: look(xander), blink: false }, { who: 'wylan', t: E.T1 + .6, emotion: 'surprise', amount: .6, look: () => AT },
    { who: 'wylan', t: E.CAT + .4, emotion: 'smile', amount: .9, look: look(xander) },
    { who: 'wylan', t: E.WH + 2.5, emotion: 'doubt', amount: .6, look: look(nobles[0]) }, { who: 'wylan', t: E.SHAKE + 1.2, emotion: 'doubt', amount: .9, look: look(nobles[1]) },
    { who: 'wylan', t: CUTS.wait - .05, emotion: 'alarm', amount: 1, look: look(guards[0]), snap: true }, { who: 'wylan', t: CUTS.blow, emotion: 'fear', amount: 1, look: look(guards[0]) }, { who: 'wylan', t: E.T2 + .1, emotion: 'pain', amount: .9, look: look(guards[0]) },
    ...each(caps, (c, i) => [{ who: `cap${i}`, t: E.DRAW + .1, emotion: 'fury', amount: .6, look: look(xander) }, { who: `cap${i}`, t: E.FLEE - .5, emotion: 'alarm', amount: 1, look: look(guards[i]) }, { who: `cap${i}`, t: E.FLEE + .1, emotion: 'fear', amount: 1, look: look(caps[1 - i]) }]),
    ...each(nobles, (n, i) => [{ who: nn(i), t: .3 + R3[i], emotion: 'calm', amount: .5, look: look(xander) }, { who: nn(i), t: E.DRAW + .15 + R3[i], emotion: ['alarm', 'surprise', 'fear'][i % 3], amount: .9, look: look(wylan) },
      { who: nn(i), t: CUTS.wylan + R3[i], emotion: ['contempt', 'surprise', 'fear', 'doubt', 'surprise'][i % 5], amount: .8, look: look(wylan) }, { who: nn(i), t: E.WH + 1.6 + R3[i], emotion: ['fury', 'doubt', 'contempt', 'doubt', 'fear'][i % 5], amount: .7, look: look(wylan) },
      { who: nn(i), t: C0 - .1, emotion: ['alarm', 'fear', 'fear', 'fear', 'shout'][i % 5], amount: 1 },
      { who: nn(i), t: CUTS.ring - .05, emotion: ['thinking', 'doubt', 'surprise', 'doubt', 'fear'][i % 5], amount: .7, look: atCrown, snap: true }]),
    ...five.map(i => ({ who: nn(i), t: BACK_AT[i], emotion: ['doubt', 'alarm', 'alarm', 'fear', 'fear'][i], amount: .9, look: atCrown })),
    ...[0, 2, 4].map(i => ({ who: nn(i), t: E.NH + .1 + R3[i], emotion: 'listening', look: look(nobles[1]) })), ...[0, 2, 4].map(i => ({ who: nn(i), t: E.NJ + .1 + R3[i], emotion: 'doubt', amount: .7, look: look(nobles[3]) })),
    ...[1, 2, 3, 4].map(i => ({ who: nn(i), t: E.NE + .1 + R3[i], emotion: 'surprise', amount: .7, look: look(nobles[0]) })),
    ...[1, 3].map(i => ({ who: nn(i), t: E.NR + .3, emotion: 'doubt', amount: .8, look: look(nobles[4]) })),
    { who: nn(4), t: E.NY + .9, emotion: 'alarm', amount: .9, look: atCrown }, ...five.map(i => ({ who: nn(i), t: CUTS.ring2 - .05, emotion: ['calm', 'doubt', 'thinking', 'doubt', 'fear'][i], amount: .8, look: atCrown, snap: true })),
    ...five.map(i => ({ who: nn(i), t: E.NO + 1.2 + R3[i], emotion: ['calm', 'smile', 'smile', 'smile', 'smile'][i], amount: .6, look: look(nobles[i === 0 ? 4 : 0]) })),
    ...each(guards, (g, i) => [{ who: `guard${i}`, t: CUTS.doors, emotion: 'fury', amount: .8, look: look(wylan) }, { who: `guard${i}`, t: C0, emotion: 'alarm', amount: .8 }, { who: `guard${i}`, t: CUTS.ring + R3[i], emotion: 'doubt', amount: .7, look: look(guards[i ^ 1]) }]),
  ].sort((a, b) => a.t - b.t),
  // (the faces are read on the bodies' clock: each line at its scene time)
  lines: LINES.map(l => ({ ...l, start: l.at, ...{
    'xa-beg': { emotion: 'contempt', amount: .8, after: 'smile', look: look(wylan) }, 'wy-no': { emotion: 'smile', amount: .9, after: 'smile', look: look(xander) }, 'wy-coup': { emotion: 'joy', amount: .8, after: 'joy', look: look(xander) },
    'wy-hail': { emotion: 'joy', amount: .8, after: 'smile', look: look(nobles[2]) }, 'n-guards': { emotion: 'fury', amount: 1, after: 'fury', look: look(wylan) }, 'wy-wait': { emotion: 'fear', amount: 1, after: 'fear', look: look(guards[0]) },
    'n-noduke': { emotion: 'fear', amount: 1, after: 'fear' }, 'n-who': { emotion: 'doubt', amount: .8, after: 'thinking', look: atCrown }, 'n-hal': { emotion: 'speaking', after: 'smile', look: look(nobles[0]) }, 'n-jas': { emotion: 'speaking', after: 'smile', look: look(nobles[0]) },
    'n-hal2': { emotion: 'fury', amount: .6, after: 'fury', look: look(nobles[3]) }, 'n-jas2': { emotion: 'fury', amount: .6, after: 'fury', look: look(nobles[1]) }, 'n-hal3': { emotion: 'fury', amount: 1, after: 'fury', look: look(nobles[3]) }, 'n-jas3': { emotion: 'fury', amount: 1, after: 'fury', look: look(nobles[1]) },
    'n-enough': { emotion: 'fury', amount: .7, after: 'resolve', look: look(nobles[4]) }, 'n-race': { emotion: 'doubt', amount: 1, after: 'doubt', look: look(nobles[0]) }, 'n-you': { emotion: 'contempt', amount: .8, after: 'smile', look: look(nobles[4]) }, 'n-ok': { emotion: 'fear', amount: .6, after: 'smile', look: look(nobles[0]) },
  }[l.id] })) });
const names = (...l) => l, NS = five.map(nn), NALL = nobles.map((_, i) => nn(i)), GALL = guards.map((_, i) => `guard${i}`);
const FACES = { court: ['xander', 'wylan', ...NALL], xan: ['xander'], wy1: ['wylan', 'cap0', 'cap1'], dash: ['xander', 'wylan', 'cap0', 'cap1'], cut: ['xander', 'wylan'], down: ['xander', 'wylan', ...NS], wylan: ['wylan', ...NS], seat: ['wylan'], seat2: ['wylan'],
  mins: NS, nobles: NS, doors: ['cap0', 'cap1', ...NALL, ...GALL], wait: ['wylan'], blow: ['wylan', 'guard0', 'guard1'], down2: ['wylan', 'guard0'], chaos: [...NALL, ...GALL], ring: [...NS, ...GALL], ring2: [...NS, ...GALL], crown: [] };
function applyFaces(t, list) { const on = list.filter(n => actors[n].visible); for (const n of on) actors[n].updateMatrixWorld(true); face.apply(t, on, { headShare: .22 }); }

// ================================================================== the scene, shot by shot
const shotAt = t => SHOTS.findLast(s => t >= s.at - 1e-6) ?? SHOTS[0];
const directors = { keep: t => { const n = shotAt(t).name, s = warp(t); bodies(s); things(s); applyFaces(s, FACES[n] ?? [...NS, ...GALL]); } };
twin = await createMinecraftSword(null, 'iron_sword', { length: .98, depth: .062 }); twin.visible = false; scene.add(twin);
prepare();

// ================================================================== the lenses (CAMERA_SHOTS, SWORD_FIGHT S10; given film time, the bodies posed at warp(t))
const poseAt = t => { const s = warp(t); bodies(s); things(s); };
const lazy = make => { let c = null; return (t, k) => { if (!c) { c = make(); poseAt(t); } return c(t, k); }; };
const LENSES = [];
const framed = (what, subject, keys, { from = 0, rate = .08, arc = 0, ease = true } = {}) => lazy(() => {
  const c = framedShot({ pose: poseAt, subject, keys, ease });
  LENSES.push({ what, keys: c.keys.map(q => ({ t: +q.of.toFixed(2), pos: q.c.pos.toArray().map(v => +v.toFixed(2)), size: +q.c.fit.size.toFixed(2), short: q.c.fit.short })) });
  return rate || arc ? pushIn(c, { from, rate, arc }) : c;
});
const few = (cam, list, o = { behind: 6 }) => (t, k) => Camera.fewSharp(cam(t, k), list.map(f => (typeof f === 'function' ? f() : headOf(f))), o);
const close = (what, fig, o = {}, rate = .05) => framed(what, fig, [{ t: SH[what] + (o.after ?? .3), ...shotKind('closeUp'), size: 1.3, side: 'frontRight', height: 'chest', tilt: 0, ...o }], { from: SH[what], rate });
/** A lens laid on the place (hall coordinates), pushed in slowly; `to`: where its look goes in the shot. */
const laid = (what, pos, look, fov, { rate = .03, arc = 0, to = null } = {}) => { const i = SHOTS.findIndex(s => s.name === what), a = SHOTS[i], len = (SHOTS[i + 1]?.at ?? END) - a.at; return pushIn(t => { const k = to ? smooth01(0, len, t - a.at) : 0; return { pos: P(...pos), look: P(...look.map((v, i) => v + (to ? (to[i] - v) * k : 0))), fov }; }, { from: a.at, rate, arc }); };
const IMP = [{ t: film(E.T1), weight: 3, on: 'body', finisher: true, dir: [.1, -.3, 1], felt: true }, { t: film(E.T2), weight: 3, on: 'body', finisher: true, dir: [.3, -.3, -.95], felt: true }];
const topOf = fig => { const o = new T.Object3D(); o.position.y = .66; fig.head.add(o); return o; };
const onStruck = (what, struck, attacker, times, { size = .72, az = 50, height = .5, fov = 40, rate = .04, from = times[0], weapon = .4, x = .22 } = {}) => {   // (swordFightMoves.js 365-371)
  const top = topOf(attacker);
  return twoSharp(impactCam(framed(what, struck, times.map(t => ({ t, size, side: -az, x, height, fov, also: [top, attacker.hips ?? attacker, attacker.handR], weapon })), { from, rate }), IMP, { tier: fightTier }), struck, attacker);
};
const fallen = (what, fig, sLie, az, from, d = 5) => lazy(() => { bodies(sLie); fig.updateMatrixWorld(true); const c = (fig.hips ?? fig).getWorldPosition(V(0, 0, 0)), k = az * PI / 180;   // (swordFightMoves.js 426, `around` 354)
  const cam = pushIn(() => ({ pos: V(c.x - sin(k) * d, GY + .5, c.z + cos(k) * d), look: V(c.x, GY + .9, c.z), fov: 38, roll: .05 }), { from, rate: .04, arc: 2 }); return (t, q) => ({ ...cam(t, q), lens: { fstop: 5.6, focus: V(c.x, GY + .4, c.z) } }); });
const HAL = { size: 1.3, side: 'frontLeft' }, JAS = { size: 1.3, side: 'frontRight' };
const CAMS = {
  court: few(laid('court', [.6, 9.0, 32], [11, 8.35, 32], 46, { rate: .05 }), [xander, wylan], { behind: 3 }),
  xan: close('xan', xander, { size: 1.15, side: 'frontLeft' }),
  wy1: snapZoom(close('wy1', wylan, { size: 1.35, side: 'frontRight' }), { at: film(E.DRAW), by: .15, frames: 2 }),
  dash: few(laid('dash', [10.0, 8.7, 38.0], [10.6, 8.2, 32.2], 50, { rate: .02, to: [13.6, 8.9, 32.8] }), [wylan, xander], { behind: 3 }),
  cut: onStruck('cut', xander, wylan, [SH.cut + .1, film(E.T1) + .25], { from: SH.cut }),
  down: fallen('down', xander, E.T1 + 2, 62, SH.down),
  wylan: framed('wylan', wylan, [{ t: SH.wylan + .5, ...shotKind('closeUp'), size: 1.2, side: 'frontRight', height: 'chest', tilt: 0 }], { from: SH.wylan, rate: .06 }),
  seat: framed('seat', wylan, [{ t: SH.seat + .4, ...shotKind('free'), size: .62, height: 1.0, fov: 42, side: -14 }], { from: SH.seat, rate: .06 }),
  seat2: close('seat2', wylan, { size: 1.3, side: 'frontLeft' }),
  mins: few(laid('mins', [8.4, 7.85, 32.0], [5.4, 7.5, 28.85], 44, { rate: .03 }), nobles.slice(0, 5), { behind: 3 }),
  nobles: close('nobles', nobles[0], { size: 1.25, side: 'frontRight' }, .08),
  doors: few(laid('doors', [12.6, 9.9, 31.4], [-1, 6.5, 32.5], 48, { rate: .04 }), [cap0, cap1, guards[0]], { behind: 8 }),
  wait: close('wait', wylan, { size: 1.05, side: 'front' }, .1),
  blow: onStruck('blow', wylan, guards[0], [SH.blow + .1, film(E.T2) + .25], { from: SH.blow }),
  down2: fallen('down2', wylan, E.T2 + 2, 100, SH.down2),
  chaos: few(laid('chaos', [12.4, 10.6, 28.6], [2.6, 6.7, 32.4], 50, { rate: .04 }), [nobles[4], nobles[0], nobles[2]], { behind: 5 }),
  ring: few(laid('ring', [16.4, 10.35, 32], [12.6, 9.25, 32], 44, { rate: .03 }), nobles.slice(0, 5), { behind: 3 }),
  hal: close('hal', nobles[1], HAL), jas: close('jas', nobles[3], JAS),
  h2: close('h2', nobles[1], { ...HAL, size: 1.6 }), j2: close('j2', nobles[3], { ...JAS, size: 1.6 }), h3: close('h3', nobles[1], { ...HAL, size: 1.8 }), j3: close('j3', nobles[3], { ...JAS, size: 1.8 }),
  enough: close('enough', nobles[0], { size: 1.1, side: 'front' }, .06),
  race: close('race', nobles[4], { size: 1.35, side: 'front' }), idea: close('idea', nobles[0], { size: 1.5, side: 'frontRight' }),
  ring2: few(laid('ring2', [16.0, 10.2, 32], [12.0, 9.2, 32], 40, { rate: .05 }), nobles.slice(0, 5), { behind: 3 }),
  crown: few(laid('crown', [13.0, 9.75, 32.3], [15.9, 8.95, 32.05], 40, { rate: .05, arc: 1 }), [() => crown.getWorldPosition(V(0, 0, 0))], { behind: 2 }),
};
const shots = SHOTS.map(shot => ({ ...shot, cam: CAMS[shot.name] }));

// ---- the light: cinematic-look's natural over the night hall (the braziers its sources)
const n5 = nobles.slice(0, 5), SUBJECT = { court: [xander, wylan], xan: xander, wy1: wylan, dash: [wylan, xander], cut: [xander, wylan], down: xander, wylan, seat: wylan, seat2: wylan, mins: n5, nobles: nobles[0], doors: caps, wait: wylan, blow: [wylan, guards[0]], down2: wylan, chaos: n5, ring: n5,
  hal: nobles[1], h2: nobles[1], h3: nobles[1], jas: nobles[3], j2: nobles[3], j3: nobles[3], enough: nobles[0], race: nobles[4], idea: nobles[0], ring2: n5, crown: P(15.57, DAIS + .7, 32.21) };
const litShots = sets.night.rig.shots(shots.map(sh => ({ ...sh, look: sets.night.look({ subject: SUBJECT[sh.name], close: !!SUBJECT[sh.name]?.isObject3D && !['down', 'down2', 'seat'].includes(sh.name) }) })));

compactCast(cast, { skipHidden: true });
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 505, ...MIX, ...opts });
await director.mount({ shots: litShots, light: (site, t) => sets.light(site, t), directors, soundtrack, wavBase64, reset() {} });
Object.assign(window.pilot, { solidsAllow: [
  { a: 'wylan', b: 'xander', from: film(E.T1 - .3), to: film(E.CAT + 1), why: 'the finisher: the blade lies in his chest (S10); then he takes the crown from the air' },
  { a: 'guard0', b: 'wylan', from: film(E.T2 - .3), to: film(E.T2 + 1.6), why: 'the finisher (S10)' }], warp, cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS,
  debug: { stage, sets, xander, wylan, caps, nobles, guards, crown, fA, fB, marks: () => ({ fallX: fallX.flat, fallW: fallW.flat, jam: T_JAM, off: T_LEAVE, land2: T_FLY2 + FLY2, back: BACK_AT }), headOf, bodies, things, AT: () => AT, LAND: () => LAND, LENSES } });
