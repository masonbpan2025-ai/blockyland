// Riding from a route (film/guides/HORSE_RIDING.md): a horse whose four hooves are planted while they bear weight, in
// the footfall order of a real gait, a body carried by its legs, a rider who sits the saddle with the reins in the
// fists, a troop, the dust, and an audit that reads the drawn figures. The reference, read at 30 frames a second:
// outputs/skill-tests/horse-riding/round-01/REFERENCE.md (the gallop of outputs/references/horse-archery 77.60-78.57 s).
//
//   const horse = createRideHorse({ name: 'horseYul', coat: 'brown', marking: 1 });   // the game's horse, its legs split at knee and hock
//   const path  = ridePath([[0, -20, 0], [3, -15, 0], [6, 10, 0]], { groundAt });     // be there then: the speed picks the gait
//   const st = path.at(t);  horse.pose(st);                                           // every hoof where its footfall put it
//   const q = seatRider(horse, rider, st, { hands: 'reins' });                        // pose keys: hips on the saddle, feet in the stirrups
//   pose(rider, q);  finishSeat(horse, rider, q);                                     // (the film's own posing), then shins, stirrups, reins
//
// Nothing here is set by hand per frame: the route gives heading, speed, lean, phase and every footfall. This file does
// not touch src/cinema/cineHorse.js (the game's horse as episode 2 rides it): that module and its films are unchanged.
// No DOM: it runs in plain node (film/guides/tests/HORSE_RIDING/study.mjs plays the test film on box figures).
import * as T from 'three';
import { createHorseModel, HORSE_COATS as GAME_COATS } from '../horseModel.js';

const PI = Math.PI;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const ease = k => { k = clamp(k); return k * k * (3 - 2 * k); }, smooth = (a, b, x) => ease((x - a) / (b - a));
const frac = x => x - Math.floor(x), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const hash = (i, k = 0) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
export const FPS = 30;

// ------------------------------------------------------------------ gaits: footfalls as numbers
/** Leg order everywhere: left fore, right fore, left hind, right hind. */
export const LEGS = ['LF', 'RF', 'LH', 'RH'];
/**
 * Each gait at the speed it is at home: T the time of one stride (s); land: the fraction of the stride at which each
 * leg comes down (0 = the left hind); duty: the share of the stride a fore and a hind hoof are on the ground; clear:
 * how high a carried hoof goes (m); lift: how far the body goes over its standing height when no hoof is down (m: a
 * little; the 15-20 cm the reference's body rises in the air is the legs letting it up from where they held it low).
 * walk, trot, canter: a horse's own (four even beats; diagonal pairs; three beats on the right lead). gallop: the
 * reference's (the two hinds 1-2 frames apart, then the two fores, then 3.5-4 frames in the air, gathered).
 */
export const GAITS = {
  stand:  { v: 0,    T: 1.3,  land: [.25, .75, 0, .5],  duty: [1, 1],     clear: .02, lift: 0 },
  walk:   { v: 1.7,  T: 1.05, land: [.25, .75, 0, .5],  duty: [.62, .62], clear: .13, lift: 0 },
  trot:   { v: 3.8,  T: .68,  land: [.5, 0, 0, .5],     duty: [.40, .40], clear: .22, lift: .03 },
  canter: { v: 6.5,  T: .50,  land: [.30, .55, 0, .30], duty: [.34, .34], clear: .28, lift: .04 },
  gallop: { v: 11.5, T: .40,  land: [.30, .42, 0, .10], duty: [.31, .26], clear: .36, lift: .04 },
};
/** The speeds between which one gait becomes the next (m/s, for a horse of GAIT_SIZE): a change takes a stride or two as the speed passes. */
export const GAIT_BANDS = [['stand', 'walk', .12, .9], ['walk', 'trot', 2.3, 2.9], ['trot', 'canter', 4.9, 5.6], ['canter', 'gallop', 8.2, 9.4]];
const T_KNOTS = [[0, 1.3], [1.0, 1.15], [1.7, 1.05], [2.6, .80], [3.8, .68], [5.2, .56], [6.5, .50], [8.8, .44], [11.5, .40], [14, .38]];

// ------------------------------------------------------------------ the size of a horse
// A horse's size is the scale of the game's model (src/horseModel.js: 1 is the horse as the game draws it). Everything
// that hangs off it is derived from it here: leg lengths and reach, the speed of each gait (its frames a stride are
// the reference's at every size, so a horse of size k covers k / GAIT_SIZE of the ground a stride and goes k / GAIT_SIZE
// as fast in each gait), the saddle and the seat a rider of the cast's legs can take on its barrel, the tack, a
// troop's spacing and a lane's width (in its own lengths and widths), the dust, a fall's height, the lenses' heights,
// and the audit's limits. The rider is never scaled. The user, 2026-11-27: "the horse should be about 50% bigger"
// (1.12 -> 1.68), then "different armies may have different size of horse and we want horse size to be adjustable".
/** The size a horse is when none is given: 1.5 times round 01's 1.12 (the user's "about 50% bigger"). */
export const HORSE_SIZE = 1.68;
/** The size the gait table's speeds (GAITS, GAIT_BANDS, the stride times) are written for: the reference's horse beside its rider (REFERENCE.md: 2.3 m nose to rump). */
export const GAIT_SIZE = 1.12;
/**
 * The sizes a rider of the cast's proportions (legs 0.75 m, 2.1 m tall) can ride: below 0.8 his feet hang at the
 * horse's knees; above 1.95 (2.0 for him exactly, 1.96 for a rider 3% shorter) his thighs, out level from his hips, end inside the barrel's width and his shins cannot hang
 * clear of it however high the saddle is padded (the shins out more than 30 degrees on a pad over 0.25 m). A horse
 * outside it is refused with a message; seatPlan says so for a rider of other proportions.
 */
export const SIZE_RANGE = [.8, 1.95];
/** How many times as fast as GAIT_SIZE's horse a horse of size k takes the same gait (its strides are this many times as long). */
export const paceOf = size => size / GAIT_SIZE;
function checkSize(size, who = 'a horse') {
  if (!(size >= SIZE_RANGE[0] - 1e-9 && size <= SIZE_RANGE[1] + 1e-9)) throw new Error(`cineRide: ${who} of size ${size} is outside the sizes a rider can ride (${SIZE_RANGE.join(' to ')} of the game's horse): ${size < SIZE_RANGE[0] ? "the rider's feet would hang at its knees" : "the rider's legs cannot reach round its barrel"}`);
  return size;
}
/** The time of one stride at a speed (s), for a horse of `size`: longer strides and quicker ones as the horse goes faster. */
export function strideTime(v, size = HORSE_SIZE) {
  v /= paceOf(size);
  if (v <= 0) return T_KNOTS[0][1];
  for (let i = 1; i < T_KNOTS.length; i++) if (v <= T_KNOTS[i][0]) { const [a, ta] = T_KNOTS[i - 1], [b, tb] = T_KNOTS[i]; return lerp(ta, tb, (v - a) / (b - a)); }
  return T_KNOTS.at(-1)[1];
}
/** The speeds (m/s) between which a horse of `size` takes a gait and no other: [from, to] ('gallop' up to the fastest stride of the table). */
export function gaitBand(name, size = HORSE_SIZE) { const B = { walk: [GAIT_BANDS[0][3], GAIT_BANDS[1][2]], trot: [GAIT_BANDS[1][3], GAIT_BANDS[2][2]], canter: [GAIT_BANDS[2][3], GAIT_BANDS[3][2]], gallop: [GAIT_BANDS[3][3], T_KNOTS.at(-1)[0]] }[name]; if (!B) throw new Error(`cineRide.gaitBand: no gait "${name}"`); return B.map(v => v * paceOf(size)); }
/**
 * One speed at which every horse of a group takes one gait (m/s): horses of different sizes keep together only where
 * their bands of that gait overlap (a big horse's gallop starts faster than a small one's). at: 0-1 through that overlap.
 * Throws when there is none (a horse of 0.8 and one of 1.9 cannot gallop side by side: the small one is flat out
 * before the big one has left its canter).
 */
export function sharedSpeed(horses, gait = 'gallop', at = .5) {
  let lo = -Infinity, hi = Infinity; for (const h of horses) { const [a, b] = gaitBand(gait, h.size ?? h); lo = Math.max(lo, a); hi = Math.min(hi, b); }
  if (!(hi > lo)) throw new Error(`cineRide.sharedSpeed: horses of sizes ${horses.map(h => h.size ?? h).join(', ')} cannot ${gait} at one speed`);
  return lerp(lo, hi, at);
}
/** The speed (m/s) at which a horse of `size` takes a gait at home: 'walk' | 'trot' | 'canter' | 'gallop' (GAITS[name].v at GAIT_SIZE). */
export const gaitSpeed = (name, size = HORSE_SIZE) => { if (!GAITS[name]) throw new Error(`cineRide.gaitSpeed: no gait "${name}"`); return GAITS[name].v * paceOf(size); };
/** The ground one stride of a gait covers for a horse of `size` (m): its speed times its stride time. */
export const strideLength = (name, size = HORSE_SIZE) => gaitSpeed(name, size) * strideTime(gaitSpeed(name, size), size);
const circLerp = (a, b, k) => frac(a + (frac(b - a + .5) - .5) * k);
/** The gait of a horse of `size` at a speed (m/s): { name, w: { walk, trot, canter, gallop }, T, land[4], duty[2], clear, lift }. */
export function gaitAt(v, size = HORSE_SIZE) {
  const T0 = strideTime(v, size); v /= paceOf(size);
  let from = 'stand', to = 'stand', k = 0;
  for (const [a, b, v0, v1] of GAIT_BANDS) { if (v >= v1) { from = to = b; k = 0; } else if (v > v0) { from = a; to = b; k = ease((v - v0) / (v1 - v0)); break; } else break; }
  const A = GAITS[from], B = GAITS[to], w = { stand: 0, walk: 0, trot: 0, canter: 0, gallop: 0 };
  w[from] += 1 - k; w[to] += k;
  return { name: k > .5 ? to : from, w, T: T0, land:A.land.map((x, i) => circLerp(x, B.land[i], k)), duty: [lerp(A.duty[0], B.duty[0], k), lerp(A.duty[1], B.duty[1], k)], clear: lerp(A.clear, B.clear, k), lift: lerp(A.lift, B.lift, k) };
}

// ------------------------------------------------------------------ the horse's measures (the game's model, for size 1)
/**
 * The game's horse (src/horseModel.js): a leg is one box 0.73 long on a pivot 0.82 over the ground, 0.10 up inside the
 * barrel, with a hoof under it. Here that box is cut in two at its middle: upper (pivot to knee or hock), lower (on to
 * the fetlock), hoof (the hoof's height). jx, fz, hz: where the shoulders and hips are from the middle between them
 * (x to the side; z < 0 is forward). stand: how high the pivots ride when the horse stands. pivot: how far over the
 * model's leg pivot the middle of the barrel is, about which a leg that bears weight turns (a horse's shoulder blade
 * and hip are up in its body); under: how far under it the barrel's underside is. The reference's horse is
 * this model with the same cut (outputs/references/horse-archery 77.60-78.57 s: its legs fold at the knee and the hock).
 */
export const HORSE = { upper: .36, lower: .365, hoof: .0975, jx: .22, fz: -.505, hz: .505, stand: .81, floor: .5, pivot: .21, under: .1025 };
/**
 * The game's model's own measures that a rider, a lane and a lens need (model units, size 1): the barrel (torso box
 * 0.625 x 0.625 x 1.375 on its centre 1.03 up), the saddle the game puts on it (a seat 0.68 wide, 0.55 long, 0.1 thick
 * whose top is 1.43 up), and the whole horse standing: nose to tail 2.17, the ears' tips 2.03 up, the body's widest
 * 0.625 (the legs and the head are inside it).
 */
export const MODEL = { barrelHalf: .3125, barrelTop: 1.3425, barrelBottom: .7175, seatTop: 1.43, seatHalf: .34, seatLong: .55, seatThick: .1, length: 2.155, top: 1.76, width: .644 };
/**
 * The size at which the game's saddle is the right size for the cast's riders (round 01's horse): on a bigger horse the
 * saddle stays this size (a saddle is made for its rider's seat, not for the horse), on a smaller one it is the horse's.
 */
export const SADDLE_SIZE = 1.12;
const JOINT = D => [[-D.jx, D.fz], [D.jx, D.fz], [-D.jx, D.hz], [D.jx, D.hz]];
const toWorld = (x, z, yaw, lx, lz) => [x + lx * Math.cos(yaw) + lz * Math.sin(yaw), z - lx * Math.sin(yaw) + lz * Math.cos(yaw)];
/** yaw of a body that faces along (dx, dz): figures face -z at yaw 0. */
export const headingOf = (dx, dz) => Math.atan2(-dx, -dz);

// ------------------------------------------------------------------ the route
/**
 * A horse's way through a scene. keys: [t, x, z, { stop }] : be at (x, z) at t. The curve through them is smooth (a
 * turn is an arc, never a corner); two keys at one place are a halt; `stop: true` on a key means the horse is still
 * there (a start, or a halt it pulls up to).
 *   groundAt(x, z)   the ground's height (default 0)
 *   phase            where in the stride the horse is at the first key (0-1; give every rider of a troop its own)
 *   skids: [[t0, t1]]   a hard stop: the hind hooves are down and slide from t0 until the horse stands at t1
 *   rears: [{ at, up: 9, hold: 16, down: 7 }]   (frames) forelegs up, held, down, on a horse that stands
 *   horse            the horse that runs it: its size is the route's (or `size`, HORSE_SIZE by default; horse.pose throws
 *                    on a route of another size). The speed picks the gait for THIS horse's size: a horse 1.5 times as
 *                    big takes each gait 1.5 times as fast, in the same frames a stride; lead: 'R' | 'L' (which fore leads the canter and the gallop)
 *   tempo            this horse's own stride against the table's (1; 0.93-1.07 across a troop: no two horses keep one beat)
 * path.at(t) -> the state of that frame (horse.pose takes it): x, z, yaw, G (ground under it), v, acc, turn, roll,
 *   pitch, phase, gait, hooves[4] { p: [x, y, z] (the sole), planted, u (0-1 through the carry), slide }, Hf, Hh
 *   (the height of the shoulders and of the hips), air (0-1: no hoof down), rear (0-1), and the neck, head, ears,
 *   tail and mane angles. path.stances[leg]: every footfall { td, lo, p } ; path.t0, path.t1.
 */
