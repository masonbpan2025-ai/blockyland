// The optics of the cinematic renderer (cineRender.js), kept free of WebGL so it can be tested in Node.
//
// A frame is the average of N renders. Each render moves four things a little, and the average of the
// renders is the effect:
//   pixel jitter  (a fraction of a pixel)      → anti-aliasing
//   lens position (a point on the aperture)    → depth of field, the focus plane kept still by a shear
//   time          (a moment inside the shutter) → motion blur
//   sun direction (a point on the sun's disc)  → soft shadow edges that widen away from the caster
// The pixel jitter comes from a Halton sequence and the two discs from sunflower spirals (both cover evenly for any N),
// all recentred so they average to the centre; the shutter is cut into N slices, one sample each.

/** The i-th element (i ≥ 1) of the van der Corput sequence in `base`, in [0, 1). */
export function radicalInverse(i, base) {
  let f = 1, r = 0;
  while (i > 0) { f /= base; r += f * (i % base); i = Math.floor(i / base); }
  return r;
}

/**
 * The sample plan for one frame of `n` renders: { px, py } pixel offsets in [−½, ½), { lens } and { sun } points in
 * the unit disc, and { time } in [−½, ½) of the shutter interval. One render (n = 1) is the plain, centred picture.
 */
export function samplePlan(n) {
  if (n <= 1) return [{ px: 0, py: 0, lens: [0, 0], sun: [0, 0], time: 0 }];
  // the shutter is cut into n equal slices, one sample each, dealt out in a fixed shuffled order so time is not
  // correlated with the other dimensions
  const slices = [...Array(n).keys()];
  for (let i = n - 1, seed = 2463534242; i > 0; i--) { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; const j = (seed >>> 0) % (i + 1); [slices[i], slices[j]] = [slices[j], slices[i]]; }
  const lens = centred(spiral(n, 0)), sun = centred(spiral(n, 1.1));
  const pixel = centred(Array.from({ length: n }, (_, k) => [radicalInverse(k + 1, 2) - .5, radicalInverse(k + 1, 3) - .5]), .5, true);
  return Array.from({ length: n }, (_, k) => ({ px: pixel[k][0], py: pixel[k][1], lens: lens[k], sun: sun[k], time: (slices[k] + .5) / n - .5 }));
}

/** n points spread evenly over the unit disc: a sunflower (Vogel) spiral, turned by `turn` radians. */
function spiral(n, turn) {
  return Array.from({ length: n }, (_, k) => { const r = Math.sqrt((k + .5) / n), a = k * 2.399963229728653 + turn; return [r * Math.cos(a), r * Math.sin(a)]; });
}
/** Points moved so their mean is exactly the centre (a lopsided set would shift the whole picture), then scaled to
 *  stay within `limit` (a radius, or with `square` a half-width). */
function centred(points, limit = 1, square = false) {
  const n = points.length, mx = points.reduce((a, p) => a + p[0], 0) / n, my = points.reduce((a, p) => a + p[1], 0) / n;
  const moved = points.map(([x, y]) => [x - mx, y - my]);
  const reach = Math.max(...moved.map(([x, y]) => square ? Math.max(Math.abs(x), Math.abs(y)) : Math.hypot(x, y)));
  const k = reach > limit ? limit / reach : 1;
  return moved.map(([x, y]) => [x * k, y * k]);
}

/** Focal length in mm on a full-frame sensor (24 mm tall) for a vertical field of view in degrees. */
export const focalLengthMm = fovDeg => 12 / Math.tan(fovDeg * Math.PI / 360);

/** Radius of the aperture in world units (1 block = 1 m) for a field of view and an f-number. */
export const apertureRadius = (fovDeg, fstop) => !fstop || fstop === Infinity ? 0 : focalLengthMm(fovDeg) / fstop / 2 / 1000;

/**
 * Shear a perspective projection (column-major `elements`, three.js layout) for a camera moved by (dx, dy) in its own
 * plane: points at depth `focus` keep their place in the picture, nearer and farther points move apart, which is
 * what a lens of that aperture would blur. (jx, jy) add a sub-pixel jitter in NDC units.
 */
export function shearProjection(elements, dx, dy, focus, jx = 0, jy = 0) {
  elements[8] += -elements[0] * dx / focus - jx;
  elements[9] += -elements[5] * dy / focus - jy;
  return elements;
}

/**
 * Diameter in pixels of the blur the accumulation gives a point at view depth `depth` (positive, world units): the
 * camera wanders a disc of `radius` around its centre while points at `focus` stay put. `p11` is the projection's
 * vertical scale (1 / tan(fov/2)) and `height` the picture height in pixels.
 */
export function blurDiameterPx(depth, focus, radius, p11, height) {
  return radius * p11 * height * Math.abs(1 / depth - 1 / focus);
}

/**
 * The moment a shutter sample of frame t poses, kept inside the frame's own shot. A frame is posed at several moments
 * round t (samplePlan: half a frame wide, centred on t). Across a cut those moments belong to two shots, and the
 * frame is drawn with one shot's camera: the first frame of a shot showed the last staging of the shot before it as a
 * see-through double exposure (the facial-acting skill test at 3.20 s). A shutter does not open before its shot
 * begins or stay open after it ends. shot: { at, end } (seconds); without one, t + dt as before.
 */
export function shutterTime(t, dt, shot) {
  const s = t + dt;
  if (!shot || !(shot.end > shot.at)) return s;
  return Math.min(Math.max(s, shot.at), Math.max(shot.at, shot.end - 1e-4));
}
