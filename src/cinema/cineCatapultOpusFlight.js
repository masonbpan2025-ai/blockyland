// A catapult's throw as one solved piece: the arm's whip, the release, the boulder's flight and its arrival, from three
// facts (where the engine stands, what is hit, when). Pure numbers, no three.js: the engine (cineCatapultOpusEngine.js),
// the break (cineCatapultOpusMasonry.js), the sound and the lens all read the same throw, so nothing is timed by hand.
//
//   const thr = solveThrow({ pivot: [x, y, z], target: [x, y, z], hit: 15.02, flight: 4 });
//   armAngle(thr, t)    the arm's angle (radians from the horizontal behind the engine: rest -27 deg, upright 90)
//   boulderAt(thr, t)   { phase: 'cup' | 'air' | 'hit', p: [x, y, z], v: [..], turn (rad about `axis`) }
//
// How it is solved. The boulder sits in the cup r metres along the arm and `off` above it, so when the arm lets go at
// angle A it moves square to its own radius: its elevation is 90 deg - A - atan(off / r). The flight time and the two
// ends fix the elevation and the speed of the parabola; those fix A and the arm's speed there; and a constant
// acceleration from rest to A gives the whip its length (0.45-0.55 s for a 150 m throw with an 8 m arm). The boulder
// leaves with exactly the cup's velocity: no jump in place or in speed on the release frame.
export const G = 9.8, DEG = Math.PI / 180;
export const ARM = Object.freeze({ r: 8, off: 1.55, rest: -27 * DEG, stop: 77 * DEG });

export function solveThrow({ pivot, target, hit, flight = 4, arm = ARM, spin = 2.6, axis = null, id = '' }) {
  const dx = target[0] - pivot[0], dz = target[2] - pivot[2], D0 = Math.hypot(dx, dz), f = [dx / D0, dz / D0]; // forward, level
  const phi = Math.atan2(arm.off, arm.r), R = Math.hypot(arm.r, arm.off);
  const cupAt = th => { const c = Math.cos(th), s = Math.sin(th); return { ahead: -arm.r * c + arm.off * s, up: arm.r * s + arm.off * c }; };
  // the launch point moves a little with the release angle: three rounds settle it to a micron
  let elev = 35 * DEG, A = 50 * DEG, vh = 0, vy = 0, c = cupAt(A);
  for (let i = 0; i < 40; i++) {
    const D = D0 - c.ahead, dy = target[1] - (pivot[1] + c.up);
    vh = D / flight; vy = dy / flight + G * flight / 2; elev = Math.atan2(vy, vh); A = Math.PI / 2 - elev - phi; c = cupAt(A);
  }
  const speed = Math.hypot(vh, vy), omega = speed / R, up = A - arm.rest, accel = omega * omega / (2 * up), whip = 2 * up / omega;
  const release = hit - flight, start = release - whip, stopAt = release + (arm.stop - A) / omega;
  const from = [pivot[0] + f[0] * c.ahead, pivot[1] + c.up, pivot[2] + f[1] * c.ahead];
  return { id, pivot: [...pivot], target: [...target], f, yaw: Math.atan2(-f[0], -f[1]), arm, A, omega, accel, whip, start, release, stopAt, hit, flight, elev, speed,
    from, v0: [f[0] * vh, vy, f[1] * vh], spin, axis: axis ?? [-f[1], 0, f[0]] };
}

/** The arm's angle at time t: at rest, the whip (one constant acceleration), on to the crossbar, a struck beam's shudder. */
export function armAngle(thr, t) {
  const { arm, start, release, stopAt, accel, A, omega } = thr;
  if (t <= start) return arm.rest;
  if (t <= release) return arm.rest + accel * (t - start) ** 2 / 2;
  if (t <= stopAt) return Math.min(arm.stop, A + omega * (t - release));
  const d = t - stopAt; // it bounces off the bar twice, always back from it, and settles a little short of upright
  return arm.stop - .115 * Math.exp(-3.4 * d) * Math.abs(Math.sin(9.5 * d)) - .035 * (1 - Math.exp(-2 * d));
}
/** How hard the frame is shaken at t (1 on the frame the arm meets the bar), a damped rock forward and back. */
export const frameRock = (thr, t) => { const d = t - thr.stopAt; return d < 0 ? 0 : Math.exp(-4.2 * d) * Math.cos(15 * d); };

/** The middle of the boulder in the cup for an arm angle. */
export function cupPoint(thr, th) {
  const { arm, pivot, f } = thr, c = Math.cos(th), s = Math.sin(th), a = -arm.r * c + arm.off * s;
  return [pivot[0] + f[0] * a, pivot[1] + arm.r * s + arm.off * c, pivot[2] + f[1] * a];
}
export function boulderAt(thr, t) {
  if (t <= thr.release) { const th = armAngle(thr, t); return { phase: 'cup', p: cupPoint(thr, th), th, turn: 0 }; }
  const d = Math.min(t, thr.hit) - thr.release, { from, v0 } = thr;
  return { phase: t < thr.hit ? 'air' : 'hit', p: [from[0] + v0[0] * d, from[1] + v0[1] * d - G * d * d / 2, from[2] + v0[2] * d], v: [v0[0], v0[1] - G * d, v0[2]], th: thr.A, turn: thr.spin * d };
}
/** Speed (m/s) and falling angle (radians below the level) as it arrives. */
export function arrival(thr) { const v = boulderAt(thr, thr.hit).v, h = Math.hypot(v[0], v[2]); return { v, speed: Math.hypot(h, v[1]), fall: Math.atan2(-v[1], h) }; }
