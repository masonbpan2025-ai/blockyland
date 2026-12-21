import * as T from 'three';
import * as R from '../../../../cineRide.js';
import { travelCam } from '../../../../cineShots.js';
import { route } from '../../../../cineGait.js';
import { texBox } from '../../../../claudeStage.js';

// Clip 2's quick mount and gallop (I.1: "run to two saddled horses, vault on and gallop out of the palace gate"): episode 2's clip 4 mount (clip04/mount.js, B-28) on the same parade square, for Yorick and Slythe:
// HORSE_RIDING's getting on in a hurry (`hurry`, T/horseRidingMoves.js:136-150) with R.quickOn from .4 s before the hands, back .4, a mounting block of .5 m under each man (episode 2's INVENTIONS I8-4), then the test's gathered
// start into the gallop (`away`) and S4's gallop out. The horses wait in one lane facing the gate (the gate's own line, z 32), Yorick's ahead; each man first walks from where he stood in the yard (his walk-in's keys
// start at his rest mark) and runs the last metres. Only their own bodies are posed here: no arm move but the vault's (the hands on the saddle, the spring, the leg over), the reins after it.
const lin = (s, a, b) => Math.min(1, Math.max(0, (s - a) / (b - a)));
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
export const PLACE = { z: 32.0, xY: -104.0, gap: 4.2 };   // (the lane, place coords: Yorick's horse; Slythe's 4.2 m behind it, east)

