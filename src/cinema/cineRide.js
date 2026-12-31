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
import { FROG_COLORS, FROG_MODEL, frogSkinPath } from '../frogBehavior.js';
import { RAVAGER_MODEL, RAVAGER_SKIN_PATH } from '../ravagerModel.js';
import { HOGLIN_MODEL, HOGLIN_SKIN_PATH, ZOGLIN_SKIN_PATH } from '../hoglinModel.js';
import { buildVanillaModel, vanillaFaceRects, vanillaCubeGeometry, vanillaCubeCentre, vanillaTurn } from '../mobVisuals/vanillaModel.js';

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
  // (a mount that is not a horse, createRideBeast: its own legs' measures at its own scale, and the gaits of a horse whose legs are as long, which is its `size`)
  const own = horse?.rideDims ?? null;
  if (!own) checkSize(size, 'a route for a horse'); const pace = paceOf(size), gaitAt_ = v => gaitAt(v, size), strideTime_ = v => strideTime(v, size);
  const D = own ? Object.fromEntries(Object.entries(own).map(([k, v]) => [k, v * horse.rideScale])) : Object.fromEntries(Object.entries(HORSE).map(([k, v]) => [k, Array.isArray(v) ? v.map(x => x * size) : v * size]));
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
  // (a mount that hops, the game's frog: where it is going is the route's, and it gets there in hops: planHops)
  const hops = horse?.hop ? planHops(sample, t0, t1, horse.hop) : null;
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
    return { ...c, hooves: c.legs, neck, headDown, ears, tail, tailSide, mane, headYaw: clamp(c.turn * .22, -.5, .5), D, ...(hops ? { hop: hopAt(hops, t) } : {}) };
  }
  /** Every hoof that comes down between two times: [{ t, leg, p, v, gait, slide }] (for the dust and the sound). */
  const footfalls = (from = tA, to = tB) => stances.flatMap((L, leg) => L.filter(s => s.td >= from && s.td <= to).map(s => { const m = sample(s.td); return { t: s.td, leg, p: s.p, v: m.v, yaw: m.yaw, gait: gaitAt_(m.v).name, slide: s.slide ?? null }; })).sort((a, b) => a.t - b.t);
  return { at, core, sample, stances, footfalls, t0: tA, t1: tB, keys: K, D, size, pace, gaitAt: gaitAt_, strideTime: strideTime_, skids, rears: REAR, rearAt, top: Math.max(...Vs) };
}

// ------------------------------------------------------------------ hops: a mount that hops along its route (the game's frog)
/**
 * The hops of a hopper along a route (ridePath does this for a mount with `hop`): the route says where it is going; the
 * frog sits until the route's point is half a hop ahead of it (or at the route's end), crouches (H.crouch frames), jumps a
 * hop's length on an arc H.height high (longer when the route runs away from it: it lands where the route will be a whole
 * hop later), lands and settles (H.land frames). Distances are along the route. H: { len, height (m), crouch, land (frames) }.
 * -> { list: [{ crouch, t0 (leaves the ground), t1 (lands), settle, a, b ([x, z] it leaves from and lands at), h, yaw }], start, startYaw }
 */
export function planHops(sample, t0, t1, H, rate = 120) {
  const g = 9.8, N = Math.max(2, Math.ceil((t1 - t0) * rate) + 1), ts = i => t0 + i / rate, P = [], S = new Float64Array(N);
  for (let i = 0; i < N; i++) { const p = sample(ts(i)); P.push(p); S[i] = i ? S[i - 1] + Math.hypot(p.x - P[i - 1].x, p.z - P[i - 1].z) : 0; }
  const end = S[N - 1], at = d => { let lo = 0, hi = N - 1; while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (S[mid] < d) lo = mid; else hi = mid; } const k = S[hi] > S[lo] ? clamp((d - S[lo]) / (S[hi] - S[lo])) : 0; return [lerp(P[lo].x, P[hi].x, k), lerp(P[lo].z, P[hi].z, k)]; };
  const Sat = t => S[clamp(Math.round((t - t0) * rate), 0, N - 1)], Tc = H.crouch / FPS, Tl = H.land / FPS, Ta0 = 2 * Math.sqrt(2 * H.height / g), list = [];
  let sf = 0, free = -Infinity;
  for (let i = 0; i < N; i++) {
    const t = ts(i), left = end - sf;
    if (left < .2 * H.len || t < free + Tc || t < t0 + Tc || S[i] - sf < Math.min(H.len / 2, left) - 1e-6) continue;
    const len = Math.min(left, Math.max(H.len, Sat(t + Ta0 + Tc + Tl) - sf)), h = H.height * clamp(len / H.len, .5, 1.4), Ta = 2 * Math.sqrt(2 * h / g), a = at(sf), b = at(sf + len);
    list.push({ crouch: t - Tc, t0: t, t1: t + Ta, settle: t + Ta + Tl, a, b, h, len, yaw: headingOf(b[0] - a[0], b[1] - a[1]) });
    sf += len; free = t + Ta + Tl;
  }
  return { list, start: at(0), startYaw: P[0].yaw };
}
/** Where a hopper is at t: { x, z, y (over the ground), yaw, phase: 'sit' | 'crouch' | 'air' | 'land', k (0-1 through the phase), h (the hop's height) }. */
export function hopAt(H, t) {
  const L = H.list; let k = -1; while (k + 1 < L.length && L[k + 1].crouch <= t) k++;
  const cur = k >= 0 ? L[k] : null, yaw0 = k > 0 ? L[k - 1].yaw : L[0]?.yaw ?? H.startYaw;
  if (!cur) return { x: H.start[0], z: H.start[1], y: 0, yaw: yaw0, phase: 'sit', k: 0, h: 0 };
  if (t < cur.t0) { const u = (t - cur.crouch) / (cur.t0 - cur.crouch); return { x: cur.a[0], z: cur.a[1], y: 0, yaw: yaw0 + wrap(cur.yaw - yaw0) * ease(u), phase: 'crouch', k: u, h: cur.h }; }
  if (t < cur.t1) { const u = (t - cur.t0) / (cur.t1 - cur.t0); return { x: lerp(cur.a[0], cur.b[0], u), z: lerp(cur.a[1], cur.b[1], u), y: 4 * cur.h * u * (1 - u), yaw: cur.yaw, phase: 'air', k: u, h: cur.h }; }
  if (t < cur.settle) return { x: cur.b[0], z: cur.b[1], y: 0, yaw: cur.yaw, phase: 'land', k: (t - cur.t1) / (cur.settle - cur.t1), h: cur.h };
  return { x: cur.b[0], z: cur.b[1], y: 0, yaw: cur.yaw, phase: 'sit', k: 0, h: 0 };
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
export function seatPlan(size, rider = CAST_RIDER, { pad = null, frame = null } = {}) {
  // frame: a back that is not the game's horse's (createRideBeast), in metres: { half (the barrel's half width), seatHalf (the saddle's, or the back's flat top), over (the saddle's top over the barrel's) }
  const L = legsOf(rider), key = `${size}|${pad}|${L.scale}|${L.legLen}|${L.legJoint}|${L.hipX}|${L.legHalf}${frame ? `|${frame.half}|${frame.seatHalf}|${frame.over}|${frame.legs ?? ''}` : ''}`;
  if (_plans.has(key)) return _plans.get(key);
  if (frame?.legs === 'forward') { const plan = forwardSeat(L, frame, pad ?? 0, size); _plans.set(key, plan); return plan; }
  const s = L.scale, a = L.legLen * L.legJoint * s, b = L.legLen * (1 - L.legJoint) * s, hx = L.hipX * s, r = L.legHalf * s, gap = L.gap * s;
  const W = frame ? frame.half : MODEL.barrelHalf * size, sig = frame ? 1 : Math.min(size, SADDLE_SIZE), Sw = frame ? frame.seatHalf : MODEL.seatHalf * sig, over0 = frame ? frame.over : (MODEL.seatTop - MODEL.barrelTop) * sig, D2R = PI / 180, phi = SEAT.thighDown * D2R;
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
 * The seat on a back far wider than a rider's thighs reach (the game's ravager and hoglin, createRideBeast's
 * `seat.legs: 'forward'`): the game's own riding pose, in which every rider of the game sits (vanilla's HumanoidModel
 * `riding`: the legs out in front, splayed pi/10 to each side, nearly level). Here the legs lie forward over the back:
 * splayed 18 degrees, the knee bent 8, dropped just enough that the boot rests on the back (pressing it 4 cm at most),
 * level when the hips sit lower than that. Same measures as seatPlan's (lateral, up from the back's top, forward). A
 * back too narrow for the boots at 18 degrees closes the splay a degree at a time, down to 12 (vanilla's hoglin, 16
 * texels wide, under a big rider: build-critic round 02 of episode 1, Tusker-Khan).
 */
export const FORWARD_SEAT = { out: 18, outMin: 12, knee: 8, dropMax: 30 };
function forwardSeat(L, frame, p, size) {
  let err = null;
  for (let o = FORWARD_SEAT.out; o >= FORWARD_SEAT.outMin; o--) { try { return forwardSeatAt(L, frame, p, size, o); } catch (e) { err = e; } }
  throw err;
}
function forwardSeatAt(L, frame, p, size, outDeg) {
  const D2R = PI / 180, s = L.scale, a = L.legLen * L.legJoint * s, b = L.legLen * (1 - L.legJoint) * s, hx = L.hipX * s, r = L.legHalf * s, gap = L.gap * s;
  const hs = frame.over + p, hipY = hs + gap, out = outDeg * D2R, bend = FORWARD_SEAT.knee * D2R;
  // the chord from the hip to the ankle drops so that the boot's underside meets the back (a boot may press SEAT.press into it)
  const drop = Math.asin(clamp((hipY - r + SEAT.press) / (a + b), 0, Math.sin(FORWARD_SEAT.dropMax * D2R)));
  const dir = phi => [Math.sin(out) * Math.cos(phi), -Math.sin(phi), Math.cos(out) * Math.cos(phi)];
  const t = dir(drop - bend / 2), sh = dir(drop + bend / 2), knee = [hx + a * t[0], hipY + a * t[1], a * t[2]], ankle = [knee[0] + b * sh[0], knee[1] + b * sh[1], knee[2] + b * sh[2]];
  if (ankle[0] + r > frame.half) throw new Error(`cineRide.seatPlan: the back (${(2 * frame.half).toFixed(2)} m wide) is too narrow for a rider whose legs lie forward over it (${(2 * (ankle[0] + r)).toFixed(2)} m from boot to boot)`);
  return { size, saddle: 1, pad: p, seatOver: hs, hips: [hx, hipY, 0], knee, ankle, thighFwd: 90, shinOut: 0, kneeBend: FORWARD_SEAT.knee, clear: +(ankle[1] - r).toFixed(4), legs: 'forward', drop: +(drop / D2R).toFixed(1), out: outDeg };
}
/**
 * The heights and lengths a lens needs of a horse and (optionally) a rider seated on it, standing, in metres over the
 * ground: { length, width, top (the ears), back (the saddle's top), belly, barrelTop, hips, chest, eyes, head (the top of
 * his head), knee, foot } (the rider's from seatPlan and his proportions). A lens frames a mount of any size from these.
 */
