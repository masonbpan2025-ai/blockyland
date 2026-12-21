// The close fights of the army-rush-battle skill test (film/guides/ARMY_RUSH_BATTLE.md): four pairs of the battle that
// the lens comes close to, played on full figures by the sword kit (src/cinema/cineSwordFight.js on cineActing.js), the
// rules the user set (film/guides/SWORD_FIGHT.md, "The user's review of 2026-11-27"): swings, not thrusts; a cut meets with the middle of its blade on a
// board, a blade or a body; a blade in a body puts a regular soldier down where he stands (goDown); only a heavy blow on a
// board throws a man (throwDown); nobody types a mark (standCut stands every pair). The battle (cineArmyBattle) is told
// each fight as a script with the same contact frames, so the copies before and after the close shots agree with them,
// and the copies of these eight men are hidden while their full figures stand in.
// The fights are built in the same way on box figures by film/guides/tests/ARMY_RUSH_BATTLE/study.mjs (no browser).
//   F1 · a board, then a cut (FR 10:07.17-10:07.63): his diagonal laid across the Qi man's board; the Qi man's level cut
//        into his chest; he folds where he stands
//   F2 · a duck, then a rising cut (FR 10:07.67-10:08.53; HS 1:08.4-1:10.7): the raider's cut at the head passes over the
//        Qi man, ducked; the Qi man's rising cut; the raider goes down on his back where he stood
//   F3 · blade on blade, then a heavy blow on the board (HR 1:57.2): the raider's diagonal on the Qi man's upright blade;
//        his great diagonal with all his weight laid across the board throws the Qi man back (the only throw a blade may make)
//   F4 · a man of Qi lost (FR 10:21.93-10:23.87): the raider's cut on the Qi man's hanging blade; the raider's level cut
//        into the Qi man's side; he goes down where he stands
import * as T from 'three';
import * as A from '../cineActing.js';
import * as S from '../cineSwordFight.js';
import { T as ST } from './armyRushBattleStory.js';

const F = 1 / 30;
const v = (x, y, z) => new T.Vector3(x, y, z);

/**
 * The four fights as the battle is told them: who (ids of the battle's men: second- and third-rank men, so they are
 * alive and free when the fight begins), when (the frame each contact lands, from t0) and what each contact meets.
 * scriptedOf() -> createBattle's `scripted`; hiddenOf() -> its `hidden` (the copies left out while the lens is close).
 */
export const FIGHTS = [
  // (the men of the two bands that meet on open snow south of the clash, armyRushBattlePlan.js FIELD.skirmMeet: a Qi man of column c faces the
  // raider of column 4 - c; each fight its own shot, one at a time, the battle a band behind: fight-reference 9:58.40 on)
  { id: 'F1', q: 'qiSkirm:1', r: 'rdSkirm:3', t0: ST.mass + .1, show: ST.mass, from: ST.footMeet + .7, beats: [{ f: 16, by: 'r', on: 'board' }, { f: 40, by: 'q', on: 'body', down: 'back' }], shot: 'fights', until: ST.round },   // (round 04, the lead's note of 19:10: the full
  // figures of F1 and F2 stay to the cut that ends the fights' shot: they handed over to their copies inside it, in view (33.6 and 35.2, check-film-motion))
  // (round 06, the user's 0:31 note and Opus B3: F1's first exchange is in "Among them", so that shot is a fight that moves, a sword's reach apart, not
  // two men pressed board to board in guard for 30 frames (round 05 stood F2's men in from there); its decider opens "One fight at a time". `from`: the
  // battle brings the pair together from just after the bands meet (29.5))
  { id: 'F2', q: 'qiSkirm:2', r: 'rdSkirm:2', t0: ST.fights + 1.7, beats: [{ f: 14, by: 'r', on: 'air' }, { f: 25, by: 'q', on: 'body', down: 'back' }], shot: 'fights', until: ST.round },
  { id: 'F3', q: 'qiSkirm:3', r: 'rdSkirm:1', t0: ST.fights + 3.3, beats: [{ f: 13, by: 'r', on: 'blade' }, { f: 40, by: 'r', on: 'heavy' }], shot: 'fights', until: ST.round },
];
const simOn = on => (on === 'air' ? 'blade' : on);
export const scriptedOf = (fights = FIGHTS) => [...fights.map(fg => ({ a: fg.q, b: fg.r, from: fg.from ?? fg.t0 - 2.4, room: 6.5, blows: fg.beats.map(b => ({ t: fg.t0 + b.f * F, by: b.by === 'q' ? 'a' : 'b', on: simOn(b.on), weight: b.on === 'heavy' ? 3 : 2 })) })),
  // the first two of the bands to meet, seen at 20-30 m in the shot on the snow: a cut on the board, then a kick that throws the raider (9:56.27-9:56.77: one thrown)
  { a: 'qiSkirm:0', b: 'rdSkirm:4', from: ST.footMeet - .3, blows: [{ t: ST.footMeet + .75, by: 'b', on: 'board', weight: 2 }, { t: ST.footMeet + 1.3, by: 'a', on: 'kick', weight: 3 }] }];
