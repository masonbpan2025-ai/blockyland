import * as T from 'three';
import { pushIn } from '../../../cineShots.js';

// The skill tests' own lenses, as numbers relative to the figures they film (builder H, B-14, 2026-12-19), so a clip's shot can be
// the test scene's copy and not only its look. Every number is read from the test film's lens call (src/cinema/skillTests/facialActingFilm.js
// `shots`, `pairCam`, `lineCam`), given here in the figures' own frame: the lens's angle off the line between the two, its distance from the
// one it films, its height against that one's eyes, its fov, its roll and its push (m of the lens's distance a second, as a rate of that distance).
const V = (x, y, z) => new T.Vector3(x, y, z);
const D2R = Math.PI / 180;

/** FACIAL_ACTING S3's four over-the-shoulder lenses (`III: she speaks`, `he listens`, `she is sure`, `he smiles`): { deg, dist, fov, roll, rate }. */
export const S3 = {
  speaks: { deg: 32, dist: 2.7, fov: 27, roll: 0, rate: .05 },        // S3a: over the listener's shoulder onto the one who speaks
  listens: { deg: -40, dist: 2.8, fov: 28, roll: 0, rate: .023 },     // S3b: the listener's reaction held, over the speaker's shoulder
  reply: { deg: 28, dist: 2.74, fov: 27, roll: -.04, rate: .036 },    // S3c: the firm reply in close-up (a little roll, -2.3 degrees, the push of a hand)
  smile: { deg: -38, dist: 2.76, fov: 27, roll: .04, rate: .036 },    // S3d: the cut-in of a smile (roll the other way)
};

/**
 * FACIAL_ACTING S3's lens on `eye` (the head it films, a world point) with the other head `other`: the lens stands `dist` m from
 * `eye`, `deg` degrees off the line to `other`, a hand under the eyes (the test's lens is 0.1 m under the eyes it aims at, the aim 0.08 under
 * them), pushing in at the test's rate from `from`. `side` -1 mirrors it (the face the lens sees is the other cheek).
 */
export function s3Lens(kind, eye, other, { from = 0, side = 1, dist = null, rate = null, yaw = null } = {}) {
  const k = typeof kind === 'string' ? S3[kind] : kind, d = dist ?? k.dist, to = V(other.x - eye.x, 0, other.z - eye.z).normalize();
  if (yaw !== null) { const fwd = V(-Math.sin(yaw), 0, -Math.cos(yaw)); side = to.clone().applyAxisAngle(V(0, 1, 0), k.deg * D2R).dot(fwd) >= to.clone().applyAxisAngle(V(0, 1, 0), -k.deg * D2R).dot(fwd) ? 1 : -1; }      // (`yaw`: the filmed face's own heading: the lens takes the side its face is turned to)
  const dir = to.applyAxisAngle(V(0, 1, 0), k.deg * side * D2R);
  const pos = V(eye.x + dir.x * d, eye.y - .1, eye.z + dir.z * d), look = V(eye.x, eye.y - .08, eye.z);
  return pushIn(() => ({ pos, look, fov: k.fov, roll: k.roll * side }), { from, rate: rate ?? k.rate });
}

/**
 * FACIAL_ACTING S6's pair lens (`pairCam`; with `off: 3.2, eyeY: 1.5, push: .35` it is S3e's two-shot, `III: the two of them`): in front of the two heads' middle, 2.4 m off at the eyes' height (1.76 above the floor, the aim
 * 1.79), fov 30, a push of 0.3 m over the shot; the two faces the same size, side by side. `a` and `b` are the two figures' feet (world
 * points); `across` is the way the lens stands: the line between them turned a quarter (side 1 / -1).
 */
export function pairLens(a, b, { from = 0, len = 4, side = 1, off = null, floor = null, eyeY = 1.76, fov = 30, push = .3 } = {}) {
  const sep = Math.hypot(b.x - a.x, b.z - a.z); off ??= Math.max(2.4, 2.4 * sep / 1.15);      // (the test's pair stand about 1.15 m apart at 2.4 m: farther apart, the lens stands farther off, the heads the same share of the picture)
  const mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2, fy = floor ?? Math.max(a.y, b.y);
  const ab = V(b.x - a.x, 0, b.z - a.z).normalize(), n = V(-ab.z, 0, ab.x).multiplyScalar(side);
  return pushIn(() => ({ pos: V(mx + n.x * off, fy + eyeY, mz + n.z * off), look: V(mx, fy + eyeY + .03, mz), fov, roll: 0 }), { from, rate: push / off / len });
}

/**
 * FACIAL_ACTING S4's lens (`IV: the catalogue`): head-on to the face (`yaw` is the figure's own, as the clips' `headingOf` gives it), 2.6 m off
 * at the eyes' height less a hand (the test's lens is 1.6 above the floor, the aim 0.04 under the eyes), fov 26, a slow arc round the face
 * (-8 to +7 degrees across the act's 14 s, so `arc` degrees here over `len` s) and a push of 0.3 m: the face the whole picture.
 */
export function s4Lens(eye, yaw, { from = 0, len = 4, dist = 2.6, arc = 2.2 } = {}) {
  const fwd = V(-Math.sin(yaw), 0, -Math.cos(yaw));
  return (t) => {
    const k = Math.min(1, Math.max(0, (t - from) / len)), a = (-arc / 2 + arc * k) * D2R, d = dist - .3 * (t - from) / 14;
    const dir = fwd.clone().applyAxisAngle(V(0, 1, 0), a);
    return { pos: V(eye.x + dir.x * d, eye.y - .06, eye.z + dir.z * d), look: V(eye.x, eye.y - .04, eye.z), fov: 26, roll: 0 };
  };
}

const clamp01 = x => Math.min(1, Math.max(0, x)), smooth = (a, b, t) => { const k = clamp01((t - a) / (b - a)); return k * k * (3 - 2 * k); };
/**
 * FACIAL_ACTING S1's low two-shot (`twoShot`, acts I-II): the lens 3.15 m off the pair's middle, 0.32 m above the ground (a hand under the chins of a man who
 * kneels over another), looking up to 1.3 m; it pushes in late (the distance falls by 1.05 m with the square of the shot's progress), slides 0.18 m along the
 * pair, and is 4 degrees wider through the change. `toLens`: the unit vector (x, z) from the pair's middle to the lens; `scale` takes the distance and the
 * push together (a wider S1: 1.7 for the 5.4 m).
 */
export function s1Lens(center, toLens, { floor, from = 0, len = 3, scale = 1, lens = .32, aim = 1.3 } = {}) {      // (`lens`, `aim`: the test's 0.32 m and 1.3 m are for two heads near the ground; for one who stands and one who kneels the aim goes up to the standing head)
  const lat = { x: -toLens.z, z: toLens.x };
  return t => {
    const k = clamp01((t - from) / len), u = smooth(.2, .36, k), kk = k * k, wide = u * (1 - smooth(.64, .82, k)), d = (3.15 - 1.05 * kk) * scale, l = .1 + .18 * k, ll = .02 + .36 * k;
    return { pos: V(center.x + toLens.x * d + lat.x * l * scale, floor + lens + .06 * k, center.z + toLens.z * d + lat.z * l * scale), look: V(center.x + lat.x * ll, floor + aim + .13 * u + .23 * kk, center.z + lat.z * ll), fov: 31 + 4 * wide, roll: 0 };
  };
}