export function ridePath(keys, { groundAt = () => 0, phase = 0, skids = [], rears = [], horse = null, size = horse?.size ?? HORSE_SIZE, lead = 'R', rate = 240, yaw0 = null, tempo = 1, fault = null } = {}) {
  if (horse && Math.abs(horse.size - size) > 1e-9) throw new Error(`cineRide.ridePath: the route is given size ${size} and its horse "${horse.name}" is ${horse.size}`);
  checkSize(size, 'a route for a horse'); const pace = paceOf(size), gaitAt_ = v => gaitAt(v, size), strideTime_ = v => strideTime(v, size);
  const D =Object.fromEntries(Object.entries(HORSE).map(([k, v]) => [k, Array.isArray(v) ? v.map(x => x * size) : v * size]));
  if (keys.length < 2) throw new Error('ridePath needs two keys or more');
  const K = keys.map(([t, x, z, o = {}]) => ({ t, x, z, ...o })), tA = K[0].t, tB = K[K.length - 1].t, RUN = 1.2;
  // (a horse that is moving at the first or the last key is carried on for 1.2 s at that speed: the footfalls at both ends are whole ones)
  { const a = K[0], b = K[1], dt = b.t - a.t, d = Math.hypot(b.x - a.x, b.z - a.z); if (!a.stop && d > 1e-3) K.unshift({ t: a.t - RUN, x: a.x - (b.x - a.x) / dt * RUN, z: a.z - (b.z - a.z) / dt * RUN }); }
  { const b = K[K.length - 1], a = K[K.length - 2], dt = b.t - a.t, d = Math.hypot(b.x - a.x, b.z - a.z); if (!b.stop && d > 1e-3) K.push({ t: b.t + RUN, x: b.x + (b.x - a.x) / dt * RUN, z: b.z + (b.z - a.z) / dt * RUN }); }
  const n = K.length, t0 = K[0].t, t1 = K[n - 1].t;
  const held = i => i >= 0 && i < n - 1 && Math.hypot(K[i + 1].x - K[i].x, K[i + 1].z - K[i].z) < 1e-3;
  const M = K.map((k, i) => {
    if (k.stop || held(i - 1) || held(i)) return [0, 0];
    const a = K[Math.max(0, i - 1)], b = K[Math.min(n - 1, i + 1)], dt = b.t - a.t;
    return [(b.x - a.x) / dt, (b.z - a.z) / dt];
  });
  const posAt = t => {
    t = clamp(t, t0, t1); let i = 0; while (i < n - 2 && t >= K[i + 1].t) i++;
    const a = K[i], b = K[i + 1], dt = b.t - a.t, u = (t - a.t) / dt, u2 = u * u, u3 = u2 * u;
    const h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2;
    return [h00 * a.x + h10 * dt * M[i][0] + h01 * b.x + h11 * dt * M[i + 1][0], h00 * a.z + h10 * dt * M[i][1] + h01 * b.z + h11 * dt * M[i + 1][1]];
  };
  // ---- sampled once: place, speed, heading, turn, acceleration, the stride's phase
  const dt = 1 / rate, N = Math.ceil((t1 - t0) * rate) + 1, X = new Float64Array(N), Z = new Float64Array(N), Vs = new Float64Array(N), Y = new Float64Array(N), W = new Float64Array(N), AC = new Float64Array(N), PH = new Float64Array(N);
  for (let i = 0; i < N; i++) { const p = posAt(t0 + i * dt); X[i] = p[0]; Z[i] = p[1]; }
  const raw = new Float64Array(N);
  for (let i = 0; i < N; i++) { const a = Math.max(0, i - 1), b = Math.min(N - 1, i + 1); raw[i] = Math.hypot(X[b] - X[a], Z[b] - Z[a]) / ((b - a) * dt); }
  for (let i = 0; i < N; i++) { let s = 0, c = 0; for (let j = Math.max(0, i - 3); j <= Math.min(N - 1, i + 3); j++) { s += raw[j]; c++; } Vs[i] = s / c; }
  { let first = yaw0; for (let i = 0; i < N - 1 && first === null; i++) if (raw[i] > .25) first = headingOf(X[i + 1] - X[i], Z[i + 1] - Z[i]);
    let y = first ?? 0;
    for (let i = 0; i < N; i++) { const b = Math.min(N - 1, i + 1), a = Math.max(0, i - 1); if (raw[i] > .25) y += wrap(headingOf(X[b] - X[a], Z[b] - Z[a]) - y); Y[i] = y; } }
  { const h = Math.round(rate * .1), g = Math.round(rate * .06);
    for (let i = 0; i < N; i++) { const a = Math.max(0, i - h), b = Math.min(N - 1, i + h); W[i] = (Y[b] - Y[a]) / ((b - a) * dt || 1); const c = Math.max(0, i - g), d = Math.min(N - 1, i + g); AC[i] = (Vs[d] - Vs[c]) / ((d - c) * dt || 1); } }
  PH[0] = 0; for (let i = 1; i < N; i++) PH[i] = PH[i - 1] + dt / (strideTime_(Vs[i]) * tempo);
  { const at = PH[Math.round((tA - t0) * rate)], whole = Math.ceil(at) + 2; for (let i = 0; i < N; i++) PH[i] += phase - at + whole; }   // `phase` is the stride's place at the first key given
  const sample = t => { const f = clamp((t - t0) * rate, 0, N - 1), i = Math.min(N - 2, Math.floor(f)), k = f - i, L = A => A[i] + (A[i + 1] - A[i]) * k; return { x: L(X), z: L(Z), yaw: L(Y), v: L(Vs), turn: L(W), acc: L(AC), phase: L(PH) }; };
  const mirror = lead === 'L', landOf = g => (fault === 'no-air' ? GAITS.walk.land : mirror ? [g.land[1], g.land[0], g.land[3], g.land[2]].map(x => frac(x - g.land[3])) : g.land);
  const joints = JOINT(D), CARRY = Math.round(rate * .07), LEGD = (D.upper + D.lower) * .999, TOP = D.stand + .25 * size;
  // the most a hoof on the ground can be passed over (m): what the leg reaches with the body 0.1 m under its standing height
  const REACH = (() => { const H = D.stand - .1 * size, py = H + D.pivot - D.hoof, fits = d => D.hoof + py / Math.hypot(py, d) * LEGD >= H - D.under + .03 * size; let lo = 0, hi = 3 * size; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (fits(m)) lo = m; else hi = m; } return 2 * lo; })();
  /** The ground under a leg's joint when the horse is at sample s (the hooves track a little inside the joints at speed). */
  const under = (s, leg, fwd = 0) => { const g = gaitAt_(s.v), narrow = 1 - .3 * (g.w.gallop + .5 * g.w.canter); return toWorld(s.x, s.z, s.yaw, joints[leg][0] * narrow, joints[leg][1] + fwd); };
  // ---- every footfall of every leg: when it comes down, when it lifts, where it stands
  const stances = [0, 1, 2, 3].map(leg => {
    const out = []; let on = false, start = 0;
    for (let i = 0; i < N; i++) {
      const g = gaitAt_(Vs[i]), c = frac(PH[i] - landOf(g)[leg]) < (fault === 'no-air' ? Math.max(.34, g.duty[0]) : g.duty[leg < 2 ? 0 : 1]);
      if (c && !on) { on = true; start = i; } else if (!c && on) { on = false; out.push({ i0: start, i1: i }); }
    }
    if (on) out.push({ i0: start, i1: N - 1, open: true });
    // (where one gait becomes the next a boundary can flicker: a hoof is never carried for less than two frames, so two contacts that near are one)
    const merged = []; for (const s of out) { const last = merged.at(-1); if (last && s.i0 - last.i1 < CARRY) { last.i1 = s.i1; last.open = s.open; } else if (s.i1 - s.i0 >= 3 || s.open) merged.push({ ...s }); }
    for (const s of merged) { let far = 0, i = s.i0; while (i < s.i1 && far < REACH) { far += Math.hypot(X[i + 1] - X[i], Z[i + 1] - Z[i]); i++; } if (i < s.i1) { s.i1 = i; s.open = false; } }
    return merged.map(s => {
      // the last footfall before a halt: the hoof comes down within a metre of where the horse will stand, and a fore
      // is braced a hand ahead of its shoulder (a stop is taken on the forelegs); every other footfall stands under
      // its joint when half of the ground it is passed over is behind it
      const halt = Vs[s.i1] < .25 && Vs[s.i0] > .6;
      if (halt) { let left = 0, i = s.i1; while (i > s.i0 && left < 1) { left += Math.hypot(X[i] - X[i - 1], Z[i] - Z[i - 1]); i--; } s.i0 = Math.max(s.i0, i); }
      let far = 0; for (let i = s.i0; i < s.i1; i++) far += Math.hypot(X[i + 1] - X[i], Z[i + 1] - Z[i]);
      let half = 0, im = s.i0; while (im < s.i1 && half < far / 2) { half += Math.hypot(X[im + 1] - X[im], Z[im + 1] - Z[im]); im++; }
      const td = t0 + s.i0 * dt, lo = s.open ? Infinity : t0 + s.i1 * dt, [px, pz] = halt ? under(sample(t0 + s.i1 * dt), leg, leg < 2 ? -.2 * size : 0) : under(sample(t0 + im * dt), leg);
      return { td: s.i0 === 0 ? -Infinity : td, lo, p: [px, groundAt(px, pz), pz], first: td };
    });
  });
  if (fault === 'hop') { // the mutant the user saw: the two legs of each pair land together
    for (const pair of [[0, 1], [2, 3]]) { stances[pair[1]] = stances[pair[0]].map(s => { const mid = sample(Number.isFinite(s.lo) ? (Math.max(s.td, t0) + s.lo) / 2 : s.first + .2), [px, pz] = under(mid, pair[1]); return { ...s, p: [px, groundAt(px, pz), pz] }; }); }
  }
  // a hard stop: the hinds come down under the body at t0 and slide with it until it stands
  for (const [s0, s1] of skids) for (const leg of [2, 3]) {
    const L = stances[leg], keep = L.filter(s => s.lo <= s0 - .08 || s.td > s1), cut = L.find(s => s.td <= s0 - .08 && s.lo > s0 - .08);
    const after = L.find(s => s.td <= s1 && s.lo > s1), lo = after ? after.lo : s1;
    if (cut) keep.push({ ...cut, lo: s0 - .08 });
    const at = t => { const s = sample(Math.min(t, s1)), [px, pz] = under(s, leg, -.3 * size * ease((Math.min(t, s1) - s0) / .2)); return [px, groundAt(px, pz), pz]; };
    keep.push({ td: s0, lo, at, p: at(s0), slide: [s0, s1], first: s0 });
    stances[leg] = keep.sort((a, b) => a.first - b.first);
  }
  const REAR = rears.map(r => ({ up: 9, hold: 16, down: 7, ...r })).map(r => ({ ...r, t1: r.at + r.up / FPS, t2: r.at + (r.up + r.hold) / FPS, t3: r.at + (r.up + r.hold + r.down) / FPS }));
  const rearAt = t => { let k = 0; for (const r of REAR) if (t > r.at && t < r.t3) k = Math.max(k, t < r.t1 ? ease((t - r.at) / (r.t1 - r.at)) : t < r.t2 ? 1 : 1 - ease((t - r.t2) / (r.t3 - r.t2))); return k; };
  const hnom = D.stand;
  /**
   * How high a leg's end of the body may ride (the height of its joint line, along the body's own lean) with the hoof
   * at p and the horse at sample s. A leg that bears weight is straight, as long as the model draws it, and points
   * from the hoof at the middle of the barrel over its joint: its top must stay inside the barrel's underside. The
   * lean into a turn lifts the outside joints and drops the inside ones, so it is part of the reach.
   */
  function reach(p, s, leg, G) {
    const dx = p[0] - s.x, dz = p[2] - s.z, c = Math.cos(s.yaw), sn = Math.sin(s.yaw), lx = dx * c - dz * sn, lz = dx * sn + dz * c;
    const roll = clamp(Math.atan(s.v / pace * s.turn / 9.8), -.52, .52), sr = Math.sin(roll), cr = Math.cos(roll), jx = joints[leg][0], along = lz - joints[leg][1], fy = p[1] - G + D.hoof;
    const ok = H => { const px = -(H + D.pivot) * sr + jx * cr - lx, py = (H + D.pivot) * cr + jx * sr - fy, n = Math.hypot(px, py, along); return fy + py / n * LEGD >= (H - D.under) * cr + jx * sr + .03 * size; };
    if (ok(TOP)) return G + TOP;
    let lo = D.floor, hi = TOP; if (!ok(lo)) return G + lo;
    for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (ok(m)) lo = m; else hi = m; }
    return G + lo;
  }
  /**
   * A leg at t: where its sole is, whether it bears weight, how high its joint may ride over it (cap), and how far its
   * end of the body rides under the standing height for it (dip). A leg that bears weight needs its joint low enough
   * to reach the hoof when it lands far ahead and when it leaves far behind; the body rides that low through the whole
   * footfall (the leg is straight and what is over goes up into the barrel), and eases down to it and up from it
   * while the leg is carried: one fall and one rise of each end of the body a stride, never a jolt on a single frame.
   */
  function legAt(leg, t, s, g, G) {
    const L = stances[leg]; let k = 0; while (k < L.length - 1 && t >= L[k + 1].td) k++;
    const cur = L[k], j = under({ ...s, v: 0 }, leg);
    if (!cur) return { p: [j[0], groundAt(j[0], j[1]), j[1]], planted: true, u: 0, cap: G + hnom, dip: 0, lo: -Infinity, td: Infinity };
    const where = (st, tt) => (st.at ? st.at(tt) : st.p);
    const capAt = (st, tt) => { const m = sample(tt), g0 = groundAt(m.x, m.z); return reach(where(st, tt), m, leg, g0) - g0; };
    const dipOf = st => (st.dip ??= Math.max(0, hnom - Math.min(capAt(st, clamp(st.first, t0, t1)), Number.isFinite(st.lo) ? capAt(st, Math.min(st.lo, t1)) : Infinity)) + .006 * size);
    if (t >= cur.td && t < cur.lo) { const p = where(cur, t); return { p, planted: true, u: 0, cap: reach(p, s, leg, G), dip: dipOf(cur), slide: !!cur.slide && t <= cur.slide[1] && t >= cur.slide[0], lo: -Infinity, td: Infinity }; }
    const prev = t < cur.td ? L[k - 1] : cur, next = t < cur.td ? cur : L[k + 1];
    if (!prev || !next) { const st = prev ?? next, p = where(st, t); return { p, planted: true, u: 0, cap: reach(p, s, leg, G), dip: dipOf(st), lo: -Infinity, td: Infinity }; }
    const u = clamp((t - prev.lo) / (next.first - prev.lo)), A = where(prev, prev.lo), B = where(next, next.first);
    // carried: it stays behind as it lifts, comes through fast, and is nearly still over the ground as it comes down
    const m = ease(clamp((u - .04) / .9)), up = Math.sin(PI * clamp(u * 1.04)) ** .8;
    const p = [lerp(A[0], B[0], m), lerp(A[1], B[1], m) + g.clear * size * up, lerp(A[2], B[2], m)];
    const dip = u < .45 ? dipOf(prev) * (1 - ease(u / .45)) : u > .55 ? dipOf(next) * ease((u - .55) / .45) : 0;
    return { p, planted: false, u, cap: Infinity, dip, lo: prev.lo, td: next.first };
  }
  const softmax = (a, b) => { const m = Math.max(a, b); return m + Math.log(Math.exp(30 * (a - m)) + Math.exp(30 * (b - m))) / 30 - Math.log(2) / 30 * (1 - Math.min(1, Math.abs(a - b) * 30)); };
  /** The body over the legs at t (no neck, tail or mane: those lag, and read this at earlier times). */
  function core(t) {
    const s = sample(t), g = gaitAt_(s.v), G = groundAt(s.x, s.z), rear = rearAt(t);
    const legs = [0, 1, 2, 3].map(leg => legAt(leg, t, s, g, G));
    if (rear > 0) for (const leg of [0, 1]) { const L = legs[leg]; L.dip *= 1 - ease(rear * 3); L.cap = Infinity; L.pawed = rear; if (rear > .04) L.planted = false; }
    // no hoof down: the body goes up and comes down between the last hoof to leave and the first to land
    let air = 0; if (legs.every(L => !L.planted && !L.pawed)) { const a0 = Math.max(...legs.map(L => L.lo)), a1 = Math.min(...legs.map(L => L.td)), u = clamp((t - a0) / Math.max(1e-3, a1 - a0)); air = 4 * u * (1 - u); }
    // the croup sinks when the horse pushes off or sits back on its haunches; a canter rocks; a walk's back gives a little
    const ahead = sample(t + .2), sit = clamp(Math.max(Math.abs(s.acc), .8 * Math.max(0, ahead.acc)) / pace * .016, 0, .13) * size + (legs[2].slide ? .07 * size : 0) + .09 * size * rear;
    const base0 = D.hz - D.fz, soft = x => .5 * (x + Math.sqrt(x * x + 4e-4)), sway = .012 * size * g.w.walk;
    // the canter and the gallop rock: the croup goes down as the hinds land (nose up 4 and 6 degrees), the shoulders as the fores leave (nose down 5 and 7; the legs' own reach adds the rest)
    const cc = Math.cos(2 * PI * (s.phase - .05)), cg = Math.cos(2 * PI * (s.phase - .15)), rockH = (g.w.canter * .07 * soft(cc) + g.w.gallop * .105 * soft(cg)) * base0, rockF = (g.w.canter * .09 * soft(-cc) + g.w.gallop * .12 * soft(-cg)) * base0;
    const top = G + hnom + g.lift * size * air;
    let Hf = top - softmax(legs[0].dip, legs[1].dip) - rockF - sway * (.5 + .5 * Math.sin(4 * PI * s.phase)), Hh = top - softmax(legs[2].dip, legs[3].dip) - sit - rockH - sway * (.5 + .5 * Math.sin(4 * PI * s.phase + 1.6));
    for (const L of legs.slice(0, 2)) if (L.planted) Hf = Math.min(Hf, L.cap - .004); for (const L of legs.slice(2)) if (L.planted) Hh = Math.min(Hh, L.cap - .004);
    Hf = Math.max(Hf, G + D.floor); Hh = Math.max(Hh, G + D.floor);
    const base = D.hz - D.fz, pitch = Math.asin(clamp((Hf - Hh) / base, -.5, .5)) + .9 * ease(rear);
    const roll = clamp(Math.atan(s.v / pace * s.turn / 9.8), -.52, .52);
    return { t, ...s, G, gait: g, legs, air, rear, Hf, Hh, pitch, roll, size, pace };
  }
  function at(t) {
    const c = core(t), b1 = core(t - .05), b2 = core(t - .1), b3 = core(t - .16), g = c.gait, w = g.w, sz = c.size;
    const stream = clamp(c.v / pace / 11) ** .8, brake = clamp(-c.acc / pace / 9), push = clamp(c.acc / pace / 9);
    // the neck works against the body: it reaches as the nose goes down, and what it does arrives a frame or two late
    const carry = .72 * w.stand + .84 * w.walk + .76 * w.trot + .9 * w.canter + 1.04 * w.gallop;
    const nodWalk = w.walk * .07 * Math.sin(4 * PI * c.phase + 1.2);
    const neck = carry + nodWalk - .55 * (c.pitch - .9 * ease(c.rear)) - .25 * (b1.pitch - .9 * ease(b1.rear)) - .34 * brake + .1 * push + .12 * ease(c.rear) + (b1.Hf - c.Hf) * .8 / sz;
    const headDown = .56 * w.stand + .62 * w.walk + .5 * w.trot + .44 * w.canter + .24 * w.gallop + .3 * brake + .45 * ease(c.rear) + (b2.pitch - c.pitch) * .5 + nodWalk * .6;
    const flick = (b1.Hf - c.Hf) * 3 / sz;
    const ears = [0, 1].map(i => clamp(.12 + .8 * w.gallop + .45 * w.canter + .5 * brake + flick + (c.v < .6 ? .5 * Math.max(0, Math.sin(c.t * (1.3 + .4 * i) + i * 2.1)) ** 6 : 0), -.2, 1.15));
    const tail = [.2 + 1.22 * stream + (b1.Hh - c.Hh) * 2.2 / sz + .5 * ease(c.rear), -.2 * (1 - stream) + (b2.Hh - b1.Hh) * 3.2 / sz, -.12 * (1 - stream) + (b3.Hh - b2.Hh) * 4 / sz];
    const tailSide = clamp(-b1.turn * .16, -.6, .6);
    const mane = [0, 1, 2].map(i => clamp(.06 + .5 * stream + ([b1, b2, b3][i].Hf - c.Hf) * (3 + i) / sz + .2 * brake, -.3, 1.1));
    return { ...c, hooves: c.legs, neck, headDown, ears, tail, tailSide, mane, headYaw: clamp(c.turn * .22, -.5, .5), D };
  }
  /** Every hoof that comes down between two times: [{ t, leg, p, v, gait, slide }] (for the dust and the sound). */
  const footfalls = (from = tA, to = tB) => stances.flatMap((L, leg) => L.filter(s => s.td >= from && s.td <= to).map(s => { const m = sample(s.td); return { t: s.td, leg, p: s.p, v: m.v, yaw: m.yaw, gait: gaitAt_(m.v).name, slide: s.slide ?? null }; })).sort((a, b) => a.t - b.t);
  return { at, core, sample, stances, footfalls, t0: tA, t1: tB, keys: K, D, size, pace, gaitAt: gaitAt_, strideTime: strideTime_, skids, rears: REAR, rearAt, top: Math.max(...Vs) };
}