// (a fight's full figures stand in for their copies from 0.5 s before its own clock starts, to its end: the sword audit reads 24 frames before
// each blow, and from 0.1 s before (round 02's bundle 4) its first frames read a figure still posed where it was last drawn, 40-53 m away)
export const showOf = fg => fg.show ?? fg.t0 - .5;   // (fg.show: from when its full figures stand in; round 05: F2's from "Among them", the shot that holds them, in a living guard)
export const hiddenOf = (fights = FIGHTS) => fights.flatMap(fg => [fg.q, fg.r].map(id => ({ id, from: showOf(fg), to: fg.until })));

/**
 * The fights on full figures. figs: { F1: { q, r }, ... } (q: a Qi soldier, sword in the right hand and a board on the
 * left arm; r: a raider, the same); battle: the battle played with scriptedOf(); pose(fig, w, t, q): how the caller poses a
 * figure. Returns { draw(id, t), blows, events, who(id) (the two figures), shown(t) (the fights the lens can see then),
 * place(id, t) (where the pair is: { mid, line }), times }.
 */
export function createFights(figs, { battle, GY = 3, pose, fights = FIGHTS }) {
  const add = A.addPose;
  const play = (fig, p, t, extra) => { const r = A.resolve(fig, { y: GY }, p); pose(fig, r, t, extra ? { ...r.q, ...extra } : r.q); return r; };
  const place = (fig, p, mark, t = 0) => play(fig, { ...p, x: mark.x, z: mark.z, yaw: mark.yaw }, t);
  const live = (kit, seed, base = kit.guard) => A.idle(seed, { base, kinds: ['shiftFoot', 'adjust'], energy: .6, alive: 1.5, rate: .55, period: 1.1, arms: .3, carry: kit.hand });
  /** One fighter's keys through a fight (swordFightMoves.js's script(), the sword-fight test's: a phrase with the blade kept to its plane, on feet that step). */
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
  const mk = (f, m, o = {}) => ({ f, x: m.x, z: m.z, ...(m.turn !== undefined ? { yaw: m.turn } : {}), ...o });
  const inAt = (f, m) => [mk(f - 5, m, { ease: 'smooth' }), mk(f, m)];
  const settle = build => { let m = build(null); for (let i = 0; i < 2; i++) m = build(m); return m; };
  const blows = [], events = [], built = {};

  for (const fg of fights) {
    const { q, r } = figs[fg.id], KQ = S.swordKit(q, { hand: 'R', shield: !!q.props.shield }), KR = S.swordKit(r, { hand: 'R', shield: !!r.props.shield });
    const t0 = fg.t0, f_ = n => t0 + n * F, end = Math.round((fg.until - t0) / F) + 30, to = t0 + end * F;
    // where the battle has the pair when its first contact lands: the Qi man's mark, and the line from him to the raider
    const b1 = fg.beats[0], tq = battle.where(fg.q, f_(b1.f)), tr = battle.where(fg.r, f_(b1.f)), d = Math.hypot(tr.x - tq.x, tr.z - tq.z) || 1, u = [(tr.x - tq.x) / d, (tr.z - tq.z) / d];
    const QM = { x: tq.x, z: tq.z }, RM = { x: tq.x + u[0] * 2.2, z: tq.z + u[1] * 2.2 }, back = (m, k) => ({ x: m.x - u[0] * k, z: m.z - u[1] * k }), on = (m, k) => ({ x: m.x + u[0] * k, z: m.z + u[1] * k });
    const lQ = live(KQ, 3 + fg.id.length, KQ.low), lR = live(KR, 7 + fg.id.length, KR.low), L = { ground: GY, show: place };
    const TT = (m, st) => ({ ...m, turn: st.target.turn });
    const [B1, B2] = fg.beats, T1 = f_(B1.f), T2 = f_(B2.f);
    let m, after = null;
    if (fg.id === 'F1') { // the raider's close diagonal laid across the board (1.5 cm past its face); the Qi man driven back 0.35 m; his level cut into the raider's chest
      const cR = KR.cut('diagonal', { tall: .74, across: 2 }), cQ = KQ.cut('level');   // (round 07, Opus B2/M7: no `close`: the pair stands at the kit's reach, so the struck man, going down where he stands, is not inside the striker)   // (F3's diagonal: at tall .64, across 3 it met the film's board 59 degrees off its length, one short of a cut's 60)
      m = settle(prev => {
        const pQ = (f, p) => (prev ? prev.Q(f_(f)) : p), pR = (f, p) => (prev ? prev.R(f_(f)) : p);
        const s1 = S.standCut(r, cR, q, { on: 'board', pose: pR(B1.f, cR.hit), taking: pQ(B1.f, KQ.takes.braced), mark: QM, line: [-u[0], -u[1]], at: T1, ...L });
        const R1 = s1.attacker, QD = back(QM, .35);
        const s2 = S.standCut(q, cQ, r, { on: 'body', taking: pR(B2.f, KR.guard), mark: R1, line: u, at: T2, ...L });
        const Q2 = s2.attacker;
        const [mQ, mR] = facingMarks([mk(0, back(QM, .5)), mk(B1.f - 6, QM), mk(B1.f, TT(QM, s1)), mk(B1.f + 8, QD, { ease: 'out' }), mk(B2.f - 9, QD), ...inAt(B2.f, Q2), mk(end, Q2)],
          [mk(0, on(R1, 1.0)), mk(B1.f - 9, on(R1, .55)), ...inAt(B1.f, R1), mk(B1.f + 3, R1), mk(end, R1)], t0);
        const pressed = A.blendPose(KQ.takes.braced, KQ.takes.crushed, .4);
        const sQ = script(q, t0, to, 11).key(0, lQ).key(B1.f - 6, KQ.takes.braced, 'smooth', 'board up').key(B1.f, KQ.takes.braced).key(B1.f + 3, pressed, 'out', 'driven').key(B1.f + 10, KQ.takes.braced, 'smooth').key(B2.f - 16, KQ.guard, 'smooth', 'the point presented')
          .cut(cQ, B2.f, { from: KQ.guard, then: cQ.through, hold: 4, settle: 10, wind: 8 }).key(B2.f + 22, KQ.guard, 'smooth').key(end, KQ.guard);   // (back to guard in 22 frames: kept to the cut at 36.7, the blend took 4 s and his blade sat in his forearm)
        const sR = script(r, t0, to, 12).key(0, lR).cut(cR, B1.f, { from: lR, then: cR.hit, stopped: true, hold: 3, settle: 0, wind: 5 }).key(B1.f + 12, KR.guard, 'smooth').key(B2.f, KR.guard);
        return { Q: sQ.perf(mQ), R: sR.perf(mR), mQ, mR };
      });
      blows.push({ fight: 'F1', at: T1, by: r, to: q, kind: 'cut', plane: 'diagonal', on: 'board', weight: 2, name: 'F1: his diagonal across the board', stopped: true }, { fight: 'F1', at: T2, by: q, to: r, kind: 'cut', plane: 'level', on: 'body', weight: 2, name: 'F1: the level cut into his chest' });
      after = { who: 'r', fall: S.goDown(r, { kind: 'cut', on: 'body', weight: 2 }, { kind: B2.down, at: T2, from: m.R(T2), mark: m.mR(T2), dir: u, ground: GY }) };
    } else if (fg.id === 'F2') { // the raider's level cut at the head, ducked (the duck is the wind-up); the Qi man's rising cut; the raider on his back
      const head = KR.cut('level', { tall: .86 }), rise = KQ.cuts.rising, duck = A.dodge(q, { kind: 'duck', base: KQ.guard, then: false });
      m = settle(prev => {
        const pQ = (f, p) => (prev ? prev.Q(f_(f)) : p), pR = (f, p) => (prev ? prev.R(f_(f)) : p);
        const s2 = S.standCut(q, rise, r, { on: 'body', pose: pQ(B2.f, rise.hit), taking: pR(B2.f, head.through), mark: RM, line: u, at: T2, bite: .08, ...L });   // (bite .08: at the default .05 the settled pair met 0.4 cm short of his chest)
        const Q2 = s2.attacker, QD = back(Q2, .34);
        const s1 = S.standCut(r, head, q, { on: 'body', parts: ['head'], taking: KQ.guard, mark: QD, line: [-u[0], -u[1]], at: T1, ...L });
        const R1 = s1.attacker;
        const [mQ, mR] = facingMarks([mk(0, back(QD, .4)), mk(B1.f - 6, QD), mk(B2.f - 3, QD), mk(B2.f, Q2, { ease: 'in' }), mk(end, Q2)],
          [mk(0, on(R1, .9)), mk(B1.f - 9, on(R1, .5)), ...inAt(B1.f, R1), mk(B2.f - 2, RM, { ease: 'smooth' }), mk(end, RM)], t0);
        const low = add(duck.pose, { hips: [0, 0, .02], twist: -.08 });
        const sQ = script(q, t0, to, 13).key(0, lQ).key(B1.f + duck.start, KQ.guard, 'smooth').keys(duck.keys.slice(1), B1.f).key(B2.f - 4, low, 'smooth', 'held low')
          .cut(rise, B2.f, { from: low, then: add(KQ.guard, { lean: .2 }), hold: 3, settle: 8, wind: 3 }).key(B2.f + 22, KQ.guard, 'smooth').key(end, KQ.guard);
        const sR = script(r, t0, to, 14).key(0, lR).cut(head, B1.f, { from: lR, then: head.through, hold: 8, settle: 0, wind: 4 }).key(B2.f + 6, head.through);
        return { Q: sQ.perf(mQ), R: sR.perf(mR), mQ, mR };
      });
      blows.push({ fight: 'F2', at: T1, by: r, to: q, kind: 'cut', plane: 'level', on: 'air', dodge: { who: q, kind: 'duck' }, weight: 1, name: 'F2: his cut at the head, ducked', unfelt: true }, { fight: 'F2', at: T2, by: q, to: r, kind: 'cut', plane: 'rising', on: 'body', weight: 3, name: 'F2: the rising cut' });
      after = { who: 'r', fall: S.goDown(r, { kind: 'cut', on: 'body', weight: 3 }, { kind: B2.down, at: T2, from: m.R(T2), mark: m.mR(T2), dir: u, ground: GY }) };
    } else if (fg.id === 'F3') { // the raider's diagonal on the upright blade; his overhead with his weight on the board; the Qi man thrown back
      const cD = KR.cuts.diagonal, cO = KR.cut('diagonal', { tall: .74, across: 2 });   // (round 07, Opus M7: at the kit's reach, not `close`: his hand stood on the board, the bodies 0.5 m apart)   // (round 03: across 2, on the bands' ground: at 3 it arrived 48 degrees off its own length, point-first) // (a great diagonal from high over the sword shoulder, laid across the board's face with his weight behind it: a close cut is written for the diagonal and the level)
      m = settle(prev => {
        const pQ = (f, p) => (prev ? prev.Q(f_(f)) : p), pR = (f, p) => (prev ? prev.R(f_(f)) : p);
        const s1 = S.standCut(r, cD, q, { on: 'blade', parry: 'upright', pose: pR(B1.f, cD.hit), mark: QM, line: [-u[0], -u[1]], at: T1, ...L });
        const R1 = s1.attacker, QB = back(QM, .3);
        const s2 = S.standCut(r, cO, q, { on: 'board', pose: pR(B2.f, cO.hit), taking: pQ(B2.f, KQ.takes.braced), mark: QB, line: [-u[0], -u[1]], at: T2, ...L });
        const R2 = s2.attacker;
        const [mQ, mR] = facingMarks([mk(0, back(QM, .5)), mk(B1.f - 4, QM), mk(B1.f, TT(QM, s1)), mk(B1.f + 12, QB, { ease: 'smooth' }), mk(B2.f, TT(QB, s2)), mk(end, QB)],
          [mk(0, on(R1, .9)), mk(B1.f - 9, on(R1, .5)), ...inAt(B1.f, R1), mk(B1.f + 8, on(R1, .3), { ease: 'smooth' }), ...inAt(B2.f, R2), mk(end, R2)], t0);
        const up = s1.taking, roof = KQ.takes.braced;
        const sQ = script(q, t0, to, 15).key(0, lQ).key(B1.f - 5, lQ).key(B1.f - 1, up, 'out', 'upright parry').key(B1.f, up).key(B1.f + 3, add(up, { hips: [0, -.03, .05], lean: -.12 }), 'out').key(B2.f - 6, roof, 'smooth', 'the board up').key(B2.f, roof);
        const sR = script(r, t0, to, 16).key(0, lR).cut(cD, B1.f, { from: lR, then: cD.hit, stopped: true, hold: 2, settle: 0, wind: 4 }).key(B1.f + 10, KR.guard, 'smooth').cut(cO, B2.f, { from: KR.guard, then: add(cO.hit, { lean: .06 }), stopped: true, hold: 10, settle: 10, wind: 6, top: 2 }).key(end, KR.guard, 'smooth');
        return { Q: sQ.perf(mQ), R: sR.perf(mR), mQ, mR };
      });
      blows.push({ fight: 'F3', at: T1, by: r, to: q, kind: 'cut', plane: 'diagonal', on: 'blade', parry: 'upright', weight: 2, name: 'F3: his diagonal on the upright blade', stopped: true }, { fight: 'F3', at: T2, by: r, to: q, kind: 'cut', plane: 'diagonal', on: 'board', weight: 3, name: 'F3: the great diagonal with his weight on the board', stopped: true });
      const p0 = m.Q(T2), mq = m.mQ(T2);
      after = { who: 'q', fall: S.throwDown(q, { kind: 'cut', on: 'board', weight: 3 }, { at: T2, from: [p0.x ?? mq.x, p0.z ?? mq.z], dir: [-u[0], -u[1]], ground: GY, yaw: mq.yaw, from0: p0 }) };   // (round 05: thrown away from the raider, -u; along u he was thrown into him, the two bodies 0.42 m apart at 36.63, critic 2's U4)
    } else { // F4: the raider's cut on the hanging blade; his level cut into the Qi man's side; down where he stands
      const cB = KR.cut('backhand', { tall: .6 }), cL = KR.cut('level');
      m = settle(prev => {
        const pQ = (f, p) => (prev ? prev.Q(f_(f)) : p), pR = (f, p) => (prev ? prev.R(f_(f)) : p);
        const s1 = S.standCut(r, cB, q, { on: 'blade', parry: 'hanging', pose: pR(B1.f, cB.hit), mark: QM, line: [-u[0], -u[1]], at: T1, ...L });
        const R1 = s1.attacker;
        const s2 = S.standCut(r, cL, q, { on: 'body', pose: pR(B2.f, cL.hit), taking: pQ(B2.f, KQ.guard), mark: QM, line: [-u[0], -u[1]], at: T2, ...L });
        const R2 = s2.attacker;
        const [mQ, mR] = facingMarks([mk(0, back(QM, .4)), mk(B1.f - 4, QM), mk(B1.f, TT(QM, s1)), mk(B2.f, QM), mk(end, QM)],
          [mk(0, on(R1, .9)), mk(B1.f - 9, on(R1, .5)), ...inAt(B1.f, R1), mk(B1.f + 8, on(R1, .25), { ease: 'smooth' }), ...inAt(B2.f, R2), mk(end, R2)], t0);
        const hang = s1.taking, given = add(hang, { hips: [0, -.03, .05], lean: -.1 });
        const sQ = script(q, t0, to, 17).key(0, lQ).key(B1.f - 5, lQ).key(B1.f - 1, hang, 'out', 'hanging parry').key(B1.f, hang).key(B1.f + 3, given, 'out').key(B2.f - 6, KQ.guard, 'smooth').key(B2.f, KQ.guard);
        const sR = script(r, t0, to, 18).key(0, lR).cut(cB, B1.f, { from: lR, then: cB.hit, stopped: true, hold: 2, settle: 0, wind: 4 }).key(B1.f + 9, KR.guard, 'smooth').cut(cL, B2.f, { from: KR.guard, then: cL.through, hold: 4, settle: 10, wind: 5 }).key(end, KR.guard, 'smooth');
        return { Q: sQ.perf(mQ), R: sR.perf(mR), mQ, mR };
      });
      blows.push({ fight: 'F4', at: T1, by: r, to: q, kind: 'cut', plane: 'backhand', on: 'blade', parry: 'hanging', weight: 2, name: 'F4: his backhand on the hanging blade', stopped: true }, { fight: 'F4', at: T2, by: r, to: q, kind: 'cut', plane: 'level', on: 'body', weight: 2, name: 'F4: the level cut into the Qi man\'s side' });
      after = { who: 'q', fall: S.goDown(q, { kind: 'cut', on: 'body', weight: 2 }, { kind: B2.down, at: T2, from: m.Q(T2), mark: m.mQ(T2), dir: [-u[0], -u[1]], ground: GY }) };
    }
    const T_ = T2, perfQ = t => (after.who === 'q' && t > T_ ? after.fall(t) : m.Q(t)), perfR = t => (after.who === 'r' && t > T_ ? after.fall(t) : m.R(t));
    for (const e of after.fall.events ?? []) events.push({ ...e, n: 10, low: .3, size: .5, fight: fg.id });
    built[fg.id] = { fg, q, r, m, after, perfQ, perfR, u, QM, KQ, KR, T1, T2 };
  }

  /** Where each blow lands, read from the figures on its contact frame (the sparks, the snow and the sound go there). */
  // (a performance with keepBlade spans poses its figure in the mark's own frame, at the origin, each time it is asked for a
  // frame inside a strike (cineSwordFight.keepBlade): so what was drawn is kept, and place() asked after the figures are drawn
  // (a lens, after the directors) answers from it or draws the figures again where they were. Round 03, b2: the lenses asked
  // place() after the fights were drawn and the full figures were rendered at the origin on those frames.)
  const drawn = new Map();
  const draw = (id, t) => { const b = built[id], got = {}; for (const [k, fig, perf] of [['q', b.q, b.perfQ], ['r', b.r, b.perfR]]) { fig.visible = true; const p = perf(t); got[k] = p; play(fig, p, t, p.lie ? { lie: p.lie } : undefined); fig.userData.airborne = !!p.airborne; } drawn.set(id, { t, q: got.q, r: got.r }); };
  for (const bl of blows) {
    draw(bl.fight, bl.at); bl.by.updateMatrixWorld(true); bl.to.updateMatrixWorld(true);
    let c = null; if (bl.on !== 'air') c = S.contact(bl.by, bl.to, bl.on === 'body' ? { hands: false } : { on: bl.on });
    const w = bl.by.props.weapon, len = bl.by.props.tip.position.y, p = w.localToWorld(v(0, len * (c?.along ?? .5), 0));
    bl.point = [p.x, p.y, p.z]; bl.along = c?.along ?? null; bl.depth = c ? +c.depth.toFixed(3) : null;
  }
  return {
    blows, events, built, fights,
    draw,
    who: id => [built[id].q, built[id].r],
    /** The fights whose close shot is on at t (their full figures are drawn, their copies hidden). */
    shown: t => fights.filter(fg => t >= showOf(fg) && t < fg.until).map(fg => fg.id),
    place: (id, t) => {
      const b = built[id], d = drawn.get(id); let a, c;
      if (d && Math.abs(d.t - t) < 1e-9) { a = d.q; c = d.r; }
      else { a = b.perfQ(t); c = b.perfR(t); if (d && b.q.visible && b.r.visible) draw(id, d.t); }   // (the figures put back where they were drawn)
      return { mid: [(a.x + c.x) / 2, (a.z + c.z) / 2], line: b.u, q: a, r: c };
    },
  };
}
