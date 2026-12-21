// S20 to S23 of The Hammer and Anvil (ANNOTATED_STORY.md section 4): as the raider horse breaks, Qi's three horse-archers
// gallop along its flank; the middle one draws over the gallop and shoots a raider out of his saddle (HORSE_RIDING S7
// `draw3`, S8 `struck4` and `down4`: horseRidingMoves.js 204-226, 372-380). Forked from armyRushBattleChase.js, with the
// plan's ids and times, and the two escorts as archers of the kit too (the current film's were sword riders of the pool):
//   HA1  the archer: bow low over the withers, an arrow from his quiver to the string (S20, f0-f10), the draw standing in his
//        stirrups (S21, f5-f13), the hold, the release on S21's frame 20 at the top of the stride, the follow-through
//   HA2  on his left, nearest the raiders: an arrow nocked, his bow low (S20), at the half draw beyond him (S21); he does not loose
//   HA3  on his right: points at a raider with his bow arm and calls (S20, f8)
//   RV   twists in his saddle to look back over his right shoulder (S22, f0-f4); the arrow is in his chest on f5 and rides him
//        through his fall off the far side of his horse; his sword leaves his hand; his horse runs on
// The engine is told (chasePasses), so the copies agree before and after.
import * as T from 'three';
import * as A from '../cineActing.js';
import * as R from '../cineRide.js';
import * as AR from '../cineArchery.js';
import { cutPoses } from './hammerAnvilJoust.js';

const FPS = 30, F = 1 / FPS, v = (x, y, z) => new T.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = k => { k = clamp(k); return k * k * (3 - 2 * k); }, smooth = (a, b, x) => ease((x - a) / (b - a)), lerp = (a, b, k) => a + (b - a) * k;
const frameAt = t => Math.round(t * FPS) / FPS;

/**
 * Who and when. The archer is the middle horse-archer; the man he shoots is the raider 22-27 m from him and 50-70 degrees to the left of his way at the hit, still mounted
 * (with the film's passes scripted that is rdCav:7, 26.7 m and 62 degrees; the plan's draft, played without them, had rdCav:8: study-hammer-anvil.mjs holds the row).
 * The release is half a frame before S21's frame 20 (25.867 s), the flight 0.40 s at the kit's speed plus the horse's own, the hit on S22's frame 5 (26.267 s).
 */
export const CHASE = { archer: 'qiChase:1', victim: 'rdCav:7', release: AR.releaseAt(25.85), flight: .43, escorts: ['qiChase:0', 'qiChase:2'] };
CHASE.hit = frameAt(CHASE.release + CHASE.flight + F * .49);
/** What the engine is told: the horse-archer's shot takes the raider out of his saddle, off its side. */
export const chasePasses = () => [{ a: CHASE.archer, b: CHASE.victim, t: CHASE.hit, falls: 'b', kind: 'side' }];
export const chaseHidden = (from, to) => [CHASE.archer, CHASE.victim].map(id => ({ id, from, to }));

/**
 * createChase({ archer: { horse, rider }, victim: { horse, rider }, escorts: [{ id, horse, rider } x 2 (HA2, HA3)], battle, from, to, groundAt, pose, root, carryFrom,
 *   lookAt: t => Vector3 (the raider horse: what the escorts look at), times: { draw (S21's first frame), hit (S22's) } }) ->
 *   { seq, archer (the kit's), fall, paths: { archer, victim, escorts }, events, impacts, hit, release, speed, spot, draw(t), hide(), audit }
 */
