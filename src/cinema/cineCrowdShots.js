// Filming a large group, and the cut from it to a few (film/guides/CAMERA_SHOTS.md, sections 20-21 and "20b").
// The rule (the user, 2026-11-30): at most five figures in focus in any shot. The one exception is the BIG VIEW of a
// large group all doing one thing (standing in its ranks, rushing, marching, riding, running away): nobody in it can be
// picked out, no detail shows on the people, the camera moves on every frame, it is short, and a view of one to five
// men comes straight after it. This module is what such a pair of shots is made of, for any film:
//
//   the big view's lenses (each a camera t -> { pos, look, fov, roll }, moving on every frame it is asked for)
//     flight(keys)                    a lens flown through keys { t, pos, look, fov, roll } without stopping
//     passAndRise({ rank, out, ... }) a smeared pass along the nearest rank at head height, then up and back in an arc
//                                     (VP 13:55.000-14:00.800: an army standing in its layout)
//     turningWide({ centre, az, ... }) high and far, turning all the way (FR 9:53.167-9:55.867: two hosts closing)
//     overTheMass(massAt, { ... })    above and behind a mass that moves, travelling with it and overtaking
//                                     (FR 9:46.933-9:48.933)
//     craneInto(high, close, { from, to })   one shot from a big view down into a few, with no cut
//   the lens of the few
//     fewLens(c, focus, { behind })   the f-number that leaves what is `behind` metres behind the plane of focus too
//                                     soft to read; blurAt, fstopFor, headPx: the optics it is found with
//     fewSharp(c, heads, { behind })  (2026-12-01) every one of the few sharp (focus at the harmonic mean of the nearest
//                                     and farthest, stopped down to `soft` px), the men `behind` them as soft as that allows
//     deepLens(c, focus)              the big view's lens: everything from the near rank to the far one sharp
//     readableOf(c, { figures, copies })   who a viewer can read on a frame: a head 40 px or more of 1080, blurred by
//                                     under 12% of its width (section 21's count), for full figures and crowd copies
//     flowOf(cam, t)                  how fast the picture moves (picture heights a frame): a big view never under 0.005
//   a host doing one thing, as cineArmy.createModelArmy draws it (every man his own phase, height and small ways)
//     standing(unit, t)               in its ranks: each man his own arm, board, weight and head (cineArmyBattle.copyPose)
//     advancing(unit, keys, t)        the unit along a route (cineArmyBattle.routeAt), its front ragged, at a walk or a run
//     marching(path, unit, sHead, t)  a column that follows a bent road, rank by rank
//     fleeing(unit, t, { from })      a rout: each man his own heading, speed and weave, a share with nothing in his hands
//     riding(unit, keys, t)           horse at the speed of its route: the stride's time from cineRide.strideTime
// VP: outputs/references/villager-vs-pillager-history/frames30/. FR: outputs/references/fight-reference/frames30/.
// The numbers measured on them are CROWD_REF. Nothing here needs a document: the functions are plain numbers and
// three.js vectors.
import * as T from 'three';
import { camAxes, toScreen, LETTERBOX } from './cineShots.js';
import { eyePoint } from './cineFaceAct.js';
import { routeAt, cadence, strideOf, copyPose, rnd, yawOf } from './cineArmyBattle.js';
import { strideTime } from './cineRide.js';

const PI = Math.PI, TAU = 2 * PI, D2R = PI / 180;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const V = (x, y, z) => new T.Vector3(x, y, z);
const pair = (v, k) => (Array.isArray(v) ? lerp(v[0], v[1], k) : v);