export function mountMeasure(horse, rider = CAST_RIDER) {
  const m = horse.measure, P = horse.seatPlanFor ? horse.seatPlanFor(rider) : seatPlan(horse.size, rider, { pad: horse.pad }), s = legsOf(rider).scale, g = m.barrelTop;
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
 *   stand: 0-.2 m: he stands in the stirrups, his hips this far over the sitting seat (a horse standing still, a man looking far; 2026-12-11)
 *   hands: 'reins' (a rein in each fist), 'left' (both in the left fist: the right hand has a weapon), 'none' (both
 *          hands busy: the reins lie knotted on the neck)
 *   look: a world point the head turns to; extra: pose keys laid over (twist, headYaw, an arm)
 * Returns pose keys { x, y, z, yaw, roll, lean, legL, legR, kneeL, kneeR, legLz, legRz, ikL?, ikR?, ride: true, ... }
 * plus `_seat` (what finishSeat needs). Pose the figure with them, then call finishSeat(horse, rider, q).
 */
export function seatRider(horse, rider, st, { style = null, steady: steadyK = style === 'steady' ? 1 : 0, hands = 'reins', extra = {}, path = null, stand = 0 } = {}) {
  const k = horse.size, s = rider.baseScale ?? 1, D = HORSE, g = st.gait, w = g.w;
  horse.updateMatrixWorld(true);
  const seatW = horse.seatWorld(), bq = horse.body.getWorldQuaternion(new T.Quaternion()), up = V(0, 1, 0).applyQuaternion(bq), fwd = V(0, 0, -1).applyQuaternion(bq), right = V(1, 0, 0).applyQuaternion(bq);
  // (a mount with no stirrups, createRideBeast: nothing to rise from, he sits its trot)
  const mode = steadyK > .02 ? 'steady' : style && style !== 'steady' ? style : w.trot > .6 && !horse.rideDims ? 'rise' : 'seat';
  // how far the hips are over the saddle's top: sitting, the thighs' underside is on it
  let gap = (.1 + stand) * s, steady = null;   // (stand: m the hips are raised over the sitting seat, the legs straightening in the stirrups: standing in them, 0-.2; the rider audit allows +20 cm)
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
  const plan = horse.seatPlanFor ? horse.seatPlanFor(rider) : seatPlan(horse.size, rider, { pad: horse.pad }), mesh = horse.model.mesh, inMesh = horse.seatPoint ?? ((p, side) => mesh.localToWorld(V(-side * p[0] / k, MODEL.barrelTop + p[1] / k, -.08 + p[2] / k)));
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
 *   { quick: true }: a soldier in a hurry instead (quickOn: he runs in and vaults on; its own options pass through).
 */
export function getOn(horse, rider, path, { at, side = 'L', step = 0, groundAt = () => 0, quick = false, ...hurry } = {}) {
  if (quick) return quickOn(horse, rider, path, { at, side, step, groundAt, ...hurry });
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
 *   { quick: true }: a soldier in a hurry instead (quickOff: off a moving horse and away running; its own options pass through).
 *   { wide: true }: his hands go apart on the horse's back as he slides, wider than his head, and come down past his sides as
 *   he lands. Without it the saddle's edge is so short that a hanging man's hands are inside his own head (a film figure's
 *   head is half a metre wide): give it to every dismount that a lens sees from the slide on.
 */
export function getOff(horse, rider, path, { at, side = 'L', groundAt = () => 0, quick = false, wide = false, ...hurry } = {}) {
  if (quick) return quickOff(horse, rider, path, { at, side, groundAt, ...hurry });
  if (side !== 'L') throw new Error('cineRide.getOff: to the near (left) side only, so far');
  const s = rider.baseScale ?? 1, leg = rider.legLen * s, F = 1 / FPS, plan = mountPlan(horse, rider, { climb: false }), arm = ((rider.armLen ?? .75) + .06) * s, P = seatPlan(horse.size, rider, { pad: horse.pad }), gx = Math.abs(rider.legL.position.x) * s;
  const st0 = path.at(at); horse.pose(st0); const G = groundAt(st0.x, st0.z), Gw = G, K0 = sideOf(horse, side, plan, G), yawRide = st0.yaw, yawSq = yawTo(-K0.near.x, -K0.near.z);
  // (hanging from the saddle's near edge on straight arms, his body against the horse's side: the arms are not quite upright)
  const dxHang = K0.W + .17 * s - MODEL.seatHalf * K0.sig, hangY = (Gw + plan.saddle) + .03 - Math.sqrt(Math.max(0, arm * arm - dxHang * dxHang)) - .72 * s, standY = G + leg, endY = Math.max(hangY, standY), dropH = Math.max(0, hangY - standY), tDrop = Math.sqrt(2 * dropH / 9.8);
  const f = { lean: 8, swing: 22 }; f.slide = f.swing + Math.round(10 + 16 * ((Gw + plan.top) - endY));
  const tf = k => at + f[k] * F, tLand = tf('slide') + tDrop, tUp = tLand + 12 * F, yawEnd = yawTo(K0.fwd.x, K0.fwd.z) + .5;
  // (wide: where a hand lies on the back's near edge, k 1 toward the horse's head and -1 toward its tail; and the way it comes down from there, out past his side: u 0 on the back, 1 at `to`)
  const apart = .5 * s, tHands = tLand + 10 * F, shoulderX = Math.abs(rider.armL.position.x) * s, onBack = (K, k) => K.seat.clone().addScaledVector(K.fwd, k * apart).addScaledVector(K.near, K.W - .03).setY(G + horse.measure.barrelTop + .05);
  const comesDown = (K, k, to, u) => via(onBack(K, k), K.seat.clone().addScaledVector(K.fwd, k * .72 * s).addScaledVector(K.near, K.W + .3 * s).setY(standY + .66 * s), to, u);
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
      if (wide) { const w = ease(span(uD, 0, .45)); hL = K.pommel.clone().lerp(onBack(K, 1), w); hR = K.middle.clone().lerp(onBack(K, -1), w); }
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
    if (wide && t >= tf('slide')) {   // (both hands come down past his sides, the near one to the reins, the other to hang; the same path through the drop and the landing)
      const base = (dropH > 0 ? hipsOut : hipsSide).clone().setY(standY), u = ease(span(t, tf('slide'), tHands));
      hL = comesDown(K, 1, base.clone().addScaledVector(K.fwd, .32 * s).addScaledVector(K.near, -.12 * s).setY(standY + .42 * s), u);
      hR = t < tHands ? comesDown(K, -1, base.clone().addScaledVector(K.fwd, -shoulderX).addScaledVector(K.near, -.04 * s).setY(standY - .07 * s), u) : null;
    }
    const yq = new T.Quaternion().setFromEuler(new T.Euler(0, yaw, 0, 'YXZ')), fw = V(0, 0, -1).applyQuaternion(yq), rt = V(1, 0, 0).applyQuaternion(yq);
    const seated = phase === 'lean' || phase === 'swing', poleL = seated ? H.clone().addScaledVector(K.near, 1).addScaledVector(K.fwd, .4) : H.clone().addScaledVector(fw, 1).addScaledVector(K.near, .8);
    poleR ??= seated ? H.clone().addScaledVector(K.near, -1).addScaledVector(K.fwd, .4) : H.clone().addScaledVector(fw, 1).addScaledVector(K.near, .8);
    const q = bodyKeys(rider, H, yaw, [aL, aR], [poleL, poleR], { lean, spine: .1 * lean, headPitch: .2 * lean, ikL: hL.toArray(), ...(hR ? { ikR: hR.toArray() } : {}), ...(squash !== 1 ? { squash } : {}) });
    q._onoff = { phase, kind: 'off', holds: { L: phase === 'drop' || (wide && phase === 'land') ? null : hL, R: phase === 'drop' || (wide && phase === 'land') ? null : hR }, stirrup: t >= tf('swing') ? null : null, footOn: t < tf('swing'), weight: false, reinHand: 'L', seatedFar: phase === 'lean', grounded: t >= tLand };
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

// ------------------------------------------------------------------ in a hurry: the quick mount and the quick dismount
// The user, 2026-11-27 (about 17:45): "Currently the getting on and off horse is fine but it is how people do it when
// there is nothing urgent. Have a fast hop on and off the horse version to represent the way soldiers do it at war
// time." The trailer shows no mount and no dismount. These follow the cavalry's vault (a manual of the 1860s: "seize the
// mane with the left hand ... raise yourself lightly on the two wrists, the body straight; pass the right leg extended
// over the croup of the horse, without touching him"; off the same way, landing "lightly on the toes, bending the knees
// a little") and the vaulter's vault-on (run in beside the horse's shoulder, the hands on the grips, a jump off both
// feet, the right leg swung up at once, down erect in the seat), at a soldier's strength: what his legs and arms can do
// decides which horses he can get onto this way, and gravity decides how long each part takes.
/**
 * A soldier's strength in a hurry (metres for the cast's legs of 0.75 m; a rider's own legs scale them):
 *   spring   how far his legs alone lift his hips over standing, off both feet at the end of a run (a fit man's
 *            standing jump is 0.45-0.5 m; the run adds a little)
 *   arms     the most of his weight his arms carry on the saddle while he rises up it or slides down it: the rest is
 *            gravity's, so a rise slows by at least 40% of gravity and a slide speeds up by at least as much
 *   run      (m/s) the fastest he runs beside a horse, or lands from one and runs on
 *   drop     the most his soles fall free to the ground; more, and he slides down the horse's side on his near hand first
 *   takeoff  how far his hips may pass over his planted feet each way while he crouches and springs beside a moving horse
 *            (it sets how fast a horse may be going when he vaults on beside it)
 */
export const QUICK = { spring: .55, arms: .6, run: 6.5, drop: 1.5, takeoff: .3 };
const GRAV = 9.8;
/** The frames of the quick moves (30 a second): on, from the hands on the saddle; off, from the first move in the saddle. */
export const QUICK_FRAMES = { on: { plant: 1, crouch: 3, push: 3, over: 9, seat: 3 }, off: { lean: 3, rise: 4, swing: 7 } };
/**
 * What it takes a rider to get onto, and off, a horse of this size in a hurry (metres over the ground under him):
 *   { saddle (its top), stand (his hips over his soles, legs all but straight), take (his hips as he leaves the ground),
 *     top (his hips just over the saddle, to swing the leg over), rise (take to top), spring (what his legs give),
 *     most (the highest rise his spring and his arms can make), u0 (m/s: his hips' speed up as he leaves the ground),
 *     decel (m/s2: how fast the rise slows: gravity, less what his arms carry), share (of his weight his arms carry),
 *     climb (s: from leaving the ground to the top), slide (getting off: how far he slides down on his near hand before
 *     he lets go), drop (how far his soles then fall), step }
 * Throws, unless { climb: false }, when the rise is more than `most`: "needs a step of ... m".
 */
export function quickPlan(horse, rider = CAST_RIDER, { step = 0, climb = true } = {}) {
  const L = legsOf(rider), s = L.scale, leg = L.legLen * s, k = leg / .75, arm = ((rider.armLen ?? .75) + .06) * s, M = horse.measure, Hs = M.back;
  const stand = .055 * s + .97 * leg, take = step + stand, top = Hs + .05 * s, rise = top - take, J = QUICK.spring * k, most = J / (1 - QUICK.arms);
  if (climb && rise > most + 1e-9) throw new Error(`cineRide.quickPlan: a rider whose legs are ${leg.toFixed(2)} m cannot vault onto a horse of size ${horse.size} (its saddle ${Hs.toFixed(2)} m up) in a hurry: his hips must rise ${rise.toFixed(2)} m from the ground, and his spring (${J.toFixed(2)} m) with his arms carrying ${Math.round(QUICK.arms * 100)}% of his weight lifts them ${most.toFixed(2)} m at most; he needs a step of ${(rise - most).toFixed(2)} m or more (quickOn's step), or the calm getOn with its step, or a smaller horse (QUICK)`);
  const free = rise <= J, u0 = Math.sqrt(2 * GRAV * Math.max(.02, free ? rise : J)), decel = free ? GRAV : u0 * u0 / (2 * rise);
  // getting off: hanging from the saddle's near edge on a straight arm is the lowest he can let go from (getOff's hang)
  const sig = horse.saddleSize ?? SADDLE_SIZE, dx = M.barrelHalf + .17 * s - MODEL.seatHalf * sig, hang = Hs + .03 - Math.sqrt(Math.max(0, arm * arm - dx * dx)) - .72 * s;
  const dropMost = QUICK.drop * k, low = Math.max(hang, stand + dropMost), slide = Math.max(0, top - low);
  return { saddle: Hs, stand, take, top, rise, spring: J, most, u0, decel, share: 1 - decel / GRAV, climb: u0 / decel, slide, drop: (slide > 0 ? low : top) - stand, hang, step };
}
/** A man's steps a second at a speed for his legs (cineGait.js's Froude scaling, its run's cadence), and how much of a run it is. */
function cadenceOf(v, leg) { const fr = v * v / (GRAV * leg), root = Math.sqrt(GRAV / leg), sf = Math.sqrt(fr), run = clamp((fr - .42) / .18); return { c: Math.max(1.2, lerp(root * (.33 + .65 * sf), root * (.45 + .37 * sf), run)), run }; }
/**
 * The footfalls of a man on a track, so that each foot stands still on its spot while it bears weight. track(t) -> V
 * (his hips over the ground). From t0 his feet are planted at start [L, R] until `free` (the first, `first`, lifts then);
 * then they come down in turn by the cadence of his speed, each a little ahead of his hips, and lift behind them.
 * end { at, L, R }: both feet come down together on these points at `at` (a take-off) and stay. count0: how much of a step
 * is already taken at `free` (a man landing at a run steps at once). -> feet(t) [{ p, planted, id }, x2]
 */
function footfalls(track, { t0, t1, leg, gx, start, free = t0, first = 0, end = null, lift = .16, s = 1, count0 = 0 }) {
  const dt = 1 / 240, plants = [[{ on: -Infinity, off: Infinity, p: start[0].clone(), id: 0 }], [{ on: -Infinity, off: Infinity, p: start[1].clone(), id: 1 }]];
  plants[first][0].off = free;
  let n = 0, count = count0, foot = first, id = 2;
  const stop = end ? end.at - 3 / FPS : t1;
  for (let t = free; t < stop; t += dt) {
    const a = track(t), b = track(t + dt), v = a.distanceTo(b) / dt, { c, run } = cadenceOf(Math.max(v, .3), leg);
    count += c * dt; if (count < 1) continue; count -= 1; n++;
    const Ts = 1 / c, duty = lerp(.85, .5, run), land = t, ahead = track(t + .5 * duty * Ts), dir = ahead.clone().sub(a).setY(0);
    if (dir.lengthSq() < 1e-8) dir.set(0, 0, -1); dir.normalize();
    const side = V(-dir.z, 0, dir.x).multiplyScalar(foot === 0 ? -gx : gx);         // (V(-dz, 0, dx) is his right: the left foot goes the other way)
    const prevF = plants[foot].at(-1); prevF.off = Math.min(prevF.off, land - .35 * Ts);   // (the foot that lands lifted earlier, and swings)
    plants[foot].push({ on: land, off: Infinity, p: ahead.clone().add(side), id: id++, dur: duty * Ts });
    const other = 1 - foot, pr = plants[other].at(-1); pr.off = Math.min(pr.off, Math.max(pr.on + .05, land + (duty - 1) * Ts));
    foot = other;
  }
  for (const P0 of plants) { const last = P0.at(-1); if (last.dur) last.off = Math.min(last.off, last.on + last.dur); }   // (a step the loop did not follow lifts when its stance is over)
  if (end) for (const f of [0, 1]) { const last = plants[f].at(-1); last.off = Math.min(last.off, end.at - 2.5 / FPS); plants[f].push({ on: end.at, off: Infinity, p: (f ? end.R : end.L).clone(), id: id++ }); }
  const feet = t => plants.map(P => {
    let i = P.findLastIndex(q => q.on <= t); if (i < 0) i = 0; const q = P[i];
    if (t < q.off) return { p: q.p.clone(), planted: true, id: q.id };
    const nx = P[i + 1]; if (!nx) return { p: q.p.clone(), planted: true, id: q.id };
    const u = clamp((t - q.off) / Math.max(1e-3, nx.on - q.off)), p = q.p.clone().lerp(nx.p, ease(u)); p.y += lift * s * Math.sin(PI * u);
    return { p, planted: false, id: -1 };
  });
  feet.plants = plants; feet.steps = n;
  return feet;
}
/** Points a running man's fists pump through (world), turned to yaw, his hips at H: one forward as the other goes back, the elbows near square. */
function pumpHands(H, yaw, ph, s, k = 1) {
  const q = new T.Quaternion().setFromEuler(new T.Euler(0, yaw, 0, 'YXZ')), f = V(0, 0, -1).applyQuaternion(q), r = V(1, 0, 0).applyQuaternion(q), sw = Math.sin(ph) * k;
  return [-1, 1].map((side, i) => H.clone().addScaledVector(UP(), (.5 + .1 * (i ? sw : -sw)) * s).addScaledVector(f, (.12 + .2 * (i ? sw : -sw)) * s).addScaledVector(r, side * .3 * s));
}
/** A figure's right at yaw. */
const rightOf = yaw => V(1, 0, 0).applyQuaternion(new T.Quaternion().setFromEuler(new T.Euler(0, yaw, 0, 'YXZ')));
/**
 * Where a soldier carries his sword fist when he rides or gets off with his blade out (world): up before his right
 * shoulder, clear of the horse's neck. armedCarry(rider, hips, yaw, ready = 0): ready 1 is the fist held out before him as
 * he runs on foot. A film riding him with hands 'left' puts his right fist here (ikR) so quickOff's { armed } starts
 * where he is.
 */
export function armedCarry(rider, H, yaw, ready = 0) { const s = rider.baseScale ?? 1, r = rightOf(yaw), f = V(-Math.sin(yaw), 0, -Math.cos(yaw)); return H.clone().addScaledVector(UP(), lerp(.62, .58, ready) * s).addScaledVector(r, lerp(.36, .3, ready) * s).addScaledVector(f, lerp(.3, .42, ready) * s); }
/** A horse's place over the ground at t from its route alone (nothing posed): where it is, its forward and its near side. */
function groundFrame(path, t, side) { const s = path.sample(t), fwd = V(-Math.sin(s.yaw), 0, -Math.cos(s.yaw)), right = V(Math.cos(s.yaw), 0, -Math.sin(s.yaw)); return { p: V(s.x, 0, s.z), fwd, near: right.multiplyScalar(side === 'R' ? 1 : -1), v: s.v, yaw: s.yaw }; }
/** Points on the saddle's near side a man beside it takes hold of in a hurry (world): its front (the reins in that hand) and its back corner. */
const nearGrips = (K, s) => ({ front: K.seat.clone().addScaledVector(K.fwd, .24 * K.sig).addScaledVector(K.near, .31 * K.sig).setY(K.seat.y - .01), back: K.seat.clone().addScaledVector(K.fwd, -.2 * K.sig).addScaledVector(K.near, .33 * K.sig).setY(K.seat.y - .03) });
/**
 * A soldier with no time gets onto his horse from its near (left) side: he runs in beside it, his hands go to the
 * saddle's front (the reins in that hand) and its near back corner, both feet come down together, a crouch of 3 frames,
 * and he springs: his arms carry some of his weight up the saddle (QUICK.arms at most) and his hips rise as gravity and
 * that allow, to just over the saddle; the right leg swings up behind him and over the croup as he turns to face
 * forward, and he is down in the seat. No foot in a stirrup. The horse may stand or walk on (he runs beside it at its
 * speed); it can go off the moment he is seated: ride him with seatRider from fn.seated.
 *   quickOn(horse, rider, path, { at (his hands on the saddle), from (he is running in: default at - 0.8), back, out
 *     (where he runs in from at `from`: metres behind the take-off spot and out from it, in the horse's frame), step,
 *     groundAt }) -> fn(t): pose keys from `from` until fn.seated (null outside)
 *   fn.horse(st, t): the horse under his weight; fn.finish(q): the shins, the stirrups, the reins (finishQuick);
 *   fn.from, fn.at, fn.plant (both feet down), fn.take (he leaves the ground), fn.top, fn.seated (s); fn.plan
 *   (quickPlan); fn.footfalls ([t], for the sound); fn.spot(t) (his hips over the ground while he runs in).
 * Throws when the horse is too tall for it (quickPlan), or going too fast for him to spring beside it (QUICK.takeoff).
 */
export function quickOn(horse, rider, path, { at, from = at - .8, side = 'L', step = 0, groundAt = () => 0, back = null, out = null } = {}) {
  if (side !== 'L') throw new Error('cineRide.quickOn: from the near (left) side only, so far');
  const s = rider.baseScale ?? 1, leg = rider.legLen * s, k = leg / .75, F = 1 / FPS, plan = quickPlan(horse, rider, { step }), P = seatPlan(horse.size, rider, { pad: horse.pad }), gx = Math.abs(rider.legL.position.x) * s, QF = QUICK_FRAMES.on;
  const st0 = path.at(at), G = groundAt(st0.x, st0.z), Gs = G + step;
  const tPlant = at + QF.plant * F, tCrouch = tPlant + QF.crouch * F, tTake = tCrouch + QF.push * F, tTop = tTake + plan.climb, tOver = tTop + QF.over * F, tSeat = tOver + QF.seat * F;
  const vMax = Math.max(path.sample(tPlant).v, path.sample(tTake).v), contact = tTake - tPlant;
  if (vMax * contact > 2 * QUICK.takeoff * k + 1e-9) throw new Error(`cineRide.quickOn: the horse is going ${vMax.toFixed(1)} m/s as he springs: in the ${Math.round(contact * FPS)} frames his feet are down his hips would pass ${(vMax * contact).toFixed(2)} m over them (at most ${(2 * QUICK.takeoff * k).toFixed(2)}): a horse at a walk, or standing (QUICK.takeoff)`);
  const moving = path.sample(from).v > .3 || vMax > .3, BACK = back ?? (moving ? 1.3 : 2.6) * s, OUT = out ?? .8 * s;
  /** The horse under him: as his arms pull on the saddle and he springs it rolls toward him and dips, its head up and an ear back to him; it gives again as he comes down in the seat. */
  const horseAt = (st, t) => { const pull = Math.sin(PI * span(t, at, tTop + 2 * F)), sit = Math.sin(PI * span(t, tOver - 2 * F, tSeat + 5 * F)), e = span(t, at - .3, tSeat + .4);
    return { ...st, roll: st.roll - .045 * pull - .02 * sit, Hf: st.Hf - .02 * horse.size * pull - .025 * horse.size * sit, Hh: st.Hh - .012 * horse.size * pull - .03 * horse.size * sit, headDown: st.headDown - .14 * Math.sin(PI * e), ears: [st.ears[0] - .55 * Math.sin(PI * e), st.ears[1]] }; };
  // the spot he springs from, beside the saddle, in the horse's own ground frame (worked once, on the horse as it stands at `at`)
  const spotLocal = (() => { horse.pose(horseAt(st0, at)); const K = sideOf(horse, side, { stirrup: 0 }, G), g = groundFrame(path, at, side), d = K.seat.clone().addScaledVector(K.near, K.W + .26 * s).addScaledVector(K.fwd, .1 * s).sub(g.p).setY(0); return [d.dot(g.fwd), d.dot(g.near)]; })();
  const spotAt = t => { const g = groundFrame(path, t, side); return g.p.clone().addScaledVector(g.fwd, spotLocal[0]).addScaledVector(g.near, spotLocal[1]).setY(Gs + .055 * s); };
  const yawIn = g => yawTo(g.fwd.x * Math.cos(.6) - g.near.x * Math.sin(.6), g.fwd.z * Math.cos(.6) - g.near.z * Math.sin(.6));   // (forward, turned 34 degrees in to the horse)
  // the take-off: both feet come down beside the saddle where the horse will be half-way through his crouch and spring
  const tMid = (tPlant + tTake) / 2, yawPlant0 = yawIn(groundFrame(path, tMid, side)), rP = rightOf(yawPlant0), mid = spotAt(tMid);
  const endL = mid.clone().addScaledVector(rP, -gx), endR = mid.clone().addScaledVector(rP, gx);
  // running in: from behind the spot and out from it, closing on it (in the horse's frame) as (1 - u)^1.5, so he arrives at the horse's own speed
  const track = t => { const g = groundFrame(path, t, side), u = (t - from) / (tPlant - from), w = Math.max(0, 1 - u) ** 1.5; return spotAt(t).addScaledVector(g.fwd, -BACK * w).addScaledVector(g.near, OUT * w); };
  const t0 = from - .6, startP = (() => { const a = track(t0), b = track(t0 + .05), d = b.clone().sub(a).setY(0).normalize(), r = V(-d.z, 0, d.x); return [a.clone().addScaledVector(r, -gx), a.clone().addScaledVector(r, gx)]; })();
  const feet = footfalls(track, { t0, t1: tPlant, leg, gx, start: startP, free: t0, first: 0, end: { at: tPlant, L: endL, R: endR }, s });
  const runYaw = t => { const a = track(t - .03), b = track(t + .03); return yawTo(b.x - a.x, b.z - a.z); };
  const yLow = Gs + plan.stand - plan.u0 * (QF.push * F) / 2, yGather = Gs + plan.stand - .12 * s, runH = Gs + .055 * s + .84 * leg;   // (the push from the crouch's bottom to straight legs ends at u0: a constant push)
  const fn = t => {
    if (t < from || t >= tSeat) return null;
    const st = horseAt(path.at(t), t); horse.pose(st); const K = sideOf(horse, side, { stirrup: 0 }, G), g = groundFrame(path, t, side), seatKeys = seatRider(horse, rider, st, { hands: 'reins' }), hipsSeat = seatKeys._seat.hipsW;
    const yawPlant = yawIn(g), yawSq = yawTo(-K.near.x, -K.near.z), yawRide = st.yaw, grip = nearGrips(K, s), spot = spotAt(t);
    const hipsTop = K.seat.clone().addScaledVector(K.near, K.sig * MODEL.seatHalf + .14 * s).setY(G + plan.top), farA = seatAnkle(horse, P, side, false), nearA = seatAnkle(horse, P, side, true);
    // (the right leg swings up behind him as he rises, outside the horse: at the top his foot is near his hips' height, ready to go over the croup)
    const behindOf = (H, u = 1) => H.clone().addScaledVector(K.fwd, -.95 * s).addScaledVector(K.near, .3 * s).addScaledVector(UP(), lerp(-.5, .02, u) * s);   // ("the right leg extended": nearly straight)
    let H, yaw, lean, aL, aR, hL, hR, poleL = null, poleR = null, phase, air = false, planted = [false, false], ids = [-1, -1];
    if (t < tPlant) {
      // running in: his own steps (each foot still on its spot while it bears weight), his fists pumping, then reaching for the saddle; the last step gathers him
      const ft = feet(t), p = track(t), yR = runYaw(Math.min(t, at - 4 * F)), gth = ease(span(t, at - 3 * F, tPlant));
      yaw = yR + wrap(yawPlant - yR) * ease(span(t, at - 4 * F, tPlant));
      H = p.clone().setY(lerp(runH, yGather, gth) + .02 * s * Math.cos(2 * PI * 3.2 * (t - from)) * (1 - gth)); lean = lerp(.22, .4, ease(span(t, at - 6 * F, tPlant)));
      aL = ft[0].p; aR = ft[1].p; planted = [ft[0].planted, ft[1].planted]; ids = [ft[0].id, ft[1].id];
      const pump = pumpHands(H, yaw, 2 * PI * 1.6 * (t - from), s, 1 - span(t, at - 6 * F, at)), r = ease(span(t, at - 5 * F, at));
      hL = pump[0].lerp(grip.front, r); hR = pump[1].lerp(grip.back, r); phase = 'run';
    } else if (t < tTake) {
      // both feet down beside the saddle: a crouch of 3 frames (the anticipation), then the push off both, his arms pulling
      H = spot.clone();
      if (t < tCrouch) { const u = ease(span(t, tPlant, tCrouch)); H.y = lerp(yGather, yLow, u); lean = .4 + .08 * u; phase = 'crouch'; }
      else { const tau = t - tCrouch, a = plan.u0 / (QF.push * F); H.y = yLow + .5 * a * tau * tau; lean = .48 - .04 * span(t, tCrouch, tTake); phase = 'spring'; }
      yaw = yawPlant; aL = endL; aR = endR; planted = [true, true]; ids = ['takeL', 'takeR']; hL = grip.front; hR = grip.back;
    } else if (t < tTop) {
      // in the air on his arms: his hips rise and slow at the rate his arms and gravity allow; he turns square to the horse and leans in over the saddle
      const tau = t - tTake, u = span(t, tTake, tTop); H = spot.clone().lerp(hipsTop, ease(u)).setY(Gs + plan.stand + plan.u0 * tau - .5 * plan.decel * tau * tau);
      yaw = yawPlant + wrap(yawSq - yawPlant) * ease(u); lean = .44 + .18 * ease(u); air = true;
      aL = endL.clone().lerp(H.clone().addScaledVector(UP(), -leg * .96).addScaledVector(K.near, .05), ease(span(u, 0, .35)));
      // the right leg: off the ground, back and up behind him, outside the horse, ready to go over the croup
      const ur = span(u, .1, 1), bh = behindOf(H, ease(ur)); aR = endR.clone().lerp(reachOf(H, bh, leg * .98), ease(span(u, .1, .55))).lerp(reachOf(H, bh, leg * .98), span(u, .55, 1));
      poleR = H.clone().addScaledVector(K.fwd, -1).addScaledVector(K.near, .5).addScaledVector(UP(), .6); hL = grip.front; hR = grip.back; phase = 'rise';
    } else if (t < tOver) {
      // the right leg over the croup, nearly straight, as he turns to face the way the horse faces; his hips come over the saddle
      const uW = span(t, tTop, tOver), u = ease(uW); H = hipsTop.clone().lerp(hipsSeat.clone().setY(G + plan.top), u); yaw = yawSq + wrap(yawRide - yawSq) * ease(span(uW, .1, .9)); lean = .62 - .3 * u;
      aR = via(reachOf(hipsTop, behindOf(hipsTop), leg * .98), reachOf(H, K.croup.clone().setY(Math.max(K.croup.y, G + plan.top) + .14 * s), leg * .97), farA, uW);
      aL = hipsTop.clone().addScaledVector(UP(), -leg * .96).addScaledVector(K.near, .05).lerp(nearA, ease(span(uW, 0, .8))); poleL = H.clone().addScaledVector(K.near, 1).addScaledVector(K.fwd, .5);
      poleR = H.clone().addScaledVector(K.fwd, -1).addScaledVector(UP(), 1.2); hL = grip.front;
      { const kk = ease(span(uW, .05, .45)); hR = grip.back.clone().lerp(K.farPommel, kk); hR.y += .1 * s * Math.sin(PI * kk); }
      phase = 'over';
    } else {
      // down in the seat: the feet find the stirrups, the reins are gathered
      const uE = ease(span(t, tOver, tSeat)); H = hipsSeat.clone().setY(lerp(G + plan.top, hipsSeat.y, uE)); yaw = yawRide; lean = lerp(.32, seatKeys.lean, uE); aR = farA; aL = nearA;
      hL = grip.front.clone().lerp(V(...seatKeys.ikL), uE); hR = K.farPommel.clone().lerp(V(...seatKeys.ikR), uE); phase = 'seat';
    }
    const fw = V(0, 0, -1).applyQuaternion(new T.Quaternion().setFromEuler(new T.Euler(0, yaw, 0, 'YXZ'))), seated = phase === 'seat' || phase === 'over';
    poleL ??= seated ? H.clone().addScaledVector(K.near, 1).addScaledVector(K.fwd, .4) : H.clone().addScaledVector(fw, 1).addScaledVector(K.near, .3);
    poleR ??= seated ? H.clone().addScaledVector(K.near, -1).addScaledVector(K.fwd, .4) : H.clone().addScaledVector(fw, 1).addScaledVector(K.near, .3);
    const lift = .12 * s * ease(span(t, at - 4 * F, tPlant)) * (1 - ease(span(t, tTake, tTake + 6 * F)));
    const q = bodyKeys(rider, H, yaw, [aL, aR], [poleL, poleR], { lean, spine: .1 * lean, headPitch: .15 * lean, ikL: hL.toArray(), ikR: hR.toArray(), ...(lift > .001 ? { liftL: lift, liftR: lift } : {}) });
    const on = t >= at;
    q._onoff = { phase, kind: 'on', quick: true, holds: { L: on ? hL : null, R: on ? hR : null }, stirrup: null, footOn: phase === 'seat', weight: false, reinHand: on ? 'L' : null, seatedFar: phase === 'seat',
      feet: [{ p: aL, planted: planted[0], id: ids[0] }, { p: aR, planted: planted[1], id: ids[1] }], air, carry: QUICK.arms, afoot: t < tPlant, grounded: t < tTake };
    return q;
  };
  fn.horse = horseAt;
  fn.finish = q => finishQuick(horse, rider, q);
  fn.spot = track;
  const falls = []; for (const P0 of feet.plants) for (const p of P0) if (Number.isFinite(p.on) && p.on >= from && p.on < tPlant + F) falls.push(p.on); falls.sort((a, b) => a - b);
  return Object.assign(fn, { from, at, plant: tPlant, take: tTake, top: tTop, seated: tSeat, plan, footfalls: falls, moving, yaw: yawPlant0, frames: { ...QF, climb: plan.climb * FPS } });
}
/**
 * A soldier with no time gets off a horse that is still moving, or pulling up hard, to its near (left) side, and runs on.
 * Both hands go to the saddle's front and his feet out of the stirrups (3 frames); he rises on his arms (4) and swings
 * the right leg back over the croup as he half turns (7); he pushes off and drops in gravity's time (from a big horse he
 * slides down its side on his near hand first, until his soles are within QUICK.drop of the ground); he lands with his
 * knees giving, already running at the speed the horse gave him, and runs on: his own steps, each foot still on its spot
 * while it bears weight, his speed easing in half a second to `run.speed` along `run.yaw` (by default the way the horse
 * was going, turned `run.turn` out from it). The reins are left on the horse's neck; the horse goes on, or stops, by its
 * own route. { armed: true }: his sword hand never takes the saddle: it is carried up before his right shoulder, clear of the
 * horse, the whole way, and held ready as he runs (the left hand does the work on the pommel).
 *   quickOff(horse, rider, path, { at, run: { speed, yaw, turn }, armed, groundAt }) -> fn(t): pose keys from `at` on (null before)
 *   fn.release (he lets go of the far side), fn.dropAt (of the saddle), fn.land (his feet reach the ground), fn.free (his
 *   first step), fn.slide, fn.drop (m), fn.speed (m/s, as he lands), fn.spot (where he lands), fn.track(t), fn.footfalls;
 *   fn.horse, fn.finish.
 * Throws when the horse is going faster than he can land and run (QUICK.run) as he lets go.
 * { side: 'R' } (opt-in, 2026-12-12, Longspoon clip 13: a duke gets down into the gap between two standing horses): off the
 * off (right) side, the same moves mirrored: the near hand and the near leg are his right ones, the far leg goes over the croup.
 * Not with `armed` (the sword hand would be the one on the pommel).
 */
export function quickOff(horse, rider, path, { at, side = 'L', groundAt = () => 0, run = {}, armed = false } = {}) {
  if (side !== 'L' && side !== 'R') throw new Error('cineRide.quickOff: side is \'L\' (the near side) or \'R\'');
  const OFF = side === 'R';
  if (OFF && armed) throw new Error('cineRide.quickOff: armed off the right side: his sword hand would be the one on the pommel');
  const s = rider.baseScale ?? 1, leg = rider.legLen * s, k = leg / .75, F = 1 / FPS, plan = quickPlan(horse, rider, { climb: false }), P = seatPlan(horse.size, rider, { pad: horse.pad }), gx = Math.abs(rider.legL.position.x) * s, QF = QUICK_FRAMES.off;
  const st0 = path.at(at), G = groundAt(st0.x, st0.z);
  if (plan.hang - plan.stand > QUICK.drop * k + 1e-9) throw new Error(`cineRide.quickOff: a horse of size ${horse.size} is too tall to get off in a hurry: hanging from its saddle his soles are ${(plan.hang - plan.stand).toFixed(2)} m up (QUICK.drop ${(QUICK.drop * k).toFixed(2)} m): getOff`);
  const tLean = at + QF.lean * F, tRise = tLean + QF.rise * F, tRel = tRise + QF.swing * F, aS = (1 - .5) * GRAV, tauS = plan.slide > 0 ? Math.sqrt(2 * plan.slide / aS) : 0, tDrop = tRel + tauS;
  /** The horse as he leaves it: it rolls a little from him as he swings over, and back as he pushes off. */
  const horseAt = (st, t) => { const k1 = Math.sin(PI * span(t, at, tRel + 4 * F)), e = span(t, at, tRel + 1); return { ...st, roll: st.roll - (OFF ? -.03 : .03) * k1, headDown: st.headDown - .08 * Math.sin(PI * e), ears: [st.ears[0] - .4 * Math.sin(PI * e), st.ears[1]] }; };
  // where he is as he lets go of the saddle: beside its near edge (slid down the horse's side, from a big horse), carried at the horse's speed, and pushing himself out from it
  const Kat = t => { horse.pose(horseAt(path.at(t), t)); return sideOf(horse, side, { stirrup: 0 }, G); }, yTop = Kat(tRel).seat.y + .05 * s, Kd = Kat(tDrop), sd = path.sample(tDrop);   // (yTop: his hips over the saddle's edge as he lets go of its far side)
  const vH = V(-Math.sin(sd.yaw), 0, -Math.cos(sd.yaw)).multiplyScalar(sd.v), vRel = vH.clone().addScaledVector(Kd.near, 1.1 * s), yRel = yTop - plan.slide, vy0 = plan.slide > 0 ? -aS * tauS : .45 * s;
  const pRel = Kd.seat.clone().addScaledVector(Kd.near, plan.slide > 0 ? Kd.W + .17 * s : Kd.sig * MODEL.seatHalf + .14 * s).setY(yRel);
  const yLand = G + .055 * s + .95 * leg, tau = (vy0 + Math.sqrt(vy0 * vy0 + 2 * GRAV * Math.max(0, yRel - yLand))) / GRAV, tLand = tDrop + tau, vLand = GRAV * tau - vy0, speed = Math.hypot(vRel.x, vRel.z);
  if (speed > QUICK.run * k + 1e-9) throw new Error(`cineRide.quickOff: he would land at ${speed.toFixed(1)} m/s: a man lands and runs on at ${(QUICK.run * k).toFixed(1)} m/s at most (QUICK.run): let him go later, as the horse pulls up`);
  const pLand = pRel.clone().addScaledVector(vRel, tau).setY(G + .055 * s);
  // the knees give: his hips go on down at the speed he lands with and stop in `give` (a constant deceleration), then come up as he runs
  const give = clamp(.05 * vLand, .1, .26) * s, tGive = tLand + 2 * give / Math.max(1, vLand), runH = G + .055 * s + .84 * leg;
  // running on: from the speed and the way the horse gave him, easing in half a second to his own run
  const yawRun = run.yaw ?? (sd.yaw + (side === 'R' ? -1 : 1) * (run.turn ?? .22)), dirRun = V(-Math.sin(yawRun), 0, -Math.cos(yawRun)), vRun = run.speed ?? 4.6 * k, vFlat = vRel.clone().setY(0), dtr = 1 / 120, TR = [pLand.clone()];
  { let p = pLand.clone(); for (let i = 0; i < 40 / dtr; i++) { const u = ease(clamp(i * dtr / .5)); p = p.clone().addScaledVector(vFlat.clone().lerp(dirRun.clone().multiplyScalar(vRun), u), dtr); TR.push(p); } }
  const track = t => { if (t <= tLand) return pLand.clone().addScaledVector(vFlat, t - tLand); const f = Math.min(TR.length - 1.001, (t - tLand) / dtr), i = Math.floor(f); return TR[i].clone().lerp(TR[i + 1], f - i); };
  const dirL = vFlat.clone().normalize(), rL = V(-dirL.z, 0, dirL.x);                     // (rL: his right, facing the way he lands)
  const startP = [0, 1].map(i => pLand.clone().addScaledVector(dirL, (i ? .14 : .26) * s).addScaledVector(rL, (i ? 1 : -1) * gx));
  const feet = footfalls(track, { t0: tLand, t1: tLand + 39, leg, gx, start: startP, free: tGive, first: 1, s, count0: .5 });
  const runYaw = t => { const a = track(t - .03), b = track(t + .03); return yawTo(b.x - a.x, b.z - a.z); };
  const yawHalf = st0.yaw + wrap(yawTo(-Kd.near.x, -Kd.near.z) - st0.yaw) * .55, yawLand = yawTo(dirL.x, dirL.z);
  const fn = t => {
    if (t < at) return null;
    const st = horseAt(path.at(t), t); horse.pose(st); const K = sideOf(horse, side, { stirrup: 0 }, G), seatKeys = seatRider(horse, rider, st, { hands: 'reins' }), hipsSeat = seatKeys._seat.hipsW, yawRide = st.yaw;
    const nearA = seatAnkle(horse, P, side, true), farA = seatAnkle(horse, P, side, false), up = K.seat.y + .05 * s, hipsEdge = K.seat.clone().addScaledVector(K.near, K.sig * MODEL.seatHalf + .14 * s).setY(up);
    let H, yaw, lean, aL, aR, hL, hR, poleL = null, poleR = null, phase, air = false, carry = 0, planted = [false, false], squash = 1, ids = [-1, -1];
    if (t < tLean) {
      // both hands to the saddle's front, the feet out of the stirrups
      const u = ease(span(t, at, tLean)); H = hipsSeat.clone(); yaw = yawRide; lean = lerp(seatKeys.lean, .45, u); aL = nearA.clone().addScaledVector(K.near, .05 * u); aR = farA.clone().addScaledVector(K.near, -.05 * u);
      hL = V(...(OFF ? seatKeys.ikR : seatKeys.ikL)).lerp(K.pommel, u); hR = V(...(OFF ? seatKeys.ikL : seatKeys.ikR)).lerp(K.farPommel, u); phase = 'lean';   // (hL, hR, aL, aR: the near and the far hand and foot until he lets go; side 'R' swaps them below)
    } else if (t < tRise) {
      // up on his arms, the body straight
      const u = ease(span(t, tLean, tRise)); H = hipsSeat.clone().setY(lerp(hipsSeat.y, up + .06 * s, u)); yaw = yawRide; lean = .45 + .1 * u;
      aL = nearA.clone().addScaledVector(K.near, .05).addScaledVector(UP(), .05 * u); aR = farA.clone().addScaledVector(K.near, -.05).addScaledVector(UP(), .05 * u); hL = K.pommel; hR = K.farPommel; phase = 'rise';
    } else if (t < tRel) {
      // the right leg back over the croup to the near side as he half turns; his hips come to the saddle's near edge
      const uW = span(t, tRise, tRel), u = ease(uW); H = hipsSeat.clone().setY(up + .06 * s).lerp(hipsEdge, u); yaw = yawRide + wrap(yawHalf - yawRide) * ease(span(uW, 0, .8)); lean = .55 + .1 * u;
      const outside = K.seat.clone().addScaledVector(K.near, K.W + .17 * s).setY(up - leg * .97);
      aR = via(farA.clone().addScaledVector(K.near, -.05), reachOf(H, K.croup.clone().setY(Math.max(K.croup.y, up) + .14 * s), leg * .92), reachOf(H, outside, leg * .97), uW);
      aL = nearA.clone().lerp(reachOf(H, outside.clone().addScaledVector(K.fwd, .15), leg * .97), u);
      poleR = H.clone().addScaledVector(K.fwd, -1).addScaledVector(UP(), 1.2); hL = K.pommel; hR = K.farPommel; phase = 'swing';
    } else if (t < tDrop) {
      // a big horse: down its side on his near hand, faster as he goes (his arm carries half of him), the other hand off
      const tauNow = t - tRel, u = span(t, tRel, tDrop); H = hipsEdge.clone().lerp(K.seat.clone().addScaledVector(K.near, K.W + .17 * s), ease(span(u, 0, .4))).setY(yTop - .5 * aS * tauNow * tauNow);
      yaw = yawHalf; lean = lerp(.65, .35, u); const below = K.seat.clone().addScaledVector(K.near, K.W + .17 * s).setY(H.y - leg * .96); aL = reachOf(H, below.clone().addScaledVector(K.fwd, .12), leg * .97); aR = reachOf(H, below.clone().addScaledVector(K.fwd, -.04), leg * .97);   // (his legs down the horse's side, where the swing left them: out from it, not under his hips)
      hL = K.pommel; hR = H.clone().addScaledVector(UP(), .45 * s).addScaledVector(K.near, .3 * s); air = true; carry = QUICK.arms; phase = 'slide';
    } else if (t < tLand) {
      // he lets go: gravity's time, at the speed the horse and his push gave him; he turns to the way he will run
      const tauNow = t - tDrop, u = span(t, tDrop, tLand); H = pRel.clone().addScaledVector(vFlat, tauNow).setY(yRel + vy0 * tauNow - .5 * GRAV * tauNow * tauNow);
      yaw = yawHalf + wrap(yawLand - yawHalf) * ease(u); lean = lerp(.35, .3, u); const r = rightOf(yaw), f = V(0, 0, -1).applyQuaternion(new T.Quaternion().setFromEuler(new T.Euler(0, yaw, 0, 'YXZ')));
      const outK = Kd.near.clone().multiplyScalar(.2 * s * (1 - ease(span(u, 0, .6))));
      aL = H.clone().addScaledVector(UP(), -leg * .95).addScaledVector(r, -gx).addScaledVector(f, .1 * u).add(outK); aR = H.clone().addScaledVector(UP(), -leg * .95).addScaledVector(r, gx).addScaledVector(f, .1 * u).add(outK);
      poleL = H.clone().addScaledVector(f, 1).addScaledVector(Kd.near, .8); poleR = poleL.clone();
      [hL, hR] = [-1, 1].map(sd2 => H.clone().addScaledVector(UP(), .55 * s).addScaledVector(r, sd2 * .5 * s).addScaledVector(f, .2 * s)); air = true; carry = 0; phase = 'drop';
    } else {
      // he lands with his knees giving and runs on
      const ft = feet(t), p = track(t), uG = span(t, tLand, tGive), back = ease(span(t, tGive, tGive + .35)), down = t < tGive ? give * (1 - (1 - uG) ** 2) : give * (1 - back);
      H = p.clone().setY((t < tGive ? yLand : lerp(yLand, runH, back)) - down); yaw = t < tGive + .1 ? yawLand + wrap(runYaw(tGive + .1) - yawLand) * ease(span(t, tLand, tGive + .1)) : runYaw(t); lean = .3 + .9 * down / s; squash = 1 - .25 * down / s;
      aL = ft[0].p; aR = ft[1].p; planted = [ft[0].planted, ft[1].planted]; ids = [ft[0].id, ft[1].id];
      [hL, hR] = pumpHands(H, yaw, 2 * PI * 1.6 * (t - tLand), s, ease(span(t, tLand, tLand + .3))); phase = t < tGive ? 'land' : 'run';
    }
    const fw = V(0, 0, -1).applyQuaternion(new T.Quaternion().setFromEuler(new T.Euler(0, yaw, 0, 'YXZ'))), seated = phase === 'lean' || phase === 'rise' || phase === 'swing';
    // (armed: the sword hand carried up before the right shoulder from the first frame, then held ready, out in front, as he lands and runs)
    if (armed) hR = armedCarry(rider, H, yaw, ease(span(t, tLand, tLand + .3)));
    poleL ??= seated ? H.clone().addScaledVector(K.near, 1).addScaledVector(K.fwd, .4) : H.clone().addScaledVector(fw, 1).addScaledVector(K.near, .2);
    poleR ??= seated ? H.clone().addScaledVector(K.near, -1).addScaledVector(K.fwd, .4) : H.clone().addScaledVector(fw, 1).addScaledVector(K.near, .2);
    // (side 'R': until he lets go of the saddle, the near hand, foot and knee are his right ones; from the drop on everything is his own left and right already)
    if (OFF && t < tDrop) { [aL, aR] = [aR, aL]; [hL, hR] = [hR, hL]; [poleL, poleR] = [poleR, poleL]; }
    const q = bodyKeys(rider, H, yaw, [aL, aR], [poleL, poleR], { lean, spine: .1 * lean, headPitch: .15 * lean, ikL: hL.toArray(), ikR: hR.toArray(), ...(squash !== 1 ? { squash } : {}) });
    q._onoff = { phase, kind: 'off', quick: true, holds: t < tRel ? { L: hL, R: armed ? null : hR } : t < tDrop ? (OFF ? { L: null, R: hR } : { L: hL, R: null }) : { L: null, R: null }, stirrup: null, footOn: t < tLean, weight: false, reinHand: t < tDrop ? (OFF ? 'R' : 'L') : null, seatedFar: t < tLean,
      feet: [{ p: aL, planted: planted[0], id: ids[0] }, { p: aR, planted: planted[1], id: ids[1] }], air, carry, grounded: t >= tLand, afoot: t >= tLand };
    return q;
  };
  fn.horse = horseAt;
  fn.finish = q => finishQuick(horse, rider, q);
  fn.track = track;
  const falls = [tLand]; for (const P0 of feet.plants) for (const p of P0) if (Number.isFinite(p.on)) falls.push(p.on); falls.sort((a, b) => a - b);
  return Object.assign(fn, { armed, at, release: tRel, slide: plan.slide, slideTime: tauS, dropAt: tDrop, land: tLand, free: tGive, drop: yRel - yLand, speed, landSpeed: vLand, spot: [pLand.x, pLand.z], plan, footfalls: falls, frames: QF });
}
/** After a rider is posed with quickOn's or quickOff's keys: the shins, the stirrups (under his feet once he sits), the reins (to his near hand while he holds them, on the neck's knot otherwise). */
export function finishQuick(horse, rider, q) {
  rider.shinL.rotation.z = q._shinL ?? 0; rider.shinR.rotation.z = q._shinR ?? 0; rider.updateMatrixWorld(true);
  const low = (rider.legLen ?? .75) * (1 - (rider.legJoint ?? .5)), o = q._onoff ?? {}, feet = ['shinL', 'shinR'].map(kk => rider[kk].localToWorld(V(0, -low, -.02)));
  const hand = o.reinHand ? rider['hand' + o.reinHand].getWorldPosition(V()) : horse.knotWorld();
  horse.setTack({ reinEnds: [hand, hand], feet: o.seatedFar || o.footOn ? feet : [horse.restStirrup(0), horse.restStirrup(1)] });
  rider.userData.mount = null; rider.userData.seat = null;
  rider.userData.onoff = { phase: o.phase, kind: o.kind, quick: true, holds: o.holds, footOn: o.footOn, weight: o.weight, grounded: o.grounded, feet: o.feet, air: o.air, carry: o.carry, afoot: o.afoot };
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
  jerk: .1,          // m: in a hurry, hips whose step from one frame to the next differs by this from the step before jump (their speed changes by 3 m/s at once; a push off the saddle is 1.2)
  footOff: .05,      // m: in a hurry (quickOn, quickOff), a foot that bears his weight this far from where it was put is off it
  gravity: .2,       // in a hurry: his hips through the air speed up or slow down within this share of gravity's rate (less what his arms carry: QUICK.arms)
  give: .06,         // m: in a hurry, a landing's knees give at least this (for a man of the cast's size) in the 6 frames after it
  manRun: 7.2,       // m/s: in a hurry, a man on foot runs no faster than this (QUICK.run, and a little)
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
 *    the rider's userData.onoff), hand-in-air, foot-off-stirrup, through-horse, hips-jump; in a hurry (quickOn,
 *    quickOff) also foot-slide (a foot that bears his weight off its spot), no-gravity (hips through the air that rise or
 *    fall at a rate gravity and his arms cannot make), stiff-landing (no give at the knees), too-fast (on foot faster than a
 *    man runs). A rider walking up to his horse (userData.afoot) is not read as riding it.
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
        const was0 = R.onHips; if (!o.quick && was0 && was0.fr === fr - step && hips.distanceTo(was0.p) > L.jump * step) note('hips-jump', m.name, t, `getting ${o.kind}: his hips move ${(hips.distanceTo(was0.p) * 100).toFixed(0)} cm in a frame (${o.phase})`);
        if (o.quick) { const rel = !!(o.holds?.L || o.holds?.R), p = rel ? hips.clone().sub(horse.seatWorld()) : hips.clone(), Q0 = R.onHipsQ, dv = Q0 && Q0.fr === fr - step && Q0.rel === rel ? p.clone().sub(Q0.p) : null;   // (holding the saddle, his hips are read against it: a horse that skids moves it at once)
          if (dv && R.onHipsV && R.onHipsV.fr === fr - step && R.onHipsV.rel === rel && dv.distanceTo(R.onHipsV.v) > L.jerk * step) note('hips-jump', m.name, t, `getting ${o.kind} in a hurry: his hips' speed changes by ${(dv.distanceTo(R.onHipsV.v) * fps / step).toFixed(1)} m/s in one frame (${o.phase})`);
          R.onHipsV = dv ? { fr, v: dv, rel } : null; R.onHipsQ = { fr, p, rel }; }
        R.onHips = { fr, p: hips };
        if (o.quick) {
          // in a hurry (quickOn, quickOff): a foot that bears his weight stays on its spot; through the air his hips speed up or slow down as gravity, less what his arms
          // carry, makes them; a landing gives at the knees; on foot he runs no faster than a man
          const Q = (R.quick ??= { feet: [null, null], air: [], land: null, last: null }), s = rider.baseScale ?? 1;
          (o.feet ?? []).forEach((f, i) => { const k = i ? 'R' : 'L', nm = k === 'L' ? 'left' : 'right', p = rider['shin' + k].localToWorld(V(0, -low, 0));
            if (!f.planted || !f.p) { Q.feet[i] = null; return; }
            const d = p.distanceTo(f.p); if (d > L.footOff) note('foot-slide', m.name, t, `getting ${o.kind} in a hurry: his ${nm} foot bears his weight ${(d * 100).toFixed(0)} cm from where it was put (${o.phase})`);
            const w = Q.feet[i]; if (w && w.fr === fr - step && w.id === f.id) { const dd = Math.hypot(p.x - w.p.x, p.z - w.p.z); if (dd > L.slide * step) note('foot-slide', m.name, t, `getting ${o.kind} in a hurry: his ${nm} foot slides ${(dd * 100).toFixed(0)} cm in a frame while it bears his weight (${o.phase})`); }
            Q.feet[i] = { fr, p, id: f.id }; });
          if (o.air) { Q.air.push({ fr, y: hips.y, carry: o.carry ?? 0 }); if (Q.air.length > 3) Q.air.shift(); const [a0, a1, a2] = Q.air;
            if (a2 && a0.fr === fr - 2 * step && a1.fr === fr - step) { const acc = (a2.y - 2 * a1.y + a0.y) * (fps / step) ** 2, lo = -GRAV * (1 + L.gravity), hi = -GRAV * (1 - Math.max(a0.carry, a1.carry, a2.carry)) * (1 - L.gravity);
              if (acc < lo || acc > hi) note('no-gravity', m.name, t, `getting ${o.kind} in a hurry: his hips ${acc > hi ? 'rise or fall too gently' : 'are pulled down'} at ${acc.toFixed(1)} m/s2 through the air (gravity, less what his arms carry: ${lo.toFixed(1)} to ${hi.toFixed(1)}) (${o.phase})`); } }
          else Q.air.length = 0;
          if (o.kind === 'off' && o.grounded && Q.last && !Q.last.grounded) Q.land = { fr, y: hips.y, low: hips.y };
          if (Q.land) { Q.land.low = Math.min(Q.land.low, hips.y); if (fr - Q.land.fr >= 6) { if (Q.land.y - Q.land.low < L.give * s) note('stiff-landing', m.name, t, `getting off in a hurry: his knees give ${((Q.land.y - Q.land.low) * 100).toFixed(0)} cm in the 6 frames after he lands`); Q.land = null; } }
          if (o.afoot && Q.last?.afoot && Q.last.fr === fr - step) { const v = Math.hypot(hips.x - Q.last.p.x, hips.z - Q.last.p.z) * fps / step; if (v > L.manRun * s) note('too-fast', m.name, t, `getting ${o.kind} in a hurry: on foot at ${v.toFixed(1)} m/s (${o.phase})`); }
          Q.last = { fr, p: hips.clone(), grounded: o.grounded, afoot: o.afoot };
        }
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

// ------------------------------------------------------------------ other mounts: the game's wolf and pig
// The user, 2026-11-28, of episode 1's dire-wolf riders, who sat a box wolf through the film's own ride() with nothing
// done to the head: "why this guy keeps looking at this angle while riding a fast running wolf? This doesn't look
// natural" (film/BUILDER_CRITIC.md 3B: "any mount, a wolf or a pig as much as a horse, is ridden with the horse-riding
// kit"). createRideBeast builds the game's wolf or pig (the models src/mobs.js draws: the wolf as vanilla's
// WolfEntityModel, src/mobs.js WOLF_MODEL; the pig as spawnPig; each on its own 64 x 32 sheet) with each leg cut at its
// middle as the horse's is, and gives the kit what a horse gives it: pose(state) from a ridePath of its own (the route
// takes its legs' measures, rideDims; the gait is the one a horse whose legs are as long takes at that speed, which is
// its `size`), a back for seatRider (seatPlanFor, seatPoint), reins on the game's collar (the wolf), and the measures,
// soles and solids createMount, mountMeasure and auditRide read. Nothing of the horse's is changed by it.
//   const wolf = R.createRideBeast({ kind: 'wolf', name: 'wolfAaron', size: 2.4 });   // a dire-wolf: 2.4 times the game's
//   const path = R.ridePath(keys, { horse: wolf, groundAt });                          // its legs, its gaits
//   const mount = R.createMount(wolf, rider, pose); mount.ride(path.at(t), { path });  // seated, the fists on the reins
// (build-critic round 02 of episode 1, the user on its cast page, 2026-12-03: "Ravager can't walk or turn head"; the
// story: "All of them are the game's: the pig, wolves, ravagers, giant frogs, hoglins, a slime, horses") The game's
// ravager and hoglin (vanilla's models and sheets, as src/mobs.js spawnRavager and spawnHoglin build them from
// src/ravagerModel.js and src/hoglinModel.js) walk from a route as the wolf and the pig do, and seat a rider in the
// game's own riding pose (seatPlan's 'forward' seat: their backs are wider than a rider's thighs reach). The game's frog
// (vanilla's model on its variant's sheet, src/frogBehavior.js FROG_MODEL, as src/mobs.js spawnFrog builds it) hops: the route gives where it is going, and it gets there in hops (planHops): a crouch, a jump on an
// arc with its hind legs out, a landing; it turns and nods its head like the others. Nothing of the wolf's, the pig's or
// the horse's is changed by them.
/** A sheet's box faces in three's order (+x, -x, +y, -y, +z, -z) from vanilla's layout at [u, v] for a box of [w, h, d] pixels, as src/mobs.js lays each model's. */
const SHEET_FACES = {
  wolf: (u, v, w, h, d) => [{ x: u + d + w, y: v + d, w: d, h }, { x: u, y: v + d, w: d, h }, { x: u + d, y: v, w, h: d }, { x: u + d + w, y: v, w, h: d }, { x: u + d, y: v + d, w, h }, { x: u + d + d + w, y: v + d, w, h }],
  pig: (u, v, w, h, d) => [{ x: u, y: v + d, w: d, h }, { x: u + d + w, y: v + d, w: d, h }, { x: u + d, y: v, w, h: d }, { x: u + d + w, y: v, w, h: d }, { x: u + d, y: v + d, w, h }, { x: u + d + w + d, y: v + d, w, h }],
};
function sheetBox(size, rects, tex) {
  const g = new T.BoxGeometry(...size), uv = g.attributes.uv;
  rects.forEach((r, f) => { const u0 = r.x / tex[0], u1 = (r.x + r.w) / tex[0], v1 = 1 - r.y / tex[1], v0 = 1 - (r.y + r.h) / tex[1], b = f * 4; uv.setXY(b, u0, v1); uv.setXY(b + 1, u1, v1); uv.setXY(b + 2, u0, v0); uv.setXY(b + 3, u1, v0); });
  uv.needsUpdate = true; return g;
}
/**
 * The game's models as mounts, at the game's own size (1), in units of `px` metres: boxes as [name, [w, h, d], centre,
 * turn about x, sheet [u, v, w, h, d]] in the model's frame (+z its front, +x its left, y up from the ground, as
 * src/mobs.js builds them); the head on a pivot; the legs (one box each, cut in two here); where a rider sits
 * (`seat`: the back's top, where along it, the barrel's half width, the back's flat top, a saddle's height over it);
 * pivot and under: the barrel's middle over the legs' pivots and its underside under them (what a leg that bears weight
 * reaches into, as HORSE's). size: what a film's rider rides it at by default (a dire-wolf 2.4 times the game's wolf;
 * a pig 1.5 times).
 */
export const BEASTS = {
  wolf: {
    sheet: 'assets/entity/wolf/wolf.png', tex: [64, 32], coat: '#d4cec6', size: 2.4, px: 1 / 16,
    boxes: [['body', [6, 9, 6], [0, 10, -2], PI / 2, [18, 14, 6, 9, 6]], ['ruff', [8, 6, 7], [0, 10, 3], PI / 2, [21, 0, 8, 6, 7]]],
    head: { at: [0, 10.5, 7], boxes: [['head', [6, 6, 4], [0, 0, 0], 0, [0, 0, 6, 6, 4]], ['snout', [3, 3, 4], [0, -1.5, 3], 0, [0, 10, 3, 3, 4]], ['earL', [2, 2, 1], [2, 4, -.5], 0, [16, 14, 2, 2, 1]], ['earR', [2, 2, 1], [-2, 4, -.5], 0, [16, 14, 2, 2, 1]]] },
    tail: { at: [0, 12, -8], box: [2, 8, 2], sheet: [9, 18, 2, 8, 2], rest: .55 },
    leg: { box: [2, 8, 2], sheet: [0, 18, 2, 8, 2], x: 1.5, fore: 4, hind: -7, top: 8, paw: .7 }, pivot: 2, under: 1,
    seat: { back: 13, z: -2.5, half: 3, flat: 2.2, over: 0 }, solid: { barrel: 'body', head: 'head' },
    // the game's collar (a tamed wolf's, src/mobs.js spawnWolf): the reins are tied to its sides
    collar: { box: [8.5, 2, 6.5], at: [0, 10, 3] }, bits: [4.6, 10.4, 5.4], knot: [0, 13.8, 1.2],
  },
  pig: {
    sheet: 'assets/entity/pig.png', tex: [64, 32], coat: '#eea6a2', size: 1.5, px: 1,
    boxes: [['body', [.65, .5, .9], [0, .55, 0], 0, [28, 8, 10, 16, 8]]],
    head: { at: [0, .75, .55], boxes: [['head', [.5, .5, .5], [0, 0, 0], 0, [0, 0, 8, 8, 8]], ['snout', [.25, .18, .08], [0, -.08, .28], 0, [16, 16, 4, 3, 1]]] },
    tail: null,
    leg: { box: [.2, .35, .2], sheet: [0, 16, 4, 6, 4], x: .2, fore: .3, hind: -.3, top: .35, paw: .03 }, pivot: .2, under: .05,
    seat: { back: .8, z: -.05, half: .325, flat: .22, over: .05 }, solid: { barrel: 'body', head: 'head' },
    // the game saddles a pig to ride it (its pig_saddle sheet is not in this project's assets: a leather seat in its place)
    saddle: { box: [.6, .05, .42], at: [0, .825, -.05], colour: '#5a3a22' }, knot: [0, .86, .2],
  },
  // The game's ravager, hoglin and frog are vanilla's own models (the user, 2026-12-03: "apply Ravager and hoglin
  // textures"; "the hoglin has a weird texture and has no eyes ... achieve parity to the wiki"; "why use flag color? The
  // Minecraft frog has texture"): `vanilla` is the model the game builds them from (src/ravagerModel.js,
  // src/hoglinModel.js, src/frogBehavior.js FROG_MODEL: the client's own boxes and texture layout), `sheet` vanilla's
  // picture laid on it, so the film's beast and the game's mob are the same boxes on the same sheet. Its measures are
  // the model's, in texels (px 1/16). `head`: the part that turns (as vanilla turns it); `legs`: the four leg parts,
  // LF, RF, LH, RH (each cut at its middle here, and laid from its pivot to its hoof by the route); `paw`: the hoof's
  // height in texels. A `seat` in texels on the back's top (the forward seat: their backs are wider than a rider's
  // thighs reach). A `variant` names another sheet of the same model (the hoglin's 'zoglin').
  // The ravager: 2.2 blocks tall (the Minecraft Wiki; its head's top 35 texels up), its legs 37 texels from pivots above
  // its body's top. Nobody rides one in episode 1 (they are "led out snorting", V.5); it seats a rider on its shoulders
  // as a raid's pillagers ride it. size 1.2: the cast's people are 1.18 times the game's player.
  ravager: {
    from: 'src/ravagerModel.js RAVAGER_MODEL (src/mobs.js spawnRavager)', vanilla: RAVAGER_MODEL, sheet: RAVAGER_SKIN_PATH.slice(1), coat: '#59636b', size: 1.2, px: 1 / 16,
    head: 'head', legs: ['left_front_leg', 'right_front_leg', 'left_hind_leg', 'right_hind_leg'], paw: 1,
    seat: { back: 36, z: 0, half: 7, flat: 6, over: 0, legs: 'forward' }, solid: { barrel: 'body', head: 'head' }, knot: [0, 33, 12],
  },
  // The hoglin (and, as `variant: 'zoglin'`, the zoglin: the same model on its own sheet): its head tilted 50 degrees
  // nose-down as vanilla holds it, the eyes on the sheet's face of it that the tilt turns forward, the tusks, the ears
  // and the mane. Its front legs are 14 texels from pivots 14 up, its hind ones 11 from 11 up. Tusker-Khan rides one
  // (V.9-V.10: "a great hoglin"): size 1.25, its back 1.875 m up; he sits behind the mane (the mane stands up between
  // his knees), in the game's riding pose.
  hoglin: {
    from: 'src/hoglinModel.js HOGLIN_MODEL (src/mobs.js spawnHoglin)', vanilla: HOGLIN_MODEL, sheet: HOGLIN_SKIN_PATH.slice(1), variants: { zoglin: ZOGLIN_SKIN_PATH.slice(1) }, coat: '#9c5b45', size: 1.25, px: 1 / 16,
    head: 'head', legs: ['left_front_leg', 'right_front_leg', 'left_hind_leg', 'right_hind_leg'], paw: 1,
    seat: { back: 24, z: -8, half: 8, flat: 7, over: 0, legs: 'forward' }, solid: { barrel: 'body', head: 'head' }, knot: [0, 30, 14],
  },
  // The frog, as vanilla draws it (src/frogBehavior.js FROG_MODEL, which src/mobs.js spawnFrog builds): the upper jaw
  // with its eyes over the lower one, the arms with flat hands, the hind legs with flat feet, on its variant's sheet
  // (vanilla's three: temperate, warm, cold). Episode 1's giant frogs of Chu are cold frogs (the user: "In the story the
  // frog should be green with texture like https://minecraft.wiki/w/Frog#Cold"), size 2.4. It hops, as the game's frog
  // does (src/quadrupedMotion.js HOPPING_QUADRUPEDS; poseFrog: the hind legs folded 0.5 to launch, 0.6 and the arms
  // -0.4 in the air). A frog has no neck: its head turn is its front half (both jaws, the eyes, the arms) turning about
  // its hips, its arms folding to keep its hands down. Nobody rides one.
  frog: {
    from: 'src/frogBehavior.js FROG_MODEL (createFrogModel, src/mobs.js spawnFrog)', vanilla: FROG_MODEL, variant: 'cold', size: 2.4, px: 1 / 16,
    front: 'body', arms: ['left_arm', 'right_arm'], hands: ['left_hand', 'right_hand'], hind: ['left_leg', 'right_leg'], feet: ['left_foot', 'right_foot'],
    // a hop at the game's size: 1 m long and 0.25 m high (the game's frog jumps 2 m/s forward for 0.6 s); crouch and landing in frames
    hop: { len: 1.0, height: .25, crouch: 5, land: 4 }, solid: { barrel: 'body', head: 'head#1' },
  },
};
/** A beast's sheet: vanilla's picture for its variant (the frog's three, the hoglin's zoglin), or its own. */
const sheetOf = (B, variant) => (B.vanilla === FROG_MODEL ? frogSkinPath(variant ?? B.variant).slice(1) : B.variants?.[variant] ?? B.sheet);
/** A box's material from BEASTS' colour: none, the skin; '#rrggbb', the game's flat colour; { color, basic, hidden }; a palette's name ('base', 'belly', 'eye': the frog's variant). */
const PAINTS = new Map();
function paintOf(p, skin, palette = null) {
  if (p === null || p === undefined) return skin;
  const o = typeof p === 'string' ? { color: p } : p, c = palette?.[o.color] ?? o.color, key = `${c}|${!!o.basic}`;
  if (!PAINTS.has(key)) { const mat = o.basic ? new T.MeshBasicMaterial({ color: c }) : new T.MeshLambertMaterial({ color: c }); PAINTS.set(key, mat); }
  return PAINTS.get(key);
}
/** Resolves when every beast's sheet asked for so far has loaded (a page waits for it before it draws them for good). */
const SHEET_LOADS = [];
export const beastsReady = () => Promise.all(SHEET_LOADS).then(() => null);
const BEAST_TEX = {};
function beastSkin(B, { coat = null, tint = null, sheet = B.sheet } = {}) {
  if (coat || typeof document === 'undefined' || typeof T.TextureLoader !== 'function') return new T.MeshLambertMaterial({ color: coat ?? B.coat });
  const url = (import.meta.env?.BASE_URL ?? '/') + sheet;
  let map; try { map = BEAST_TEX[url] ??= (() => { let done; SHEET_LOADS.push(new Promise(r => { done = r; })); const t = new T.TextureLoader().load(url, () => done(), undefined, () => done()); t.magFilter = t.minFilter = T.NearestFilter; t.generateMipmaps = false; t.colorSpace = T.SRGBColorSpace; return t; })(); } catch { return new T.MeshLambertMaterial({ color: B.coat }); } // (no image loader: the coat's colour)
  const mat = new T.MeshLambertMaterial({ map, transparent: true, alphaTest: .5 }); if (tint) mat.color.set(tint); return mat;
}
/**
 * The game's wolf or pig, built to be ridden in a film (see the section's head). kind: 'wolf' | 'pig'; size: times the
 * game's model (BEASTS[kind].size by default); tint: a colour the game's sheet is multiplied by (one wolf of a pack
 * darker than another); coat: a flat colour instead of the sheet; collar: the colour of the wolf's collar (the game's,
 * as a tamed wolf wears it) or null; reins: from the collar to the rider's fists (a wolf); saddle: the pig's.
 * The figure has what the kit reads off a horse: pose(state), seatWorld(), bitWorld(i), knotWorld(), setTack(), soles(),
 * solids(), size (the size of horse whose gaits it keeps: its legs over the horse's), rideDims and rideScale (what
 * ridePath takes), seatPlanFor(rider) and seatPoint (what seatRider and mountMeasure take), measure, pad. Its rider's
 * shins hang beside its barrel (seatPlan with its back's own measures; a pelt, or the saddle, raised by `pad` where his
 * legs need it).
 */
export function createRideBeast({ kind = 'wolf', name = kind, size = null, tint = null, coat = null, collar = '#9e2b25', reins = kind === 'wolf', saddle = !!BEASTS[kind]?.saddle, variant = null } = {}) {
  const B = BEASTS[kind]; if (!B) throw new Error(`createRideBeast: no mount "${kind}" (${Object.keys(BEASTS).join(', ')})`);
  if (B.hop) return createHopper(kind, B, { name, size, variant, coat, tint });
  if (B.vanilla) return createVanillaBeast(kind, B, { name, size, tint, coat, variant });
  const s = size ?? B.size, m = v => v * B.px, skin = beastSkin(B, { coat, tint }), faces = SHEET_FACES[kind];
  const Lg = m(B.leg.box[1]), top = m(B.leg.top), paw = m(B.leg.paw);
  const D = { upper: Lg / 2, lower: Lg / 2 - paw, hoof: paw, jx: m(B.leg.x), fz: -m(B.leg.fore), hz: -m(B.leg.hind), stand: top * .985, floor: top * .6, pivot: m(B.pivot), under: m(B.under) };
  const fig = new T.Group(); fig.name = name; fig.isMount = true; fig.beast = kind; fig.props = {}; fig.face = { set() {} };
  const body = new T.Group(); body.name = name + ' body'; body.rotation.order = 'ZXY'; fig.add(body);
  // the legs' pivots are the body's origin (as the horse's); the model is hung under it, turned to face -z as the film's figures do
  const shell = new T.Group(); shell.name = name + ' shell'; shell.rotation.y = PI; shell.position.y = -top; body.add(shell);
  // (a box: [name, size, centre, turn about x or [x, y, z], sheet rectangle or null (the box's own faces, as the game's own boxes take a picture), colour or null (the skin)])
  const box = (parent, nm, sz, at, rx, sh, mat = skin) => { const g = sh ? sheetBox(sz.map(m), faces(...sh), B.tex) : new T.BoxGeometry(...sz.map(m)), me = new T.Mesh(g, mat); me.name = nm; me.position.set(...at.map(m)); if (Array.isArray(rx)) me.rotation.set(...rx); else me.rotation.x = rx; me.castShadow = me.receiveShadow = true; parent.add(me); return me; };
  const parts = {}; for (const [nm, sz, at, rx, sh, paint] of B.boxes) parts[nm] = box(shell, nm, sz, at, rx, sh, paintOf(paint, skin));
  const head = new T.Group(); head.name = 'head'; head.position.set(...B.head.at.map(m)); shell.add(head);
  for (const [nm, sz, at, rx, sh, paint] of B.head.boxes) parts[nm] = box(head, nm, sz, at, rx, sh, paintOf(paint, skin));
  let tailG = null; if (B.tail) { tailG = new T.Group(); tailG.name = 'tail'; tailG.position.set(...B.tail.at.map(m)); shell.add(tailG); parts.tail = box(tailG, 'tail', B.tail.box, [0, -B.tail.box[1] / 2, 0], 0, B.tail.sheet); }
  if (B.collar && collar) parts.collar = box(shell, 'collar', B.collar.box, B.collar.at, 0, null, new T.MeshLambertMaterial({ color: collar }));
  // the seat: a rider's shins must hang clear of the barrel (seatPlan with this back's measures); where they need the hips higher, a pelt (or the saddle) raises them
  const frame = { half: m(B.seat.half) * s, seatHalf: m(B.seat.flat) * s, over: m(B.seat.over) * s, ...(B.seat.legs ? { legs: B.seat.legs } : {}) }, plan0 = seatPlan(1, CAST_RIDER, { frame }), pad = plan0.pad;
  if (saddle && B.saddle) { const sd = box(shell, 'saddle', B.saddle.box, B.saddle.at, 0, null, new T.MeshLambertMaterial({ color: B.saddle.colour })); sd.scale.y = 1 + pad / s / m(B.saddle.box[1]); sd.position.y += pad / s / 2; parts.saddle = sd; }
  else if (pad > .005) { const pe = new T.Mesh(new T.BoxGeometry(m(B.seat.flat) * 2.1, pad / s, m(B.seat.flat) * 2.4), new T.MeshLambertMaterial({ color: '#5e4a36' })); pe.name = 'pelt'; pe.position.set(0, m(B.seat.back) + pad / s / 2, m(B.seat.z)); pe.castShadow = pe.receiveShadow = true; shell.add(pe); parts.pelt = pe; }
  const anchor = (parent, p, nm) => { const o = new T.Object3D(); o.name = nm; o.position.set(...p); parent.add(o); return o; };
  const seat = anchor(shell, [0, m(B.seat.back + B.seat.over) + pad / s, m(B.seat.z)], 'seat'), knot = anchor(shell, B.knot.map(m), 'rein knot');
  const bits = B.bits ? [1, -1].map(sx => anchor(shell, [sx * m(B.bits[0]), m(B.bits[1]), m(B.bits[2])], 'bit')) : [knot, knot];
  // the legs: each one box of the model's, cut at its middle (its sides show the top or the bottom half of their patch)
  // (a leg the game draws with no sheet of its own: each half a plain box, in the leg's colour or the skin)
  const legMat = B.leg.paint ? new T.MeshLambertMaterial({ color: B.leg.paint }) : skin;
  const halfLeg = upper => { const [w, h, d] = B.leg.box; if (!B.leg.sheet) { const me = new T.Mesh(new T.BoxGeometry(m(w), m(h) / 2, m(d)), legMat); me.castShadow = me.receiveShadow = true; return me; } const rects = faces(...B.leg.sheet).map((q, f) => (f === 2 || f === 3 ? q : { ...q, y: q.y + (upper ? 0 : q.h / 2), h: q.h / 2 })); const me = new T.Mesh(sheetBox([m(w), m(h) / 2, m(d)], rects, B.tex), skin); me.castShadow = me.receiveShadow = true; return me; };
  const joints0 = [[-D.jx, D.fz], [D.jx, D.fz], [-D.jx, D.hz], [D.jx, D.hz]];
  const legs = joints0.map(([x, z], i) => {
    const g = new T.Group(); g.name = 'leg ' + LEGS[i]; g.position.set(x, 0, z); body.add(g);
    const up = halfLeg(true); up.position.y = -D.upper / 2; g.add(up);
    const low = new T.Group(); low.position.y = -D.upper; g.add(low);
    const dn = halfLeg(false); dn.position.y = -(D.lower + D.hoof) / 2; low.add(dn);
    const hoof = new T.Group(); hoof.position.y = -D.lower; low.add(hoof);
    return { g, low, hoof, fore: i < 2 };
  });
  const strap = nm => { const me = new T.Mesh(mergedBoxes().add([.02, .02, 1], [0, 0, 0], '#4a2c1a').geometry(), rideMaterial()); me.name = nm; me.castShadow = false; me.frustumCulled = false; fig.add(me); return me; };
  const reinMesh = reins ? [strap('rein L'), strap('rein R')] : [];
  const paceSize = Lg * s / (HORSE.upper + HORSE.lower + HORSE.hoof);
  const headTop = Math.max(...B.head.boxes.map(([, sz, at]) => m(B.head.at[1] + at[1] + sz[1] / 2)));
  const along = ([, sz, at, rx], k) => m(at[2] + k * (rx ? sz[1] : sz[2]) / 2);
  Object.assign(fig, { body, shell, head, skull: head, neck: head, tail: tailG ? [tailG] : [], legs: legs.map(l => l.g), limbs: legs, seat, bits, knot, reins: reinMesh, stirrups: [], parts,
    legLen: Lg, baseScale: s, size: paceSize, rideDims: D, rideScale: s, pad, model: { mesh: shell }, height: headTop * s, dims: D, walkSpeed: 1.4 * paceOf(paceSize) });
  fig.userData.gameMob = { kind, from: B.from ?? (kind === 'wolf' ? 'src/mobs.js WOLF_MODEL' : 'src/mobs.js spawnPig') };
  fig.measure = { size: paceSize, scale: s, length: (Math.max(...B.boxes.map(b => along(b, 1)), m(B.head.at[2]) + .2) - Math.min(...B.boxes.map(b => along(b, -1)))) * s, width: m(Math.max(...B.boxes.map(([, sz]) => sz[0]))) * s, top: headTop * s, belly: (top - D.under) * s, barrelTop: m(B.seat.back) * s, back: m(B.seat.back + B.seat.over) * s + pad, barrelHalf: m(B.seat.half) * s };
  fig.scale.setScalar(s);
  fig.seatPlanFor = rider => seatPlan(paceSize, rider, { pad, frame });
  // (seatPlan's points: [out from the middle, up from the back's top, forward from the seat]; the model's +x is its left)
  fig.seatPoint = (p, side) => shell.localToWorld(V(-side * p[0] / s, m(B.seat.back) + p[1] / s, m(B.seat.z) + p[2] / s));
  const _p = V(), _h = V(), _q = new T.Quaternion(), _q2 = new T.Quaternion(), _q3 = new T.Quaternion(), _e = new T.Euler(), DOWN = V(0, -1, 0), XA = V(1, 0, 0);
  /** Lay it as a ridePath state of its own says (ridePath(keys, { horse: this })): the body over its pivots, every leg from its pivot to its paw, the head held steadier than the body, the tail streaming with the speed. */
  fig.pose = st => {
    if (st.size !== undefined && Math.abs(st.size - paceSize) > 1e-9) throw new Error(`cineRide: "${name}" was given a route of another mount (make its route with ridePath(keys, { horse: it }))`);
    fig.visible = true; fig.userData.ride = st; fig.userData.gait = { legL: 0, legR: 0, ride: true };
    const G = st.G; fig.position.set(st.x, G, st.z); fig.rotation.set(0, st.yaw, 0); fig.scale.setScalar(s);
    const hh = (st.Hh - G) / s, cr = Math.cos(st.roll), sr = Math.sin(st.roll);
    body.rotation.set(st.pitch, 0, st.roll); _p.set(0, 0, D.hz).applyEuler(body.rotation); body.position.set(-hh * sr - _p.x, hh * cr - _p.y, D.hz - _p.z);
    // (in the model's frame a turn about x by a positive angle lowers the nose)
    head.rotation.set(clamp(.55 * (st.headDown - .56) + .3 * (st.neck - .72) - .6 * st.pitch, -.5, .6) + (B.head.rest ?? 0), st.headYaw * .7, 0);
    if (tailG) tailG.rotation.set(B.tail.rest + .55 * (st.tail[0] - .2), 0, -st.tailSide);
    fig.updateMatrixWorld(true);
    const bodyInv = _q3.copy(body.quaternion).invert();
    st.hooves.forEach((hf, i) => { const L = legs[i], solve = lift => {
      const fore = L.fore, a = D.upper, b = D.lower;
      const target = body.worldToLocal(_p.set(hf.p[0], hf.p[1] + lift + D.hoof * s, hf.p[2]).clone());
      // a leg that bears weight is straight and its top goes up into the barrel; a carried one hangs from its pivot and folds (the horse's way)
      const home = _h.set(joints0[i][0], 0, joints0[i][1]), tele = hf.pawed ? 0 : hf.planted ? 1 : hf.u < .2 ? 1 - ease(hf.u / .2) : hf.u > .8 ? ease((hf.u - .8) / .2) : 0;
      if (tele > 0) { const up = _p.set(joints0[i][0], D.pivot, joints0[i][1]).sub(target).normalize(); L.g.position.copy(target).addScaledVector(up, (a + b) * .999).lerp(home, 1 - tele); } else L.g.position.copy(home);
      const v = target.sub(L.g.position), dist = clamp(v.length(), Math.abs(a - b) + .005, (a + b) * .999); v.normalize();
      const alpha = Math.acos(clamp((a * a + dist * dist - b * b) / (2 * a * dist), -1, 1)), bend = PI - Math.acos(clamp((a * a + b * b - dist * dist) / (2 * a * b), -1, 1));
      L.g.quaternion.setFromUnitVectors(DOWN, v).multiply(_q.setFromAxisAngle(XA, fore ? alpha : -alpha));
      L.low.rotation.set(fore ? -bend : bend, 0, 0);
      const flat = _q.copy(L.g.quaternion).multiply(_q2.setFromEuler(_e.set(L.low.rotation.x, 0, 0))).invert().multiply(bodyInv), hang = hf.planted ? 0 : Math.sin(PI * hf.u) ** .7;
      L.hoof.quaternion.identity().slerp(flat, 1 - .65 * hang);
    }; solve(0); keepLegOver(L, hf.planted ? hf.p[1] : G, solve); });
    fig.updateMatrixWorld(true); restTack();
    { const w = seat.getWorldPosition(_p); fig.userData.seatX = w.x; fig.userData.seatY = w.y; fig.userData.seatZ = w.z; fig.userData.seatPitch = st.pitch; }
  };
  const W = o => o.getWorldPosition(V());
  const lay = (me, a2, b2) => { const A = fig.worldToLocal(a2.clone()), Bp = fig.worldToLocal(b2.clone()), d = Bp.clone().sub(A), len = d.length(); me.position.copy(A).addScaledVector(d, .5); me.quaternion.setFromUnitVectors(V(0, 0, 1), d.normalize()); me.scale.set(1, 1, Math.max(.01, len)); me.updateMatrixWorld(true); };
  function restTack() { fig.userData.reinEnds = reinMesh.length ? [W(knot), W(knot)] : []; reinMesh.forEach((r, i) => lay(r, W(bits[i]), fig.userData.reinEnds[i])); }
  /** The reins from the collar to two points in the world (a rider's fists, or knotWorld()); a beast has no stirrups. */
  fig.setTack = ({ reinEnds = null } = {}) => { if (reinEnds && reinMesh.length) { fig.userData.reinEnds = reinEnds.map(p => p.clone()); reinMesh.forEach((r, i) => lay(r, W(bits[i]), reinEnds[i])); } };
  fig.seatWorld = () => W(seat); fig.bitWorld = i => W(bits[i]); fig.knotWorld = () => W(knot); fig.restStirrup = () => W(seat);
  fig.soles = () => legs.map((L, i) => ({ p: soleOf(L, V(0, -D.hoof, 0)), planted: !!fig.userData.ride?.hooves[i].planted, slide: !!fig.userData.ride?.hooves[i].slide, leg: LEGS[i] }));
  /** The solids a rider must stay out of, in each part's own frame: its barrel and its head. */
  const extent = nm => { const g = parts[nm].geometry; g.computeBoundingBox(); return { min: g.boundingBox.min.toArray(), max: g.boundingBox.max.toArray() }; };
  fig.solids = () => [{ name: 'barrel', part: parts[B.solid.barrel], ...extent(B.solid.barrel) }, { name: 'head', part: parts[B.solid.head], ...extent(B.solid.head) }];
  fig.poseFn = (f, q) => { if (q.ride) fig.pose(q.ride); };
  fig.pose(ridePath([[0, 0, 0, { stop: true }], [1, 0, 0, { stop: true }]], { horse: fig }).at(.5));
  return fig;
}

/**
 * One of the game's beasts built from vanilla's own model (BEASTS[kind].vanilla: the ravager, the hoglin) on vanilla's
 * sheet, as a film's mount (createRideBeast({ kind }) makes it; variant: another sheet of the model, the hoglin's
 * 'zoglin'): the model hung in the shell as the game builds it, its four legs taken out of it and cut at their
 * middles, each laid from its own pivot to its hoof by the route (a hoglin's hind legs are shorter than its fore legs
 * and hang from lower pivots, as vanilla's do). The head turns on vanilla's own head part, from its own rest (the
 * hoglin's 50-degree tilt). Everything else is createRideBeast's (see there): the seat, the measures, the solids.
 */
function createVanillaBeast(kind, B, { name = kind, size = null, tint = null, coat = null, variant = null } = {}) {
  const s = size ?? B.size, m = v => v * B.px, model = B.vanilla, skin = beastSkin(B, { coat, tint, sheet: sheetOf(B, variant) });
  const built = buildVanillaModel(model, { material: skin, name: name + ' model' }), P = built.parts;
  // (measured in the model's own frame, y up from the ground, +z its front: the group has no parent yet)
  built.group.updateMatrixWorld(true);
  const full = new T.Box3().setFromObject(built.group), barrel = new T.Box3(); for (const me of built.cubes.body) barrel.expandByObject(me);
  const legSpec = B.legs.map(pn => { const part = model.parts.find(p => p.name === pn); return { part, cube: part.cubes[0], at: P[pn].getWorldPosition(V()), len: m(part.cubes[0].size[1]) }; });
  for (const pn of B.legs) P[pn].removeFromParent();
  const top = Math.max(...legSpec.map(l => l.at.y)), paw = m(B.paw), F = legSpec[0], Hd = legSpec[2], Lg = F.len;
  const D = { upper: Lg / 2, lower: Lg / 2 - paw, hoof: paw, jx: Math.abs(F.at.x), fz: -F.at.z, hz: -Hd.at.z, stand: top * .985, floor: top * .6, pivot: (barrel.min.y + barrel.max.y) / 2 - top, under: top - barrel.min.y };
  const fig = new T.Group(); fig.name = name; fig.isMount = true; fig.beast = kind; fig.props = {}; fig.face = { set() {} };
  const body = new T.Group(); body.name = name + ' body'; body.rotation.order = 'ZXY'; fig.add(body);
  // the legs' pivots are the body's origin (the front ones'; as the horse's); the model is hung under it, turned to face -z as the film's figures do
  const shell = new T.Group(); shell.name = name + ' shell'; shell.rotation.y = PI; shell.position.y = -top; body.add(shell); shell.add(built.group);
  const parts = {}; for (const [pn, list] of Object.entries(built.cubes)) if (!B.legs.includes(pn)) for (const me of list) { me.castShadow = me.receiveShadow = true; parts[me.name] = me; }
  const head = P[B.head], headRest = vanillaTurn(model.parts.find(p => p.name === B.head)).x;
  // the seat: a rider's shins must hang clear of the barrel (seatPlan with this back's measures); where they need the hips higher, a pelt raises them
  // (a beast too small for the cast's rider is still built, to walk and turn: seatPlanFor says why when someone is seated on it)
  const frame = { half: m(B.seat.half) * s, seatHalf: m(B.seat.flat) * s, over: m(B.seat.over) * s, ...(B.seat.legs ? { legs: B.seat.legs } : {}) };
  let pad = 0; try { pad = seatPlan(1, CAST_RIDER, { frame }).pad; } catch { pad = 0; }
  if (pad > .005) { const pe = new T.Mesh(new T.BoxGeometry(m(B.seat.flat) * 2.1, pad / s, m(B.seat.flat) * 2.4), new T.MeshLambertMaterial({ color: '#5e4a36' })); pe.name = 'pelt'; pe.position.set(0, m(B.seat.back) + pad / s / 2, m(B.seat.z)); pe.castShadow = pe.receiveShadow = true; shell.add(pe); parts.pelt = pe; }
  const anchor = (parent, p, nm) => { const o = new T.Object3D(); o.name = nm; o.position.set(...p); parent.add(o); return o; };
  const seat = anchor(shell, [0, m(B.seat.back + B.seat.over) + pad / s, m(B.seat.z)], 'seat'), knot = anchor(shell, B.knot.map(m), 'rein knot'), bits = [knot, knot];
  // the legs: each vanilla's one box, cut at its middle and above its hoof (each slice's sides show its rows of the
  // patch on the sheet; the hoof is its bottom row (paw), kept flat on the ground), turned as the shell is
  const slice = (L, r0, r1, nm) => {
    const [w, h, d] = L.cube.size, rects = vanillaFaceRects(L.cube.uv[0], L.cube.uv[1], w, h, d, !!L.cube.mirror).map((q, f) => (f === 2 || f === 3 ? q : { ...q, y: q.y + r0, h: r1 - r0 }));
    const me = new T.Mesh(vanillaCubeGeometry({ size: [w, r1 - r0, d], grow: L.cube.grow }, model.texture, B.px, rects), skin), c = vanillaCubeCentre(L.cube, B.px);
    me.name = L.part.name + ' ' + nm; me.rotation.y = PI; me.position.set(-c[0], 0, -c[2]); me.castShadow = me.receiveShadow = true; return me;
  };
  // (each joint: [x, z, y] in the body's frame; the model's +x is its left, and the shell turns it to -x)
  const joints0 = legSpec.map(L => [-L.at.x, -L.at.z, L.at.y - top]);
  const legs = legSpec.map((L, i) => {
    const a = L.len / 2, b = L.len / 2 - paw, g = new T.Group(); g.name = 'leg ' + LEGS[i]; g.position.set(joints0[i][0], joints0[i][2], joints0[i][1]); body.add(g);
    const h = L.cube.size[1], up = slice(L, 0, h / 2, 'upper'); up.position.y = -a / 2; g.add(up);
    const low = new T.Group(); low.position.y = -a; g.add(low);
    const dn = slice(L, h / 2, h - B.paw, 'lower'); dn.position.y = -b / 2; low.add(dn);
    const hoof = new T.Group(); hoof.position.y = -b; low.add(hoof);
    const hv = slice(L, h - B.paw, h, 'hoof'); hv.position.y = -paw / 2; hoof.add(hv);
    return { g, low, hoof, fore: i < 2, a, b };
  });
  const paceSize = Lg * s / (HORSE.upper + HORSE.lower + HORSE.hoof);
  Object.assign(fig, { body, shell, head, skull: head, neck: head, tail: [], legs: legs.map(l => l.g), limbs: legs, seat, bits, knot, reins: [], stirrups: [], parts, vanillaParts: P,
    legLen: Lg, baseScale: s, size: paceSize, rideDims: D, rideScale: s, pad, model: { mesh: shell }, height: full.max.y * s, dims: D, walkSpeed: 1.4 * paceOf(paceSize) });
  fig.userData.gameMob = { kind, from: B.from, sheet: sheetOf(B, variant), ...(variant ? { variant } : {}) };
  fig.measure = { size: paceSize, scale: s, length: (full.max.z - full.min.z) * s, width: (barrel.max.x - barrel.min.x) * s, top: full.max.y * s, belly: barrel.min.y * s, barrelTop: m(B.seat.back) * s, back: m(B.seat.back + B.seat.over) * s + pad, barrelHalf: m(B.seat.half) * s };
  fig.scale.setScalar(s);
  fig.seatPlanFor = rider => seatPlan(paceSize, rider, { pad, frame });
  // (seatPlan's points: [out from the middle, up from the back's top, forward from the seat]; the model's +x is its left)
  fig.seatPoint = (p, side) => shell.localToWorld(V(-side * p[0] / s, m(B.seat.back) + p[1] / s, m(B.seat.z) + p[2] / s));
  const _p = V(), _h = V(), _q = new T.Quaternion(), _q2 = new T.Quaternion(), _q3 = new T.Quaternion(), _e = new T.Euler(), DOWN = V(0, -1, 0), XA = V(1, 0, 0);
  /** Lay it as a ridePath state of its own says (ridePath(keys, { horse: this })): the body over its pivots, every leg from its pivot to its hoof, the head turned and nodded from its rest. */
  fig.pose = st => {
    if (st.size !== undefined && Math.abs(st.size - paceSize) > 1e-9) throw new Error(`cineRide: "${name}" was given a route of another mount (make its route with ridePath(keys, { horse: it }))`);
    fig.visible = true; fig.userData.ride = st; fig.userData.gait = { legL: 0, legR: 0, ride: true };
    const G = st.G; fig.position.set(st.x, G, st.z); fig.rotation.set(0, st.yaw, 0); fig.scale.setScalar(s);
    const hh = (st.Hh - G) / s, cr = Math.cos(st.roll), sr = Math.sin(st.roll);
    body.rotation.set(st.pitch, 0, st.roll); _p.set(0, 0, D.hz).applyEuler(body.rotation); body.position.set(-hh * sr - _p.x, hh * cr - _p.y, D.hz - _p.z);
    // (in the model's frame a turn about x by a positive angle lowers the nose)
    head.rotation.set(clamp(.55 * (st.headDown - .56) + .3 * (st.neck - .72) - .6 * st.pitch, -.5, .6) + headRest, st.headYaw * .7, 0);
    fig.updateMatrixWorld(true);
    const bodyInv = _q3.copy(body.quaternion).invert();
    st.hooves.forEach((hf, i) => { const L = legs[i], solve = lift => {
      const fore = L.fore, a = L.a, b = L.b, j = joints0[i];
      const target = body.worldToLocal(_p.set(hf.p[0], hf.p[1] + lift + paw * s, hf.p[2]).clone());
      // a leg that bears weight is straight and its top goes up into the barrel; a carried one hangs from its pivot and folds (the horse's way)
      const home = _h.set(j[0], j[2], j[1]), tele = hf.pawed ? 0 : hf.planted ? 1 : hf.u < .2 ? 1 - ease(hf.u / .2) : hf.u > .8 ? ease((hf.u - .8) / .2) : 0;
      if (tele > 0) { const up = _p.set(j[0], j[2] + D.pivot, j[1]).sub(target).normalize(); L.g.position.copy(target).addScaledVector(up, (a + b) * .999).lerp(home, 1 - tele); } else L.g.position.copy(home);
      const v = target.sub(L.g.position), dist = clamp(v.length(), Math.abs(a - b) + .005, (a + b) * .999); v.normalize();
      const alpha = Math.acos(clamp((a * a + dist * dist - b * b) / (2 * a * dist), -1, 1)), bend = PI - Math.acos(clamp((a * a + b * b - dist * dist) / (2 * a * b), -1, 1));
      L.g.quaternion.setFromUnitVectors(DOWN, v).multiply(_q.setFromAxisAngle(XA, fore ? alpha : -alpha));
      L.low.rotation.set(fore ? -bend : bend, 0, 0);
      const flat = _q.copy(L.g.quaternion).multiply(_q2.setFromEuler(_e.set(L.low.rotation.x, 0, 0))).invert().multiply(bodyInv), hang = hf.planted ? 0 : Math.sin(PI * hf.u) ** .7;
      L.hoof.quaternion.identity().slerp(flat, 1 - .65 * hang);
    }; solve(0); keepLegOver(L, hf.planted ? hf.p[1] : G, solve); });
    fig.updateMatrixWorld(true);
    { const w = seat.getWorldPosition(_p); fig.userData.seatX = w.x; fig.userData.seatY = w.y; fig.userData.seatZ = w.z; fig.userData.seatPitch = st.pitch; }
  };
  const W = o => o.getWorldPosition(V());
  fig.userData.reinEnds = [];
  fig.setTack = () => {};
  fig.seatWorld = () => W(seat); fig.bitWorld = () => W(knot); fig.knotWorld = () => W(knot); fig.restStirrup = () => W(seat);
  fig.soles = () => legs.map((L, i) => ({ p: soleOf(L, V(0, -paw, 0)), planted: !!fig.userData.ride?.hooves[i].planted, slide: !!fig.userData.ride?.hooves[i].slide, leg: LEGS[i] }));
  /** The solids a rider must stay out of, in each part's own frame: its barrel and its head. */
  const extent = nm => { const g = parts[nm].geometry; g.computeBoundingBox(); return { min: g.boundingBox.min.toArray(), max: g.boundingBox.max.toArray() }; };
  fig.solids = () => [{ name: 'barrel', part: parts[B.solid.barrel], ...extent(B.solid.barrel) }, { name: 'head', part: parts[B.solid.head], ...extent(B.solid.head) }];
  fig.poseFn = (f, q) => { if (q.ride) fig.pose(q.ride); };
  fig.pose(ridePath([[0, 0, 0, { stop: true }], [1, 0, 0, { stop: true }]], { horse: fig }).at(.5));
  return fig;
}

/**
 * A beast's leg of boxes stands ON the ground, never in it (film/README.md guideline 2: nothing passes through anything solid; the lead's
 * review of episode 1's cast page, 2026-12-03, and castChecks.js groundReach, which found the wolf's, the pig's, the
 * ravager's and the hoglin's lower legs 41-123 mm under the ground in their walks): a lower leg turned well off the
 * upright reaches under its ankle by half its depth times the sine of the turn, more than a short paw is high. Once the
 * leg is solved its lowest point is measured, and it is solved again with its hoof lifted by what it reached under (a
 * heel coming off the ground at the end of a stride). solve(lift): poses the leg with its hoof `lift` m higher (world);
 * ground: the world height it stays over. Returns the lift.
 */
const _legBox = new T.Box3();
/** The lowest point of what is drawn of a leg (world y). */
function legLowest(L) { L.g.updateMatrixWorld(true); let low = Infinity; L.g.traverseVisible(o => { if (o.isMesh) { _legBox.setFromObject(o, true); low = Math.min(low, _legBox.min.y); } }); return low; }
/** Where a leg meets the ground: under the middle of its sole, at the height of its lowest point (a lower leg turned off the upright stands on the edge of its box, not on the middle of its bottom). */
function soleOf(L, at) { const p = L.hoof.localToWorld(at); p.y = Math.min(p.y, legLowest(L)); return p; }
function keepLegOver(L, ground, solve) {
  // (a hoof lifted bends the leg more, which turns the lower leg further: the sink falls slower than the lift rises, so
  // the next lift is found along the line through the last two tries)
  let lift = 0, prev = null;
  for (let k = 0; k < 8; k++) {
    const sink = ground - legLowest(L); if (!(sink > 1e-4)) return lift;
    let next = lift + sink;
    if (prev && prev.sink - sink > 1e-6) next = Math.max(next, Math.min(lift + sink * (lift - prev.lift) / (prev.sink - sink), lift + 6 * sink));
    prev = { lift, sink }; lift = next; solve(lift);
  }
  return lift;
}

/**
 * The game's frog (BEASTS.frog: vanilla's model, src/frogBehavior.js FROG_MODEL, as src/mobs.js spawnFrog builds it, on
 * its variant's sheet: the cold frog by default) as a film's mount that hops (createRideBeast({ kind: 'frog', variant })
 * makes it). It sits as vanilla's model sits, its hands and its feet on the ground; its route (ridePath(keys, { horse:
 * frog })) says where it goes and it gets there in hops (planHops): the hind legs fold 0.5 in the crouch, the body leaves
 * on an arc with the hind legs out 0.6 and the arms forward 0.4 (the game's poseFrog), and lands with the legs folding
 * and settling. A frog has no neck: its head (`head`) is its front half (both jaws, the eyes, the arms: vanilla's body
 * part), turned and nodded about its hips from the state as every beast's head; its arms stay upright under it and
 * fold to keep its hands down when it looks down. Its tongue is `parts.tongue` and its vocal sac
 * `parts.croaking_body`, hidden until a film shows them. Nobody rides it.
 */
function createHopper(kind, B, { name = kind, size = null, variant = null, coat = null, tint = null } = {}) {
  const s = size ?? B.size, v = variant ?? B.variant, pal = FROG_COLORS[v] ?? FROG_COLORS.temperate, model = B.vanilla;
  const skin = beastSkin({ ...B, coat: '#' + pal.base.toString(16).padStart(6, '0') }, { coat, tint, sheet: sheetOf(B, v) });
  const fig = new T.Group(); fig.name = name; fig.isMount = true; fig.beast = kind; fig.props = {}; fig.face = { set() {} };
  const body = new T.Group(); body.name = name + ' body'; fig.add(body); // (the game's frog is one group: it moves and pitches whole)
  const built = buildVanillaModel(model, { material: skin, name: name + ' model' }), P = built.parts;
  // (measured in the model's own frame before it is hung: y up from the ground, +z its front)
  built.group.updateMatrixWorld(true);
  const armAt = P[B.arms[0]].position.clone(), armW = P[B.arms[0]].getWorldPosition(V()), hipW = P[B.hind[0]].getWorldPosition(V());
  const barrel = new T.Box3().setFromObject(built.cubes[B.front][0]);
  const shell = new T.Group(); shell.name = name + ' shell'; shell.rotation.y = PI; body.add(shell); shell.add(built.group); // the game's model faces +z; a film's figures face -z
  const parts = {}; for (const list of Object.values(built.cubes)) for (const me of list) { me.castShadow = me.receiveShadow = true; parts[me.name] = me; }
  parts.croaking_body.visible = false; parts.tongue.visible = false;
  const front = P[B.front];
  // the legs as vanilla hangs them (LF, RF, LH, RH: the arms with their flat hands, the hind legs with their flat feet)
  const limbs = [[B.arms[0], B.hands[0]], [B.arms[1], B.hands[1]], [B.hind[0], B.feet[0]], [B.hind[1], B.feet[1]]].map(([lg, ft], i) => ({ g: P[lg], mesh: parts[lg], foot: P[ft], fore: i < 2 }));
  // sitting: pitched about its hands until the hind feet touch the ground as well, then set down on it (vanilla's sits level)
  const lowest = list => { let y = Infinity; const b = new T.Box3(); for (const o of list) { b.setFromObject(o); y = Math.min(y, b.min.y); } return y; };
  const hands = limbs.slice(0, 2).map(L => L.g), feet = limbs.slice(2).map(L => L.g);
  const tryPitch = p => { body.rotation.set(p, 0, 0); body.position.set(0, 0, 0); fig.updateMatrixWorld(true); return lowest(feet) - lowest(hands); };
  let lo = -.4, hi = .4; for (let i = 0; i < 30; i++) { const mid = (lo + hi) / 2; if (tryPitch(mid) > 0) lo = mid; else hi = mid; }
  tryPitch(lo); const REST = { pitch: lo, lift: -Math.min(lowest(hands), lowest(feet)) };
  // (a hind leg's half depth and its foot's half length, along the body: how far each reaches from its middle when turned; the hips where vanilla hangs them)
  const cubeOf = nm => model.parts.find(p => p.name === nm).cubes[0], legD = cubeOf(B.hind[0]).size[2] / 2, footL = cubeOf(B.feet[0]).size[2] / 2;
  const hipY = limbs.map(L => L.g.position.y);
  const Lg = model.parts.find(p => p.name === B.arms[0]).cubes[0].size[1] * B.px, top = armW.y, paceSize = Lg * s / (HORSE.upper + HORSE.lower + HORSE.hoof);
  const D = { upper: Lg / 2, lower: Lg / 2 - .01, hoof: .01, jx: Math.abs(armW.x), fz: -armW.z, hz: -hipW.z, stand: top * .985, floor: top * .6, pivot: .02, under: .02 };
  const hop = { len: B.hop.len * s, height: B.hop.height * s, crouch: B.hop.crouch, land: B.hop.land }, air0 = 2 * Math.sqrt(2 * hop.height / 9.8);
  const bb = new T.Box3().setFromObject(shell), ext = bb.getSize(V());
  Object.assign(fig, { body, shell, head: front, skull: front, neck: front, tail: [], legs: limbs.map(l => l.g), limbs, parts, vanillaParts: P, legLen: Lg, baseScale: s, size: paceSize, rideDims: D, rideScale: s, pad: 0,
    model: { mesh: shell }, height: ext.y * s, dims: D, hop, seat: null, reins: [], stirrups: [], walkSpeed: hop.len / (air0 + (hop.crouch + hop.land) / FPS + .35) });
  fig.userData.gameMob = { kind, from: B.from, variant: v, sheet: sheetOf(B, v) };
  fig.measure = { size: paceSize, scale: s, length: ext.z * s, width: (barrel.max.x - barrel.min.x) * s, top: ext.y * s, belly: 0, barrelTop: ext.y * s, back: ext.y * s, barrelHalf: (barrel.max.x - barrel.min.x) * s / 2 };
  fig.scale.setScalar(s);
  fig.seatPlanFor = () => { throw new Error(`cineRide: nobody rides the ${kind}`); };
  fig.seatWorld = () => body.getWorldPosition(V()); fig.knotWorld = fig.seatWorld; fig.bitWorld = fig.seatWorld; fig.restStirrup = fig.seatWorld; fig.setTack = () => {};
  /** Lay it as a ridePath state of its own says: where its hop has it, crouched, in the air or landing, its front turned and nodded. */
  fig.pose = st => {
    if (st.size !== undefined && Math.abs(st.size - paceSize) > 1e-9) throw new Error(`cineRide: "${name}" was given a route of another mount (make its route with ridePath(keys, { horse: it }))`);
    const h = st.hop ?? { x: st.x, z: st.z, y: 0, yaw: st.yaw, phase: 'sit', k: 0 };
    fig.visible = true; fig.userData.ride = st; fig.userData.gait = { legL: 0, legR: 0, ride: true }; fig.userData.hop = h;
    fig.position.set(h.x, st.G ?? 0, h.z); fig.rotation.set(0, h.yaw, 0); fig.scale.setScalar(s);
    const k = h.k ?? 0, air = h.phase === 'air', env = air ? ease(Math.min(1, k / .2)) * ease(Math.min(1, (1 - k) / .2)) : 0;
    const fold = h.phase === 'crouch' ? ease(k) : h.phase === 'land' ? 1 - ease(k) : air ? 1 : 0;
    // the front: turned and nodded about the hips (in the model's frame a turn about x by a positive angle lowers the nose)
    const nod = clamp(.55 * ((st.headDown ?? .56) - .56), -.35, .3), yaw = (st.headYaw ?? 0) * .7;
    front.rotation.set(nod, yaw, 0);
    // the arms upright under it (their shoulders drop as it nods down: they fold shorter, the hands kept on the ground)
    const drop = nod > 0 ? armAt.y * (1 - Math.cos(nod)) + armAt.z * Math.sin(nod) : 0, armFold = clamp(1 - drop / Lg, .35, 1);
    // the hind legs: folded 0.5 to launch and as they land, 0.6 out in the air (the game's poseFrog). Nothing of them
    // under the ground (film/README.md guideline 2: nothing passes through anything solid; the lead's review of 2026-12-03, when this hop
    // put the feet 23 cm under it): a leg box turned about its top reaches under its own foot at its front edge (by half
    // its depth times the sine of the turn), so while a foot bears weight it is tipped forward until its toes come down
    // to that edge (toe: half the leg's depth over half the foot's length), and each leg rises into the hip or the
    // shoulder (a thigh or an elbow up beside the body, as a crouching frog's) as far as it would go under the ground. The feet trail only as the
    // flight carries them up (its first and last fifth: env), and the body comes down 0.025 of the model in the crouch
    // and the landing and goes up out of it with the push.
    const hind = air ? lerp(.5, .6, env) : .5 * fold, toe = Math.asin(clamp(legD / footL * Math.sin(hind), -1, 1));
    limbs.forEach((L, i) => { if (i >= 2) { L.g.rotation.x = hind; L.g.position.y = hipY[i]; L.foot.rotation.x = -(hind - toe) * (1 - env); return; } L.g.rotation.x = -.4 * env - nod; L.g.scale.y = armFold; L.g.position.y = hipY[i]; });
    body.rotation.set(REST.pitch - .22 * (1 - 2 * k) * env, 0, 0);
    body.position.set(0, REST.lift + h.y / s - .025 * (air ? 1 - env : fold), 0);
    fig.updateMatrixWorld(true);
    const G0 = st.G ?? 0;
    for (const L of limbs) for (let n = 0; n < 4; n++) { const sink = G0 - lowestOf(L.g); if (!(sink > 1e-5)) break; L.g.position.y += sink / s; L.g.updateMatrixWorld(true); }
    // and whatever else reaches under it (an arm, the belly) lifts the body
    const sink = G0 - lowestShown();
    if (sink > 1e-5) { body.position.y += sink / s; fig.updateMatrixWorld(true); }
  };
  /** The lowest point of what is drawn of it, or of one of its parts (world y). */
  const lowestOf = root => { let y = Infinity; const b = new T.Box3(); root.traverseVisible(o => { if (o.isMesh) { b.setFromObject(o); y = Math.min(y, b.min.y); } }); return y; };
  const lowestShown = () => lowestOf(shell);
  fig.lowestShown = lowestShown;
  fig.soles = () => limbs.map((L, i) => ({ p: L.foot.localToWorld(V(0, 0, 0)), planted: fig.userData.hop?.phase !== 'air', slide: false, leg: LEGS[i] }));
  const extent = nm => { const g = parts[nm].geometry; g.computeBoundingBox(); return { min: g.boundingBox.min.toArray(), max: g.boundingBox.max.toArray() }; };
  fig.solids = () => [{ name: 'barrel', part: parts[B.solid.barrel], ...extent(B.solid.barrel) }, { name: 'head', part: parts[B.solid.head], ...extent(B.solid.head) }];
  fig.poseFn = (f, q) => { if (q.ride) fig.pose(q.ride); };
  fig.pose(ridePath([[0, 0, 0, { stop: true }], [1, 0, 0, { stop: true }]], { horse: fig }).at(.5));
  return fig;
}
