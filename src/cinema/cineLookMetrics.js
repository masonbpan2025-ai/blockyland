// What a frame's light and colour measure, as numbers (film/guides/CINEMATIC_LOOK.md): how bright and how contrasty the
// picture is, how much of it is crushed to black or burnt to white, how colourful it is and over how many hues, how
// far a face stands off the background behind it, whether a rim of light edges the subject, and how sharp the subject
// is against a soft background. Free of WebGL and of three.js, so the same code measures a reference frame decoded by
// ffmpeg (film/scripts/measure-look.mjs), a film frame read back in the page (cineLook.js lookProbe, read by
// film/scripts/check-film-look.mjs) and a synthetic frame in a unit test (tests/cineLook.test.js).
//
// Pixels are 8-bit sRGB as a browser or ffmpeg gives them: `px` is a Uint8Array / Uint8ClampedArray with `channels`
// (3 or 4) bytes a pixel, row by row from the top. Brightness is Rec.709 luma of the display values, 0..1: what a
// viewer sees, not linear light.

export const luma = (r, g, b) => (.2126 * r + .7152 * g + .0722 * b) / 255;

/** [h (degrees 0..360), s (0..1), v (0..1)] of an 8-bit sRGB colour. */
export function hsv(r, g, b) {
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  let h = 0;
  if (d > 0) {
    if (mx === r) h = ((g - b) / d) % 6; else if (mx === g) h = (b - r) / d + 2; else h = (r - g) / d + 4;
    h *= 60; if (h < 0) h += 360;
  }
  return [h, mx ? d / mx : 0, mx / 255];
}

/** CIE L*a*b* (D65) of an 8-bit sRGB colour: distances in it are close to the differences an eye sees. */
export function lab(r, g, b) {
  const lin = c => { c /= 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; };
  const R = lin(r), G = lin(g), B = lin(b);
  const f = v => v > .008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116;
  const X = f((.4124 * R + .3576 * G + .1805 * B) / .95047), Y = f(.2126 * R + .7152 * G + .0722 * B), Z = f((.0193 * R + .1192 * G + .9505 * B) / 1.08883);
  return [116 * Y - 16, 500 * (X - Y), 200 * (Y - Z)];
}
/** Colour difference (CIE76 ΔE) of two 8-bit sRGB colours: about 2 is just visible, 10 is plain, 25+ is another colour. */
export function deltaE(a, b) { const p = lab(...a), q = lab(...b); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); }

const percentile = (sorted, p) => sorted.length ? sorted[Math.min(sorted.length - 1, Math.max(0, Math.round(p * (sorted.length - 1))))] : 0;
const round = (x, n = 3) => +(+x).toFixed(n);

/** Is hue h (degrees) a warm one (reds, oranges, yellows, and the pinks toward magenta) or a cool one (greens-blues,
 *  blues, violets)? The two bands leave gaps (yellow-green, magenta) that count as neither. */
export const isWarm = h => h < 70 || h >= 320;
export const isCool = h => h >= 150 && h < 290;

/** Pixels of a rectangle { x, y, w, h } (in pixels; the whole frame without one), every `step`-th in each direction. */
function* pixelsOf(px, width, height, channels, rect, step = 1) {
  const x0 = Math.max(0, Math.floor(rect?.x ?? 0)), y0 = Math.max(0, Math.floor(rect?.y ?? 0));
  const x1 = Math.min(width, Math.ceil(x0 + (rect?.w ?? width))), y1 = Math.min(height, Math.ceil(y0 + (rect?.h ?? height)));
  for (let y = y0; y < y1; y += step) for (let x = x0; x < x1; x += step) { const i = (y * width + x) * channels; yield [px[i], px[i + 1], px[i + 2], y * width + x]; }
}

/**
 * The light and colour of a frame, or of a rectangle or a mask of it.
 *   mean, p05, p25, p50, p95  brightness (luma 0..1): the average and four points of its spread
 *   contrast             p95 - p05: the range the picture uses
 *   black                the share of pixels below 0.04 (crushed: nothing can be read in them)
 *   white                the share above 0.97 (burnt out)
 *   saturation           the mean HSV saturation
 *   colourfulness        Hasler & Süsstrunk's measure (0 grey, ~0.15 muted, ~0.3 plainly colourful, 0.5+ vivid), 0..~1
 *   warm, cool           the share of the coloured pixels (saturation > 0.2, luma > 0.06) that are warm / cool hues
 *   hues                 how many of twelve 30° hue bands each hold at least 5% of the coloured pixels
 *   rgb                  the mean colour, 8-bit
 * options: { rect: { x, y, w, h }, mask: Uint8Array (1 = count this pixel), step: sample every n-th pixel }
 */