/** What the references measure (frames at 30 a second; a size is a share of the picture's height). */
export const CROWD_REF = {
  pass: 24,             // frames at head height along the nearest rank, every one smeared (VP 13:55.000-13:55.767)
  out: 43,              // frames from the first until the lens is out of the rank and rising (VP 13:56.400)
  shrink: 13,           // frames more until the nearest men are under the size at which a face is read (VP 13:56.8: a head a twelfth of the height and less, seen from behind); the shutter smears the shot until then
  level: 70,            // frames until the roll of the pass (15-20 degrees) is level again (VP 13:57.3)
  stand: 175,           // VP's whole shot: an army standing, 5.83 s
  manAtEnd: 1 / 30,     // a man's height at the end of VP's arc (36 px of 1080); 1/25 two seconds before
  wide: 82,             // the high wide of two hosts closing (FR 9:53.167-9:55.867)
  over: 61,             // over the mass from behind (FR 9:46.933-9:48.933)
  ahead: 45,            // ahead of a charge at grass height (FR 9:43.800-9:45.267)
  grass: 63,            // the grass shot after the wide: a few men each in his own room (FR 9:55.900-9:57.967)
  wipe: 4,              // frames a runner covers the lens for, hiding the cut to one man (FR 9:57.867-9:57.967)
  one: 36,              // one figure alone, sharp, the battle small and soft behind (FR 9:58.000-9:59.167)
  big: 40, soft: .12,   // in focus: a head this many px of 1080 wide or more, blurred by less than this share of its width
  few: 5,               // at most this many in focus (the user, 2026-11-30)
  dead: .005,           // picture heights a frame: under it for 8 frames a shot reads as still (cineShots.CAMERA_LIMITS)
};

// ------------------------------------------------------------------ the lens of a shot
/** The radius (px of a 1080-line frame) of the blur of a point `z` m in front of a lens of `fov` degrees focused at `d` m at f/`fstop` (cineLens.js's optics, as cineShots.twoSharp and the camera-shots test's attack act use them). */
export const blurAt = (fov, fstop, d, z) => { const tan = Math.tan(fov * D2R / 2); return fstop > 0 ? (12 / tan) * (540 / tan) * Math.abs(1 / d - 1 / z) / (2000 * fstop) : 0; };
/** The f-number that blurs a point `z` m off by `px` when the lens is focused at `d` m (a renderer's lens opens further than a film lens can). */
export const fstopFor = (fov, d, z, px, { min = .22, max = 16 } = {}) => { const tan = Math.tan(fov * D2R / 2); return clamp((12 / tan) * (540 / tan) * Math.abs(1 / d - 1 / z) / (2000 * Math.max(.01, px)), min, max); };
/** How wide a head `z` m in front of the lens is, px of a 1080-line frame (a cast head is 0.5 m across). */
export const headPx = (fov, z, width = .5) => width / (2 * Math.max(.05, z) * Math.tan(fov * D2R / 2)) * 1080;
/** How far a head must be to be under `big` px: beyond it nobody is read whatever the focus (18.5 m at 40 degrees). */
export const tooSmallBeyond = (fov, big = CROWD_REF.big, width = .5) => width * 1080 / (2 * big * Math.tan(fov * D2R / 2));
const depthOf = (c, p) => p.clone().sub(c.pos).dot(camAxes(c).fwd);
/**
 * THE LENS OF THE FEW. fewLens(c, focus, { behind, share, min, max }) -> the camera with its own lens ({ fstop, focus },
 * which a look leaves alone): focused on `focus` (a point, or metres), and opened until a head `behind` metres behind
 * that plane is blurred by `share` of its own width (0.18: over the 12% at which a face stops being read). `behind` is
 * how far the nearest man who must NOT be read stands behind the ones who are: the mass, the next rank, the riders.
 */
export function fewLens(c, focus, { behind = 6, share = .18, min = .22, max = 11 } = {}) {
  const point = focus?.head ? eyePoint(focus) : focus;
  const numeric = typeof point === 'number';
  const d = Math.max(.3, numeric ? point : depthOf(c, point)), z = d + behind;
  const lens = { fstop: +fstopFor(c.fov, d, z, share * headPx(c.fov, z), { min, max }).toFixed(2), focus: numeric ? d : point };
  if (!numeric) lens.focusTargets = [focus];
  return { ...c, lens };
}
/**
 * THE FEW, EVERY ONE OF THEM SHARP (section 21, "The few in focus are sharp": the user, 2026-11-30, "the people who are
 * actually in focus should be clear"). fewSharp(c, heads, { behind, soft, share, min, max }) -> the camera with its own
 * lens: focused where the nearest and the farthest of `heads` (points: the one to five the shot is about) are equally
 * soft (1/focus = the mean of 1/near and 1/far: cineShots.twoSharp's way, for any number), stopped down so neither is
 * blurred by more than `soft` px of radius at 1080 lines, and opened past that only as far as leaves a head `behind`
 * metres behind the farthest of them blurred by `share` of its own width (fewLens's measure). The few win: when the men
 * at `behind` cannot be made soft without softening the few, the few stay sharp and those men are for the film to keep
 * out of the frame for the shot. Never one very shallow aperture on the middle of a group (the magic-vfx fault the user
 * caught: the nearest of the few soft). lens: { fstop, focus (metres along the lens), near, far (the few's depths) }.
 */
