import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import * as Camera from '../../../cineCrowdShots.js';
import { framedShot, pushIn, shotKind, twoSharp, snapZoom, travelCam as besideTrack } from '../../../cineShots.js';
import { impactCam, fightTier } from '../../../cineCamera.js';
import { faceScript } from '../../../cineFaceAct.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import * as S from '../../../cineSwordFight.js';
import { createMinecraftSword } from '../../../minecraftWeapons.js';
import { wristFists } from '../../../ironFigure.js';
import { CAST, buildEntry } from '../castIndex.js';
import * as EC from '../cast.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { makeSets, F } from './clip05/sets.js';
import { E, END, FPS, FRAMES, LINES, S as SH, SHOTS, warp, film } from './clip05/timeline.js';
import { CROWN_LANDS, MIX, makeSound } from './clip05/sound.js';
export { END, E, FPS, FRAMES, LINES, MIX, warp, film };
export const S_ = SH;

// Clip 5 (I.4's second half, "The double coup"), the speed process, 2026-12-09. Every moment is its skill's: the two killings are sword-fight S10's finisher (swordFightMoves.js 295-335: swordKit().cut, S.standCut stands
// the cutter so the middle of the blade lies in the chest, goDown puts the struck man down where he stands, never thrown; the helpers script / facingMarks / settle are army-rush-battle's, as episode 1 clip 17's fights.js 18-52
// and 84-108 copy them), the falls are body-acting's collapse (S16-S17, kind 'back') through goDown, the catch is arm-gestures' catchIt (cineGesture.js 696, one hand: the other holds the sword) and the jam its handOn on
// his own crown (cineGesture.js 752), the flights G.flight (armActingMoves.js 144-147), the faces facial-acting's (faceScript: the cackle's joy, the guards' glances), the lenses camera-shots' (frameFor, twoSharp, pushIn).
// The draw has no kit scabbard: the sword is in the hand on the SHING with the arm coming up from the hip (INVENTIONS I5-1). Nothing here types an arm angle or drives a pose by a loop.
const sets = await makeSets();
const { stage, scene, at } = sets;
const { PI } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = (x, y, z) => V(...at(x, y, z));
const W2 = (x, z) => { const [wx, , wz] = at(x, 0, z); return { x: wx, z: wz }; };
const yawTo = (a, b) => Math.atan2(-(b.x - a.x), -(b.z - a.z));
const GY = F;

// ================================================================== the cast (cast.html's figures, made by the same calls)
const copy = async (id, make, name) => { const entry = { ...CAST.find(e => e.id === id), make }; const { figure } = await buildEntry(entry); figure.name = name; return figure; };
const [xander, wylan, cap0, cap1, ...rest5] = await Promise.all([
  K.makeFigure('xander', { name: 'xander' }), K.makeFigure('wylan', { name: 'wylan' }),
  copy('frontierCaptain0', () => EC.frontierCaptain(0), 'cap0'), copy('frontierCaptain0', () => EC.frontierCaptain(1), 'cap1'),
  ...[0, 1, 2, 3, 4].map(k => copy('qiNoble0', () => EC.qiNoble(k), `noble${k}`)),
  ...[0, 1].map(k => copy('qiSwordsman0', () => EC.qiSwordsman(k), `guard${k}`)),
]);
const nobles = rest5.slice(0, 5), guards = rest5.slice(5);
xander.props.crown.visible = true;
// no sword is in any hand until its draw (the court was in session in clip 3; INVENTIONS I5-1): each fighter gets the game's iron sword in his right fist, with the tip the sword-fight kit reads, hidden until the SHING
async function arm(f) {
  for (const k of ['sword', 'weapon', 'spear']) if (f.props?.[k]) { f.props[k].parent?.remove(f.props[k]); delete f.props[k]; }
  const sw = await createMinecraftSword(f.handR, 'iron_sword', { length: .98, depth: .062 });
  const pommel = new T.Object3D(); pommel.name = 'PommelGrip'; pommel.position.set(0, -.12, 0); sw.add(pommel); sw.userData.pommelGrip = pommel;
  sw.userData.mcSword = true; sw.userData.hold = 'upright';
  f.props.sword = sw; f.props.weapon = sw; const tip = new T.Object3D(); tip.position.y = .98; sw.add(tip); f.props.tip = tip;
  A.gripAtGuard(sw); wristFists(f); sw.visible = false;
}
const fighters = [wylan, cap0, cap1, ...nobles];
await Promise.all(fighters.map(arm));
for (const f of [xander, ...guards, ...fighters]) { if (f.props?.shield) f.props.shield.visible = false; if (f.props?.bow) f.props.bow.visible = false; }
for (const g of guards) for (const k of ['sword', 'weapon']) if (g.props?.[k]) g.props[k].visible = false; // (the guards hold nothing: they freeze)
const cast = [xander, wylan, cap0, cap1, ...nobles, ...guards];
const story = { id: 'broken-blocks-2-clip05', subsEndAtCut: true, title: '临淄', englishTitle: 'The double coup', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: SH.wylan + 1.0, duration: END, fps: FPS, lines: LINES, labels: [] };
const director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const REST = A.addPose(A.POSES.restStand, { lean: .05, spine: .05, headPitch: .03 });
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };
const handOf = (f, side = 'R') => { f.updateMatrixWorld(true); return f['hand' + side].localToWorld(V(0, -.12, .05)); };
const END_S = warp(END);   // (the bodies' clock is the scene's: the film is longer by the two slow motions, timeline.js)
const F_ = 1 / FPS, END_F = Math.round(END_S * FPS), fr = t => Math.round(t * FPS);
const play = (fig, p, t = 0) => { const r = A.resolve(fig, { y: GY }, p); act(fig, { x: r.x, z: r.z, yaw: r.yaw, y: GY }, t, { ...r.q, y: GY, ...(p.lie ? { lie: p.lie } : {}) }); return r; };
const place = (fig, p, mark, t = 0) => play(fig, { ...p, x: mark.x, z: mark.z, yaw: mark.yaw }, t);
const L = { ground: GY, show: place };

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
const smooth01 = (a, b, x) => T.MathUtils.smoothstep(x, a, b);