// ------------------------------------------------------------------ the horse: the game's own
/** The game's coats by name (src/horseModel.js HORSE_COATS, in its order). */
export const HORSE_COATS = ['white', 'creamy', 'chestnut', 'brown', 'black', 'gray', 'darkbrown'];
/** Boxes of several colours as ONE mesh geometry (a film's small set pieces: an archer's mark, a strap). */
export function mergedBoxes() {
  const pos = [], nor = [], col = [], idx = [], c = new T.Color(), m4 = new T.Matrix4(), e = new T.Euler(), q = new T.Quaternion();
  return {
    add(size, at, colour, rot = null) {
      const g = new T.BoxGeometry(...size); m4.compose(V(...at), rot ? q.setFromEuler(e.set(...rot)) : q.identity(), V(1, 1, 1)); g.applyMatrix4(m4);
      const base = pos.length / 3, p = g.attributes.position, nn = g.attributes.normal; c.set(colour);
      for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(nn.getX(i), nn.getY(i), nn.getZ(i)); col.push(c.r, c.g, c.b); }
      for (let i = 0; i < g.index.count; i++) idx.push(base + g.index.getX(i));
      g.dispose(); return this;
    },
    geometry() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeBoundingBox(); g.computeBoundingSphere(); return g; },
  };
}
let _mat = null;
export const rideMaterial = () => (_mat ??= new T.MeshStandardMaterial({ vertexColors: true, roughness: .82, metalness: 0 }));
const TEX = {};                                                                  // the game's coat textures, made once for every horse of a film
/** Half of one of the game's leg boxes: the same box, the same texture, its sides showing the upper or the lower half of the picture. */
function halfLeg(mesh, upper) {
  const { width, height, depth } = mesh.geometry.parameters, g = new T.BoxGeometry(width, height / 2, depth), uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) { const face = Math.floor(i / 4); if (face === 2 || face === 3) continue; uv.setY(i, upper ? .5 + uv.getY(i) / 2 : uv.getY(i) / 2); }   // (+x, -x, +y, -y, +z, -z: the four sides)
  const m = new T.Mesh(g, mesh.material); m.name = upper ? 'upper leg' : 'lower leg'; m.castShadow = m.receiveShadow = true; return m;
}

/**
 * The game's horse (src/horseModel.js createHorseModel: its body, neck, head with its eyes, ears, mane, tail, coat
 * textures, markings, saddle and bridle, drawn as the game draws them) built to be ridden in a film. One thing is
 * changed, the legs: each of the model's leg boxes is cut at its middle into an upper and a lower piece of the same
 * texture, so a carried leg folds at the knee or the hock and a leg that bears weight is straight. Added to it, as
 * tack: two reins from the bridle to the rider's fists, and stirrups on leathers under the rider's feet (the model's
 * own stirrup boxes are fixed to the saddle's flaps, 0.2 m under where a rider's boot is; they are hidden).
 *   coat: 'white' | 'creamy' | 'chestnut' | 'brown' | 'black' | 'gray' | 'darkbrown' (or its number); marking: 0 none,
 *   1 four white stockings, 2 a white field, 3 white dots, 4 black dots; blaze: true to keep the white stripe the game
 *   draws down the face with marking 1 (off by default: the user, 2026-11-27, "I don't want this white piece on the
 *   horse head"); armour: true for the model's armour;
 *   size: the scale of the game's model (HORSE_SIZE, 1.68, by default; SIZE_RANGE says which sizes a rider can ride).
 *   The saddle is the game's, at the size it fits the cast's riders (SADDLE_SIZE) and, on a horse whose barrel is too
 *   wide for a rider's legs to hang clear of it, raised on a pad (seatPlan) so his shins clear the barrel's edge.
 * horse.pose(state): lay it as a ridePath state of THIS horse's size says. horse.seatWorld(), horse.bitWorld(side),
 * horse.knotWorld(): where the saddle's top, the bridle's rings and the reins' knot on the withers are, after a pose.
 * horse.size, horse.pad, horse.measure (metres: length, width, top, back, belly). The cast's fields are set (isHorse,
 * model, head, legLen, height, baseScale, poseFn: a director can pose it with { ride: state }).
 */
export function createRideHorse({ name = 'horse', coat = 'brown', marking = 0, blaze = false, armour = false, size = HORSE_SIZE, tack = true } = {}) {
  const ci = typeof coat === 'number' ? coat : HORSE_COATS.indexOf(coat); if (!(ci >= 0 && ci < GAME_COATS.length)) throw new Error(`createRideHorse: no coat "${coat}" (${HORSE_COATS.join(', ')})`);
  checkSize(size, `horse "${name}"`);
  const D = HORSE, h = createHorseModel(ci, marking, TEX), fig = new T.Group(); fig.name = name; fig.isHorse = true; fig.props = {}; fig.face = { set() {} }; fig.model = h;
  h.saddleMesh.visible = tack; h.bridleMesh.visible = tack; h.armorMesh.visible = !!armour; if (h.headArmorMesh) h.headArmorMesh.visible = !!armour;
  // (marking 1 also lays a white stripe along the top of the skull, src/horseModel.js 'blaze': taken off unless asked for; its stockings stay)
  if (!blaze) h.mesh.traverse(o => { if (o.name === 'blaze') o.visible = false; });
  // the saddle: the game's, at the size it fits a rider, on a pad as high as this barrel needs (seatPlan)
  const plan0 = seatPlan(size), sig = plan0.saddle, c = sig / size, pad = plan0.pad;
  h.saddleMesh.scale.setScalar(c); h.saddleMesh.position.set(0, MODEL.barrelTop * (1 - c) + pad / size, -.08 * (1 - c));
  if (pad > .005) { const m = new T.Mesh(new T.BoxGeometry(.62, pad / sig + .02, .5), new T.MeshLambertMaterial({ color: 0x3b2c22 })); m.name = 'saddle pad'; m.position.set(0, MODEL.seatTop - MODEL.seatThick - pad / sig / 2 + .005, -.08); m.castShadow = m.receiveShadow = true; h.saddleMesh.add(m); }
  // the body: its joint line (the model's leg pivots, 0.82 up) is the body's own origin; the model faces +z, a film's figures face -z
  const body = new T.Group(); body.name = 'horse body'; body.rotation.order = 'ZXY'; fig.add(body);
  const shell = new T.Group(); shell.name = 'horse shell'; shell.rotation.y = PI; shell.position.set(0, -.82, -.045); body.add(shell); shell.add(h.mesh);
  const neck = h.head, skull = neck.children.find(c => c.isGroup), neckBox = neck.children.find(c => c.name === 'neck'), torso = h.mesh.children.find(c => c.name === 'torso'), tail = h.tail;
  const NECK0 = neck.rotation.x, SKULL0 = skull.rotation.x, TAIL0 = tail.rotation.x;
  // the ears: each of the model's ear boxes on a hinge at its root
  const ears = skull.children.filter(c => c.name === 'ear').map(m => { const g = new T.Group(); g.position.set(m.position.x, m.position.y - .1, m.position.z); skull.add(g); m.position.set(0, .1, 0); g.add(m); return g; });
  for (const m of h.saddleMesh.children) if (m.name === 'stirrup') m.visible = false;
  // the legs: the model's pivots, re-hung on the body; each leg box cut in two
  const legs = JOINT(D).map(([x, z], i) => {
    const old = h.legs[i < 2 ? (x < 0 ? 1 : 0) : (x < 0 ? 3 : 2)], box = old.children.find(c => c.name === 'leg'), hoofBox = old.children.find(c => c.name === 'hoof'), stocking = old.children.find(c => c.name === 'stocking');
    old.parent.remove(old);
    const g = new T.Group(); g.name = 'leg ' + LEGS[i]; g.position.set(x, 0, z); body.add(g);
    const up = halfLeg(box, true); up.position.set(0, (.005 - D.upper) / 2, 0); g.add(up);
    const low = new T.Group(); low.position.set(0, -D.upper, 0); g.add(low);
    const dn = halfLeg(box, false); dn.position.set(0, -D.lower / 2, 0); low.add(dn);
    if (stocking) { stocking.position.set(0, -.63 + D.upper, 0); low.add(stocking); }
    const hoof = new T.Group(); hoof.position.set(0, -D.lower, 0); low.add(hoof);
    hoofBox.position.set(0, -.045, -.005); hoof.add(hoofBox);
    return { g, low, hoof, mesh: hoofBox, fore: i < 2 };
  });
  // tack that is not the model's: the reins, and stirrups that are under the rider's feet
  const leather = '#5a3420', steel = '#8a8e94';
  const strap = (nm, colour, w = .02) => { const m = new T.Mesh(mergedBoxes().add([w, w, 1], [0, 0, 0], colour).geometry(), rideMaterial()); m.name = nm; m.castShadow = false; m.frustumCulled = false; m.visible = tack; fig.add(m); return m; };
  const reins = [strap('rein L', leather), strap('rein R', leather)], leathers = [strap('stirrup leather L', leather, .028), strap('stirrup leather R', leather, .028)];
  const stirrups = [-1, 1].map(() => { const g = new T.Group(); g.name = 'stirrup'; g.visible = tack; fig.add(g); const m = new T.Mesh(mergedBoxes().add([.15, .028, .17], [0, -.014, 0], steel).add([.02, .12, .03], [-.075, .046, 0], steel).add([.02, .12, .03], [.075, .046, 0], steel).geometry(), rideMaterial()); m.castShadow = true; g.add(m); return g; });
  const anchor = (parent, p, nm) => { const o = new T.Object3D(); o.name = nm; o.position.set(...p); parent.add(o); return o; };
  // (in the model's own frame: +z is its front, +x its left)
  // (the seat and the stirrup bars are the saddle's own: they go up with its pad)
  const seat = anchor(h.saddleMesh, [0, MODEL.seatTop, -.08], 'seat'), knot = anchor(h.saddleMesh, [0, MODEL.seatTop + .01, .14], 'rein knot'), bits = [1, -1].map(sx => anchor(skull, [sx * .172, -.03, .4], 'bit'));
  const flap = [1, -1].map(sx => anchor(h.saddleMesh, [sx * .36, MODEL.seatTop - .04, -.04], 'stirrup bar'));
  const measure = { size, length: MODEL.length * size, width: MODEL.width * size, top: MODEL.top * size, belly: MODEL.barrelBottom * size, barrelTop: MODEL.barrelTop * size, back: MODEL.barrelTop * size + plan0.seatOver, barrelHalf: MODEL.barrelHalf * size };
  Object.assign(fig, { body, shell, neck, head: skull, skull, ears, tail: [tail], legs: legs.map(l => l.g), limbs: legs, seat, bits, knot, reins, stirrups, legLen: D.upper + D.lower + D.hoof, baseScale: size, size, pad, saddleSize: sig, measure, height: MODEL.top * size, dims: D });
  fig.scale.setScalar(size);

  const _p = V(), _h = V(), _q = new T.Quaternion(), _q2 = new T.Quaternion(), _q3 = new T.Quaternion(), _e = new T.Euler(), DOWN = V(0, -1, 0), XA = V(1, 0, 0), joints0 = JOINT(D);
  /** Lay the horse as a ridePath state says: the body over its joints, every leg from its joint to its hoof. */
  fig.pose = st => {
    if (st.size !== undefined && Math.abs(st.size - size) > 1e-9) throw new Error(`cineRide: horse "${name}" is size ${size} and was given a route of size ${st.size} (make its route with ridePath(keys, { horse }))`);
    fig.visible = true; fig.userData.ride = st; fig.userData.gait = { legL: 0, legR: 0, ride: true };     // (the people's motion check does not judge four legs; auditRide does)
    const k = size, G = st.G;
    fig.position.set(st.x, G, st.z); fig.rotation.set(0, st.yaw, 0); fig.scale.setScalar(k);
    // the hips' joint line at its height; the body pitched about it; the whole leaned about the ground into a turn
    const hh = (st.Hh - G) / k, cr = Math.cos(st.roll), sr = Math.sin(st.roll);
    body.rotation.set(st.pitch, 0, st.roll);
    _p.set(0, 0, D.hz).applyEuler(body.rotation);
    body.position.set(-hh * sr - _p.x, hh * cr - _p.y, D.hz - _p.z);
    // the model's own neck, head, ears and tail (its +z is forward: a turn about x by a positive angle lowers what points forward)
    neck.rotation.set(NECK0 + (st.neck - .72), st.headYaw * .5, 0); skull.rotation.set(SKULL0 + (st.headDown - .56) - (st.neck - .72) * .6, st.headYaw * .5, 0);
    ears.forEach((e, i) => e.rotation.set(-st.ears[i], 0, (i ? 1 : -1) * .1 * st.ears[i]));
    tail.rotation.set(st.tail[0], 0, -st.tailSide);   // (the model rests its tail turned 20 degrees forward, into the rump: a film's hangs 11 degrees back and streams)
    fig.updateMatrixWorld(true);
    const bodyInv = _q3.copy(body.quaternion).invert();
    st.hooves.forEach((hf, i) => {
      const L = legs[i], fore = L.fore, a = D.upper, b = D.lower;
      // the fetlock: over the sole by the hoof's height (a carried or pawing hoof hangs from it)
      let target;
      if (hf.pawed) { const tuck = V(joints0[i][0] * .9, -.26 - .07 * Math.sin(st.t * 7 + i * 2.4) * hf.pawed, joints0[i][1] - .34 + .06 * Math.cos(st.t * 7 + i * 2.4)); const home = body.worldToLocal(_p.set(hf.p[0], hf.p[1] + D.hoof * k, hf.p[2]).clone()); target = home.lerp(tuck, ease(hf.pawed)); }
      else target = body.worldToLocal(_p.set(hf.p[0], hf.p[1] + D.hoof * k, hf.p[2]).clone());
      // a leg that bears weight is straight: what the body is lower than the leg is long goes up into the barrel (the
      // shoulder blade slides); a carried leg folds at the knee or the hock instead
      // (a leg that bears weight points from its hoof at the barrel's middle over its joint, and its top is in the barrel: the
      //  model's leg top already sits 0.1 inside it. A carried leg hangs from the model's own pivot and folds.)
      const home = _h.set(joints0[i][0], 0, joints0[i][1]), tele = hf.pawed ? 0 : hf.planted ? 1 : hf.u < .2 ? 1 - ease(hf.u / .2) : hf.u > .8 ? ease((hf.u - .8) / .2) : 0;
      if (tele > 0) { const up = _p.set(joints0[i][0], D.pivot, joints0[i][1]).sub(target).normalize(); L.g.position.copy(target).addScaledVector(up, (a + b) * .999).lerp(home, 1 - tele); } else L.g.position.copy(home);
      const v = target.sub(L.g.position), dist = clamp(v.length(), Math.abs(a - b) + .02, (a + b) * .999); v.normalize();
      const alpha = Math.acos(clamp((a * a + dist * dist - b * b) / (2 * a * dist), -1, 1)), bend = PI - Math.acos(clamp((a * a + b * b - dist * dist) / (2 * a * b), -1, 1));
      // the knee points forward and the cannon folds back under it; the hock points back and the cannon folds forward
      L.g.quaternion.setFromUnitVectors(DOWN, v).multiply(_q.setFromAxisAngle(XA, fore ? alpha : -alpha));
      L.low.rotation.set(fore ? -bend : bend, 0, 0);
      // the hoof is flat on the ground while it bears weight; carried, it hangs with the toe down
      const flat = _q.copy(L.g.quaternion).multiply(_q2.setFromEuler(_e.set(L.low.rotation.x, 0, 0))).invert().multiply(bodyInv);
      const hang = hf.planted ? 0 : Math.sin(PI * hf.u) ** .7;
      L.hoof.quaternion.identity().slerp(flat, 1 - .65 * hang); if (!hf.planted) L.hoof.quaternion.multiply(_q2.setFromAxisAngle(XA, -.5 * hang));
    });
    fig.updateMatrixWorld(true);
    restTack();
    { const w = seat.getWorldPosition(_p); fig.userData.seatX = w.x; fig.userData.seatY = w.y; fig.userData.seatZ = w.z; fig.userData.seatPitch = st.pitch; }   // (what film/scripts/check-film-horses.mjs has always read)
  };
  const lay = (m, a, b) => { const A = fig.worldToLocal(a.clone()), B = fig.worldToLocal(b.clone()), d = B.clone().sub(A), len = d.length(); m.position.copy(A).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(V(0, 0, 1), d.normalize()); m.scale.set(1, 1, Math.max(.01, len)); m.updateMatrixWorld(true); };
  const W = o => o.getWorldPosition(V());
  const hang = (i, at) => { const s = stirrups[i]; s.position.copy(fig.worldToLocal(at.clone())); s.quaternion.copy(body.quaternion); s.updateMatrixWorld(true); lay(leathers[i], W(flap[i]), at.clone().add(V(0, .1 * fig.scale.y, 0))); };
  /** With nobody in the saddle: the reins knotted on the withers, the stirrups hanging by the flaps. */
  function restTack() { if (!tack) return; fig.userData.reinEnds = [W(knot), W(knot)]; reins.forEach((r, i) => lay(r, W(bits[i]), fig.userData.reinEnds[i])); stirrups.forEach((s, i) => hang(i, W(flap[i]).add(V(0, -.36 * fig.scale.y, 0)))); }
  /** The reins from the bits to two points in the world (a rider's fists, or horse.knotWorld()); the stirrups under two feet. */
  fig.setTack = ({ reinEnds = null, feet = null } = {}) => {
    if (!tack) return;
    if (reinEnds) { fig.userData.reinEnds = reinEnds.map(p => p.clone()); reins.forEach((r, i) => lay(r, W(bits[i]), reinEnds[i])); }
    if (feet) stirrups.forEach((s, i) => hang(i, feet[i]));
  };
  fig.seatWorld = () => W(seat); fig.bitWorld = i => W(bits[i]); fig.knotWorld = () => W(knot);
  /** Where a stirrup hangs with nobody's foot in it (0 the horse's left, 1 its right). */
  fig.restStirrup = i => W(flap[i]).add(V(0, -.36 * fig.scale.y, 0));
  /** Where each sole is, as drawn (the middle of the hoof's underside), and whether the state says it bears weight. */
  fig.soles = () => legs.map((L, i) => ({ p: L.hoof.localToWorld(V(0, -D.hoof, -.005)), planted: !!fig.userData.ride?.hooves[i].planted, slide: !!fig.userData.ride?.hooves[i].slide, leg: LEGS[i] }));
  /** The solid parts a rider, a bow or an arrow must stay out of: [{ name, part (Object3D), min, max }] in the part's own frame (the model's own boxes). */
  fig.solids = () => [{ name: 'barrel', part: torso, min: [-.3125, -.3125, -.6875], max: [.3125, .3125, .6875] }, { name: 'neck', part: neckBox, min: [-.125, -.35, -.19], max: [.125, .35, .19] }, { name: 'head', part: skull, min: [-.155, -.155, -.125], max: [.155, .155, .6] }];
  fig.poseFn = (f, q) => { if (q.ride) fig.pose(q.ride); };
  fig.pose(standState(size));
  // (the measures as the standing horse is drawn: its barrel's top and bottom and the saddle's top over the ground)
  Object.assign(measure, { barrelTop: torso.localToWorld(V(0, .3125, 0)).y, belly: torso.localToWorld(V(0, -.3125, 0)).y, back: seat.getWorldPosition(V()).y });
  return fig;
}

