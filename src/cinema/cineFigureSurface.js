// What a film figure's surfaces are made of (film/guides/CHARACTER_SURFACE.md): clean flat pixels of one size on skin,
// cloth, hair, leather and metal, a material for each kind, armour as bevelled pieces that stand off the body and catch
// light on their edges, trims that glow, and a floor under the darkest tones. cineSurfaces.js is the same idea for
// blocks; this is for figures (ironFigure.js makeFigure, the cast kits' person, and armies of copies).
//
//   const fig = person({ ..., front: mosaic('#3d6a4a', 8, 12, { kind: 'cloth', seed: 3 }) });   // clean paint
//   helmet(fig, { glow: GLOW }); pauldrons(fig); breastplate(fig); cuffs(fig);                 // pieces with thickness
//   hairShell(fig, '#2a1b15'); hood(fig, '#4a3a5c'); circlet(fig);
//   surfaceFigure(fig);     // once, last: every painted face on the figure's pixel, a material per kind, the floor
//   const { army } = createSurfacedArmy(scene, createModelArmy, { n: 14, figure: () => soldier() });   // the same for every copy
//
// Numbers are the reference's (outputs/references/pillager-invasion, measured in
// outputs/skill-tests/character-surface/round-01/REFERENCE.md): 8 flat pixels across a head, neighbours 10-25% apart,
// a piece 6-12.5% of its part's width off the body, an edge line about 1% of the head wide, lit steel blue-grey,
// nothing on a figure under 0.04. The pure parts (tones, mosaics, the bevelled box, the audit) need no DOM.
import './cineCanvas.js'; // first: the film's 2D canvases are CPU-backed, so a read does not wait on the GPU
import * as T from 'three';
import { texelStats, toneStats, highlightStats, glowStats, judgeSurface, offShare, SURFACE_LIMITS } from './cineFigureSurfaceMetrics.js';

/** One figure pixel in blocks: 8 across a 0.5-block head. Every surface of a figure is painted on this grid. */
export const SURFACE_PIXEL = 1 / 16;
/** How many figure pixels a length in blocks takes. */
export const cellsFor = (metres, pixel = SURFACE_PIXEL) => Math.max(1, Math.round(metres / pixel));

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
/**
 * A draft of a film (build-theater.mjs --draft, or ?draft on a film page): a coarse preview that loads fast. The figures
 * keep the cast kit's own paint (surfaceFigure and an army's floor do nothing); motion, lenses, faces and effects are
 * the film's. Never a picture for review of the look.
 */
