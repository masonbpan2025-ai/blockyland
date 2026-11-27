// What a figure's surfaces measure on a drawn frame, as numbers (film/guides/CHARACTER_SURFACE.md): whether a skin, a
// cloth or a plate is made of clean flat pixels or of noise, how far neighbouring pixels of one surface stand apart,
// how deep its darkest tone is, whether steel is lit as a plane with a glint on its edge or as one flat cream card,
// whether a trim glows, and how far a figure's colours stand off the ground behind it. Free of WebGL and of three.js:
// the same code reads a reference frame decoded by ffmpeg (film/scripts/check-film-surface.mjs --reference), a film
// frame read back in the page, and a synthetic frame in a unit test (tests/cineFigureSurface.test.js).
//
// Pixels are 8-bit sRGB, `channels` (3 or 4) bytes a pixel, row by row from the top, as cineLookMetrics.js takes
// them; brightness is the same Rec.709 luma of the display values, 0..1.
import { luma, hsv, deltaE, isWarm, isCool, offShare } from './cineLookMetrics.js';
export { offShare };

const round = (x, n = 3) => +(+x).toFixed(n);
const median = a => { if (!a.length) return 0; const s = [...a].sort((x, y) => x - y); return s[s.length >> 1]; };
const pct = (a, p) => { if (!a.length) return 0; const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.max(0, Math.round(p * (s.length - 1))))]; };

function clip(rect, width, height) {
  const x0 = Math.max(0, Math.floor(rect?.x ?? 0)), y0 = Math.max(0, Math.floor(rect?.y ?? 0));
  return { x0, y0, x1: Math.min(width, Math.ceil(x0 + (rect?.w ?? width))), y1: Math.min(height, Math.ceil(y0 + (rect?.h ?? height))) };
}

/**
 * The flat steps ("texels") of a surface inside a rectangle, read along its rows and its columns.
 *
 * A pixel-art surface drawn large is a mosaic of flat tiles: inside a tile the brightness moves slowly (the light's
 * gradient), at a tile's border it jumps. A run is a stretch where neighbouring pixels differ by less than `tol`
 * (0.012 of full brightness: three 8-bit levels, above a video's compression ripple and a renderer's dither); a run of
 * `minRun` pixels or more is a tile, shorter ones are the anti-aliased borders between tiles.
 *
 *   tile      the median tile length in pixels (divide by the part's width for texels across the part)
 *   tileW     the tile length a pixel of the surface is in on average (lengths weighted by themselves): little moved by
 *             the short runs a tilted mosaic is cut into. A head's width in pixels / tileW is the reading the limit is on
 *   tileMax   the 90th percentile of the tile lengths: the size of a whole tile, whatever the surface's tilt in the
 *             frame (a mosaic turned 15 degrees is cut into shorter runs by a scan line; its longest runs are still a
 *             tile long). A head's width in pixels / tileMax is the number of flat pixels across a head
 *   step      the median difference between neighbouring tiles that differ (by `sameTile`, 2%, or more), as a share
 *             of the brighter one. The reference's skin: 0.26-0.49. `stepP90` is its upper end.
 *   stepDensity  how many steps of 8% or more a scan line crosses per pixel of the surface (times a head's width in
 *             pixels: steps to a head). `step` alone passes a face of one tone with a few marked tiles on it, since
 *             two neighbouring pixels of one tone are one tile to this measure (round 01: the control's skin read
 *             0.06-0.10 and the "surfaced" one 0.10, with neighbouring painted pixels 2.3% apart): a designed skin
 *             has a step between most of its pixels, so a line across a head crosses several.
 *   stepAll   the median difference between all neighbouring tiles, the same ones included (what an eye counting
 *             every neighbour reads: the reference 0.08-0.25)
 *   grain     the median brightness ripple inside a tile, as a share of its brightness: noise within a "flat"
 *             pixel. The reference: under 0.01 (a video's compression).
 *   speckle   the share of the rectangle's pixels that are in no tile at all: borders and fine noise. A clean
 *             mosaic of 50-pixel tiles: about 0.05-0.15. A noisy block texture: over 0.4.
 *   tiles     how many tiles were found
 */