/** A horse standing square at the origin (what a new horse is posed as, and what a stable scene can use). */
export function standState(size = HORSE_SIZE, { x = 0, z = 0, yaw = 0, G = 0 } = {}) {
  const D = HORSE, hooves = JOINT(D).map(([jx, jz]) => { const [px, pz] = toWorld(x, z, yaw, jx * size, jz * size); return { p: [px, G, pz], planted: true, u: 0 }; });
  return { t: 0, x, z, yaw, G, v: 0, acc: 0, turn: 0, phase: 0, gait: gaitAt(0), hooves, legs: hooves, air: 0, rear: 0, Hf: G + D.stand * size, Hh: G + D.stand * size, pitch: 0, roll: 0, size, neck: .72, headDown: .56, ears: [.12, .12], tail: [.2, -.2, -.12], tailSide: 0, mane: [.06, .06, .06], headYaw: 0, D: HORSE };
}

// ------------------------------------------------------------------ the seat a rider's legs can take on a horse of a size
/** The cast kit's rider (brokenCastGemini4.js person()): legs 0.75 m in two halves, 0.24 thick, hips 0.25 apart; his hips sit 0.1 over a saddle's top. */
export const CAST_RIDER = { scale: 1, legLen: .75, legJoint: .5, hipX: .125, legHalf: .12, gap: .1 };
/**
 * What a seat may be (metres and degrees): the thigh out from the hip 8 degrees under level and 12-29 degrees forward
 * (round 01's seat: 29), the shin out from the vertical by no more than 30 degrees, a pad under the saddle no higher than
 * 0.25 m; a leg's side may press 4 cm into the horse (a boot against the barrel), a thigh 6 cm into the saddle.
 */
export const SEAT = { thighDown: 8, thighFwd: [12, 29], shinOut: 30, padMax: .25, press: .04, sink: .06 };
const legsOf = rider => { if (!rider || rider === CAST_RIDER) return { ...CAST_RIDER }; const s = rider.baseScale ?? rider.scale ?? 1, leg = rider.spec?.leg?.size ?? [.24, rider.legLen ?? .75, .24];
  return { scale: s, legLen: rider.legLen ?? leg[1], legJoint: rider.legJoint ?? .5, hipX: Math.abs(rider.legL?.position?.x ?? .125), legHalf: leg[0] / 2, gap: .1 }; };
const _plans = new Map();
/**
 * The seat a rider's legs can take on a horse of `size`, worked from the barrel's width, the saddle and his own legs
 * (nothing typed for one size). In metres in the horse's own frame: lateral from its middle line, up from the top of its
 * barrel, forward from the middle of the saddle.
 *   The thigh goes out from the hip; where the knee cannot get past the barrel's edge (a barrel wider than his thigh
 *   reaches) the shin hangs out from the vertical just enough that its side clears that edge, and if that is more than
 *   30 degrees the saddle is raised on a pad until it is not. Over 0.25 m of pad the horse is too wide for him: it throws.
 * seatPlan(size, rider = CAST_RIDER, { pad }) -> { size, saddle (the saddle's size), pad, seatOver (the saddle's top over
 *   the barrel's), hips, knee, ankle ([lateral, up, forward] of the left leg: the right is the mirror), thighFwd, shinOut
 *   (degrees), kneeBend (degrees), clear (the shin's side to the barrel's edge, m: under 0 it presses in) }
 */
export function seatPlan(size, rider = CAST_RIDER, { pad = null } = {}) {
  const L = legsOf(rider), key = `${size}|${pad}|${L.scale}|${L.legLen}|${L.legJoint}|${L.hipX}|${L.legHalf}`;
  if (_plans.has(key)) return _plans.get(key);
  const s = L.scale, a = L.legLen * L.legJoint * s, b = L.legLen * (1 - L.legJoint) * s, hx = L.hipX * s, r = L.legHalf * s, gap = L.gap * s;
  const W = MODEL.barrelHalf * size, sig = Math.min(size, SADDLE_SIZE), Sw = MODEL.seatHalf * sig, over0 = (MODEL.seatTop - MODEL.barrelTop) * sig, D2R = PI / 180, phi = SEAT.thighDown * D2R;
  let best = null;
  for (const p of pad !== null ? [pad] : Array.from({ length: Math.round(SEAT.padMax / .005) + 1 }, (_, i) => i * .005)) for (let f = SEAT.thighFwd[1]; f >= SEAT.thighFwd[0]; f--) {
    const psi = f * D2R, ul = Math.cos(phi) * Math.cos(psi), uf = Math.cos(phi) * Math.sin(psi), hs = over0 + p, hipY = hs + gap;
    const xk = hx + a * ul, yk = hipY - a * Math.sin(phi), zk = a * uf;
    if (xk > Sw && gap - (Sw - hx) * Math.tan(phi) / Math.cos(psi) < r - SEAT.sink) continue;              // the thigh would sink into the saddle's edge
    const c = r - SEAT.press, d = W - xk; let th = 0;
    if (d > -c) { const R = Math.hypot(yk, d); if (c > R) continue; th = Math.max(0, Math.atan2(d, yk) + Math.asin(c / R)); }
    const deg = th / D2R; if (deg > SEAT.shinOut + (pad !== null ? 6 : 0)) continue;
    const cost = (deg / SEAT.shinOut) ** 2 + .8 * p / SEAT.padMax + .3 * (SEAT.thighFwd[1] - f) / (SEAT.thighFwd[1] - SEAT.thighFwd[0]);
    if (!best || cost < best.cost - 1e-9) { const back = 5 * D2R, ankle = [xk + b * Math.sin(th) * Math.cos(back), yk - b * Math.cos(th) * Math.cos(back), zk - b * Math.sin(back)];
      const dh = Math.hypot(ankle[0] - hx, ankle[1] - hipY, ankle[2]), bend = 180 - Math.acos(clamp((a * a + b * b - dh * dh) / (2 * a * b), -1, 1)) / D2R;
      best = { cost, size, saddle: sig, pad: p, seatOver: hs, hips: [hx, hipY, 0], knee: [xk, yk, zk], ankle, thighFwd: f, shinOut: +deg.toFixed(2), kneeBend: +bend.toFixed(1), clear: +(Math.min(d < -c ? 1 : yk * Math.sin(th) - d * Math.cos(th) - r, 1)).toFixed(4) }; }
  }
  if (!best) throw new Error(`cineRide.seatPlan: a rider whose legs are ${(L.legLen * s).toFixed(2)} m cannot sit a horse of size ${size}: his shins cannot hang clear of a barrel ${(2 * W).toFixed(2)} m wide${pad !== null ? ` on a pad of ${pad.toFixed(2)} m` : ` on a pad of up to ${SEAT.padMax} m`} (SEAT, SIZE_RANGE)`);
  delete best.cost; _plans.set(key, best); return best;
}
/**
 * The heights and lengths a lens needs of a horse and (optionally) a rider seated on it, standing, in metres over the
 * ground: { length, width, top (the ears), back (the saddle's top), belly, barrelTop, hips, chest, eyes, head (the top of
 * his head), knee, foot } (the rider's from seatPlan and his proportions). A lens frames a mount of any size from these.
 */
export function mountMeasure(horse, rider = CAST_RIDER) {
  const m = horse.measure, P = seatPlan(horse.size, rider, { pad: horse.pad }), s = legsOf(rider).scale, g = m.barrelTop;
  return { ...m, hips: g + P.hips[1], chest: g + P.hips[1] + .45 * s, shoulders: g + P.hips[1] + .72 * s, eyes: g + P.hips[1] + 1.1 * s, head: g + P.hips[1] + 1.4 * s, knee: g + P.knee[1], foot: g + P.ankle[1] - .1 * s, seat: P };
}
/**
 * How far two horses' middle lines must be apart for them to pass each other at a gallop with their riders' feet and
 * stirrups clear (m): half of each horse's barrel and its rider's stirrup out from it, and a hand between (`room`, 0.25
 * of the smaller horse's width). A blow from the saddle is struck across this lane, never inside it.
 */
export function passLane(a, b, { riderA = CAST_RIDER, riderB = CAST_RIDER, room = .25 } = {}) {
  const half = (h, r) => { const P = seatPlan(h.size, r, { pad: h.pad }); return Math.max(MODEL.barrelHalf * h.size, P.ankle[0] + .14 * legsOf(r).scale); };
  return half(a, riderA) + half(b, riderB) + room * MODEL.width * Math.min(a.size, b.size);
}

// ------------------------------------------------------------------ the rider
/**
 * The pose keys of a rider on a posed horse (for a rigged figure of ironFigure.js): the hips on the saddle, the body
 * leaning with the horse into a turn, the legs round the barrel with the feet at the stirrups (solved from the hip to
 * the stirrup, so they are right when the horse pitches, rears or the rider rises), the upper body by the gait.
 *   style: 'seat' (sits: the walk, the canter, the gallop as the reference rides it), 'rise' (rises to the trot once
 *          a stride), 'steady' (stands a little in the stirrups so the horse moves under a still upper body: an aim),
 *          or null: by the gait (rise at the trot, seat otherwise)
 *   hands: 'reins' (a rein in each fist), 'left' (both in the left fist: the right hand has a weapon), 'none' (both
 *          hands busy: the reins lie knotted on the neck)
 *   look: a world point the head turns to; extra: pose keys laid over (twist, headYaw, an arm)
 * Returns pose keys { x, y, z, yaw, roll, lean, legL, legR, kneeL, kneeR, legLz, legRz, ikL?, ikR?, ride: true, ... }
 * plus `_seat` (what finishSeat needs). Pose the figure with them, then call finishSeat(horse, rider, q).
 */