export function filmDraft() {
  try { return Boolean(globalThis.__THEATER_CONFIG__?.draft) || /[?&]draft(=|&|$)/.test(globalThis.location?.search ?? ''); } catch { return false; }
}
export const rgbOf = c => { const n = parseInt(c.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
export const hexOf = c => '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
/** Brightness of a colour as it is seen (Rec.709 luma of the display values), 0..1. */
export const lumaOf = c => { const [r, g, b] = typeof c === 'string' ? rgbOf(c) : c; return (.2126 * r + .7152 * g + .0722 * b) / 255; };
const hash = (a, b = 0, c = 0) => { let h = Math.imul(a * 73856093 ^ b * 19349663 ^ c * 83492791, 2654435761); h ^= h >>> 15; return (h >>> 0) / 4294967296; };

/**
 * A kind of surface: how it is painted and what material it is.
 *   ramp       the tones a mosaic of it is painted in, as multiples of its colour as seen: where two neighbouring
 *              pixels differ they are a whole step apart, as the reference's are (10-25% on skin, 25-45% on steel)
 *   checker    metal: no pixel the tone of its neighbour (the reference's plates are a checker of two or three
 *              steels). Skin, cloth, hair and leather are painted in patches instead: two or three pixels share a
 *              tone and the next is a step away (a skin with every pixel unlike its neighbour is a chessboard)
 *   warm/cool  darker tones lean red (skin, gold, leather) or keep their blue (steel, cloth): shade is never grey
 *   roughness, metalness   the material. Steel is 0.35 metal and 0.5 rough: enough to take the sky's blue and a glint
 *              on an edge, not enough to burn a plane to a cream card under a rim (CINEMATIC_LOOK.md limit 9)
 *   top, side, under       the form painted into a piece: its top a step up, its sides a step down, its underside two
 */
export const KINDS = {
  skin: { ramp: [.62, .80, 1, 1.20], warm: .22, roughness: .92, metalness: 0, top: 1.06, side: .93, under: .72 },
  cloth: { ramp: [.78, .89, 1, 1.11], cool: .10, roughness: .95, metalness: 0, top: 1.08, side: .9, under: .66 },
  hair: { ramp: [.74, .87, 1, 1.18], cool: .04, roughness: .82, metalness: 0, top: 1.12, side: .9, under: .7 },
  leather: { ramp: [.74, .87, 1, 1.15], warm: .08, roughness: .78, metalness: 0, top: 1.08, side: .9, under: .66 },
  steel: { ramp: [.62, .80, 1, 1.22], cool: .16, roughness: .5, metalness: .35, top: 1.15, side: .82, under: .5, sky: .6, checker: true },
  gold: { ramp: [.64, .82, 1, 1.2], warm: .12, roughness: .45, metalness: .45, top: 1.16, side: .84, under: .52, sky: .6, checker: true },
};
/** The darkest a figure is painted: a tone under this brightness is lifted to it and cooled (the reference's blacks
 *  are navy and plum at 0.08-0.13; ours were 0.03-0.06 and went to 0.00 on the shade side). */
export const PAINT_FLOOR = .1;
/** Steel as the reference paints it: navy with a few light pixels. A dark blue-grey base (the reference's mid pixel
 *  (69,77,89) and dark (24,39,53) under a day key), a middle steel for the plates on it, and a light steel for the few
 *  pieces that take the eye (a brow band, a boss, a rim: the reference's light pixel (145,158,171), L 100-156 lit).
 *  Round 01's plate, #788096, read (176,181,203) L 182 under `neutral`: periwinkle tiles.
 *  All three are painted blue over red 1.40-1.54, which reads 1.23-1.25 on the lit fifth under `neutral` (the reference by
 *  day: 1.15-1.28) and 0.92-1.02 under `goldenHour` (the reference 1.13 and more). Bluer paint (1.62-1.70) was tried: 0.98-1.08
 *  under gold, 1.30-1.34 and plainly blue armour, not steel, under neutral. The warm key is the look's to solve. */
export const STEEL = { base: '#343c50', mid: '#48526a', plate: '#5e6a84', edge: '#aab4cc', dark: '#232a3c' };
/** A piece's cut edge: at most 7 mm and at most this share of its smallest side, painted this many times its colour.
 *  The reference's edge is a line 2-4 px wide in a close-up (0.002-0.0044 block) and 1.2-3.2 times its plane; the light
 *  does the rest. A cut of 1.5 cm was a band 12-15 px wide round a helmet's crown in a close-up: a rounded slab. */
export const BEVEL_SHARE = .15, BEVEL_MAX = .007, EDGE_TONE = 1.2;
/** The colour of a trim that glows: saturated, so it is still a colour when it is brighter than white. */
export const GLOW = '#0096f0';
export const GOLD = { base: '#c79a34', edge: '#ffe9a6' };

/** A colour k times as bright as seen, in the way of its kind: darker tones of skin go redder, of steel bluer. */
export function tone(colour, k, kind = 'cloth', floor = PAINT_FLOOR) {
  const K = KINDS[kind] ?? KINDS.cloth, [r, g, b] = rgbOf(colour), w = K.warm ?? 0, c = K.cool ?? 0;
  let out = [r * k ** (1 - w + c), g * k, b * k ** (1 + w - c)];
  const l = lumaOf(out);
  if (floor && l < floor) { const lift = floor / Math.max(.004, l); out = out.map(v => Math.max(v * lift, 255 * floor * .8)); out[2] *= 1.12; out[0] *= .96; }
  return hexOf(out);
}
/** A colour no darker than the floor (cooled as it is lifted). */
export const floorTone = (colour, floor = PAINT_FLOOR) => tone(colour, 1, 'cloth', floor);

/**
 * The pixels of one painted face: grid[row][column] of '#rrggbb', every pixel one flat tone of `colour` from its
 * kind's ramp, laid in patches (skin, cloth, hair, leather) or as a checker in which no pixel is the tone of the one
 * to its left or above it (metal). No noise: detail is the choice of tone.
 *   kind     'skin' | 'cloth' | 'hair' | 'leather' | 'steel' | 'gold'
 *   seed     which arrangement
 *   mirror   the same on both halves (a face, a chest: a costume is symmetric)
 *   form     how much lighter the top row is than the bottom one (0.1): the surface is painted as lit from above
 *   k        a multiple for the whole face (a piece's top 1.2, its underside 0.5: KINDS[kind].top / .side / .under)
 */
export function mosaicTones(colour, cols, rows, { kind = 'cloth', seed = 1, mirror = false, form = .1, k = 1, floor = PAINT_FLOOR, pattern = null, accent = null } = {}) {
  const K = KINDS[kind] ?? KINDS.cloth, n = K.ramp.length, idx = [], mark = [];
  // pale cloth, hair and leather take no lowest tone and no pixel placed against its patch: on linen a patch of the
  // lowest tone (36-44% under the cloth) read as a stain (round 01, F6). The reference's cloth steps are 15-25%.
  const pale = !K.checker && kind !== 'skin' && lumaOf(colour) > .5, lo = pale ? 1 : 0;
  // a smooth field over about two and a half pixels: neighbouring pixels fall in one tone or in the next
  const field = (x, y) => { const u = x / 2.4, v = y / 2.4, x0 = Math.floor(u), y0 = Math.floor(v), fx = u - x0, fy = v - y0, a = fx * fx * (3 - 2 * fx), b = fy * fy * (3 - 2 * fy); return (hash(x0, y0, seed) * (1 - a) + hash(x0 + 1, y0, seed) * a) * (1 - b) + (hash(x0, y0 + 1, seed) * (1 - a) + hash(x0 + 1, y0 + 1, seed) * a) * b; };
  // metal wider than three pixels is laid in rows, as the reference's plates are (a strap in three greys, a pad with a
  // light row over a dark band): each row one of the two middle tones and never the tone of the row above, one row in
  // five the light tone, its outer end stepping into the next row's tone (mirrored, the steps make a chevron), and one
  // pixel in eight an accent. Every pixel unlike its neighbour, on a face 8 wide, was a chessboard (round 01, F3).
  const inRows = K.checker && cols > 3, rowTone = [], stair = [];
  if (inRows) for (let y = 0; y <= rows; y++) { let i = hash(y, 7, seed) < .2 ? n - 1 : hash(y, 9, seed) < .5 ? 2 : 1; if (y && i === rowTone[y - 1]) i = i === 2 ? 1 : 2; rowTone.push(i); stair.push(hash(y, 11, seed) < .5 ? 0 : cols > 8 ? 1 + Math.floor(hash(y, 13, seed) * 2) : 1); }
  for (let y = 0; y < rows; y++) {
    idx.push([]); mark.push([]);
    for (let x = 0; x < cols; x++) {
      if (mirror && x >= Math.ceil(cols / 2)) { idx[y][x] = idx[y][cols - 1 - x]; mark[y][x] = mark[y][cols - 1 - x]; continue; }
      let i, m = 0;
      if (inRows) {
        i = x < stair[y] ? rowTone[y + 1] : rowTone[y];
        const r = hash(x, y, seed + 17); if (r < .125) i = r < .09 ? Math.min(n - 1, i + 1) : Math.max(0, i - 1);
      } else if (K.checker) {
        i = Math.floor(hash(x, y, seed) * n) % n;
        // the middle tones twice as often as the ends: a surface is mostly its own colour
        if ((i === 0 || i === n - 1) && hash(x, y, seed + 17) < .5) i = i === 0 ? 1 : n - 2;
        for (let tries = 0; tries < n && ((x > 0 && idx[y][x - 1] === i) || (y > 0 && idx[y - 1][x] === i)); tries++) i = (i + 1) % n;
      } else if (pattern === 'limb') {                     // a bare arm or leg, placed by hand: the reference's limbs are bands
        i = 2;
        if (x === 0) i = 1;                                 // one edge column a step down: the limb turns away
        if (y >= Math.floor(rows * .15) && y < Math.floor(rows * .4) && x >= 1 && x <= cols - 2) i = 3; // the muscle takes the light
        if (y === Math.floor(rows / 2)) i = 1;              // the crease of the elbow or knee
        if (y === rows - 1) i = x === 0 ? 0 : 1;            // the wrist
      } else if (pattern === 'stripe') i = x % 2 ? 1 : 2;   // vertical stripes one pixel wide, a step apart
      else if (pattern === 'band') i = y % 2 ? 1 : 2;       // horizontal bands
      else if (pattern === 'check' || pattern === 'weave') i = ((x >> 1) + (y >> 1)) % 2 ? 1 : 2; // checks two pixels square
      else if (pattern === 'plaid') { const lx = x % 3 === 1, ly = y % 3 === 1; i = lx && ly ? 0 : lx || ly ? 1 : 2; m = lx && ly ? 2 : lx || ly ? 1 : 0; } // lines every third pixel, darker where they cross
      else {
        i = Math.max(lo, Math.min(n - 1, Math.floor((field(x, y) * 1.5 - .25) * n)));
        const r = hash(x, y, seed + 31); if (!pale) { if (r < .1) i = Math.min(n - 1, i + 1); else if (r > .9) i = Math.max(0, i - 1); } // a few pixels placed against the patch
        if (pattern === 'hem' && y >= rows - 2) { i = y === rows - 1 ? 1 : n - 1; m = y === rows - 1 ? 1 : 0; } // a hem: the last row a step down (or the accent), the one above it a step up
      }
      idx[y][x] = Math.max(lo, i); mark[y][x] = m;
    }
  }
  // metal: the face as a whole keeps the brightness it was asked for (k), whatever rows it drew, so a plate's top is a
  // step above its front on every piece and not by the luck of its rows
  if (K.checker) { let sum = 0; for (const row of idx) for (const i of row) sum += K.ramp[i]; k *= rows * cols / sum; }
  // accent: a second colour for a pattern's lines (a plaid's threads, a hem), in place of a darker tone of the cloth
  return idx.map((row, y) => row.map((i, x) => { const f = 1 + form * (.5 - (rows > 1 ? y / (rows - 1) : .5)); return accent && mark[y][x] ? tone(accent, k * (mark[y][x] === 2 ? .84 : 1) * f, kind, floor) : tone(colour, k * K.ramp[i] * f, kind, floor); }));
}

/**
 * A face's skin, placed by hand on the head's grid (8 x 10 on the cast's heads, 8 x 8 on a square one), the same on
 * both halves: the tones a viewer can count on the reference's close-ups (shot 11 at 24.9 s, shot 1 at 3.5 s: a salmon
 * cheek (217,98,77) beside a dark nose block (128,51,38); neighbouring pixels 16% apart at the median, about four in
 * ten the same tone, feature pixels 45-70%). Round 01 laid a 10% random ramp over a painted skin and the face read
 * 2.3% between neighbours: the control's skin.
 *   deep .58   the nose's underside, the corners of the jaw
 *   shade .77  the hairline, the temples, the sockets, the corners of the mouth, the jaw
 *   base 1
 *   light 1.26 the middle of the forehead, the bridge of the nose, the chin
 *   cheek 1.26 and warmer (red +6%, blue -16%): the pixels under the eyes
 * Neighbouring pixels that differ are 21-25% apart, a cheek beside the nose's underside 52%; under half of the
 * neighbours are one tone. (Painted 13-16% apart, a face read 0.12-0.14 between flat pixels on screen; painted
 * 14-21%, 0.15-0.24 from one moment to the next, either side of the check's limit of 0.17. The reference reads
 * 0.26-0.49. Every placed step is therefore a fifth or more.)
 * The rows follow the acting face's layout (cineFaceAct.js: the eye line at 0.45 of a tall face, 0.5 of a square one;
 * the nose a row under it; the mouth at 0.8). Returns grid[row][column] of '#rrggbb'. nose: false leaves the nose's
 * pixels on the base tone (a figure with a nose of its own).
 */
export const FACE_STEPS = { deep: .58, shade: .77, base: 1, light: 1.26, cheek: 1.26 };
export function faceTones(colour, cols = 8, rows = 10, { nose = true, floor = PAINT_FLOOR, k = 1 } = {}) {
  const F = FACE_STEPS, eye = Math.round(rows * (rows > cols ? .45 : .5)), noseY = eye + 1, mouth = Math.floor(rows * .8), grid = [];
  for (let y = 0; y < rows; y++) {
    grid.push([]);
    for (let x = 0; x < cols; x++) {
      const m = Math.min(3, Math.floor(Math.min(x, cols - 1 - x) * 8 / cols)); // 0 at the face's edge, 3 beside its middle
      let s = F.base, warm = false;
      if (y === 0) s = F.shade;                                               // under the hair or a helmet's brow
      else if (y < eye - 2) s = m === 0 ? F.shade : y === eye - 3 && m >= 2 ? F.light : F.base; // the forehead: a lit band four pixels wide over the brows
      else if (y === eye - 2) s = m === 0 ? F.shade : F.base;                 // the brow row
      else if (y === eye - 1) s = m === 3 ? F.base : F.shade;                 // the sockets
      else if (y === eye) s = m === 0 ? F.shade : m === 3 ? F.light : F.base; // the eye row: the whites cover its middle; the bridge of the nose is lit
      else if (y === noseY) { if (m === 0) s = F.shade; else if (m === 3) s = nose ? F.deep : F.base; else { s = F.cheek; warm = true; } } // cheeks, and the nose's underside between them
      else if (y === rows - 1) s = m <= 0 ? F.deep : F.shade;                 // the jaw
      else if (y === mouth) s = m === 0 ? F.deep : m === 1 ? F.shade : F.base; // the mouth's row: its corners in shade
      else if (y > mouth) s = m === 0 ? F.deep : m === 3 ? F.light : F.base;  // the chin
      else s = m === 0 ? F.shade : m === 3 && y === noseY + 1 && nose ? F.shade : F.base; // the upper lip
      let c = rgbOf(tone(colour, k * s, 'skin', floor));
      if (warm) c = [c[0] * 1.06, c[1] * .96, c[2] * .84]; // a lighter skin tone is cooler by its ramp: the cheek is brought back past the base's warmth
      grid[y][x] = hexOf(c);
    }
  }
  return grid;
}
/** A painter (ironFigure.js painter: g.r(u, v, w, h, colour)) of mosaicTones; `over(g)` draws trims on top. */
export function mosaic(colour, cols, rows, opts = {}) {
  const grid = mosaicTones(colour, cols, rows, opts);
  // each pixel is drawn a pixel and a half of the canvas too wide and too tall, and the next one over it: where a face's
  // canvas is not a whole number of its pixels wide, rounding left a row of the canvas unpainted (a black line)
  return g => { const ow = 1.5 / (g.w || 64), oh = 1.5 / (g.h || 64); for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) g.r(x / cols, y / rows, 1 / cols + ow, 1 / rows + oh, grid[y][x]); opts.over?.(g); };
}

/**
 * Clean a grid of painted pixels that is one surface with marks on it: every pixel near the surface's own colour
 * (within `near` of its brightness and hue) is given a tone of the kind's ramp in place of its own small variation;
 * marks (a belt, a trim, hair rows on a face) are kept as they are. grid[row][column] of '#rrggbb'; returns a new one.
 */
export function retoneGrid(grid, { kind = 'cloth', seed = 1, mirror = false, near = .2, base = null, floor = PAINT_FLOOR, form = .06, face = false, pattern = null } = {}) {
  const rows = grid.length, cols = grid[0]?.length ?? 0; if (!rows || !cols) return grid;
  const main = base ? rgbOf(base) : commonColour(grid.flat().map(rgbOf));
  const isMain = sameSurface(main, near);
  // face: the designed skin of a face (faceTones) in place of the kind's patches; nothing of the painter's own small
  // variation is kept under it (a designed skin has the tones it was given)
  const tones = face ? faceTones(hexOf(main), cols, rows, { floor }) : mosaicTones(hexOf(main), cols, rows, { kind, seed, mirror, form, floor, pattern });
  const lm = Math.max(.02, lumaOf(main));
  return grid.map((row, y) => row.map((c, x) => {
    const p = rgbOf(c);
    if (!isMain(p)) return floor ? floorTone(c, floor) : c;
    if (face) return tones[y][x];
    // keep what the painter placed by hand (a lighter brow, a darker jaw) and lay the ramp's steps over it
    const hand = clamp(lumaOf(p) / lm, .85, 1.15), t = rgbOf(tones[y][x]);
    return hexOf(t.map(v => v * hand));
  }));
}
/** The most common colour of a list of [r, g, b]: colours are counted in bins of 16 levels a channel and the fullest
 *  bin's mean is returned. Never three separate medians: the middle red, the middle green and the middle blue of a
 *  face that is half blue and half gold are a colour that is nowhere on it (round 01: a blue trim came out pink). */
export function commonColour(list) {
  const bins = new Map();
  for (const c of list) { const k = (c[0] >> 4) << 8 | (c[1] >> 4) << 4 | c[2] >> 4; let b = bins.get(k); if (!b) bins.set(k, b = [0, 0, 0, 0]); b[0] += c[0]; b[1] += c[1]; b[2] += c[2]; b[3]++; }
  // bins within a few levels of each other are one colour: a noisy paint falls in several, a flat trim in one
  const groups = [];
  for (const b of [...bins.values()].sort((p, q) => q[3] - p[3])) { const c = [b[0] / b[3], b[1] / b[3], b[2] / b[3]], g = groups.find(q => Math.abs(q.c[0] - c[0]) + Math.abs(q.c[1] - c[1]) + Math.abs(q.c[2] - c[2]) < 48); if (g) { g.n += b[3]; for (let k = 0; k < 3; k++) g.sum[k] += b[k]; } else groups.push({ c, n: b[3], sum: [b[0], b[1], b[2]] }); }
  let best = null; for (const g of groups) if (!best || g.n > best.n) best = g;
  return best ? best.sum.map(v => v / best.n) : [128, 128, 128];
}
const chromaOf = c => { const l = Math.max(1, c[0] + c[1] + c[2]); return [c[0] / l, c[1] / l]; };
/** c => whether a colour is the surface's own (within `near` of its brightness, and its hue), not a mark on it. */
function sameSurface(main, near = .2) {
  const lm = Math.max(.02, lumaOf(main)), cm = chromaOf(main);
  return c => { const q = chromaOf(c); return Math.abs(lumaOf(c) - lm) / lm <= near && Math.hypot(q[0] - cm[0], q[1] - cm[1]) < .06; };
}
/** How far two colours stand apart, 0..1: the larger of their brightness difference (as a share of the brighter) and
 *  four times their distance in hue. Over 0.34 a thin line of one on the other is a mark a painter placed. */
export const apart = (a, b) => { const la = lumaOf(a), lb = lumaOf(b), p = chromaOf(a), q = chromaOf(b); return Math.max(Math.abs(la - lb) / Math.max(.05, la, lb), 4 * Math.hypot(p[0] - q[0], p[1] - q[1])); };

/**
 * Read a painted picture (RGBA bytes, W x H) on a grid of cols x rows figure pixels. Each cell takes its **most
 * common colour**; a contrasty mark that fills between `markMin` (0.22) and half of a cell (a robe's edge 3 cm wide, a
 * cap's band, the shadow line between two plates) is kept, one pixel wide: the cell it covers most takes its colour and
 * its neighbours across the line do not. Noise and rivets finer than that are dropped, not smeared.
 * Returns { grid: [row][column] of '#rrggbb', clean: how many cells were already one flat colour }.
 */
export function regridPixels(d, W, H, cols, rows, { markMin = .22, markApart = .34 } = {}) {
  const cells = []; let clean = 0;
  const dist = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]), near = (a, b, t = 40) => dist(a, b) < t;
  // the face's own colour: when two colours fill a cell alike (a trim that covers half of it), the cell is the surface
  // and the other colour is the mark on it
  const sample = []; for (let i = 0, step = Math.max(1, Math.floor(W * H / 2000)); i < W * H; i += step) sample.push([d[i * 4], d[i * 4 + 1], d[i * 4 + 2]]);
  const main = commonColour(sample);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const x0 = Math.round(x * W / cols), x1 = Math.max(x0 + 1, Math.round((x + 1) * W / cols)), y0 = Math.round(y * H / rows), y1 = Math.max(y0 + 1, Math.round((y + 1) * H / rows));
    const bins = new Map(), n = (x1 - x0) * (y1 - y0);
    for (let v = y0; v < y1; v++) for (let u = x0; u < x1; u++) { const k = (v * W + u) * 4, key = (d[k] >> 4) << 8 | (d[k + 1] >> 4) << 4 | d[k + 2] >> 4; let b = bins.get(key); if (!b) bins.set(key, b = [0, 0, 0, 0]); b[0] += d[k]; b[1] += d[k + 1]; b[2] += d[k + 2]; b[3]++; }
    // colours within a few levels of each other are one colour (a noisy paint falls in several bins)
    const sorted = [];
    for (const b of [...bins.values()].sort((p, q) => q[3] - p[3])) { const c = [b[0] / b[3], b[1] / b[3], b[2] / b[3]], k = sorted.find(q => near(q.c, c, 48)); if (k) k.n += b[3]; else sorted.push({ c, n: b[3] }); }
    sorted.sort((p, q) => q.n - p.n);
    const top = sorted.filter(q => q.n >= .85 * sorted[0].n).sort((p, q) => dist(p.c, main) - dist(q.c, main))[0];
    sorted.splice(sorted.indexOf(top), 1); sorted.unshift(top);
    const mode = top.c, tol = Math.max(6, .05 * (mode[0] + mode[1] + mode[2])); let same = 0, mark = null;
    for (let v = y0; v < y1; v++) for (let u = x0; u < x1; u++) { const k = (v * W + u) * 4; if (dist([d[k], d[k + 1], d[k + 2]], mode) < tol) same++; }
    if (same >= .7 * n) clean++;
    for (const b of sorted.slice(1)) {
      if (apart(b.c, mode) <= markApart) continue;
      let share = 0, u0 = x1, u1 = x0, v0 = y1, v1 = y0;
      for (let v = y0; v < y1; v++) for (let u = x0; u < x1; u++) { const k = (v * W + u) * 4; if (near([d[k], d[k + 1], d[k + 2]], b.c)) { share++; if (u < u0) u0 = u; if (u > u1) u1 = u; if (v < v0) v0 = v; if (v > v1) v1 = v; } }
      share /= n;
      const tall = v1 - v0 + 1 >= .9 * (y1 - y0), wide = u1 - u0 + 1 >= .9 * (x1 - x0);
      if (share >= markMin && (tall || wide)) { mark = { c: b.c, share, tall, wide }; break; } // a line through the cell; a spot finer than a pixel (a rivet, a speck) is dropped
    }
    cells.push({ mode, mark });
  }
  const at = (x, y) => (x < 0 || y < 0 || x >= cols || y >= rows ? null : cells[y * cols + x]);
  // how much of a neighbour is this mark's colour: all of it when the neighbour's own colour is that colour or close to
  // it (the "line" is then the neighbour's surface reaching into this cell, not a line)
  const has = (q, c) => (!q ? 0 : apart(q.mode, c) <= markApart ? 1 : q.mark && near(q.mark.c, c) ? q.mark.share : 0);
  const grid = [];
  for (let y = 0; y < rows; y++) { grid.push([]); for (let x = 0; x < cols; x++) {
    const q = cells[y * cols + x], m = q.mark; let keep = !!m;
    if (m) {
      // a line is kept in the one cell it covers most: across a line that runs down the face, the cells to its left
      // and right are asked; across one that runs along it, those above and below; round a spot, all four
      const across = m.tall && !m.wide ? [[-1, 0], [1, 0]] : m.wide && !m.tall ? [[0, -1], [0, 1]] : [[-1, 0], [1, 0], [0, -1], [0, 1]];
      if (!across.some(([dx, dy]) => { const q = at(x + dx, y + dy); return q && apart(q.mode, m.c) > markApart; })) keep = false; // nothing but its own colour beside it: not a line
      for (const [dx, dy] of across) { const s = has(at(x + dx, y + dy), m.c); if (s > m.share || (s === m.share && (dx < 0 || dy < 0))) keep = false; }
    }
    grid[y][x] = hexOf(keep ? m.c : q.mode);
  } }
  return { grid, clean };
}

