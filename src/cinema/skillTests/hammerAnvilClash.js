// S19 "Through each other" of The Hammer and Anvil (ANNOTATED_STORY.md section 4): the two troops ride through each other
// and riders are cut down on both sides, staged as HORSE_RIDING S11 stages its pass (horseRidingMoves.js 265-291, 381-401,
// 544-548: lanes a horse's pass apart, a lens fixed at a horse's knee beside the nearest lane, a different outcome in each
// lane, the nearest horse wiping the lens at the end). A set piece of its own on five full mounts:
//   lane A (nearest the lens)  a Qi rider cuts a raider from his saddle: the blade's middle 3-7 cm in his body (the horse
//                              test's solveBlow, ported: the struck rider's line is moved until the blade is in him); he
//                              comes off the FAR side of his horse (cineRide.unseat 'side'), lands and lies; his horse runs on
//   lane B                     a raider cuts a Qi rider, who comes off the side of his horse; his horse runs on
//   lane C (farthest)          a Qi rider gallops through the gap, his sword out before him
// Every rider has a straight cineRide.ridePath through the place of the pass, from 1.2 s before it to 1.5 s after it. The
// engine's troops cross at about 70 degrees; these lanes are a cheated angle that the cuts hide (INVENTIONS-hammer-anvil.md).
// The engine is told who falls (clashPasses), so the copies agree after the shot.
import * as T from 'three';
import * as A from '../cineActing.js';
import * as R from '../cineRide.js';
import * as S from '../cineSwordFight.js';
import { cutPoses, cutAt } from './hammerAnvilJoust.js';

const PI = Math.PI, D2R = PI / 180, FPS = 30, F = 1 / FPS, v = (x, y, z) => new T.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = k => { k = clamp(k); return k * k * (3 - 2 * k); }, lerp = (a, b, k) => a + (b - a) * k;
const frameAt = t => Math.round(t * FPS) / FPS;

/** The place, the ways and the men (the draft's: the two pairs nearest the place at 23.0 s whom the engine does not unseat before 24.5 s; study-hammer-anvil.mjs checks it). */
export const CLASH = {
  from: 22.9,                 // S19's first frame
  at: [9, 68],                // C: where the lanes cross the lens's line
  qi: 112, rd: 292,           // bearings (degrees clockwise from north) the two sides ride
  vq: 13.8, vr: 11.5,         // the horse kit's gallops (1.42 and 1.22)
  a: { by: 'qiCav1:1', to: 'rdCav:2', t: frameAt(22.9 + 9 / 30) },     // lane A: the cut on frame 9
  b: { by: 'rdCav:10', to: 'qiCav1:2', t: frameAt(22.9 + 20 / 30) },   // lane B: the cut on frame 20
  c: { id: 'qiCav1:6', t: frameAt(22.9 + 32 / 30) },                   // lane C: through the gap on frames 26-38
  wipe: 'rdCav:3',            // the horse that wipes the lens on frames 38-44, its saddle empty (the engine unseats this raider at 23.03)
};
/** What the engine is told: who strikes, who comes off, when. */
export const clashPasses = () => [{ a: CLASH.a.by, b: CLASH.a.to, t: CLASH.a.t, falls: 'b', kind: 'side' }, { a: CLASH.b.by, b: CLASH.b.to, t: CLASH.b.t, falls: 'b', kind: 'side' }];
export const clashIds = () => [CLASH.a.by, CLASH.a.to, CLASH.b.by, CLASH.b.to, CLASH.c.id, CLASH.wipe];

/**
 * createClash({ riders (hammerAnvilRiders.createRiders: its pools give the five full mounts), groundAt, from, to }) ->
 *   { cuts: [{ t, by, to, point, depth }], falls, lanes, cam(QM) -> t => camera, impacts, events, heads(t), figs(), hiddenZone(battle) }
 * The riders draw themselves through riders.draw (each assignment's own `own` for a man who falls).
 */
