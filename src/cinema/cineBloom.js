// The bloom's threshold, relative to the frame (the cinematic renderer's `present`, cineRender.js).
//
// UnrealBloomPass's high-pass keeps the WHOLE colour of every pixel brighter than the threshold, so in a frame where most of
// the picture is brighter than the threshold (a white quartz hall under a noon sun: HDR luminance 1.2-3 on every wall and
// floor, the threshold 1.05) the high-pass is the picture itself, and the blur of it laid over the picture lifts the black
// point to 0.25-0.30 and takes the contrast out: a milky veil (episode 2, clip 3's hall; B-47, the user: "overly exposured").
// Bloom is the glow of what is bright AGAINST its surroundings. So the threshold never sits below
// BLOOM_K times the frame's median luminance: a frame whose middle is dark is bloomed exactly as before (nothing changes where
// the median is under threshold / K), a frame whose middle is bright blooms only what is well above that middle.
export const BLOOM_K = 1.6;
// And the glow's ENERGY is capped in a BRIGHT frame: the high-pass keeps whole colours, so the blur lays over the picture strength x (the mean of
// what passes). The display's curve is steep near black (an HDR 0.03 over a shadow is sRGB 0.19), so even a mean of 0.13 (a tenth of a white hall just
// over the threshold) lifts the carpet and the shadows by 0.12 on screen: a veil (measured on clip 3's `hall`, `steps`: p2 0.26 with the bloom, 0.14 without).
// Where the frame's median is over BLOOM_BRIGHT (.2 to .4 blended) the strength is scaled to hold strength x passed at strength x BLOOM_CAP (0.04):
// the glow stays round the windows and lamps, the wide veil goes. A frame with a dark middle (a night street, a cave) is untouched.
export const BLOOM_CAP = .04;
export const BLOOM_BRIGHT = [.2, .4];

/** The luminance a pixel must pass to bloom: the look's threshold, raised to k times the median of the frame. */
export function bloomThreshold(base, median, k = BLOOM_K) {
  return Math.max(base, k * (Number.isFinite(median) ? median : 0));
}

/** The median of a list of numbers (0 for none). */
export function medianOf(values) {
  const v = Float64Array.from(values).sort();
  return v.length ? (v.length % 2 ? v[(v.length - 1) / 2] : (v[v.length / 2 - 1] + v[v.length / 2]) / 2) : 0;
}

/** Rec. 709 luminance of a linear colour. */
export const lumaOf = (r, g, b) => .2126 * r + .7152 * g + .0722 * b;

/** The bloom strength for a frame whose pass-through (the mean over the whole frame of the luminance over the threshold) is `passed` and whose median is `median`. */
export function bloomStrength(strength, passed, median = 1, cap = BLOOM_CAP) {
  const [a, b] = BLOOM_BRIGHT, u = Math.min(1, Math.max(0, ((Number.isFinite(median) ? median : 0) - a) / (b - a))), bright = u * u * (3 - 2 * u);
  return strength * (1 + bright * ((passed > cap ? cap / passed : 1) - 1));
}

/** The mean luminance over the whole frame of what is above `threshold` (what the high-pass keeps), from a list of block luminances. */
export function passedOf(values, threshold) {
  let s = 0; for (const v of values) if (v > threshold) s += v; return values.length ? s / values.length : 0;
}