/**
 * A box with its twelve edges cut (chamfered) by `bevel` blocks. Material groups 0-5 are the six faces in
 * BoxGeometry's order (+x, -x, +y, -y, +z, -z) with the same texture directions; group 6 is the cut edges and
 * corners, which face between two planes and so take the light when neither plane does: the bright line that makes a
 * plate read as an object.
 */
export function bevelBox(w, h, d, bevel = .015) {
  const b = Math.max(0, Math.min(bevel, Math.min(w, h, d) * .35)), H = [w / 2, h / 2, d / 2], I = H.map(v => v - b);
  const pos = [], nor = [], uv = [], groups = [];
  const tri = (p, q, r, uvs) => {
    const e1 = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], e2 = [r[0] - p[0], r[1] - p[1], r[2] - p[2]];
    let n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
    const c = [(p[0] + q[0] + r[0]) / 3, (p[1] + q[1] + r[1]) / 3, (p[2] + q[2] + r[2]) / 3];
    let pts = [p, q, r], us = uvs;
    if (n[0] * c[0] + n[1] * c[1] + n[2] * c[2] < 0) { pts = [p, r, q]; us = [uvs[0], uvs[2], uvs[1]]; n = n.map(v => -v); }
    const l = Math.hypot(...n) || 1;
    for (let i = 0; i < 3; i++) { pos.push(...pts[i]); nor.push(n[0] / l, n[1] / l, n[2] / l); uv.push(...us[i]); }
  };
  const quad = (a, b2, c, d2, ua = [0, 1], ub = [0, 0], uc = [1, 0], ud = [1, 1]) => { tri(a, b2, d2, [ua, ub, ud]); tri(b2, c, d2, [ub, uc, ud]); };
  // the six faces, as BoxGeometry's buildPlane lays them: (u axis, v axis, w axis, u direction, v direction, side)
  const FACES = [[2, 1, 0, -1, -1, 1], [2, 1, 0, 1, -1, -1], [0, 2, 1, 1, 1, 1], [0, 2, 1, 1, -1, -1], [0, 1, 2, 1, -1, 1], [0, 1, 2, -1, -1, -1]];
  FACES.forEach(([u, v, wAx, ud, vd, side], gi) => {
    const start = pos.length / 3, P = (ix, iy) => { const p = [0, 0, 0]; p[u] = (ix ? 1 : -1) * I[u] * ud; p[v] = (iy ? 1 : -1) * I[v] * vd; p[wAx] = side * H[wAx]; return p; };
    quad(P(0, 0), P(0, 1), P(1, 1), P(1, 0));
    groups.push({ start, count: pos.length / 3 - start, materialIndex: gi });
  });
  const start = pos.length / 3, mid = [.5, .5];
  if (b > 0) {
    for (let a = 0; a < 3; a++) { // the twelve edges: between the faces of axes a and c, running along e
      const c = (a + 1) % 3, e = (a + 2) % 3;
      for (const sa of [-1, 1]) for (const sc of [-1, 1]) {
        const P = (onA, se) => { const p = [0, 0, 0]; p[a] = sa * (onA ? H[a] : I[a]); p[c] = sc * (onA ? I[c] : H[c]); p[e] = se * I[e]; return p; };
        quad(P(1, -1), P(1, 1), P(0, 1), P(0, -1), mid, mid, mid, mid);
      }
    }
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) // the eight corners
      tri([sx * H[0], sy * I[1], sz * I[2]], [sx * I[0], sy * H[1], sz * I[2]], [sx * I[0], sy * I[1], sz * H[2]], [mid, mid, mid]);
  }
  groups.push({ start, count: pos.length / 3 - start, materialIndex: 6 });
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  for (const gr of groups) g.addGroup(gr.start, gr.count, gr.materialIndex);
  g.computeBoundingBox(); g.computeBoundingSphere();
  g.userData.box = [w, h, d]; g.userData.bevel = b;
  return g;
}

