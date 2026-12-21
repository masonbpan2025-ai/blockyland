import * as T from 'three';
import * as A from '../../../../cineActing.js';
import * as S from '../../../../cineSwordFight.js';

// Clip 17's single fights at the line (VII.16, VII.19, VII.20, VII.21): army-rush-battle's close fights
// (src/cinema/skillTests/armyRushBattleFights.js, createFights: F1 a board then a cut, F2 a duck, F4 a man lost; F3's heavy
// blow on a board that throws), their helpers copied as they are (script, facingMarks, settle, the blow points), the pairs
// put where the story has them. Nobody types a mark: standCut stands every pair; a blade in a regular soldier's body puts
// him down where he stands (goDown), and only a heavy blow on a board throws a man (throwDown).
const F = 1 / 30;
const add = A.addPose;
export const handOf = f => { let o = f.props.weapon; while (o && o !== f.handL && o !== f.handR) o = o.parent; return o === f.handL ? 'L' : 'R'; };

export function makeFights({ GY, pose }) {
  const play = (fig, p, t) => { const r = A.resolve(fig, { y: GY }, p); pose(fig, r, t, p.lie ? { ...r.q, lie: p.lie } : r.q); return r; };
  const place = (fig, p, mark, t = 0) => play(fig, { ...p, x: mark.x, z: mark.z, yaw: mark.yaw }, t);
  const live = (kit, seed, base = kit.guard) => A.idle(seed, { base, kinds: ['shiftFoot', 'adjust'], energy: .6, alive: 1.5, rate: .55, period: 1.1, arms: .3, carry: kit.hand });
  function script(fig, t0, to, seed = 1, leads = A.SWING_LEAD) {
    const keys = []; let played = null;
    const body = () => {
      if (played) return played;
      const ph = S.phrase(fig, keys, { t0, life: S.breath(seed, .6), leads });
      const K = [...keys].sort((a, b) => a.f - b.f), all = []; for (let i = 1; i < K.length; i++) if (K[i].f > K[i - 1].f && K[i].pose !== K[i - 1].pose) all.push({ from: t0 + K[i - 1].f * F, to: t0 + K[i].f * F, ease: K[i].ease ?? 'smooth' });
      return (played = S.keepBlade(fig, ph, all));
    };
    const api = {
      key(f, p, e, name) { keys.push({ f, pose: p, ease: e, name }); return api; },
      keys(list, f0 = 0) { for (const k of list) keys.push({ ...k, f: f0 + k.f }); return api; },
      cut(c, f, { from, then = from, stopped = false, hold = 2, settle = 4, wind, top } = {}) { const fr = { ...(wind !== undefined ? { wind } : {}), ...(top !== undefined ? { top } : {}) }; keys.push(...S.blowKeys(c, f, { from, then, stopped, hold, press: stopped ? 0 : .03, frames: { settle, ...fr } })); return api; },
      pose: t => body()(t),
      perf(mark) { const fw = S.footwork(fig, body(), mark, { from: t0, to }); const fn = t => { const p = fw(t); if (p.x !== undefined) return p; const m = mark(t); return { ...p, x: m.x, z: m.z, yaw: m.yaw }; }; fn.steps = fw.steps; return fn; },
    };
    return api;
  }
  const facingMarks = (keysA, keysB, t0) => { const pa = S.markPath(keysA, { t0 }), pb = S.markPath(keysB, { t0 }); return [S.markPath(keysA, { t0, face: t => { const p = pb(t); return [p.x, p.z]; } }), S.markPath(keysB, { t0, face: t => { const p = pa(t); return [p.x, p.z]; } })]; };
  const solo = (keys, t0, face) => S.markPath(keys, { t0, face: () => face });
  const mk = (f, m, o = {}) => ({ f, x: m.x, z: m.z, ...(m.turn !== undefined ? { yaw: m.turn } : {}), ...o });
  const inAt = (f, m) => [mk(f - 5, m, { ease: 'smooth' }), mk(f, m)];
  const settle = build => { let m = build(null); for (let i = 0; i < 2; i++) m = build(m); return m; };
  const L = { ground: GY, show: place };
  const gapOf = (name, s) => ({ name, lands: s.lands ?? null, laid: s.laid ?? null, gap: s.attacker && s.target ? +Math.hypot(s.attacker.x - s.target.x, s.attacker.z - s.target.z).toFixed(2) : null });
  const clockOf = (t0, until) => { const end = Math.round((until - t0) / F) + 30; return { f_: n => t0 + n * F, end, to: t0 + end * F }; };
  /** where each blow lands, read from the figures on its contact frame (the sparks and the sound go there) */
  function finish(o) {
    const draw = (t, who = null) => { // (every performance worked out first, then everyone posed: working one out may pose a figure to measure it)
      const ps = [[o.q, o.perfQ], [o.r, o.perfR], ...(o.more ?? [])].filter(([fig]) => !who || who.includes(fig)).map(([fig, perf]) => [fig, perf(t)]);
      for (const [fig, p] of ps) { fig.visible = true; play(fig, p, t); fig.userData.airborne = !!p.airborne; } };
    for (const bl of o.blows) {
      draw(bl.at); bl.by.updateMatrixWorld(true); bl.to.updateMatrixWorld(true);
      if (bl.kind === 'bash') { const p = bl.by.props.shield.getWorldPosition(new T.Vector3()); bl.point = [p.x, p.y, p.z]; bl.depth = null; continue; }
      let c = null; if (bl.on !== 'air') c = S.contact(bl.by, bl.to, bl.on === 'body' ? { hands: false } : { on: bl.on });
      const w = bl.by.props.weapon, len = bl.by.props.tip.position.y, p = w.localToWorld(new T.Vector3(0, len * (c?.along ?? .5), 0));
      bl.point = [p.x, p.y, p.z]; bl.depth = c ? +c.depth.toFixed(3) : null;
    }
    return { ...o, draw };
  }

  /** F1 (army-rush-battle): r's diagonal laid across q's board, q driven back 0.35 m; q's level cut into r's chest; r down where he stands. */
  function boardThenCut({ q, r, QM, u, t0, f1 = 16, f2 = 40, until, down = 'back', seed = 1, lead = .5, fallDir = u, home = false, r0 = null }) {
    const KQ = S.swordKit(q, { hand: 'R', shield: true }), KR = S.swordKit(r, { hand: handOf(r) }), { f_, end, to } = clockOf(t0, until);
    const back = (m, k) => ({ x: m.x - u[0] * k, z: m.z - u[1] * k }), on = (m, k) => ({ x: m.x + u[0] * k, z: m.z + u[1] * k });
    const lQ = live(KQ, 3 + seed, KQ.low), lR = live(KR, 7 + seed, KR.low), T1 = f_(f1), T2 = f_(f2), TT = (m, st) => ({ ...m, turn: st.target.turn });
    const cR = KR.cut('diagonal', { tall: .55, close: true }), cQ = KQ.cut('level'); // (tall .55, laid across: what lands on a man's board for the End-Walker; at .74 it passed over it)
    const m = settle(prev => {
      const pQ = (f, p) => (prev ? prev.Q(f_(f)) : p), pR = (f, p) => (prev ? prev.R(f_(f)) : p);
      const s1 = S.standCut(r, cR, q, { on: 'board', pose: pR(f1, cR.hit), taking: pQ(f1, KQ.takes.braced), mark: QM, line: [-u[0], -u[1]], at: T1, ...L });
      const R1 = s1.attacker, QD = back(QM, .35);
      const s2 = S.standCut(q, cQ, r, { on: 'body', taking: pR(f2, KR.guard), mark: R1, line: u, at: T2, ...L });
      const Q2 = s2.attacker;
      const [mQ, mR] = facingMarks([mk(0, back(QM, lead)), mk(f1 - 6, QM), mk(f1, TT(QM, s1)), mk(f1 + 8, QD, { ease: 'out' }), mk(f2 - 9, QD), ...inAt(f2, Q2), ...(home ? [mk(f2 + 12, Q2), mk(f2 + 42, QM, { ease: 'smooth' })] : []), mk(end, home ? QM : Q2)],
        [mk(0, r0 ?? on(R1, 1.0)), mk(f1 - 9, on(R1, .55)), ...inAt(f1, R1), mk(f1 + 3, R1), mk(end, R1)], t0); // (r0: where he comes from, when it is from another fight)
      const pressed = A.blendPose(KQ.takes.braced, KQ.takes.crushed, .4);
      const sQ = script(q, t0, to, 11 + seed).key(0, lQ).key(f1 - 6, KQ.takes.braced, 'smooth', 'board up').key(f1, KQ.takes.braced).key(f1 + 3, pressed, 'out', 'driven').key(f1 + 10, KQ.takes.braced, 'smooth').key(f2 - 16, KQ.guard, 'smooth', 'the point presented')
        .cut(cQ, f2, { from: KQ.guard, then: cQ.through, hold: 4, settle: 10, wind: 8 }).key(f2 + 22, KQ.guard, 'smooth').key(end, KQ.guard);
      const sR = script(r, t0, to, 12 + seed).key(0, lR).cut(cR, f1, { from: lR, then: cR.hit, stopped: true, hold: 3, settle: 0, wind: 5 }).key(f1 + 12, KR.guard, 'smooth').key(f2, KR.guard);
      return { Q: sQ.perf(mQ), R: sR.perf(mR), mQ, mR, rep: [gapOf('F1 cut on the board', s1), gapOf('F1 level cut', s2)] };
    });
    const blows = [{ at: T1, by: r, to: q, kind: 'cut', plane: 'diagonal', on: 'board', weight: 2, stopped: true }, { at: T2, by: q, to: r, kind: 'cut', plane: 'level', on: 'body', weight: 2 }];
    const fall = S.goDown(r, { kind: 'cut', on: 'body', weight: 2 }, { kind: down, at: T2, from: m.R(T2), mark: m.mR(T2), dir: fallDir, ground: GY });
    return finish({ q, r, m, T1, T2, blows, fall, KQ, KR, report: m.rep, perfQ: t => m.Q(t), perfR: t => (t > T2 ? fall(t) : m.R(t)) });
  }

  /** F2's duck (army-rush-battle, sword-fight S9): r's level cut at q's head passes over him, ducked; then the man beside him (q2)
   *  steps in with a level cut into r's chest, and r goes down where he stands (S10). */
  function duckThenBeside({ q, q2, r, QM, u, side = 1, t0, f1 = 15, f2 = 30, until, seed = 2, lead = .3, M2: M2in = null, fallKind = 'fold', fallDir = u }) {
    const KQ = S.swordKit(q, { hand: 'R', shield: true }), K2 = S.swordKit(q2, { hand: 'R', shield: true }), KR = S.swordKit(r, { hand: handOf(r) }), { f_, end, to } = clockOf(t0, until);
    const px = -u[1] * side, pz = u[0] * side, back = (m, k) => ({ x: m.x - u[0] * k, z: m.z - u[1] * k }), on = (m, k) => ({ x: m.x + u[0] * k, z: m.z + u[1] * k });
    const head = KR.cut('level', { tall: .66 }), c2 = K2.cut('level'), duck = A.dodge(q, { kind: 'duck', base: KQ.guard, then: false }), T1 = f_(f1), T2 = f_(f2);
    const lQ = live(KQ, 13 + seed, KQ.low), l2 = live(K2, 17 + seed, K2.low), lR = live(KR, 19 + seed, KR.low);
    const QD = QM, M2 = M2in ?? { x: QM.x + px * 1.0 - u[0] * .2, z: QM.z + pz * 1.0 - u[1] * .2 };
    const m = settle(prev => {
      const pR = (f, p) => (prev ? prev.R(f_(f)) : p);
      const s1 = S.standCut(r, head, q, { on: 'body', parts: ['head'], taking: KQ.guard, mark: QD, line: [-u[0], -u[1]], at: T1, ...L });
      const R1 = s1.attacker, d = [R1.x - M2.x, R1.z - M2.z], n = Math.hypot(...d) || 1;
      const s2 = S.standCut(q2, c2, r, { on: 'body', taking: pR(f2, head.through), mark: R1, line: [d[0] / n, d[1] / n], at: T2, ...L });
      const Q2 = s2.attacker;
      const [mQ, mR] = facingMarks([mk(0, back(QD, lead)), mk(f1 - 6, QD), mk(end, QD)], [mk(0, on(R1, .9)), mk(f1 - 9, on(R1, .5)), ...inAt(f1, R1), mk(end, R1)], t0);
      const m2 = S.markPath([mk(0, M2), mk(f2 - 9, M2), ...inAt(f2, Q2), mk(end, Q2)], { t0, face: t => { const p = mR(t); return [p.x, p.z]; } });
      const low = add(duck.pose, { hips: [0, 0, .02], twist: -.08 });
      const sQ = script(q, t0, to, 13 + seed).key(0, lQ).key(f1 + duck.start, KQ.guard, 'smooth').keys(duck.keys.slice(1), f1).key(f2 + 4, low, 'smooth', 'held low').key(f2 + 22, KQ.guard, 'smooth').key(end, KQ.guard);
      const s2p = script(q2, t0, to, 21 + seed).key(0, l2).key(f2 - 16, K2.guard, 'smooth').cut(c2, f2, { from: K2.guard, then: c2.through, hold: 4, settle: 10, wind: 7 }).key(f2 + 22, K2.guard, 'smooth').key(end, K2.guard);
      const sR = script(r, t0, to, 14 + seed).key(0, lR).cut(head, f1, { from: lR, then: head.through, hold: 8, settle: 0, wind: 4 }).key(f2, head.through);
      return { Q: sQ.perf(mQ), R: sR.perf(mR), Q2: s2p.perf(m2), mQ, mR, rep: [gapOf('F2 cut at the head (ducked)', s1), gapOf('F2 the man beside', s2)] };
    });
    const blows = [{ at: T1, by: r, to: q, kind: 'cut', plane: 'level', on: 'air', weight: 1, unfelt: true }, { at: T2, by: q2, to: r, kind: 'cut', plane: 'level', on: 'body', weight: 2 }];
    const fall = S.goDown(r, { kind: 'cut', on: 'body', weight: 2 }, { kind: fallKind, at: T2, from: m.R(T2), mark: m.mR(T2), dir: fallDir, ground: GY });
    return finish({ q, r, m, T1, T2, blows, fall, report: m.rep, perfQ: t => m.Q(t), perfR: t => (t > T2 ? fall(t) : m.R(t)), more: [[q2, t => m.Q2(t)]] });
  }

  /** F4 (army-rush-battle, "a man lost"): r's backhand on q's hanging blade; r's level cut into q's side; q down where he stands. */
  function bladeThenSide({ q, r, QM, u, t0, f1 = 14, f2 = 34, until, down = 'fold', seed = 3 }) {
    const KQ = S.swordKit(q, { hand: 'R', shield: true }), KR = S.swordKit(r, { hand: handOf(r) }), { f_, end, to } = clockOf(t0, until);
    const back = (m, k) => ({ x: m.x - u[0] * k, z: m.z - u[1] * k }), on = (m, k) => ({ x: m.x + u[0] * k, z: m.z + u[1] * k });
    const cB = KR.cut('backhand', { tall: .6 }), cL = KR.cut('level'), T1 = f_(f1), T2 = f_(f2), TT = (m, st) => ({ ...m, turn: st.target.turn });
    const lQ = live(KQ, 23 + seed, KQ.low), lR = live(KR, 29 + seed, KR.low);
    const m = settle(prev => {
      const pQ = (f, p) => (prev ? prev.Q(f_(f)) : p), pR = (f, p) => (prev ? prev.R(f_(f)) : p);
      const s1 = S.standCut(r, cB, q, { on: 'blade', parry: 'hanging', pose: pR(f1, cB.hit), mark: QM, line: [-u[0], -u[1]], at: T1, ...L });
      const R1 = s1.attacker;
      const s2 = S.standCut(r, cL, q, { on: 'body', pose: pR(f2, cL.hit), taking: pQ(f2, KQ.guard), mark: QM, line: [-u[0], -u[1]], at: T2, ...L });
      const R2 = s2.attacker;
      const [mQ, mR] = facingMarks([mk(0, back(QM, .4)), mk(f1 - 4, QM), mk(f1, TT(QM, s1)), mk(f2, QM), mk(end, QM)],
        [mk(0, on(R1, .9)), mk(f1 - 9, on(R1, .5)), ...inAt(f1, R1), mk(f1 + 8, on(R1, .25), { ease: 'smooth' }), ...inAt(f2, R2), mk(end, R2)], t0);
      const hang = s1.taking, given = add(hang, { hips: [0, -.03, .05], lean: -.1 });
      const sQ = script(q, t0, to, 17 + seed).key(0, lQ).key(f1 - 5, lQ).key(f1 - 1, hang, 'out', 'hanging parry').key(f1, hang).key(f1 + 3, given, 'out').key(f2 - 6, KQ.guard, 'smooth').key(f2, KQ.guard);
      const sR = script(r, t0, to, 18 + seed).key(0, lR).cut(cB, f1, { from: lR, then: cB.hit, stopped: true, hold: 2, settle: 0, wind: 4 }).key(f1 + 9, KR.guard, 'smooth').cut(cL, f2, { from: KR.guard, then: cL.through, hold: 4, settle: 10, wind: 5 }).key(end, KR.guard, 'smooth');
      return { Q: sQ.perf(mQ), R: sR.perf(mR), mQ, mR, rep: [gapOf('F4 backhand on the hanging blade', s1), gapOf('F4 level cut', s2)] };
    });
    const blows = [{ at: T1, by: r, to: q, kind: 'cut', plane: 'backhand', on: 'blade', parry: 'hanging', weight: 2, stopped: true }, { at: T2, by: r, to: q, kind: 'cut', plane: 'level', on: 'body', weight: 2 }];
    const fall = S.goDown(q, { kind: 'cut', on: 'body', weight: 2 }, { kind: down, at: T2, from: m.Q(T2), mark: m.mQ(T2), dir: [-u[0], -u[1]], ground: GY });
    return finish({ q, r, m, T1, T2, blows, fall, report: m.rep, perfQ: t => (t > T2 ? fall(t) : m.Q(t)), perfR: t => m.R(t) });
  }

  /** A man lost (VII.19; round 02): r's diagonal laid across q's board (S6), driving it aside; then r's level cut into him; q down where he stands (S10). */
  function boardThenStruck({ q, r, QM, u, t0, f1 = 14, f2 = 32, until, down = 'fold', seed = 3 }) {
    const KQ = S.swordKit(q, { hand: 'R', shield: true }), KR = S.swordKit(r, { hand: handOf(r) }), { f_, end, to } = clockOf(t0, until);
    const back = (m, k) => ({ x: m.x - u[0] * k, z: m.z - u[1] * k }), on = (m, k) => ({ x: m.x + u[0] * k, z: m.z + u[1] * k });
    const cD = KR.cut('diagonal', { tall: .55, close: true }), cL = KR.cut('level'), T1 = f_(f1), T2 = f_(f2), TT = (m, st) => ({ ...m, turn: st.target.turn });
    const lQ = live(KQ, 23 + seed, KQ.low), lR = live(KR, 29 + seed, KR.low), pressed = A.blendPose(KQ.takes.braced, KQ.takes.crushed, .5), open = add(KQ.guard, { lean: -.12, hips: [0, -.04, .06], headPitch: .08 });
    const m = settle(prev => {
      const pQ = (f, p) => (prev ? prev.Q(f_(f)) : p), pR = (f, p) => (prev ? prev.R(f_(f)) : p);
      const s1 = S.standCut(r, cD, q, { on: 'board', pose: pR(f1, cD.hit), taking: pQ(f1, KQ.takes.braced), mark: QM, line: [-u[0], -u[1]], at: T1, ...L });
      const R1 = s1.attacker, QD = back(QM, .35);
      const s2 = S.standCut(r, cL, q, { on: 'body', pose: pR(f2, cL.hit), taking: pQ(f2, open), mark: QD, line: [-u[0], -u[1]], at: T2, ...L });
      const R2 = s2.attacker;
      const [mQ, mR] = facingMarks([mk(0, QM), mk(f1, TT(QM, s1)), mk(f1 + 8, QD, { ease: 'out' }), mk(end, QD)],
        [mk(0, on(R1, 1.0)), mk(f1 - 9, on(R1, .5)), ...inAt(f1, R1), mk(f1 + 4, R1), ...inAt(f2, R2), mk(end, R2)], t0);
      const sQ = script(q, t0, to, 17 + seed).key(0, lQ).key(f1 - 7, KQ.takes.braced, 'smooth', 'board up').key(f1, KQ.takes.braced).key(f1 + 3, pressed, 'out', 'driven').key(f2 - 5, open, 'smooth', 'his board beaten aside').key(f2, open);
      const sR = script(r, t0, to, 18 + seed).key(0, lR).cut(cD, f1, { from: lR, then: cD.hit, stopped: true, hold: 2, settle: 0, wind: 5 }).cut(cL, f2, { from: cD.hit, then: cL.through, hold: 4, settle: 10, wind: 5 }).key(end, KR.guard, 'smooth');
      return { Q: sQ.perf(mQ), R: sR.perf(mR), mQ, mR, rep: [gapOf('lost: cut on the board', s1), gapOf('lost: level cut into him', s2)] };
    });
    const blows = [{ at: T1, by: r, to: q, kind: 'cut', plane: 'diagonal', on: 'board', weight: 2, stopped: true }, { at: T2, by: r, to: q, kind: 'cut', plane: 'level', on: 'body', weight: 2 }];
    const fall = S.goDown(q, { kind: 'cut', on: 'body', weight: 2 }, { kind: down, at: T2, from: m.Q(T2), mark: m.mQ(T2), dir: [-u[0], -u[1]], ground: GY });
    return finish({ q, r, m, T1, T2, blows, fall, report: m.rep, perfQ: t => (t > T2 ? fall(t) : m.Q(t)), perfR: t => m.R(t) });
  }

  /** F3's heavy blow on a board, twice (VII.20): the giant's level sweep across the first board and its backhand return across
   *  the second, each with all his weight (weight 3): each bearer is thrown 1-2 body heights (whatBlowDoes: a heavy blow on a board). */
  function sweepTwoBoards({ r, q1, q2, M1, M2, u, t0, f1 = 22, f2 = 37, lockF = 8, until, seed = 4, dirs = null }) {
    const KR = S.swordKit(r, { hand: handOf(r) }), K1 = S.swordKit(q1, { hand: 'R', shield: true }), K2 = S.swordKit(q2, { hand: 'R', shield: true }), { f_, end, to } = clockOf(t0, until);
    const c1 = KR.cut('level', { close: true, tall: .45 }), c2 = KR.cut('backhand', { tall: .45 }), // (tall .45: where a man's board is for a giant 2.4 m tall; higher, the blade passed over the board and standCut stood him 0.3 m off, inside the man)
      T1 = f_(f1), T2 = f_(f2), lR = live(KR, 31 + seed, KR.low);
    const roof1 = K1.takes.braced, roof2 = K2.takes.braced;
    const s1 = S.standCut(r, c1, q1, { on: 'board', pose: c1.hit, taking: roof1, mark: M1, line: [-u[0], -u[1]], at: T1, ...L });
    const s2 = S.standCut(r, c2, q2, { on: 'board', pose: c2.hit, taking: roof2, mark: M2, line: [-u[0], -u[1]], at: T2, ...L });
    const V1 = s1.attacker, V2 = s2.attacker, on = (m, k) => ({ x: m.x + u[0] * k, z: m.z + u[1] * k });
    const mR = solo([mk(0, on(V1, .9)), mk(f1 - 10, on(V1, .35)), ...inAt(f1, V1), mk(f1 + 6, V1), ...inAt(f2, V2), mk(end, V2)], t0, [(M1.x + M2.x) / 2, (M1.z + M2.z) / 2]);
    const sR = script(r, t0, to, 41 + seed).key(0, lR).cut(c1, f1, { from: lR, then: c1.through, hold: 2, settle: 0, wind: 9, top: 3 }).cut(c2, f2, { from: c1.through, then: c2.through, hold: 4, settle: 12, wind: 5 }).key(end, KR.guard, 'smooth');
    const stand = (K, M, s, f, seed2) => { const mm = S.markPath([mk(0, M), mk(end, { ...M, turn: s.target.turn })], { t0, face: () => [V1.x, V1.z] }), sc = script(K === K1 ? q1 : q2, t0, to, seed2).key(0, live(K, seed2, K.guard)).key(Math.min(lockF, f - 8), K.takes.braced, 'smooth', 'the boards locked').key(f, K.takes.braced); return sc.perf(mm); };
    const pQ1 = stand(K1, M1, s1, f1, 51 + seed), pQ2 = stand(K2, M2, s2, f2, 53 + seed), perfR = sR.perf(mR);
    const throwOf = (q, perf, T, dir) => { const p0 = perf(T); return S.throwDown(q, { kind: 'cut', on: 'board', weight: 3 }, { at: T, from: [p0.x, p0.z], dir, dist: 2.6, apex: .5, slide: .7, ground: GY, yaw: p0.yaw, from0: p0 }); };
    const side = [-u[1], u[0]], th1 = throwOf(q1, pQ1, T1, dirs?.[0] ?? [-u[0] * .8 + side[0] * .6, -u[1] * .8 + side[1] * .6]), th2 = throwOf(q2, pQ2, T2, dirs?.[1] ?? [-u[0] * .95 - side[0] * .3, -u[1] * .95 - side[1] * .3]); // (mostly straight back: Bram is thrown to the north-east in VII.21)
    const blows = [{ at: T1, by: r, to: q1, kind: 'cut', plane: 'level', on: 'board', weight: 3 }, { at: T2, by: r, to: q2, kind: 'cut', plane: 'backhand', on: 'board', weight: 3 }];
    return finish({ q: q1, r, T1, T2, blows, start: on(V1, .9), V2, throws: [th1, th2], report: [gapOf('sweep 1', s1), gapOf('sweep 2', s2)], perfQ: t => (t > T1 ? th1(t) : pQ1(t)), perfR, more: [[q2, t => (t > T2 ? th2(t) : pQ2(t))]] });
  }

  /** One cut of a's on b's body at T (sword-fight's standCut, on: 'body'), b standing at his mark and taking it in `taking`;
   *  `stopped`: the blade stopped by steel (a pauldron: sparks, no wound). Returns the two performances from t0. */
  function oneCut({ a, b, plane, opts = {}, kitA, BM, u, t0, f1 = 20, until, taking, stopped = false, parts = ['chest'], seed = 5, after = null, stay = 'target' }) {
    const KA = kitA ?? S.swordKit(a, { hand: handOf(a), shield: !!a.props.shield?.visible }), { f_, end, to } = clockOf(t0, until), T1 = f_(f1), c = KA.cut(plane, opts);
    const s = S.standCut(a, c, b, { on: 'body', parts, pose: c.hit, taking: typeof taking === 'function' ? taking(T1) : taking, mark: BM, line: [-u[0], -u[1]], at: T1, ...L, bite: stopped ? .0 : .05, stay });
    const planted = stay === 'attacker', A1 = planted ? { x: BM.x, z: BM.z, turn: s.attacker?.turn ?? 0 } : s.attacker, B1 = planted ? s.target : { ...BM, turn: s.target.turn }, on = (m, k) => ({ x: m.x + u[0] * k, z: m.z + u[1] * k });
    const mA = solo(planted ? [mk(0, A1), mk(end, A1)] : [mk(0, on(A1, .55)), mk(f1 - 9, on(A1, .3)), ...inAt(f1, A1), mk(end, A1)], t0, [B1.x, B1.z]);
    const sA = script(a, t0, to, 61 + seed).key(0, KA.guard).cut(c, f1, { from: KA.guard, then: stopped ? c.hit : c.through, stopped, hold: stopped ? 3 : 5, settle: 12, wind: 7 }).key(end, KA.guard, 'smooth');
    const perfA = sA.perf(mA), mB = S.markPath([mk(0, B1), mk(end, B1)], { t0, face: () => [A1.x, A1.z] });
    const perfB = t => { const m = mB(t), p = typeof taking === 'function' ? taking(t) : taking, k = after ? after(t) : null; return { ...(k ?? p), x: m.x, z: m.z, yaw: m.yaw }; };
    return finish({ q: b, r: a, T1, blows: [{ at: T1, by: a, to: b, kind: 'cut', plane, on: 'body', weight: stopped ? 2 : 3, stopped }], perfQ: perfB, perfR: perfA, A1, mB, KA, report: [gapOf('one cut ' + plane, s)] });
  }

  /** sword-fight S6 then S7 (act III), stood for these two bodies (never the test's poses replayed): r's diagonal laid across
   *  q's board, then q's bash (the kit's `blows.bash`, stood by standFor with the board) drives r back 1 m on his feet. */
  function cutThenBash({ q, r, QM, u, t0, f1, f2, until, seed = 9, back = 1.0 }) {
    const KQ = S.swordKit(q, { hand: 'R', shield: true }), KR = S.swordKit(r, { hand: handOf(r) }), { f_, end, to } = clockOf(t0, until);
    const on = (m, k) => ({ x: m.x + u[0] * k, z: m.z + u[1] * k }), T1 = f_(f1), T2 = f_(f2);
    const cR = KR.cut('diagonal', { tall: .55, close: true }), bash = KQ.blows.bash, lQ = live(KQ, 3 + seed, KQ.low), lR = live(KR, 7 + seed, KR.low);
    const s1 = S.standCut(r, cR, q, { on: 'board', pose: cR.hit, taking: KQ.takes.braced, mark: QM, line: [-u[0], -u[1]], at: T1, ...L });
    const R1 = s1.attacker;
    const s2 = S.standFor(q, bash.hit, r, { on: 'body', with: 'board', taking: KR.guard, mark: R1, line: u, at: T2, ...L });
    const Q2 = s2.attacker, RB = on(R1, back);
    const [mQ, mR] = facingMarks([mk(0, QM), mk(f1, { ...QM, turn: s1.target.turn ?? 0 }), ...inAt(f2, Q2), mk(f2 + 8, on(Q2, .45), { ease: 'out' }), mk(f2 + 16, on(Q2, .45)), mk(f2 + 46, QM, { ease: 'smooth' }), mk(end, QM)],
      [mk(0, on(R1, 1.0)), mk(f1 - 9, on(R1, .5)), ...inAt(f1, R1), mk(f2, R1), mk(f2 + 9, RB, { ease: 'out' }), mk(end, RB)], t0);
    const sQ = script(q, t0, to, 11 + seed).key(0, lQ).key(f1 - 8, KQ.takes.braced, 'smooth', 'board up').key(f1, KQ.takes.braced).key(f1 + 3, A.blendPose(KQ.takes.braced, KQ.takes.crushed, .3), 'out', 'driven')
      .cut(bash, f2, { from: KQ.takes.braced, then: bash.hit, stopped: true, hold: 4, settle: 8 }).key(f2 + 20, KQ.guard, 'smooth').key(end, KQ.guard);
    const sR = script(r, t0, to, 12 + seed).key(0, lR).cut(cR, f1, { from: lR, then: cR.hit, stopped: true, hold: 3, settle: 0, wind: 5 }).key(f2 - 2, KR.guard, 'smooth')
      .key(f2 + 2, KR.takes.bash, 'out', 'bashed').key(f2 + 9, KR.takes.bash).key(f2 + 20, KR.guard, 'smooth').key(end, KR.guard);
    const blows = [{ at: T1, by: r, to: q, kind: 'cut', plane: 'diagonal', on: 'board', weight: 2, stopped: true }, { at: T2, by: q, to: r, kind: 'bash', on: 'body', weight: 2 }];
    return finish({ q, r, T1, T2, blows, perfQ: sQ.perf(mQ), perfR: sR.perf(mR), report: [gapOf('cut on the board', s1), gapOf('the bash', s2)] });
  }

  const walked = (fig, body, mark, from, to) => { const fw = S.footwork(fig, body, mark, { from, to }); return t => { const p = fw(t); if (p.x !== undefined) return p; const m = mark(t); return { ...p, x: m.x, z: m.z, yaw: m.yaw }; }; };
  return { play, place, live, walked, boardThenCut, duckThenBeside, bladeThenSide, boardThenStruck, sweepTwoBoards, oneCut, cutThenBash };
}