export function frameStats(px, width, height, { channels = 4, rect, mask, step = 1 } = {}) {
  const lum = [], bins = new Array(12).fill(0);
  let n = 0, sr = 0, sg = 0, sb = 0, sat = 0, black = 0, white = 0, coloured = 0, warm = 0, cool = 0;
  let rg = 0, yb = 0, rg2 = 0, yb2 = 0;
  for (const [r, g, b, at] of pixelsOf(px, width, height, channels, rect, step)) {
    if (mask && !mask[at]) continue;
    const l = luma(r, g, b), [h, s] = hsv(r, g, b);
    lum.push(l); n++; sr += r; sg += g; sb += b; sat += s;
    if (l < .04) black++; if (l > .97) white++;
    if (s > .2 && l > .06) { coloured++; bins[Math.min(11, Math.floor(h / 30))]++; if (isWarm(h)) warm++; else if (isCool(h)) cool++; }
    const a = (r - g) / 255, c = ((r + g) / 2 - b) / 255; rg += a; yb += c; rg2 += a * a; yb2 += c * c;
  }
  if (!n) return { n: 0, mean: 0, p05: 0, p50: 0, p95: 0, contrast: 0, black: 0, white: 0, saturation: 0, colourfulness: 0, warm: 0, cool: 0, hues: 0, rgb: [0, 0, 0] };
  lum.sort((a, b) => a - b);
  const mrg = rg / n, myb = yb / n, colourfulness = Math.sqrt(Math.max(0, rg2 / n - mrg * mrg) + Math.max(0, yb2 / n - myb * myb)) + .3 * Math.hypot(mrg, myb);
  const p05 = percentile(lum, .05), p95 = percentile(lum, .95);
  return {
    n, mean: round(lum.reduce((a, b) => a + b, 0) / n), p05: round(p05), p25: round(percentile(lum, .25)), p50: round(percentile(lum, .5)), p95: round(p95), contrast: round(p95 - p05),
    black: round(black / n), white: round(white / n), saturation: round(sat / n), colourfulness: round(colourfulness),
    warm: round(coloured ? warm / coloured : 0), cool: round(coloured ? cool / coloured : 0),
    hues: bins.filter(b => coloured && b / coloured >= .05).length, coloured: round(coloured / n),
    rgb: [Math.round(sr / n), Math.round(sg / n), Math.round(sb / n)],
  };
}

/**
 * How sharp a region is: the mean absolute Laplacian of its luma (0 flat or blurred; ~0.02+ crisp pixel art).
 * `cell` (default 1) measures it on the picture averaged over cell x cell pixels first: detail the size of a texture's
 * pixels survives that, while what is only one pixel wide (the grain of a renderer that averages few samples, video
 * compression) does not. A cell counts when all of its pixels are in the rect and the mask.
 */
export function sharpness(px, width, height, { channels = 4, rect, mask, cell = 1 } = {}) {
  const x0 = Math.max(1, Math.floor(rect?.x ?? 0)), y0 = Math.max(1, Math.floor(rect?.y ?? 0));
  const x1 = Math.min(width - 1, Math.ceil((rect?.x ?? 0) + (rect?.w ?? width))), y1 = Math.min(height - 1, Math.ceil((rect?.y ?? 0) + (rect?.h ?? height)));
  const L = i => luma(px[i * channels], px[i * channels + 1], px[i * channels + 2]);
  if (cell > 1) {
    const cw = Math.floor((x1 - x0) / cell), ch = Math.floor((y1 - y0) / cell); if (cw < 3 || ch < 3) return 0;
    const g = new Float32Array(cw * ch).fill(-1);
    for (let cy = 0; cy < ch; cy++) for (let cx = 0; cx < cw; cx++) {
      let s = 0, ok = true;
      for (let v = 0; v < cell && ok; v++) for (let u = 0; u < cell; u++) { const i = (y0 + cy * cell + v) * width + x0 + cx * cell + u; if (mask && !mask[i]) { ok = false; break; } s += L(i); }
      if (ok) g[cy * cw + cx] = s / (cell * cell);
    }
    let sum = 0, n = 0;
    for (let cy = 1; cy < ch - 1; cy++) for (let cx = 1; cx < cw - 1; cx++) {
      const i = cy * cw + cx, c = g[i], a = g[i - 1], b = g[i + 1], d = g[i - cw], e = g[i + cw];
      if (c < 0 || a < 0 || b < 0 || d < 0 || e < 0) continue;
      sum += Math.abs(4 * c - a - b - d - e); n++;
    }
    return n ? round(sum / n, 4) : 0;
  }
  let sum = 0, n = 0;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const i = y * width + x; if (mask && !mask[i]) continue;
    sum += Math.abs(4 * L(i) - L(i - 1) - L(i + 1) - L(i - width) - L(i + width)); n++;
  }
  return n ? round(sum / n, 4) : 0;
}