// ------------------------------------------------------------------ materials and paint (these need a DOM canvas)
function canvasOf(cols, rows, grid, px = 4) {
  const c = document.createElement('canvas'); c.width = cols * px; c.height = rows * px;
  const p = c.getContext('2d'); p.imageSmoothingEnabled = false;
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { p.fillStyle = grid[y][x]; p.fillRect(x * px, y * px, px, px); }
  return c;
}
function textureOf(canvas) {
  const t = new T.CanvasTexture(canvas); t.magFilter = T.NearestFilter; t.minFilter = T.LinearMipmapLinearFilter; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
/** The material of a kind of surface, painted with a grid of tones (or one colour). */
export function surfaceMaterial(kind, gridOrColour, { roughness, metalness } = {}) {
  const K = KINDS[kind] ?? KINDS.cloth, m = new T.MeshStandardMaterial({ roughness: roughness ?? K.roughness, metalness: metalness ?? K.metalness });
  if (typeof gridOrColour === 'string') m.color.set(gridOrColour); else m.map = textureOf(canvasOf(gridOrColour[0].length, gridOrColour.length, gridOrColour));
  m.userData.surface = kind;
  return m;
}

/**
 * A piece with thickness: a bevelled box painted as a clean mosaic of its kind, its top a step lighter and its
 * underside two steps darker, its cut edges in the pale edge tone. It is marked as a piece (userData.surface), so the
 * audit can say how far it stands off the body part it is on.
 *   size [w, h, d], at [x, y, z] in the parent's frame; kind; colour; bevel (blocks, 0.015); seed; rot [x, y, z];
 *   edge (the cut edges' colour); paint: { front, back, left, right, top, bottom } painters or grids that replace a face
 */
export function plate(parent, size, at, { kind = 'steel', colour = STEEL.plate, bevel = .015, seed = 1, rot, name = 'plate', edge, mirror = true, over, pattern = null } = {}) {
  const K = KINDS[kind] ?? KINDS.steel, [w, h, d] = size;
  // the cut is at most 15% of the piece's smallest side: 1.5 cm on a horn 3 cm thick made a pill, and its wide pale
  // edge bloomed into a halo 10-15 px beyond the helmet (round 01, F3). The reference's edge is a line 2-4 px wide.
  bevel = Math.min(bevel, BEVEL_MAX, BEVEL_SHARE * Math.min(w, h, d));
  const G = (fw, fh, k, s) => mosaicTones(colour, cellsFor(fw), cellsFor(fh), { kind, seed: seed * 7 + s, k, mirror, pattern });
  // BoxGeometry's order: +x, -x, +y, -y, +z (the back), -z (the front, the way a figure faces)
  const grids = [G(d, h, K.side, 1), G(d, h, K.side, 2), G(w, d, K.top, 3), G(w, d, K.under, 4), G(w, h, K.side * 1.06, 5), G(w, h, 1, 6)];
  const mats = grids.map(g => surfaceMaterial(kind, g));
  if (over) for (const [i, fn] of Object.entries(over)) { const cv = mats[i].map.image, p = cv.getContext('2d'); fn({ p, w: cv.width, h: cv.height, r(u, v, uw, vh, c) { p.fillStyle = c; p.fillRect(Math.round(u * cv.width), Math.round(v * cv.height), Math.max(1, Math.round(uw * cv.width)), Math.max(1, Math.round(vh * cv.height))); } }); mats[i].map.needsUpdate = true; }
  const em = surfaceMaterial(kind, edge ?? tone(colour, EDGE_TONE, kind), { roughness: K.roughness * .9 });
  const m = new T.Mesh(bevelBox(w, h, d, bevel), [...mats, em]);
  m.position.set(...at); if (rot) m.rotation.set(...rot);
  m.castShadow = m.receiveShadow = true; m.name = name;
  m.userData.surface = { kind, piece: true, name };
  if (K.sky) skyOn(m, K.sky);
  parent.add(m); return m;
}

/**
 * A trim that glows: an unlit box brighter than white in its own colour, so the renderer's bloom spreads it
 * (the reference's gems and trims: 0.7-0.85 bright at the core, still coloured, 2-4 times the surface round them).
 * strength 1.3 of a saturated colour (GLOW: an azure with no red and a third of its green): its brightest channel is over
 * every look's bloom threshold (0.86-1.05, in linear light) and its face keeps a colour through the tone curve: it
 * reads 0.60-0.67 bright at saturation 0.60-0.79, an amber (#ff9a1a at 1.5) 0.74-0.76 at 0.74-0.82. A cyan with a
 * fifth of red in it (#39d1cb at 1.5) looked pale on the stills: green and blue both near full are nearly white to
 * the tone curve.
 */
export function glowTrim(parent, size, at, colour = GLOW, { strength = 1.3, name = 'trim', rot } = {}) {
  const m = new T.Mesh(new T.BoxGeometry(...size), new T.MeshBasicMaterial({ color: new T.Color(colour).multiplyScalar(strength) }));
  m.position.set(...at); if (rot) m.rotation.set(...rot); m.name = name;
  m.userData.surface = { kind: 'glow', name, colour, strength };
  parent.add(m); return m;
}

// ------------------------------------------------------------------ pieces for a figure (ironFigure.js makeFigure)
const headOf = f => f.spec?.head?.size ?? [.5, .5, .5];
const armOf = f => f.spec?.arm?.size ?? [.23, .75, .23];
const torsoOf = f => f.spec?.torso?.size ?? [.5, .75, .3];

/**
 * A helmet with thickness: a dark shell 7% of the head's width off the skull (a crown, and a back and sides that come
 * down to the jaw, so no skin shows under it from behind), cheek guards and a crest in the middle steel, one light
 * brow plate raised a further 5% that ends above the brows, and a gem that glows.
 *   base, mid, plateC   the three steels; off (0.035); skirt (0.72): how far down the head the back and sides come;
 *   crest: true; horns: false (two light points over the brow: with them and a short skirt the helmet read as a crown);
 *   nose: false (a nose guard hides the mouth's corners: use it for soldiers of a rank, not for a face that acts);
 *   glow: a colour, or null; brow (0.1): how far down the face the front comes, in blocks (the acting face's brows
 *   start 0.14 down)
 */
export function helmet(f, { base = STEEL.base, mid = STEEL.mid, plateC = STEEL.plate, off = .035, crest = true, nose = false, horns = false, glow = GLOW, brow = .1, skirt = .72, seed = 3 } = {}) {
  const [hw, hh, hd] = headOf(f), H = f.head, g = new T.Group(); g.name = 'helmet'; H.add(g);
  const P = (size, at, o = {}) => plate(g, size, at, { kind: 'steel', colour: base, seed, ...o });
  P([hw + 2 * off, brow + off, hd + 2 * off], [0, hh - brow / 2 + off / 2, 0], { name: 'helmet crown' });
  const sk = hh * skirt, sy = hh - brow - sk / 2 + .004;
  P([hw + 2 * off - .03, sk, .04], [0, sy, hd / 2 + off - .024], { name: 'helmet back', seed: seed + 1 });
  for (const s of [-1, 1]) {
    P([.04, sk, hd * .62], [s * (hw / 2 + off - .024), sy, hd * .19 + .005], { name: 'helmet side', seed: seed + 2 });
    P([.04, hh * .36, hd * .2], [s * (hw / 2 + off - .022), hh - brow - hh * .18 + .004, -hd * .22], { name: 'helmet cheek', seed: seed + 3, colour: mid });
  }
  // the raised brow plate and its two horns: light steel on dark, each a box of its own with a lit top
  const zf = -(hd / 2 + off + .012);
  P([hw * .72, brow * .62, .03], [0, hh - brow * .44, zf], { name: 'helmet brow', colour: plateC, seed: seed + 4 });
  if (horns) for (const s of [-1, 1]) P([hw * .2, brow * .5 + .05, .03], [s * (hw / 2 + off - hw * .1), hh + .012, zf - .008], { name: 'helmet horn', colour: plateC, seed: seed + 5 });
  if (crest) P([.075, .06, hd + 2 * off + .03], [0, hh + off + .028, 0], { name: 'helmet crest', colour: mid, seed: seed + 6 });
  if (nose) P([.056, hh * .34, .026], [0, hh - brow - hh * .15, -(hd / 2 + .02)], { name: 'helmet nose', colour: plateC, seed: seed + 7, bevel: .008 });
  if (glow) { // a gem sits in a dark setting, as the reference's trims sit on navy (there 1.85-4 times their surface)
    P([.1, .078, .02], [0, hh - brow * .44, zf - .023], { name: 'helmet gem setting', colour: STEEL.dark, seed: seed + 8, bevel: .007 });
    glowTrim(g, [.062, .046, .014], [0, hh - brow * .44, zf - .038], glow, { name: 'helmet gem' });
  }
  f.props ??= {}; f.props.helmet = g; return g;
}

/** Pauldrons: on each shoulder a plate of the middle steel 17% of the arm's width proud, a light raised rim on it, a
 *  darker lame under it, and (glow) a glowing band across the lame's front and round its outer side (the reference's
 *  band crosses the pad's front: 140 x 80 px in shot 11; round 01's was a sliver on the side). k scales them. */
export function pauldrons(f, { base = STEEL.base, mid = STEEL.mid, plateC = STEEL.plate, glow = GLOW, k = 1, seed = 5 } = {}) {
  const [aw, , ad] = armOf(f), out = [];
  for (const [s, arm] of [[-1, f.armL], [1, f.armR]]) {
    const g = new T.Group(); g.name = 'pauldron'; arm.add(g);
    const w = (aw + .07) * k, d = (ad + .08) * k;
    plate(g, [w, .15 * k, d], [s * .01, .03, 0], { colour: mid, seed, name: 'pauldron plate' });
    plate(g, [w * .7, .05 * k, d * .72], [s * .01, .03 + .095 * k, 0], { colour: plateC, seed: seed + 1, name: 'pauldron rim' });
    plate(g, [w - .034, .1 * k, d - .034], [s * .01, .03 - .115 * k, 0], { colour: base, seed: seed + 2, name: 'pauldron lame' });
    if (glow) { // on the dark lame: across its front, and round its outer side
      const ty = .03 - .125 * k, lw = w - .034, ld = d - .034;
      glowTrim(g, [lw - .03, .035 * k, .014], [s * .01, ty, -(ld / 2 + .005)], glow, { name: 'pauldron trim' });
      glowTrim(g, [.014, .035 * k, ld - .03], [s * (.01 + lw / 2 + .005), ty, 0], glow, { name: 'pauldron trim side' });
    }
    out.push(g);
  }
  return out;
}

/** A cuff over each wrist, 10% of the arm's width proud, with a raised band at its top. It covers the 2 cm in which
 *  the rig's hand sits inside the arm's end (two colours there flickered: facial-acting round 02). */
export function cuffs(f, { colour = STEEL.base, band = STEEL.mid, kind = 'steel', glow = null, seed = 9 } = {}) {
  const [aw, , ad] = armOf(f), below = f.armLen * (1 - f.armJoint), out = [];
  for (const fore of [f.foreL, f.foreR]) {
    const g = new T.Group(); g.name = 'cuff'; fore.add(g);
    plate(g, [aw + .046, .17, ad + .046], [0, -below + .055, 0], { kind, colour, seed, name: 'cuff' });
    plate(g, [aw + .076, .04, ad + .076], [0, -below + .125, 0], { kind, colour: band, seed: seed + 1, name: 'cuff band', bevel: .01 });
    if (glow) glowTrim(g, [aw + .05, .018, ad + .05], [0, -below + .03, 0], glow, { name: 'cuff trim' });
    out.push(g);
  }
  return out;
}

/** A breastplate on the chest bone: a dark shell 5% of the chest's width proud, a raised plate of the middle steel on
 *  its front, one light boss on that, a collar, and (glow) a gem at the breast. */
export function breastplate(f, { base = STEEL.base, mid = STEEL.mid, plateC = STEEL.plate, glow = GLOW, seed = 11 } = {}) {
  const [w, th, d] = torsoOf(f), waist = th * (f.spec?.torso?.waist ?? .35), top = th - waist, g = new T.Group(); g.name = 'breastplate'; f.chest.add(g);
  const hgt = top - .05, y = .03 + hgt / 2, zf = -(d / 2 + .032);
  plate(g, [w + .064, hgt, d + .064], [0, y, 0], { colour: base, seed, name: 'breast shell' });
  plate(g, [w * .62, hgt * .62, .03], [0, y + hgt * .1, zf - .012], { colour: mid, seed: seed + 1, name: 'breast plate' });
  plate(g, [w * .36, hgt * .3, .026], [0, y + hgt * .16, zf - .036], { colour: plateC, seed: seed + 2, name: 'breast boss', bevel: .01 });
  plate(g, [w * .78, .055, d + .1], [0, top + .005, 0], { colour: mid, seed: seed + 3, name: 'collar' });
  if (glow) {
    plate(g, [.11, .11, .02], [0, y + hgt * .16, zf - .057], { colour: STEEL.dark, seed: seed + 4, name: 'breast gem setting', bevel: .007 });
    glowTrim(g, [.07, .07, .014], [0, y + hgt * .16, zf - .072], glow, { name: 'breast gem' });
  }
  return g;
}

/** A belt on the pelvis with a bevelled buckle. */
export function belt(f, { colour = '#5a3a26', buckle = GOLD.base, seed = 13 } = {}) {
  const [w, th, d] = torsoOf(f), waist = th * (f.spec?.torso?.waist ?? .35), g = new T.Group(); g.name = 'belt'; f.pelvis.add(g);
  plate(g, [w + .072, .075, d + .072], [0, waist - .07, 0], { kind: 'leather', colour, seed, name: 'belt', bevel: .008 });
  plate(g, [.11, .1, .03], [0, waist - .07, -(d / 2 + .044)], { kind: 'gold', colour: buckle, seed: seed + 1, name: 'buckle', bevel: .01 });
  return g;
}

/**
 * Hair with thickness, 2.5 cm (5% of the head) proud of the skull: a crown, a back and two sides that end at one
 * length, each a clean mosaic. The crown's front edge is `crown` blocks down the face (0.09: the acting face's brows
 * rise to 0.14 and stay on skin). Generalised from the facial-acting test's cast (FACIAL_ACTING.md limit 10): it
 * works on any figure with a box head.
 */
export function hairShell(f, colour, { crown = .09, len = .5, seed = 3, off = .025 } = {}) {
  const [hw, hh, hd] = headOf(f), g = new T.Group(); g.name = 'hair'; f.head.add(g);
  const P = (size, at, s, name) => plate(g, size, at, { kind: 'hair', colour, seed: seed + s, name, bevel: 0, mirror: false });
  P([hw + 2 * off, crown + off, hd + 2 * off], [0, hh - crown / 2 + off / 2, 0], 0, 'hair crown');
  const y = hh - crown - hh * len / 2 + .01;
  P([hw + 2 * off - .004, hh * len, .05], [0, y, hd / 2 - .001], 2, 'hair back');
  for (const s of [-1, 1]) P([.055, hh * len, hd + .009], [s * (hw / 2 - .0035), y, 0], 3 + s, 'hair side'); // 1 mm in front of the face's skin plane (facialActingCast.js: at 2.5 mm the step's wall took the key as a pale line)
  f.props ??= {}; f.props.hair = g; return g;
}

/**
 * Hair painted on the head's own box, as the game's head has it: the top and the back all hair; each side hair from
 * the top down `len` of the head's height (0.55 or more: long hair, the whole side to the jaw) and over its back `back`
 * share the whole way down. Paint only: the box stays one box and its outline is the face's (FACIAL_ACTING.md section
 * 2b, "One head, one box"; the user, 2026-12-04, on side hair built as boxes that ended beside a queen's mouth: "let's
 * make sure we don't make the head using more than one piece"). hairShell above builds hair as four boxes round the
 * head, a head of five pieces: it stays for the films made with it, and new work paints. Each face is a clean mosaic
 * of the surface's pixel, hair in the hair kind's tones and skin (`skin`: the face's own base tone) in the skin's, and
 * is marked with its kind, so surfaceFigure keeps a grey or white head as hair (it read the kit's grey on Old Pell's
 * head as pale cloth: build-critic round 01, cast-04). Needs a DOM canvas; returns the box, or null without one.
 */
export function hairOnBox(f, colour, { len = .3, back = .4, seed = 3, skin = f.userData?.kit?.skin ?? '#c98f66', pixel = SURFACE_PIXEL } = {}) {
  const box = f.skull, mats = box && [].concat(box.material);
  if (!box || mats.length !== 6 || typeof document === 'undefined') return null;
  const [hw, hh, hd] = headOf(f), rows = cellsFor(hh, pixel), sc = cellsFor(hd, pixel), nb = Math.round(sc * back);
  const down = len >= .55 ? rows : Math.max(Math.round(rows * .25), Math.round(rows * len));
  const hair = (c, r, s) => mosaicTones(colour, c, r, { kind: 'hair', seed: seed + s });
  // a side's back is at u 0 on the +x face and at u 1 on the -x face (BoxGeometry; ironFigure.js boxMaterials' order)
  const side = (s, backAt1) => { const h = hair(sc, rows, s), k = mosaicTones(skin, sc, rows, { kind: 'skin', seed: seed + s + 5 }); return h.map((row, y) => row.map((v, x) => (y < down || (backAt1 ? x >= sc - nb : x < nb) ? v : k[y][x]))); };
  const paint = (i, grid, kind) => { const m = mats[i]; m.map?.dispose(); m.map = textureOf(canvasOf(grid[0].length, grid.length, grid)); m.color?.set('#ffffff'); m.userData.surface = kind; m.needsUpdate = true; };
  const sideKind = down >= rows * .55 ? 'hair' : 'skin';
  paint(0, side(1, false), sideKind); paint(1, side(2, true), sideKind);
  paint(2, hair(cellsFor(hw, pixel), sc, 3), 'hair'); paint(4, hair(cellsFor(hw, pixel), rows, 4), 'hair');
  f.userData.hairOnBox = { colour, len, rows: down };
  return box;
}

/** A circlet: a gold band round the hair with a gem that glows at the brow, set in dark bronze. */
export function circlet(f, { colour = GOLD.base, gem = GLOW, y = null, seed = 15 } = {}) {
  const [hw, hh, hd] = headOf(f), g = new T.Group(); g.name = 'circlet'; f.head.add(g);
  plate(g, [hw + .09, .045, hd + .09], [0, y ?? hh - .045, 0], { kind: 'gold', colour, seed, name: 'circlet', bevel: .01 });
  plate(g, [.1, .085, .03], [0, (y ?? hh - .045) + .012, -(hd / 2 + .052)], { kind: 'gold', colour: gem ? tone(colour, .36, 'gold') : colour, seed: seed + 1, name: 'circlet boss', bevel: .01 }); // dark bronze under a gem: a glow is read against its setting
  if (gem) glowTrim(g, [.05, .05, .014], [0, (y ?? hh - .045) + .012, -(hd / 2 + .072)], gem, { name: 'circlet gem' });
  return g;
}

/**
 * A hood with thickness: cloth 4 cm (8% of the head) off the skull over the crown, the sides and the back, and a brow
 * strip that is wider than the head (0.515: at the head's own 0.5 its ends lay flush with the head's sides and
 * tripped check-film-outfits.mjs by rounding; BODY_ACTING.md limit 12), with an `edge` trim round the face.
 */
export function hood(f, colour, { edge = null, off = .04, seed = 17 } = {}) {
  const [hw, hh, hd] = headOf(f), g = new T.Group(); g.name = 'hood'; f.head.add(g);
  const P = (size, at, s, name, c = colour) => plate(g, size, at, { kind: 'cloth', colour: c, seed: seed + s, name, bevel: .012 });
  // every face in a plane of its own: two faces of one garment in one plane take turns in the depth buffer
  P([hw + 2 * off, .12, hd + 2 * off], [0, hh + .03, .02], 0, 'hood crown');
  for (const s of [-1, 1]) P([.06, hh + .05, hd + 2 * off - .012], [s * (hw / 2 + off - .036), hh / 2 + .02, .02], 1, 'hood side');
  P([hw + 2 * off - .03, hh + .038, .06], [0, hh / 2 + .022, hd / 2 + off + .02 - .042], 2, 'hood back');
  P([hw + .015, .08, .056], [0, hh - .02, -(hd / 2 + .022)], 3, 'hood brow');
  if (edge) {
    P([hw + 2 * off + .03, .07, .07], [0, hh + .03, -(hd / 2 + .025)], 4, 'hood edge', edge);
    for (const s of [-1, 1]) P([.07, hh, .058], [s * (hw / 2 + off), hh / 2, -(hd / 2 + .025)], 5, 'hood edge', edge);
  }
  f.props ??= {}; f.props.hood = g; return g;
}

// ------------------------------------------------------------------ a whole figure
const _c = new T.Color();
/** The kind of a material that nobody marked: by its metal, its colour and where it is. */
/** A material's own colour as it is seen, [r, g, b] 0-255: the mean of its painted picture, or its plain colour. */
function meanColourOf(m) {
  const img = m.map?.image;
  if (img?.getContext) { const d = img.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, img.width, img.height).data; let r = 0, g = 0, b = 0, n = 0; for (let i = 0; i < d.length; i += 16) { r += d[i]; g += d[i + 1]; b += d[i + 2]; n++; } return [r / n, g / n, b / n]; }
  if (m.color) { const h = _c.copy(m.color).getHex(T.SRGBColorSpace); return [h >> 16, h >> 8 & 255, h & 255]; }
  return [128, 128, 128];
}
function kindOf(m, onHead, skin) {
  if (m.userData.surface) return m.userData.surface;
  const c = meanColourOf(m);
  const mx = Math.max(...c), mn = Math.min(...c), sat = mx ? (mx - mn) / mx : 0;
  if (m.metalness >= .5) return c[0] > c[2] * 1.15 && sat > .18 ? 'gold' : 'steel';
  if (skin) { const s = rgbOf(skin), q = (a, b) => Math.abs(a[0] / (a[0] + a[1] + a[2] + 1) - b[0] / (b[0] + b[1] + b[2] + 1)); if (q(c, s) < .035 && Math.abs(lumaOf(c) - lumaOf(s)) < .16) return 'skin'; }
  if (onHead && lumaOf(c) < .3) return 'hair';
  return 'cloth';
}
/** The median difference between neighbouring pixels of a grid, as a share of the brighter. */
export function gridStep(grid) {
  const st = [];
  for (let y = 0; y < grid.length; y++) for (let x = 0; x < grid[y].length; x++) { const a = lumaOf(grid[y][x]); for (const q of [grid[y][x + 1], grid[y + 1]?.[x]]) if (q) { const b = lumaOf(q); st.push(Math.abs(a - b) / Math.max(.02, a, b)); } }
  st.sort((p, q) => p - q); return st.length ? st[st.length >> 1] : 0;
}
/** A mesh of the acting face (cineFaceAct.js names its pieces 'face:...') or a face's painted plane: the face skill's, not this one's. */
export const isFacePiece = o => /^face:/.test(o.name ?? '') || o.geometry?.type === 'PlaneGeometry';
const faceDims = (geo, i) => { const p = geo.parameters; if (!p?.width) return null; return i < 2 ? [p.depth, p.height] : i < 4 ? [p.width, p.depth] : [p.width, p.height]; };

