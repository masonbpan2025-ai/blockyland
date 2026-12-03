// The riders' close beat of the army-rush-battle skill test: two riders of the battle at each other in the meeting of
// the horse (film/guides/HORSE_RIDING.md, its Act VI "two riders at each other", made from the battle's own riders). The
// Qi rider's blade, held out on a straight arm, is ridden into the board the raider holds across to it; the raider goes
// back over his horse's croup (cineRide.unseat 'back': a heavy blow on a board, the one blow that may throw a man), lands,
// slides and lies; both horses run on. The battle is told the pass as a script (createBattle's `passes`), so its copies
// before and after the close shot agree; the two riders' copies are hidden while their full mounts stand in.
// The blow is solved, not typed (the horse test's solveBlow): on the frame of the blow the raider's line is moved along
// and across until the middle two-thirds point of the blade is 0-3 cm past the board's face.
import * as T from 'three';
import * as A from '../cineActing.js';
import * as R from '../cineRide.js';
import * as S from '../cineSwordFight.js';

const PI = Math.PI, FPS = 30, F = 1 / FPS, v = (x, y, z) => new T.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = k => { k = clamp(k); return k * k * (3 - 2 * k); };
const frameAt = t => Math.round(t * FPS) / FPS;

/** Who: a Qi rider of the second rank and a raider whose lane passes 1.9 m on his sword side, neither struck before (picked by
 *  round-02/tools/joust-pick.mjs from the battle played without the script); t: when their tracks pass nearest (passTime, 15.03 s;
 *  kept here so the page does not play the battle twice; the study checks it). */
export const JOUST = { q: 'qiChamp:0', r: 'rdChamp:0', t: 19.333 };   // (the annotated story: S15 frame 7, PT.joust)   // (round 04: the champions gallop at each other ahead of their troops, Qi at 13-14 m/s and the raider at 12.5: closing at 26)
/** When their tracks pass nearest (s), in a battle played without the script: the pass is put there. */
export function passTime(battle, { q = JOUST.q, r = JOUST.r, from = JOUST.t - 3, to = JOUST.t + 3 } = {}) { let best = { d: Infinity, t: from }; for (let t = from; t <= to; t += F) { const a = battle.where(q, t), b = battle.where(r, t), d = Math.hypot(a.x - b.x, a.z - b.z); if (d < best.d) best = { d, t }; } return frameAt(best.t); }
/** The battle's script of the pass: the Qi rider strikes, the raider comes off back over the croup. */
export const passesOf = (t = JOUST.t) => [{ a: JOUST.q, b: JOUST.r, t, falls: 'b', kind: 'back' }];
/** The copies left out while the full mounts stand in (from the cut to the joust to the end of the riders down). */
export const joustHidden = (from, to) => [JOUST.q, JOUST.r].map(id => ({ id, from, to }));

/**
 * The beat on full mounts: createJoust({ q: { horse, rider }, r: { horse, rider }, battle, t (the pass), groundAt, pose })
 * -> { draw(t), blow, fall, events, tc, paths, lane }. Each rider's route is his copy's track (sampled every 0.25 s); the
 * raider's is moved by the solve (a few decimetres) so the blade meets his board on the frame of the pass.
 */
/** Where the arm points at the blow (the rider's right, up, ahead): straight out to his sword side, square to his way, so the blade lies
 *  across the board's face and meets it with its middle (round-02/tools/joust-out.mjs on box riders, the champions' pass: along 0.66, the
 *  blade on the face from 0.36 to 0.96 of it, 1.5 cm in); the horse test's [.985, .03, .17] (10 degrees ahead) met it point first. */