// ================================================================== where everyone is (hall coordinates, the dais top y 8; room worked out in BUILD.md and clip05/probe.mjs)
const XM = W2(12.6, 35.2), X0 = W2(12.3, 33.6);       // Xander stumbles in to his mark and is cut there
// (X0 0.2 m further from Wylan than (12.5, 33.6): there Wylan's right fist stood 11 cm in Xander's left forearm at 0:00.5-0:00.9 of the wide, the scout's INTO, B-37)
const C0S = W2(12.6, 37.8), C1S = W2(14.9, 38.0);      // the captains: the first cuts; the second holds a guard
const WM = W2(13.8, 33.7);                             // Wylan in front of the throne's south corner (throne front edge x 15.02, its arm z 33.1): .6 m clear of the arm for the noble's cut across him
const N0S = W2(13.8, 28.8), N0B = W2(13.87, 29.33);   // the noble who cuts him, from the north; where he goes back to after it
// (N0B 0.35 m off noble1's stepped place, from (13.6, 29.1): 1.1 m from him, noble1's left forearm stood 13 cm in his chest through the crown shot, and at 0.2 m his fist 9 cm in his arm, the scout's INTO, B-37)
const NS = [N0S, W2(12.6, 27.6), W2(15.2, 27.4), W2(11.2, 27.9), W2(14.4, 26.2)];  // the nobles' places; each steps .8 m toward Wylan after his draw (B-28, 2026-12-14: noble3 from (11.4, 29.6), 1.7 m back: the step-off lens stands where he stood beside noble0)
// (B-28, OPPS-clip05 row 1, BODY_ACTING II: each man his own answer: the five draw one after another, each at his own moment and pace, from the SHING on; noble0 first, and he goes)
const DRAW_N = [0, .22, .4, .58, .8].map(d => E.SHING2 + d), OUT_N = [9, 10, 8, 11, 9], STEP_N = [0, .8, .8, .8, .4], N0_GO = E.SHING2 + .5;
const GS = [W2(16.6, 28.6), W2(16.6, 35.4)];            // the guards flank the throne's back
const toward = (a, b, d) => { const l = Math.hypot(b.x - a.x, b.z - a.z) || 1; return { x: a.x + (b.x - a.x) / l * d, z: a.z + (b.z - a.z) / l * d }; };

// ---- the kits and the first killing: cap0's level cut across Xander's chest (S10: the cut across his chest)
const KW = S.swordKit(wylan, { hand: 'R' }), KC0 = S.swordKit(cap0, { hand: 'R' }), KC1 = S.swordKit(cap1, { hand: 'R' }), KN = nobles.map(n => S.swordKit(n, { hand: 'R' }));
const cC = KC0.cut('level'), cB = KN[0].cut('backhand', { tall: .6 });
const T1 = E.T1, f1 = fr(T1), T2 = E.T2, f2 = fr(T2), dF = fr(E.DRAW), fS2 = fr(E.SHING2);
const STUMBLE = A.addPose(REST, { lean: .22, spine: .12, headPitch: .16, hips: [0, -.02, .04] });
const ALARM = A.addPose(REST, { lean: -.1, spine: -.05, headPitch: -.1 });
const m1 = settle(prev => {
  const pX = (f, p) => (prev ? prev.X(f * F_) : p);
  const s1 = S.standCut(cap0, cC, xander, { on: 'body', taking: pX(f1, REST), mark: XM, line: [0, -1], at: T1, ...L });
  const C1 = s1.attacker;
  const [mC, mX] = facingMarks([mk(0, C0S), mk(f1 - 45, C0S), ...inAt(f1, C1), mk(f1 + 70, C1), mk(f1 + 120, toward(C1, C0S, 2.2), { ease: 'smooth' }), mk(END_F, toward(C1, C0S, 2.2))], [mk(0, X0), mk(10, X0), mk(46, XM, { ease: 'smooth' }), mk(END_F, XM)], 0);
  const lC = live(3, REST, 'R'), lX = live(4, REST), gC = live(5, KC0.guard, 'R');
  const sC = script(cap0, 0, END, 3).key(0, lC).key(dF, lC).key(dF + 9, gC, 'out', 'draw').key(f1 - 30, gC, 'smooth').cut(cC, f1, { from: KC0.guard, then: cC.through, hold: 2, settle: 5, wind: 8 }).key(f1 + 16, KC0.guard, 'smooth').key(END_F, live(6, KC0.guard, 'R'));
  const sX = script(xander, 0, END, 4).key(0, lX).key(10, STUMBLE, 'smooth', 'stumbles in').key(46, lX, 'smooth').key(70, ALARM, 'smooth', 'sees the swords').key(END_F, ALARM);
  return { C: sC.perf(mC), X: sX.perf(mX), mC, mX, C1, rep: s1 };
});
const fall1 = S.goDown(xander, { kind: 'cut', on: 'body', weight: 2 }, { kind: 'back', at: T1, from: m1.X(T1), mark: m1.mX(T1), dir: [-.85, -.53], ground: GY });
const perfX = t => (t <= T1 ? m1.X(t) : fall1(t));