/**
 * Clean a painted plane (a face's skin plane: cineFaceAct.js replacePaintedFace) in place: its picture is read on a
 * grid of cols x rows pixels and every pixel of the surface's own colour is given a tone of the kind's ramp, the same
 * on both halves; marks (hair rows, a beard) are kept. FACIAL_ACTING.md limit 2: painted skin was nearly one tone.
 */
export function retonePlane(mesh, cols, rows, opts = {}) {
  const m = [].concat(mesh.material)[0], img = m?.map?.image; if (!img?.getContext) return false;
  const ctx = img.getContext('2d', { willReadFrequently: true }), d = ctx.getImageData(0, 0, img.width, img.height).data, grid = [];
  for (let y = 0; y < rows; y++) { grid.push([]); for (let x = 0; x < cols; x++) { const u = Math.min(img.width - 1, Math.floor((x + .5) * img.width / cols)), v = Math.min(img.height - 1, Math.floor((y + .5) * img.height / rows)), k = (v * img.width + u) * 4; grid[y][x] = hexOf([d[k], d[k + 1], d[k + 2]]); } }
  const out = retoneGrid(grid, { kind: 'skin', mirror: true, face: true, ...opts });
  ctx.imageSmoothingEnabled = false;
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { ctx.fillStyle = out[y][x]; ctx.fillRect(Math.round(x * img.width / cols), Math.round(y * img.height / rows), Math.ceil(img.width / cols), Math.ceil(img.height / rows)); }
  m.map.needsUpdate = true; mesh.userData.surface = { kind: 'skin', name: 'face skin' };
  return true;
}

/**
 * The floor of a figure's materials: a faint light of their own **in their own colour**, so the shade side of dark
 * hair and cloth stops at about 0.05-0.07 on screen instead of 0.00 (the reference's darkest 5%: 0.05-0.13) and is
 * still brown, plum or navy there (the reference's shaded skin (107,51,37), its brow (40,20,18): saturation 0.4-0.9).
 * Round 01's floor was one cool grey added to everything: brown hair went to a navy slab (30,30,41), shaded skin to
 * grey (saturation 0.17 against 0.42 without it), a grey hood to navy (F4).
 *   a painted material   an emissive picture made from its own: every pixel its own hue at the floor's brightness
 *                        (a pale pixel a little over it, so the mosaic's steps are still there in shade), cooled a little
 *   a plain colour       that colour at the floor's brightness, cooled a little
 * FLOOR is the floor's own brightness (0.12 as a colour; on screen the shade side then stops at about 0.6 of it: at
 * 0.085 dark hair's darkest 5% read 0.045-0.060 and a knight's dark cloth 0.037, under the check's 0.04; the
 * reference's darkest 5% is 0.046-0.13). FLOOR_LIGHT is kept for callers that pass a colour of their own.
 */
export const FLOOR = .12;
export const FLOOR_LIGHT = '#20242f';
/** The floor colour of one colour: its own hue at brightness `level`, cooled a little; a pale colour a little over it. */
export function floorColour(c, level = FLOOR) {
  const rgb = typeof c === 'string' ? rgbOf(c) : c, l = Math.max(.02, lumaOf(rgb)), k = Math.min(1, level / l) ** .85;
  return [Math.min(255, rgb[0] * k * .98), Math.min(255, rgb[1] * k), Math.min(255, rgb[2] * k * 1.05)]; // cooled a twentieth: a tenth turned a grey hood navy
}
/** The emissive picture of a painted one (see floorMaterials): a canvas of the same size, or null without a DOM. */
function floorCanvas(img, level, into = null) {
  if (!img?.getContext || typeof document === 'undefined') return null;
  const W = img.width, H = img.height, d = img.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, W, H).data;
  const cv = into ?? document.createElement('canvas'); if (cv.width !== W) cv.width = W; if (cv.height !== H) cv.height = H;
  const ctx = cv.getContext('2d');
  if (ctx.createImageData && ctx.putImageData) {
    const out = ctx.createImageData(W, H), o = out.data, known = new Map(); // (a picture has a few dozen colours: each one's floor is worked out once)
    for (let i = 0; i < d.length; i += 4) { const k = (d[i] << 16) | (d[i + 1] << 8) | d[i + 2]; let f = known.get(k); if (!f) known.set(k, f = floorColour([d[i], d[i + 1], d[i + 2]], level)); o[i] = f[0]; o[i + 1] = f[1]; o[i + 2] = f[2]; o[i + 3] = 255; }
    ctx.putImageData(out, 0, 0);
  } else { // a canvas with no putImageData (the unit tests'): runs of one colour as rectangles
    for (let y = 0; y < H; y++) for (let x = 0; x < W;) { const i = (y * W + x) * 4; let e = x + 1; while (e < W && d[(y * W + e) * 4] === d[i] && d[(y * W + e) * 4 + 1] === d[i + 1] && d[(y * W + e) * 4 + 2] === d[i + 2]) e++; ctx.fillStyle = hexOf(floorColour([d[i], d[i + 1], d[i + 2]], level)); ctx.fillRect(x, y, e - x, 1); x = e; }
  }
  return cv;
}
export function floorMaterials(roots, { color = null, level = FLOOR, intensity = 1, skip = null } = {}) {
  let n = 0;
  for (const root of [].concat(roots)) root?.traverse?.(o => {
    if (skip?.(o)) return;
    for (const m of [].concat(o.material ?? [])) {
      if (!m?.isMeshStandardMaterial || m.emissiveMap || m.userData.surfaceFloor || (m.emissive && m.emissive.getHex() !== 0)) continue;
      const cv = color ? null : floorCanvas(m.map?.image, level);
      if (cv) { const t = new T.CanvasTexture(cv); t.magFilter = T.NearestFilter; t.minFilter = T.LinearMipmapLinearFilter; t.colorSpace = T.SRGBColorSpace; t.flipY = m.map.flipY; t.wrapS = m.map.wrapS; t.wrapT = m.map.wrapT; t.repeat.copy(m.map.repeat); t.offset.copy(m.map.offset); m.emissiveMap = t; m.emissive.set(0xffffff); m.needsUpdate = true; }
      else m.emissive.set(color ?? hexOf(floorColour(meanColourOf(m), level)));
      m.emissiveIntensity = intensity; m.userData.surfaceFloor = true; n++;
    }
  });
  return n;
}

/** The plane an acting face's skin is painted on (cineFaceAct.js replacePaintedFace makes it and hands it back as
 *  `skinPlane`): fig.userData.skinPlane when the film set it, else found on the head. null for a figure whose face is
 *  the cast kit's painted one. */
export function skinPlaneOf(fig) {
  if (fig.userData?.skinPlane) return fig.userData.skinPlane;
  if (!fig.face?.acting || !fig.head) return null;
  return fig.head.children.find(o => o.isMesh && o.geometry?.type === 'PlaneGeometry' && o !== fig.face.plane && o.visible !== false && !/^face:/.test(o.name ?? '') && [].concat(o.material)[0]?.map?.image?.getContext) ?? null;
}
/** The cast kit's painted face (ironFigure.js paintedFace: skin, eyes, brows and mouth on one plane, redrawn at every
 *  change of expression), when that is the face the figure shows. */
export const kitFaceOf = fig => (fig.face?.plane && !fig.face.acting && fig.face.plane.visible !== false && typeof fig.face.set === 'function' ? fig.face.plane : null);
/**
 * Clean the cast kit's painted face and keep it clean: the kit paints skin as noise on a grid twice as fine as the
 * figure's pixel (16 x 20 on a head of 8 x 10), and redraws it whenever the expression changes. After every redraw the
 * skin's pixels are put on the head's designed tones (faceTones) and the eyes, brows, mouth, beard, wrinkles and scars
 * are left exactly as painted. The face keeps its floor too. Returns true when the figure has such a face.
 */
function cleanKitFace(fig, { skin = null, pixel = SURFACE_PIXEL, floor = true, plane = kitFaceOf(fig) } = {}) {
  if (!plane || fig.face.surfaceClean) return !!plane;
  const m = [].concat(plane.material)[0], img = m?.map?.image; if (!img?.getContext || typeof document === 'undefined') return false;
  const [hw, hh] = headOf(fig), cols = cellsFor(hw, pixel), rows = cellsFor(hh, pixel), fc = cols * 2, fr = rows * 2, face = fig.face, base = face.set.bind(face);
  let tones = null, isSkin = null, seen = -1, floorTex = null;
  // (an expression's cleaned picture and floor are kept, 16 a face: a blink that comes round again puts the pixels back)
  const kept = new Map(), keyOf = e => { let k = ''; for (const n of Object.keys(e).sort()) { const v = e[n]; k += n + ':' + (typeof v === 'number' ? Math.round(v * 20) : String(v)) + ','; } return k; };
  const clean = (e = null) => {
    if (m.map.version === seen) return;
    const ctx = img.getContext('2d', { willReadFrequently: true }), W = img.width, H = img.height;
    const key = e && ctx.putImageData ? keyOf(e) : null, hit = key !== null ? kept.get(key) : null;
    if (hit) {
      ctx.putImageData(hit.map, 0, 0);
      if (hit.floor && floorTex) { floorTex.image.getContext('2d').putImageData(hit.floor, 0, 0); floorTex.needsUpdate = true; }
      m.map.needsUpdate = true; seen = m.map.version; return;
    }
    const d = ctx.getImageData(0, 0, W, H).data, cells = [];
    for (let y = 0; y < fr; y++) for (let x = 0; x < fc; x++) { const u = Math.min(W - 1, Math.floor((x + .5) * W / fc)), v = Math.min(H - 1, Math.floor((y + .5) * H / fr)), k = (v * W + u) * 4; cells.push([d[k], d[k + 1], d[k + 2]]); }
    if (!tones) { const main = skin ? rgbOf(skin) : commonColour(cells); tones = faceTones(hexOf(main), cols, rows, { nose: !fig.props?.nose }); isSkin = sameSurface(main, .16); }
    ctx.imageSmoothingEnabled = false;
    for (let y = 0; y < fr; y++) for (let x = 0; x < fc; x++) { if (!isSkin(cells[y * fc + x])) continue; ctx.fillStyle = tones[y >> 1][x >> 1]; ctx.fillRect(Math.round(x * W / fc), Math.round(y * H / fr), Math.ceil(W / fc), Math.ceil(H / fr)); }
    if (floor && !m.userData.glowFace) {
      const cv = floorCanvas(img, FLOOR, floorTex?.image ?? null);
      if (cv && !floorTex && !m.emissiveMap) { floorTex = new T.CanvasTexture(cv); floorTex.magFilter = T.NearestFilter; floorTex.colorSpace = T.SRGBColorSpace; floorTex.flipY = m.map.flipY; m.emissiveMap = floorTex; m.emissive.set(0xffffff); m.emissiveIntensity = 1; m.userData.surfaceFloor = true; m.needsUpdate = true; }
      else if (floorTex) floorTex.needsUpdate = true;
    }
    m.map.needsUpdate = true; seen = m.map.version;
    if (key !== null && tones) {
      if (kept.size >= 16) kept.delete(kept.keys().next().value);
      const fctx = floorTex?.image?.getContext?.('2d', { willReadFrequently: true });
      kept.set(key, { map: ctx.getImageData(0, 0, W, H), floor: fctx?.getImageData ? fctx.getImageData(0, 0, W, H) : null });
    }
  };
  face.set = e => { base(e); clean(e ?? {}); };
  face.surfaceClean = true; plane.userData.surface = { kind: 'skin', name: 'face' };
  base({}); clean();
  return true;
}