export function texelStats(px, width, height, { channels = 4, rect, mask, tol = .012, minRun = 4, sameTile = .02 } = {}) {
  const { x0, y0, x1, y1 } = clip(rect, width, height);
  const lengths = [], steps = [], grains = [], all = []; let strong = 0;
  let inTile = 0, total = 0, tiles = 0;
  // with a mask (1 = this surface), a pixel off it ends a run and is not counted: NaN never compares within tol
  const L = (x, y) => { if (mask && !mask[y * width + x]) return NaN; const i = (y * width + x) * channels; return luma(px[i], px[i + 1], px[i + 2]); };
  const scan = (n, at) => {            // one line of n pixels
    let start = 0, prev = at(0), sum = prev, last = null;
    const close = end => {             // [start, end) is a run
      const len = end - start;
      if (Number.isNaN(at(start))) { last = null; return; } // off the surface: the next tile has no neighbour here
      total += len;
      if (len < minRun) return;
      const mean = sum / len;
      let dev = 0; for (let k = start; k < end; k++) dev += Math.abs(at(k) - mean);
      // a light's slope across a tile is not noise: take the ripple after the tile's own straight slope
      const slope = len > 1 ? (at(end - 1) - at(start)) / (len - 1) : 0;
      let rip = 0; for (let k = start; k < end; k++) rip += Math.abs(at(k) - (at(start) + slope * (k - start)));
      grains.push(Math.min(dev, rip) / len / Math.max(.02, mean));
      inTile += len; tiles++; lengths.push(len);
      if (last != null) { const st = Math.abs(last - mean) / Math.max(.02, last, mean); all.push(st); if (st >= sameTile) steps.push(st); if (st >= .08) strong++; }
      last = mean;
    };
    for (let k = 1; k < n; k++) {
      const v = at(k);
      if (!(Math.abs(v - prev) <= tol)) { close(k); start = k; sum = 0; } // a jump, or the surface's edge (NaN)
      sum += v; prev = v;
    }
    close(n);
  };
  const stride = Math.max(1, Math.round(Math.min(x1 - x0, y1 - y0) / 48));
  for (let y = y0; y < y1; y += stride) scan(x1 - x0, k => L(x0 + k, y));
  for (let x = x0; x < x1; x += stride) scan(y1 - y0, k => L(x, y0 + k));
  return {
    tiles, tile: median(lengths), tileMax: pct(lengths, .9), tileW: round(lengths.reduce((q, l) => q + l * l, 0) / Math.max(1, lengths.reduce((q, l) => q + l, 0)), 1), step: round(median(steps)), stepP90: round(pct(steps, .9)), stepP10: round(pct(steps, .1)), stepDensity: round(total ? strong / total : 0, 5), stepAll: round(median(all)),
    grain: round(median(grains), 4), speckle: round(total ? 1 - inTile / total : 0),
  };
}

/**
 * The tones of a surface inside a rectangle: its mean colour, its brightness spread, and its temperature.
 *   mean, p02, p05, p50, p95, p99   brightness (luma 0..1)
 *   rgb, hex    the mean colour; `lit` and `shade` are the mean colours of its brightest and darkest fifths
 *   warm, cool  the share of its coloured pixels (saturation > 0.12) on warm and on cool hues
 *   blueOverRed mean blue / mean red: steel in daylight is over 1 (blue-grey), a beige "stone" plate under 0.9
 *   saturation  the mean HSV saturation
 */
export function toneStats(px, width, height, { channels = 4, rect, mask } = {}) {
  const { x0, y0, x1, y1 } = clip(rect, width, height);
  const rows = [];
  let sr = 0, sg = 0, sb = 0, sat = 0, coloured = 0, warm = 0, cool = 0;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    if (mask && !mask[y * width + x]) continue;
    const i = (y * width + x) * channels, r = px[i], g = px[i + 1], b = px[i + 2], [h, s] = hsv(r, g, b);
    rows.push([luma(r, g, b), r, g, b]); sr += r; sg += g; sb += b; sat += s;
    if (s > .12) { coloured++; if (isWarm(h)) warm++; else if (isCool(h)) cool++; }
  }
  const n = rows.length;
  if (!n) return { n: 0, mean: 0, p02: 0, p05: 0, p50: 0, p95: 0, p99: 0, rgb: [0, 0, 0], hex: '#000000', lit: [0, 0, 0], shade: [0, 0, 0], warm: 0, cool: 0, blueOverRed: 1, saturation: 0 };
  rows.sort((a, b) => a[0] - b[0]);
  const at = p => rows[Math.min(n - 1, Math.max(0, Math.round(p * (n - 1))))][0];
  const avg = (a, b) => { let r = 0, g = 0, bl = 0; const k = Math.max(1, b - a); for (let i = a; i < b; i++) { r += rows[i][1]; g += rows[i][2]; bl += rows[i][3]; } return [Math.round(r / k), Math.round(g / k), Math.round(bl / k)]; };
  const fifth = Math.max(1, Math.round(n / 5));
  const rgb = [Math.round(sr / n), Math.round(sg / n), Math.round(sb / n)];
  return {
    n, mean: round(rows.reduce((s, r) => s + r[0], 0) / n), p02: round(at(.02)), p05: round(at(.05)), p50: round(at(.5)), p95: round(at(.95)), p99: round(at(.99)),
    rgb, hex: hex(rgb), lit: avg(n - fifth, n), shade: avg(0, fifth),
    warm: round(coloured ? warm / coloured : 0), cool: round(coloured ? cool / coloured : 0),
    blueOverRed: round(sb / Math.max(1, sr)), saturation: round(sat / n),
  };
}
export const hex = ([r, g, b]) => '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');

