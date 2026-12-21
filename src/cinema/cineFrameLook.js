// What a viewer sees of a finished frame, as two numbers (film/scripts/check-film-render.mjs; film/guides/CINEMA_RENDERING.md "Wash and focus").
// Pure functions on pixel arrays, so a test can give them synthetic frames.
//
//   washOf(rgba, w, h)           -> { p2, p10, p50 }: luma percentiles of the picture without the letterbox and the subtitle band.
//   isWashed(wash)               -> the black point is up and the lower tenth is bright: a milky veil (clip 3's hall: 0.23-0.30 / 0.44-0.51; sound shots under).
//   grayOf(rgba, w, h)           -> Float32Array luma 0..1.
//   sharpnessAt(gray, w, h, cx, cy, half) -> the 99th percentile of |dx|+|dy| of the gray picture inside a square round (cx, cy) (pixels), kept off the
//                                  letterbox and the subtitle band; null when the square is out of the picture. A face in focus has edges (the eyes, brows, the block
//                                  seams of the skin): clip 4's soft bors2 0.08, sharp close-ups 0.13-0.40 (a 960x540 picture, half 70).
//   edgeSharpness(gray, w, h, cx, cy, half) -> { s90, n, range } | null; isSoft(that) -> s90 under SOFT_EDGE (0.43): the measure the check uses.
export const BAND = { top: .10, bottom: .78 };   // the picture's rows (of the frame's height) the measures read: off the bars and the subtitles
export const WASH = { p2: .20, p10: .40 };
export const SOFT_AT = .10;

export const lumaPx = (r, g, b) => (.2126 * r + .7152 * g + .0722 * b) / 255;

export function washOf(rgba, w, h) {
  const y0 = Math.floor(h * BAND.top), y1 = Math.floor(h * BAND.bottom), v = new Float32Array((y1 - y0) * w);
  let n = 0; for (let y = y0; y < y1; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; v[n++] = lumaPx(rgba[i], rgba[i + 1], rgba[i + 2]); }
  v.sort(); const pc = p => v[Math.floor(p / 100 * (v.length - 1))];
  return { p05: +pc(.5).toFixed(3), p2: +pc(2).toFixed(3), p10: +pc(10).toFixed(3), p50: +pc(50).toFixed(3) };
}
export const isWashed = ({ p2, p10 }) => p2 >= WASH.p2 && p10 >= WASH.p10;

export function grayOf(rgba, w, h) {
  const g = new Float32Array(w * h); for (let i = 0; i < w * h; i++) g[i] = lumaPx(rgba[i * 4], rgba[i * 4 + 1], rgba[i * 4 + 2]); return g;
}

export function sharpnessAt(gray, w, h, cx, cy, half = 70) {
  const y0 = Math.max(Math.floor(h * BAND.top) + 1, Math.round(cy - half)), y1 = Math.min(Math.floor(h * BAND.bottom) - 1, Math.round(cy + half));
  const x0 = Math.max(1, Math.round(cx - half)), x1 = Math.min(w - 2, Math.round(cx + half));
  if (x1 - x0 < half / 2 || y1 - y0 < half / 2) return null;
  const e = []; for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) e.push(Math.abs(gray[y * w + x + 1] - gray[y * w + x - 1]) / 2 + Math.abs(gray[(y + 1) * w + x] - gray[(y - 1) * w + x]) / 2);
  e.sort((a, b) => a - b); return +e[Math.floor(.99 * (e.length - 1))].toFixed(3);
}
export const isSoftEdge = s => s !== null && s < SOFT_AT;   // (the plain gradient: low on a dark sharp face; kept for tests, the check uses edgeSharpness)

// EDGE SHARPNESS, contrast-relative (2026-12-18: the plain gradient above flagged 15 sharp frames of dark night halls, skin at 0.15-0.3 luma: a sharp edge of a dark
// face has a small step). At each pixel whose luma changes by at least a quarter of the window's range (p98 - p2; and 0.03) over 4 pixels either side along x or y,
// the sharpness is 2 x the central difference / that change: 1 for a step edge, 2/w for a ramp w pixels wide. The 90th percentile of those, on a 480x270 picture.
//   blurred, bright or not:  old clip 4 bors2 0.35-0.40, old clip 13 under 0.34-0.35
//   sharp, dark or not:      clip 9 night close-ups 0.92-0.96 (their plain gradient 0.057-0.084), clip 16 dusk inserts 0.59-0.77, clip 5 guards 0.96, clip 3 yanF 0.77,
//                            the fixed bors2 0.98, the fixed under 0.87, clip 3 decree1 0.88
export const SOFT_EDGE = .43;   // (blurred 0.34-0.40; the closest sharp frames 0.46-0.47: clip 9 plea2, a face cut by the frame edge, then 0.59 and up)
export function edgeSharpness(gray, w, h, cx, cy, half = 77, { frac = .25, minStep = .03, minPixels = 300 } = {}) {
  const y0 = Math.max(Math.floor(h * BAND.top) + 5, Math.round(cy - half)), y1 = Math.min(Math.floor(h * BAND.bottom) - 5, Math.round(cy + half)), x0 = Math.max(5, Math.round(cx - half)), x1 = Math.min(w - 6, Math.round(cx + half));
  if (x1 - x0 < 20 || y1 - y0 < 20) return null;
  const l = []; for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) l.push(gray[y * w + x]); l.sort((a, b) => a - b);
  const q = p => l[Math.floor(p * (l.length - 1))], range = q(.98) - q(.02), need = Math.max(minStep, frac * range), s = [];
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const i = y * w + x, sx = Math.abs(gray[i + 4] - gray[i - 4]), sy = Math.abs(gray[i + 4 * w] - gray[i - 4 * w]);
    if (sx >= need) s.push(Math.abs(gray[i + 1] - gray[i - 1]) / sx); if (sy >= need) s.push(Math.abs(gray[i + w] - gray[i - w]) / sy);
  }
  if (s.length < minPixels) return null;   // (a window with no edge of any size: a flat wall, a black frame: nothing to judge)
  s.sort((a, b) => a - b); return { s90: +s[Math.floor(.9 * (s.length - 1))].toFixed(2), n: s.length, range: +range.toFixed(2) };
}
export const isSoft = r => !!r && r.s90 < SOFT_EDGE;