/**
 * Surface a whole figure, once, after it is built and dressed (a cast kit's person, any makeFigure):
 *   - every painted face finer than the figure's pixel, or painted in one tone with noise, is redrawn on the figure's
 *     pixel grid as a clean mosaic of its kind: each cell takes its most common colour, contrasty marks thinner than
 *     a pixel are kept one pixel wide (a robe's edge, a cap's band), the surface gets the tones of its kind
 *   - every material gets its kind's roughness and metalness (polished kit metal is softened: no cream cards)
 *   - the cast kit's plain metal boxes (a pauldron, a helmet cap, a buckle) get cut edges that catch the light
 *     (kitEdges: false leaves them square)
 *   - plain-coloured faces darker than the floor are lifted to it
 *   - the floor: a faint light of their own colour under all of them (floor: false for the template of an army, whose
 *     merged materials get it from createSurfacedArmy)
 *   - the face: an acting face's skin plane (found by skinPlaneOf) is given the designed skin of a face (faceTones),
 *     once; the cast kit's painted face has its skin put on the same tones after every redraw, its features left
 * opts: { skin: the figure's skin colour (so its bare faces are known as skin), floor: true, regrid: true, steel:
 * a colour to repaint neutral metal with (the reference's steel is blue-grey: STEEL.plate), pixel, kitEdges: true }.
 * Returns { faces: how many were repainted, materials, face: 'acting' | 'kit' | null }. Marks the figure userData.surfaced.
 */
export function surfaceFigure(fig, { skin = null, floor = true, regrid = true, steel = null, pixel = SURFACE_PIXEL, kitEdges = true } = {}) {
  let faces = 0, materials = 0, face = null;
  skin ??= fig.userData.skin ?? null;
  // the acting face's skin plane (cineFaceAct.js replacePaintedFace): the face's designed skin on the head's own grid, once
  const plane = skinPlaneOf(fig), [phw, phh] = headOf(fig), DOM = typeof document !== 'undefined';
  if (plane) { fig.userData.skinPlane = plane; face = 'acting'; }
  // a draft (filmDraft): the cast kit's own paint, none of the repainting that is most of a film's load
  if (filmDraft()) { fig.userData.surfaced = { faces, materials, face, draft: true }; return fig.userData.surfaced; }
  if (regrid && plane && !plane.userData.surface && DOM && retonePlane(plane, cellsFor(phw, pixel), cellsFor(phh, pixel), { ...(skin ? { base: skin } : {}), seed: 7 })) faces++;
  // the cast kit's painted face: cleaned now and after every redraw
  const kitFace = !plane && regrid && DOM ? kitFaceOf(fig) : null;
  if (kitFace && cleanKitFace(fig, { skin, pixel, floor })) { faces++; face = 'kit'; }
  // the template of an army (floor: false) with an acting face: the crowd draws the kit's painted face on every copy
  // (cineCrowd.js captures it for each expression), so that face is cleaned too, though the template itself hides it
  if (plane && !floor && regrid && DOM && fig.face?.plane && typeof fig.face.set === 'function') cleanKitFace(fig, { skin, pixel, floor: false, plane: fig.face.plane });
  const head = fig.head, onHead = o => { for (let p = o; p; p = p.parent) if (p === head) return true; return false; };
  const edged = [];
  fig.traverse(o => {
    if (!o.isMesh || o.userData.surface?.kind === 'glow' || isFacePiece(o)) return;
    const mats = [].concat(o.material ?? []), piece = o.userData.surface?.piece; let metal = null;
    mats.forEach((m, i) => {
      if (!m?.isMeshStandardMaterial || m.transparent || m.alphaTest) return; // the face's own planes and pieces are the face's
      const kind = typeof m.userData.surface === 'string' ? m.userData.surface : o.userData.surface?.kind ?? kindOf(m, onHead(o), skin);
      const K = KINDS[kind] ?? KINDS.cloth;
      materials++;
      if (!piece) {
        if (K.checker) metal ??= kind;
        m.userData.surface = kind; m.roughness = Math.max(m.roughness, K.roughness - .1); m.metalness = Math.min(m.metalness, K.metalness);
        const dims = faceDims(o.geometry, i), img = m.map?.image;
        if (regrid && dims && img?.getContext && DOM) {
          const cols = cellsFor(dims[0], pixel), rows = cellsFor(dims[1], pixel), ctx = img.getContext('2d', { willReadFrequently: true });
          const { grid, clean } = regridPixels(ctx.getImageData(0, 0, img.width, img.height).data, img.width, img.height, cols, rows);
          if (clean >= .9 * cols * rows && gridStep(grid) >= .06) return; // already a clean mosaic of this size
          let out = retoneGrid(grid, { kind, seed: 31 + i * 7 + (o.id % 13), mirror: i >= 4 });
          if (steel && kind === 'steel') out = out.map(r => r.map(c => { const l = lumaOf(c), s = rgbOf(steel), ls = Math.max(.05, lumaOf(s)); return hexOf(s.map(v => v * l / ls)); }));
          m.map = textureOf(canvasOf(cols, rows, out)); m.needsUpdate = true; faces++;
        } else if (!m.map && m.color) {
          const h = _c.copy(m.color).getHex(T.SRGBColorSpace), c = hexOf([h >> 16, h >> 8 & 255, h & 255]);
          if (lumaOf(c) < PAINT_FLOOR) m.color.set(floorTone(c));
        }
      }
    });
    if (metal && kitEdges && !piece && o.geometry?.type === 'BoxGeometry' && !o.isSkinnedMesh && mats.length === 6) edged.push([o, metal]);
  });
  // a kit's plain metal box becomes a box with cut edges (the same size, the same paint), marked as a piece: the edge
  // is what makes a plate an object, and a polished square box was a card
  for (const [o, kind] of edged) {
    const q = o.geometry.parameters, min = Math.min(q.width, q.height, q.depth); if (min < .02) continue;
    const mats = [].concat(o.material), colour = hexOf(meanColourOf(mats[5] ?? mats[0]));
    o.geometry = bevelBox(q.width, q.height, q.depth, Math.min(BEVEL_MAX, BEVEL_SHARE * min));
    o.material = [...mats, surfaceMaterial(kind, tone(colour, EDGE_TONE, kind), { roughness: KINDS[kind].roughness * .9 })];
    o.userData.surface = { kind, piece: true, name: o.name || 'kit piece', kit: true };
    if (KINDS[kind].sky) skyOn(o, KINDS[kind].sky);
  }
  if (floor) floorMaterials(fig, { skip: o => isFacePiece(o) && o !== plane });
  fig.userData.surfaced = { faces, materials, face };
  return fig.userData.surfaced;
}

/**
 * An army of surfaced copies: `createModelArmy` (src/cinema/cineArmy.js, passed in so this module stays free of it)
 * is called with opts, whose `figure` must return a figure surfaced with { floor: false } (a material with a light of
 * its own cannot be merged into the crowd's atlases); the floor is then put on the crowd's own materials, and its
 * metal takes the sky (skyOn) as a cast figure's plates do.
 * **figures: [a, b, c]** in place of `figure`: one army per template, and the slots handed to draw() are dealt to them
 * in turn, so a rank is not fourteen copies of one man (the reference's night rank, shot 10: one armour in two
 * colourways, each soldier with his own height and gem). Returns { army, meshes, armies } (army.draw(list), .hide();
 * meshes: the crowd's instanced parts, marked userData.surfaceArmy).
 */
export function createSurfacedArmy(scene, createModelArmy, opts, { floor = true } = {}) {
  const before = new Set(scene.children);
  const makers = opts.figures?.length ? opts.figures : [opts.figure], k = makers.length, { figures: _f, ...rest } = opts;
  // every template is audited as it is made (the audit stands for all its copies), and one that was not surfaced is
  // remembered: the check then says so instead of judging a soldier the rank is not made of
  const templates = [], draft = filmDraft();
  if (draft) floor = false;
  const armies = makers.map(figure => createModelArmy(scene, { ...rest, n: Math.ceil(opts.n / k), figure: () => { const f = figure(), a = draft ? { pieces: [], paints: [], glows: [], darkest: 1, steelBlueOverRed: null, polished: null, surfaced: true, draft: true } : auditFigure(f); templates.push({ name: f.name || 'soldier', copies: Math.ceil(opts.n / k), surfaced: !!f.userData.surfaced, audit: a, problems: [...(f.userData.surfaced ? [] : [{ kind: 'army', problem: 'the template of this army was not surfaced (surfaceFigure(f, { floor: false }) before it is handed over)' }]), ...judgeAudit(a)] }); return f; } }));
  const meshes = scene.children.filter(o => !before.has(o) && o.isInstancedMesh);
  if (floor) floorMaterials(meshes);
  for (const m of meshes) { // the crowd's merged materials are new ones: its metal is given the sky again
    m.userData.surfaceArmy = true; m.userData.surfaceTemplates = templates;
    const mat = [].concat(m.material)[0];
    if (mat?.isMeshStandardMaterial && mat.metalness >= .3) skyOn(m, KINDS.steel.sky);
  }
  const army = k === 1 ? armies[0] : {
    kind: armies[0].kind, size: opts.n, shown: [], armies,
    // (opt-in: an entry with `template` (an index) or `key` (a man's id) keeps one template for as long as it is drawn, whatever else comes into or
    //  leaves the list; by its place in the list alone a copy changed template when a man before it came or went: the user, 2026-11-28, magic-vfx
    //  at 0:45, "this person suddenly changed outfit")
    draw(list) { army.shown = list.slice(0, opts.n); armies.forEach((a, j) => a.draw(army.shown.filter((f, i) => templateOf(f, i, k) === j))); },
    hide() { army.shown = []; for (const a of armies) a.hide(); },
  };
  return { army, meshes, armies, templates };
}
/** Which of an army's k templates draws an entry: its `template`, else a hash of its `key`, else its place in the list (as before). */
export function templateOf(f, i, k) { if (Number.isInteger(f?.template)) return ((f.template % k) + k) % k; if (f?.key !== undefined && f.key !== null) { let h = 2166136261; for (const c of String(f.key)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) % k; } return i % k; }

// ------------------------------------------------------------------ the audit (geometry and paint, no picture)
const _b = new T.Box3(), _pb = new T.Box3(), _m = new T.Matrix4();
/** The body part a piece is on: the head's skull, a limb's or the torso's cross-section, in `ref`'s frame. */
function partUnder(fig, o) {
  for (let p = o.parent; p && p !== fig; p = p.parent) {
    if (p === fig.head) { const [w, h, d] = headOf(fig); return { ref: p, name: 'head', box: new T.Box3(new T.Vector3(-w / 2, 0, -d / 2), new T.Vector3(w / 2, h, d / 2)), width: w }; }
    if (p === fig.armL || p === fig.armR || p === fig.foreL || p === fig.foreR) { const [w, , d] = armOf(fig); return { ref: p, name: 'arm', box: new T.Box3(new T.Vector3(-w / 2, -9, -d / 2), new T.Vector3(w / 2, 9, d / 2)), width: w }; }
    if (p === fig.chest || p === fig.pelvis || p === fig.torso) { const [w, , d] = torsoOf(fig); return { ref: p, name: 'torso', box: new T.Box3(new T.Vector3(-w / 2, -9, -d / 2), new T.Vector3(w / 2, 9, d / 2)), width: w }; }
    if (p === fig.legL || p === fig.legR || p === fig.shinL || p === fig.shinR) { const [w, , d] = fig.spec?.leg?.size ?? [.24, .75, .24]; return { ref: p, name: 'leg', box: new T.Box3(new T.Vector3(-w / 2, -9, -d / 2), new T.Vector3(w / 2, 9, d / 2)), width: w }; }
  }
  return null;
}
/**
 * What a figure's surfaces are, read from its meshes (no picture needed):
 *   pieces     [{ name, kind, part, thickness, bevel }] every mesh that sits on a body part and reaches outside it:
 *              thickness is how far it stands off the part (sideways or forward), as a share of the part's width;
 *              bevel: its cut edge in blocks (0: a plain box)
 *   paints     [{ kind, name, finest }] every painted face: `finest` is its smallest painted pixel in blocks (a clean
 *              figure: 1/16; a 16 x 16 block texture on an arm: 1/70)
 *   glows      how many trims glow; darkest: the darkest painted tone's brightness; steel: its lit paint's blue / red
 */