// ---- Wylan: draws, catches the crown (one hand), jams it on, and is cut down by the noble's backhand (the second S10)
const pW = G.perform(wylan);
const faceW = t => { const k = smooth01(E.SHING2 + .1, E.SHING2 + .8, t), a = XM, b = N0S; return [a.x + (b.x - a.x) * k, a.z + (b.z - a.z) * k]; };
const m2 = settle(prev => {
  const pWt = (f, p) => (prev ? prev.W(f * F_) : p);
  const s2 = S.standCut(nobles[0], cB, wylan, { on: 'body', taking: pWt(f2, KW.guard), mark: WM, line: [.3, .954], at: T2, ...L });
  const N1 = s2.attacker;
  const mW = S.markPath([mk(0, WM), mk(END_F, WM)], { t0: 0, face: faceW });
  const mN = S.markPath([mk(0, N0S), mk(fS2 + 9, N0S), mk(fr(N0_GO), N0S), ...inAt(f2, N1), mk(f2 + 26, N1), mk(f2 + 66, N0B, { ease: 'smooth' }), mk(END_F, N0B)], { t0: 0, face: () => [WM.x, WM.z] }); // (after the blow he goes back to his place among the nobles: the crown's and the guards' shots are clear of him; the skills-fix round)
  const lW = live(7, REST, 'R'), gW = live(8, KW.guard, 'R'), lowW = live(12, KW.low, 'R'), lN = live(9, REST, 'R'), gN = live(10, KN[0].guard, 'R'), lowN = live(13, KN[0].low, 'R');
  const sW = script(wylan, 0, END, 7).key(0, lW).key(dF + 3, lW).key(dF + 12, gW, 'out', 'draw').key(fr(E.CAT + .3), gW, 'smooth').key(fr(E.CAT + 1.3), lowW, 'smooth', 'the sword dropped to his hip').key(fr(E.SHING2 - .2), lowW, 'smooth').key(fr(E.SHING2 + .3), gW, 'out', 'up again').key(END_F, gW);
  const sN = script(nobles[0], 0, END, 9).key(0, lN).key(fS2, lN).key(fS2 + 9, gN, 'out', 'draw').key(f2 - 30, gN, 'smooth').cut(cB, f2, { from: KN[0].guard, then: cB.through, hold: 2, settle: 5, wind: 8 }).key(f2 + 14, KN[0].guard, 'smooth').key(f2 + 22, gN, 'smooth', 'upright over him, the blade carried').key(END_F, live(11, KN[0].guard, 'R'));
  return { W: sW.perf(mW), N: sN.perf(mN), mW, mN, N1, rep: s2 };
});
const fall2 = S.goDown(wylan, { kind: 'cut', on: 'body', weight: 2 }, { kind: 'back', at: T2, from: m2.W(T2), mark: m2.mW(T2), dir: [.3, .954], ground: GY });
const perfW = t => (t <= T2 ? m2.W(t) : fall2(t));

// ---- the other swords: cap1 holds a guard; the four nobles draw one after another from the SHING (DRAW_N) and step .8 m toward Wylan; the guards stand
const holdOf = (fig, kit, start, mk0, to, drawAt, seed, out = 9) => {
  const mm = S.markPath([mk(0, start), mk(fr(drawAt) + 12, start), mk(fr(drawAt) + 50, to, { ease: 'smooth' }), mk(END_F, to)], { t0: 0, face: () => [WM.x, WM.z] });
  const sc = script(fig, 0, END, seed).key(0, live(seed, REST, 'R')).key(fr(drawAt), live(seed, REST, 'R')).key(fr(drawAt) + out, live(seed + 1, kit.guard, 'R'), 'out', 'draw').key(END_F, live(seed + 1, kit.guard, 'R'));
  return { perf: sc.perf(mm), mark: mm };
};
const h1 = holdOf(cap1, KC1, C1S, null, toward(C1S, WM, .5), E.DRAW + .06, 21);
const hN = nobles.slice(1).map((n, i) => holdOf(n, KN[i + 1], NS[i + 1], null, toward(NS[i + 1], WM, STEP_N[i + 1]), DRAW_N[i + 1], 31 + i * 2, OUT_N[i + 1]));   // (B-28: one after another, and they come on .8 m; noble4, at the back, .4: at .8 his head left the crown shot)
const GMARK = GS.map(g => ({ ...g, yaw: yawTo(g, { x: at(15, 0, 32)[0], z: at(15, 0, 32)[2] }) }));
const gLive = guards.map((_, i) => A.idle(41 + i, { base: REST, energy: .03, kinds: ['glance', 'adjust'] })); // (they freeze: BODY S1's idle at a court's energy, .03; it was the fighters' .6 with alive 1.5; the skills-fix round)