export function seatRider(horse, rider, st, { style = null, steady: steadyK = style === 'steady' ? 1 : 0, hands = 'reins', extra = {}, path = null } = {}) {
  const k = horse.size, s = rider.baseScale ?? 1, D = HORSE, g = st.gait, w = g.w;
  horse.updateMatrixWorld(true);
  const seatW = horse.seatWorld(), bq = horse.body.getWorldQuaternion(new T.Quaternion()), up = V(0, 1, 0).applyQuaternion(bq), fwd = V(0, 0, -1).applyQuaternion(bq), right = V(1, 0, 0).applyQuaternion(bq);
  const mode = steadyK > .02 ? 'steady' : style && style !== 'steady' ? style : w.trot > .6 ? 'rise' : 'seat';
  // how far the hips are over the saddle's top: sitting, the thighs' underside is on it
  let gap = .1 * s, steady = null;
  if (mode === 'rise' || (steadyK > 0 && w.trot > .6)) gap += (1 - steadyK) * .075 * s * w.trot * (.5 - .5 * Math.cos(2 * PI * (st.phase - g.land[1]) + .6));
  if (steadyK > 0 && path) { // the hips ride six tenths of the way up to where the saddle is highest in this stride: the legs take the rest, and the hips never go under the saddle
    let high = -Infinity; const n = 10; for (let i = 0; i < n; i++) { const c = path.core(st.t + (i / n - .5) * g.T); high = Math.max(high, lerp(c.Hh, c.Hf, .48)); }
    const now = lerp(st.Hh, st.Hf, .48); steady = Math.max(0, high - now) * .6; gap += steadyK * (steady + .03 * s);
  }
  const pc = st.pace ?? paceOf(st.size ?? HORSE_SIZE), brake = clamp(-st.acc / pc / 9), push = clamp(st.acc / pc / 9), rear = ease(st.rear ?? 0);
  // the hips sit square on the saddle (they turn and lean with the horse); the back stays near upright when the horse rears
  const lean = (.04 * (w.stand + w.walk) + .1 * w.trot + .16 * w.canter + .3 * w.gallop) + .12 * push - .34 * brake - .08 * (st.legs?.[2]?.slide ? 1 : 0) + .05 * rear + (extra.lean ?? 0) - .1 * w.gallop * steadyK;
  const hipsW = seatW.clone().addScaledVector(up, gap);
  const rollQ = new T.Quaternion().setFromEuler(new T.Euler(0, st.yaw, st.roll, 'YXZ')), rUp = V(0, 1, 0).applyQuaternion(rollQ);
  const L = rider.legLen * s, root = hipsW.clone().addScaledVector(rUp, -(rider.legLen + (rider.spec?.hipLift ?? 0)) * s);
  // the legs: from each hip to the ankle the seat plan puts at the stirrup, the knee where the plan has it (seatPlan: out
  // and forward over the barrel, the shin hanging clear of the barrel's edge on a horse of any size)
  const a = L * (rider.legJoint ?? .5), b = L - a, inv = rollQ.clone().invert(), gapX = Math.abs(rider.legL.position.x) * s;
  const plan = seatPlan(horse.size, rider, { pad: horse.pad }), mesh = horse.model.mesh, inMesh = (p, side) => mesh.localToWorld(V(-side * p[0] / k, MODEL.barrelTop + p[1] / k, -.08 + p[2] / k));
  const legs = {};
  for (const [side, key] of [[-1, 'L'], [1, 'R']]) {
    const hip = hipsW.clone().addScaledVector(V(1, 0, 0).applyQuaternion(rollQ), side * gapX);
    const ankle = inMesh(plan.ankle, side).addScaledVector(fwd, .034 * s * Math.sin(2 * PI * st.phase + 1) * (w.gallop + w.canter)), kneeAt = inMesh(plan.knee, side);
    const v = ankle.clone().sub(hip).applyQuaternion(inv), d = clamp(v.length(), Math.abs(a - b) + .02, (a + b) * .995), dir = v.clone().normalize();
    // the knee: on the circle both pieces reach, on the side the plan's knee is
    const along = (a * a + d * d - b * b) / (2 * d), rad = Math.sqrt(Math.max(0, a * a - along * along));
    const pole = kneeAt.sub(hip).applyQuaternion(inv).normalize(), perp = pole.clone().addScaledVector(dir, -pole.dot(dir)).normalize();
    const knee = dir.clone().multiplyScalar(along).addScaledVector(perp, rad), d1 = knee.clone().divideScalar(a);
    const beta = Math.asin(clamp(d1.x, -1, 1)), alpha = Math.atan2(-d1.z, -d1.y);
    const d2 = dir.clone().multiplyScalar(d).sub(knee).divideScalar(b).applyQuaternion(new T.Quaternion().setFromEuler(new T.Euler(alpha, 0, beta, 'XYZ')).invert());
    legs['leg' + key] = alpha; legs['leg' + key + 'z'] = beta; legs['knee' + key] = Math.atan2(d2.z, -d2.y); legs['_shin' + key] = Math.asin(clamp(d2.x, -1, 1));
  }
  // the fists on the reins: low in front of the belly, over the pommel, and they give to the mouth
  // (where a rider's fists are is his, not the horse's: 0.34 m over the saddle and 0.40 ahead of its middle for the cast's rider, on any horse)
  const u = SADDLE_SIZE * s, give = (st.neck - .84) * .1 * u, hand = (x, y = .3, z = -.36) => seatW.clone().addScaledVector(right, x * u).addScaledVector(up, y * u).addScaledVector(fwd, (-z + give) * u);
  const q = { x: root.x, y: root.y, z: root.z, yaw: st.yaw, roll: st.roll, phase: 0, stride: 0, ride: true, ...legs, lean, spine: -lean * .25 + .1 * brake, headPitch: lean * .7 + .16 * rear, ...extra, lean };
  let reinEnds;
  if (hands === 'reins') { const l = hand(-.12), r = hand(.12); q.ikL = l.toArray(); q.ikR = r.toArray(); reinEnds = ['L', 'R']; }
  else if (hands === 'left') { const l = hand(-.03, .33, -.38); q.ikL = l.toArray(); reinEnds = ['L', 'L']; }
  else if (hands === 'knot' || hands === 'knotR') { q.ikR = horse.knotWorld().addScaledVector(up, .03 * s).toArray(); reinEnds = [null, null]; }   // the reins knotted on the neck, a hand on the knot (a horse-archer's)
  else reinEnds = [null, null];
  // (both hands busy and nothing said of the arms: they carry what they hold up before him, the fists over the thighs, not hanging down through them)
  if (hands === 'none') { if (q.armL === undefined && q.ikL === undefined) { q.armL = [.5, -.3]; q.elbowL = 1.2; } if (q.armR === undefined && q.ikR === undefined) { q.armR = [.45, .28]; q.elbowR = 1.05; } }
  q._seat = { reinEnds, mode, gap, hipsW, steady };
  return q;
}
/** After the rider is posed with seatRider's keys: the shins hang down the horse's sides, the stirrups go under the feet and the reins to the fists (or the knot). */
export function finishSeat(horse, rider, q) {
  rider.shinL.rotation.z = q._shinL ?? 0; rider.shinR.rotation.z = q._shinR ?? 0; rider.updateMatrixWorld(true);
  const s = rider.baseScale ?? 1, low = (rider.legLen ?? .75) * (1 - (rider.legJoint ?? .5));
  const feet = ['shinL', 'shinR'].map(kk => rider[kk].localToWorld(V(0, -low - .0, -.02)));
  const ends = q._seat.reinEnds.map(h => (h ? rider['hand' + h].getWorldPosition(V()) : horse.knotWorld()));
  horse.setTack({ reinEnds: ends, feet });
  rider.userData.mount = horse; rider.userData.seat = { mode: q._seat.mode, hands: q._seat.reinEnds, gap: q._seat.gap }; rider.userData.onoff = null;
}

/**
 * A horse and its rider as one thing a scene can direct. pose(q): however this film poses the rider with pose keys.
 *   mount.ride(state, { hands, style, steady, extra, path })   the horse laid, the rider seated on it, the tack on them
 *   mount.keys(state, o)   only the rider's seat keys (the horse must be posed): the `body` an archer's solver takes
 *   mount.put(q)           pose the rider with keys and finish the seat (what cineArchery.createArcher's `pose` calls)
 */
export function createMount(horse, rider, pose) {
  const m = { horse, rider };
  m.keys = (st, o = {}) => seatRider(horse, rider, st, o);
  m.put = q => { pose(q); if (q._seat) finishSeat(horse, rider, q); };
  m.ride = (st, o = {}) => { horse.pose(st); const q = m.keys(st, o); m.put(q); return q; };
  return m;
}

// ------------------------------------------------------------------ getting on and off
// The user, 2026-11-27: "add getting on and off the horse to the horse riding test". The trailer shows neither (read at
// 2 frames a second over its whole length, and frame by frame where it rides): these are judged by a real mount, about
// 2-3 s from the foot in the stirrup to seated, and a real dismount, the leg over, down the near side, the knees giving.
// Both work from the same measures as the seat (a horse of any size, a rider's own legs), and say when a horse is too
// tall to be climbed without a step.
/** How a man of the cast's legs gets up: his foot goes 0.7 m up into a stirrup let down for it (times his legs / 0.75); his arms lift him 0.6 m more at most. */
export const MOUNT = { footUp: .7, arms: .6 };
/** The leg from a hip to an ankle (world points), the knee toward a pole point; inv turns world into the body's own frame (seatRider's solver). */
function legKeys(hip, ankle, polePoint, inv, a, b) {
  const v = ankle.clone().sub(hip).applyQuaternion(inv), d = clamp(v.length(), Math.abs(a - b) + .02, (a + b) * .995), dir = v.clone().normalize();
  const along = (a * a + d * d - b * b) / (2 * d), rad = Math.sqrt(Math.max(0, a * a - along * along));
  const pole = polePoint.clone().sub(hip).applyQuaternion(inv), perp = pole.addScaledVector(dir, -pole.dot(dir)); if (perp.lengthSq() < 1e-8) perp.set(0, 0, -1); perp.normalize();
  const knee = dir.clone().multiplyScalar(along).addScaledVector(perp, rad), d1 = knee.clone().divideScalar(a);
  const beta = Math.asin(clamp(d1.x, -1, 1)), alpha = Math.atan2(-d1.z, -d1.y);
  const d2 = dir.clone().multiplyScalar(d).sub(knee).divideScalar(b).applyQuaternion(new T.Quaternion().setFromEuler(new T.Euler(alpha, 0, beta, 'XYZ')).invert());
  return { leg: alpha, legz: beta, knee: Math.atan2(d2.z, -d2.y), shin: Math.asin(clamp(d2.x, -1, 1)), reach: v.length() / (a + b) };
}
/**
 * What it takes a rider to get onto, and off, a horse of this size (metres over the ground under him):
 *   { saddle (its top), stirrup (the near one let down to where his foot goes), standIn (his hips standing in it),
 *     top (his hips just over the saddle, to swing the leg over), lift (what his arms must do between), drop (how far
 *     his soles are over the ground when he hangs from the saddle on straight arms, getting off: he lets go and lands) }
 * step: the height of a block or a bank he mounts from. Throws, unless { climb: false }, when his arms would have to
 * lift him more than MOUNT.arms: "needs a step of ... m".
 */
export function mountPlan(horse, rider = CAST_RIDER, { step = 0, climb = true } = {}) {
  const L = legsOf(rider), s = L.scale, leg = L.legLen * s, arm = ((rider.armLen ?? .75) + .06) * s, Hs = horse.measure.back;
  const stirrup = step + MOUNT.footUp * leg / .75, standIn = stirrup + .055 * s + leg * .98, top = Hs + .05 * s, lift = top - standIn;
  if (climb && lift > MOUNT.arms * s + 1e-9) throw new Error(`cineRide.mountPlan: a rider whose legs are ${leg.toFixed(2)} m cannot climb onto a horse of size ${horse.size} (its saddle ${Hs.toFixed(2)} m up) from the ground: his arms would lift him ${lift.toFixed(2)} m; he needs a step of ${(lift - MOUNT.arms * s).toFixed(2)} m or more (getOn's step)`);
  return { saddle: Hs, stirrup, standIn, top, lift: Math.max(0, lift), drop: Math.max(0, Hs - arm - .72 * s - leg - .05 * s), step };
}
const span = (t, a, b) => clamp((t - a) / (b - a)), UP = () => V(0, 1, 0);
/** Where things are on a standing horse for a rider on its `side` (world): the seat, the way it faces, its near side, the saddle's front, middle and back, the near stirrup let down, the croup. */
function sideOf(horse, side, plan, G) {
  horse.updateMatrixWorld(true);
  const bq = horse.body.getWorldQuaternion(new T.Quaternion()), fwd = V(0, 0, -1).applyQuaternion(bq).setY(0).normalize(), right = V(1, 0, 0).applyQuaternion(bq).setY(0).normalize();
  const near = right.clone().multiplyScalar(side === 'R' ? 1 : -1), seat = horse.seatWorld(), sig = horse.saddleSize ?? SADDLE_SIZE, W = horse.measure.barrelHalf;
  const at = (f, n, y) => seat.clone().addScaledVector(fwd, f).addScaledVector(near, n).setY(y);
  return { fwd, right, near, seat, W, sig, pommel: at(.24 * sig, .1, seat.y + .03), middle: at(0, .36 * sig, seat.y - .03), cantle: at(-.27 * sig, .1, seat.y + .03), farPommel: at(.24 * sig, -.1, seat.y + .03),
    stirrup: at(.05 * sig, W + .1, G + plan.stirrup), croup: at(-.3 * sig - .3 * horse.size, 0, horse.measure.barrelTop + .32), withers: at(.55 * horse.size, W + .06, 0) };
}
/** Pose keys of a rider with his hips at H, turned to yaw, his legs to two ankles (each knee toward its pole). */
function bodyKeys(rider, H, yaw, ankles, poles, extra = {}) {
  const s = rider.baseScale ?? 1, L = rider.legLen * s, a = L * (rider.legJoint ?? .5), b = L - a, q0 = new T.Quaternion().setFromEuler(new T.Euler(0, yaw, 0, 'YXZ')), inv = q0.clone().invert(), rx = V(1, 0, 0).applyQuaternion(q0), gapX = Math.abs(rider.legL.position.x) * s;
  const root = H.clone().addScaledVector(UP(), -(rider.legLen + (rider.spec?.hipLift ?? 0)) * s), q = { x: root.x, y: root.y, z: root.z, yaw, roll: 0, phase: 0, stride: 0, ...extra };
  for (const [side, key, i] of [[-1, 'L', 0], [1, 'R', 1]]) { const hip = H.clone().addScaledVector(rx, side * gapX), k = legKeys(hip, ankles[i], poles[i], inv, a, b); q['leg' + key] = k.leg; q['leg' + key + 'z'] = k.legz; q['knee' + key] = k.knee; q['_shin' + key] = k.shin; q['_reach' + key] = k.reach; }
  return q;
}
/** A curve from a through m (at its middle) to b. */
const via = (a, m, b, u) => { const c = m.clone().multiplyScalar(2).sub(a.clone().add(b).multiplyScalar(.5)); return a.clone().multiplyScalar((1 - u) ** 2).addScaledVector(c, 2 * u * (1 - u)).addScaledVector(b, u * u); };
/** The ankle of the riding seat on this horse (world): its near side's (true) or its far side's. */
function seatAnkle(horse, P, side, nearSide) { const m = horse.model.mesh, k = horse.size, sx = (side === 'R') === nearSide ? -1 : 1; return m.localToWorld(V(sx * P.ankle[0] / k, MODEL.barrelTop + P.ankle[1] / k, -.08 + P.ankle[2] / k)); }
const yawTo = (dx, dz) => headingOf(dx, dz);
/** A point no farther than r from p (toward it from p, if it is). */
const reachOf = (p, to, r) => { const d = to.clone().sub(p), n = d.length(); return n > r ? p.clone().addScaledVector(d, r / n) : to; };
/**
 * A man on foot gets onto a standing horse from its near (left) side (`path`: the horse's route, standing still while he
 * mounts). getOn(horse, rider, path, { at, step, groundAt }) -> fn(t): pose keys at t from `at` (he stands at the horse's
 * near shoulder, fn.spot, turned fn.yaw: walk him there with a route of cineGait.js that ends at `at`) until he is
 * seated (null after fn.seated: ride him then). Frames: his hands to the saddle's front and its near side (8), his near
 * foot up into the stirrup let down for it (8), a crouch on the other leg (6), the spring off it that stands him in the
 * stirrup (10), his arms lift him over the saddle, the stirrup coming up with his foot (6-20, by how far:
 * mountPlan.lift), the far leg back over the croup as he turns to face the way the horse faces (14), down into the
 * saddle, the far foot to its stirrup and the reins gathered (8).
 *   fn.horse(st, t): the horse's state with his weight on it (a dip and a lean toward him, the head up, an ear back to
 *   him); fn.finish(q): after posing him, the shins, the stirrups and the reins; fn.arrive, fn.foot, fn.seated (s).
 */
