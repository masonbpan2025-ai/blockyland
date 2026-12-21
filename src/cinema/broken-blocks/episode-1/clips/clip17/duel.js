import * as T from 'three';
import * as A from '../../../../cineActing.js';
import * as S from '../../../../cineSwordFight.js';
import * as K from '../common.js';

// Clip 17, round 02 (B-52): Bram against Vex-Ahl (VII.21), built as a copy of the sword-fight test's scenes S2-S10
// (src/cinema/skillTests/swordFightMoves.js, stage2, stage3's sweep, stage4, stage5), every blow stood for THESE two bodies
// with the kit (swordKit, kit.cut, standCut: SWORD_FIGHT.md §3-§4; B-51) and written with the test's own helpers as common.js
// has them (kitScript, kitMark, kitInAt, kitSettle). The frames are the test's: three contacts 7 frames apart, a bind of 9,
// the board's blow that breaks it 2 frames after, on his back in 7. The heights are the ones that land for a man of 2.26 m
// and a giant of 3.09 m (round-02/builder/try2.log, try3.log).
//   u: the fight's line, from Bram toward Vex-Ahl; the lens's side is n = (-u.z, u.x): Bram's sword hand (right) and the
//   giant's (left) are both on it, as the test's two are.
const F = 1 / 30, add = A.addPose;
const facing = (dx, dz) => Math.atan2(-dx, -dz), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