export const JOUST_OUT = [.9995, .03, 0];
// the arm through a blow from the saddle (the horse test's cutPoses / cutAt, horseRidingMoves.js, ported: it does not export them): carried,
// wound up over the shoulder in 9 frames, out in 3, through in 5; also the hammer's cut from the saddle (act VIII, the film's strike)
const reach = (fig, base, o) => ({ ...base, ...A.reach(fig, base, { side: 'R', ...o }) });
export const cutPoses = (fig, hit, { lean = .14, twist = .28, tilt = -.1 } = {}, thru = null) => ({
  carry: reach(fig, { lean: 0 }, { toward: [.6, -.22, .55], extend: .55, blade: [.42, .82, .38] }),   // (round 09, Opus m and Gemini M4: the blade carried out to his sword side and forward, clear of his face; it stood upright before his chin)
  wind: reach(fig, { lean: -.04, twist: -.38, tilt: .06 }, { toward: [.55, .8, -.3], extend: .78, blade: [.2, .55, -.8] }),
  hit: reach(fig, { lean, twist, tilt }, { toward: hit, extend: 1, blade: 'arm' }),
  thru: reach(fig, { lean: lean + .03, twist: twist + .25, tilt: tilt * .6 }, { toward: thru ?? [hit[0] * .55, hit[1] - .28, -.7], extend: .96, blade: 'arm' }),
});
export const cutAt = (fig, C, tc) => s => { const f = (s - tc) * FPS, mix = (a, b, k) => A.blendPose(a, b, k, fig, true);
  return f < -13 ? C.carry : f < -4 ? mix(C.carry, C.wind, ease((f + 13) / 9)) : f < -3 ? C.wind : f <= 0 ? mix(C.wind, C.hit, ((f + 3) / 3) ** 1.4) : f < 5 ? mix(C.hit, C.thru, 1 - (1 - f / 5) ** 2) : f < 26 ? mix(C.thru, C.carry, ease((f - 9) / 16)) : C.carry; };