export function fewSharp(c, heads, { behind = 6, soft = .7, share = .18, min = .22, max = 11 } = {}) {
  // only the few the picture shows (B-52, clip 13 `under`: the lead rider's head, 2.5 m up, dived over a lens on the ground, the focus went 6.4 -> 2.4 -> 0.9 m on a head that
  // was already out of the frame, and the whole picture came out soft). A head over the picture's edge by more than its own size is not one of the few: none of them
  // in frame, the lens is fewLens's on the camera's look.
  const ax = camAxes(c), fwd = ax.fwd, seen = p => { const q = toScreen(c, p, 16 / 9, ax); return q.z > .3 && Math.abs(q.x) <= 1.15 && Math.abs(q.y) <= 1.15; };
  const focusTargets = heads.filter(Boolean);
  const zs = focusTargets.filter(p => !p.head || p.visible !== false).map(p => p.head ? eyePoint(p) : p)
    .filter(seen).map(p => p.clone().sub(c.pos).dot(fwd)).filter(z => z > .3);
  if (!zs.length) return fewLens(c, depthOf(c, c.look), { behind, share, min, max });
  const zn = Math.min(...zs), zf = Math.max(...zs), d = 2 / (1 / zn + 1 / zf), tan = Math.tan(c.fov * D2R / 2);
  const need = (12 / tan) * (540 / tan) * Math.abs(1 / d - 1 / zn) / (2000 * Math.max(.05, soft)), z = zf + behind;
  const crowd = fstopFor(c.fov, d, z, share * headPx(c.fov, z), { min, max });
  return { ...c, lens: { fstop: Math.ceil(clamp(Math.max(need, crowd), min, max) * 100) / 100, focus: d, near: +zn.toFixed(2), far: +zf.toFixed(2), focusTargets } };
}
/** The big view's lens: stopped down and focused on the host, so the picture is soft nowhere and nothing is lost to it but size, haze and the lens's own motion. */
export const deepLens = (c, focus, fstop = 9) => ({ ...c, lens: { fstop, focus } });
/**
 * WHO A VIEWER CAN READ on the frame of camera c (section 21: "at most five in focus"): readableOf(c, { figures,
 * copies }) -> { figures: [{ name, head, blur }], copies: n, all: n }. figures: full figures (their `head`); copies:
 * the crowd's entries as they were drawn ({ x, y, z, tall?, dead? }: a copy's head is 1.62 m up). A head counts when it
 * is inside the visible picture, `big` px wide or more, and blurred by under `soft` of its width by c.lens.
 */
export function readableOf(c, { figures = [], copies = [] } = {}, { big = CROWD_REF.big, soft = CROWD_REF.soft, aspect = 16 / 9, letterbox = LETTERBOX } = {}) {
  const ax = camAxes(c), out = { figures: [], copies: 0, all: 0 };
  const d = c.lens?.focus === undefined ? null : typeof c.lens.focus === 'number' ? c.lens.focus : depthOf(c, c.lens.focus);
  const judge = (p, width) => { const q = toScreen(c, p, aspect, ax); if (!(q.z > .2) || Math.abs(q.x) > 1 || Math.abs(q.y) > 1 - 2 * letterbox) return null;
    const head = headPx(c.fov, q.z, width), blur = d && c.lens?.fstop ? blurAt(c.fov, c.lens.fstop, Math.max(.2, d), q.z) : 0; return head >= big && blur <= soft * head ? { head: +head.toFixed(1), blur: +blur.toFixed(1), z: +q.z.toFixed(1) } : null; };
  for (const fig of figures) { if (!fig || fig.visible === false || !fig.head) continue; fig.updateMatrixWorld(true);
    const s = fig.baseScale ?? fig.scale?.x ?? 1, [hw, hh] = fig.spec?.head?.size ?? [.5, .625], r = judge(fig.head.localToWorld(V(0, hh / 2, 0)), hw * s); if (r) out.figures.push({ name: fig.name, ...r }); }
  for (const f of copies) { if ((f.dead ?? 0) > .5) continue; if (judge(V(f.x, (f.y ?? 0) + (f.up ?? 1.62) * (f.tall ?? 1), f.z), .5 * (f.tall ?? 1))) out.copies++; }
  out.all = out.figures.length + out.copies;
  return out;
}
/** How fast the picture of a camera moves at t, in picture heights a frame (a point 8 m ahead: cineShots.smearOf's measure, with the lens's own growth). */
export function flowOf(cam, t, { fps = 30, aspect = 16 / 9, far = 8 } = {}) {
  const a = cam(t - .5 / fps, 0), b = cam(t + .5 / fps, 0), p = a.pos.clone().addScaledVector(camAxes(a).fwd, far), u = toScreen(a, p, aspect), w = toScreen(b, p, aspect);
  if (!(w.z > .05)) return 1;
  return Math.hypot((w.x - u.x) * aspect, w.y - u.y) / 2 + Math.abs(Math.log((u.z * Math.tan(a.fov * D2R / 2)) / (w.z * Math.tan(b.fov * D2R / 2)))) / 2;
}