export function makeDuel({ q, r, GY, pose, O, u, t0, DF, V0, endT, seed = 11 }) {
  const n = [-u[1], u[0]], toB = [-u[0], -u[1]];
  const play = (fig, p, t) => { const rr = A.resolve(fig, { y: GY }, p); pose(fig, rr, t, p.lie ? { ...rr.q, lie: p.lie } : rr.q); return rr; };
  const place = (fig, p, mark, t = 0) => play(fig, { ...p, x: mark.x, z: mark.z, yaw: mark.yaw }, t);
  const L = { ground: GY, show: place };
  const P = (s, l = 0) => ({ x: O.x + u[0] * s + n[0] * l, z: O.z + u[1] * s + n[1] * l }), along = (m, k) => ({ x: m.x + u[0] * k, z: m.z + u[1] * k });
  const f_ = k => t0 + k * F, mk = K.kitMark, inAt = K.kitInAt, TT = (m, st) => ({ x: m.x, z: m.z, turn: st.target.turn });
  const ENDF = Math.round((endT - t0) / F) + 30;
  const KB = S.swordKit(q, { hand: 'R', shield: true }), KB2 = S.swordKit(q, { hand: 'R' }), KV = S.swordKit(r, { hand: 'L' });
  const live = (kit, sd, base) => A.idle(sd, { base, kinds: ['shiftFoot', 'adjust'], energy: .6, alive: 1.5, rate: .55, period: 1.1, arms: .3, carry: kit.hand });
  const report = [], r2 = v => (typeof v === 'number' && isFinite(v) ? +v.toFixed(2) : v ?? null);
  const note = (name, st) => { const row = { name, lands: st.lands ?? null, laid: st.laid ?? null, apart: r2(st.apart), miss: r2(st.taking?.miss), short: r2(st.taking?.short) }; const i = report.findIndex(x => x.name === name); if (i >= 0) report[i] = row; else report.push(row); return st; };
  // the cuts (tall: a share of the cutter's own height)
  const cV = { diag: KV.cut('diagonal', { tall: .6 }), back: KV.cut('backhand', { tall: .45 }), over: KV.cut('overhead', { tall: .66, step: .3 }), rising: KV.cuts.rising,
    sweep: KV.cut('level', { close: true, tall: .25, level: 'deep', across: 3 }), head: KV.cut('level', { tall: .62 }), great: KV.cut('overhead', { tall: .62, step: .3 }), end: KV.cut('level', { tall: .42, step: .2 }) };
  const cB = { level: KB.cut('level', { tall: .5, step: .4 }), paul: KB.cut('rising', { tall: .9 }), c1: KB2.cut('diagonal', { tall: .8 }), c2: KB2.cut('diagonalBack', { tall: .9 }) };
  const dg = A.dodge(q, { kind: 'step', base: KB.out.throwOff, then: false }), duck = A.dodge(q, { kind: 'duck', base: KB.guard, then: false });
  const given = (p, k = .07) => add(p, { hips: [0, -.04, k], lean: -.15, spine: -.08, headPitch: .1 }); // (under a blow on his guard the knees give and the trunk goes back)
  const liveB = live(KB, 61 + seed, KB.low), liveV = live(KV, 67 + seed, KV.low);
  // the board turned up to the great blow, square to the slope the giant's blade has on the contact frame (the test's act IV)
  const boardUp = (() => { place(r, cV.great.hit, { x: O.x, z: O.z, yaw: facing(toB[0], toB[1]) }); r.updateMatrixWorld(true); const e = Math.asin(Math.min(.9, Math.max(-.9, S.heldDir(r, 'L').y)));
    return S.aimBoard(q, add(KB.P.shieldHigh, { hips: [0, -.02, .06] }), { normal: [0, Math.cos(e), Math.sin(e)], up: [0, Math.sin(e), -Math.cos(e)] }); })();
  const lowBoard = { ...KB.out.boardLow, armR: KB.guard.armR, elbowR: KB.guard.elbowR, wristR: KB.guard.wristR };
  const heldLow = add(duck.pose, { hips: [0, 0, .02], twist: -.08 }); // (the duck IS the wind-up of his own cut, held 5 frames)
  const FV0 = DF.O + 40, TV0 = f_(FV0), A1 = P(-1.6);

  // ---------------------------------------------------------------- S2-S9: the clash run, the bind, the step back, the board low, the duck, the pauldron, the great blow
  const stageA = prev => {
    const pB = (f, p) => (prev ? prev.B(f_(f)) : p), pV = (f, p) => (prev ? prev.V(f_(f)) : p);
    const st1 = note('1 his diagonal on Bram\'s upright blade (S3)', S.standCut(r, cV.diag, q, { on: 'blade', parry: 'upright', pose: pV(DF.A1, cV.diag.hit), mark: A1, line: toB, at: f_(DF.A1), ...L }));
    const st2 = note('2 Bram\'s level cut on his low blade (S3)', S.standCut(q, cB.level, r, { on: 'blade', parry: 'low', gap: 1.5, pose: pB(DF.A2, cB.level.hit), mark: st1.attacker, line: u, at: f_(DF.A2), ...L }));
    const st3 = note('3 his backhand on Bram\'s hanging blade (S3)', S.standCut(r, cV.back, q, { on: 'blade', parry: 'hanging', pose: pV(DF.A3, cV.back.hit), mark: st2.attacker, line: toB, at: f_(DF.A3), ...L }));
    const A2 = st2.attacker, A4 = along(A2, -.55);
    const st4 = note('4 his overhead on Bram\'s high blade, the bind (S4)', S.standCut(r, cV.over, q, { on: 'blade', parry: 'high', parryAlong: .32, pose: pV(DF.B1, cV.over.hit), mark: A4, line: toB, at: f_(DF.B1), ...L }));
    const st5 = note('5 his rising cut that Bram steps back from (S4)', S.standCut(r, cV.rising, q, { on: 'body', taking: KB.guard, mark: A4, line: toB, at: f_(DF.B2), ...L }));
    const A5 = along(A4, -dg.mark.at(-1).back), R5 = along(st5.attacker, .28); // (28 cm further off than the stand that lands: side-on, a blade 8 cm from a head is on it)
    const st6 = note('6 his low sweep on the board dropped to it (S6)', S.standCut(r, cV.sweep, q, { on: 'board', pose: pV(DF.S, cV.sweep.hit), taking: pB(DF.S, lowBoard), mark: A5, line: toB, at: f_(DF.S), ...L }));
    const A6 = along(A5, -.5);
    const st7 = note('7 his cut at the head, ducked (S9)', S.standCut(r, cV.head, q, { on: 'body', parts: ['head'], taking: KB.guard, mark: A6, line: toB, at: f_(DF.H), ...L }));
    const RH = st7.attacker, B5 = along(RH, -.6); // (his own missed cut carries him on a pace)
    const st8 = note('8 Bram\'s rising cut stopped on the pauldron (S9\'s cut out of the duck)', S.standCut(q, cB.paul, r, { on: 'body', parts: ['chest'], bite: 0, pose: pB(DF.P, cB.paul.hit), taking: pV(DF.P, cV.head.through), mark: B5, line: u, at: f_(DF.P), ...L }));
    const AP = st8.attacker, AO = along(AP, -.4);
    const st9 = note('9 his overhead on the board turned up to it (S8)', S.standCut(r, cV.great, q, { on: 'board', pose: cV.great.hit, taking: boardUp, mark: AO, line: toB, at: f_(DF.O), ...L }));
    const R1 = st1.attacker, R3 = st3.attacker, R4 = st4.attacker, R6 = st6.attacker, RO = st9.attacker, RW = along(RO, .6);
    // the marks. Vex-Ahl walks in from where the sweep left him, facing the way he walks, and turns to Bram as he arrives
    const W1 = P(2.0, 1.4), hW = facing(W1.x - V0.x, W1.z - V0.z), off = m => wrap(hW - facing(A1.x - m.x, A1.z - m.z));
    const kB = [mk(0, A1), mk(DF.A1 - 4, A1), mk(DF.A1, TT(A1, st1)), ...inAt(DF.A2, A2), mk(DF.A3, TT(A2, st3)), mk(DF.A3 + 3, TT(A2, st3)), mk(DF.A3 + 14, A4, { ease: 'smooth' }), mk(DF.B1, TT(A4, st4)), mk(DF.B1 + 9, TT(A4, st4)),
      mk(DF.B2 + dg.start, A4), mk(DF.B2 + dg.set, A5, { ease: 'out' }), mk(DF.S, TT(A5, st6)), mk(DF.S + 2, A5), mk(DF.S + 9, A6, { ease: 'out' }), mk(DF.P - 3, A6), mk(DF.P, AP, { ease: 'in' }), mk(DF.P + 6, AP), mk(DF.O - 14, AO, { ease: 'smooth' }), mk(DF.O, TT(AO, st9)), mk(ENDF, AO)];
    const kV = [mk(0, { ...V0, turn: off(V0) }), mk(48, { ...W1, turn: off(W1) }), mk(DF.A1 - 9, along(R1, .6)), ...inAt(DF.A1, R1), mk(DF.A2, TT(R1, st2)), ...inAt(DF.A3, R3), mk(DF.A3 + 3, R3), mk(DF.A3 + 14, along(R4, .75), { ease: 'smooth' }), mk(DF.B1 - 9, along(R4, .7)), ...inAt(DF.B1, R4), mk(DF.OFF + 2, R4), ...inAt(DF.B2, R5),
      mk(DF.S - 9, along(R6, .9)), ...inAt(DF.S, R6), mk(DF.S + 2, R6), mk(DF.S + 9, along(R6, .35), { ease: 'out' }), mk(DF.H - 9, along(RH, .5)), ...inAt(DF.H, RH), mk(DF.P - 2, B5, { ease: 'smooth' }), mk(DF.P + 3, B5), mk(DF.P + 16, along(RO, .25), { ease: 'out' }), mk(DF.O - 9, along(RO, .2)), ...inAt(DF.O, RO), mk(DF.O + 3, RO), mk(DF.O + 34, RW, { ease: 'smooth' }), mk(ENDF, RW)];
    const pathB = S.markPath(kB, { t0 }), pathV = S.markPath(kV, { t0 });
    const mB = S.markPath(kB, { t0, face: t => { const p = pathV(t); return [p.x, p.z]; } }), mV = S.markPath(kV, { t0, face: t => { const p = pathB(t); return [p.x, p.z]; } });
    const up1 = st1.taking, lowV = st2.taking, hang = st3.taking, high = st4.taking, offV = add(KV.out.thrown, { headPitch: .05 }), lowAgain = add(KV.guard, { lean: .14, hips: [0, 0, .16] });
    const sB = K.kitScript(q, t0, f_(DF.O + 6), 71 + seed).key(0, liveB).key(DF.A1 - 5, liveB).key(DF.A1 - 1, up1, 'out', 'upright parry').key(DF.A1, up1).key(DF.A1 + 2, given(up1, .04), 'out')
      .cut(cB.level, DF.A2, { from: given(up1, .04), then: cB.level.hit, stopped: true, hold: 1, settle: 0, wind: 1 })
      .key(DF.A3 - 1, hang, 'out', 'hanging parry').key(DF.A3, hang).key(DF.A3 + 2, given(hang), 'out').key(DF.A3 + 13, KB.guard, 'smooth').key(DF.B1 - 6, KB.guard)
      .key(DF.B1 - 1, high, 'out', 'high parry').key(DF.B1, high).key(DF.B1 + 3, given(high, .12), 'out', 'the knees give').key(DF.B1 + 9, given(high, .05), 'smooth', 'pressing back')
      .key(DF.OFF, S.armed(q, KB.out.throwOff, { toward: [-.5, .45, .5], extend: .82, blade: [-.68, .72, -.14] }), 'in', 'thrown off').keys(dg.keys.slice(1), DF.B2)
      .key(DF.S - 1, lowBoard, 'out', 'board low').key(DF.S, lowBoard).key(DF.S + 2, add(lowBoard, { lean: -.1, spine: -.06, hips: [0, -.04, .04] }), 'out').key(DF.S + 8, KB.guard, 'smooth')
      .key(DF.H + duck.start, KB.guard, 'smooth').keys(duck.keys.slice(1), DF.H).key(DF.P - 4, heldLow, 'smooth', 'held low')
      .cut({ ...cB.paul, wind: heldLow }, DF.P, { from: heldLow, then: cB.paul.hit, stopped: true, hold: 3, settle: 0, wind: 1 })
      .key(DF.P + 10, KB.takes.braced, 'smooth').key(DF.O - 8, KB.takes.braced).key(DF.O - 2, boardUp, 'smooth', 'board up').key(DF.O, add(boardUp, { hips: [0, 0, .02] }), 'even').key(DF.O + 6, boardUp);
    const sV = K.kitScript(r, t0, TV0 + .2, 73 + seed).key(0, liveV).key(DF.A1 - 12, KV.guard, 'smooth')
      .cut(cV.diag, DF.A1, { from: KV.guard, then: cV.diag.hit, stopped: true, hold: 1, settle: 0, wind: 4 })
      .key(DF.A2 - 1, lowV, 'out', 'low parry').key(DF.A2, lowV).key(DF.A2 + 2, given(lowV, .05), 'out')
      .cut(cV.back, DF.A3, { from: given(lowV, .05), then: add(cV.back.hit, { lean: .04 }), stopped: true, hold: 3, settle: 0, wind: 1 })
      .key(DF.A3 + 13, KV.guard, 'smooth')
      .cut(cV.over, DF.B1, { from: KV.guard, then: add(cV.over.hit, { lean: .05, hips: [0, .01, .03] }), stopped: true, hold: 9, settle: 0, wind: 5, top: 2 })
      .key(DF.OFF, offV, 'out', 'his blade thrown off')
      .cut(cV.rising, DF.B2, { from: offV, then: cV.rising.through, hold: 4, settle: 0, wind: 4 })
      .cut(cV.sweep, DF.S, { from: cV.rising.through, then: lowAgain, rebound: true, hold: 2, settle: 5, wind: 3, top: 2 })
      .cut(cV.head, DF.H, { from: lowAgain, then: cV.head.through, hold: 8, settle: 0, wind: 4 })
      .key(DF.P + 3, add(cV.head.through, { lean: -.12, twist: .16 }), 'out', 'the pauldron struck').key(DF.P + 14, KV.upright, 'smooth', 'to his full height')
      .cut(cV.great, DF.O, { from: KV.upright, then: KV.guard, rebound: true, hold: 2, settle: 6, wind: 5, top: 3 })
      .key(DF.O + 34, KV.low, 'smooth').key(FV0, liveV).key(FV0 + 8, liveV);
    return { B: sB.perf(mB), V: sV.perf(mV), mB, mV, pathB, pathV, AO, RW };
  };
  const ma = K.kitSettle(stageA);
  // ---------------------------------------------------------------- S8: knocked onto his back where he stood, the board broken; the slow rise, wounded
  const TO = f_(DF.O), TBREAK = TO + 2 * F, RW = ma.RW;
  if (S.whatBlowDoes({ kind: 'cut', on: 'board', weight: 3 }).take !== 'guard') throw new Error('clip17 duel: a heavy blow on a board should knock its bearer over');
  const hurt = { ...KB2.low, armL: [.1, -.12], elbowL: .12, lean: (KB2.low.lean ?? 0) + .1, headPitch: .06 }; // (his shield arm hangs: cineActing.wounded's arm)
  const liveH = A.idle(83 + seed, { base: hurt, kinds: ['shiftFoot'], energy: .4, alive: 1.7, rate: .5, period: 1.3, arms: .15, carry: 'R' });
  const hangArm = p => { const o = { ...p, armL: hurt.armL, elbowL: hurt.elbowL }; delete o.ikL; delete o.wristL; return o; };
  const overA = A.collapse(q, { at: TO, kind: 'guard', from: ma.B(TO), mark: ma.mB(TO), dir: toB, ground: GY, rise: { after: 8, knees: 12, feet: 14, into: liveH } });
  const TUP = overA.rise ?? TO + 41 * F, FUP = Math.ceil((TUP - t0) / F - 1e-6), QS = { x: overA.spot[0], z: overA.spot[1] }, TF = f_(DF.F);
  // ---------------------------------------------------------------- the last charge (S3's steel, twice, 7 frames apart) and the end (S10)
  const guardH = { ...KB2.guard, armL: hurt.armL, elbowL: hurt.elbowL }, thrownB = KB2.out.thrown;
  const stageB = prev => {
    const pB = (f, p) => (prev ? prev.B(f_(f)) : p), pV = (f, p) => (prev ? prev.V(f_(f)) : p);
    const st10 = note('10 the charge: Bram\'s diagonal on his high blade (S3)', S.standCut(q, cB.c1, r, { on: 'blade', parry: 'high', pose: pB(DF.C1, cB.c1.hit), mark: RW, line: u, at: f_(DF.C1), ...L }));
    const st11 = note('11 the charge: Bram\'s backhand diagonal on his hanging blade (S3)', S.standCut(q, cB.c2, r, { on: 'blade', parry: 'hanging', pose: pB(DF.C2, cB.c2.hit), mark: RW, line: u, at: f_(DF.C2), ...L }));
    const A10 = st10.attacker, A11 = st11.attacker;
    const st12 = note('12 the end: his level cut into Bram (S10)', S.standCut(r, cV.end, q, { on: 'body', parts: ['chest'], pose: pV(DF.F, cV.end.hit), taking: pB(DF.F, thrownB), mark: A11, line: toB, at: f_(DF.F), ...L }));
    const R12 = st12.attacker;
    const kB = [mk(FUP, QS), mk(DF.RUN, QS), ...inAt(DF.C1, A10), ...inAt(DF.C2, A11), mk(ENDF, A11)];
    const kV = [mk(FV0, RW), mk(DF.C1 - 4, RW), mk(DF.C1, TT(RW, st10)), mk(DF.C2, TT(RW, st11)), ...inAt(DF.F, R12), mk(ENDF, R12)];
    const pathB = S.markPath(kB, { t0 }), pathV = S.markPath(kV, { t0 });
    const mB = S.markPath(kB, { t0, face: t => { const p = pathV(t); return [p.x, p.z]; } }), mV = S.markPath(kV, { t0, face: t => { const p = pathB(t); return [p.x, p.z]; } });
    const hi = st10.taking, hg = st11.taking;
    const sB = K.kitScript(q, t0, endT, 79 + seed).key(FUP, liveH).key(DF.RUN, liveH).key(DF.C1 - 9, guardH, 'smooth', 'he runs in')
      .cut(cB.c1, DF.C1, { from: guardH, then: cB.c1.hit, stopped: true, hold: 1, settle: 0, wind: 4 })
      .cut(cB.c2, DF.C2, { from: cB.c1.hit, then: cB.c2.hit, stopped: true, hold: 2, settle: 0, wind: 2 })
      .key(DF.C2 + 6, thrownB, 'out', 'his blade beaten wide').key(DF.F, thrownB).key(ENDF, thrownB);
    const sV = K.kitScript(r, t0, endT, 91 + seed).key(FV0, liveV).key(DF.C1 - 8, liveV).key(DF.C1 - 2, hi, 'out', 'high parry').key(DF.C1, hi).key(DF.C1 + 2, given(hi, .03), 'out')
      .key(DF.C2 - 1, hg, 'out', 'hanging parry').key(DF.C2, hg).key(DF.C2 + 3, given(hg, .04), 'out')
      .cut(cV.end, DF.F, { from: given(hg, .04), then: cV.end.through, hold: 4, settle: 10, wind: 6, top: 2 }).key(DF.F + 44, KV.low, 'smooth').key(ENDF, liveV);
    return { B: sB.perf(mB), V: sV.perf(mV), mB, mV, pathB, pathV, A11, R12 };
  };
  const mb = K.kitSettle(stageB);
  const down = S.goDown(q, { kind: 'cut', on: 'body', weight: 3 }, { kind: 'knees', hero: false, at: TF, from: hangArm(mb.B(TF)), mark: mb.mB(TF), ground: GY });
  const perfB = s => (s <= TO ? ma.B(s) : s < TUP ? overA(s) : s <= TF ? hangArm(mb.B(s)) : down(s));
  const perfV = s => (s < TV0 ? ma.V(s) : mb.V(s));
  const whereB = s => { if (s <= TO) return ma.pathB(s); if (s < TUP) { const p = overA.place(s); return { x: p.x ?? QS.x, z: p.z ?? QS.z }; } return mb.pathB(Math.min(s, TF)); };
  const whereV = s => (s < TV0 ? ma.pathV(s) : mb.pathV(s));
  const where = s => ({ a: whereB(s), b: whereV(s) });
  const draw = (s, t = s) => { const pb = perfB(s), pv = perfV(s); q.visible = r.visible = true; play(q, pb, t); play(r, pv, t); q.userData.airborne = false; if (q.props.shield) q.props.shield.visible = s < TBREAK; };
  const blows = [
    { f: DF.A1, by: r, to: q, plane: 'diagonal', on: 'blade', parry: 'upright', weight: 2, stopped: true }, { f: DF.A2, by: q, to: r, plane: 'level', on: 'blade', parry: 'low', weight: 2, stopped: true },
    { f: DF.A3, by: r, to: q, plane: 'backhand', on: 'blade', parry: 'hanging', weight: 2, stopped: true }, { f: DF.B1, by: r, to: q, plane: 'overhead', on: 'blade', parry: 'high', weight: 3, stopped: true },
    { f: DF.B2, by: r, to: q, plane: 'rising', on: 'air', weight: 1, unfelt: true, dodge: 'step' }, { f: DF.S, by: r, to: q, plane: 'level', on: 'board', weight: 2, stopped: true },
    { f: DF.H, by: r, to: q, plane: 'level', on: 'air', weight: 1, unfelt: true, dodge: 'duck' }, { f: DF.P, by: q, to: r, plane: 'rising', on: 'body', weight: 2, stopped: true },
    { f: DF.O, by: r, to: q, plane: 'overhead', on: 'board', weight: 3, stopped: true }, { f: DF.C1, by: q, to: r, plane: 'diagonal', on: 'blade', parry: 'high', weight: 2, stopped: true },
    { f: DF.C2, by: q, to: r, plane: 'diagonalBack', on: 'blade', parry: 'hanging', weight: 2, stopped: true }, { f: DF.F, by: r, to: q, plane: 'level', on: 'body', weight: 3, finisher: true },
  ].map(b => ({ ...b, at: f_(b.f), kind: 'cut', draw }));
  for (const bl of blows) { // where each lands, read from the figures on its contact frame (the sparks, the lens's kick and the sound go there)
    draw(bl.at); bl.by.updateMatrixWorld(true); bl.to.updateMatrixWorld(true);
    let c = null; if (bl.on !== 'air') { try { c = S.contact(bl.by, bl.to, bl.on === 'body' ? { hands: false } : { on: bl.on }); } catch (e) { c = null; } }
    const w = bl.by.props.weapon, len = bl.by.props.tip.position.y, p = w.localToWorld(new T.Vector3(0, len * (c?.along ?? .5), 0));
    bl.point = [p.x, p.y, p.z]; bl.depth = c ? +c.depth.toFixed(3) : null;
  }
  return { q, r, blows, report, draw, where, whereB, whereV, perfB, perfV, QS, RW, TO, TBREAK, TUP, TF, KB, KB2, KV, down, overA, u, n, A1, end: { B: mb.A11, V: mb.R12 } };
}