// ================================================================== the crown: Xander's head, in the air to Wylan's hand, on Wylan's head sideways, then in the air to the throne's cushion and a roll to rest
const crown = xander.props.crown, HOME = { parent: crown.parent, pos: crown.position.clone(), quat: crown.quaternion.clone(), scale: crown.scale.clone() };
const WS = crown.getWorldScale(V(0, 0, 0)).clone(), qy = y => new T.Quaternion().setFromAxisAngle(V(0, 1, 0), y), qa = (axis, a) => new T.Quaternion().setFromAxisAngle(axis, a);
const pose = (name, t) => { bodies(t); };
let flightA = null, mC = null, mJ = null, flightB = null, dropS = null, AT = null, LAND = null, ROLL = null, twin = null, T_JAM = 0;
const T_LEAVE = T1 + .04, T_FLY2 = T2 + .06, FLY2 = .7, ROLL_T = .95;
function prepare() {
  bodies(T_LEAVE); const cs = crown.getWorldPosition(V(0, 0, 0));
  bodies(E.CAT); const wh = headOf(wylan), dir = V(XM.x - WM.x, 0, XM.z - WM.z).normalize();
  AT = V(wh.x + dir.x * .45, wh.y - .5, wh.z + dir.z * .45);
  flightA = G.flight(cs, AT, { time: E.CAT - T_LEAVE });
  const gC = G.catchIt(wylan, { at: AT, arrive: 9, keep: 10, rest: false }); delete gC.R;
  mC = pW.add(E.CAT - gC.marks.caught / FPS, gC);
  const gJ = G.handOn(wylan, { side: 'L', of: wylan, spot: 'crown', hold: 8, pats: 0, lean: .02 });
  mJ = pW.add(E.CAT + .5, gJ); T_JAM = mJ.on;
  bodies(T_FLY2); const hd = headOf(wylan); LAND = P(15.25, F + .58, 32.45);
  flightB = G.flight(hd, LAND, { time: FLY2 });
  ROLL = { d: new T.Vector2(.8, -.6).normalize(), len: .4 };
  // his sword leaves his hand as he goes down: SWORD S10's dropPath (cineActing.js 2433, as swordFightFilm.js 200 calls it: from the blade where it is on the frame he lets go, 8 frames, .45 m on, lying)
  const LET_GO = E.T2 + .12; bodies(LET_GO); const sw = wylan.props.sword; sw.updateMatrixWorld(true);
  dropS = A.dropPath({ from: { pos: sw.getWorldPosition(V(0, 0, 0)), quat: sw.getWorldQuaternion(new T.Quaternion()) }, at: LET_GO, ground: GY, dir: [.3, .954], frames: 8, far: .45 });
}
function crownAt(t) {
  const setWorld = (p, q) => { if (crown.parent !== scene) scene.add(crown); crown.position.copy(p); crown.quaternion.copy(q); crown.scale.copy(WS); };
  if (t < T_LEAVE) { if (crown.parent !== HOME.parent) HOME.parent.add(crown); crown.position.copy(HOME.pos); crown.quaternion.copy(HOME.quat); crown.scale.copy(HOME.scale); }
  else if (t < E.CAT) { const k = t - T_LEAVE; setWorld(flightA.at(k), qy(k * 9).multiply(qa(V(1, 0, 0), k * 11))); }
  else if (t < T_JAM) { if (crown.parent !== wylan.handL) wylan.handL.add(crown); crown.position.set(0, -.1, 0); crown.quaternion.identity(); crown.scale.copy(WS).divideScalar(wylan.scale.x); }
  else if (t < T_FLY2) { if (crown.parent !== wylan.head) wylan.head.add(crown); crown.position.copy(HOME.pos); crown.position.x = 0; crown.position.y -= .02; crown.quaternion.setFromAxisAngle(V(0, 0, 1), .95); crown.scale.copy(WS).multiplyScalar(.75).divideScalar(wylan.scale.x); }
  else if (t < T_FLY2 + FLY2) { const k = t - T_FLY2; setWorld(flightB.at(k), qy(k * 7).multiply(qa(V(1, 0, 0), k * 13))); }
  else { // lands on the cushion on its rim, rolls a hand's breadth, wobbles twice and lies flat (INVENTIONS I5-4: the game rolls nothing)
    const k = Math.min(1, (t - T_FLY2 - FLY2) / ROLL_T), e = (1 - k) * (1 - k), tilt = 1.25 * e * (.5 + .5 * Math.cos(4 * PI * k)), ax = V(ROLL.d.y, 0, -ROLL.d.x).normalize();
    setWorld(LAND.clone().add(V(ROLL.d.x * ROLL.len * (1 - e), 0, ROLL.d.y * ROLL.len * (1 - e))), qa(ax, tilt).multiply(qy(k * 5 * (1 - k))));
  }
}
function things(t) {
  // the swords come out on the SHING: each is in its fist from its draw (INVENTIONS I5-1)
  const drawn = (f, at_) => { if (f.props.sword) f.props.sword.visible = t >= at_ && !(f === wylan && t >= E.T2 + .12); };
  drawn(wylan, E.DRAW); drawn(cap0, E.DRAW - .02); drawn(cap1, E.DRAW + .06); nobles.forEach((n, i) => drawn(n, DRAW_N[i]));
  crownAt(t);
  // Wylan's sword, let go as he is cut: its twin in the air and on the floor
  if (twin) { const d = dropS ? dropS(t) : null; twin.visible = !!d; if (d) { twin.position.copy(d.pos); twin.quaternion.copy(d.quat); } }
  sets.fires.forEach((f, i) => f.userData.update(t + i * .37, 1));
}