/**
 * The highlight of a piece of metal inside a rectangle (or a mask): a glint or a card.
 *
 * Lit metal in the reference is a mid blue-grey plane with a thin bright line where a bevel turns to the light: its
 * brightest pixels are few and much brighter than the plane. A "card" is the fault where a whole lit plane sits at the
 * top of the range (0.84-0.90 cream): the brightest pixels are most of the plane and barely above its middle.
 *   peak        p99 brightness
 *   body        p50 brightness
 *   glintGain   peak / body: over 1.35 the highlight stands off the plane
 *   hotShare    the share of pixels within 0.06 of the peak: a glint is under 0.15, a card over 0.3
 *   card        true when the plane itself is the highlight: body over 0.72 and hotShare over 0.3
 *   peakRgb     the highlight's mean colour (a steel glint is cool or white, never cream)
 */
export function highlightStats(px, width, height, { channels = 4, rect, mask } = {}) {
  const { x0, y0, x1, y1 } = clip(rect, width, height);
  const ls = [], cols = [];
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    if (mask && !mask[y * width + x]) continue;
    const i = (y * width + x) * channels; ls.push(luma(px[i], px[i + 1], px[i + 2])); cols.push(i);
  }
  if (!ls.length) return { n: 0, peak: 0, body: 0, glintGain: 1, hotShare: 0, card: false, peakRgb: [0, 0, 0] };
  const peak = pct(ls, .99), body = pct(ls, .5);
  let hot = 0, r = 0, g = 0, b = 0;
  for (let k = 0; k < ls.length; k++) if (ls[k] >= peak - .06) { hot++; r += px[cols[k]]; g += px[cols[k] + 1]; b += px[cols[k] + 2]; }
  const hotShare = hot / ls.length;
  return { n: ls.length, peak: round(peak), body: round(body), glintGain: round(peak / Math.max(.02, body), 2), hotShare: round(hotShare), card: body > .72 && hotShare > .3, peakRgb: [Math.round(r / hot), Math.round(g / hot), Math.round(b / hot)] };
}

/**
 * A glowing trim, gem or eye against the surface round it: how much brighter and more saturated it is, and how far
 * its light spreads past its own edge (the bloom).
 *   core        the trim's mean brightness; `around` the surface's, beyond the halo
 *   gain        core / around: the reference's trims are 2-4 times their surface
 *   saturation  the trim's mean saturation (a glow has a colour: over 0.45; a white patch is not a trim)
 *   halo        how far outside the trim's rectangle the picture is still lifted toward the trim's colour by a tenth
 *               of the difference, as a share of the trim's shorter side
 */
export function glowStats(px, width, height, { channels = 4, rect, reach = 2 } = {}) {
  const { x0, y0, x1, y1 } = clip(rect, width, height);
  const w = x1 - x0, h = y1 - y0, side = Math.max(1, Math.min(w, h));
  const meanOf = (ax0, ay0, ax1, ay1, skip) => {
    let n = 0, l = 0, s = 0, r = 0, g = 0, b = 0;
    for (let y = Math.max(0, ay0); y < Math.min(height, ay1); y++) for (let x = Math.max(0, ax0); x < Math.min(width, ax1); x++) {
      if (skip && skip(x, y)) continue;
      const i = (y * width + x) * channels; l += luma(px[i], px[i + 1], px[i + 2]); s += hsv(px[i], px[i + 1], px[i + 2])[1]; r += px[i]; g += px[i + 1]; b += px[i + 2]; n++;
    }
    return n ? { l: l / n, s: s / n, rgb: [r / n, g / n, b / n], n } : { l: 0, s: 0, rgb: [0, 0, 0], n: 0 };
  };
  const core = meanOf(x0, y0, x1, y1);
  const R = Math.round(side * reach);
  const ring = d => meanOf(x0 - d, y0 - d, x1 + d, y1 + d, (x, y) => x >= x0 - d + 1 && x < x1 + d - 1 && y >= y0 - d + 1 && y < y1 + d - 1);
  const far = ring(R);
  let halo = 0;
  const lift = m => { // how far a ring's colour has moved from the far surface toward the trim, 0..1
    const a = far.rgb, c = core.rgb; let num = 0, den = 0;
    for (let k = 0; k < 3; k++) { num += (m.rgb[k] - a[k]) * (c[k] - a[k]); den += (c[k] - a[k]) ** 2; }
    return den ? num / den : 0;
  };
  for (let d = 1; d < R; d++) { if (lift(ring(d)) >= .1) halo = d; else if (d > halo + 2) break; }
  return { core: round(core.l), around: round(far.l), gain: round(core.l / Math.max(.02, far.l), 2), saturation: round(core.s), halo: round(halo / side, 2), rgb: core.rgb.map(Math.round) };
}