export function getOn(horse, rider, path, { at, side = 'L', step = 0, groundAt = () => 0 } = {}) {
  if (side !== 'L') throw new Error('cineRide.getOn: from the near (left) side only, so far');
  const s = rider.baseScale ?? 1, leg = rider.legLen * s, F = 1 / FPS, plan = mountPlan(horse, rider, { step }), P = seatPlan(horse.size, rider, { pad: horse.pad }), gx = Math.abs(rider.legL.position.x) * s;
  const st0 = path.at(at); horse.pose(st0); const G = groundAt(st0.x, st0.z) + step, Gw = G - step, K0 = sideOf(horse, side, plan, Gw);   // (the plan's heights are over the ground: Gw)
  const spot = K0.seat.clone().addScaledVector(K0.near, K0.W + .3 * s).addScaledVector(K0.fwd, .2 * s).setY(G);
  // (he faces the horse's tail, a little in toward it, as a rider mounts: his knees bend along its side, never into it)
  const face = K0.fwd.clone().negate().multiplyScalar(Math.cos(.5)).addScaledVector(K0.near, -Math.sin(.5)), yaw0 = yawTo(face.x, face.z), yawSq = yawTo(-K0.near.x, -K0.near.z), yawRide = st0.yaw;
  const f = { hands: 8, foot: 16, crouch: 22, spring: 32 }; f.press = f.spring + Math.round(8 + 14 * plan.lift / (MOUNT.arms * s)); f.swing = f.press + 16; f.seat = f.swing + 10;   // (2-2.5 s from the foot in the stirrup to seated: a real mount's)
  const tf = k => at + f[k] * F;
  const fn = t => {
    if (t < at || t >= tf('seat')) return null;
    const st = fn.horse(path.at(t), t); horse.pose(st); const K = sideOf(horse, side, plan, G - step), seatKeys = seatRider(horse, rider, st, { hands: 'reins' });
    const uH = ease(span(t, at, tf('hands'))), uF = ease(span(t, tf('hands'), tf('foot'))), uC = ease(span(t, tf('foot'), tf('crouch'))), uS = span(t, tf('crouch'), tf('spring')), uP = ease(span(t, tf('spring'), tf('press'))), uW = span(t, tf('press'), tf('swing')), uE = ease(span(t, tf('swing'), tf('seat')));
    const nearIn = K.stirrup.clone().setY(K.stirrup.y + .055 * s), farA = seatAnkle(horse, P, side, false), nearA = seatAnkle(horse, P, side, true);
    const hipsIn = nearIn.clone().addScaledVector(K.near, .02).addScaledVector(K.fwd, -.04).setY((Gw + plan.standIn)), hipsTop = K.seat.clone().addScaledVector(K.near, K.sig * MODEL.seatHalf + .14 * s).setY((Gw + plan.top)), hipsSeat = seatKeys._seat.hipsW;
    const r0 = V(1, 0, 0).applyQuaternion(new T.Quaternion().setFromEuler(new T.Euler(0, yaw0, 0, 'YXZ'))), groundFoot = k => spot.clone().addScaledVector(r0, k * gx).setY(G + .055 * s);
    const hang = k => spot.clone().addScaledVector(r0, k * .37 * s).setY(G + leg + .72 * s - .78 * s);
    let H, yaw, lean, aL, aR, hL, hR, poleR = null, phase;
    // hands: the near one to the saddle's front (the reins in it), the other to its near side, then back to the cantle as the arms lift him, then over to the far side of the front as the leg comes over
    hL = hang(-1).lerp(K.pommel, uH); hR = hang(1).lerp(K.middle, uH);
    if (t >= tf('spring')) hR = K.middle.clone().lerp(K.cantle, uP);
    if (t >= tf('press')) { const k = ease(span(uW, .05, .4)); hR = K.cantle.clone().lerp(K.farPommel, k); hR.y += .12 * Math.sin(PI * k); }
    if (t >= tf('swing')) { hL = K.pommel.clone().lerp(V(...seatKeys.ikL), uE); hR = K.farPommel.clone().lerp(V(...seatKeys.ikR), uE); }
    if (t < tf('spring')) {
      // standing; his near foot up into the stirrup; a crouch on the far leg (the anticipation); the spring off it
      const stand = spot.clone().setY(G + leg - .11 * s * uC);
      H = stand.lerp(hipsIn, ease(uS)); yaw = yaw0; lean = .1 * uH + .12 * uC - .08 * ease(uS);
      aL = t < tf('hands') ? groundFoot(-1) : t < tf('foot') ? via(groundFoot(-1), groundFoot(-1).lerp(nearIn, .5).setY(G + .55 * (plan.stirrup - step) + .2), nearIn, uF) : nearIn;
      const off = H.y - leg * .97 > G + .055 * s;                                    // his far foot leaves the ground once his hips are higher than a straight leg
      aR = off ? H.clone().addScaledVector(UP(), -leg * .9).addScaledVector(K.near, .06) : groundFoot(1);
      phase = t < tf('hands') ? 'hands' : t < tf('foot') ? 'foot' : t < tf('crouch') ? 'crouch' : 'spring';
    } else if (t < tf('press')) {
      // his arms lift him over the saddle; he leans in over it; his near foot keeps the stirrup and brings it up
      H = hipsIn.clone().lerp(hipsTop, uP); yaw = yaw0 + wrap(yawSq - yaw0) * uP; lean = .1 + .55 * uP;
      // (the near leg is straight in the stirrup; once his arms lift him higher than it reaches, his foot brings the stirrup up with it)
      const hung = H.clone().addScaledVector(UP(), -leg * .96).addScaledVector(K.near, .03); aL = hung.y > nearIn.y ? hung : nearIn.clone(); aR = H.clone().addScaledVector(UP(), -leg * .93).addScaledVector(K.near, .06); phase = 'press';
    } else if (t < tf('swing')) {
      // the far leg back and over the croup, nearly straight, the knee up; he turns to face the way the horse faces; his hips come over the saddle's middle
      const u = ease(uW); H = hipsTop.clone().lerp(hipsSeat.clone().setY((Gw + plan.top)), u); yaw = yawSq + wrap(yawRide - yawSq) * ease(span(uW, .3, 1)); lean = .65 - .3 * u;
      const from = hipsTop.clone().addScaledVector(UP(), -leg * .9).addScaledVector(K.near, .08);
      aR = via(from, reachOf(H, K.croup.clone().setY(Math.max(K.croup.y, (Gw + plan.top) + .12)), leg * .92), farA, uW); aL = hipsTop.clone().addScaledVector(UP(), -leg * .96).addScaledVector(K.near, .03).lerp(nearA, ease(span(uW, .4, 1)));
      poleR = H.clone().addScaledVector(K.fwd, -1).addScaledVector(UP(), 1.2); phase = 'swing';
    } else {
      // down into the saddle; his feet to the riding stirrups; the reins gathered
      H = hipsSeat.clone().setY(lerp((Gw + plan.top), hipsSeat.y, uE)); yaw = yawRide; lean = lerp(.35, seatKeys.lean, uE); aR = farA; aL = nearA; phase = 'seat';
    }
    const yq = new T.Quaternion().setFromEuler(new T.Euler(0, yaw, 0, 'YXZ')), fw = V(0, 0, -1).applyQuaternion(yq), rt = V(1, 0, 0).applyQuaternion(yq);
    // (the knees bend the way he faces and out from the horse; seated, out to either side and forward)
    const seated = phase === 'seat' || phase === 'swing', poleL = seated ? H.clone().addScaledVector(K.near, 1).addScaledVector(K.fwd, .4) : H.clone().addScaledVector(fw, 1).addScaledVector(K.near, .6);
    poleR ??= seated ? H.clone().addScaledVector(K.near, -1).addScaledVector(K.fwd, .4) : H.clone().addScaledVector(fw, 1).addScaledVector(K.near, .6);
    const q = bodyKeys(rider, H, yaw, [aL, aR], [poleL, poleR], { lean, spine: .1 * lean, headPitch: .2 * lean, ikL: hL.toArray(), ikR: hR.toArray() });
    q._onoff = { phase, kind: 'on', holds: { L: hL, R: hR }, stirrup: t < tf('foot') ? K.stirrup.clone() : null, footOn: t >= tf('foot'), weight: t >= tf('foot') && t < tf('spring') + 4 * F, reinHand: 'L', seatedFar: phase === 'seat' };
    return q;
  };
  /** The horse under his weight: a small dip and lean toward him as he climbs, the head up, an ear turned back to him. */
  fn.horse = (st, t) => { const k = Math.sin(PI * span(t, tf('crouch'), tf('seat') + 6 * F)), e = span(t, at - .2, tf('seat') + .5);
    return { ...st, roll: st.roll - .035 * k, Hf: st.Hf - .02 * horse.size * k, Hh: st.Hh - .015 * horse.size * k, headDown: st.headDown - .12 * Math.sin(PI * e), ears: [st.ears[0] - .5 * Math.sin(PI * e), st.ears[1]] }; };
  fn.finish = q => finishOnOff(horse, rider, q);
  return Object.assign(fn, { arrive: at, foot: tf('foot'), seated: tf('seat'), spot: [spot.x, spot.z], yaw: yaw0, plan, frames: f });
}
/**
 * A rider gets off a standing horse to its near (left) side. getOff(horse, rider, path, { at, groundAt }) -> fn(t): null
 * before `at` (he rides), pose keys after. Frames: he leans forward, both hands to the saddle's front, the far foot out of
 * its stirrup (8); the far leg back over the croup as he turns to the horse's side (14); he slides down its side on
 * straight arms, the near foot out of its stirrup (8 and 10 a metre); if his soles are still over the ground (a big
 * horse: mountPlan.drop) he lets go and drops in gravity's time; he lands with his knees giving and comes up (12); then
 * stands by the horse's shoulder, the reins in his near hand at its withers.
 *   fn.land, fn.stand (s); fn.drop (m); fn.horse(st, t); fn.finish(q)
 */
export function getOff(horse, rider, path, { at, side = 'L', groundAt = () => 0 } = {}) {
  if (side !== 'L') throw new Error('cineRide.getOff: to the near (left) side only, so far');
  const s = rider.baseScale ?? 1, leg = rider.legLen * s, F = 1 / FPS, plan = mountPlan(horse, rider, { climb: false }), arm = ((rider.armLen ?? .75) + .06) * s, P = seatPlan(horse.size, rider, { pad: horse.pad }), gx = Math.abs(rider.legL.position.x) * s;
  const st0 = path.at(at); horse.pose(st0); const G = groundAt(st0.x, st0.z), Gw = G, K0 = sideOf(horse, side, plan, G), yawRide = st0.yaw, yawSq = yawTo(-K0.near.x, -K0.near.z);
  // (hanging from the saddle's near edge on straight arms, his body against the horse's side: the arms are not quite upright)
  const dxHang = K0.W + .17 * s - MODEL.seatHalf * K0.sig, hangY = (Gw + plan.saddle) + .03 - Math.sqrt(Math.max(0, arm * arm - dxHang * dxHang)) - .72 * s, standY = G + leg, endY = Math.max(hangY, standY), dropH = Math.max(0, hangY - standY), tDrop = Math.sqrt(2 * dropH / 9.8);
  const f = { lean: 8, swing: 22 }; f.slide = f.swing + Math.round(10 + 16 * ((Gw + plan.top) - endY));
  const tf = k => at + f[k] * F, tLand = tf('slide') + tDrop, tUp = tLand + 12 * F, yawEnd = yawTo(K0.fwd.x, K0.fwd.z) + .5;
  const feetUnder = (H, yaw) => { const r = V(1, 0, 0).applyQuaternion(new T.Quaternion().setFromEuler(new T.Euler(0, yaw, 0, 'YXZ'))); return [-1, 1].map(k => H.clone().addScaledVector(r, k * gx).setY(Math.max(G + .055 * s, H.y - leg * .99 + .055 * s))); };
  const fn = t => {
    if (t < at) return null;
    const st = fn.horse(path.at(t), t); horse.pose(st); const K = sideOf(horse, side, plan, G), seatKeys = seatRider(horse, rider, st, { hands: 'reins' });
    const u1 = ease(span(t, at, tf('lean'))), uW = span(t, tf('lean'), tf('swing')), uD = ease(span(t, tf('swing'), tf('slide')));
    const nearA = seatAnkle(horse, P, side, true), farA = seatAnkle(horse, P, side, false), hipsEdge = K.seat.clone().addScaledVector(K.near, K.sig * MODEL.seatHalf + .14 * s).setY((Gw + plan.top)), hipsSeat = seatKeys._seat.hipsW;
    const below = H => H.clone().addScaledVector(UP(), -leg * .97).addScaledVector(K.near, .03), hipsSide = K.seat.clone().addScaledVector(K.near, K.W + .17 * s), hipsOut = K.seat.clone().addScaledVector(K.near, K.W + .28 * s), edgeF = K.pommel.clone().addScaledVector(K.near, .22 * K.sig), edgeB = K.middle.clone().addScaledVector(K.near, .04 * K.sig);
    let H, yaw, lean, aL, aR, hL, hR, poleR = null, squash = 1, phase;
    hL = V(...seatKeys.ikL).lerp(K.pommel, u1); hR = V(...seatKeys.ikR).lerp(K.farPommel, u1);
    if (t < tf('lean')) { H = hipsSeat.clone().setY(lerp(hipsSeat.y, hipsSeat.y + .03, u1)); yaw = yawRide; lean = lerp(seatKeys.lean, .4, u1); aL = nearA; aR = farA.clone().addScaledVector(K.near, -.06 * u1); phase = 'lean'; }
    else if (t < tf('swing')) {
      const u = ease(uW); H = hipsSeat.clone().setY((Gw + plan.top)).lerp(hipsEdge, u); yaw = yawRide + wrap(yawSq - yawRide) * ease(span(uW, 0, .7)); lean = .4 + .25 * u;
      // (the leg comes down outside the barrel, beside it, not down its side)
      const outside = hipsSide.clone().setY((Gw + plan.top) - leg * .97);
      aR = via(farA.clone().addScaledVector(K.near, -.06), reachOf(H, K.croup.clone().setY(Math.max(K.croup.y, (Gw + plan.top) + .12)), leg * .92), reachOf(H, outside, leg * .97), uW); aL = nearA.clone().lerp(reachOf(H, outside.clone().addScaledVector(K.fwd, .15), leg * .97), u);
      hR = K.farPommel.clone().lerp(K.middle, ease(span(uW, .55, 1))); poleR = H.clone().addScaledVector(K.fwd, -1).addScaledVector(UP(), 1.2); phase = 'swing';
    } else if (t < tf('slide')) {
      // down the horse's side on straight arms; the near foot out of the stirrup
      // (out from the saddle's edge first, then down the horse's side)
      H = hipsEdge.clone().lerp(hipsSide, ease(span(uD, 0, .45))).setY(lerp((Gw + plan.top), endY, ease(span(uD, .3, 1)))); yaw = yawSq; lean = lerp(.65, .3, uD);
      const fu = feetUnder(hipsSide.clone().setY(H.y), yaw); aL = fu[0]; aR = fu[1]; hL = K.pommel.clone().lerp(edgeF, ease(span(uD, 0, .5))); hR = K.middle.clone().lerp(edgeB, ease(span(uD, 0, .5))); phase = 'slide';   // (his feet out from the horse's side from the first frame)
    } else if (t < tLand) {
      // he lets go: a drop in gravity's time
      // (he pushes off the horse's side as he lets go)
      const u = t - tf('slide'), k = span(t, tf('slide'), tLand); H = hipsSide.clone().lerp(hipsOut, ease(k)).setY(Math.max(standY, hangY - 4.9 * u * u)); yaw = yawSq; lean = .3;
      [aL, aR] = feetUnder(H, yaw); hL = edgeF.clone().addScaledVector(K.near, .25 * k).setY(edgeF.y - .55 * k); hR = edgeB.clone().addScaledVector(K.near, .25 * k).setY(edgeB.y - .55 * k); phase = 'drop';
    } else {
      // he lands, the knees give, he comes up and turns to the horse's head, the reins in his near hand at its withers
      const k = span(t, tLand, tUp), give = Math.sin(PI * Math.min(1, k * 1.25)) * .12 * s, base = (dropH > 0 ? hipsOut : hipsSide).clone().setY(standY);
      H = base.clone().setY(standY - give); yaw = yawSq + wrap(yawEnd - yawSq) * ease(span(t, tUp, tUp + .6)); lean = .3 * (1 - k) + give / s;
      const fu = feetUnder(base, yawSq); aL = fu[0]; aR = fu[1]; squash = 1 - .1 * give / (.12 * s);
      const hold = base.clone().addScaledVector(K.fwd, .32 * s).addScaledVector(K.near, -.12 * s).setY(standY + .42 * s); hL = (dropH > 0 ? hold.clone() : edgeF.clone()).lerp(hold, ease(span(t, tLand, tUp + .3))); hR = null; phase = t < tUp ? 'land' : 'stand';
    }
    const yq = new T.Quaternion().setFromEuler(new T.Euler(0, yaw, 0, 'YXZ')), fw = V(0, 0, -1).applyQuaternion(yq), rt = V(1, 0, 0).applyQuaternion(yq);
    const seated = phase === 'lean' || phase === 'swing', poleL = seated ? H.clone().addScaledVector(K.near, 1).addScaledVector(K.fwd, .4) : H.clone().addScaledVector(fw, 1).addScaledVector(K.near, .8);
    poleR ??= seated ? H.clone().addScaledVector(K.near, -1).addScaledVector(K.fwd, .4) : H.clone().addScaledVector(fw, 1).addScaledVector(K.near, .8);
    const q = bodyKeys(rider, H, yaw, [aL, aR], [poleL, poleR], { lean, spine: .1 * lean, headPitch: .2 * lean, ikL: hL.toArray(), ...(hR ? { ikR: hR.toArray() } : {}), ...(squash !== 1 ? { squash } : {}) });
    q._onoff = { phase, kind: 'off', holds: { L: phase === 'drop' ? null : hL, R: phase === 'drop' ? null : hR }, stirrup: t >= tf('swing') ? null : null, footOn: t < tf('swing'), weight: false, reinHand: 'L', seatedFar: phase === 'lean', grounded: t >= tLand };
    return q;
  };
  fn.horse = (st, t) => { const k = Math.sin(PI * span(t, at, tLand + 4 * F)), e = span(t, at, tUp + .6); return { ...st, roll: st.roll - .03 * k, headDown: st.headDown - .1 * Math.sin(PI * e), ears: [st.ears[0] - .45 * Math.sin(PI * e), st.ears[1]] }; };
  fn.finish = q => finishOnOff(horse, rider, q);
  return Object.assign(fn, { at, land: tLand, stand: tUp, plan, drop: dropH, frames: f });
}
/** After a rider is posed with getOn's or getOff's keys: the shins, the stirrups (the near one under his foot while it is in it, let down or at rest otherwise; the far one under his far foot once he sits) and the reins to his near hand. */
export function finishOnOff(horse, rider, q) {
  rider.shinL.rotation.z = q._shinL ?? 0; rider.shinR.rotation.z = q._shinR ?? 0; rider.updateMatrixWorld(true);
  const low = (rider.legLen ?? .75) * (1 - (rider.legJoint ?? .5)), o = q._onoff ?? {}, feet = ['shinL', 'shinR'].map(kk => rider[kk].localToWorld(V(0, -low, -.02)));
  const hand = rider['hand' + (o.reinHand ?? 'L')].getWorldPosition(V());
  horse.setTack({ reinEnds: [hand, hand], feet: [o.footOn ? feet[0] : o.stirrup ?? horse.restStirrup(0), o.seatedFar ? feet[1] : horse.restStirrup(1)] });
  rider.userData.mount = null; rider.userData.seat = null; rider.userData.onoff = { phase: o.phase, kind: o.kind, holds: o.holds, footOn: o.footOn, weight: o.weight, grounded: o.grounded };
}

// ------------------------------------------------------------------ ducking, and coming off
/**
 * A rider who ducks an arrow or a cut: the chest down beside the horse's neck (never onto it), the head kept up to see.
 * duckKeys(k, side) -> keys to give seatRider as `extra`; k 0..1 (ease it in over 6 frames, hold 3-4, out over 8: the
 * reference's dodge, 13.30-13.97 s); side: -1 to the rider's left of the neck, 1 to the right.
 */
export function duckKeys(k, side = -1) { k = ease(k); return { lean: .78 * k, tilt: -side * .34 * k, twist: -side * .16 * k, spine: .22 * k, headPitch: .62 * k, headRoll: -side * .12 * k }; }