// ------------------------------------------------------------------ the big view's lenses
/**
 * A LENS FLOWN THROUGH KEYS WITHOUT STOPPING. flight([{ t, pos: [x, y, z], look: [x, y, z], fov, roll (degrees) }, ...])
 * -> cam(t). Between keys the place, the look, the lens and the roll go on a smooth curve through them (each key's
 * speed is the mean of the legs either side of it); at the first and last key the lens is already moving and still
 * moving (a move that starts from rest is a locked frame on the cut), and outside them it carries on along its way.
 * Two keys at one place would be a stop: there are none in a big view.
 */
export function flight(keys) {
  const K = keys.map(k => ({ t: k.t, p: [...k.pos, ...k.look, k.fov ?? 40, k.roll ?? 0] })).sort((a, b) => a.t - b.t), n = K.length;
  if (n < 2) throw new Error('cineCrowdShots.flight: two keys or more');
  const M = K.map((k, i) => { const a = K[Math.max(0, i - 1)], b = K[Math.min(n - 1, i + 1)], dt = (b.t - a.t) || 1; return k.p.map((_, j) => (b.p[j] - a.p[j]) / dt); });
  const out = p => ({ pos: V(p[0], p[1], p[2]), look: V(p[3], p[4], p[5]), fov: p[6], roll: p[7] * D2R });
  return t => {
    if (t <= K[0].t) return out(K[0].p.map((x, j) => x + M[0][j] * (t - K[0].t)));
    if (t >= K[n - 1].t) return out(K[n - 1].p.map((x, j) => x + M[n - 1][j] * (t - K[n - 1].t)));
    const i = K.findLastIndex(k => t >= k.t), a = K[i], b = K[i + 1], h = b.t - a.t, u = (t - a.t) / h, u2 = u * u, u3 = u2 * u;
    const h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2;
    return out(a.p.map((x, j) => h00 * x + h10 * h * M[i][j] + h01 * b.p[j] + h11 * h * M[i + 1][j]));
  };
}
/**
 * AN ARMY STANDING: A PASS ALONG ITS NEAREST RANK, THEN UP AND BACK IN AN ARC (VP 13:55.000-14:00.800, one shot of
 * 175 frames). passAndRise({ at, rank: [[x, z], [x, z]] (the stretch of the front rank the lens passes, in the order
 * it travels), out: [dx, dz] (the side of the rank the lens is on: away from the men), ground, centre: [x, z] (the
 * host's middle: what the lens ends looking at), wide: [[x, h, z], [x, h, z], [x, h, z]] (where the lens is 2.5 s in,
 * 4 s in and at the end: h metres above the ground; each further and higher, round the host), len (5.83 s), off (1.25
 * m from the rank's heads), eye (1.72 m), roll (18 degrees), into (50 degrees the lens looks into the rank from its
 * way), fov: [46, 42], lookUp: 1.2 }) -> cam(t), with cam.smear: [at, at + 56 frames], the frames a shutter must smear (the pass, the way out, and until the nearest men are small).
 * The reference's times are kept: 24 frames along the rank, out and up by frame 43, level by frame 70, then slower
 * and slower without ever stopping. A man is half the frame high in the pass and 1/30 of it at the end.
 */