export function createJoust({ q, r, battle, t: tp, groundAt = () => 3, pose, out: out0 = JOUST_OUT, rebound = null }) {   // (round 12: rebound [right, up, ahead]: where the arm goes after the blade meets the board; null: on through, as before)
  let now = 0;
  const poser = fig => qq => { const { x, z, yaw, ...rest } = qq; pose(fig, { x, z, yaw, phase: 0, stride: 0 }, now, rest); };
  const MQ = R.createMount(q.horse, q.rider, poser(q.rider)), MR = R.createMount(r.horse, r.rider, poser(r.rider));
  const track = (id, dz = 0, dx = 0) => { const keys = []; for (let t = tp - 4.4; t <= tp + 2.6; t += .25) { const w = battle.horseOf(id, t); keys.push([+t.toFixed(3), w.x + dx, w.z + dz]); } return keys; };
  const path = (keys, horse) => R.ridePath(keys, { groundAt, horse });
  const PQ = path(track(JOUST.q), q.horse);
  // a board held across to the sword side (the left arm brought over, the body turned to the man who comes)
  const BRACE = { armL: [1.0, -.2], elbowL: 1.15,   /* (round 12, Gemini B3: 0.15 lower, his eyes over the rim as HORSE_RIDING S10's face6; at 1.15 it covered his face) */ wristL: [-.72, .22, -.18], twist: -.4, lean: .12, headYaw: -.25 };
  const guardAt = (tc, from = 14) => s => { const k = ease(clamp((s - (tc - from * F)) / (7 * F))); return Object.fromEntries(Object.entries(BRACE).map(([key, val]) => [key, Array.isArray(val) ? val.map(x => x * k) : val * k])); };
  // the solve: the raider's whole route moved along and across the Qi rider's way until the blade lies 0-3 cm past the board's face, two-thirds along it
  const tc = frameAt(tp), lane = R.passLane(q.horse, r.horse, { riderA: q.rider, riderB: r.rider });
  // (as the horse test's solveBlow: the body a little turned and leant; the side error held to 5 cm until the lane stops the raider coming
  // nearer, and then the rider leans out of the saddle to his sword side instead)
  const body = { lean: .08, twist: .12, tilt: -.04 }; let held = false;
  let out = [...out0], dz = 0, dx = 0, res = null, poses = cutPoses(q.rider, out, body);
  now = tc;
  const A00 = PQ.sample(tc), D00 = path(track(JOUST.r), r.horse).sample(tc), RX = Math.cos(A00.yaw), RZ = -Math.sin(A00.yaw), lane0 = (D00.x - A00.x) * RX + (D00.z - A00.z) * RZ;
  for (let n = 0; n < 16; n++) {
    const PR = path(track(JOUST.r, dz, dx), r.horse);
    MR.ride(PR.at(tc), { path: PR, hands: 'none', extra: BRACE }); r.rider.updateMatrixWorld(true);
    MQ.ride(PQ.at(tc), { path: PQ, hands: 'left', extra: poses.hit }); q.rider.updateMatrixWorld(true);
    const A0 = PQ.sample(tc), fx = -Math.sin(A0.yaw), fz = -Math.cos(A0.yaw), rx = Math.cos(A0.yaw), rz = -Math.sin(A0.yaw);
    const len = q.rider.props.tip.position.y, mid = q.rider.props.weapon.localToWorld(v(0, len * .66, 0)), target = r.rider.props.shield.localToWorld(v(0, -(r.rider.props.shield.userData.face ?? .185), 0));
    const c = S.contact(q.rider, r.rider, { on: 'board' }), side = (target.x - mid.x) * rx + (target.z - mid.z) * rz, fore = (target.x - mid.x) * fx + (target.z - mid.z) * fz, high = target.y - mid.y;
    res = { PR, depth: c.depth, over: c.over ?? true, point: (c.point ?? mid).clone(), along: c.along, high, side };
    if (Math.abs(side) < (held ? .14 : .05) && Math.abs(high) < .06 && c.depth >= 0 && c.depth <= .03 && (c.over ?? true)) break;
    if (Math.abs(high) >= .06 && n < 9) { out = [out[0], out[1] + high / 1.5, out[2]]; poses = cutPoses(q.rider, out, body); continue; }
    const along = (c.over ?? true) && Number.isFinite(c.depth) && c.depth > -.3 ? c.depth - .015 : -(fore + .015);
    dz += -side * rz + along * fz; dx += -side * rx + along * fx;
    const lat = lane0 + dz * RZ + dx * RX; if (lat < lane) { const d = lane - lat; dz += d * RZ; dx += d * RX; held = true; if (body.tilt > -.7) { body.tilt = Math.max(-.7, body.tilt - d * .9); body.lean = Math.min(.3, body.lean + d * .2); poses = cutPoses(q.rider, out, body); } }
  }
  if (rebound) poses = cutPoses(q.rider, out, body, rebound);
  const PR = res.PR, cut = cutAt(q.rider, poses, tc), guard = guardAt(tc, 26);   // (round 08, Gemini M2: up 26 frames before the blow, inside "His board comes up"; at 14 it began after that shot)
  // (the blow's frame shows the blade in his board with him still braced in the saddle; he goes back over the croup from the next frame:
  // unseat's first frame is already the fall's pose, which would take the board 0.7 m from the blade on the frame it lands)
  const fall = R.unseat(r.horse, r.rider, PR, { at: tc + F, kind: 'back', side: -1, groundAt, seat: { hands: 'none', extra: guard(tc) } });
  const blow = { at: tc, by: q.rider, to: r.rider, kind: 'cut', on: 'board', weight: 3, name: 'the joust: the blade ridden into his board', stopped: true, point: res.point.toArray(), depth: +res.depth.toFixed(3), along: res.along, moved: [+dz.toFixed(2), +dx.toFixed(2)] };
  return {
    tc, blow, fall, lane, paths: { q: PQ, r: PR }, events: fall.events ?? [], mounts: { q: MQ, r: MR },
    draw(t) {
      now = t; q.horse.visible = r.horse.visible = q.rider.visible = r.rider.visible = true;
      MQ.ride(PQ.at(t), { path: PQ, hands: 'left', extra: cut(t) });
      if (t < tc + F - 1e-6) MR.ride(PR.at(t), { path: PR, hands: 'none', extra: guard(t) });
      else { r.horse.pose(PR.at(t)); const qq = fall(t); poser(r.rider)(qq); R.finishFall(r.rider, qq); }
    },
    hide() { for (const o of [q.horse, r.horse, q.rider, r.rider]) o.visible = false; },
  };
}
