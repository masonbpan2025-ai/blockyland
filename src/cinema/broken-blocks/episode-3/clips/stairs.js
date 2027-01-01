// A walk up or down steps, foot by foot (B-28, 2026-12-21, "the messenger is not climbing stairs and his body is in the stairs").
// Every step is planned: a foot is planted flat on a tread (its sole at the tread's top), lifts straight up past the riser, swings and lands on the next
// tread; the hips ride between the feet and rise with the push (the planted legs bound how high: each reaches its tread, none stretches); the knee of
// the stepping leg comes up. Two legs by IK in the figure's own frame (solveLeg, copied from cineBodyFightOpus.js), the keys of poseFigure
// (legL, legR, kneeL, kneeR, y, lean) out, no ramp under the feet.
//
//   const g = stairGait(fig, { O: [x, z], yaw, feet: { L: { s, h }, R: { s, h } }, steps: [{ foot: 'R', s, h, t0, t1 }, ...], from, to });
//   g.at(t) -> { x, z, yaw, y, legL, legR, kneeL, kneeR, lean, hipH, feet: { L: { s, h, planted, tilt }, R: {...} }, short }
//
// `s` is the distance from O along the way the figure faces (yaw: 0 north, PI south, PI/2 west: headingOf), `h` the tread's top in the world; a step
// lifts at t0 and lands at t1.
import * as T from 'three';

const PI = Math.PI, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (a, b, t) => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); };
const lerp = (a, b, k) => a + (b - a) * k;
const wrapA = a => { a = (a + PI) % (2 * PI); if (a < 0) a += 2 * PI; return a - PI; };
export function dimsOf(fig) {
  const sp = fig.spec, s = fig.baseScale ?? 1, L = fig.legLen, j = fig.legJoint ?? .5;
  return { s, L, up: L * j, lo: L * (1 - j), gap: fig.legR.position.x, hipY: fig.legLen + (sp.hipLift ?? 0), ld: sp.leg.size[2] / 2, foot: sp.leg.foot?.size ?? [.25, .1, .29] };
}
/** One leg to a point d (the figure's frame, unscaled: x right, y up, z BACK, from the hip joint): { leg, z, knee, short } (cineBodyFightOpus.js solveLeg). */
export function solveLeg(D, d) {
  const { up, lo } = D, Lmax = (up + lo) * .9995, Lmin = Math.abs(up - lo) + .02;
  let x = d.x, y = d.y, z = d.z; const len = Math.hypot(x, y, z) || 1e-6, Dc = clamp(len, Lmin, Lmax); x *= Dc / len; y *= Dc / len; z *= Dc / len;
  const ck = clamp((Dc * Dc - up * up - lo * lo) / (2 * up * lo), -1, 1), knee = Math.acos(ck), Aa = Math.max(1e-4, up + lo * ck);
  const zr = Math.asin(clamp(x / Aa, -1, 1)), a = -Aa * Math.cos(zr), b = lo * Math.sin(knee);
  return { leg: wrapA(Math.atan2(z, y) - Math.atan2(b, a)), z: zr, knee, short: Math.max(0, len - Lmax) };
}
/** The shin's end above the tread under it: the lowest corner of the sole when the shin is turned by phi (+: the foot ahead of the knee). */
const ankleRise = (D, phi) => { const lt = Math.max(.02, D.foot[2] - D.ld); return Math.max(0, D.ld * Math.sin(phi), -lt * Math.sin(phi)) + .004; };