// ================================================================== bodies
function bodies(t) {
  play(xander, perfX(t), t); play(cap0, m1.C(t), t); play(cap1, h1.perf(t), t);
  play(wylan, perfW(t), t); // (placed once for the measuring; the gesture's arm is added in wylanAct)
  play(nobles[0], m2.N(t), t); hN.forEach((h, i) => play(nobles[i + 1], h.perf(t), t));
  guards.forEach((g, i) => { const m = GMARK[i], q = gLive[i](t); act(g, { x: m.x, z: m.z, yaw: m.yaw, y: GY }, t, { ...q, y: GY }); });
  wylanAct(t);
}
// (the grip sweep, 2026-12-16, B-38: in down2 Wylan's shin lay 14-25 cm in the dais. He is laid as BODY_ACTING's test lays a body, bodyActingBasics.js:262-271: on his
//  back his legs straight (lain: with the library's bent knee the shin goes down through the dais), and from the blow on, grounded on the dais top: lifted by `crouch` over a
//  root that stays on it while he falls, and lying, the root itself lifted by what is left, so he rests on the dais within 1 cm)
const lain = p => (p.lie === 'back' ? { ...p, kneeL: 0, kneeR: 0, legL: Math.max(0, p.legL ?? 0), legR: Math.max(0, p.legR ?? 0) } : p);
// (and, as the test's downed(): the last frame before he is flat, the body pitched short of lying with a shin 15 cm in the dais (the sweep, 18.9 s), he is laid flat that frame)
const flatSooner = (fall, t, p) => (!p.lie && Math.abs(p.fly ?? 0) > 1.1 && fall.flat ? fall(Math.max(t + 1 / 30, fall.flat + 1e-4)) : p);
function wylanAct(t) { // Wylan again, with the catch and the jam on his left arm
  const p = t > T2 ? lain(flatSooner(fall2, t, perfW(t))) : perfW(t), r = A.resolve(wylan, { y: GY }, p), w = { x: r.x, z: r.z, yaw: r.yaw, y: GY };
  const q = pW.pose(t, w, { ...r.q, y: GY, ...(p.lie ? { lie: p.lie } : {}) }); act(wylan, w, t, q);
  if (t > T2) { wylan.updateMatrixWorld(true); const under = GY - A.lowestOf(wylan); if (under > .012) { if (p.lie) { wylan.position.y += under - .008; wylan.updateMatrixWorld(true); } else act(wylan, w, t, { ...q, crouch: (q.crouch ?? 0) - (under - .008) }); } }
}