/** ctx: { scene, act, at, F, yorick, slythe, S0, atY, atS, rest: { y: [x, z, yaw], s: [x, z, yaw] } } */
export function makeMount({ scene, act, W2, F, yorick, slythe, S0, atY, atS, rest, stepMat, walkAt = [0, 0] }) {
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const W = W2;
  const groundAt = () => F, WEST = R.headingOf(-1, 0), FPS = 30, STEP = .5, QF = R.QUICK_FRAMES.on;
  const horse = (name, coat) => { const h = R.createRideHorse({ name, coat, size: 1.68 }); h.visible = false; scene.add(h); return h; };
  const hYo = horse('hYorick4', 'darkbrown'), hSl = horse('hSlythe4', 'chestnut');
  const XY = PLACE.xY, XS = XY + PLACE.gap, Z0 = PLACE.z;
  const seatedAt = (h, rider, a) => a + (QF.plant + QF.crouch + QF.push + QF.over + QF.seat) / FPS + R.quickPlan(h, rider, { step: STEP }).climb;
  const pc = R.paceOf(1.68) / 1.25;
  // (the test's gathered start, then the gallop on to the gate at x -168 and out of it along the road beyond: 17 m/s)
  const away = (t0, x0, z) => [[t0 + .6, ...W(x0 - 2.4 * pc, z)], [t0 + 1.1, ...W(x0 - 8 * pc, z)], [t0 + 1.8, ...W(x0 - 18 * pc, z)], [t0 + 4, ...W(x0 - 49 * pc, z)], [t0 + 6.5, ...W(x0 - 49 * pc - 38, z)]];
  const path = (keys, h, o = {}) => R.ridePath(keys, { groundAt, horse: h, ...o });
  const QS_Y = seatedAt(hYo, yorick, atY), QS_S = seatedAt(hSl, slythe, atS);
  const pYo = path([[S0 - 2, ...W(XY, Z0), { stop: true }], [QS_Y - .03, ...W(XY, Z0)], ...away(QS_Y, XY, Z0)], hYo, { yaw0: WEST, phase: .2 });
  const pSl = path([[S0 - 2, ...W(XS, Z0), { stop: true }], [QS_S - .03, ...W(XS, Z0)], ...away(QS_S, XS, Z0)], hSl, { yaw0: WEST, phase: .6 });
  const onY = R.quickOn(hYo, yorick, pYo, { at: atY, from: atY - .4, step: STEP, back: .4, groundAt });
  const onS = R.quickOn(hSl, slythe, pSl, { at: atS, from: atS - .4, step: STEP, back: .4, groundAt });
  const stepBox = (a, b) => { const d = V(b.x - a.x, 0, b.z - a.z), L = d.length() || 1, out = V(-d.z, 0, d.x).divideScalar(L), m = texBox(scene, [L + 1.6, STEP, .62], [(a.x + b.x) / 2 + out.x * .22, F + STEP / 2, (a.z + b.z) / 2 + out.z * .22], stepMat, [0, Math.atan2(-d.z, d.x), 0]); m.visible = false; return m; };   // (the game's own block, its texture tiled at world scale: texBox)
  const boxes = [stepBox(onY.spot(onY.from), onY.spot(onY.at)), stepBox(onS.spot(onS.from), onS.spot(onS.at))];
  // the walk and the run in: from his rest mark, by the route's own steps, to the last 1.2 m along the block's own line (the run's last metres at the run's pace, up onto the block in its last .13 s)
  const fig = on => (on === onY ? yorick : slythe);
  const runOf = (on, pts, v, from, tWalk) => { const s = on.spot(on.from), e = on.spot(on.at), d = V(e.x - s.x, 0, e.z - s.z).normalize(), mid = [s.x - 1.2 * d.x, s.z - 1.2 * d.z];
    const P = [...pts.map(([x, z]) => W(x, z)), mid], keys = [[0, s.x, s.z]]; let tt = on.from - .3; keys.unshift([tt, ...mid]);
    for (let i = P.length - 2; i >= 0; i--) { tt -= Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]) / v; keys.unshift([tt, ...P[i]]); }
    const r0 = W(from[0], from[1]), dW = Math.hypot(P[0][0] - r0[0], P[0][1] - r0[1]); tt = Math.min(tWalk, tt - dW / 3.2); keys.unshift([tt, ...r0]);   // (the walk-in starts at tWalk, as slowly as it may: at most 3.2 m/s)
    keys[keys.length - 1][0] = on.from; keys[0].push({ yaw: from[3] ?? from[2] }); const r = route(keys, { leg: fig(on) }); r.t0 = tt; return r; };
  const rY = runOf(onY, [[XS + 2.0, Z0 + 3.0], [XS - 1.8, Z0 + 2.9]], 5.8, rest.y, walkAt[0]), rS = runOf(onS, [[XS + 5.0, Z0 + 2.4]], 4.2, rest.s, walkAt[1]);
  let tNow = 0;
  const put = f => q => { const { x, z, yaw, ...rest } = q; act(f, { x, z, yaw }, tNow, rest); };
  const mYo = R.createMount(hYo, yorick, put(yorick)), mSl = R.createMount(hSl, slythe, put(slythe));
  function rider(t, h, p, on, run, m, fig, rs, idle) {
    tNow = t; h.visible = true;
    if (t < on.from) {
      h.pose(p.at(t));
      if (t < run.t0) { const [x, z] = W(rs[0], rs[1]), yaw = rs[3] === undefined ? rs[2] : rs[2] + Math.atan2(Math.sin(rs[3] - rs[2]), Math.cos(rs[3] - rs[2])) * smooth(rs[4], rs[5], t); act(fig, { x, z, yaw, phase: 0, stride: 0, y: F }, t, { ...idle(t), y: F }); return; }
      const w = run(t), up = STEP * lin(t, on.from - .15, on.from - .02); act(fig, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0, run: w.run, y: F + up }, t, { y: F + up }); return; }
    if (t < on.seated) { const q = on(t); h.pose(on.horse(p.at(t), t)); act(fig, { x: q.x, z: q.z, yaw: q.yaw }, t, q); on.finish(q); return; }
    m.ride(p.at(t), { path: p, hands: 'reins' });
  }
  const pose = t => { for (const b of boxes) b.visible = true; rider(t, hYo, pYo, onY, rY, mYo, yorick, rest.y, rest.idleY); rider(t, hSl, pSl, onS, rS, mSl, slythe, rest.s, rest.idleS); };
  const off = () => { hYo.visible = hSl.visible = false; for (const b of boxes) b.visible = false; };
  // the lens: the test's `hurry` (T/horseRidingMoves.js:561) as episode 2's clip 4 set it: fixed on the near side, panning with them
  const M = R.mountMeasure(hSl, slythe), up = .5 * M.head, [MX, MZ] = W((XY + XS) / 2, Z0), DIST = 8.2;
  const fov = 2 * Math.atan(M.head * 1.35 / 2 / DIST) * 180 / Math.PI;
  const cam = t => { const x = (pYo.sample(t).x + pSl.sample(t).x) / 2, k = smooth(QS_Y - .2, QS_S + 1.6, t), lx = lerp(MX - .2, Math.max(x + 1.2, MX - 24), k);
    return { pos: V(MX + 2.2, F + up + .25, MZ + DIST), look: V(lx, F + up + .1, MZ - 1.2 * k), fov, roll: 0 }; };
  // the gallop's lens (T/horseRidingMoves.js:541's `gallop`): from the side, travelling with Yorick's horse, at the height of its back so every hoof is over the ground line
  const Mh = R.mountMeasure(hYo, yorick);
  const gallopCam = travelCam(t => pYo.sample(t), { ground: F, from: QS_Y + .2, gain: 0, side: -1, dist: 2.6 * Mh.head, height: .37 * Mh.head, lookUp: .53 * Mh.head, fov: 33, ahead: .5 * Mh.length });
  console.info('clip02 mount', JSON.stringify({ seatedY: +onY.seated.toFixed(2), seatedS: +onS.seated.toFixed(2), fromY: +onY.from.toFixed(2), fromS: +onS.from.toFixed(2), walkY: +rY.t0.toFixed(2), walkS: +rS.t0.toFixed(2), fov: +fov.toFixed(1) }));
  return { pose, off, cam, gallopCam, horses: [hYo, hSl], times: { fromY: onY.from, fromS: onS.from, seatedY: onY.seated, seatedS: onS.seated, goY: QS_Y, goS: QS_S, walkY: rY.t0, walkS: rS.t0 }, paths: { pYo, pSl }, debug: { onY, onS } };
}