/** the table of one swing: s and h at N points of u */
function swingTable(cur, st, lift, clear) {
  const n = 96, S = new Float64Array(n), Hh = new Float64Array(n), base = new Float64Array(n), env = new Float64Array(n);
  const hp = Math.max(cur.h, st.h);
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1); S[i] = lerp(cur.s, st.s, sm(0, .62, u));
    base[i] = lerp(cur.h, st.h, sm(.05, .6, u)) + (st.lift ?? lift) * Math.sin(PI * clamp(u * 1.0)) ** .8 * (cur.h === st.h ? 1 : .8);
    let e = -Infinity; if (clear) for (let d = -.14; d <= .27 + 1e-9; d += .03) e = Math.max(e, clear(S[i] + d)); env[i] = clear ? e : -Infinity;
  }
  // lookahead (the foot must already be over what comes next), then a smooth: the foot never jumps
  const look = new Float64Array(n); for (let i = 0; i < n; i++) { let m = env[i]; for (let j = i; j < Math.min(n, i + 9); j++) m = Math.max(m, env[j]); look[i] = m; }
  for (let i = 0; i < n; i++) { let a = 0, c = 0; for (let j = -6; j <= 6; j++) { const k = Math.min(n - 1, Math.max(0, i + j)), wt = 1 - Math.abs(j) / 7; a += look[k] * wt; c += wt; } const u = i / (n - 1), margin = (st.margin ?? .1) * (1 - sm(.8, 1, u)) * (1 - sm(.2, 0, u)); Hh[i] = Math.max(base[i], a / c + margin); }
  Hh[0] = cur.h; Hh[n - 1] = st.h; void hp;
  return { n, s: S, h: Hh };
}