// (2026-12-16, settle: (fig, q, redo) after cineRide's fall has rolled him (finishFall), for a film that lays its fallen on the ground; none by default)
export function createChase({ archer, victim, escorts = [], battle, from, to, groundAt = () => 3, pose, root, carryFrom = null, lookAt = null, times = {}, settle = null }) {
  let now = 0;
  const poser = fig => q => { const { x, z, yaw, ...rest } = q; pose(fig, { x, z, yaw, phase: 0, stride: 0 }, now, rest); };
  const MA = R.createMount(archer.horse, archer.rider, poser(archer.rider)), MV = R.createMount(victim.horse, victim.rider, poser(victim.rider));
  // (the archer's run through the shot is laid as an arc of a circle through three points of his track: the battle's steering jostles a rider's line, and a draw over a line that
  // wobbles bounces with it)
  const track = (id, a, b, step = .2, run = null) => { const keys = []; const at = t => battle.horseOf(id, t);
    let arc = null; if (run) { const [t0, t1] = run, P = [at(t0), at((t0 + t1) / 2), at(t1)], ax = P[1].x - P[0].x, az = P[1].z - P[0].z, bx = P[2].x - P[0].x, bz = P[2].z - P[0].z, d = 2 * (ax * bz - az * bx);
      if (Math.abs(d) > 1e-6) { const ux = (bz * (ax * ax + az * az) - az * (bx * bx + bz * bz)) / d, uz = (ax * (bx * bx + bz * bz) - bx * (ax * ax + az * az)) / d, cx = P[0].x + ux, cz = P[0].z + uz, r = Math.hypot(ux, uz), ang = q => Math.atan2(q.z - cz, q.x - cx), a0 = ang(P[0]), wrapA = x => Math.atan2(Math.sin(x), Math.cos(x)), a1 = a0 + wrapA(ang(P[1]) - a0), a2 = a1 + wrapA(ang(P[2]) - a1);
        arc = t => { const th = a0 + (a2 - a0) * (t - t0) / (t1 - t0); return { x: cx + r * Math.cos(th), z: cz + r * Math.sin(th) }; }; }
      else arc = t => { const k = (t - t0) / (t1 - t0); return { x: P[0].x + (P[2].x - P[0].x) * k, z: P[0].z + (P[2].z - P[0].z) * k }; }; }
    for (let t = a; t <= b + 1e-6; t += step) { const w = arc && t > run[0] && t < run[1] ? arc(t) : at(t); keys.push([+t.toFixed(3), w.x, w.z]); } return keys; };
  const REL = CHASE.release;
  const PA = R.ridePath(track(CHASE.archer, from - 1.4, to + .8, .2, [REL - 1.6, REL + 1.0]), { groundAt, horse: archer.horse, phase: .05 });
  const PV = R.ridePath(track(CHASE.victim, from - 1.4, to + .8), { groundAt, horse: victim.horse, phase: .7 });
  const KA = AR.createArcher(archer.rider, { hand: 'L', root, cant: 46 * Math.PI / 180, pose: q => MA.put(q) });
  // the archer's seat: he turns to his bow side as he raises, stands lightly in his stirrups through the draw (steady), and sits again after the follow-through
  const steadyAt = s => smooth(REL - 34 * F, REL - 24 * F, s) * (1 - smooth(REL + 26 * F, REL + 36 * F, s)), turnAt = s => smooth(REL - 30 * F, REL - 17 * F, s);
  const body = s => { const st = PA.at(s); archer.horse.pose(st); return MA.keys(st, { hands: 'none', steady: Math.max(.25, steadyAt(s)), path: PA, extra: { twist: lerp(.25, 1.05, turnAt(s)) } }); };
  const BOWARM = { armL: [.42, -.6], elbowL: 1.0 };
  const carryOf = (M, K, P, horse, rider, extra = null) => s => { const st = P.at(s); horse.pose(st); const q = M.keys(st, { hands: 'knot', path: P }); K.carry({ ...q, ...BOWARM, ...(extra ? extra(s) : {}) }); R.finishSeat(horse, rider, q); };
  const carry = carryOf(MA, KA, PA, archer.horse, archer.rider);
  let fall = null, VCARRY = null;
  const T_HIT = times.hit ?? CHASE.hit - 5 * F, lookBack = s => smooth(T_HIT - 2 * F, T_HIT + 4 * F, s);
  const victimAt = s => { const st = PV.at(s); if (fall && s >= fall.at) { victim.horse.pose(st); const q = fall(s); poser(victim.rider)(q); R.finishFall(victim.rider, q); settle?.(victim.rider, q, q2 => { poser(victim.rider)(q2); R.finishFall(victim.rider, q2); }); return; }
    const k = lookBack(s); victim.horse.pose(st); MV.put(MV.keys(st, { hands: 'left', path: PV, extra: { ...(VCARRY ??= cutPoses(victim.rider, [1, 0, 0]).carry), twist: -.5 * k, headYaw: -.85 * k, lean: .1 * k } })); };
  const depthOf = fig => fig.spec?.torso?.size?.[2] ?? .3, V0 = PA.sample(REL).v;
  const impacts = [];
  // (the shot's beats: the arrow from his quiver to the string over S20's first 17 frames, nocked and low through its end; the raise and the draw in 9 frames from S21's frame 5; a hold of 6)
  const seq = KA.shots([{ release: REL, speed: 52 + V0 * .9, target: s => (victimAt(s), victim.rider.chest.localToWorld(v(-.04, .28, depthOf(victim.rider) / 2 + .03))),
    stick: { ...AR.bodyBox(victim.rider, 'chest', { armour: .03 }), poseAt: s => victimAt(s), sink: .1 }, bodyAt: body, sink: .14, waiting: .35, beats: { set: 12, hold: 5.5, follow: 24 }, name: 'the horse-archer, into a raider who flees',
    onSolved: sh => impacts.push({ t: sh.flight.hit, weight: 3, at: sh.to.toArray(), dir: [0, 0, 1], by: archer.rider.name, to: victim.rider.name, res: 'hit', hero: true }) }]);
  AR.solveShots([seq]);
  const sh = seq.list[0], TH = frameAt(sh.flight.hit + F * .49);
  victimAt(TH - F);
  fall = R.unseat(victim.horse, victim.rider, PV, { at: TH, kind: 'side', side: -1, turns: .5, groundAt, seat: { hands: 'left' } });
  // the escorts: archers of the kit on their copies' own tracks
  // (lag: seconds an escort is read late on his own track, so the three ride abreast within 0.4 m of one line: the plan's "move a track by up to a metre to get it")
  const ES = escorts.map((e, k) => { const lag = e.lag ?? 0, P = R.ridePath(track(e.id, from - 1.4 - lag, to + .8 - lag).map(([t, x, z]) => [+(t + lag).toFixed(3), x, z]), { groundAt, horse: e.horse, phase: .31 + .37 * k }), M = R.createMount(e.horse, e.rider, poser(e.rider)), K = AR.createArcher(e.rider, { hand: 'L', root, cant: 40 * Math.PI / 180, pose: q => M.put(q) });
    const arrow = AR.makeWarArrow(); arrow.visible = false; root.add(arrow);
    return { ...e, P, M, K, arrow, k }; });
  const T_DRAW = times.draw ?? REL - 20 * F;
  let POINT = null;
  const escortAt = (e, s) => { const st = e.P.at(s); e.horse.pose(st);
    // (the builder: S21's lens is on HA1's bow side and looks past him to his RIGHT, where HA3 rides; the plan has HA2, on his left, "beyond him at the half draw". Both escorts come up to the half draw as he draws, so whichever the lens sees is the plan's)
    if ((e.k === 0 || s >= T_DRAW) && s < (carryFrom ?? REL + 34 * F)) {   // HA2 from the start: an arrow nocked and the bow low; both: up to the half draw as HA1 draws
      const up = smooth(T_DRAW + 2 * F, T_DRAW + 14 * F, s), to = lookAt ? lookAt(s) : v(st.x + 20, groundAt() + 2, st.z), bodyQ = e.M.keys(st, { hands: 'none', steady: .5 * up, path: e.P, extra: { twist: lerp(.3, .95, up) } });
      const hips = v(st.x, to.y, st.z), aim = to.clone().sub(hips).setY(0).normalize().multiplyScalar(Math.cos(.12)).add(v(0, Math.sin(.12), 0)).normalize();
      e.K.apply(bodyQ, { aim, look: to, raise: lerp(.12, 1, up), draw: lerp(0, .5, smooth(T_DRAW + 8 * F, T_DRAW + 18 * F, s)), arrow: 'string', mesh: e.arrow, after: null }); if (e.arrow) e.arrow.visible = true; return; }
    if (e.arrow) e.arrow.visible = false;
    // HA3 (and both after the shot): the bow carried; HA3 points at a raider with his bow arm on S20's frame 8 and calls
    const pt = e.k === 1 ? smooth(from + 8 * F, from + 12 * F, s) * (1 - smooth(from + 18 * F, from + 23 * F, s)) : 0;
    carryOf(e.M, e.K, e.P, e.horse, e.rider, pt > 0 ? () => { POINT ??= A.reach(e.rider, {}, { side: 'L', toward: [-.75, .12, .65], extend: 1, blade: null }); return { armL: BOWARM.armL.map((x, i) => lerp(x, POINT.armL?.[i] ?? x, pt)), elbowL: lerp(BOWARM.elbowL, POINT.elbowL ?? .1, pt), headYaw: .45 * pt, twist: .2 * pt }; } : null)(s); };
  const events = [...R.dustEvents(PA, { from: from - .3, to }), ...R.dustEvents(PV, { from: from - .3, to }), ...ES.flatMap(e => R.dustEvents(e.P, { from: from - .3, to })), ...(fall.events ?? []).map(e => ({ n: e.kind === 'land' ? 14 : 5, low: .3, back: .2, size: .55, ...e }))];
  impacts.push({ t: fall.land, weight: 2, stop: 0, at: [fall.spot[0], groundAt() + .2, fall.spot[2]], dir: [0, -1, 0], by: victim.rider.name, to: 'the ground', res: 'hit' });
  const all = [archer, victim, ...ES];
  return {
    seq, archer: KA, fall, paths: { archer: PA, victim: PV, escorts: ES.map(e => e.P) }, events, impacts, hit: TH, release: REL, speed: sh.flight.from.distanceTo(sh.flight.to) / (sh.flight.hit - REL), range: sh.flight.from.distanceTo(sh.flight.to), spot: fall.spot,
    draw(t) {
      now = t; const on = t >= from && t < to; for (const o of all) o.horse.visible = o.rider.visible = on;
      if (!on) { seq.hideArrows?.(); for (const e of ES) if (e.arrow) e.arrow.visible = false; return; }
      victimAt(t); if (victim.rider.props.weapon) victim.rider.props.weapon.visible = t < TH + 2 * F;   // (his sword leaves his hand as he comes off)
      for (const e of ES) escortAt(e, t);
      if (t < (carryFrom ?? REL + 34 * F)) seq.at(t, body(t)); else { carry(t); seq.arrowsAt(t); }
    },
    hide() { for (const o of all) o.horse.visible = o.rider.visible = false; seq.hideArrows?.(); for (const e of ES) if (e.arrow) e.arrow.visible = false; },
    audit: {
      mounts: [{ name: 'the chase: the horse-archer', horse: archer.horse, rider: archer.rider, from, to: to - F, hands: 'none', aims: [[REL - 12 * F, REL]], busy: () => ({ L: true, R: true }) },
        { name: 'the chase: the raider shot', horse: victim.horse, rider: victim.rider, riderUntil: TH, from, to: to - F, hands: 'left' }],
      fallen: [{ name: 'the chase: the raider shot', fig: victim.rider, from: TH, until: to - F }],
    },
  };
}
