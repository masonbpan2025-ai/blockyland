// How something heavy walks: feet that are set down and stay where they were set, a body that sinks on every landing and
// rides over the leg that carries it. Pure numbers.
//   const g = heavyWalk({ from: [x, z], to: [x, z], t0, step: 1.2, pace: .72, leg: 1.68, width: .6 });
//   g(t) -> { x, z, yaw, legL, legR, kneeL, kneeR, footL, footR, drop, sway, tilt, moving, speed }  (angles in radians, metres)
//   g.lands -> [{ t, side, at: [x, z] }]   every footfall, for dust, sound and the lens
// legIk(ahead, down, leg) is the two-bone leg on its own: the thigh's and the knee's angle that put the sole `ahead` of the
// hip and `down` below it.
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = x => { const t = clamp(x); return t * t * (3 - 2 * t); };
export function legIk(ahead, down, leg) {
  const a = leg / 2, d = Math.min(Math.hypot(ahead, down), leg * .9995), knee = Math.PI - Math.acos(clamp((2 * a * a - d * d) / (2 * a * a), -1, 1));
  return { thigh: Math.atan2(ahead, down) + knee / 2, knee };
}
export function heavyWalk({ from, to, t0 = 0, step = 1.2, pace = .72, leg = 1.68, stand = .2, lift = .24, swing = .95, sink = .14, settle = .08, first = 0 }) {
  const L = Math.hypot(to[0] - from[0], to[1] - from[1]), n = Math.max(1, Math.round(L / step)), len = L / n, dir = L > 1e-6 ? [(to[0] - from[0]) / L, (to[1] - from[1]) / L] : [0, -1], yaw = Math.atan2(-dir[0], -dir[1]), T = n * pace;
  // the body moves evenly from its first step to its last; foot i comes down at t0 + (i + 1) pace, half a step ahead of it
  const bodyAt = t => { const u = clamp((t - t0) / T, 0, 1), e = Math.min(.5, .55 * pace / T); let k = u; if (u < e) k = u * u / (2 * e); else if (u > 1 - e) k = 1 - e - (1 - u) ** 2 / (2 * e) + 0; else k = u - e / 2; return L * k / (1 - e); };
  const plant = i => (i < 0 ? 0 : Math.min(L, (i + 1) * len + len * .5 * (i < n - 1 ? 1 : 0))); // where step i comes down (metres along the way)
  const lands = Array.from({ length: n + 1 }, (_, i) => ({ t: t0 + (i + 1) * pace * (i < n ? 1 : 1), side: (i + first) % 2 ? 'R' : 'L', s: i < n ? plant(i) : L, i }));
  const foot = (t, f) => { // f: 0 the foot of the even steps
    let was = -1, next = -1; for (const l of lands) if (l.i % 2 === f) { if (l.t <= t) was = l.i; else if (next < 0) next = l.i; }
    const s0 = was < 0 ? 0 : lands[was].s; if (next < 0) return { s: s0, h: 0, p: 0 };
    const t1 = lands[next].t, u = (t - (t1 - swing * pace)) / (swing * pace); if (u <= 0) return { s: s0, h: 0, p: 0 };
    return { s: s0 + (lands[next].s - s0) * smooth(u), h: lift * Math.sin(Math.PI * clamp(u) ** .85), p: Math.sin(2 * Math.PI * u) };
  };
  const g = (t, hip = {}) => {
    const s = bodyAt(t), A = foot(t, 0), Bf = foot(t, 1), LF = first % 2 ? Bf : A, RF = first % 2 ? A : Bf;
    let drop = stand, tilt = 0, sway = 0;
    for (const l of lands) { const d = t - l.t; if (d > -.2 && d < 1.4) { const k = d < 0 ? 0 : (1 - Math.exp(-d * 16)) * Math.exp(-d * 5.5) * 1.5; drop += sink * k; } }
    const moving = t > t0 && t < lands[n].t ? 1 : 0, ph = (t - t0) / pace, inn = smooth((t - t0) / .5) * smooth((lands[n].t + .3 - t) / .5);
    sway = Math.sin(Math.PI * (ph - .15)) * inn * (first % 2 ? -1 : 1); tilt = .055 * sway;
    const down = leg - drop - (hip.drop ?? 0), l = legIk(LF.s - s + (hip.ahead ?? 0), down - LF.h, leg), r = legIk(RF.s - s + (hip.ahead ?? 0), down - RF.h, leg);
    return { x: from[0] + dir[0] * s, z: from[1] + dir[1] * s, s, yaw, drop, sway, tilt, moving, legL: l.thigh, kneeL: l.knee, legR: r.thigh, kneeR: r.knee, footL: -(l.thigh - l.knee) + .3 * LF.p * (LF.h > 0), footR: -(r.thigh - r.knee) + .3 * RF.p * (RF.h > 0), at: { L: LF.s, R: RF.s }, up: { L: LF.h, R: RF.h } };
  };
  g.lands = lands.map(l => ({ t: l.t, side: l.side, at: [from[0] + dir[0] * l.s, from[1] + dir[1] * l.s] })); g.end = lands[n].t; g.dir = dir; g.yaw = yaw; g.len = len; return g;
}