/** How far a figure stands off its ground: the brightness gap and the colour distance of two toneStats. */
export function standOff(figure, ground) {
  return { luma: round(Math.abs(figure.mean - ground.mean)), dE: round(deltaE(figure.rgb, ground.rgb), 1) };
}

/**
 * The limits a figure's surfaces are held to. Every number is the reference's, measured on full-size frames of
 * outputs/references/pillager-invasion (outputs/skill-tests/character-surface/round-01/REFERENCE.md has each
 * rectangle and its reading); the reference's own frames pass them (check-film-surface.mjs --reference), a figure in
 * block textures does not.
 */
export const SURFACE_LIMITS = {
  texelsAcrossMax: 9,   // a head's width over the surface's flat-pixel size (tileW): reference 2.5-8.5 (a block texture: 9.7-19.4)
  speckleMax: .25,      // share of a surface in no flat pixel: reference 0.02-0.19 (noisy armour: 0.29-0.39)
  stepMin: .17,         // neighbouring pixels of one surface that differ: reference median 0.26-0.49 (the reference's
                        // own frames by this check: skin 0.26, 0.35, 0.37, 0.49; cloth 0.31, 0.40; steel 0.33-0.36). Round 01's
                        // limit, 0.10, sat on the test's own reading (0.079-0.110 on unchanged faces: the verdict flipped
                        // between runs) and passed a skin whose painted pixels were 2.3% apart
  stepsToHeadMin: 3.5,  // ... and a line across a head's width of skin crosses this many steps of 8% or more: a guard
                        // against one tone with a few marked pixels (the reference's faces: 5.3, 6.3, 6.4, 8.1)
  minTiles: 250,        // fewer flat pixels than this in view: too little of the surface to judge its grain
  darkFloor: .04,       // the darkest 5% of a surface: reference 0.046-0.13 (ours: 0.004-0.027)
  steelBlueOverRed: 1.1, // steel is blue-grey: reference mean blue/red 1.22 by day, 1.9-2.4 at dusk and on teal (ours before 0.64-0.99)
  steelLitBlueOverRed: 1.05, // ... and so is its lit fifth: reference 1.13 (#767a85, a warm day), 1.66, 2.03. Round 01's lit
                        // plates read 0.81-0.91 under goldenHour (mauve) while the mean of all the steel passed at 1.21
  cardBody: .45,        // a metal whose middle tone is this bright (reference 0.25-0.36; ours before 0.59-0.66) ...
  cardGlint: 1.6,       // ... and whose brightest 1% is under this many times it (reference 2.3-3.2; ours 1.25-1.48) is a card
  glowCoreMin: .55,     // a glowing trim's own brightness: reference 0.69-0.83 (0.40 for a plate in shade, then 1.85 x)
  glowGainMin: 1.6,     // ... or this many times the surface round it: reference 1.65-4.0
  glowSaturationMin: .5, // and still its colour: reference 0.72-0.98 in focus, 0.54 out of it (a white patch is not a glow)
  offMin: .5,           // printed, never judged: the share of a figure's pixels that stand off the ground just outside it.
                        // It has no signal (a figure painted in its ground's own colours read 68-86%: round 01's review)
};

/**
 * Hold one figure's measured surfaces to the limits. `m` holds whatever was measured:
 *   skin, cloth, hair, leather, steel, gold   { tiles, tile, step, speckle, texelsAcross?, p05 } (texelStats, with
 *              texelsAcross = the head's width in pixels / tileW, and toneStats' p05)
 *   steelTone  toneStats of the figure's steel
 *   highlight  highlightStats of it
 *   glow       glowStats of a trim that is meant to glow
 *   figure, ground   toneStats of the figure and of the ground just outside it; off: offShare of the figure against it
 * Returns a list of { kind, problem } (empty when clean).
 */
