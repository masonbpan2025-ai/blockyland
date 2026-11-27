// Walking and running from a path: the path decides everything else. An actor's position over time gives its speed;
// the speed gives the gait (walk, or run above the walk-run switch), the cadence (steps a second) and the step length,
// so the feet keep pace with the ground and never slide; the direction of travel gives the facing, so nobody walks
// sideways. How characters should move, and how to check it: film/guides/CHARACTER.md.
//
//   const go = route([[10, x0, z0], [13, x1, z1], [14, x1, z1, { yaw: N }]], { leg: kid });
//   act(kid, go(t), t, {...});         // x, z, yaw, phase, stride, run: every gait key from the path
//
// keys: [t, x, z, opts?] — be at (x, z) at time t. Between two keys at different places the actor travels in a
// straight line; a run of moving legs speeds up from its first key and slows down into its last (accel seconds), and
// in between keeps the speed each leg needs. opts: { yaw } — at a stop, turn to face this way (with small steps);
// { back: true } on the key a leg starts from — walk backwards along it (facing the other way, feet stepping back).
import { facing, wrap, clamp } from './claudeActors.js';

const G = 9.8;

/** A figure's leg length in the world (metres), from an ironFigure actor or a number. */
export const legOf = a => typeof a === 'number' ? a : (a?.legLen ?? .75) * (a?.baseScale ?? a?.scale?.x ?? 1);

/**
 * The gait for a speed: { cadence (steps/s), step (m), stride (thigh swing, rad), run (0 walk … 1 run) }.
 * Froude scaling (speed² / (g · leg)) makes a child and a giant move alike at their own size: people switch from a
 * walk to a run at a Froude number near 0.5. Calibrated on an adult (leg 0.9 m): a walk at 1.3 m/s takes 2 steps/s,
 * a run at 3.5 m/s about 2.9, a sprint at 7 m/s about 4 (the reference's sprints: 4 a second).
 */
export function gaitFor(speed, leg) {
  if (speed < .05) return { cadence: 0, step: 0, stride: 0, run: 0 };
  const fr = speed * speed / (G * leg), root = Math.sqrt(G / leg), sf = Math.sqrt(fr);
  const run = clamp((fr - .42) / .18);
  const walkC = root * (.33 + .65 * sf), runC = root * (.45 + .37 * sf);
  const cadence = walkC + (runC - walkC) * run, step = speed / cadence;
  // a walking step spans the two feet on the ground, 2 · leg · sin(swing); a running one adds the flight between them
  const reach = 2 * leg * (1 + .45 * run);
  const stride = Math.min(1.15, Math.asin(clamp(step / reach, 0, .99)));
  return { cadence, step, stride, run };
}

/** Speed fraction travelled at u in [0,1] of a leg with a trapezoid speed profile: a0 / a1 the share spent speeding up
 *  and slowing down (0 for none). */
export function ramp(u, a0, a1) {
  const v = 1 / (1 - a0 / 2 - a1 / 2);
  if (u <= 0) return 0; if (u >= 1) return 1;
  if (a0 > 0 && u < a0) return v * u * u / (2 * a0);
  if (a1 > 0 && u > 1 - a1) return 1 - v * (1 - u) * (1 - u) / (2 * a1);
  return v * (a0 / 2 + (u - a0));
}