/**
 * A rider who comes off a moving horse and stays where he lands. It is a fall, not a throw: he leaves the saddle on
 * the frame he is struck, turns as he drops, lands, slides or rolls and lies still; the horse runs on with nobody on
 * it (pose the horse alone: its reins lie on its neck).
 *   kind 'back'  a heavy blow on his shield or his guard: back over the croup, onto his back, a short slide
 *        'side'  a blade or an arrow in his body: he slumps and comes off to one side, rolls, and lies
 *   at: the frame he is struck (s); side: 1 off his right, -1 off his left; keep: the share of the horse's speed he keeps
 *   (default -0.12 back: the blow carries him a little the other way; 0.8 side); turns: how often he rolls over along the ground (side: 1.25)
 * unseat(horse, rider, path, { at, kind, side, groundAt }) -> fall(t): null before `at`, then pose keys with their own
 *   place ({ x, y, z, yaw, fly, ... , _fall }); pose the rider with them and call finishFall(rider, q).
 *   fall.land, fall.rest (times), fall.spot ([x, y, z] where he lies), fall.events (dust for cineActing.createDust).
 * From a saddle 1.7 m up gravity gives 0.6-0.7 s to the ground (18-21 frames); the reference's thrown riders are in the
 * air 8-12 frames because they are thrown UP, which this project's blades do not do.
 */
export function unseat(horse, rider, path, { at, kind = 'back', side = 1, keep = kind === 'back' ? -.12 : .8, turns = kind === 'back' ? 0 : 1, groundAt = () => 0, seat: seatOpt = {} } = {}) {
  const st0 = path.at(at), s = rider.baseScale ?? 1, L = (rider.legLen + (rider.spec?.hipLift ?? 0)) * s, g = 9.8;
  horse.pose(st0); const q0 = seatRider(horse, rider, st0, { path, ...seatOpt }), h0 = q0._seat.hipsW.clone();
  const fx = -Math.sin(st0.yaw), fz = -Math.cos(st0.yaw), rx = Math.cos(st0.yaw), rz = -Math.sin(st0.yaw);        // the way the horse goes; its right
  const lat = kind === 'side' ? side * 1.5 : side * .25, vx = fx * st0.v * keep + rx * lat, vz = fz * st0.v * keep + rz * lat, vy = kind === 'back' ? .9 : .5;
  const rest = .17 * s, G0 = groundAt(h0.x, h0.z), tAir = (vy + Math.sqrt(vy * vy + 2 * g * Math.max(.1, h0.y - G0 - rest))) / g, land = at + tAir;
  const vL = Math.hypot(vx, vz), tSlide = kind === 'back' ? .45 : .7, restAt = land + tSlide, slide = vL * tSlide * .5;
  const hips = t => { const u = Math.min(t, land) - at, d = t > land ? slide * (1 - (1 - clamp((t - land) / tSlide)) ** 2) : 0, n = vL || 1; const x = h0.x + vx * u + vx / n * d, z = h0.z + vz * u + vz / n * d;
    const since = (t - land) * FPS, y = t < land ? h0.y + vy * u - g * u * u / 2 : groundAt(x, z) + rest + .07 * s * Math.exp(-since / 2.4) * Math.abs(Math.sin(since / 5 * PI)); return V(x, y, z); };
  const SEAT = { legL: q0.legL, legR: q0.legR, kneeL: q0.kneeL, kneeR: q0.kneeR, legLz: q0.legLz, legRz: q0.legRz };
  const AIR = kind === 'back' ? { legL: 1.0, legR: .55, kneeL: .7, kneeR: 1.0, legLz: -.3, legRz: .3, armL: [2.1, -.95], armR: [2.3, .9], elbowL: .3, elbowR: .25, headPitch: -.4, spine: -.2 }
    : { legL: .5, legR: .2, kneeL: .9, kneeR: .5, legLz: -.2, legRz: .2, armL: [1.2, -.7], armR: [.7, .6], elbowL: .7, elbowR: .9, headPitch: -.2, spine: .25 };
  // (lying: the arms out in the plane of his back, which is the ground's; while he rolls they are folded in on his chest)
  const TUCK = { legL: .5, kneeL: .95, legR: .3, kneeR: .8, legLz: -.08, legRz: .08, armL: [.45, -.25], elbowL: 1.5, armR: [.55, .22], elbowR: 1.4, headPitch: .25, spine: .15 };
  const DOWN = { legL: .28, kneeL: .5, legR: -.04, kneeR: .1, legLz: -.14, legRz: .1, armL: [.05, -1.15], elbowL: .12, armR: [.08, .7], elbowR: .2, headPitch: -.06, headYaw: .3, twist: .08, spine: 0 };
  const mix = (a, b, k) => Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map(key => { const x = a[key] ?? (Array.isArray(b[key]) ? b[key].map(() => 0) : 0), y = b[key] ?? (Array.isArray(x) ? x.map(() => 0) : 0); return [key, Array.isArray(x) ? x.map((v, i) => lerp(v, y[i] ?? 0, k)) : lerp(x, y, k)]; }));
  const fall = t => {
    if (t < at) return null;
    const u = t - at, inAir = t < land, k = clamp(u / tAir), h = hips(t);
    // he turns as he drops: onto his back by the time he lands (a side fall tips him off first), and rolls over along the ground until he lies
    const fly = -(PI / 2) * ease(clamp(u / (tAir * .9))) * (kind === 'back' ? 1 : .96), tip = kind === 'side' ? side * 1.0 * Math.sin(PI * clamp(u / tAir)) * .6 : 0;
    const roll = turns ? side * 2 * PI * turns * ease(clamp((t - at - tAir * .35) / (restAt - at - tAir * .35))) : 0;
    const sinceLand = (t - land) * FPS, toRest = (restAt - t) * FPS;
    const limbs = inAir ? mix(SEAT, AIR, ease(clamp(u * FPS / 5))) : !turns ? mix(AIR, DOWN, ease(clamp(sinceLand / 6))) : toRest > 7 ? mix(AIR, TUCK, ease(clamp(sinceLand / 4))) : mix(TUCK, DOWN, ease(clamp((7 - toRest) / 9)));
    if (turns && !inAir) h.y += .1 * s * (1 - Math.cos(roll)) / 2;                    // over his folded arms and knees as he rolls
    // the root: under the hips along the body's own long axis, so the hips are where the fall puts them
    const e = new T.Euler(-fly, st0.yaw, tip, 'YXZ'), up = V(0, 1, 0).applyEuler(e), root = h.clone().addScaledVector(up, -L);
    return { x: root.x, y: root.y, z: root.z, yaw: st0.yaw, fly, roll: tip, phase: 0, stride: 0, ...limbs, airborne: inAir, skid: !inAir && t < restAt, _fall: { roll, at, land, rest: restAt, kind, lying: t >= restAt, hips: h } };
  };
  fall.at = at; fall.land = land; fall.rest = restAt; fall.kind = kind; fall.vel = [vx, vz]; { const h = hips(restAt + 1); fall.spot = [h.x, groundAt(h.x, h.z), h.z]; }
  { const h = hips(land), n = vL || 1; fall.events = [{ t: land, kind: 'land', at: [h.x, groundAt(h.x, h.z), h.z], dir: [vx / n, vz / n], strength: kind === 'back' ? 1.1 : .9, n: 16, low: .3, back: .2, size: .6 }, { t: land + .12, kind: 'skid', at: [h.x + vx / n * slide * .5, groundAt(h.x, h.z), h.z + vz / n * slide * .5], dir: [vx / n, vz / n], strength: .6, n: 8, low: .25, back: 0, size: .45 }]; }
  return fall;
}
/** After a rider is posed with unseat's keys: he is rolled about his own length (the rig has no key for it), and marked as fallen for the audit. */
export function finishFall(rider, q) {
  const f = q._fall; if (!f) return;
  if (f.roll) { const hips = rider.hips.getWorldPosition(V()); rider.rotateY(f.roll); rider.updateMatrixWorld(true); const now = rider.hips.getWorldPosition(V()); rider.position.add(hips.sub(now)); }
  rider.updateMatrixWorld(true); rider.userData.mount = null; rider.userData.seat = null; rider.userData.fallen = { at: f.at, land: f.land, rest: f.rest, lying: f.lying };
}

// ------------------------------------------------------------------ shooting from the saddle
/**
 * How near the line of a drawn arrow (and the bow's lower limb) comes to the horse's neck and head: the least distance
 * (m) from the segment a-b to the horse's solids of that name. Under 0.05 the arrow is through the horse.
 */
export function clearOfHorse(horse, a, b, names = ['neck', 'head']) {
  let least = Infinity;
  for (const S of horse.solids()) { if (!names.includes(S.name)) continue; const A = S.part.worldToLocal(a.clone()), B = S.part.worldToLocal(b.clone()), box = new T.Box3(V(...S.min), V(...S.max));
    for (let i = 0; i <= 16; i++) { const p = A.clone().lerp(B, i / 16); least = Math.min(least, box.containsPoint(p) ? -Math.min(p.x - box.min.x, box.max.x - p.x, p.y - box.min.y, box.max.y - p.y, p.z - box.min.z, box.max.z - p.z) : box.distanceToPoint(p)); } }
  return least * (horse.scale.y || 1);
}
/**
 * The smooth part of a stride to loose in: the frame near `near` (s, within half a stride) with no hoof down and the
 * saddle moving least: the middle of a gallop's or a canter's time in the air, of one of a trot's two. (At a walk: the
 * frame at which the saddle moves least.) Returns a time on the frame grid.
 */
export function smoothMoment(path, near, { fps = FPS } = {}) {
  const T0 = strideTime(path.sample(near).v, path.size) * .55; let best = Math.round(near * fps) / fps, top = -Infinity;
  for (let f = Math.round((near - T0) * fps); f <= Math.round((near + T0) * fps); f++) { const t = f / fps, c = path.core(t), a = path.core(t - .5 / fps), b = path.core(t + .5 / fps);
    const score = c.air - Math.abs((b.Hh + b.Hf) - (a.Hh + a.Hf)) * fps * .2 - .3 * Math.abs(t - near) / T0; if (score > top) { top = score; best = t; } }
  return best;
}
/** The arrow leaves at the horse's speed plus its own: the speed along the aim (m/s) from a horse at state st toward a world point. */
export function looseSpeed(st, from, to, own = 52) { const d = V(to[0] - from[0], 0, to[2] - from[2]).normalize(), hv = V(-Math.sin(st.yaw), 0, -Math.cos(st.yaw)).multiplyScalar(st.v); return own + hv.dot(d); }

// ------------------------------------------------------------------ a troop
/**
 * Riders who follow one lead as a body: each slot rides the lead's curve at its own place in the formation (`right`
 * metres to the side, `back` metres behind), so the troop turns as a body and the outside riders go faster.
 *   lead: keys [t, x, z] of the lead rider; slots: [{ right, back }]; from, to: the span to make keys for
 * Returns one array of keys per slot (give each to ridePath with its own `phase`).
 */
export function troopKeys(lead, slots, { step = .25, groundAt, size = HORSE_SIZE } = {}) {
  const P = ridePath(lead, { groundAt, size }), out = [];
  for (const sl of slots) {
    const keys = [];
    for (let t = P.t0; t <= P.t1 + 1e-6; t += step) {
      const s0 = P.sample(t), dtBack = s0.v > .3 ? (sl.back ?? 0) / s0.v : 0, s = P.sample(clamp(t - dtBack, P.t0, P.t1)), short = t - dtBack < P.t0 ? (P.t0 - (t - dtBack)) * s0.v : 0;
      const [x, z] = toWorld(s.x, s.z, s.yaw, sl.right ?? 0, short + (s0.v > .3 ? 0 : (sl.back ?? 0)));
      keys.push([+t.toFixed(4), x, z]);
    }
    out.push(keys);
  }
  return out;
}
/**
 * A formation of n: a wedge in rows of one, two, three, four behind a leader, 1-2 horse lengths apart, nobody abreast,
 * each a little off its place. Each slot has a `phase` for its ridePath: neighbours are a fifth of a stride apart or more.
 */
export function wedge(n, { size = HORSE_SIZE, horses = null, gap = 1.08, depth = 1.41, seed = 1 } = {}) {
  // (gap and depth in lengths of the troop's biggest horse: round 01's 2.6 m and 3.4 m on its horse of 1.12)
  const big = horses ? Math.max(...horses.map(h => h.size ?? h)) : size; gap *= MODEL.length * big; depth *= MODEL.length * big;
  const out = []; for (let row = 0; out.length < n; row++) for (let c = 0; c <= row && out.length < n; c++) { const i = out.length; out.push({ row, col: c, phase: (row * .25 + c * .4 + .05) % 1, ...(i ? { right: (c - row / 2) * gap + (hash(i, seed) - .5) * gap * .2, back: row * depth + (hash(i, seed + 3) - .5) * depth * .45 } : { right: 0, back: 0 }) }); }
  return out;
}

// ------------------------------------------------------------------ the ground answers
/**
 * Dust for cineActing.createDust from a path's footfalls: a small puff where each hoof comes down, larger at the
 * gallop, and a spray ahead of the hinds while they slide. dustEvents(path, { from, to }) -> [{ t, kind, at, dir, strength, n, low, back, size }].
 */
export function dustEvents(path, { from = path.t0, to = path.t1, amount = 1 } = {}) {
  const out = [];
  for (const f of path.footfalls(from, to)) {
    const k = f.gait === 'gallop' ? 1 : f.gait === 'canter' ? .7 : f.gait === 'trot' ? .45 : f.gait === 'walk' ? .2 : 0; if (!k || !Number.isFinite(f.t)) continue;
    const dir = [-Math.sin(f.yaw), -Math.cos(f.yaw)];
    out.push({ t: f.t, kind: 'skid', at: [f.p[0], f.p[1], f.p[2]], dir: [-dir[0], -dir[1]], strength: .5 * k * amount, n: Math.round(2 + 4 * k), low: (.25 + .3 * k) * path.pace, back: 0, size: (.32 + .2 * k) * path.pace });
    if (f.slide) for (let t = f.slide[0]; t < f.slide[1]; t += 2 / FPS) { const p = path.stances[f.leg].find(s => s.slide === f.slide).at(t); out.push({ t, kind: 'skid', at: [p[0], p[1], p[2]], dir, strength: .9 * amount * clamp(path.sample(t).v / path.pace / 6 + .2), n: 5, low: .5 * path.pace, back: 0, size: .5 * path.pace }); }
  }
  return out.sort((a, b) => a.t - b.t);
}

// ------------------------------------------------------------------ the audit: what a viewer would name on a paused frame
/** The numbers the audit judges by. Each is from the reference's reading or a horse's own gaits (REFERENCE.md). */
export const RIDE_LIMITS = {
  slide: .03,        // m: how far a hoof that bears weight may move over the ground from one frame to the next (the reference's walk: a planted hoof stays on its spot)
  float: .035,       // m: a hoof that bears weight is on the ground within this
  sunk: .03,         // m: no hoof under the ground by more than this
  together: .6,      // frames: the two fores, or the two hinds, coming down within this of each other is a hop (the reference: 1-2 frames apart)
  airGallop: 2,      // frames with no hoof down in each stride of a gallop (the reference: 4; a horse: about 2.5)
  seat: [-.03, .2],  // m: the hips' height over where they sit on the saddle (below: sunk in the horse; above: floating). 'rise' and 'steady' seats use the whole span
  seatSit: .05,      // m: a sitting rider's hips are within this of the saddle
  aside: .08,        // m: the hips to the side of or along the saddle
  through: .04,      // m: a rider's knee, shin or foot inside the horse's barrel
  up: .9,            // m: a rider who has come off and lies has his chest this far over the ground or less; over it he is up again
  halt: .25,         // a riderless horse that was moving loses no more than this share of its speed in 5 frames (it runs on: the reference's never break stride)
  trample: .45,      // m, for a horse of GAIT_SIZE (a bigger horse's hooves: its pace times this): a hoof of a moving horse to the chest or the hips of a rider who lies on the ground
  rein: .06,         // m: a rein's end from the fist (or the knot) that holds it
  hand: .09,         // m: a fist on the reins is this near the rein's end
  apart: .045,       // of a stride (half a frame of a gallop's twelve): two riders of a troop within 4.5 m of each other and nearer in phase than this for a second and a half (four strides of a gallop) are in step
  clear: .01,        // m: a bow's limb or the arrow on the string nearer the horse's neck or head than this is through it (the reference's lower limb lies along the neck, outside it)
  bounce: .6,        // an archer's chest may move this share of what the saddle moves while the bow is drawn...
  bounceAbs: .05,    // ... once the saddle moves more than this (m)
  hold: .12,         // m: getting on or off, a hand this far from the saddle or the reins it holds is in the air
  stirrupFoot: .1,   // m: getting on, the foot that bears his weight this far from its stirrup is off it
  jump: .25,         // m: getting on or off, hips that move this far in one frame jump (a spring up is 0.12-0.15)
};
const inBox = (S, w) => { const p = S.part.worldToLocal(w.clone()); const dx = Math.min(p.x - S.min[0], S.max[0] - p.x), dy = Math.min(p.y - S.min[1], S.max[1] - p.y), dz = Math.min(p.z - S.min[2], S.max[2] - p.z); return Math.min(dx, dy, dz); };
/**
 * Read a film's riding off its drawn figures, every frame from `from` to `to`:
 *   render(t)   poses the film at t
 *   mounts: [{ name, horse, rider (or null), from, to (when it is in the film), shown(t) (false in a shot that does not pose it), clock(t) (the scene's own time, where a hit-stop holds it),
 *             hands: 'reins' | 'left' | 'none' (what the film says the hands do), aims: [[t0, t1]] (the bow drawn) }]
 *   troops: [[name, name, ...]]   mounts that ride together
 *   groundAt(x, z)
 *   fallen: [{ name, fig, from (the frame he is struck), until }]   riders who come off: read after they have landed
 * -> findings [{ kind, who, t, text }] of kinds: hoof-slide, floats, sinks, hop (a footfall order that is no gait),
 *    no-suspension, unseated, through-horse, hands-off, loose-rein, in-step, bow-through-horse, bouncing-aim,
 *    up-again (a rider who went down is on his feet or in a saddle again), dead-stop (a riderless horse that stops
 *    in its tracks), under-hooves (a hoof on a rider who lies on the ground); and, getting on or off (getOn, getOff:
 *    the rider's userData.onoff), hand-in-air, foot-off-stirrup, through-horse, hips-jump. A rider walking up to his
 *    horse (userData.afoot) is not read as riding it.
 */