export function stairGait(fig, { O, yaw, feet, steps, from, to, lean = .1, lift = .14, dt = 1 / 240, settle = .3, clear = null, hipPhase = .8 }) {
  const D = dimsOf(fig), s = D.s, Lmax = (D.up + D.lo) * s * .995;
  const fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw);
  const byFoot = { L: [], R: [] }; for (const st of steps) byFoot[st.foot].push(st);
  for (const k of ['L', 'R']) byFoot[k].sort((a, b) => a.t0 - b.t0);
  /** a foot at t: { s, h, planted } */
  const footAt = (k, t) => {
    let cur = { s: feet[k].s, h: feet[k].h }, landed = -1e6, next = 1e6;
    for (const st of byFoot[k]) {
      if (t < st.t0) { next = st.t0; break; }
      if (t >= st.t1) { cur = { s: st.s, h: st.h }; landed = st.t1; continue; }
      // the swing: the foot travels from the start (the hips need it under them) and is lifted over whatever the toe or the heel will pass: `clear(s)` is the tread's top at s along the line,
      // its running maximum over the foot's length (heel .14 behind the ankle, toe .19 before it) and a lookahead of the swing is the lowest the foot may fly; a hand's margin, none at the landing
      const u = (t - st.t0) / (st.t1 - st.t0), tab = st.tab ??= swingTable(cur, st, lift, clear);
      const f = clamp(u) * (tab.n - 1), i = Math.min(tab.n - 2, Math.floor(f)), w = f - i;
      return { s: lerp(tab.s[i], tab.s[i + 1], w), h: lerp(tab.h[i], tab.h[i + 1], w), planted: false, air: sm(0, .2, u) * (1 - sm(.8, 1, u)), w: 0 };
    }
    // the load he puts on a planted foot: it takes him over .25 s after landing and gives him up as the other-foot's swing begins
    return { ...cur, planted: true, air: 0, w: sm(landed - .02, landed + .1, t) * (1 - sm(next - .06, next + .1, t)) + 1e-3 };
  };
  const tFirst = Math.min(...steps.map(st => st.t0)), tLast = Math.max(...steps.map(st => st.t1));
  /** 0 while he climbs, 1 standing straight (before the first step and after the last): the hips go from .9 of the leg to full, the lean and the lead of the hips go */
  const standK = t => Math.max(1 - sm(tFirst - .02, tFirst + .3, t), sm(tLast - .1, tLast + settle, t));
  // the hips' own path: over the foot that holds him while the other swings (the middle of that swing), a smooth monotone curve through those places, the support foot's tread +.9 of the leg high
  const sorted = [...steps].sort((a, b) => a.t0 - b.t0), keys = [];
  { const at0 = t => { const l = footAt('L', t), r = footAt('R', t); return { s: (l.s + r.s) / 2, h: (l.h + r.h) / 2 }; }, a = at0(tFirst - 1);
    keys.push({ t: tFirst - .3, s: a.s, h: a.h });
    for (const st of sorted) { const tm = st.t0 + hipPhase * (st.t1 - st.t0), o = footAt(st.foot === 'L' ? 'R' : 'L', st.t0 - .001); keys.push({ t: tm, s: o.s, h: o.h }); }
    const e = at0(tLast + 1); keys.push({ t: tLast + .15, s: e.s, h: e.h }); }
  const spline = (key, t) => {
    if (t <= keys[0].t) return keys[0][key]; if (t >= keys.at(-1).t) return keys.at(-1)[key];
    let j = 0; while (keys[j + 1].t < t) j++;
    const p0 = keys[j], p1 = keys[j + 1], dtk = p1.t - p0.t, u = (t - p0.t) / dtk;
    const slope = jj => { const a = keys[Math.max(0, jj - 1)], b = keys[Math.min(keys.length - 1, jj + 1)]; const m = (b[key] - a[key]) / Math.max(1e-6, b.t - a.t), d0 = keys[Math.min(keys.length - 1, jj + 1)][key] - keys[jj][key], d1 = keys[jj][key] - keys[Math.max(0, jj - 1)][key]; return d0 * d1 <= 0 ? 0 : m; };
    const m0 = slope(j) * dtk, m1 = slope(j + 1) * dtk, u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * p0[key] + (u3 - 2 * u2 + u) * m0 + (3 * u2 - 2 * u3) * p1[key] + (u3 - u2) * m1;
  };
  const N = Math.ceil((to - from) / dt) + 1;
  const KS = new Float64Array(N), H0 = new Float64Array(N), HC = new Float64Array(N), HL = new Float64Array(N), SH = new Float64Array(N);
  for (let i = 0; i < N; i++) {
    const t = from + i * dt, fl = footAt('L', t), fr = footAt('R', t), kS = standK(t), sh = spline('s', t) + .05 * (1 - kS);      // (the hips ride over the foot that holds him: the planted leg stays nearly upright, clear of the riser ahead)
     SH[i] = sh; KS[i] = kS;
    let hi = Infinity, lo = -Infinity, hiPlanted = -Infinity;
    for (const f of [fl, fr]) {
      const a = f.h + .02, ds = sh - f.s, v = Math.sqrt(Math.max(0, Lmax * Lmax - ds * ds)) - .01;   // (the leg's reach)
      hi = Math.min(hi, a + v + (f.planted ? 0 : .22));      // (an airborne foot may fall short of its place by a hand: the leg is straight toward it, it is not holding him)
      if (f.planted) { hiPlanted = Math.max(hiPlanted, a); lo = Math.max(lo, a + Math.sqrt(Math.max(0, (.5 * Lmax) ** 2 - ds * ds))); }
    }
    H0[i] = spline('h', t) + (.9 + .1 * kS) * Lmax; void hiPlanted; HC[i] = hi; HL[i] = lo;
  }
  // the hips follow the support: the comfortable height, smoothed, then held under what the legs reach and over what they can fold to
  const smooth = (arr, w) => { const out = new Float64Array(N), n = Math.round(w / dt); for (let i = 0; i < N; i++) { let a = 0, c = 0; for (let j = -n; j <= n; j++) { const k = Math.min(N - 1, Math.max(0, i + j)), wt = 1 - Math.abs(j) / (n + 1); a += arr[k] * wt; c += wt; } out[i] = a / c; } return out; };
  const tgt = smooth(Float64Array.from(H0, (v, i) => Math.min(v, HC[i])), .12), Hh = new Float64Array(N);
  for (let i = 0; i < N; i++) Hh[i] = Math.max(Math.min(tgt[i], HC[i]), Math.min(HL[i], HC[i]));
  const Hs = smooth(Hh, .04); for (let i = 0; i < N; i++) Hh[i] = Math.min(Hs[i], HC[i]);
  const pose = (i) => {
    const t = from + i * dt, fl = footAt('L', t), fr = footAt('R', t), sh = SH[i], H = Hh[i], q = {}; let short = 0;
    const feet = {};
    for (const [k, f, sg] of [['L', fl, -1], ['R', fr, 1]]) {
      let ah = .012 * s, sol;
      for (let pass = 0; pass < 3; pass++) {
        const d = new T.Vector3(0, (f.h + ah - H) / s, -(f.s - sh) / s); sol = solveLeg(D, d);
        ah = ankleRise(D, sol.leg - sol.knee) * s + (f.planted ? 0 : .01);
      }
      short = Math.max(short, sol.short * s);
      q['leg' + k] = sol.leg; q['leg' + k + 'z'] = sol.z; q['knee' + k] = sol.knee;
      feet[k] = { s: f.s, h: f.h, planted: f.planted, tilt: sol.leg - sol.knee, ankle: f.h + ah };
    }
    const x = O[0] + fx * sh, z = O[1] + fz * sh;
    return { x, z, yaw, y: H - s * D.hipY, ...q, lean: lean * (1 - KS[i]), hipH: H, feet, short, hipS: sh };
  };
  const cache = new Map();
  return {
    from, to, D, rx, rz, fx, fz, O,
    at(t) { const i = clamp(Math.round((t - from) / dt), 0, N - 1); let p = cache.get(i); if (!p) { p = pose(i); cache.set(i, p); } return p; },
    /** a world point of the line: s along, e to the figure's right, y up */
    pt: (sa, e = 0, y = 0) => new T.Vector3(O[0] + fx * sa + rx * e, y, O[1] + fz * sa + rz * e),
  };
}