export function passAndRise({ at, rank, out, ground = 0, centre, wide, len = CROWD_REF.stand / 30, off = 1.25, eye = 1.72, roll = 18, into = 50, fov = [46, 42], lookUp = 1.2, clear = 9.5, lift = 2.8, fps = 30 }) {
  const [a, b] = rank, L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, tv = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], on = Math.hypot(out[0], out[1]) || 1, o = [out[0] / on, out[1] / on];
  const c = Math.cos(into * D2R), s = Math.sin(into * D2R), ld = [tv[0] * c - o[0] * s, tv[1] * c - o[1] * s];
  const at0 = (p, k) => [p[0] + o[0] * off + tv[0] * k, ground + eye, p[1] + o[1] * off + tv[1] * k], lookFrom = p => [p[0] + ld[0] * 4, ground + eye - .15, p[2] + ld[1] * 4];
  const p0 = at0(a, 0), p1 = at0(b, 0), tPass = CROWD_REF.pass / fps, tOut = CROWD_REF.out / fps, C = [centre[0], ground + lookUp, centre[1]];
  const mix = (p, q, k) => p.map((x, i) => lerp(x, q[i], k));
  // out of the rank: on along its way and off to the lens's side, a little up; the look swings from the men to the host's middle
  // (clear: metres out from the rank by frame 43, lift: metres up: by then the nearest men are leaving the size at which a face is read)
  const p2 = [b[0] + tv[0] * L * .55 + o[0] * (off + clear), ground + eye + lift, b[1] + tv[1] * L * .55 + o[1] * (off + clear)];
  const W = wide.map(([x, h, z]) => [x, ground + h, z]);
  return Object.assign(flight([
    { t: at, pos: p0, look: lookFrom(p0), fov: fov[0], roll },
    { t: at + tPass, pos: p1, look: lookFrom(p1), fov: fov[0], roll },
    { t: at + tOut, pos: p2, look: mix([b[0], ground + 1.3, b[1]], C, .4), fov: lerp(fov[0], fov[1], .4), roll: roll * .8 },
    { t: at + Math.max(tOut + .7, len * .43), pos: W[0], look: mix([b[0], ground + 1.3, b[1]], C, .85), fov: lerp(fov[0], fov[1], .8), roll: 0 },
    { t: at + len * .7, pos: W[1], look: C, fov: fov[1], roll: 0 },
    { t: at + len, pos: W[2], look: C, fov: fov[1], roll: 0 },
  ]), { smear: [at, at + (CROWD_REF.out + CROWD_REF.shrink) / fps], pass: [at, at + tPass] });
}
/**
 * TWO HOSTS CLOSING, OR ANY HOST ON THE MOVE, FROM HIGH AND FAR, TURNING ALL THE WAY (FR 9:53.167-9:55.867: 82 frames;
 * section 21's exception). turningWide({ at, len, centre: [x, y, z] (what it turns round: the middle of the gap), az:
 * [a0, a1] (degrees round it, 0 = the lens south of the centre (+z), 90 = east (+x)), r: [r0, r1] (metres off), h:
 * [h0, h1] (metres up), drift: [dx, dz] (metres the look point travels over the shot), fov, roll }) -> cam(t). Every
 * part goes at an even rate from the first frame to the last: no ease, so no frame of it is still. The reference turns
 * about 25 degrees and drifts in 2.7 s; a man is 4-12 px high in it and the far host is in the haze.
 */
export function turningWide({ at, len = CROWD_REF.wide / 30, centre, az = [40, 15], r = [70, 62], h = [28, 24], drift = [0, 0], fov = 40, roll = 0 }) {
  return t => { const k = (t - at) / len, a = pair(az, k) * D2R, R = pair(r, k);
    return { pos: V(centre[0] + Math.sin(a) * R, centre[1] + pair(h, k), centre[2] + Math.cos(a) * R), look: V(centre[0] + drift[0] * k, centre[1], centre[2] + drift[1] * k), fov: pair(fov, k), roll: pair(roll, k) * D2R }; };
}
/**
 * OVER A MASS THAT MOVES, FROM BEHIND, TRAVELLING WITH IT AND OVERTAKING (FR 9:46.933-9:48.933: 61 frames; the nearest
 * heads cross the bottom edge big and smeared, the mass goes to the haze). overTheMass(massAt, { at, len, back: [b0,
 * b1] (metres the lens is behind the mass's middle; negative: ahead of it), up: [h0, h1], side: [s0, s1] (metres to
 * its right), ahead: [l0, l1] (metres ahead of the mass the lens looks), lookY: [y0, y1], fov, roll: [r0, r1], ground })
 * -> cam(t). massAt(t) -> { x, z, dir: [dx, dz] } (the mass's middle and the way it goes). Even rates: the lens gains
 * on the mass from the first frame to the last.
 */