export function route(keys, { leg = .75, accel = .45, turnTime = .45 } = {}) {
  const L = legOf(leg);
  const K = keys.map(([t, x, z, o = {}]) => ({ t, x, z, ...o }));
  const n = K.length, moves = i => i < n - 1 && Math.hypot(K[i + 1].x - K[i].x, K[i + 1].z - K[i].z) > .01;
  // each leg: how much of it is spent speeding up and slowing down (only where the actor starts or stops)
  const legs = K.slice(0, -1).map((a, i) => {
    const b = K[i + 1], len = Math.hypot(b.x - a.x, b.z - a.z), dt = Math.max(1e-3, b.t - a.t);
    const starts = moves(i) && !(i > 0 && moves(i - 1)), stops = moves(i) && !moves(i + 1);
    const share = Math.min(.45, accel / dt);
    return { a, b, len, dt, a0: starts ? share : 0, a1: stops ? share : 0, heading: len > .01 ? facing(b.x - a.x, b.z - a.z) : null, back: !!a.back };
  });
  const legAt = t => { let i = 0; while (i < legs.length - 1 && t >= legs[i + 1].a.t) i++; return i; };
  function place(t) {
    if (!legs.length) return { x: K[0].x, z: K[0].z };
    if (t <= K[0].t) return { x: K[0].x, z: K[0].z };
    if (t >= K[n - 1].t) return { x: K[n - 1].x, z: K[n - 1].z };
    const g = legs[legAt(t)], u = ramp((t - g.a.t) / g.dt, g.a0, g.a1);
    return { x: g.a.x + (g.b.x - g.a.x) * u, z: g.a.z + (g.b.z - g.a.z) * u };
  }
  const speedAt = t => { const h = 1 / 60, p = place(t - h), q = place(t + h); return Math.hypot(q.x - p.x, q.z - p.z) / (2 * h); };
  // the way the body faces when not travelling: the last heading (or a key's yaw), turned to over turnTime
  const restYaw = [];
  { let y = legs.find(g => g.heading !== null)?.heading ?? K[0].yaw ?? Math.PI;
    if (K[0].yaw !== undefined) y = K[0].yaw;
    for (let i = 0; i < n; i++) { const g = legs[i - 1]; if (g?.heading !== null && g) y = g.back ? g.heading + Math.PI : g.heading; if (K[i].yaw !== undefined && !moves(i)) y = K[i].yaw; restYaw.push(y); } }
  function rawYaw(t) {
    if (t < K[0].t) return restYaw[0];
    const i = legs.length ? legAt(t) : 0, g = legs[i];
    if (g && t >= g.a.t && t <= g.b.t && g.heading !== null) return g.back ? g.heading + Math.PI : g.heading;
    // standing at key i (or i + 1 once past this leg): turn from the way we arrived to the key's yaw
    const k = t >= (g?.b.t ?? -Infinity) ? Math.min(n - 1, i + 1) : i, since = t - K[k].t;
    const from = restYaw[Math.max(0, k - 1)] ?? restYaw[k], to = restYaw[k];
    const u = clamp(since / turnTime); const e = u * u * (3 - 2 * u);
    return from + wrap(to - from) * e;
  }
  // the steps taken, integrated once over the whole route (cadence follows speed; a turn on the spot takes small steps)
  const t0 = K[0].t - .5, t1 = K[n - 1].t + turnTime + .5, dt = 1 / 120, steps = [0], turnSteps = [0];
  for (let t = t0 + dt, s = 0, ts = 0, prevYaw = rawYaw(t0); t <= t1 + dt; t += dt) {
    const v = speedAt(t), gait = gaitFor(v, L), y = rawYaw(t), turn = Math.abs(wrap(y - prevYaw)); prevYaw = y;
    s += gait.cadence * dt;
    ts += v < .05 ? turn / (Math.PI / 4) : 0; // about a step for every 45 degrees turned on the spot
    steps.push(s); turnSteps.push(ts);
  }
  const table = (arr, t) => { const f = clamp((t - t0) / dt, 0, arr.length - 1), i = Math.floor(f), j = Math.min(arr.length - 1, i + 1); return arr[i] + (arr[j] - arr[i]) * (f - i); };
  function sample(t) {
    const p = place(t), v = speedAt(t), gait = gaitFor(v, L);
    // smooth the facing over a quarter of a second, so corners are rounded, not snapped
    let sx = 0, sz = 0; for (let k = -3; k <= 3; k++) { const y = rawYaw(t + k * .04); sx += Math.sin(y); sz += Math.cos(y); }
    const g = legs.length ? legs[legAt(t)] : null, back = !!(g?.back && t >= g.a.t && t <= g.b.t);
    const walked = table(steps, t), turned = table(turnSteps, t);
    const turning = v < .05 && Math.abs(wrap(rawYaw(t + .03) - rawYaw(t - .03))) > .002;
    const phase = (back ? -1 : 1) * walked * Math.PI + turned * Math.PI;
    return { x: p.x, z: p.z, yaw: Math.atan2(sx, sz), phase, stride: turning ? .18 : gait.stride, run: gait.run, speed: v, moving: v > .05 || turning, back };
  }
  sample.place = place; sample.keys = K; sample.end = K[n - 1].t;
  return sample;
}

/** A route through waypoints at a steady speed (m/s), starting at t0: keys for route() from a list of points. */
export function paced(t0, points, speed, { yaw, pauseAt = {} } = {}) {
  const keys = [[t0, ...points[0]]]; let t = t0;
  for (let i = 1; i < points.length; i++) {
    const [ax, az] = points[i - 1], [bx, bz] = points[i];
    t += Math.hypot(bx - ax, bz - az) / speed + (i === 1 ? .25 : 0) + (i === points.length - 1 ? .25 : 0);
    keys.push([t, bx, bz]);
    if (pauseAt[i]) { t += pauseAt[i]; keys.push([t, bx, bz]); }
  }
  if (yaw !== undefined) keys[keys.length - 1][3] = { yaw };
  return keys;
}

/** Keys for route() through waypoints from t0 to t1 at an even pace (the time split by distance), ending facing `yaw`. */
export function timed(t0, t1, points, { yaw } = {}) {
  const d = [0]; for (let i = 1; i < points.length; i++) d.push(d[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
  const keys = points.map((p, i) => [t0 + (t1 - t0) * d[i] / d.at(-1), p[0], p[1]]);
  if (yaw !== undefined) keys[keys.length - 1][3] = { yaw };
  return keys;
}