// ================================================================== faces (facial-acting: the cackle's joy, fury, the guards' glances)
const actors = { xander, wylan, cap0, cap1, ...Object.fromEntries(nobles.map((n, i) => [`noble${i}`, n])), guard0: guards[0], guard1: guards[1] };
const nobleBeats = nobles.flatMap((n, i) => [{ who: `noble${i}`, t: DRAW_N[i], emotion: 'fury', amount: .75, look: () => headOf(wylan) }]);
const GU = warp(SH.guards); // (the faces are read on the bodies' clock: scene time)
const face = faceScript({ cast: actors, duration: END_S, cuts: SHOTS.slice(1).map(s => warp(s.at)),
  opening: { xander: 'alarm', wylan: 'resolve', cap0: 'resolve', cap1: 'resolve', ...Object.fromEntries(nobles.map((n, i) => [`noble${i}`, 'neutral'])), guard0: 'neutral', guard1: 'neutral' },
  beats: [
    ...nobleBeats,
    { who: 'xander', t: .4, emotion: 'alarm', amount: .7, look: () => headOf(cap0) },
    { who: 'xander', t: E.T1 - .15, emotion: 'fear', amount: .85, look: () => headOf(cap0) },
    { who: 'xander', t: E.T1 + .1, emotion: 'pain', amount: .9, look: () => headOf(cap0) },
    { who: 'wylan', t: .3, emotion: 'resolve', amount: .7, look: () => headOf(xander) },
    { who: 'wylan', t: E.T1 + .6, emotion: 'surprise', amount: .6, look: () => AT },
    { who: 'wylan', t: E.CAT + .3, emotion: 'smile', amount: .8, look: () => headOf(xander) },
    { who: 'wylan', t: E.WY + 1.2, emotion: 'smile', amount: .9, look: () => headOf(xander) },
    { who: 'wylan', t: E.CACKLE, emotion: 'joy', amount: 1, look: () => headOf(xander) },
    { who: 'wylan', t: E.CACKLE + .5, emotion: 'joy', amount: .55, look: () => headOf(xander) },
    { who: 'wylan', t: E.CACKLE + 1.0, emotion: 'joy', amount: 1, look: () => headOf(xander) },
    { who: 'wylan', t: E.CACKLE + 1.5, emotion: 'joy', amount: .6, look: () => headOf(xander) },
    // (B-28, OPPS-clip05 row 2: FACIAL S1's notice that starts in the eyes, then the alarm, facialActingFilm.js:127-130: the cackle cut by the SHING)
    { who: 'wylan', t: E.SHING2, emotion: 'notice', look: () => headOf(nobles[0]), blink: false, tempo: 1.4 },
    { who: 'wylan', t: E.SHING2 + .16, emotion: 'alarm', amount: 1, look: () => headOf(nobles[0]) },   // (the cut to `nobles` is .47 s after the SHING: the test's .6 s between the two would leave the alarm unseen)
    { who: 'wylan', t: E.T2 - .2, emotion: 'fear', amount: .9, look: () => headOf(nobles[0]) },
    { who: 'wylan', t: E.T2 + .1, emotion: 'pain', amount: .9, look: () => headOf(nobles[0]) },
    { who: 'cap0', t: E.T1 + .2, emotion: 'resolve', amount: .6, look: () => headOf(xander) },
    { who: 'cap1', t: E.T1 + .2, emotion: 'resolve', amount: .5, look: () => headOf(wylan) },
    { who: 'cap1', t: E.SHING2 + .3, emotion: 'alarm', amount: .6, look: () => headOf(nobles[0]) },
    { who: 'cap0', t: E.SHING2 + .3, emotion: 'alarm', amount: .6, look: () => headOf(nobles[0]) },
    { who: 'guard0', t: GU + .2, emotion: 'doubt', amount: .55, look: () => headOf(guards[1]) },
    { who: 'guard1', t: GU + .6, emotion: 'doubt', amount: .55, look: () => headOf(guards[0]) },
    { who: 'guard0', t: GU + 1.6, emotion: 'fear', amount: .45, look: () => LAND },
    { who: 'guard1', t: GU + 1.9, emotion: 'fear', amount: .45, look: () => headOf(guards[0]) },
  ],
  lines: [{ ...LINES[0], start: E.WY, emotion: 'joy', amount: .6, after: 'smile', look: () => headOf(xander) }, { ...LINES[1], start: E.NC, emotion: 'fury', amount: .8, after: 'resolve', look: () => headOf(wylan) }] });
const ALLN = nobles.map((n, i) => `noble${i}`);
const FACES = { wide: ['xander', 'wylan', 'cap0', 'cap1'], cut: ['xander', 'wylan', 'cap0'], down: ['xander', 'wylan', 'cap0'], wylan: ['wylan'], wylan2: ['wylan'], nobles: ['wylan', ...ALLN, 'cap0', 'cap1'], blow: ['wylan', 'noble0'], down2: ['wylan', 'noble0'], guards: ['guard0', 'guard1'], crown: [] };
function applyFaces(t, names) { const on = names.filter(n => actors[n].visible); for (const n of on) actors[n].updateMatrixWorld(true); face.apply(t, on, { headShare: .22 }); }

// ================================================================== the scene, shot by shot
const shotAt = t => SHOTS.findLast(s => t >= s.at - 1e-6) ?? SHOTS[0];
const directors = { keep: t => { const n = shotAt(t).name, s = warp(t); bodies(s); things(s); applyFaces(s, FACES[n] ?? []); } }; // (the scene on its own clock: slow on the finishers)
twin = await createMinecraftSword(null, 'iron_sword', { length: .98, depth: .062 }); twin.visible = false; scene.add(twin);
prepare();