export function overTheMass(massAt, { at, len = CROWD_REF.over / 30, back = [14, -10], up = [16, 9], side = [0, 0], ahead = [40, 28], lookY = [1, 1], fov = 46, roll = [5, -3], ground = 0 }) {
  return t => { const k = (t - at) / len, m = massAt(t), d = m.dir, rt = [-d[1], d[0]], bk = pair(back, k), sd = pair(side, k), la = pair(ahead, k);
    return { pos: V(m.x - d[0] * bk + rt[0] * sd, ground + pair(up, k), m.z - d[1] * bk + rt[1] * sd), look: V(m.x + d[0] * la + rt[0] * sd * .35, ground + pair(lookY, k), m.z + d[1] * la + rt[1] * sd * .35), fov: pair(fov, k), roll: pair(roll, k) * D2R }; };
}
/**
 * ONE SHOT FROM THE BIG VIEW DOWN INTO A FEW, WITH NO CUT. craneInto(high, close, { from, to, lookFirst = .25 }) ->
 * cam(t): `high` and `close` are cameras (each already moving); from `from` to `to` (film seconds) the lens goes from
 * the one to the other on a smooth step, its look arriving `lookFirst` of the way ahead of its place (the operator
 * finds the men, then comes down to them). Before `from` it is `high`, after `to` it is `close`: both move, so no frame
 * of the three stretches is still. The lens it carries is the one `close` gives once it has arrived; give the whole
 * shot fewLens outside (the f-number opens as the men grow).
 */
export function craneInto(high, close, { from, to, lookFirst = .25 }) {
  return (t, k) => {
    if (t <= from) return high(t, k); if (t >= to) return close(t, k);
    const a = high(t, k), b = close(t, k), s = smooth(from, to, t), sl = smooth(from, from + (to - from) * (1 - lookFirst), t);
    return { pos: a.pos.clone().lerp(b.pos, s), look: a.look.clone().lerp(b.look, sl), fov: lerp(a.fov, b.fov, s), roll: lerp(a.roll ?? 0, b.roll ?? 0, s) };
  };
}

// ------------------------------------------------------------------ a host doing one thing
// Every list is what cineArmy.createModelArmy(...).draw takes: { x, y, z, yaw, phase, stride, tall, key, ... }. A man
// keeps his key (his slot's id), so a crowd of several templates or coats gives him the same one on every frame.
const placeOf = (s, ax, az, f, ahead = 0) => [ax + -f[1] * s.right - f[0] * s.back + f[0] * ahead, az + f[0] * s.right - f[1] * s.back + f[1] * ahead];
/**
 * IN ITS RANKS. standing(unit, t, { y, at: unit.anchor, facing: unit.facing }) -> the unit's men where they stand, each
 * his own arm, board, weight and head (cineArmyBattle.copyPose: no two alike, none a statue) and his own slow look
 * about. unit: cineArmyBattle.makeUnit(...).
 */
export function standing(unit, t, { y = 0, at = unit.anchor, facing = unit.facing } = {}) {
  const yaw0 = yawOf(facing[0], facing[1]);
  return unit.slots.map(s => { const [x, z] = placeOf(s, at[0], at[1], facing), h = rnd(s.seed, 31);
    const f = copyPose({ id: s.id, x, z, y, yaw: yaw0 + (h - .5) * .18, speed: 0, phase: s.phase0, stride: 0, tall: s.tall }, { i: s.seed, t });
    f.key = s.id; f.headYaw = lookAbout(s.seed, t); return f; });
}
/**
 * A standing man's own slow look about, as standing() gives every man of its rank: his head's turn (radians) at t, about
 * 0.25 either way, each man at his own pace (seed: his own number). For a copy posed some other way that stands, a rider
 * on a standing horse or a hero's stand-in: with copyPose's breath it keeps him from a statue's second (the scout's FROZEN).
 */