/**
 * Sharpness that does not depend on how brightly the region is lit: the mean absolute Laplacian divided by the
 * region's mean brightness (at least 0.08). A dark face at night and a sunlit one, both in focus, score alike; the
 * ratio of a subject's acutance to its background's is the depth of field.
 */
export function acutance(px, width, height, o = {}) {
  const m = frameStats(px, width, height, { ...o, step: o.step ?? 2 }).mean;
  return round(sharpness(px, width, height, o) / Math.max(.08, m), 4);
}

/**
 * How rough a region is at the scale of a few pixels: the mean absolute difference between each pixel's brightness and
 * the mean of the (2·radius+1)² pixels round it, over the region's mean brightness (at least 0.08). An out-of-focus
 * background should have none: a lens blur a dozen pixels wide leaves nothing that changes within five. What scores is
 * grain, a dither, a grid, or a blur made of too few copies of the picture ("like look through a semi transparent
 * glass": the user on Theater Mode's one-render close-up, 2026-11-26). A flat region and an even ramp score 0; a
 * checkerboard of ±a round m scores a·(1 - 1/(2·radius+1)²)/m. A pixel counts when its whole box is in the picture,
 * the rect and the mask.
 */
export function roughness(px, width, height, { channels = 4, rect, mask, radius = 2 } = {}) {
  const r = Math.max(1, Math.round(radius)), box = (2 * r + 1) ** 2;
  const x0 = Math.max(r, Math.floor(rect?.x ?? 0) + r), y0 = Math.max(r, Math.floor(rect?.y ?? 0) + r);
  const x1 = Math.min(width - r, Math.ceil((rect?.x ?? 0) + (rect?.w ?? width)) - r), y1 = Math.min(height - r, Math.ceil((rect?.y ?? 0) + (rect?.h ?? height)) - r);
  let sum = 0, bright = 0, n = 0;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    let s = 0, ok = true;
    for (let v = -r; v <= r && ok; v++) for (let u = -r; u <= r; u++) {
      const i = (y + v) * width + x + u; if (mask && !mask[i]) { ok = false; break; }
      s += luma(px[i * channels], px[i * channels + 1], px[i * channels + 2]);
    }
    if (!ok) continue;
    const i = (y * width + x) * channels, l = luma(px[i], px[i + 1], px[i + 2]);
    sum += Math.abs(l - s / box); bright += l; n++;
  }
  return n ? round(sum / n / Math.max(.08, bright / n), 4) : 0;
}

/**
 * How ragged the outline of a region is. `mask` is 1 inside the region (a shadow on a face: where the frame is darker
 * than the same frame drawn without the key's shadows). A majority filter of (2·radius+1)² pixels leaves a straight
 * edge at any angle where it is and wears teeth, speckle and dither away; the measure is the pixels it flips for each
 * pixel of outline (an outline pixel: inside, with a 4-neighbour outside). A half plane, level or at 45 degrees, scores
 * 0, a square's corner costs a pixel or two, a comb of one-pixel spikes three high every fourth pixel scores 0.667
 * with radius 1. Pixels are counted inside `rect`, and where `within` (a second mask: the face) is set; the filter's
 * box must be inside the picture. Returns { value, flips, outline }.
 */
export function edgeTeeth(mask, width, height, { rect, within, radius = 2 } = {}) {
  const r = Math.max(1, Math.round(radius)), half = (2 * r + 1) ** 2 / 2;
  const x0 = Math.max(r, Math.floor(rect?.x ?? 0)), y0 = Math.max(r, Math.floor(rect?.y ?? 0));
  const x1 = Math.min(width - r, Math.ceil((rect?.x ?? 0) + (rect?.w ?? width))), y1 = Math.min(height - r, Math.ceil((rect?.y ?? 0) + (rect?.h ?? height)));
  let flips = 0, outline = 0;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const i = y * width + x; if (within && !within[i]) continue;
    const on = mask[i] ? 1 : 0;
    let s = 0;
    for (let v = -r; v <= r; v++) for (let u = -r; u <= r; u++) if (mask[i + v * width + u]) s++;
    if ((s > half ? 1 : 0) !== on) flips++;
    if (on && (!mask[i - 1] || !mask[i + 1] || !mask[i - width] || !mask[i + width])) outline++;
  }
  return { value: outline ? round(flips / outline) : 0, flips, outline };
}