// ================================================================== the lenses: the camera skill's own calls (CAMERA_SHOTS, SWORD_FIGHT S10; the pattern clips 12 and 16 now use; the skills-fix round, 2026-12-14)
// framedShot / frameFor with a shotKind, solved on the figures as the film poses them (cineShots.js 145, 197), each hold moving. One subject: no lens of the clip's own, so the look rig gives it
// its lens focused on the face (cineLook.js 988, 1047-1059; B-36); two: twoSharp (cineShots.js 486); a group: fewSharp, at most five sharp (cineCrowdShots.js 94, as armyRushBattleFocus.js 30).
// The two killings are SWORD S10's: the blow that decides past the cutter's sword shoulder at the struck man's face (onStruck), in the finisher's slow motion (timeline.js warp), then the man
// on the ground (S10's 'fallen'). The lenses are given film time; the bodies are posed at warp(t). No `fixed`, `sharpOn` or f/8 `deep` any more.
const poseAt = t => { const s = warp(t); bodies(s); things(s); };
const lazy = make => { let c = null; return (t, k) => { if (!c) { c = make(); poseAt(t); } return c(t, k); }; };
const LENSES = [];
const framed = (what, subject, keys, { from = 0, rate = .08, arc = 0, ease = true } = {}) => lazy(() => {
  const c = framedShot({ pose: poseAt, subject, keys, ease });
  LENSES.push({ what, keys: c.keys.map(q => ({ t: +q.of.toFixed(2), pos: q.c.pos.toArray().map(v => +v.toFixed(2)), size: +q.c.fit.size.toFixed(2), dist: +q.c.fit.dist.toFixed(2), short: q.c.fit.short })) });
  console.info('clip05 lens', what, JSON.stringify(LENSES.at(-1).keys));
  return rate || arc ? pushIn(c, { from, rate, arc }) : c;
});
const few = (cam, list, o = { behind: 6 }) => (t, k) => Camera.fewSharp(cam(t, k), list.map(f => (typeof f === 'function' ? f() : f.isVector3 ? f : headOf(f))), o);
const close = (what, fig, t0, o, from) => framed(what, fig, [{ t: t0, ...shotKind('closeUp'), ...o }], { from, rate: .06 });
// the two finishers, for the fight's camera kick (CAMERA S17 fight5: impactCam with the fight's tiers, cameraShotsFight.js 211)
const IMP = [{ t: film(E.T1), weight: 3, on: 'body', finisher: true, dir: [0, -.3, -1], felt: true }, { t: film(E.T2), weight: 3, on: 'body', finisher: true, dir: [.3, -.3, .95], felt: true }];
// onStruck: swordFightMoves.js 365-371, copied: frameFor for the struck man's size (.72), from 50 degrees round his front on the cutter's sword-shoulder side, .5 m up, fov 40, the cutter inside
// too (`also`: the top of his head, his hips, his sword hand), a key at the wind-up and one after the contact, pushed in 4 % a second, both sharp (twoSharp)
const topOf = fig => { const o = new T.Object3D(); o.position.y = .66; fig.head.add(o); return o; };
const onStruck = (what, struck, attacker, times, { size = .72, az = 50, height = .5, fov = 40, rate = .04, from = times[0], weapon = .4, x = .22 } = {}) => {
  const top = topOf(attacker);
  return twoSharp(impactCam(framed(what, struck, times.map(t => ({ t, size, side: -az, x, height, fov, also: [top, attacker.hips ?? attacker, attacker.handR], weapon })), { from, rate }), IMP, { tier: fightTier }), struck, attacker);
};
// the man on the ground: S10's 'fallen' (swordFightMoves.js 426, with `around` at 354), copied: a lens round where he lies, 5.0 m off, .5 m up, looking .9 m up, fov 38, a roll of .05, pushed in
// 4 % with an arc of 2, f/5.6 on him. `az`: the side of the dais the lens can stand on with the rest of the beat behind him (Wylan and the crown; then the throne and its cushion)
const around = (c, { az = 0, d = 4, h = .5, up = .4, fov = 36, roll = 0 } = {}) => () => { const k = az * PI / 180; return { pos: V(c.x - Math.sin(k) * d, GY + h, c.z + Math.cos(k) * d), look: V(c.x, GY + up, c.z), fov, roll }; };
const fallen = (what, fig, sLie, az, from) => lazy(() => { bodies(sLie); fig.updateMatrixWorld(true); const c = (fig.hips ?? fig).getWorldPosition(V(0, 0, 0)); const cam = pushIn(around(c, { az, d: 5.0, h: .5, up: .9, fov: 38, roll: .05 }), { from, rate: .04, arc: 2 });
  console.info('clip05 lens', what, JSON.stringify({ lie: c.toArray().map(v => +v.toFixed(2)), pos: cam(from).pos.toArray().map(v => +v.toFixed(2)) })); return (t, k) => ({ ...cam(t, k), lens: { fstop: 5.6, focus: V(c.x, GY + .4, c.z) } }); });