export const lookAbout = (seed, t) => .25 * Math.sin(t * (.45 + .4 * rnd(seed, 32)) + rnd(seed, 33) * TAU);
/**
 * ALONG A ROUTE, AT A WALK OR A RUN. advancing(unit, keys, t, { y, surge: 1 (how far the front's knots are out: 0 in
 * step, 1 a charge), loose: .35 (metres each man gains and loses on his place), t0 }) -> the unit's men on its route
 * (keys [[t, x, z], ...] of the middle of its front: cineArmyBattle.routeAt), facing the way it goes, each at his own
 * step. Give the route a start and an end outside the shots it is seen in: a unit eases in and out of its speed.
 * echelon: metres a man is ahead for each metre he stands to the unit's right (0: a front square to its way; -.55 and
 * +.55 on two hosts that face each other: their fronts meet at one end first and close like a zip, so a high wide
 * sees them touch far off while the near ends still have open ground between them).
 */
export function advancing(unit, keys, t, { y = 0, surge = 1, loose = .35, echelon = 0, t0 = keys[0][0] } = {}) {
  const r = routeAt(keys, t), sp = r.speed, f = sp > .3 ? [r.vx / sp, r.vz / sp] : unit.facing, yaw0 = yawOf(f[0], f[1]);
  return unit.slots.map(s => { const h1 = rnd(s.seed, 41), h2 = rnd(s.seed, 42), [x, z] = placeOf(s, r.x, r.z, f, s.ahead * surge + echelon * s.right + loose * Math.sin(t * (.55 + .5 * h1) + h2 * TAU));
    const f_ = copyPose({ id: s.id, x, z, y, yaw: yaw0 + (h1 - .5) * .1, speed: sp, phase: s.phase0 + PI * cadence(sp) * s.cadK * (t - t0), stride: strideOf(sp), tall: s.tall }, { i: s.seed, t });
    f_.key = s.id; return f_; });
}
/**
 * A road as a line with distances: pathOf([[x, z], ...]) -> { length, at(s) -> { x, z, dir: [dx, dz] } }. The way it
 * points at s is read over 3 m of it, so a rank turns through a bend instead of snapping at a corner.
 */