/**
 * How far a subject region stands off what is behind it, from the two regions' stats (frameStats):
 *   dLuma   subject brightness - background brightness (negative: a silhouette against a brighter ground)
 *   dE      the colour difference of the two mean colours (CIE76): a face can separate by colour at equal brightness
 */
export function separation(subject, background) {
  return { dLuma: round(subject.mean - background.mean), dE: round(deltaE(subject.rgb, background.rgb), 1) };
}

/**
 * How much of a subject stands off what surrounds it: the share of its pixels (in the rect and the mask) that differ
 * from the surroundings' mean colour (`ground`: the stats of the band round the subject) by at least `luma` in
 * brightness or `dE` in colour. A group of figures in several colours has a mean colour close to any background; what
 * the eye separates is each part of it, so the parts are counted.
 */
export function offShare(px, width, height, { channels = 4, rect, mask, step = 1 } = {}, ground, { luma: dl = .1, dE = 18 } = {}) {
  if (!ground?.n) return 0;
  const g = lab(...ground.rgb); let n = 0, off = 0;
  for (const [r, gg, b, at] of pixelsOf(px, width, height, channels, rect, step)) {
    if (mask && !mask[at]) continue;
    n++;
    if (Math.abs(luma(r, gg, b) - ground.mean) >= dl) { off++; continue; }
    const p = lab(r, gg, b); if (Math.hypot(p[0] - g[0], p[1] - g[1], p[2] - g[2]) >= dE) off++;
  }
  return n ? round(off / n) : 0;
}

/**
 * The rim light on a subject, from its mask (1 where the subject is seen): the edge band is the subject's pixels
 * within `band` pixels of its outline, the interior those at least 2·band inside.
 *   gain    p90 of the band's brightness - the interior's median: a rim is an edge brighter than the body
 *   share   the share of the band at least 0.10 brighter than the interior's median: how much of the outline it edges
 *   outline the brightness of the band against the background just outside it (mean - mean): the edge separates
 * Only the top `upper` of the mask's height counts (default all of it): a rim is read on heads and shoulders, and the
 * feet meet a lit ground anyway.
 */
export function rimStats(px, width, height, mask, { channels = 4, band = 2, upper = 1 } = {}) {
  let top = height, bottom = 0;
  for (let i = 0; i < mask.length; i++) if (mask[i]) { const y = Math.floor(i / width); if (y < top) top = y; if (y > bottom) bottom = y; }
  if (bottom <= top) return { gain: 0, share: 0, outline: 0, n: 0 };
  const yMax = top + (bottom - top) * upper;
  const inside = (x, y) => x >= 0 && y >= 0 && x < width && y < height && mask[y * width + x];
  const L = i => luma(px[i * channels], px[i * channels + 1], px[i * channels + 2]);
  const edge = [], body = [], outside = [];
  for (let y = top; y <= yMax; y++) for (let x = 0; x < width; x++) {
    const i = y * width + x, on = mask[i];
    // distance to the outline, by probing a square of radius band, then 2·band
    let near = false, nearWide = false;
    for (let d = 1; d <= band * 2 && !near; d++) for (const [dx, dy] of [[d, 0], [-d, 0], [0, d], [0, -d], [d, d], [-d, -d], [d, -d], [-d, d]]) {
      if (!!inside(x + dx, y + dy) !== !!on) { if (d <= band) near = true; else nearWide = true; break; }
    }
    if (on) { if (near) edge.push(L(i)); else if (!nearWide) body.push(L(i)); } else if (near) outside.push(L(i));
  }
  if (edge.length < 8 || body.length < 8) return { gain: 0, share: 0, outline: 0, n: edge.length };
  edge.sort((a, b) => a - b); body.sort((a, b) => a - b);
  const mid = percentile(body, .5), mean = a => a.reduce((s, v) => s + v, 0) / (a.length || 1);
  return { gain: round(percentile(edge, .9) - mid), share: round(edge.filter(v => v >= mid + .1).length / edge.length), outline: round(mean(edge) - mean(outside)), n: edge.length };
}