/** A climb of the bluff's central steps (clip 22): one straight run north along the lane from a standing place on the ground to a standing place on the plaza, two foot-steps to a metre-deep tread (the near foot at .8 into the tread from its south edge, the other at .45),
 *  `top(z)` the tread tops by place z. `zStart`, `zEnd` are place z (the figure's O is the world point of zStart; `zOff` turns a place z into the world's).
 *  Returns the gait plus `steps` (the last landing is g.to - .35). */
export function bluffClimb(fig, { O, zStart, zEnd, top, t0, step = .26, swing = .24, lean = .1, settle = .3, hipPhase = .7, stepOffs = [.8, .45], from = null }) {
  const steps = []; let i = 0;
  const cand = []; for (let a = Math.floor(zStart - .3 - stepOffs[0]); a >= zEnd - 1; a--) for (const off of stepOffs) { const z = a + off; if (z > zStart - .25 || z < zEnd - .2) continue; cand.push(z); }
  cand.sort((p, q) => q - p);
  let next = 'R';                                                              // (a first stride from standing longer than .7 m is cut by a short pre-step on the level, so a man never has to reach a metre)
  if (cand.length && zStart - cand[0] > .7 && top(zStart - .9) === top(zStart)) { steps.push({ foot: 'R', s: .4, h: top(zStart - .4), t0: t0, t1: t0 + swing }); i++; next = 'L'; }
  const L0 = steps.length;
  for (const z of cand) { steps.push({ foot: next, s: zStart - z, h: top(z), t0: t0 + i * step, t1: t0 + i * step + swing }); i++; next = next === 'R' ? 'L' : 'R'; }
  const h0 = top(zStart), last = steps.at(-1);
  const g = stairGait(fig, { O, yaw: 0, feet: { L: { s: 0, h: h0 }, R: { s: 0, h: h0 } }, steps, clear: s => top(zStart - s), hipPhase, from: from ?? t0 - .4, to: last.t1 + settle + .05, lean, settle });
  g.steps = steps; return g;
}