export function auditFigure(fig) {
  fig.updateMatrixWorld(true);
  const pieces = [], paints = [], steels = []; let glows = 0, darkest = 1, polished = null;
  // what is not drawn is not judged (a crown kept for a later scene, a sword not yet drawn), and what a hand holds or
  // an arm carries is a prop, not clothing: round 01's audit called a shield "63% of its arm off the body"
  const hidden = o => { for (let q = o; q && q !== fig.parent; q = q.parent) if (q.visible === false) return true; return false; };
  const held = o => { for (let q = o; q && q !== fig; q = q.parent) if (q === fig.handL || q === fig.handR || q === fig.props?.shield || q.userData?.held) return true; return false; };
  const kitFace = kitFaceOf(fig);
  fig.traverse(o => {
    if (!o.isMesh || hidden(o) || held(o)) return;
    if (o === kitFace) { // the kit's painted face is the head's skin as the lens sees it: its paint is judged
      const img = [].concat(o.material)[0]?.map?.image, w = o.geometry?.parameters?.width ?? headOf(fig)[0];
      if (img?.getContext) {
        const d = img.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, img.width, img.height).data, runs = new Map();
        for (const fy of [.12, .62, .92]) { const y = Math.floor(img.height * fy); let len = 1; for (let x = 1; x <= img.width; x++) { const k = (y * img.width + x) * 4, j = k - 4; if (x < img.width && d[k] === d[j] && d[k + 1] === d[j + 1] && d[k + 2] === d[j + 2]) len++; else { runs.set(len, (runs.get(len) ?? 0) + len); len = 1; } } }
        const common = [...runs.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? img.width;
        paints.push({ kind: 'skin', name: 'face', finest: +(common / img.width * w).toFixed(4), luma: 0 });
      }
      return;
    }
    if (isFacePiece(o)) return;
    if (o.userData.surface?.kind === 'glow' || (o.material?.isMeshBasicMaterial && Math.max(o.material.color.r, o.material.color.g, o.material.color.b) > 1.05)) { glows++; return; }
    const under = partUnder(fig, o), geo = o.geometry;
    if (under && geo && o !== fig.skull && !o.isSkinnedMesh && !o.material?.transparent) {
      geo.boundingBox ?? geo.computeBoundingBox();
      _m.copy(under.ref.matrixWorld).invert().multiply(o.matrixWorld); _b.copy(geo.boundingBox).applyMatrix4(_m); _pb.copy(under.box);
      const side = Math.max(_b.max.x - _pb.max.x, _pb.min.x - _b.min.x, _b.max.z - _pb.max.z, _pb.min.z - _b.min.z), out = Math.max(side, under.name === 'head' ? _b.max.y - _pb.max.y : -1);
      const m0 = [].concat(o.material ?? [])[0], k0 = o.userData.surface?.kind ?? (typeof m0?.userData.surface === 'string' ? m0.userData.surface : m0?.metalness >= .5 ? 'steel' : null);
      const box = geo.userData?.box ?? (geo.parameters?.width ? [geo.parameters.width, geo.parameters.height, geo.parameters.depth] : null);
      if (out > .002) pieces.push({ name: o.name || o.userData.surface?.name || 'piece', kind: k0, part: under.name, thickness: +(out / under.width).toFixed(3), side: +(Math.max(0, side) / under.width).toFixed(3), kit: !!o.userData.surface?.kit, bevel: +(geo.userData?.bevel ?? 0).toFixed(4), thin: box ? +Math.min(...box).toFixed(3) : null });
    }
    [].concat(o.material ?? []).forEach((m, i) => {
      if (!m?.isMeshStandardMaterial || m.transparent || m.alphaTest) return;
      const kind = typeof m.userData.surface === 'string' ? m.userData.surface : o.userData.surface?.kind ?? null, img = m.map?.image;
      if ((kind === 'steel' || kind === 'gold' || m.metalness >= .5) && (m.metalness > POLISH.metalness || m.roughness < POLISH.roughness)) polished ??= { name: o.name || o.userData.surface?.name || 'part', metalness: +m.metalness.toFixed(2), roughness: +m.roughness.toFixed(2) };
      const dims = geo?.userData?.box ? (i < 2 ? [geo.userData.box[2], geo.userData.box[1]] : i < 4 ? [geo.userData.box[0], geo.userData.box[2]] : i < 6 ? [geo.userData.box[0], geo.userData.box[1]] : null) : faceDims(geo, i);
      if (img?.getContext && dims && dims[0] > SURFACE_PIXEL * 1.01) { // a face thinner than one pixel is one pixel
        const d = img.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, img.width, img.height).data;
        // the smallest painted pixel: the shortest run of one colour along the middle rows, most common length
        const runs = new Map(); let lum = 0, n = 0, r = 0, b = 0;
        for (const fy of [.3, .5, .7]) { const y = Math.floor(img.height * fy); let len = 1; for (let x = 1; x <= img.width; x++) { const k = (y * img.width + x) * 4, j = k - 4; if (x < img.width && d[k] === d[j] && d[k + 1] === d[j + 1] && d[k + 2] === d[j + 2]) len++; else { runs.set(len, (runs.get(len) ?? 0) + len); len = 1; } } }
        for (let k = 0; k < d.length; k += 4) { const l = lumaOf([d[k], d[k + 1], d[k + 2]]); lum += l; n++; r += d[k]; b += d[k + 2]; if (l < darkest) darkest = l; }
        const common = [...runs.entries()].sort((p, q) => q[1] - p[1])[0]?.[0] ?? img.width;
        paints.push({ kind, name: o.name || 'part', finest: +(common / img.width * dims[0]).toFixed(4), luma: +(lum / n).toFixed(3) });
        if (kind === 'steel') steels.push(b / Math.max(1, r));
      } else if (m.color && !m.map) {
        const h = _c.copy(m.color).getHex(T.SRGBColorSpace), c = [h >> 16, h >> 8 & 255, h & 255]; darkest = Math.min(darkest, lumaOf(c));
        if (kind === 'steel') steels.push(c[2] / Math.max(1, c[0]));
      }
    });
  });
  return { pieces, paints, glows, darkest: +darkest.toFixed(3), steelBlueOverRed: steels.length ? +(steels.reduce((s, v) => s + v, 0) / steels.length).toFixed(2) : null, polished, surfaced: !!fig.userData.surfaced };
}
/** Metal more polished than this is a mirror: a cream card under a rim (CINEMATIC_LOOK.md limit 9), cobalt under a
 *  clear sky (the critic's mutation: metal 0.9, rough 0.2 turned plates to (63,82,171)). */
export const POLISH = { metalness: .65, roughness: .3 };

/** The audit's limits (the reference's: REFERENCE.md), and what breaks them: [{ kind, problem }]. */
export const AUDIT_LIMITS = { finestMin: 1 / 24, thicknessMin: .06, thicknessMax: .26, bevelMin: .006, darkestMin: .075, steelBlueOverRed: 1.08 };
export function judgeAudit(a, L = AUDIT_LIMITS) {
  const out = [], add = (kind, problem) => out.push({ kind, problem });
  const fine = a.paints.filter(p => p.finest < L.finestMin);
  if (fine.length) add('noise', `${fine.length} painted face(s) finer than the figure's pixel (1/16 block): ${[...new Set(fine.map(p => `${p.name} 1/${Math.round(1 / p.finest)}`))].slice(0, 6).join(', ')}`);
  const armour = a.pieces.filter(p => p.kind === 'steel' || p.kind === 'gold');
  // a cast-kit figure's own metal piece, after the one call (surfaceFigure marks it): its size is the series' design and
  // the call does not change it. What is found on it is a note of kind 'kit', which the check prints and does not count:
  // an episode must be able to reach `clean` with the one call. A piece made with plate() is held to the limits.
  for (const p of a.pieces) if (p.thickness < L.thicknessMin && p.kind !== 'hair') add(p.kit ? 'kit' : 'paint', `${p.name}: ${(p.thickness * 100).toFixed(1)}% of its ${p.part} off the body (reference 6-12.5%, plates on plates to 15%): it reads as paint`);
  for (const p of a.pieces) if ((p.side ?? p.thickness) > L.thicknessMax) add(p.kit ? 'kit' : 'bulk', `${p.name}: ${((p.side ?? p.thickness) * 100).toFixed(0)}% of its ${p.part} off the body to the side or the front (limit ${L.thicknessMax * 100}%; what stands above a head is a hat or a crest and is not counted)`);
  const square = armour.filter(p => p.bevel < Math.min(L.bevelMin, .1 * (p.thin ?? 1))); // a cut of a tenth of a thin plate is a cut
  if (square.length) add('square', `${square.length} piece(s) with no cut edge to catch the light: ${[...new Set(square.map(p => p.name))].slice(0, 6).join(', ')}`);
  if (a.darkest < L.darkestMin) add('black', `darkest paint ${a.darkest} (floor ${L.darkestMin}; the reference's darkest surfaces are 0.08-0.13 in their paint)`);
  if (a.polished) add('card', `${a.polished.name}: metal ${a.polished.metalness}, rough ${a.polished.roughness} (limits: metal ${POLISH.metalness} at most, rough ${POLISH.roughness} at least): polished metal is a cream card under a rim and cobalt under a clear sky`);
  if (a.steelBlueOverRed != null && a.steelBlueOverRed < L.steelBlueOverRed) add('steel-warm', `steel painted blue/red ${a.steelBlueOverRed} (limit ${L.steelBlueOverRed}; the reference's reads 1.17-1.22 lit by a warm key): neutral metal goes beige in warm light`);
  return out;
}

// ------------------------------------------------------------------ the sky on metal
/**
 * Let a metal take the sky. The look rig gives the scene the look's sky as an environment at 0.15, so that polished
 * kit metal cannot burn; at that strength a plate facing up reflects almost nothing and steel is only its paint under
 * the key: beige under a warm one. A mesh given skyOn reflects the scene's environment at `intensity` whatever the
 * scene's own strength is: its up-facing planes take the zenith's blue and stand apart from its side planes (the
 * reference's lit steel is blue-grey, #707178 and #727b9b, on an orange field). plate() calls it for steel and gold.
 */
export function skyOn(mesh, intensity = .9) {
  mesh.userData.skyOn = intensity;
  mesh.onBeforeRender = (renderer, scene) => {
    const env = scene.environment ?? null;
    for (const m of [].concat(mesh.material)) {
      if (!m?.isMeshStandardMaterial || m.metalness < .2) continue;
      if (m.envMap !== env) { const swap = (m.envMap == null) !== (env == null); m.envMap = env; if (swap) m.needsUpdate = true; }
      m.envMapIntensity = intensity;
    }
  };
  return mesh;
}

// ------------------------------------------------------------------ the picture, measured (the check's probe)
/**
 * A probe for film/scripts/check-film-surface.mjs: draws the frame at t with `render` (film grain off) and measures
 * the surfaces of every figure of `cast` that is large enough in it, kind by kind:
 *   probe(t) -> [{ name, headPx, skin, cloth, hair, leather, steel, gold, steelTone, highlight, glow, figure, ground,
 *                  audit, problems }]
 * Which pixels are a figure's skin, cloth or steel comes from depth renders (that kind's meshes alone, then
 * everything: where the two agree the lens sees that surface); a figure's `ground` is the band just outside it.
 * A figure whose head is under `minHead` pixels wide (40) is too small to judge by its pixels and is left out.
 * subjects: () => the figures the shot is about (the look rig's rig.current.actors). With it, any other figure in the
 * frame is a bystander: it may stand outside the lens's focus, where every edge is soft, so its pixels are measured
 * and printed but only its build is judged.
 */