/**
 * The reference's numbers turned into limits. Measured on 1920-wide frames of outputs/references/pillager-invasion
 * (shots 1, 7, 9, 10, 11, 17, 24) with film/scripts/measure-look.mjs and the rectangles in
 * film/guides/tests/CINEMATIC_LOOK/reference-rects.json; the table is in film/guides/CINEMATIC_LOOK.md. Each limit
 * sits just outside the reference's own range, so every reference frame passes and a frame that fails is one the
 * reference would not have shipped:
 *   mean          reference 0.21 (night, shot 10) to 0.60 (the fire, shot 9): under 0.16 too dark, over 0.66 washed out
 *   contrast      reference 0.28 (fog, shot 24) to 0.66: under 0.24 is flat
 *   black         reference at most 8% of the frame under 0.04 (night): over 12% is a black hole
 *   white         reference at most 2% over 0.97 (the fire's core): over 6% is a blown frame
 *   colourfulness reference 0.16 (night, fog) to 0.29: under 0.12 reads grey-brown
 *   oneNote       in every reference frame both the warm and the cool hues hold at least 20% of the coloured pixels
 *                 (warm 22-75%, cool 20-73%): a frame with under 18% of either has too little of the other
 *                 temperature (episode 2 measured 0-1% cool in its interiors; round 1 of the skill test 8-14% by day,
 *                 with the limit then at 8%). Only judged when a fifth of the frame is coloured
 *   nightMedian   half of the reference's night frame is under 0.155 (its mean is 0.215): a night look whose median
 *                 is over 0.17 is a blue day (round 02 had 0.22 here, half way to the test's own 0.21-0.23). Wide
 *                 and medium shots: a close shot in front of a lamp's mist is bright by its framing
 *   hues          the reference's colour sits in 6-8 of twelve hue bands by day, 4 in its fire and fog frames; episode 2
 *                 measured 2 and 3: under 4 the palette is narrow (judged like oneNote, on frames with colour)
 *   cheeks        across one face of the reference the lit cheek is 1.1-1.4 (shot 1) to 1.3-2.0 (shot 11) times the
 *                 shade cheek: under 1.1 the face is lit flat. Judged in close and medium shots, under every look but
 *                 a night; in a close shot the probe divides the face's paint out first (a beard on one cheek)
 *   cheekMax      the reference exposes a lit cheek at 112-131 of 255 (0.44-0.51) under three different lights: a
 *                 lit cheek over 0.55 (140) is over-exposed, and the eye whites beside it burn or lose their step over
 *                 the skin (judged when both cheeks are known to be the same paint: within 0.87-1.15 of each other under
 *                 the probe's flat light in a close shot, or rectangles placed on skin by hand)
 *   faceFlash     under a backlit look a reference face is at most 0.8 of what is behind it; over 1.0 it is lit from
 *                 the lens (a flash photograph: round 01's fog close-up was 1.2-2)
 *   rimSpread     the reference's rim is a band 8-9% of a head wide beside a plane at most +0.05 lighter: of what the
 *                 rim adds on the outline, under a third is left 15% of a head further in. Over 0.4 the rim lights the
 *                 plane (a helmet's whole side, dark hair gone khaki), not the edge
 *   rimExcused    reference shots 17 and 24 have no rim: their figures stand 0.35-0.47 under the sky or the fog. A
 *                 subject 0.3 or more darker than what surrounds it is not asked for a rim (a bright figure on a dark
 *                 ground is)
 *   figureFloor   inside a reference silhouette half the pixels are over 0.07-0.10: a figure whose median is under 0.04
 *                 is a black hole, not a dark shape
 *   skinSat       the reference's skin holds a saturation of 0.46-0.71 on the lit and on the shade side: a face under
 *                 0.4 has gone grey (a blue fill on skin, a face washed by a front light)
 *   face hue      a reference face is a skin hue (0-20°) by day and a dark magenta-brown (317°) at night, never blue:
 *                 a face whose colour is between 170° and 265° at a saturation over 0.2 is a blue face (round 1: 242-269°)
 *   figure        where a look says its figures stand against a light (LOOKS.x.figure), the reference's are 0.19
 *                 of what surrounds them at night and 0.28 in fog by this judge's own measure (the looks say 0.35),
 *                 0.6-0.75 in the fire's lit air (0.85): a figure brighter
 *                 than the look's share of what surrounds it is not a silhouette. Judged in medium and wide shots
 *   faceMinDay    reference day and dusk faces 0.33-0.45: a face under 0.28 is in shadow
 *   faceMin       the reference's night faces are 0.12 (helmets against a glow): under 0.10 nothing is left
 *   faceFloor     the darkest twentieth of a reference day face is 0.09-0.25 (its pupils and brows): a face whose darkest
 *                 quarter is under 0.05 has black on its skin
 *   sepLuma/sepE  reference faces sit at the brightness of their background (-0.04 to 0.02) and stand off it by colour,
 *                 ΔE 28-47; silhouettes stand off by brightness, 0.19-0.49. One of the two is required: 0.10 or ΔE 18
 *   subjectOff    of a reference figure's pixels, 93-100% differ from its surroundings' mean colour by 0.10 in brightness
 *                 or ΔE 18 (shots 9, 10, 17, 24): under 60% the figures sink into what is round them. This is how a
 *                 wide shot, and a shot with no face to the lens, is judged: a group in several colours has a mean
 *                 colour close to any ground, so its parts are counted
 *   rimGain       the lit edge of a reference figure is 0.18 (a red strip on skin, shot 1) to 0.38 (a helmet's edge,
 *                 shot 11) brighter than the body beside it in close shots, 0.10 in its line-up: under 0.15 (0.08 in
 *                 a wide shot) there is no rim. In a film it is measured as light: what the rim adds on the subject's
 *                 outline against the same frame drawn without it (the probe's rimLight), and it must be there on
 *                 at least 8% of the outline band (rimShare; the reference's is one side of a head). A frame with no
 *                 rim light adds 0
 *   subjectWhite  no reference figure has a burnt pixel (0% over 0.97 in every figure measured; its rims peak at
 *                 0.56-0.62): a subject with over 2% burnt has a rim or a key too hot for its armour (gems and
 *                 blades that glow are smaller than that)
 *   focusRatio    in the reference's close shots the subject's acutance (sharpness over brightness, on the picture
 *                 averaged over 3 x 3 pixels at 1920 wide) is 5.5 and 9.3 times the background's, 7.5 in its medium
 *                 with the mountains in haze, 2.6 in the fog: a close shot under 4.5 has too little depth of field.
 *                 Mediums and wides are measured and printed but not judged (the reference's line-up is 1.0: all sharp)
 *   unmotivated   (no number: a rule) a rim of light on the subject's outline (rimGainWide on rimShare of it) under a
 *                 look whose edge needs a source behind the subject (cineLook.js LOOK_ASSUMES: blueNight, backlitFire,
 *                 duskSmoke, and natural, which draws none without one), in a shot that declares no source there: a
 *                 glow round a figure with nothing to give it ("it creates a glow around people's outline which looks
 *                 weird because there is no light source around": the user on blueNight used for a plain night)
 *   bgRough       the roughness (above, radius 2) of the far background of a close shot. The reference's blurred
 *                 background at 0:02 measures 0.0030-0.0034 (frames at 2.0 and 2.3 s, at 1280 wide, with the video's
 *                 own compression in it). Theater Mode's one-render close-ups of 2026-11-26, which the user called
 *                 "like look through a semi transparent glass", measured 0.0051-0.0150 in the six close shots of the
 *                 look test (the probe's frames, without grain; 0.0184 on the frame as shown, with its grain), and the
 *                 same shots with the gather blur 0.0015-0.0032: over 0.0045 the blur is a pattern, not a blur. Judged
 *                 in close shots (a medium's background is blurred by 4-5 pixels: its detail is not noise)
 *   shadowTeeth   the raggedness (edgeTeeth above, radius 2) of the key's shadow on the face that looks at the lens. The
 *                 one-render frames with the stage's 24-block shadow map and three's turned five-tap filter scored
 *                 0.66-0.71 ("a lot of small triangular spike patterns"), the same frames with the fitted map and the
 *                 fixed sixteen-tap filter 0.05-0.15: over 0.25 the edge is a sawtooth or a dither. Judged in close and
 *                 medium shots when the shadow's outline on the face is 60 pixels or more
 */