export function pathOf(points) {
  const D = [0]; for (let i = 1; i < points.length; i++) D.push(D[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
  const length = D.at(-1), raw = s => { if (s <= 0) { const dx = points[1][0] - points[0][0], dz = points[1][1] - points[0][1], L = Math.hypot(dx, dz) || 1; return [points[0][0] + dx / L * s, points[0][1] + dz / L * s]; }
    if (s >= length) { const n = points.length, dx = points[n - 1][0] - points[n - 2][0], dz = points[n - 1][1] - points[n - 2][1], L = Math.hypot(dx, dz) || 1; return [points[n - 1][0] + dx / L * (s - length), points[n - 1][1] + dz / L * (s - length)]; }
    let i = D.findLastIndex(d => s >= d); i = Math.min(i, points.length - 2); const k = (s - D[i]) / ((D[i + 1] - D[i]) || 1); return [lerp(points[i][0], points[i + 1][0], k), lerp(points[i][1], points[i + 1][1], k)]; };
  return { length, at(s) { const [x, z] = raw(s), a = raw(s - 1.5), b = raw(s + 1.5), L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return { x, z, dir: [(b[0] - a[0]) / L, (b[1] - a[1]) / L] }; } };
}
/**
 * A COLUMN ON A ROAD. marching(path, unit, sHead, t, { y, speed: 1.5, t0: 0 }) -> the unit's men in column: its front
 * rank `sHead` metres along the path (give sHead = s0 + speed * t), each rank its `back` behind that along the road and
 * turned the way the road goes there, each man at his own step. unit: makeUnit({ rows: many, cols: 4, ... }).
 */
export function marching(path, unit, sHead, t, { y = 0, speed = 1.5, t0 = 0 } = {}) {
  return unit.slots.map(s => { const h1 = rnd(s.seed, 61), h2 = rnd(s.seed, 62), p = path.at(sHead - s.back + .12 * Math.sin(t * (.5 + .4 * h1) + h2 * TAU)), n = [-p.dir[1], p.dir[0]];
    const f = copyPose({ id: s.id, x: p.x + n[0] * s.right, z: p.z + n[1] * s.right, y, yaw: yawOf(p.dir[0], p.dir[1]) + (h1 - .5) * .06, speed, phase: s.phase0 + PI * cadence(speed) * s.cadK * (t - t0), stride: strideOf(speed), tall: s.tall }, { i: s.seed, t });
    f.key = s.id; f.guard = Math.max(f.guard ?? 0, .3); return f; });   // (a board on the march is carried up, not level at the waist: the magic-vfx test's F9)
}
/**
 * A ROUT. fleeing(unit, t, { from (when they broke), at: unit.anchor (where its front stood then), fan: .45 (radians
 * the outer men veer to their own side: the body spreads as it runs), own: .25 (each man's own heading either way),
 * speed: [4.8, 6.2], weave: .5 (metres side to side), drops: .3 (the share who have thrown down what they held: their
 * things lie where they stood, their arms pump), looks: .3 (the share who look back, each on his own beat), y }) ->
 * the unit's men running away, the unit's `facing` the way they flee. No two on one heading or at one speed.
 */
export function fleeing(unit, t, { from = 0, at = unit.anchor, fan = .45, own = .25, speed = [4.8, 6.2], weave = .5, drops = .3, looks = .3, y = 0 } = {}) {
  const f0 = unit.facing, rt = [-f0[1], f0[0]], half = Math.max(1, (unit.cols - 1) * unit.spacing / 2), dt = t - from;
  return unit.slots.map(s => {
    const h1 = rnd(s.seed, 51), h2 = rnd(s.seed, 52), h3 = rnd(s.seed, 53), h4 = rnd(s.seed, 54), h5 = rnd(s.seed, 55), [x0, z0] = placeOf(s, at[0], at[1], f0);
    const o = fan * clamp(s.right / half, -1, 1) + own * (2 * h1 - 1), c = Math.cos(o), sn = Math.sin(o), d = [f0[0] * c + rt[0] * sn, f0[1] * c + rt[1] * sn], n = [-d[1], d[0]];
    const v = lerp(speed[0], speed[1], h2), w = 1.1 + .9 * h3, ph = dt * w + h4 * TAU, sw = weave * Math.sin(ph), sv = weave * w * Math.cos(ph);
    const x = x0 + d[0] * v * dt + n[0] * sw, z = z0 + d[1] * v * dt + n[1] * sw, vx = d[0] * v + n[0] * sv, vz = d[1] * v + n[1] * sv;
    const look = h5 < looks ? clamp(Math.sin(dt * (1.3 + h1) + h2 * TAU) * 2.5 - 1.2) : 0;   // (a look back over the shoulder: about a third of each of his own cycles)
    return { id: s.id, key: s.id, x, z, y, yaw: yawOf(vx, vz), speed: v, phase: s.phase0 + PI * cadence(v) * s.cadK * dt, stride: strideOf(v), tall: s.tall, routing: true, lean: .05,
      headYaw: (h3 < .5 ? 1 : -1) * 1.0 * look, ...(h4 < drops ? { drop: { x: x0 - d[0] * (.5 + 3 * h3), z: z0 - d[1] * (.5 + 3 * h3), yaw: h1 * TAU, u: 1 } } : {}) };
  });
}
/**
 * HORSE. riding(unit, keys, t, { y, size: 1.42 (the horses' size: cineRide), loose: .6, t0 }) -> the unit's riders on
 * its route as a horse army's copies take them (cineArmy.createModelArmy kind 'horse'): the stride's time is cineRide's
 * for the speed and the size (a gallop of 14.5 m/s in 12 frames a stride), each horse at its own place in its stride,
 * gaining and losing half a length on its place. A unit that stands (a route of one place) stands.
 */
export function riding(unit, keys, t, { y = 0, size = 1.42, loose = .6, t0 = keys[0][0] } = {}) {
  const r = routeAt(keys, t), sp = r.speed, f = sp > .3 ? [r.vx / sp, r.vz / sp] : unit.facing, yaw0 = yawOf(f[0], f[1]), Ts = strideTime(Math.max(.3, sp), size);
  return unit.slots.map(s => { const h1 = rnd(s.seed, 71), h2 = rnd(s.seed, 72), go = clamp(sp / 2), [x, z] = placeOf(s, r.x, r.z, f, go * (s.ahead * .6 + loose * Math.sin(t * (.5 + .5 * h1) + h2 * TAU)));
    return { id: s.id, key: s.id, x, z, y, yaw: yaw0 + (h1 - .5) * (sp > .3 ? .06 : .24), speed: sp, phase: s.phase0 + (sp > .3 ? TAU * (t - t0) / Ts * s.cadK : 0), stride: clamp(sp / 10), gallop: clamp((sp - 6) / 6), tall: s.tall,
      ...(sp > 6 ? { armR: 1.5 + .5 * h2, elbowR: .5 } : {}) }; });   // (at the gallop the sword is out ahead of the shoulder, each at his own height)
}