export async function auditRide({ render, mounts = [], troops = [], fallen = [], groundAt = () => 0, fps = FPS, from = 0, to = 0, limits = {}, step = 1 } = {}) {
  const L = { ...RIDE_LIMITS, ...limits }, found = [], F = 1 / fps;
  const note = (kind, who, t, text) => { const f = found.findLast(o => o.kind === kind && o.who === who); if (f && t - f.to < .2) { f.to = t; f.n++; if (text.length && f.worst !== undefined) f.text = text; } else found.push({ kind, who, t, to: t, n: 1, text }); };
  const prev = new Map(), runs = new Map();
  for (let fr = Math.round(from * fps); fr <= Math.round(to * fps); fr += step) {
    const t = fr / fps; await render(t);
    for (const m of mounts) {
      const { horse } = m, rider = m.rider && !(m.riderUntil !== undefined && t >= m.riderUntil) ? m.rider : null, on = t >= (m.from ?? -Infinity) && t <= (m.to ?? Infinity) && horse.visible !== false && (!m.shown || m.shown(t));
      if (!on) { prev.delete(m); continue; }
      horse.updateMatrixWorld(true);
      const st = horse.userData.ride, soles = horse.soles(), was = prev.get(m), R = runs.get(m) ?? runs.set(m, { downs: [[], [], [], []], air: 0, airBest: 0, strideAt: null, lastDown: [null, null, null, null] }).get(m);
      const pc = paceOf(horse.size ?? GAIT_SIZE), hv = was ? Math.hypot(horse.position.x - was.x, horse.position.z - was.z) * fps / step : 0;
      soles.forEach((s, i) => {
        const g = groundAt(s.p.x, s.p.z), h = s.p.y - g;
        if (h < -L.sunk) note('sinks', m.name, t, `${s.leg} hoof ${(-h * 100).toFixed(0)} cm under the ground`);
        if (s.planted && h > L.float) note('floats', m.name, t, `${s.leg} hoof bears weight ${(h * 100).toFixed(0)} cm over the ground`);
        if (was && was.fr === fr - step && s.planted && was.soles[i].planted && !s.slide && !was.soles[i].slide) { const d = Math.hypot(s.p.x - was.soles[i].p.x, s.p.z - was.soles[i].p.z); if (d > L.slide * step) note('hoof-slide', m.name, t, `${s.leg} hoof slides ${(d * 100).toFixed(0)} cm in a frame while it bears weight`); }
        if (was && s.planted && !was.soles[i].planted && !s.slide) R.lastDown[i] = t;
      });
      // the order of the footfalls: the two legs of a pair never come down together at speed (a hop), nor a whole stride with no hoof down or all down
      const fast = m.clock ? (m.clock(t) - m.clock(t - F)) / F > 1.3 : false;
      if (was && hv > 2.4 * pc && !fast) for (const [a, b, nm] of [[0, 1, 'fore'], [2, 3, 'hind']]) for (const [i, j] of [[a, b], [b, a]]) if (R.lastDown[i] === t && R.lastDown[j] !== null && Math.abs(t - R.lastDown[j]) < L.together * F + 1e-6 && (i < j || R.lastDown[j] !== t)) note('hop', m.name, t, `the two ${nm} hooves come down together: a hop, not a gait`);
      const down = soles.filter(s => s.planted).length;
      if (hv > 9.6 * pc) { if (down === 0) R.air++; if (was && soles[2].planted && !was.soles[2].planted) { if (R.strideAt !== null && R.air < L.airGallop) note('no-suspension', m.name, t, `a gallop stride with ${R.air} frame(s) in the air (the reference: 4)`); R.strideAt = t; R.air = 0; } } else { R.strideAt = null; R.air = 0; }
      if (rider && rider.visible !== false && rider.userData.onoff) {
        // getting on or off (getOn, getOff): each hand on what it holds, his near foot on its stirrup while it bears his
        // weight, nothing of him in the barrel, and his hips never jumping (to the saddle, or off it) in one frame
        rider.updateMatrixWorld(true); const o = rider.userData.onoff, hips = rider.hips.getWorldPosition(V()), barrel = horse.solids()[0], low = (rider.legLen ?? .75) * (1 - (rider.legJoint ?? .5));
        for (const k of ['L', 'R']) { const h = o.holds?.[k]; if (!h) continue; const d = rider['hand' + k].localToWorld(V(0, -(rider.spec?.arm?.hand?.size?.[1] ?? .12) * .45, 0)).distanceTo(h); if (d > L.hold) note('hand-in-air', m.name, t, `getting ${o.kind}: his ${k === 'L' ? 'left' : 'right'} hand is ${(d * 100).toFixed(0)} cm from what it holds (${o.phase})`); }   // (the fist's grip, where the arm reaches to)
        if (o.weight) { const d = rider.shinL.localToWorld(V(0, -low, 0)).distanceTo(horse.stirrups[0].getWorldPosition(V())); if (d > L.stirrupFoot) note('foot-off-stirrup', m.name, t, `getting on: his foot bears his weight ${(d * 100).toFixed(0)} cm from the stirrup`); }
        for (const [nm, p] of [['hips', hips], ['chest', rider.chest.getWorldPosition(V())], ['left knee', rider.shinL.getWorldPosition(V())], ['right knee', rider.shinR.getWorldPosition(V())], ['left foot', rider.shinL.localToWorld(V(0, -low, 0))], ['right foot', rider.shinR.localToWorld(V(0, -low, 0))]]) { const d = inBox(barrel, p) * (horse.scale.y || 1); if (d > L.through) note('through-horse', m.name, t, `getting ${o.kind}: his ${nm} is ${(d * 100).toFixed(0)} cm inside the horse (${o.phase})`); }
        const was0 = R.onHips; if (was0 && was0.fr === fr - step && hips.distanceTo(was0.p) > L.jump * step) note('hips-jump', m.name, t, `getting ${o.kind}: his hips move ${(hips.distanceTo(was0.p) * 100).toFixed(0)} cm in a frame (${o.phase})`); R.onHips = { fr, p: hips };
      } else if (rider && rider.visible !== false && !rider.userData.afoot) {
        rider.updateMatrixWorld(true);
        const seat = rider.userData.seat ?? {}, hips = rider.hips.getWorldPosition(V()), saddle = horse.seatWorld(), bq = horse.body.getWorldQuaternion(new T.Quaternion()), up = V(0, 1, 0).applyQuaternion(bq), rel = hips.clone().sub(saddle);
        const s = rider.baseScale ?? 1, high = rel.dot(up) - .1 * s, off = rel.clone().addScaledVector(up, -rel.dot(up)).length();
        const span = seat.mode === 'seat' || !seat.mode ? [-L.seatSit, L.seatSit] : L.seat;
        if (high < span[0]) note('unseated', m.name, t, `the rider's hips are ${(-high * 100).toFixed(0)} cm down in the horse's back`);
        else if (high > span[1]) note('unseated', m.name, t, `the rider's hips float ${(high * 100).toFixed(0)} cm over the saddle`);
        if (off > L.aside) note('unseated', m.name, t, `the rider sits ${(off * 100).toFixed(0)} cm off the saddle's middle`);
        // legs round the barrel, not in it
        const barrel = horse.solids()[0], low = (rider.legLen ?? .75) * (1 - (rider.legJoint ?? .5));
        for (const [nm, p] of [['left knee', rider.shinL.getWorldPosition(V())], ['right knee', rider.shinR.getWorldPosition(V())], ['left shin', rider.shinL.localToWorld(V(0, -low * .5, 0))], ['right shin', rider.shinR.localToWorld(V(0, -low * .5, 0))], ['left foot', rider.shinL.localToWorld(V(0, -low, 0))], ['right foot', rider.shinR.localToWorld(V(0, -low, 0))]]) { const d = inBox(barrel, p) * (horse.scale.y || 1); if (d > L.through) note('through-horse', m.name, t, `the rider's ${nm} is ${(d * 100).toFixed(0)} cm inside the horse`); }
        const hs = rider.spec?.head?.size ?? [.5, .625, .5], td = (rider.spec?.torso?.size?.[2] ?? .3) / 2;
        for (const S of horse.solids().slice(1)) for (const [nm, p] of [['chest', rider.chest.localToWorld(V(0, .3, -td))], ['face', rider.head.localToWorld(V(0, hs[1] * .5, -hs[2] / 2))], ['chin', rider.head.localToWorld(V(0, .05, -hs[2] / 2))]]) { const d = inBox(S, p) * (horse.scale.y || 1); if (d > L.through / 2) note('through-horse', m.name, t, `the rider's ${nm} is ${(d * 100).toFixed(0)} cm inside the horse's ${S.name}`); }
        // the reins: each ends at a fist or at the knot on the neck; a hand with nothing else in it is on them
        const ends = horse.userData.reinEnds ?? [], hands = { L: rider.handL.getWorldPosition(V()), R: rider.handR.getWorldPosition(V()) }, knot = horse.knotWorld();
        ends.forEach((e, i) => { const d = Math.min(e.distanceTo(hands.L), e.distanceTo(hands.R), e.distanceTo(knot)); if (d > L.rein) note('loose-rein', m.name, t, `the ${i ? 'right' : 'left'} rein ends ${(d * 100).toFixed(0)} cm from any fist, in the air`); });
        const busy = m.busy ? m.busy(t) : { L: false, R: false };
        for (const k of ['L', 'R']) { if (busy[k] || (rider.props?.bow && rider.props.bow.parent === rider['hand' + k])) continue; const prop = k === 'R' ? rider.props?.weapon : rider.props?.shield, held = !!prop && prop.visible !== false; if (held) continue; const d = Math.min(...ends.map(e => e.distanceTo(hands[k]))); if (d > L.hand && !(m.hands === 'none')) note('hands-off', m.name, t, `the ${k === 'L' ? 'left' : 'right'} hand is ${(d * 100).toFixed(0)} cm from the reins with nothing in it`); }
        // a bow and its arrow clear of the horse's neck and head
        const bow = rider.props?.bow;
        if (bow && bow.visible !== false) { const tips = bow.userData.tips ?? []; if (tips.length === 2) { const c = clearOfHorse(horse, bow.localToWorld(tips[0].clone()), bow.localToWorld(tips[1].clone())); if (c < L.clear) note('bow-through-horse', m.name, t, `the bow is ${c < 0 ? (-c * 100).toFixed(0) + ' cm inside' : (c * 100).toFixed(0) + ' cm from'} the horse's neck or head`); } }
        const arrow = m.arrow?.(t); if (arrow) { const c = clearOfHorse(horse, arrow[0], arrow[1]); if (c < L.clear) note('bow-through-horse', m.name, t, `the arrow on the string is ${c < 0 ? (-c * 100).toFixed(0) + ' cm inside' : (c * 100).toFixed(0) + ' cm from'} the horse's neck or head`); }
        // the aim: the chest does not go up and down with the horse
        const aiming = (m.aims ?? []).find(a => t >= a[0] && t <= a[1]);
        if (aiming) { const A = (R.aim ??= { key: null, c: [], s: [] }); if (A.key !== aiming) { A.key = aiming; A.c = []; A.s = []; } A.c.push(rider.chest.getWorldPosition(V()).y); A.s.push(saddle.y);
          if (t + F * step > aiming[1]) { const range = a => Math.max(...a) - Math.min(...a), cs = range(A.c), ss = range(A.s); if (ss > L.bounceAbs && cs > L.bounce * ss) note('bouncing-aim', m.name, t, `the archer's chest moves ${(cs * 100).toFixed(0)} cm while the saddle moves ${(ss * 100).toFixed(0)} cm through the aim`); } }
      }
      // a horse whose rider has come off runs on: it does not stop in its tracks
      if (!rider && m.riderUntil !== undefined && was) { const H = (R.speeds ??= []); H.push(hv); if (H.length > 6) H.shift(); if (H.length === 6 && H[0] > 3 * pc && hv < H[0] * (1 - L.halt) && !(m.clock)) note('dead-stop', m.name, t, `the riderless horse goes from ${H[0].toFixed(1)} to ${hv.toFixed(1)} m/s in 5 frames`); }
      prev.set(m, { fr, x: horse.position.x, z: horse.position.z, soles, phase: st?.phase ?? 0, v: hv, pc, len: MODEL.length * (horse.size ?? GAIT_SIZE) });
    }
    // riders who have come off: they lie where they fell; no hoof of a moving horse is on them
    for (const F0 of fallen) { const fig = F0.fig, f = fig.userData.fallen; if (fig.visible === false || t < (F0.from ?? 0) || t > (F0.until ?? Infinity)) continue;
      const landed = f ? f.land : (F0.from ?? 0) + .8; if (t < landed + .2) continue;
      fig.updateMatrixWorld(true); const chest = fig.chest.getWorldPosition(V()), hips = fig.hips.getWorldPosition(V()), high = chest.y - groundAt(chest.x, chest.z);
      if (high > L.up) note('up-again', F0.name, t, `he went down at ${(F0.from ?? 0).toFixed(2)} s and his chest is ${high.toFixed(2)} m over the ground: up again`);
      for (const m of mounts) { const pm = prev.get(m); if (!pm || pm.fr !== fr || pm.v < pm.pc) continue; for (const so of pm.soles) { const d = Math.min(Math.hypot(so.p.x - chest.x, so.p.z - chest.z), Math.hypot(so.p.x - hips.x, so.p.z - hips.z)); if (d < L.trample * pm.pc && so.p.y - groundAt(so.p.x, so.p.z) < .35 * pm.pc) note('under-hooves', F0.name, t, `${m.name}'s ${so.leg} hoof is ${(d * 100).toFixed(0)} cm from him as he lies`); } } }
    // riders of a troop: no two at the same moment of the stride
    for (const troop of troops) { const ms = troop.map(n => mounts.find(m => m.name === n)).filter(m => m && prev.has(m) && prev.get(m).fr === fr && prev.get(m).v > 2.4 * prev.get(m).pc);
      for (let i = 0; i < ms.length; i++) for (let j = i + 1; j < ms.length; j++) { const d = Math.abs(frac(prev.get(ms[i]).phase - prev.get(ms[j]).phase + .5) - .5); if (d < L.apart && Math.hypot(prev.get(ms[i]).x - prev.get(ms[j]).x, prev.get(ms[i]).z - prev.get(ms[j]).z) < 1.86 * Math.max(prev.get(ms[i]).len, prev.get(ms[j]).len)) note('in-step', `${ms[i].name} and ${ms[j].name}`, t, `two riders of one troop are ${(d * 100).toFixed(0)}% of a stride apart: in step`); } }
  }
  // (a pair in step is a finding when it lasts: riders at different speeds pass through each other's phase)
  return found.filter(f => f.kind !== 'in-step' || f.to - f.t > 1.5).map(f => ({ kind: f.kind, who: f.who, t: f.t, to: f.to, n: f.n, text: f.text }));
}

/** A stride of a path as a table, for a guide or a test: the frames (at fps) each hoof is down, from one left-hind footfall to the next, and the frames in the air. */
export function strideTable(path, near, fps = FPS) {
  const L = path.stances[2], k = L.findIndex(s => s.td >= near); if (k < 0 || !L[k + 1]) return null;
  const a = L[k].td, b = L[k + 1].td, frames = Math.round((b - a) * fps), rows = [0, 1, 2, 3].map(leg => { const out = []; for (let f = 0; f < frames; f++) { const t = a + (f + .5) / fps; out.push(path.stances[leg].some(s => t >= s.td && t < s.lo) ? 1 : 0); } return out; });
  const air = rows[0].map((_, f) => rows.every(r => !r[f]) ? 1 : 0), s = path.sample((a + b) / 2);
  return { from: a, to: b, frames, period: b - a, speed: s.v, travel: Math.hypot(path.sample(b).x - path.sample(a).x, path.sample(b).z - path.sample(a).z), down: Object.fromEntries(LEGS.map((n, i) => [n, rows[i]])), air: air.reduce((x, y) => x + y, 0), land: Object.fromEntries(LEGS.map((n, i) => { const st = path.stances[i].find(x => x.td >= a - 1e-6 && x.td < b - 1e-6); return [n, st ? +((st.td - a) / (b - a)).toFixed(3) : null]; })) };
}