// (2026-12-16, settle: (fig, q, redo) after cineRide's fall has rolled a struck rider (finishFall), for a film that lays its fallen on the ground; none by default)
export function createClash({ riders, groundAt = () => 3, from, to, pose, settle = null }) {
  const G = groundAt(), C = CLASH.at, q = [Math.sin(CLASH.qi * D2R), -Math.cos(CLASH.qi * D2R)], n = [-q[1], q[0]];   // q: the way Qi rides; n: its right (toward the lens)
  const line = (off, dir, speed, tc) => { const p0 = [C[0] + n[0] * off, C[1] + n[1] * off], d = [q[0] * dir, q[1] * dir]; return [[+(tc - 1.2).toFixed(3), p0[0] - d[0] * speed * 1.2, p0[1] - d[1] * speed * 1.2], [+(tc + 1.5).toFixed(3), p0[0] + d[0] * speed * 1.5, p0[1] + d[1] * speed * 1.5]]; };
  const shift = (keys, dx, dz) => keys.map(([t, x, z]) => [t, x + dx, z + dz]);
  let now = 0;
  const poser = fig => qq => { const { x, z, yaw, ...rest } = qq; pose(fig, { x, z, yaw, phase: 0, stride: 0 }, now, rest); };
  // the five, each on a pool mount: lines by their offset toward the lens (the struck riders' are moved by the solve)
  const OFF = { ar: 2.9, aq: 1.0, br: -1.2, bq: -3.1, cq: -5.6 };
  const mk = (id, side, off, dir, speed, tc, o = {}) => riders.assign({ id, side, from, to, keys: line(off, dir, speed, tc), hands: 'left', pre: 0, post: 0, ...o });
  const aq = mk(CLASH.a.by, 'qi', OFF.aq, 1, CLASH.vq, CLASH.a.t, { carry: false }), ar = mk(CLASH.a.to, 'rd', OFF.ar, -1, CLASH.vr, CLASH.a.t);
  const br = mk(CLASH.b.by, 'rd', OFF.br, -1, CLASH.vr, CLASH.b.t, { carry: false }), bq = mk(CLASH.b.to, 'qi', OFF.bq, 1, CLASH.vq, CLASH.b.t);
  const cq = mk(CLASH.c.id, 'qi', OFF.cq, 1, CLASH.vq, CLASH.c.t, { carry: false });
  if (![aq, ar, br, bq, cq].every(Boolean)) throw new Error('hammerAnvilClash: not enough free full mounts for the five riders of the pass');

  /** The horse test's solveBlow for a blade into a body (horseRidingMoves.js 447-475), on two assignments: the struck rider's line is moved until the blade's middle is 3-7 cm in his chest. */
  function solve(atk, def, tc, keys0) {
    const aF = atk.rider, dF = def.rider, want = .05, ok = [.03, .07], least = R.passLane(atk.horse, def.horse, { riderA: aF, riderB: dF });
    let out = [.985, .03, .17], dz = 0, dx = 0, res = null, held = false; now = tc;
    const A00 = atk.path.sample(tc), RX = Math.cos(A00.yaw), RZ = -Math.sin(A00.yaw), D00 = { x: keys0[0][1] + (keys0[1][1] - keys0[0][1]) * (1.2 / 2.7), z: keys0[0][2] + (keys0[1][2] - keys0[0][2]) * (1.2 / 2.7) }, lane0 = (D00.x - A00.x) * RX + (D00.z - A00.z) * RZ, sg = Math.sign(lane0) || 1;
    const body = { lean: .08, twist: .12, tilt: -.04 }, make = () => cutPoses(aF, [out[0] * sg, out[1], out[2]], body);
    let poses = make();
    for (let k = 0; k < 16; k++) {
      riders.repath(def, shift(keys0, dx, dz));
      def.horse.pose(def.path.at(tc)); def.mount.put(def.mount.keys(def.path.at(tc), { path: def.path, hands: 'left' })); dF.updateMatrixWorld(true);
      atk.horse.pose(atk.path.at(tc)); atk.mount.put(atk.mount.keys(atk.path.at(tc), { path: atk.path, hands: 'left', extra: poses.hit })); aF.updateMatrixWorld(true);
      const A0 = atk.path.sample(tc), fx = -Math.sin(A0.yaw), fz = -Math.cos(A0.yaw), rx = Math.cos(A0.yaw), rz = -Math.sin(A0.yaw);
      const len = aF.props.tip.position.y, mid = aF.props.weapon.localToWorld(v(0, len * .52, 0)),   /* (the blade's MIDDLE on him: the horse test aims its two-thirds point) */ target = dF.chest.localToWorld(v(0, .28, -(dF.spec?.torso?.size?.[2] ?? .3) / 2));
      const c = S.contact(aF, dF, { hands: false, parts: ['chest'] });
      const side = (target.x - mid.x) * rx + (target.z - mid.z) * rz, fore = (target.x - mid.x) * fx + (target.z - mid.z) * fz, high = target.y - mid.y;
      res = { tc, poses, depth: c.depth, over: c.over ?? true, point: (c.point ?? mid).clone(), along: c.along ?? c.u ?? null, moved: [+dz.toFixed(2), +dx.toFixed(2)], tries: k };
      if (Math.abs(side) < (held ? .14 : .05) && Math.abs(high) < .06 && c.depth >= ok[0] && c.depth <= ok[1] && (c.over ?? true)) break;
      if (Math.abs(high) >= .06 && k < 9) { out = [out[0], out[1] + high / 1.5, out[2]]; poses = make(); continue; }
      const along = (c.over ?? true) && Number.isFinite(c.depth) && c.depth > -.3 ? c.depth - want : -(fore + want);
      dz += -side * rz + along * fz; dx += -side * rx + along * fx;
      const lat = Math.abs(lane0 + dz * RZ + dx * RX); if (lat < least) { const d = (least - lat) * sg; dz += d * RZ; dx += d * RX; held = true; if (body.tilt > -.7) { body.tilt = Math.max(-.7, body.tilt - Math.abs(d) * .9); body.lean = Math.min(.3, body.lean + Math.abs(d) * .2); poses = make(); } }
    }
    res.lane = +Math.abs(lane0 + dz * RZ + dx * RX).toFixed(2); res.least = +least.toFixed(2);
    return res;
  }
  const blowA = solve(aq, ar, CLASH.a.t, line(OFF.ar, -1, CLASH.vr, CLASH.a.t)), blowB = solve(br, bq, CLASH.b.t, line(OFF.bq, 1, CLASH.vq, CLASH.b.t));
  const cutA = cutAt(aq.rider, blowA.poses, CLASH.a.t), cutB = cutAt(br.rider, blowB.poses, CLASH.b.t);
  aq.extra = t => cutA(t); br.extra = t => cutB(t);
  // lane C: through the gap, the sword carried, then straight out before him on the frames he passes
  { let P = null; cq.extra = t => { P ??= { carry: cutPoses(cq.rider, [1, 0, 0]).carry, out: A.reach(cq.rider, { lean: .16 }, { side: 'R', toward: [.3, .12, 1], extend: 1, blade: 'arm' }) }; const k = ease((t - (CLASH.c.t - 14 * F)) / (6 * F)); return A.blendPose(P.carry, { ...P.carry, lean: .16, ...P.out }, k, cq.rider, true); }; }
  // the two who are struck: they come off the side of their horses and lie; their horses run on (the raider off his far side from the lens, the Qi rider toward it)
  const fallOf = (def, tc, side) => { now = tc; const fall = R.unseat(def.horse, def.rider, def.path, { at: tc + F, kind: 'side', side, turns: .75, keep: .35, groundAt, seat: { hands: 'left' } });   // (keep .35: struck by a rider who comes the other way he loses most of his horse's speed, and lies inside the picture)
    let CARRY = null;
    def.own = (t, st) => { now = t; if (t < fall.at - 1e-6) { def.mount.put(def.mount.keys(st, { path: def.path, hands: 'left', extra: (CARRY ??= cutPoses(def.rider, [1, 0, 0]).carry) })); return; } const qq = fall(t); poser(def.rider)(qq); R.finishFall(def.rider, qq); settle?.(def.rider, qq, q2 => { poser(def.rider)(q2); R.finishFall(def.rider, q2); }); };
    return fall; };
  const fallA = fallOf(ar, CLASH.a.t, 1), fallB = fallOf(bq, CLASH.b.t, 1);   // (the raider off his right: the far side; the Qi rider off his right: toward the lens, where the raider who cut him has gone by)
  // the nearest horse wipes the lens at the end (HORSE S11): a raider horse with an empty saddle, right to left on frames 38 to 44, 1.5 m nearer the lens than lane A
  const wipe = CLASH.wipe ? mk(CLASH.wipe, 'rd', OFF.ar + 1.5, -1, CLASH.vr, from + 41 / FPS) : null; if (wipe) wipe.own = () => { wipe.rider.visible = false; };
  const cuts = [{ t: CLASH.a.t, by: aq, to: ar, ...blowA }, { t: CLASH.b.t, by: br, to: bq, ...blowB }];
  const impacts = [
    { t: CLASH.a.t, weight: 3, at: blowA.point.toArray(), dir: [q[0], 0, q[1]], by: aq.rider.name, to: ar.rider.name, res: 'hit', hero: true },
    { t: CLASH.b.t, weight: 3, stop: 0, at: blowB.point.toArray(), dir: [-q[0], 0, -q[1]], by: br.rider.name, to: bq.rider.name, res: 'hit' },
    { t: fallA.land, weight: 2, stop: 0, at: [fallA.spot[0], G + .2, fallA.spot[2]], dir: [0, -1, 0], by: ar.rider.name, to: 'the ground', res: 'hit' },
    { t: fallB.land, weight: 2, stop: 0, at: [fallB.spot[0], G + .2, fallB.spot[2]], dir: [0, -1, 0], by: bq.rider.name, to: 'the ground', res: 'hit' },
  ];
  const events = [...(fallA.events ?? []), ...(fallB.events ?? [])].map(e => ({ n: e.kind === 'land' ? 14 : 5, low: .3, back: .2, size: .55, ...e }));
  const all = [aq, ar, br, bq, cq];
  /** HORSE_RIDING clash7's lens: 1.52 of a rider's height outside the nearest lane, 0.28 of a horse's top up, square across the lanes at 0.45 of the tallest rider, drifting 0.3 m/s. */
  const cam = QM => { const offN = (ar.path.sample(CLASH.a.t).x - C[0]) * n[0] + (ar.path.sample(CLASH.a.t).z - C[1]) * n[1], out = offN + 1.52 * QM.head, mid = (offN + OFF.cq) / 2 + 1, d = out - mid, tall = QM.head;
    return t => { const u = t - from, a = -1 + .3 * u; return { pos: v(C[0] + n[0] * out + q[0] * a, G + .28 * (QM.top ?? QM.head * .8), C[1] + n[1] * out + q[1] * a), look: v(C[0] + n[0] * mid + q[0] * -1, G + .45 * tall, C[1] + n[1] * mid + q[1] * -1), fov: 2 * Math.atan(tall * 1.35 / 2 / d) / D2R, roll: 0 }; }; };
  const eyes = (a, t) => { const s = a.path.sample(t); return v(s.x, G + (a.side === 'rd' ? 2.15 : 2.45), s.z); };
  return { all, wipe, cuts, falls: { a: fallA, b: fallB }, impacts, events, cam, q, n, OFF,
    heads: t => all.filter(a => { const s = a.path.sample(t), al = (s.x - C[0]) * q[0] + (s.z - C[1]) * q[1]; return Math.abs(al) < 9; }).map(a => eyes(a, t)),
    figs: () => all.map(a => a.rider),
    /** The engine's riders who would ride through the lanes or stand before them in the shot: within `beyond` m beyond the far lane (or nearer the lens) while within `reach` m of the place along the lanes. */
    hiddenZone(battle, { beyond = 5, reach = 30, units = null } = {}) { const out = new Set(); for (const m of battle.men) { if (m.kind !== 'horse' || (units && !units.includes(m.unit))) continue; for (let t = from; t < to; t += .1) { const h = battle.horseOf(m.idx, t), s = battle.state(m.idx, t), pts = [[h.x, h.z], [s.x, s.z]]; if (pts.some(([x, z]) => { const nn = (x - C[0]) * n[0] + (z - C[1]) * n[1], al = (x - C[0]) * q[0] + (z - C[1]) * q[1]; return nn > OFF.cq - beyond && nn < OFF.ar + 12 && Math.abs(al) < reach; })) { out.add(m.id); break; } } } return out; },
  };
}
