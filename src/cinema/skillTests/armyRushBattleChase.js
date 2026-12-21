// The shot from the saddle in the army-rush-battle skill test (round 04, critic 1's F9; the user: "the cavalry could shoot
// arrow as shown in HORSE_RIDING"). As the raider horse breaks for the far corner, the Qi horse-archers ride on its right
// flank at the gallop (the plan's qiChase); one of them draws over his galloping horse, standing in his stirrups so the draw
// is steady over the stride (cineRide seatRider's `steady`), and looses into a raider ahead of his bow hand; the raider is
// struck, comes off the side of his horse (cineRide.unseat 'side'), lands, slides and lies; his horse runs on. It is the
// horse-riding test's act IV (horseRidingMoves.js: Ren's shots, the hunter struck and down), made from the battle's own two
// riders: each full mount rides its copy's track from the battle's record (as armyRushBattleJoust.js lays the champions'),
// and the battle is told the fall as a pass (createBattle's `passes`: the raider unseated on the frame the arrow is in him),
// so his copy is down in every later shot.
import * as T from 'three';
import * as R from '../cineRide.js';
import * as AR from '../cineArchery.js';
import { cutPoses } from './armyRushBattleJoust.js';

const FPS = 30, F = 1 / FPS, v = (x, y, z) => new T.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = k => { k = clamp(k); return k * k * (3 - 2 * k); }, smooth = (a, b, x) => ease((x - a) / (b - a));
const frameAt = t => Math.round(t * FPS) / FPS;

/** Who and when: the middle horse-archer of the three (qiChase:1) and the westernmost raider of the troop as it flees
 *  (rdCav:11, ahead of the archer's bow hand, 6-7 m off at 50-55 degrees: builder round 04, tools/where.mjs); the release
 *  (the end of the draw's shot) and the estimated flight (7 m at about 60 m/s): the battle is told the fall at `hit`. */
export const CHASE = { archer: 'qiChase:1', victim: 'rdCav:11', release: AR.releaseAt(22.85), flight: .12 };
CHASE.hit = frameAt(CHASE.release + CHASE.flight + F * .49);
/** The battle's script of it: the raider comes off the side of his horse on the frame the arrow is in him. */
export const chasePasses = () => [{ a: CHASE.archer, b: CHASE.victim, t: CHASE.hit, falls: 'b', kind: 'side' }];
/** The copies left out while the full mounts stand in. */
export const chaseHidden = (from, to) => [CHASE.archer, CHASE.victim].map(id => ({ id, from, to }));

/**
 * createChase({ archer: { horse, rider }, victim: { horse, rider }, battle, from, to, groundAt, pose, root })
 *   -> { draw(t), hide(), seq, fall, paths, events, audit: { mounts, fallen }, impacts, hit, spot }
 * The archer's rider has no sword (his bow is the archery kit's); the victim carries his sword out (cineRide.armedCarry).
 */