export function createSurfaceProbe({ stage, cast = [], render, minHead = 40, subjects = null }) {
  const { renderer, scene, camera } = stage;
  const MW = 640, MH = 360, LAYER = 9;
  const rtA = new T.WebGLRenderTarget(MW, MH), rtB = new T.WebGLRenderTarget(MW, MH);
  const depthMat = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking });
  const a = new Uint8Array(MW * MH * 4), b = new Uint8Array(MW * MH * 4);
  const V = new T.Vector3(), V2 = new T.Vector3();
  function depthPass(target, buf, layer, w = MW, h = MH) {
    const keep = { over: scene.overrideMaterial, bg: scene.background, fog: scene.fog, rt: renderer.getRenderTarget(), clear: renderer.getClearColor(new T.Color()), alpha: renderer.getClearAlpha(), tone: renderer.toneMapping, layers: camera.layers.mask };
    scene.overrideMaterial = depthMat; scene.background = null; scene.fog = null; renderer.toneMapping = T.NoToneMapping;
    if (layer != null) camera.layers.set(layer);
    renderer.setRenderTarget(target); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera);
    renderer.readRenderTargetPixels(target, 0, 0, w, h, buf);
    camera.layers.mask = keep.layers;
    scene.overrideMaterial = keep.over; scene.background = keep.bg; scene.fog = keep.fog; renderer.toneMapping = keep.tone;
    renderer.setRenderTarget(keep.rt); renderer.setClearColor(keep.clear, keep.alpha);
  }
  /** The mask (MW x MH, top row first) of where the lens sees these meshes. */
  function maskOf(meshes) {
    for (const o of meshes) o.layers.enable(LAYER);
    depthPass(rtA, a, LAYER);
    for (const o of meshes) o.layers.disable(LAYER);
    const mask = new Uint8Array(MW * MH); let n = 0;
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
      const i = ((MH - 1 - y) * MW + x) * 4;
      if ((a[i] | a[i + 1] | a[i + 2] | a[i + 3]) && a[i] === b[i] && a[i + 1] === b[i + 1] && a[i + 2] === b[i + 2] && a[i + 3] === b[i + 3]) { mask[y * MW + x] = 1; n++; }
    }
    return { mask, n };
  }
  const erode = m => { const o = new Uint8Array(m.length); for (let y = 1; y < MH - 1; y++) for (let x = 1; x < MW - 1; x++) { const i = y * MW + x; o[i] = m[i] & m[i - 1] & m[i + 1] & m[i - MW] & m[i + MW]; } return o; };
  const kindsOf = fig => {
    const by = { skin: [], cloth: [], hair: [], leather: [], steel: [], gold: [] }, all = [], glows = [];
    const onHead = o => { for (let p = o; p; p = p.parent) if (p === fig.head) return true; return false; };
    fig.traverse(o => {
      if (!o.isMesh || o.visible === false) return;
      for (let p = o.parent; p && p !== fig; p = p.parent) if (p.visible === false) return;
      all.push(o);
      if (o.userData.surface?.kind === 'glow') { glows.push(o); return; }
      const mats = [].concat(o.material ?? []), m = mats[5] ?? mats[0];
      if (!m) return;
      // the face's skin plane is the head's skin as the lens sees it; its eyes, brows and mouth are in front of it
      if (o === (fig.userData.skinPlane ?? kitFaceOf(fig))) { by.skin.push(o); return; } // an acting face's skin plane, or the cast kit's painted face
      if (isFacePiece(o)) return;
      if (!m.isMeshStandardMaterial || m.transparent || m.alphaTest) return;
      const kind = typeof m.userData.surface === 'string' ? m.userData.surface : o.userData.surface?.kind ?? kindOf(m, onHead(o), fig.userData.skin ?? null);
      if (by[kind]) by[kind].push(o);
    });
    return { by, all, glows };
  };
  const RING = [[14, 0], [-14, 0], [0, 14], [0, -14], [10, 10], [-10, 10], [10, -10], [-10, -10]];
  // A trim's own pixels, from depth renders at 1920 x 1080: a gem is 20-30 pixels wide in a close-up, a few cells of
  // the 640-wide mask, most of them on its outline.
  const GW = 1920, GH = 1080; let rtGA = null, rtGB = null, ga = null, gb = null, gbAt = -1;
  function trimPixels(g, frame) {
    rtGA ??= new T.WebGLRenderTarget(GW, GH); rtGB ??= new T.WebGLRenderTarget(GW, GH); ga ??= new Uint8Array(GW * GH * 4); gb ??= new Uint8Array(GW * GH * 4);
    if (gbAt !== frame) { depthPass(rtGB, gb, null, GW, GH); gbAt = frame; }
    g.geometry.boundingBox ?? g.geometry.computeBoundingBox();
    let x0 = GW, y0 = GH, x1 = -1, y1 = -1; const bb = g.geometry.boundingBox;
    for (const cx of [bb.min.x, bb.max.x]) for (const cy of [bb.min.y, bb.max.y]) for (const cz of [bb.min.z, bb.max.z]) { V.set(cx, cy, cz).applyMatrix4(g.matrixWorld).project(camera); if (V.z > 1) return null; const sx = (V.x * .5 + .5) * GW, sy = (1 - (V.y * .5 + .5)) * GH; x0 = Math.min(x0, sx); x1 = Math.max(x1, sx); y0 = Math.min(y0, sy); y1 = Math.max(y1, sy); }
    x0 = Math.floor(x0) - 3; y0 = Math.floor(y0) - 3; x1 = Math.ceil(x1) + 3; y1 = Math.ceil(y1) + 3;
    if (x0 < 2 || y0 < 2 || x1 > GW - 3 || y1 > GH - 3 || x1 - x0 > 600 || y1 - y0 > 600) return null;
    g.layers.enable(LAYER); depthPass(rtGA, ga, LAYER, GW, GH); g.layers.disable(LAYER);
    const w = x1 - x0 + 1, h = y1 - y0 + 1, m = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = ((GH - 1 - (y0 + y)) * GW + x0 + x) * 4; if ((ga[i] | ga[i + 1] | ga[i + 2] | ga[i + 3]) && ga[i] === gb[i] && ga[i + 1] === gb[i + 1] && ga[i + 2] === gb[i + 2] && ga[i + 3] === gb[i + 3]) m[y * w + x] = 1; }
    return { x0, y0, w, h, m };
  }
  let frameNo = 0;
  return function probe(t) {
    frameNo++;
    const gl = renderer.getContext();
    const c = stage.cineRenderer, grain = c?.settings.grain; if (c) c.settings.grain = 0;
    try { render?.(t); } finally { if (c) c.settings.grain = grain; }
    const W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, raw = new Uint8Array(W * H * 4);
    renderer.setRenderTarget(null); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, raw);
    const px = new Uint8Array(W * H * 4);
    for (let y = 0; y < H; y++) px.set(raw.subarray((H - 1 - y) * W * 4, (H - y) * W * 4), y * W * 4);
    // The masks must be drawn from where the picture was: the cinematic renderer leaves the camera at its last lens
    // sample (up to the aperture's radius to one side: 20-30 pixels in a close-up, enough to miss a gem) and the scene at
    // the shutter's last instant. One more frame with a single sample puts both back at t, on the lens's middle.
    if (c && render) { const n = c.settings.samples; c.settings.samples = 1; try { render(t); } finally { c.settings.samples = n; } }
    scene.updateMatrixWorld(true); camera.updateMatrixWorld(true);
    depthPass(rtB, b, null);
    const full = m => { const o = new Uint8Array(W * H); for (let y = 0; y < H; y++) { const my = Math.min(MH - 1, Math.floor(y * MH / H)) * MW; for (let x = 0; x < W; x++) o[y * W + x] = m[my + Math.min(MW - 1, Math.floor(x * MW / W))]; } return o; };
    const out = [], tanHalf = Math.tan((camera.fov ?? 40) * Math.PI / 360);
    for (const fig of cast) {
      if (!fig?.isObject3D || !fig.visible || !fig.head) continue;
      fig.head.getWorldPosition(V); const dist = V.distanceTo(camera.position), S = fig.scale.x || 1, hw = (fig.spec?.head?.size?.[0] ?? .5) * S;
      V2.copy(V).project(camera); if (V2.z > 1 || Math.abs(V2.x) > 1.25 || Math.abs(V2.y) > 1.25) continue;
      const headPx = hw * (H / 2) / (tanHalf * Math.max(.1, dist)); if (headPx < minHead) continue;
      const { by, all, glows } = kindsOf(fig), row = { name: fig.name, headPx: Math.round(headPx) };
      const subj = subjects?.(); if (subj && ![].concat(subj).includes(fig)) row.bystander = true;
      const whole = maskOf(all); if (whole.n < 60) continue;
      const figMask = full(whole.mask);
      row.figure = toneStats(px, W, H, { mask: figMask });
      // the ground: the band outside the figure, 4 to 14 mask pixels from it
      const near = new Uint8Array(MW * MH);
      for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (whole.mask[y * MW + x]) for (const [dx, dy] of RING) { const u = x + dx, v = y + dy; if (u >= 0 && u < MW && v >= 0 && v < MH) near[v * MW + u] = 1; }
      let grow = whole.mask;
      for (let k = 0; k < 4; k++) { const g2 = new Uint8Array(grow); for (let y = 1; y < MH - 1; y++) for (let x = 1; x < MW - 1; x++) { const i = y * MW + x; if (grow[i - 1] | grow[i + 1] | grow[i - MW] | grow[i + MW]) g2[i] = 1; } grow = g2; }
      for (let i = 0; i < near.length; i++) if (grow[i]) near[i] = 0;
      row.ground = toneStats(px, W, H, { mask: full(near) });
      row.off = offShare(px, W, H, { mask: figMask, step: 2 }, row.ground);
      for (const [kind, meshes] of Object.entries(by)) {
        if (!meshes.length) continue;
        const m = maskOf(meshes); if (m.n < 600) continue; // under a quarter of a percent of the frame: too little to read
        const mk = full(erode(m.mask)), tx = texelStats(px, W, H, { mask: mk }), tn = toneStats(px, W, H, { mask: mk });
        row[kind] = { ...tx, texelsAcross: tx.tileW ? +(headPx / tx.tileW).toFixed(1) : null, stepsToHead: +(tx.stepDensity * headPx).toFixed(2), p05: tn.p05, mean: tn.mean, hex: tn.hex, n: tn.n };
        if (kind === 'steel') { row.steelTone = tn; row.highlight = highlightStats(px, W, H, { mask: mk }); }
      }
      row.glows = [];
      for (const g of glows) { // every trim that is large enough to read (row.glow: the weakest of them)
        const tp = trimPixels(g, frameNo); if (!tp) continue;
        // its inside (one pixel in from its outline), read from the frame; the surface round it from the ring
        const kx = W / GW, ky = H / GH; let n = 0, l = 0, sat = 0, r = 0, gr = 0, b2 = 0, bx0 = tp.w, by0 = tp.h, bx1 = -1, by1 = -1;
        for (let y = 1; y < tp.h - 1; y++) for (let x = 1; x < tp.w - 1; x++) {
          const q = y * tp.w + x; if (!(tp.m[q] & tp.m[q - 1] & tp.m[q + 1] & tp.m[q - tp.w] & tp.m[q + tp.w])) continue;
          const u = Math.min(W - 1, Math.floor((tp.x0 + x + .5) * kx)), v = Math.min(H - 1, Math.floor((tp.y0 + y + .5) * ky)), k = (v * W + u) * 4, R = px[k], G = px[k + 1], B = px[k + 2], mx = Math.max(R, G, B);
          n++; l += (.2126 * R + .7152 * G + .0722 * B) / 255; sat += mx ? (mx - Math.min(R, G, B)) / mx : 0; r += R; gr += G; b2 += B;
          if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
        }
        if (n < 30) continue; // under 30 pixels of 1920 x 1080: too small to read
        const st = glowStats(px, W, H, { rect: { x: (tp.x0 + bx0) * kx, y: (tp.y0 + by0) * ky, w: (bx1 - bx0 + 1) * kx, h: (by1 - by0 + 1) * ky } });
        const glow = { ...st, core: +(l / n).toFixed(3), saturation: +(sat / n).toFixed(3), gain: +(l / n / Math.max(.02, st.around)).toFixed(2), rgb: [Math.round(r / n), Math.round(gr / n), Math.round(b2 / n)], pixels: n, name: g.name };
        row.glows.push(glow);
        if (!row.glow || glow.core < row.glow.core) row.glow = glow;
      }
      row.audit = auditFigure(fig);
      row.problems = [...(row.bystander ? [] : judgeSurface(row, SURFACE_LIMITS)), ...judgeAudit(row.audit)];
      out.push(row);
    }
    // a crowd of copies (cineCrowd.js modelCrowd: instanced meshes over a texture atlas): its soldiers are too many to
    // read one by one, so the templates createSurfacedArmy audited stand for them, and a crowd that was not made by it
    // (or whose template was not surfaced) is named
    const crowd = { parts: 0, unsurfaced: 0, templates: [] };
    scene.traverse(o => {
      if (!o.isInstancedMesh || !o.count || o.visible === false) return;
      const m = [].concat(o.material)[0]; if (!m?.isMeshStandardMaterial || !m.map?.image?.getContext || (o.geometry?.attributes?.position?.count ?? 0) < 72) return;
      crowd.parts++; if (!o.userData.surfaceArmy) crowd.unsurfaced++;
      for (const tpl of o.userData.surfaceTemplates ?? []) if (!crowd.templates.includes(tpl)) crowd.templates.push(tpl);
    });
    if (crowd.parts) out.push({ name: '(crowd)', crowd, problems: [...(crowd.unsurfaced ? [{ kind: 'army', problem: `${crowd.unsurfaced} of ${crowd.parts} instanced parts of a crowd on screen were not made by createSurfacedArmy: its soldiers are the cast kit's, and nothing here was judged` }] : []), ...crowd.templates.flatMap(tpl => tpl.problems.map(q => ({ kind: q.kind, problem: `${tpl.name} (x ${tpl.copies}): ${q.problem}` })))] });
    return out;
  };
}