export const LOOK_LIMITS = {
  mean: [.16, .66], contrast: .24, black: .12, white: .06, colourfulness: .12, oneNote: .18, hues: 4, nightMedian: .17,
  faceMin: .10, faceMinDay: .28, faceFloor: .05, sepLuma: .10, sepE: 18, subjectOff: .6, rimGain: .15, rimGainWide: .08, rimShare: .08, rimSpread: .4, rimExcused: .3, cheeks: 1.1, cheekMax: .55, faceFlash: 1, figureFloor: .04, skinSat: .4, subjectWhite: .02, focusRatio: 4.5, bgRough: .0045, shadowTeeth: .25,
};

/**
 * Judge one measured frame. `m` is { frame, face?, behind?, subject?, around?, rim?, sharp?: { subject, background },
 * size?: 'close' | 'medium' | 'wide', night?: boolean } (the stats above; lookProbe in cineLook.js gathers them).
 * Returns the problems, [] when the frame holds up: [{ kind, value, limit, why }].
 */
export function judgeLook(m, limits = LOOK_LIMITS) {
  const out = [], bad = (kind, value, limit, why) => out.push({ kind, value, limit, why });
  const f = m.frame;
  if (f.mean < limits.mean[0]) bad('dark', f.mean, limits.mean[0], 'the frame is too dark to read');
  if (f.mean > limits.mean[1]) bad('washed', f.mean, limits.mean[1], 'the frame is washed out');
  if (f.contrast < limits.contrast) bad('flat', f.contrast, limits.contrast, 'the picture uses too little of the range from dark to light');
  if (f.black > limits.black) bad('crushed', f.black, limits.black, 'too much of the frame is black: shadows need fill');
  if (f.white > limits.white) bad('burnt', f.white, limits.white, 'too much of the frame is burnt out: lower the exposure or the bloom');
  if (f.colourfulness < limits.colourfulness) bad('grey', f.colourfulness, limits.colourfulness, 'the frame has no colour idea (grey-brown)');
  if ((f.coloured ?? 1) >= .2 && Math.min(f.warm, f.cool) < limits.oneNote) bad('one-note', Math.min(f.warm, f.cool), limits.oneNote, `all the colour is ${f.warm > f.cool ? 'warm' : 'cool'}: set a ${f.warm > f.cool ? 'cool' : 'warm'} fill, rim or sky against it`);
  if ((f.coloured ?? 1) >= .2 && f.hues !== undefined && f.hues < limits.hues) bad('narrow', f.hues, limits.hues, 'the colour sits in too few hues: give the sky, the haze, the rim or the set another colour');
  if (m.night && m.size !== 'close' && f.p50 !== undefined && f.p50 > limits.nightMedian) bad('night-bright', f.p50, limits.nightMedian, 'half of a night frame is brighter than this: lower the fill and the ambient, darken the sky');
  const dark = m.night || m.backlit; // faces are meant to be dark: a night, or figures against a light
  if (m.face?.n) {
    const need = dark ? limits.faceMin : limits.faceMinDay;
    if (m.face.mean < need) bad('face-dark', m.face.mean, need, 'the face is too dark to read: turn the subject toward the key or raise the fill');
    if (!dark && (m.face.p25 ?? m.face.p05) < limits.faceFloor) bad('face-black', m.face.p25 ?? m.face.p05, limits.faceFloor, 'a quarter of the face is black: raise the fill');
    if (m.size !== 'wide' && m.skin !== false && m.face.rgb) {
      const [h, s] = hsv(...m.face.rgb);
      if (s > .2 && h >= 170 && h <= 265) bad('face-blue', h, 265, 'the face is blue: a face in shade is a darker skin colour (a weak warm bounce, less blue fill)');
      else if (!m.night && (m.face.saturation ?? 1) < limits.skinSat) bad('skin-grey', m.face.saturation, limits.skinSat, 'the skin has gone grey: less cool fill and ambient on the face, a warmer key or bounce');
    }
    if (m.size !== 'wide' && m.cheeks && !m.night && m.cheeks.ratio < limits.cheeks) bad('flat-face', m.cheeks.ratio, limits.cheeks, 'both cheeks are at one brightness: the face is lit flat (key further to the side, less fill and ambient)');
    // a lit cheek over 140 of 255: judged where the two cheeks are known to be one paint (the probe's flat frame in a
    // close shot, rectangles placed on skin by hand: a white beard on one of them is not skin)
    const onePaint = m.cheeks && m.cheeks.paint !== undefined && m.cheeks.paint > .87 && m.cheeks.paint < 1.15;
    if (m.size !== 'wide' && onePaint && (m.cheeks.lit ?? 0) > limits.cheekMax) bad('face-hot', m.cheeks.lit, limits.cheekMax, 'the lit cheek is over-exposed (the reference: 0.44-0.51): the whites of the eyes cannot stand over it; lower the key on the face (key.face) or the exposure');
    if (m.backlit && !m.night && m.size !== 'wide' && m.behind?.n && m.behind.mean > .05 && m.face.mean / m.behind.mean > limits.faceFlash) bad('face-flash', +(m.face.mean / m.behind.mean).toFixed(2), limits.faceFlash, 'under a backlight the face is brighter than what is behind it: it is lit from the lens (less fill, less bounce)');
  }
  // a close or medium shot is read by its face against what is behind the head; a wide shot by its figures against
  // what surrounds them (a face a few pixels wide is not what the eye separates there)
  const byFace = m.face?.n && m.behind?.n && m.size !== 'wide';
  const subj = byFace ? m.face : m.subject, ground = byFace ? m.behind : m.around;
  if (!byFace && m.subjectOff !== undefined) {
    if (m.subjectOff < limits.subjectOff) bad('merges', m.subjectOff, limits.subjectOff, `only ${Math.round(m.subjectOff * 100)}% of the figures stands off what surrounds them, in brightness or colour`);
  } else if (subj?.n && ground?.n) {
    const s = separation(subj, ground);
    if (Math.abs(s.dLuma) < limits.sepLuma && s.dE < limits.sepE) bad('merges', Math.max(Math.abs(s.dLuma), s.dE / 180), limits.sepLuma, `the subject merges with what is behind it (brightness ${s.dLuma}, colour ΔE ${s.dE})`);
  }
  const rimNeed = m.size === 'wide' ? limits.rimGainWide : limits.rimGain;
  if (m.rimLight) { // measured as light (the probe): what the rim adds on the outline
    // a figure that stands well off what surrounds it needs no rim (a dark shape on a pale sky or fog)
    const off = byFace ? m.behind.mean - m.face.mean : m.subject?.n && m.around?.n ? m.around.mean - m.subject.mean : 0; // how far under its ground
    // a look that says it draws no edge here (natural with no source behind the subject) is not asked for one
    if (m.rimExpected !== false && (m.rimLight.gain < rimNeed || m.rimLight.share < limits.rimShare) && off < limits.rimExcused) bad('no-rim', m.rimLight.gain, rimNeed, `no rim of light edges the subject (it adds ${m.rimLight.gain} on ${Math.round(m.rimLight.share * 100)}% of the outline)`);
    if (m.rimLight.spread !== undefined && m.rimLight.gain >= rimNeed && m.rimLight.spread > limits.rimSpread) bad('rim-floods', m.rimLight.spread, limits.rimSpread, `the rim lights the plane, not the edge: ${Math.round(m.rimLight.spread * 100)}% of what it adds on the outline is still there 15% of a head further in (a band: under a third)`);
  } else if (m.rimEdge !== undefined) { // measured on a picture by two rectangles: the lit strip against the body beside it
    if (m.rimEdge < rimNeed) bad('no-rim', m.rimEdge, rimNeed, 'no rim of light edges the subject');
  }
  if (m.figureMax && m.size !== 'close' && m.subject?.n && m.around?.n && m.around.mean > .02 && m.subject.mean / m.around.mean > m.figureMax) bad('no-silhouette', +(m.subject.mean / m.around.mean).toFixed(2), m.figureMax, 'the figures are too bright against what is behind them for this look: less fill and ambient, a brighter mist behind');
  if (m.figureMax && m.figureMax < .6 && m.size !== 'close' && m.subject?.n && (m.subject.p50 ?? 1) < limits.figureFloor) bad('figure-black', m.subject.p50, limits.figureFloor, 'half of the figure is black: a silhouette is a dark shape, not a hole (more ambient from the ground, a weak bounce)');
  if (m.subject?.n && (m.subject.white ?? 0) > limits.subjectWhite) bad('burnt-subject', m.subject.white, limits.subjectWhite, 'part of the subject is burnt to white: lower the rim or the key (pale metal clips first)');
  if (m.sharp && m.size === 'close' && m.sharp.background > 0 && m.sharp.subject / m.sharp.background < limits.focusRatio) bad('no-depth', round(m.sharp.subject / m.sharp.background, 2), limits.focusRatio, 'the background is as sharp as the subject: open the lens');
  if (m.needsSource && m.sourceBehind === false && m.rimLight && m.rimLight.gain >= limits.rimGainWide && m.rimLight.share >= limits.rimShare) bad('unmotivated-rim', m.rimLight.gain, limits.rimGainWide, `a rim of light edges ${Math.round(m.rimLight.share * 100)}% of the subject's outline and the shot declares no source behind the subject: declare the lamp, fire or sun that gives it (sources: [...]), or light the shot with natural`);
  // the two faults of a frame drawn with too few renders (Theater Mode's presets; an export's sixteen average them away)
  // (in a background darker than 0.15 one level of the display's rounding is already 3% of the brightness: not judged)
  if (m.rough !== undefined && m.size === 'close' && (m.roughAt ?? 1) >= .15 && m.rough > limits.bgRough) bad('bg-rough', m.rough, limits.bgRough, 'the out-of-focus background is not smooth: grain, a dither, or a blur made of a few copies of the picture');
  if (m.teeth && m.size !== 'wide' && m.teeth.outline >= 60 && m.teeth.value > limits.shadowTeeth) bad('shadow-teeth', m.teeth.value, limits.shadowTeeth, 'the edge of the shadow on the face is ragged (a sawtooth or a dither): a finer shadow map on the subject, a wider smooth filter');
  return out;
}