const CAMS = {
  // wide: SHING! framedShot on the four who act (Xander, Wylan, the two captains) from the hall's west, the nobles out of the picture to the north; fewSharp on the four
  wide: few(framed('wide', [xander, wylan, cap0, cap1], [{ t: 1.6, ...shotKind('free'), size: .5, height: 'chest', fov: 40, facing: PI / 2, side: 0 }], { from: SH.wide, rate: .05 }), [xander, wylan, cap0, cap1], { behind: 3 }),
  cut: onStruck('cut', xander, cap0, [SH.cut + .05, film(E.T1) + .25], { from: SH.cut, az: -50, x: -.22 }),   // (over the captain's left shoulder, from the hall's side: on his sword side the lens stood in the other captain)
  down: fallen('down', xander, E.T1 + 2.0, 35, SH.down),
  // (parity round, 2026-12-15: CAMERA S14 `last` is tilted 10 degrees and pushes 8% a second; ours was level at 6%)
  wylan: framed('wylan', wylan, [{ t: SH.wylan + .5, ...shotKind('closeUp'), size: 1.25, side: 'frontRight', height: 'chest', tilt: 0 }], { from: SH.wylan, rate: .08 }),   // (the tilt sweep, 2026-12-15: his gloat is a talking face, level; the push kept. The nobles' step-off keeps its 6 degrees: battle action)
  // (B-28, OPPS-clip05 row 2: CAMERA S11 `snap`, cameraShotsFilm.js:363: 15 % tighter in two frames, here on the SHING that cuts his cackle)
  wylan2: snapZoom(close('wylan2', wylan, SH.wylan2 + .5, { size: 1.5, side: 'frontRight', height: 'chest', tilt: 0 }, SH.wylan2), { at: E.SHING2, by: .15, frames: 2 }),
  // nobles (B-28, 2026-12-14, OPPS-clip05 row 1): ARMY_RUSH S3's stepOff (T/armyRushBattleMoves.js:122, besideTrack: ahead of the leader on his open side, looking back at him (aim 1),
  // giving ground slower than he comes), on noble0 as he strides at Wylan, his sword up; behind him the other four draw one after another and come on. His line is fixed (N0S to his
  // mark for the blow): he stands for his draw, and besideTrack takes its heading from his going (a millimetre a second along it while he stands). fewSharp on the five
  nobles: few(lazy(() => { const l = Math.hypot(m2.N1.x - N0S.x, m2.N1.z - N0S.z), fx = (m2.N1.x - N0S.x) / l, fz = (m2.N1.z - N0S.z) / l;
    const at0 = t => { const m = m2.mN(warp(t)); return { x: m.x + fx * 1e-3 * t, z: m.z + fz * 1e-3 * t }; };
    return besideTrack(at0, { side: 1, dist: 2.8, height: 1.05, lookUp: 1.6, ahead: 3.0, gain: -.35, aim: 1, lookAhead: .4, fov: 40, tilt: 6, from: SH.nobles, ground: GY }); }), nobles, { behind: 3 }),
  blow: onStruck('blow', wylan, nobles[0], [SH.blow + .3, film(E.T2) + .25], { from: SH.blow }),
  down2: fallen('down2', wylan, E.T2 + 2.0, 60, SH.down2),
  // guards: framedShot on the two, from in front of the throne (noble0 is back among the nobles by now); twoSharp on the two
  // (parity round, 2026-12-15: BODY_ACTING S1 is the line-up's dolly at the shin, the men whole (CAMERA lineUp); ours stood still at the eye. Now the lens (at the eye: at the shin the fallen
  //  Wylan filled the foot of the frame) going 20 degrees round them through the shot at an even speed, the crown on its cushion between them)
  guards: twoSharp(framed('guards', guards, [{ t: SH.guards, ...shotKind('free'), size: .5, height: 'eye', fov: 45, facing: PI / 2, side: -10 }, { t: SH.crown, ...shotKind('free'), size: .55, height: 'eye', fov: 45, facing: PI / 2, side: 10 }], { rate: 0, ease: false }), guards[0], guards[1]),
  // crown: a thing, not a figure: frameFor sizes figures (cineShots.js 146: a point has no height), so the lens is laid on the place as clip 16's `prints` (the speed build's own, kept), pushed in with an arc; the crown sharp (fewSharp)
  crown: few(pushIn(() => ({ pos: P(10.4, 10.8, 36.2), look: P(15.4, 9.1, 31.9), fov: 31 }), { from: SH.crown, rate: .03, arc: 1 }), [() => crown.getWorldPosition(V(0, 0, 0))], { behind: 2 }),
};
const shots = SHOTS.map(shot => ({ ...shot, cam: CAMS[shot.name] }));

// ---- the light: cinematic-look's natural over the night hall (episode 1's night machinery, the braziers declared as its sources); each shot names its subject
const SUBJECT = { wide: [xander, wylan, cap0, cap1], cut: [xander, cap0], down: xander, wylan: wylan, wylan2: wylan, nobles: nobles, blow: [wylan, nobles[0]], down2: wylan, guards: guards, crown: null };
const litShots = sets.night.rig.shots(shots.map(sh => ({ ...sh, look: sets.night.look({ subject: SUBJECT[sh.name], close: sh.name === 'wylan' || sh.name === 'wylan2' }) })));

compactCast(cast, { skipHidden: true });
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 505, ...MIX, ...opts });
await director.mount({ shots: litShots, light: (site, t) => sets.light(site, t), directors, soundtrack, wavBase64, reset() {} });
Object.assign(window.pilot, { solidsAllow: [
  { a: 'cap0', b: 'xander', from: film(E.T1 - .3), to: film(E.T1 + 1.6), why: 'the finisher: the blade lies in his chest (S10)' },
  { a: 'noble0', b: 'wylan', from: film(E.T2 - .3), to: film(E.T2 + 1.6), why: 'the finisher: the blade lies in his chest (S10)' },
  { a: 'wylan', b: 'xander', from: film(E.T1), to: film(E.CAT + 1), why: 'Wylan takes the crown from the air beside him' }], warp, cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS,
  debug: { stage, sets, xander, wylan, cap0, cap1, nobles, guards, crown, m1, m2, fall1, fall2, handOf, headOf, bodies, things, AT: () => AT, LAND: () => LAND, T_JAM: () => T_JAM, LENSES } });