/** The test's two-shot (swordFightMoves.js pairRaw) on any line: where(t) -> { a, b } (marks), u the line a -> b, n the lens's side.
 *  az degrees round from square-on (positive: toward a's end), d metres off, h the lens above the ground, up the height looked at;
 *  turn (degrees a second) and push (m a second) from t0: a move on every hold. bias -1 centres a, 1 centres b. */
export const pairCam = (where, u, n, GY) => ({ az = 0, d = 5.6, h = .7, up = 1.2, fov = 40, roll = 0, bias = 0, turn = 0, push = 0 } = {}, t0 = 0) => t => {
  const w = where(t), k = (az + turn * (t - t0)) * Math.PI / 180, dd = d - push * (t - t0);
  const mx = (w.a.x + w.b.x) / 2 + bias * (w.b.x - w.a.x) / 2, mz = (w.a.z + w.b.z) / 2 + bias * (w.b.z - w.a.z) / 2;
  return { pos: new T.Vector3(mx - u[0] * Math.sin(k) * dd + n[0] * Math.cos(k) * dd, GY + h, mz - u[1] * Math.sin(k) * dd + n[1] * Math.cos(k) * dd), look: new T.Vector3(mx, GY + up, mz), fov, roll };
};
/** The test's close-up of a face (swordFightMoves.js face): in front of `who` as he faces `other`, az degrees round toward the lens's side. */
export const faceCam = (where, n, GY) => (who, { az = 36, d = 2.5, h = 1.66, up = 1.62, fov = 27, roll = 0, push = .15 } = {}, t0 = 0) => t => {
  const w = where(t), m = w[who], o = w[who === 'a' ? 'b' : 'a'], dx = o.x - m.x, dz = o.z - m.z, len = Math.hypot(dx, dz) || 1, f = [dx / len, dz / len], a = az * Math.PI / 180, k = d - push * (t - t0);
  return { pos: new T.Vector3(m.x + (f[0] * Math.cos(a) + n[0] * Math.sin(a)) * k, GY + h, m.z + (f[1] * Math.cos(a) + n[1] * Math.sin(a)) * k), look: new T.Vector3(m.x + f[0] * .12, GY + up, m.z + f[1] * .12), fov, roll };
};