export function judgeSurface(m, limits = SURFACE_LIMITS) {
  const out = [], add = (kind, problem) => out.push({ kind, problem });
  for (const name of ['skin', 'cloth', 'hair', 'leather', 'steel', 'gold']) {
    const s = m[name]; if (!s) continue;
    // grain is read on the continuous surfaces. Armour made of plates reads 10-12 flat pixels to a head whether its
    // paint is clean or a block texture (round 01: 7.2-11.0 surfaced, 7.6-11.4 the kit's): its noise is judged from
    // the paint itself (judgeAudit: the finest painted pixel)
    const plated = name === 'steel' || name === 'gold' || name === 'leather';
    if (s.tiles >= limits.minTiles && !plated) {
      if (s.texelsAcross != null && s.texelsAcross > limits.texelsAcrossMax) add('noise', `${name}: ${s.texelsAcross.toFixed(1)} flat pixels to a head's width (limit ${limits.texelsAcrossMax}; the reference paints 8 and reads 2.5-8.5, its tiles running together): a texture finer than the figure's pixel`);
      else if (s.speckle > limits.speckleMax) add('noise', `${name}: ${Math.round(s.speckle * 100)}% of it is in no flat pixel (limit ${limits.speckleMax * 100}%; reference 2-19%): speckle, not a clean mosaic`);
      if (name !== 'gold' && s.step < limits.stepMin) add('flat', `${name}: neighbouring pixels ${Math.round(s.step * 100)}% apart (limit ${Math.round(limits.stepMin * 100)}%; reference 26-49%): one tone, it reads as plastic`);
      else if (name === 'skin' && s.stepsToHead != null && s.stepsToHead < limits.stepsToHeadMin) add('flat', `${name}: a line across a head's width of it crosses ${s.stepsToHead.toFixed(1)} steps of 8% or more (limit ${limits.stepsToHeadMin}): one tone with a few marked pixels, not a designed skin`);
    }
    if (name !== 'skin' && s.tiles >= 60 && s.p05 != null && s.p05 < limits.darkFloor) add('black', `${name}: its darkest 5% is at ${s.p05} (floor ${limits.darkFloor}; reference 0.046-0.13): crushed to black`);
  }
  if (m.steelTone && m.steelTone.n > 200 && m.steelTone.blueOverRed < limits.steelBlueOverRed) add('steel-warm', `steel ${m.steelTone.hex}: blue/red ${m.steelTone.blueOverRed} (limit ${limits.steelBlueOverRed}; reference 1.22 by day): beige, not steel`);
  else if (m.steelTone && m.steelTone.n > 200 && m.steelTone.lit) { // the lit fifth: where a warm key turns steel mauve or cream while the shade keeps the mean blue
    const [r, , b] = m.steelTone.lit, q = b / Math.max(1, r);
    if (q < limits.steelLitBlueOverRed) add('steel-warm', `steel's lit fifth ${hex(m.steelTone.lit)}: blue/red ${q.toFixed(2)} (limit ${limits.steelLitBlueOverRed}; reference 1.13-2.03): its lit plates are mauve or cream, not steel`);
  }
  if (m.highlight && m.highlight.n > 200 && m.highlight.body > limits.cardBody && m.highlight.glintGain < limits.cardGlint) add('card', `metal: its middle tone is ${m.highlight.body} and its brightest 1% only ${m.highlight.glintGain} times that (reference: 0.25-0.36 and 2.3-3.2): a flat card, not a plane with a glint`);
  for (const g of m.glows ?? (m.glow ? [m.glow] : [])) { // every trim in view, not the dimmest: a white gem beside a dim one got through
    const nm = g.name ? `${g.name}: ` : '';
    if (g.core < limits.glowCoreMin && g.gain < limits.glowGainMin) add('glow', `${nm}trim at ${g.core}, ${g.gain} times its surface (reference 0.69-0.83 and 1.65-4.0): it does not glow`);
    else if (g.saturation < limits.glowSaturationMin) add('glow', `${nm}trim saturation ${g.saturation} (limit ${limits.glowSaturationMin}; reference 0.72-0.98): a white patch, not a coloured glow`);
  }
  // 'merge' is not judged: the share of a figure that stands off its ground has no signal (SURFACE_LIMITS.offMin). The
  // check prints it; whether a figure stands off its set is looked at on the frame.
  return out;
}