// (2026-12-16, settle: (fig, q, redo) after cineRide's fall has rolled him (finishFall), for a test that lays its fallen on the ground; none by default)
export function createChase({ archer, victim, battle, from, to, groundAt = () => 3, pose, root, carryFrom = null, settle = null }) {
  let now = 0;
  const poser = fig => q => { const { x, z, yaw, ...rest } = q; pose(fig, { x, z, yaw, phase: 0, stride: 0 }, now, rest); };
  const MA = R.createMount(archer.horse, archer.rider, poser(archer.rider)), MV = R.createMount(victim.horse, victim.rider, poser(victim.rider));
  // (the archer rides one even arc from 1.6 s before his release to 1.0 s after, through the battle's track at its ends and middle (0.4-0.5 m
  // off the track; a straight chord was 2.8 m off and his lenses lost him, hold b4):
  // along the track's weave the kit leaned him into each turn, -19 to +20 degrees in the 10 frames
  // after the release, and his bow arm swung 28 cm off its line in 7, check-film-archery's bow-arm-drops on hold b3. A track smoothed instead
  // left his chest moving through the aim (auditRide's bouncing-aim); the horse's stride phase .05, not .3, keeps the bow off its neck as it
  // comes up (on box riders, auditRide clean; .3 put it 3 cm in at 22.3 s))
  const track = (id, a, b, step = .2, run = null) => { const keys = []; const at = t => battle.horseOf(id, t);
    // (run: [t0, t1] laid as one arc through the track at t0, the middle and t1, at an even pace: a steady turn, so a steady lean)
    let arc = null; if (run) { const [t0, t1] = run, P = [at(t0), at((t0 + t1) / 2), at(t1)], ax = P[1].x - P[0].x, az = P[1].z - P[0].z, bx = P[2].x - P[0].x, bz = P[2].z - P[0].z, d = 2 * (ax * bz - az * bx);
      if (Math.abs(d) > 1e-6) { const ux = (bz * (ax * ax + az * az) - az * (bx * bx + bz * bz)) / d, uz = (ax * (bx * bx + bz * bz) - bx * (ax * ax + az * az)) / d, cx = P[0].x + ux, cz = P[0].z + uz, r = Math.hypot(ux, uz), ang = q => Math.atan2(q.z - cz, q.x - cx), a0 = ang(P[0]), wrapA = x => Math.atan2(Math.sin(x), Math.cos(x)), a1 = a0 + wrapA(ang(P[1]) - a0), a2 = a1 + wrapA(ang(P[2]) - a1);
        arc = t => { const th = a0 + (a2 - a0) * (t - t0) / (t1 - t0); return { x: cx + r * Math.cos(th), z: cz + r * Math.sin(th) }; }; }
      else arc = t => { const k = (t - t0) / (t1 - t0); return { x: P[0].x + (P[2].x - P[0].x) * k, z: P[0].z + (P[2].z - P[0].z) * k }; }; }
    for (let t = a; t <= b + 1e-6; t += step) { const w = arc && t > run[0] && t < run[1] ? arc(t) : at(t); keys.push([+t.toFixed(3), w.x, w.z]); } return keys; };
  const PA = R.ridePath(track(CHASE.archer, from - 1.4, to + .8, .2, [CHASE.release - 1.6, CHASE.release + 1.0]), { groundAt, horse: archer.horse, phase: .05 });
  const PV = R.ridePath(track(CHASE.victim, from - 1.4, to + .8), { groundAt, horse: victim.horse, phase: .7 });
  // the bow from the saddle is held well over (the horse test's CANT, 46 degrees); the draw steady over the stride from 26 to 16 frames before the release
  const KA = AR.createArcher(archer.rider, { hand: 'L', root, cant: 46 * Math.PI / 180, pose: q => MA.put(q) });
  // (round 04: up in his stirrups from 34 frames before the release, as the bow comes up, to 34 after, through the follow: sat down sooner, the bow went
  // 6-17 cm into his horse's neck as it came up and on the follow, check-film-horses on hold b1)
  const REL = CHASE.release, steadyAt = s => smooth(REL - 34 * F, REL - 24 * F, s) * (1 - smooth(REL + 26 * F, REL + 36 * F, s));
  const body = s => { const st = PA.at(s); archer.horse.pose(st); return MA.keys(st, { hands: 'none', steady: steadyAt(s), path: PA, extra: { twist: 1.05 } }); };   // (his chest turned well to his bow side: at act IV's .5 the bow came up through his horse's neck on one frame of the raise, the target being ahead of him and not beside)
  // before he draws, and after: the bow carried in the left hand out from his side, the right on the reins' knot (act IV's renCarry)
  const BOWARM = { armL: [.42, -.6], elbowL: 1.0 };
  const carry = s => { const st = PA.at(s); archer.horse.pose(st); const q = MA.keys(st, { hands: 'knot', path: PA }); KA.carry({ ...q, ...BOWARM }); R.finishSeat(archer.horse, archer.rider, q); };
  let fall = null;
  const victimAt = s => { const st = PV.at(s); if (fall && s >= fall.at) { victim.horse.pose(st); const q = fall(s); poser(victim.rider)(q); R.finishFall(victim.rider, q); settle?.(victim.rider, q, q2 => { poser(victim.rider)(q2); R.finishFall(victim.rider, q2); }); return; }
    victim.horse.pose(st); MV.put(MV.keys(st, { hands: 'left', path: PV, extra: (VCARRY ??= cutPoses(victim.rider, [1, 0, 0]).carry) })); };   // (his sword up, as the riders carry theirs)
  let VCARRY = null;
  const depthOf = fig => fig.spec?.torso?.size?.[2] ?? .3, V0 = PA.sample(REL).v;
  const impacts = [];
  const seq = KA.shots([{ release: REL, speed: 52 + V0 * .9, target: s => (victimAt(s), victim.rider.chest.localToWorld(v(-.04, .28, depthOf(victim.rider) / 2 + .03))),
    stick: { ...AR.bodyBox(victim.rider, 'chest', { armour: .03 }), poseAt: s => victimAt(s), sink: .1 }, bodyAt: body, sink: .14, waiting: 0, beats: { take: false, set: 6, hold: 10, follow: 24 }, name: 'the horse-archer, into a raider who flees',
    onSolved: sh => impacts.push({ t: sh.flight.hit, weight: 3, stop: 0, at: sh.to.toArray(), dir: [0, 0, 1], by: archer.rider.name, to: victim.rider.name, res: 'hit' }) }]);
  AR.solveShots([seq]);
  const sh = seq.list[0], TH = frameAt(sh.flight.hit + F * .49);
  victimAt(TH - F);
  // (round 10, Gemini B1: the arrow is in his BACK (the horse-archer rides behind him), and the side fall's whole roll laid him on his back: the arrow went into the snow
  // under him at 24.1 and was gone. Half a roll: he comes to rest face down, the arrow standing up out of his back, as HORSE_RIDING S8's man lies with his arrow up)
  fall = R.unseat(victim.horse, victim.rider, PV, { at: TH, kind: 'side', side: -1, turns: .5, groundAt, seat: { hands: 'left' } });
  const events = [...R.dustEvents(PA, { from: from - .3, to }), ...R.dustEvents(PV, { from: from - .3, to }), ...(fall.events ?? []).map(e => ({ n: e.kind === 'land' ? 14 : 5, low: .3, back: .2, size: .55, ...e }))];
  impacts.push({ t: fall.land, weight: 2, stop: 0, at: [fall.spot[0], groundAt() + .2, fall.spot[2]], dir: [0, -1, 0], by: victim.rider.name, to: 'the ground', res: 'hit' });
  return {
    seq, archer: KA, fall, paths: { archer: PA, victim: PV }, events, impacts, hit: TH, release: REL, speed: sh.flight.from.distanceTo(sh.flight.to) / (sh.flight.hit - REL), spot: fall.spot,
    draw(t) {
      now = t; for (const o of [archer.horse, archer.rider, victim.horse, victim.rider]) o.visible = t >= from && t < to;
      if (t < from || t >= to) { seq.hideArrows?.(); return; }
      victimAt(t);
      if (t < (carryFrom ?? REL + 34 * F)) seq.at(t, body(t)); else { carry(t); seq.arrowsAt(t); }   // (the bow arm out, his eyes on the man he shot, through the next shot (the follow held 24 frames: brought down over the stride it went through the neck); carried from the cut after it)
    },
    hide() { for (const o of [archer.horse, archer.rider, victim.horse, victim.rider]) o.visible = false; seq.hideArrows?.(); },
    audit: {
      mounts: [{ name: 'the chase: the horse-archer', horse: archer.horse, rider: archer.rider, from, to: to - F, hands: 'none', aims: [[REL - 12 * F, REL]], busy: () => ({ L: true, R: true }) },
        { name: 'the chase: the raider shot', horse: victim.horse, rider: victim.rider, riderUntil: TH, from, to: to - F, hands: 'left' }],
      fallen: [{ name: 'the chase: the raider shot', fig: victim.rider, from: TH, until: to - F }],
    },
  };
}
