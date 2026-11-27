// A figure's surfaces (src/cinema/cineFigureSurface.js, cineFigureSurfaceMetrics.js; film/guides/CHARACTER_SURFACE.md),
// held to what a viewer sees and to the numbers measured on the reference (outputs/references/pillager-invasion;
// outputs/skill-tests/character-surface/round-01/REFERENCE.md and round-01/critic/reference-notes.md): 8 flat pixels
// across a head, neighbouring skin pixels 16% apart at the median with about four in ten the same tone (by the check's
// measure, between flat pixels that differ: 26-49%), 25-46% on steel, a piece 6-12.5% of its body part off the body (plates on plates to 15%), lit steel
// blue-grey (#767a85, blue/red 1.13), a glint 2.3-3.2 times the plane, a trim 0.69-0.83 bright and still coloured,
// nothing on a figure under 0.04. Expected values are worked here or are the reference's, never read from the module.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { texelStats, toneStats, highlightStats, glowStats, judgeSurface, SURFACE_LIMITS } from '../src/cinema/cineFigureSurfaceMetrics.js';
// imported before the canvas below exists: what these import draws at load only when there is a document
import { layerConflicts } from '../src/outfitLayers.js';
import { makeFigure, part } from '../src/cinema/ironFigure.js';
import * as S from '../src/cinema/cineFigureSurface.js';

// ------------------------------------------------------------------ a canvas for Node: fillRect and getImageData
class FakeCanvas {
  constructor() { this._w = 1; this._h = 1; this.data = new Uint8ClampedArray(4); }
  get width() { return this._w; } set width(v) { this._w = Math.max(1, v | 0); this.data = new Uint8ClampedArray(this._w * this._h * 4); }
  get height() { return this._h; } set height(v) { this._h = Math.max(1, v | 0); this.data = new Uint8ClampedArray(this._w * this._h * 4); }
  getContext() {
    const c = this;
    return this._ctx ??= {
      fillStyle: '#000', globalAlpha: 1, imageSmoothingEnabled: false,
      fillRect(x, y, w, h) {
        const s = String(this.fillStyle); let rgb;
        if (s[0] === '#') { const n = parseInt(s.slice(1), 16); rgb = s.length === 4 ? [(n >> 8 & 15) * 17, (n >> 4 & 15) * 17, (n & 15) * 17] : [n >> 16, n >> 8 & 255, n & 255]; } else rgb = s.match(/[\d.]+/g).slice(0, 3).map(Number);
        const x0 = Math.max(0, Math.round(x)), y0 = Math.max(0, Math.round(y)), x1 = Math.min(c._w, Math.round(x + w)), y1 = Math.min(c._h, Math.round(y + h));
        for (let v = y0; v < y1; v++) for (let u = x0; u < x1; u++) { const i = (v * c._w + u) * 4; c.data[i] = rgb[0]; c.data[i + 1] = rgb[1]; c.data[i + 2] = rgb[2]; c.data[i + 3] = 255; }
      },
      clearRect() { c.data.fill(0); },
      getImageData(x, y, w, h) { return { data: c.data, width: w, height: h }; },
    };
  }
}
globalThis.document ??= { createElement: () => new FakeCanvas() };

const luma = c => { const n = parseInt(c.slice(1), 16); return (.2126 * (n >> 16) + .7152 * (n >> 8 & 255) + .0722 * (n & 255)) / 255; };
const rgb = c => { const n = parseInt(c.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
const median = a => [...a].sort((x, y) => x - y)[a.length >> 1];
const steps = grid => { const st = []; for (let y = 0; y < grid.length; y++) for (let x = 0; x < grid[0].length; x++) for (const q of [grid[y][x + 1], grid[y + 1]?.[x]]) if (q) { const a = luma(grid[y][x]), b = luma(q); st.push(Math.abs(a - b) / Math.max(a, b)); } return st; };

/** A frame W x H painted by f(x, y) -> [r, g, b]. */
function frame(W, H, f) { const px = new Uint8Array(W * H * 4); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = f(x, y), i = (y * W + x) * 4; px[i] = c[0]; px[i + 1] = c[1]; px[i + 2] = c[2]; px[i + 3] = 255; } return px; }
const rnd = (a, b) => { let h = Math.imul(a * 73856093 ^ b * 19349663, 2654435761); h ^= h >>> 15; return (h >>> 0) / 4294967296; };
/** A mosaic of `tile`-pixel squares of `base`, alternate squares `step` darker; turned by `deg`; lit by `light(x)`. */
const mosaicFrame = (W, H, tile, base, step, { deg = 0, light = () => 1 } = {}) => frame(W, H, (x, y) => { const a = deg * Math.PI / 180, u = x * Math.cos(a) + y * Math.sin(a), v = -x * Math.sin(a) + y * Math.cos(a), k = ((Math.floor(u / tile) + Math.floor(v / tile)) & 1 ? 1 - step : 1) * light(x); return base.map(c => c * k); });
const across = (px, W, H, head) => head / texelStats(px, W, H).tileW;

// ------------------------------------------------------------------ the picture's measures
test('a clean mosaic of 8 pixels to a head reads as one, and a 64-texel block texture as noise', () => {
  const W = 320, H = 200, skin = [200, 140, 110];
  const clean = mosaicFrame(W, H, 40, skin, .26); // a 320-pixel head painted 8 across, neighbours 26% apart (the reference's lowest skin reading)
  const t = texelStats(clean, W, H);
  assert.equal(t.tile, 40); assert.ok(Math.abs(t.step - .26) < .02, `step ${t.step}`); assert.ok(t.speckle < .05);
  assert.ok(across(clean, W, H, 320) <= SURFACE_LIMITS.texelsAcrossMax, `clean reads ${across(clean, W, H, 320)}`);
  assert.ok(t.stepDensity * 320 >= 6 && t.stepDensity * 320 <= 8, `a line across 8 pixels that all differ crosses 7 steps (4 of 5 down the frame), read ${t.stepDensity * 320}`);
  assert.deepEqual(judgeSurface({ skin: { ...t, texelsAcross: 320 / t.tileW, stepsToHead: t.stepDensity * 320, p05: .3 } }), []);
  // the same mosaic 10% apart, round 01's own skin: under the reference's 26-49%, plastic
  const weak = texelStats(mosaicFrame(W, H, 40, skin, .10), W, H);
  assert.ok(judgeSurface({ skin: { ...weak, texelsAcross: 320 / weak.tileW, stepsToHead: weak.stepDensity * 320, p05: .3 } }).some(q => q.kind === 'flat'), 'a skin 10% between neighbours passed');
  // drawn by a renderer, a tile's border is two soft pixels: they are borders, not tiles of their own
  const soft = frame(W, H, (x, y) => { const k = v => { const f = (v % 40) / 40, a = Math.floor(v / 40) & 1; return f < .05 ? .5 : a; }, m = (k(x) === .5 || k(y) === .5) ? .925 : ((Math.floor(x / 40) + Math.floor(y / 40)) & 1 ? .85 : 1); return skin.map(c => c * m); });
  const sf = texelStats(soft, W, H);
  assert.ok(sf.tile >= 34 && sf.tile <= 40, `soft borders counted as tiles: median tile ${sf.tile}`);
  assert.ok(sf.speckle > .03 && sf.speckle < .12, `a scan line crosses 2 border pixels in every 40 (5%), and the speckle reads ${sf.speckle}`);
  // the same head in a block texture: 5-pixel texels (64 to a head), each up to 12% off its neighbour at random
  const noisy = frame(W, H, (x, y) => skin.map(c => c * (1 - .12 * rnd(Math.floor(x / 5), Math.floor(y / 5)))));
  const n = texelStats(noisy, W, H), found = judgeSurface({ skin: { ...n, texelsAcross: 320 / n.tileW, p05: .3 } });
  assert.ok(found.some(p => p.kind === 'noise'), `noise not found: across ${320 / n.tileW}, speckle ${n.speckle}`);
});

test('a mosaic tilted 15 degrees (the reference shot 11) and one under a light that falls 2.5 times across it are not noise', () => {
  const W = 320, H = 200, skin = [200, 140, 110];
  const tilted = mosaicFrame(W, H, 40, skin, .15, { deg: 15 });
  assert.ok(across(tilted, W, H, 320) <= SURFACE_LIMITS.texelsAcrossMax, `tilted reads ${across(tilted, W, H, 320)}`);
  const lit = mosaicFrame(W, H, 40, skin, .15, { light: x => 1 - .6 * x / W }); // 1.0 at the key side, 0.4 at the far side
  const t = texelStats(lit, W, H);
  assert.ok(320 / t.tileW <= SURFACE_LIMITS.texelsAcrossMax && t.speckle <= SURFACE_LIMITS.speckleMax, `a smooth gradient read as noise: ${320 / t.tileW}, ${t.speckle}`);
  assert.ok(t.step > .1, 'the tiles still read as tiles under the gradient');
});

test('a surface painted in one tone is flat, and its neighbours are measured as a share of the brighter', () => {
  const W = 320, H = 200, t = texelStats(mosaicFrame(W, H, 40, [200, 140, 110], .04), W, H);
  assert.ok(Math.abs(t.step - .04) < .015);
  assert.ok(judgeSurface({ skin: { ...t, texelsAcross: 4, p05: .3 } }).some(p => p.kind === 'flat'));
  // the reference's skin: 19-26% (this module's reading; the faces critic by eye: 10-25%)
  const ref = texelStats(mosaicFrame(W, H, 40, [200, 140, 110], .2), W, H);
  assert.deepEqual(judgeSurface({ skin: { ...ref, texelsAcross: 4, p05: .3 } }), []);
});

test('a mask keeps a surface to its own pixels: tiles are not joined or measured across what is not the surface', () => {
  const W = 320, H = 80, px = mosaicFrame(W, H, 40, [200, 140, 110], .15), mask = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const on = x < 100 || x >= 220; mask[y * W + x] = on ? 1 : 0; if (!on) { const i = (y * W + x) * 4; px[i] = 60; px[i + 1] = 70; px[i + 2] = 90; } } // a face with a helmet's flat bar, 120 px wide, down its middle
  const t = texelStats(px, W, H, { channels: 4, mask });
  assert.ok(t.tiles > 0 && t.tileMax <= 40, `the bar was measured as skin: a tile ${t.tileMax} long`);
  assert.ok(texelStats(px, W, H).tileMax >= 80, 'without the mask the bar (120 x 80) is measured as tiles');
});

test('steel is blue-grey where the reference has it and beige where ours was', () => {
  const W = 40, H = 40, of = c => toneStats(frame(W, H, () => rgb(c)), W, H);
  assert.ok(Math.abs(of('#767a85').blueOverRed - 133 / 118) < .01); // the reference's lit chest plate, shot 11
  assert.deepEqual(judgeSurface({ steelTone: of('#767a85') }).filter(p => p.kind === 'steel-warm'), []);
  assert.deepEqual(judgeSurface({ steelTone: of('#727b9b') }).filter(p => p.kind === 'steel-warm'), []); // the lighting critic's reading
  for (const ours of ['#d0cdca', '#c0bbb5', '#dcb8a4']) assert.ok(judgeSurface({ steelTone: of(ours) }).some(p => p.kind === 'steel-warm'), `${ours} passed as steel`);
});

test('a glint on a dark plane is not a card; a plane lit to cream is', () => {
  const W = 100, H = 100;
  const glint = frame(W, H, (x, y) => (y < 3 ? [190, 196, 210] : [70, 76, 92])); // a 3% edge line on a 0.30 plane
  const g = highlightStats(glint, W, H);
  assert.ok(g.glintGain > 2.3 && g.hotShare < .1 && !g.card, JSON.stringify(g)); // reference 2.3-3.2 on 2-8%
  assert.deepEqual(judgeSurface({ highlight: g }).filter(p => p.kind === 'card'), []);
  const card = frame(W, H, (x, y) => (y < 30 ? [214, 208, 196] : [160, 156, 150])); // ours: a plane at 0.61 under a cream top at 0.82
  const c = highlightStats(card, W, H);
  assert.ok(judgeSurface({ highlight: c }).some(p => p.kind === 'card'), JSON.stringify(c));
});

test('a trim glows when it is bright, coloured and above its surface; a painted gem does not', () => {
  const W = 200, H = 200, R = { x: 80, y: 80, w: 40, h: 40 };
  // the reference's weapon gem (shot 11): 0.69 bright, saturation 0.72, on a 0.17 surface, a halo a quarter of its size
  const gem = frame(W, H, (x, y) => { const d = Math.max(Math.abs(x - 100), Math.abs(y - 100)) - 20; if (d <= 0) return [57, 209, 203]; const k = Math.max(0, 1 - d / 12) * .5; return [44 + 13 * k, 44 + 165 * k, 48 + 155 * k]; });
  const g = glowStats(gem, W, H, { rect: R });
  assert.ok(g.core > .65 && g.gain > 3 && g.saturation > .6 && g.halo > .1, JSON.stringify(g));
  assert.deepEqual(judgeSurface({ glow: g }), []);
  // ours before: a pale blue box at 0.64 on a silver crown at 0.57, saturation 0.29, no halo
  const painted = frame(W, H, (x, y) => (Math.max(Math.abs(x - 100), Math.abs(y - 100)) <= 20 ? [137, 166, 202] : [146, 146, 146]));
  const p = glowStats(painted, W, H, { rect: R });
  assert.ok(p.halo < .1, `a painted gem with a halo of ${p.halo}`);
  assert.ok(judgeSurface({ glow: p }).some(q => q.kind === 'glow'), JSON.stringify(p));
  // a trim of the right colour that is as dark as its plate (a lit box in shade): 0.30 on 0.25
  const dim = glowStats(frame(W, H, (x, y) => (Math.max(Math.abs(x - 100), Math.abs(y - 100)) <= 20 ? [0, 96, 110] : [58, 64, 80])), W, H, { rect: R });
  assert.ok(dim.saturation > .9 && judgeSurface({ glow: dim }).some(q => q.kind === 'glow'), JSON.stringify(dim));
});

test('the floor: dark hair at 0.02 is black, at the reference 0.05-0.13 it is not; skin is not asked', () => {
  const s = { tiles: 80, tile: 0, step: .2, speckle: 0 };
  assert.ok(judgeSurface({ hair: { ...s, p05: .02 } }).some(p => p.kind === 'black'));
  assert.ok(judgeSurface({ cloth: { ...s, p05: .004 } }).some(p => p.kind === 'black')); // our dark legs before
  for (const ref of [.046, .057, .09, .13]) assert.deepEqual(judgeSurface({ cloth: { ...s, p05: ref } }), []);
  assert.deepEqual(judgeSurface({ skin: { ...s, p05: .01 } }), []); // a mouth's inside is black by design
});

test('the reference’s readings pass every limit and each of ours before the skill breaks its own', () => {
  // outputs/skill-tests/character-surface/round-01/REFERENCE.md and ours-before-measure.txt, as measured there
  const reference = { skin: { tiles: 690, texelsAcross: 4.1, speckle: .02, step: .26, stepsToHead: 5.3, p05: .23 }, steel: { tiles: 724, texelsAcross: 7.7, speckle: .10, step: .35, p05: .075 }, steelTone: { n: 5000, blueOverRed: 1.22, hex: '#424651' }, highlight: { n: 5000, body: .26, glintGain: 2.32, hotShare: .04 }, glow: { core: .69, gain: 4.02, saturation: .72, halo: .26 }, off: .66 };
  assert.deepEqual(judgeSurface(reference), []);
  const ours = { cloth: { tiles: 888, texelsAcross: 11.2, speckle: .39, step: .12, p05: .23 }, steelTone: { n: 5000, blueOverRed: .81, hex: '#978b7a' }, highlight: { n: 5000, body: .63, glintGain: 1.27, hotShare: .08 }, glow: { core: .64, gain: 1.12, saturation: .29, halo: 0 }, hair: { tiles: 300, texelsAcross: 5, speckle: .1, step: .2, p05: .027 }, skin: { tiles: 994, texelsAcross: 9.7, speckle: .17, step: .08, p05: .11 } };
  const kinds = new Set(judgeSurface(ours).map(p => p.kind));
  for (const k of ['noise', 'flat', 'black', 'steel-warm', 'card', 'glow']) assert.ok(kinds.has(k), `ours before was not faulted for ${k}`);
});

test('round 02: a face of one tone with two marked pixels is flat, though its two steps are large', () => {
  // round 01's "surfaced" face: painted pixels 2.3% apart, and the check read 0.10-0.28 from the few tiles it could tell apart
  const W = 320, H = 200, skin = [208, 152, 105];
  const face = frame(W, H, (x, y) => { const mark = y >= 80 && y < 120 && ((x >= 40 && x < 80) || (x >= 240 && x < 280)); return skin.map(c => c * (mark ? .7 : 1) * (1 - .15 * x / W)); });
  const t = texelStats(face, W, H);
  assert.ok(t.step >= .17, `its two marks are ${t.step} from the skin: the median step alone passes it`);
  assert.ok(t.stepDensity * 320 < 2, `a line across the head crosses ${(t.stepDensity * 320).toFixed(1)} steps`);
  assert.ok(judgeSurface({ skin: { ...t, tiles: 400, texelsAcross: 5, stepsToHead: t.stepDensity * 320, p05: .3 } }).some(q => q.kind === 'flat'), 'a one-tone face with two marks passed');
  // the reference's faces by the same reading (check-film-surface.mjs --reference): 5.3, 6.3, 6.4, 8.1 steps to a head
  for (const ref of [5.3, 6.3, 6.4, 8.1]) assert.deepEqual(judgeSurface({ skin: { tiles: 700, texelsAcross: 5, speckle: .05, step: .26, stepsToHead: ref, p05: .1 } }), []);
});

test('round 02: steel is judged on its lit fifth, every trim is judged, and a figure in its ground’s colours is not called a problem by a measure with no signal', () => {
  // the critic's readings of round 01 under goldenHour: all the steel 1.21 blue over red, its lit plates (81,62,74): 0.91
  const mauve = judgeSurface({ steelTone: { n: 5000, blueOverRed: 1.21, hex: '#4a4f60', lit: [81, 62, 74] } });
  assert.ok(mauve.some(q => q.kind === 'steel-warm'), 'mauve lit plates passed because the shade kept the mean blue');
  for (const lit of [[118, 122, 133], [91, 101, 151], [87, 180, 177]]) assert.deepEqual(judgeSurface({ steelTone: { n: 5000, blueOverRed: 1.22, hex: '#424651', lit } }), [], `the reference's lit steel ${lit} was faulted`);
  // two trims in view: the reference's gem, and a white square (glow strength 4): the dimmest alone was judged in round 01
  const good = { name: 'cuff trim', core: .62, gain: 2.4, saturation: .72, halo: .1 }, white = { name: 'breast gem', core: .95, gain: 3, saturation: .12, halo: .3 };
  assert.deepEqual(judgeSurface({ glows: [good] }), []);
  assert.ok(judgeSurface({ glows: [good, white], glow: good }).some(q => q.kind === 'glow' && /breast gem/.test(q.problem)), 'a white gem beside a dim one got through');
  assert.ok(judgeSurface({ glows: [{ core: .64, gain: 2, saturation: .45, halo: 0 }] }).some(q => q.kind === 'glow'), 'saturation 0.45 passed: the reference in focus is 0.72-0.98');
  // the reference's steel at dusk has its middle tone at 0.36; a plane at 0.5 with no glint is a card
  assert.ok(judgeSurface({ highlight: { n: 5000, body: .5, glintGain: 1.3, hotShare: .3 } }).some(q => q.kind === 'card'));
  assert.deepEqual(judgeSurface({ off: 0 }), [], 'merge has no signal and is printed, not judged');
  // speckle: the reference's surfaces are 2-19% in no flat pixel; our old armour stills 29-39%
  const sp = speckle => judgeSurface({ cloth: { tiles: 800, texelsAcross: 6, speckle, step: .3, p05: .2 } });
  for (const ref of [.02, .07, .12, .19]) assert.deepEqual(sp(ref), []); for (const ours of [.29, .39]) assert.ok(sp(ours).some(q => q.kind === 'noise'), `speckle ${ours} passed`);
});

// ------------------------------------------------------------------ paint
test('a mosaic is made of the kind’s tones: metal a checker, skin and cloth in patches, steps at the reference’s size, nothing under the floor', () => {
  for (const [kind, colour, lo, hi] of [['skin', '#cf9670', .08, .25], ['cloth', '#3d6a4a', .10, .40], ['steel', '#8795b4', .18, .46], ['hair', '#3a2218', .10, .40]]) {
    for (const seed of [4, 11, 23]) {
      const g = S.mosaicTones(colour, 8, 10, { kind, seed }), st = steps(g), apart = st.filter(v => v > .02);
      if (kind === 'steel') {
        // rows, not a chessboard: along a row most neighbours are one tone, and no row is the tone of the row above
        let same = 0, n = 0; for (let y = 0; y < 10; y++) for (let x = 1; x < 8; x++) { n++; if (g[y][x] === g[y][x - 1]) same++; }
        assert.ok(same / n >= .55, `steel seed ${seed}: only ${(same / n).toFixed(2)} of neighbours along a row are one tone: a chessboard (round 01, F3)`);
        const main = row => { const c = new Map(); for (const v of row) c.set(v, (c.get(v) ?? 0) + 1); return [...c.entries()].sort((a, b) => b[1] - a[1])[0]; };
        assert.ok(g.filter(row => main(row)[1] >= 5).length >= 8, `seed ${seed}: only ${g.filter(row => main(row)[1] >= 5).length} of 10 rows have one tone on 5 of their 8 pixels`);
        for (let y = 0; y < 10; y++) { assert.ok(main(g[y])[1] >= 4, `row ${y} is not a row: its commonest tone fills ${main(g[y])[1]} of 8`); if (y) assert.ok(Math.abs(luma(main(g[y])[0]) - luma(main(g[y - 1])[0])) / luma(main(g[y])[0]) > .08, `rows ${y - 1} and ${y} are one tone`); }
        const accents = g.flat().length - g.reduce((q, row) => q + main(row)[1], 0);
        assert.ok(accents >= 4 && accents <= 28, `${accents} of 80 pixels stand out of their rows (a few light pixels, not noise)`);
      } else {
        // patches: between a third and four fifths of neighbours differ (all of them: a chessboard; none: plastic)
        assert.ok(apart.length >= .33 * st.length && apart.length <= .82 * st.length, `${kind} seed ${seed}: ${(apart.length / st.length).toFixed(2)} of neighbours differ`);
        assert.ok(new Set(g.flat()).size >= 5, `${kind}: only ${new Set(g.flat()).size} tones on a face`);
      }
      const m = median(apart);
      assert.ok(m >= lo && m <= hi, `${kind}: neighbours that differ are ${m.toFixed(3)} apart, outside ${lo}-${hi}`);
    }
  }
  for (const c of S.mosaicTones('#0c0a0a', 8, 8, { kind: 'hair' }).flat()) assert.ok(luma(c) >= .075, `a hair pixel at ${luma(c).toFixed(3)}`);
  const face = S.mosaicTones('#cf9670', 8, 10, { kind: 'skin', mirror: true });
  for (const row of face) for (let x = 0; x < 4; x++) assert.equal(row[x], row[7 - x]);
  assert.deepEqual(S.mosaicTones('#cf9670', 8, 10, { seed: 9 }), S.mosaicTones('#cf9670', 8, 10, { seed: 9 }));
  assert.notDeepEqual(S.mosaicTones('#cf9670', 8, 10, { seed: 9 }), S.mosaicTones('#cf9670', 8, 10, { seed: 10 }));
  // a narrow strip of metal (3 pixels or fewer) is still a checker: there is no room for rows
  const strip = S.mosaicTones('#8795b4', 3, 8, { kind: 'steel', seed: 2 });
  for (let y = 0; y < 8; y++) for (let x = 1; x < 3; x++) assert.notEqual(strip[y][x], strip[y][x - 1]);
});

test('round 02: a face’s skin is placed by hand: tones a viewer can count, steps of the reference’s size, the same on both halves', () => {
  // the reference, counting every neighbour (critic/reference-notes.md): median 0.16 in shot 11, 0.08-0.25 by row in
  // shot 1, about four in ten neighbours the same tone, feature pixels 0.45-0.72. Round 01's face: 0.023.
  for (const [skin, rows] of [['#d39a74', 10], ['#c58a66', 10], ['#bd8460', 8]]) {
    const g = S.faceTones(skin, 8, rows), st = steps(g), same = st.filter(v => v < .02).length / st.length, differ = st.filter(v => v >= .02);
    assert.ok(median(st) >= .08 && median(st) <= .25, `${skin}: the median step between neighbours is ${median(st).toFixed(3)} (reference 0.08-0.25; round 01 0.023)`);
    assert.ok(same >= .3 && same <= .55, `${skin}: ${(same * 100).toFixed(0)}% of neighbours are one tone (reference about 40%: none is a chessboard, all is plastic)`);
    assert.ok(Math.min(...differ) >= .16 && median(differ) >= .2 && median(differ) <= .3, `${skin}: steps where they are placed are ${Math.min(...differ).toFixed(2)} at least and ${median(differ).toFixed(2)} at the median (the check reads the reference 0.26-0.49 between flat pixels that differ, and a face painted 13-16% read 0.12-0.14)`);
    assert.ok(Math.max(...st) >= .45 && Math.max(...st) <= .72, `${skin}: the largest step, a cheek beside the nose's shade, is ${Math.max(...st).toFixed(2)} (reference 0.45-0.72)`);
    const tones = new Set(g.flat()).size; assert.ok(tones >= 4 && tones <= 6, `${tones} tones: a viewer counts two to four on the reference, and a ramp of ten is a gradient`);
    for (const row of g) for (let x = 0; x < 4; x++) assert.equal(row[x], row[7 - x], 'a face is the same on both halves');
    // the cheeks, under the eyes, are the lightest and the warmest pixels; the jaw's corners the darkest
    const eye = Math.round(rows * (rows > 8 ? .45 : .5)), cheek = g[eye + 1][1], base = g[eye][1];
    assert.ok(luma(cheek) > luma(base) * 1.1 && rgb(cheek)[0] / rgb(cheek)[2] > rgb(base)[0] / rgb(base)[2] * 1.05, 'the cheek is not lighter and warmer than the skin beside the eye (the reference: a salmon cheek (217,98,77))');
    assert.equal(Math.min(...g.flat().map(luma)), luma(g[rows - 1][0]), 'the jaw’s corner is not the darkest pixel');
  }
});

test('round 02: pale cloth carries no stain, and cloth can be designed: a plaid, a stripe, a hem', () => {
  // round 01, F6: linen (225,206,172) with a patch (148,131,106), 36-44% under it. The reference's cloth steps are 15-25% inside a colour.
  for (const seed of [3, 23, 41, 77]) {
    const g = S.mosaicTones('#b9a784', 8, 12, { kind: 'cloth', seed }), st = steps(g);
    assert.ok(Math.max(...st) <= .25, `linen seed ${seed}: a step of ${Math.max(...st).toFixed(2)} between neighbours`);
    assert.ok(Math.min(...g.flat().map(luma)) >= .8 * luma('#b9a784'), `linen seed ${seed}: a pixel ${(Math.min(...g.flat().map(luma)) / luma('#b9a784')).toFixed(2)} of the cloth: a stain`);
  }
  // dark cloth keeps its four tones, and its largest step stays under the reference's plaid (0.67)
  for (const seed of [3, 23]) assert.ok(Math.max(...steps(S.mosaicTones('#2f6f72', 8, 12, { kind: 'cloth', seed }))) <= .45);
  const plaid = S.mosaicTones('#2f6f72', 9, 9, { kind: 'cloth', pattern: 'plaid', form: 0 });
  for (let i = 0; i < 9; i++) { assert.ok(luma(plaid[1][i]) < luma(plaid[0][0]) * .93, 'a plaid’s line is not darker than its field'); assert.ok(luma(plaid[i][4]) < luma(plaid[0][0]) * .93); }
  assert.ok(luma(plaid[1][1]) < luma(plaid[1][0]) * .93, 'where two threads cross the cloth is not darker again');
  assert.equal(plaid[0][0], plaid[2][2]); assert.equal(plaid[0][0], plaid[3][5]);
  const threads = S.mosaicTones('#2f6f72', 9, 9, { kind: 'cloth', pattern: 'plaid', accent: '#7a2a3a', form: 0 });
  assert.ok(rgb(threads[1][0])[0] > rgb(threads[1][0])[2], 'the accent is not the threads’ colour'); assert.equal(threads[0][0], plaid[0][0]);
  const stripe = S.mosaicTones('#4a5a7a', 4, 6, { kind: 'cloth', pattern: 'stripe', form: 0 });
  for (let y = 0; y < 6; y++) { assert.notEqual(stripe[y][0], stripe[y][1]); assert.equal(stripe[y][0], stripe[y][2]); if (y) assert.equal(stripe[y][1], stripe[y - 1][1]); }
  const hem = S.mosaicTones('#5c3a6a', 8, 12, { kind: 'cloth', pattern: 'hem', form: 0 });
  assert.equal(new Set(hem[11]).size, 1); assert.equal(new Set(hem[10]).size, 1); assert.ok(luma(hem[11][0]) < luma(hem[10][0]) * .85, 'a hem is a dark line under a light one');
  // a bare limb is placed too: a lit patch on the upper arm, a crease at the elbow, both a step from the skin
  const arm = S.mosaicTones('#d39a74', 4, 12, { kind: 'skin', pattern: 'limb', form: 0 });
  assert.ok(luma(arm[2][1]) > luma(arm[8][1]) * 1.08 && luma(arm[6][1]) < luma(arm[8][1]) * .92);
});

test('round 02: shade keeps the colour of what it is on: the floor under brown hair is brown, under skin warm, under a grey hood grey', () => {
  // round 01, F4: one cool grey under everything; hair #3a2218 read (30,30,41) in shade (blue over red 1.35), shaded skin
  // saturation 0.17 (the control 0.42), a grey hood (70,71,75) became (45,52,70), saturation 0.36.
  // the reference in shade: brow (40,20,18), skin (107,51,37) saturation 0.65; its darkest 5%: 0.046-0.13.
  const sat = c => (Math.max(...c) - Math.min(...c)) / Math.max(...c), L = c => (.2126 * c[0] + .7152 * c[1] + .0722 * c[2]) / 255;
  const hair = S.floorColour('#3a2218'), skin = S.floorColour('#d39a74'), hood = S.floorColour('#5e646c'), linen = S.floorColour('#b9a784');
  assert.ok(hair[0] > hair[2] * 1.5, `the floor under brown hair is ${hair.map(Math.round)}: not brown`);
  assert.ok(skin[0] > skin[2] * 1.3 && sat(skin) >= .3, `the floor under skin is ${skin.map(Math.round)}: saturation ${sat(skin).toFixed(2)} (the control's shaded skin 0.42)`);
  assert.ok(sat(hood) <= .22, `the floor under a grey hood has saturation ${sat(hood).toFixed(2)}: navy (round 01: 0.36)`);
  for (const c of [hair, skin, hood, linen]) assert.ok(L(c) >= .075 && L(c) <= .17, `a floor at ${L(c).toFixed(3)} as a colour: on screen the shade stops at about 0.6 of it, and the reference's darkest 5% is 0.046-0.13`);
  assert.ok(L(linen) / L(hair) < 2, 'the floor is a floor: nearly one brightness under pale and dark, not a share of the paint');
  // on a figure: the hair's material and the painted face are lit from within in their own colours
  const f = figure(), cv = document.createElement('canvas'); cv.width = 64; cv.height = 80;
  const g = cv.getContext('2d'); g.fillStyle = '#c58a66'; g.fillRect(0, 0, 64, 80); g.fillStyle = '#3a2218'; g.fillRect(0, 64, 64, 16); // skin over a beard
  const plane = new T.Mesh(new T.PlaneGeometry(.5, .625), new T.MeshStandardMaterial({ map: new T.CanvasTexture(cv), transparent: true }));
  f.head.add(plane); f.userData.skinPlane = plane;
  const cap = part(f.head, [.56, .2, .56], [0, .55, 0], '#3a2218'), tunic = part(f.chest, [.56, .3, .36], [0, .2, 0], { all: S.mosaic('#3a2218', 9, 5, { kind: 'hair' }) });
  S.surfaceFigure(f, { skin: '#c58a66' });
  const e = cap.material[0].emissive.clone().convertLinearToSRGB();
  assert.ok(e.r > e.b * 1.5, `a brown cap's floor is (${[e.r, e.g, e.b].map(v => Math.round(v * 255))})`);
  const fm = tunic.material[5].emissiveMap?.image?.data; assert.ok(fm, 'a painted material has no floor of its own picture');
  assert.ok(fm[0] > fm[2] * 1.5, 'the floor of a brown mosaic is not brown');
  const pm = plane.material.emissiveMap?.image?.data; assert.ok(pm, 'the face’s skin plane has no floor (round 01: a beard at L 8 beside a hood at L 83)');
  const beard = (79 * 64 + 32) * 4; assert.ok(L([pm[beard], pm[beard + 1], pm[beard + 2]]) >= .046, 'the beard painted on the face has no floor');
  // black boots painted as a plain colour are lifted to the paint floor
  const boot = part(f.shinL, [.26, .1, .3], [0, -.3, 0], '#060606'); S.surfaceFigure(f, { skin: '#c58a66' });
  const bc = boot.material[0].color.clone().convertLinearToSRGB(); assert.ok(.2126 * bc.r + .7152 * bc.g + .0722 * bc.b >= .075, 'a plain black box was left under the paint floor');
});

test('shade keeps a colour: darker skin is redder, darker steel bluer, and neither goes grey', () => {
  const rb = c => rgb(c)[0] / rgb(c)[2];
  assert.ok(rb(S.tone('#cf9670', .76, 'skin')) > rb('#cf9670') * 1.03, 'skin shade did not go redder');
  assert.ok(rb(S.tone('#8795b4', .62, 'steel')) < rb('#8795b4') * .97, 'steel shade did not go bluer');
  assert.ok(Math.abs(luma(S.tone('#8795b4', .62, 'steel')) / luma('#8795b4') - .62) < .08, 'a tone is that multiple of the colour as seen');
  // the reference's steel reads blue/red 1.17-1.22 on screen under a warm key: its paint cannot be less blue than that
  for (const c of [S.STEEL.base, S.STEEL.mid, S.STEEL.plate]) assert.ok(1 / rb(c) >= 1.2, `steel ${c} is painted blue/red ${(1 / rb(c)).toFixed(2)}`);
  // navy with a few light pixels: the reference's lit steel is L 100-156 of 255 on a body of L 37-76. Round 01's plate,
  // #788096 (0.50 as painted), read L 182 under neutral: a paint lit 1.45 times cannot be over 0.43.
  assert.ok(luma(S.STEEL.plate) <= .43 && luma(S.STEEL.plate) >= .3, `the light steel is painted ${luma(S.STEEL.plate).toFixed(2)}`);
  assert.ok(luma(S.STEEL.base) <= .26 && luma(S.STEEL.mid) < luma(S.STEEL.plate) * .85 && luma(S.STEEL.base) < luma(S.STEEL.mid) * .85, 'the three steels are not three clear steps');
  // cloth in shade keeps its blue as steel does (the reference's dark cloth: plum and navy)
  assert.ok(rb(S.tone('#3d6a4a', .7, 'cloth')) < rb('#3d6a4a') * .99, 'cloth shade went grey');
});

test('the figure’s pixel is 1/16 block: 8 across a head, 10 down a tall one, 4 across a limb', () => {
  assert.equal(S.cellsFor(.5), 8); assert.equal(S.cellsFor(.625), 10); assert.equal(S.cellsFor(.23), 4); assert.equal(S.cellsFor(.75), 12);
});

test('retoneGrid gives a noisy one-tone surface the reference’s steps and keeps the marks on it', () => {
  const base = [61, 106, 74], belt = '#c8a050';
  const grid = Array.from({ length: 12 }, (_, y) => Array.from({ length: 8 }, (_, x) => (y === 8 ? belt : '#' + base.map(c => Math.round(c * (1 + .03 * (rnd(x, y) - .5))).toString(16).padStart(2, '0')).join(''))));
  assert.ok(median(steps(grid.filter((_, y) => y !== 8))) < .03);
  const out = S.retoneGrid(grid, { kind: 'cloth' });
  assert.deepEqual(out[8], grid[8], 'the belt changed');
  assert.ok(median(steps(out.filter((_, y) => y !== 8 && y !== 7)).filter(v => v > .02)) >= .1 && new Set(out.filter((_, y) => y !== 8).flat()).size >= 5, 'the cloth is still one tone');
  assert.ok(luma(S.retoneGrid([['#050505', '#050505'], ['#050505', '#3d6a4a']], { kind: 'cloth', base: '#3d6a4a' })[0][0]) >= .075, 'a black mark was left under the floor');
});

// ------------------------------------------------------------------ geometry
test('a bevelled box keeps the box’s size and face directions, and its cut edges face between two planes', () => {
  const g = S.bevelBox(.5, .2, .4, .015), box = new T.BoxGeometry(.5, .2, .4);
  assert.deepEqual(g.boundingBox.min.toArray().map(v => +v.toFixed(4)), [-.25, -.1, -.2]); assert.deepEqual(g.boundingBox.max.toArray().map(v => +v.toFixed(4)), [.25, .1, .2]);
  assert.equal(g.groups.length, 7);
  const pos = g.attributes.position, nor = g.attributes.normal, uv = g.attributes.uv, P = new T.Vector3(), N = new T.Vector3();
  for (let i = 0; i < pos.count; i++) { P.fromBufferAttribute(pos, i); N.fromBufferAttribute(nor, i); assert.ok(P.dot(N) > 0, 'a face looks inward'); }
  // each face's picture lies as BoxGeometry's does: the corner with uv (0, 1) is on the same side of the box
  for (let gi = 0; gi < 6; gi++) {
    const corner = (geo, grp) => { const idx = geo.index, a = geo.attributes; for (let k = grp.start; k < grp.start + grp.count; k++) { const v = idx ? idx.getX(k) : k; if (a.uv.getX(v) === 0 && a.uv.getY(v) === 1) return [Math.sign(a.position.getX(v)), Math.sign(a.position.getY(v)), Math.sign(a.position.getZ(v))]; } };
    assert.deepEqual(corner(g, g.groups[gi]), corner(box, box.groups[gi]), `face ${gi} is painted the other way round`);
  }
  // the edge between +x and +y faces half way between them
  const e = g.groups[6]; let found = false;
  for (let k = e.start; k < e.start + e.count; k++) { N.fromBufferAttribute(nor, k); if (Math.abs(N.x - Math.SQRT1_2) < 1e-3 && Math.abs(N.y - Math.SQRT1_2) < 1e-3) found = true; }
  assert.ok(found, 'no cut edge between +x and +y');
  assert.equal(S.bevelBox(.5, .2, .4, 0).attributes.position.count, 36, 'no bevel: a plain box');
  assert.ok(uv.count === pos.count);
});

function figure() { // a plain block person: the cast kit's proportions (head 0.5 x 0.625 x 0.5, arm 0.23, hand 0.22)
  return makeFigure({
    name: 'tester', leg: { size: [.24, .75, .24], faces: { all: '#353c52' } },
    torso: { size: [.5, .75, .3], waist: .3, faces: { all: '#3a4258' } },
    arm: { size: [.23, .75, .23], faces: { all: '#3a4258' }, hand: { size: [.22, .12, .22], faces: { all: '#c58a66' } } },
    head: { size: [.5, .625, .5], neck: .01, faces: { all: '#c58a66' } },
  });
}
const piecesOf = f => S.auditFigure(f).pieces;

test('armour stands off the body by the reference’s share: a shell 6-9% of the head, plates on it to 15%, all bevelled', () => {
  const f = figure(); S.helmet(f); S.pauldrons(f); S.breastplate(f); S.cuffs(f); S.belt(f);
  const pcs = piecesOf(f), by = n => pcs.filter(p => p.name === n);
  assert.ok(pcs.length >= 20, `${pcs.length} pieces`);
  // the cut: the reference's edge line is 2-4 px in a close-up, 0.002-0.0044 block; never over 15% of the piece's
  // smallest side (round 01: 1.5 cm on a horn 3 cm thick was a pill with a halo)
  for (const p of pcs) { assert.ok(p.thickness >= .06 && p.thickness <= .26, `${p.name}: ${p.thickness}`); assert.ok(p.bevel >= .002, `${p.name} has no cut edge`); assert.ok(p.bevel <= .15 * p.thin + 2e-4 && p.bevel <= .0071, `${p.name}: a cut of ${p.bevel} on a side of ${p.thin} (7 mm at most: at 1.5 cm a crown's edge was a band 12-15 px wide in a close-up, the reference's a line of 2-4)`); }
  const shell = by('helmet crown')[0].thickness, brow = by('helmet brow')[0].thickness;
  assert.ok(shell >= .06 && shell <= .09, `helmet shell ${shell} (reference 0.06-0.09 at the temple)`);
  assert.ok(brow >= .11 && brow <= .16, `brow plate ${brow} (reference 0.14-0.15)`);
  for (const p of by('pauldron plate')) assert.ok(p.thickness >= .12 && p.thickness <= .22, `pauldron ${p.thickness} (reference about 0.15 a side)`);
  assert.deepEqual(S.judgeAudit(S.auditFigure(f)), []);
});

test('round 02: armour is navy with a few light plates, a helmet covers the back of the head, a trim crosses the pauldron’s front', () => {
  const f = figure(); S.helmet(f); S.pauldrons(f); S.breastplate(f); S.cuffs(f); f.updateMatrixWorld(true);
  const meanOf = o => { const d = o.material[5].map.image.data; let q = 0; for (let i = 0; i < d.length; i += 4) q += (.2126 * d[i] + .7152 * d[i + 1] + .0722 * d[i + 2]) / 255; return q / (d.length / 4); };
  const steel = []; f.traverse(o => { if (o.isMesh && o.userData.surface?.piece && o.userData.surface.kind === 'steel') steel.push(o); });
  const light = steel.filter(o => meanOf(o) >= .9 * luma(S.STEEL.plate)).map(o => o.name);
  // the reference's plates: L 37-76 for the body, a few pixels at 100-156. Round 01 painted eleven of 28 pieces light
  assert.ok(light.length >= 3 && light.length <= 4, `${light.length} of ${steel.length} steel pieces are the light steel (the brow, the boss, the two rims): ${light}`);
  for (const n of ['helmet brow', 'pauldron rim', 'breast boss']) assert.ok(light.includes(n), `${n} is not light: nothing takes the eye`);
  const names = steel.map(o => o.name);
  assert.ok(!names.includes('helmet horn'), 'horns by default: with them the helmet read as a crown');
  // from behind, the back comes down past the lower third of the head (round 01: the lower third of the skull was bare)
  const inv = new T.Matrix4().copy(f.head.matrixWorld).invert(), box = o => new T.Box3().copy(o.geometry.boundingBox).applyMatrix4(new T.Matrix4().multiplyMatrices(inv, o.matrixWorld));
  const back = box(steel.find(o => o.name === 'helmet back')), side = box(steel.find(o => o.name === 'helmet side'));
  assert.ok(back.min.y <= .625 / 3 && side.min.y <= .625 / 3, `the helmet's back ends ${back.min.y.toFixed(2)} up a head of 0.625`);
  assert.ok(back.min.y >= .04, 'the helmet’s back reaches the shoulders: it would cut into a pauldron when the head turns');
  // the pauldron: two steels, and a glowing band across the front of the lame, most of its width (the reference: 140 x 80 px on the pad's front)
  const pad = f.armL.children.find(c => c.name === 'pauldron'), pieceOf = n => pad.children.find(c => c.name === n), lame = pieceOf('pauldron lame'), trim = pieceOf('pauldron trim');
  assert.ok(meanOf(pieceOf('pauldron plate')) > meanOf(lame) * 1.15, 'a pauldron in one steel');
  const tw = trim.geometry.parameters.width, lw = lame.geometry.userData.box[0];
  assert.ok(tw >= .6 * lw, `the trim is ${tw.toFixed(2)} wide on a lame of ${lw.toFixed(2)}: a sliver`);
  assert.ok(trim.position.z - trim.geometry.parameters.depth / 2 < lame.position.z - lame.geometry.userData.box[2] / 2, 'the trim is not on the front of the lame');
  assert.ok(meanOf(lame) < .3, 'the trim is on a light plate: the reference’s trims sit on navy');
  // a gem sits in a dark setting, on the helmet as on the circlet
  const gem = f.props.helmet.children.find(c => c.name === 'helmet gem'), setting = f.props.helmet.children.find(c => c.name === 'helmet gem setting');
  assert.ok(gem && setting && meanOf(setting) < .22 && Math.abs(setting.position.y - gem.position.y) < .01, 'the helmet’s gem is set on the light plate');
});

test('a helmet leaves the brows their skin unless it has a nose guard, and no layer lies flush with another', () => {
  const f = figure(); S.helmet(f); S.pauldrons(f); S.breastplate(f); S.cuffs(f); S.belt(f); f.updateMatrixWorld(true);
  const hh = .625, box = new T.Box3(), inv = new T.Matrix4().copy(f.head.matrixWorld).invert();
  let lowestFront = hh;
  f.props.helmet.traverse(o => { if (!o.isMesh) return; o.geometry.boundingBox ?? o.geometry.computeBoundingBox(); box.copy(o.geometry.boundingBox).applyMatrix4(new T.Matrix4().multiplyMatrices(inv, o.matrixWorld)); if (box.min.z < -.26 && box.min.x < .1 && box.max.x > -.1) lowestFront = Math.min(lowestFront, box.min.y); });
  assert.ok(lowestFront >= hh - .14, `the helmet's front comes ${(hh - lowestFront).toFixed(3)} down the face: over the brows (0.14)`);
  assert.deepEqual(layerConflicts(f).map(k => k.gap), [], 'flush layers flicker (check-film-outfits.mjs)');
});

test('a cuff covers the 2 cm in which the rig’s hand sits inside the arm’s end', () => {
  const f = figure(); S.cuffs(f); f.updateMatrixWorld(true);
  const below = f.armLen * (1 - f.armJoint), cuff = f.foreL.children.find(c => c.name === 'cuff').children.find(c => c.name === 'cuff');
  const b = new T.Box3().copy(cuff.geometry.boundingBox).applyMatrix4(cuff.matrix);
  assert.ok(b.min.y <= -below - .001 && b.max.y >= -below + .021, `cuff ${b.min.y.toFixed(3)}..${b.max.y.toFixed(3)} does not cover ${(-below).toFixed(3)}..${(-below + .02).toFixed(3)}`);
});

test('a hood’s brow strip is wider than the head, and its cloth stands 6% or more off it', () => {
  const f = figure(); S.hood(f, '#5c3a6a', { edge: '#c79a34' }); f.updateMatrixWorld(true);
  const brow = f.props.hood.children.find(c => c.name === 'hood brow');
  assert.ok(brow.geometry.boundingBox.max.x * 2 >= .5 + .01, 'the brow strip is as wide as the head: its ends lie flush with the head’s sides');
  for (const p of piecesOf(f)) assert.ok(p.thickness >= .06 && p.side <= .16, `${p.name}: ${p.thickness}, ${p.side} to the side (a hood is cloth 8% off the head, not a box on it)`);
  f.updateMatrixWorld(true);
  const hb = f.props.hood.children.find(c => c.name === 'hood back'); assert.ok(hb && hb.position.z > .2 && hb.geometry.userData.box[1] >= .6, 'a hood without a back: the back of the head is bare');
  assert.deepEqual(layerConflicts(f).map(k => k.gap), []);
});

test('hair has thickness, and the same shell fits any box head', () => {
  for (const size of [[.5, .625, .5], [.5, .5, .5]]) {
    const f = makeFigure({ name: 'h', leg: { size: [.24, .75, .24], faces: { all: '#333' } }, torso: { size: [.5, .75, .3], faces: { all: '#333' } }, arm: { size: [.23, .75, .23], faces: { all: '#333' } }, head: { size, faces: { all: '#c58a66' } } });
    S.hairShell(f, '#3a2218');
    const crown = piecesOf(f).find(p => p.name === 'hair crown');
    assert.ok(crown && crown.thickness >= .04 && crown.thickness <= .08, `hair ${crown?.thickness} proud (0.05 of the head)`);
  }
});

test('a circlet sits on the hair as a band 9% of the head proud, its gem in a dark setting, with no face in the hair’s plane', () => {
  const f = figure(); S.hairShell(f, '#3a2218'); S.circlet(f); f.updateMatrixWorld(true);
  const pcs = piecesOf(f), band = pcs.find(p => p.name === 'circlet'), boss = pcs.find(p => p.name === 'circlet boss');
  assert.ok(band.thickness >= .06 && band.thickness <= .125, `band ${band.thickness}`); assert.ok(boss.thickness > band.thickness && boss.thickness <= .16);
  const bossMesh = f.head.children.find(c => c.name === 'circlet').children.find(c => c.name === 'circlet boss'), d = bossMesh.material[5].map.image.data;
  let l = 0; for (let i = 0; i < d.length; i += 4) l += (.2126 * d[i] + .7152 * d[i + 1] + .0722 * d[i + 2]) / 255;
  assert.ok(l / (d.length / 4) < .3, 'the gem sits on bright gold: the reference’s trims sit on dark steel (1.85-4 times their surface)');
  assert.deepEqual(layerConflicts(f).filter(k => /circlet/.test(k.a?.name + k.b?.name)).map(k => k.gap), []);
});

test('surfaceFigure gives the acting face’s skin plane the skin’s steps itself, once, and keeps its hair rows', () => {
  const f = figure(), cv = document.createElement('canvas'); cv.width = 64; cv.height = 80;
  const g = cv.getContext('2d'); g.fillStyle = '#c58a66'; g.fillRect(0, 0, 64, 80); g.fillStyle = '#3a2218'; g.fillRect(0, 0, 64, 8); // a face of one tone under a row of hair
  const plane = new T.Mesh(new T.PlaneGeometry(.5, .625), new T.MeshStandardMaterial({ map: new T.CanvasTexture(cv), transparent: true }));
  f.head.add(plane); f.userData.skinPlane = plane;
  S.surfaceFigure(f, { skin: '#c58a66' });
  const at = (x, y) => { const i = ((y * 8 + 4) * 64 + x * 8 + 4) * 4; return [cv.data[i], cv.data[i + 1], cv.data[i + 2]].join(); };
  const skinTones = new Set(); for (let y = 1; y < 10; y++) for (let x = 0; x < 8; x++) skinTones.add(at(x, y));
  assert.ok(skinTones.size >= 5, `the face is still ${skinTones.size} tone(s): painted skin is nearly one tone (FACIAL_ACTING.md limit 2)`);
  for (let x = 0; x < 8; x++) assert.equal(at(x, 0), '58,34,24', 'the hair row was repainted as skin');
  for (let x = 0; x < 4; x++) for (let y = 1; y < 10; y++) assert.equal(at(x, y), at(7 - x, y), 'a face is the same on both halves');
  // a designed skin, not patches at random: the cheeks under the eyes are its lightest pixels, the corners of the jaw its darkest
  const L = (x, y) => { const [r, g2, b] = at(x, y).split(',').map(Number); return .2126 * r + .7152 * g2 + .0722 * b; }, all = []; for (let y = 1; y < 10; y++) for (let x = 0; x < 8; x++) all.push(L(x, y));
  assert.ok(L(1, 6) >= .93 * Math.max(...all) && L(1, 6) >= 1.15 * L(1, 5), 'the cheek is not among the lightest pixels of the face'); assert.equal(L(0, 9), Math.min(...all), 'the jaw’s corner is not the darkest');
  assert.ok(L(1, 6) / L(3, 6) >= 1.3, `a cheek beside the nose's shade is ${(L(1, 6) / L(3, 6)).toFixed(2)} times it (the reference: 1.8-3.3 for a nose block; round 01: 1.02)`);
  const first = Array.from(cv.data); S.surfaceFigure(f, { skin: '#c58a66' });
  assert.deepEqual(Array.from(cv.data), first, 'a second call repainted the face');
});

test('a trim that glows is brighter than every look’s bloom threshold and keeps its colour', () => {
  const g = S.glowTrim(new T.Group(), [.06, .06, .02], [0, 0, 0]), c = g.material.color;
  assert.ok(g.material.isMeshBasicMaterial, 'a lit trim cannot glow in shade');
  assert.ok(Math.max(c.r, c.g, c.b) > 1.05, 'under the bloom threshold of neutral (1.05)');
  assert.ok(Math.min(c.r, c.g, c.b) / Math.max(c.r, c.g, c.b) < .1, 'a glow colour with all three channels in it comes through the tone curve pale (round 01: #39d1cb at 1.5, on the stills)');
  // one channel at zero and a second no more than two thirds of the brightest, as it is seen: #00ffff is white to the tone curve
  const seen = rgb(S.GLOW).sort((a, b) => a - b); assert.ok(seen[0] <= 26 && seen[1] <= .67 * seen[2], `${S.GLOW}: two channels near full`);
  assert.ok(Math.max(c.r, c.g, c.b) <= 2, 'a glow four times over white is a white square: the reference’s gems keep saturation 0.72-0.98');
});

// ------------------------------------------------------------------ a whole figure
test('surfaceFigure redraws a block texture on the figure’s pixel, softens polished metal and puts a floor under it all', () => {
  const f = figure();
  // an arm painted as the kit's `worn` paints it: 16 x 16 random pixels on a face 0.23 wide; and a polished plain helmet
  const noisy = part(f.armL, [.25, .3, .25], [0, -.3, 0], { all: g => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const k = 1 + .2 * (rnd(x, y) - .5); g.r(x / 16, y / 16, 1 / 16 + .002, 1 / 16 + .002, `rgb(${Math.round(58 * k)},${Math.round(66 * k)},${Math.round(88 * k)})`); } } });
  const helm = part(f.head, [.56, .2, .56], [0, .55, 0], '#a4a8ae', { metalness: .85, roughness: .25 });
  const clean = part(f.armR, [.25, .3, .25], [0, -.3, 0], { all: S.mosaic('#3a4258', 4, 5, { kind: 'cloth', seed: 2 }) });
  const before = Array.from(clean.material[5].map.image.data);
  const fine = S.auditFigure(f).paints.map(p => p.finest);
  assert.ok(Math.min(...fine) < 1 / 24, 'the test’s block texture is not finer than the figure’s pixel');
  S.surfaceFigure(f);
  const a = S.auditFigure(f);
  assert.ok(Math.min(...a.paints.map(p => p.finest)) >= 1 / 17, `finest paint 1/${Math.round(1 / Math.min(...a.paints.map(p => p.finest)))} block after`);
  assert.equal(noisy.material[5].map.image.width / 4, 4, 'an arm 0.23 wide is 4 pixels across');
  assert.deepEqual(Array.from(clean.material[5].map.image.data), before, 'a face that was already a clean mosaic was repainted');
  assert.ok(helm.material[0].metalness <= .45 && helm.material[0].roughness >= .4, 'polished metal was left to burn');
  assert.ok(helm.material[0].metalness >= .3 && helm.material[0].userData.surface === 'steel', 'the kit’s metal was taken for cloth: it is steel, softened');
  assert.ok(helm.geometry.userData.bevel > 0 && helm.material.length === 7 && helm.userData.surface.piece, 'the kit’s plain metal box was left square: no edge to catch the light');
  assert.deepEqual(S.judgeAudit(S.auditFigure(f)).filter(q => q.kind === 'square' || q.kind === 'card'), []);
  for (const m of [noisy.material[0], helm.material[0], f.skull.material[0]]) assert.ok(m.emissive.getHex() !== 0, 'no floor under a material');
});

test('a figure for an army keeps materials an army can merge, and the army’s own materials get the floor', () => {
  const f = figure(); S.helmet(f); S.surfaceFigure(f, { floor: false });
  f.traverse(o => { for (const m of [].concat(o.material ?? [])) if (m.isMeshStandardMaterial) assert.equal(m.emissive.getHex(), 0, 'a template with a light of its own cannot be merged into the crowd’s atlas'); });
  const scene = new T.Scene(); scene.add(new T.Mesh(new T.BoxGeometry(1, 1, 1), new T.MeshStandardMaterial()));
  const fake = (sc, o) => { for (const metalness of [.35, 0]) sc.add(new T.InstancedMesh(new T.BoxGeometry(.2, .2, .2), new T.MeshStandardMaterial({ color: '#3d4c66', metalness }), o.n)); return { size: o.n }; };
  const { army, meshes } = S.createSurfacedArmy(scene, fake, { n: 14 });
  assert.equal(army.size, 14); assert.equal(meshes.length, 2);
  assert.ok(meshes[0].userData.skyOn >= .5 && typeof meshes[0].onBeforeRender === 'function', 'the crowd’s steel does not take the sky');
  assert.equal(meshes[1].userData.skyOn, undefined, 'the crowd’s cloth reflects the sky');
  assert.ok(meshes[0].material.emissive.getHex() !== 0, 'the crowd has no floor');
  assert.equal(scene.children[0].material.emissive.getHex(), 0, 'the set was given the figures’ floor');
});

test('the audit faults the cast kit’s way of building armour: block textures, a plain polished box, neutral metal, black paint', () => {
  const f = figure();
  part(f.head, [.56, .23, .56], [0, .58, 0], { all: g => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) g.r(x / 16, y / 16, 1 / 16 + .002, 1 / 16 + .002, rnd(x, y) < .5 ? '#a4a8ae' : '#9a9ea4'); } }, { metalness: .7, roughness: .35 }).userData.surface = { kind: 'steel', piece: true, name: 'kit helmet' };
  part(f.chest, [.51, .3, .31], [0, .25, 0], '#060606'); // a layer 0.5 cm proud, painted black
  const kinds = new Set(S.judgeAudit(S.auditFigure(f)).map(p => p.kind));
  for (const k of ['noise', 'square', 'steel-warm', 'black', 'paint', 'card']) assert.ok(kinds.has(k), `the kit's armour was not faulted for ${k}: ${[...kinds]}`);
});

test('round 02: the audit judges what is drawn and worn: not a hidden crown, not a sword in the hand or a shield on the arm, and a hat is not bulk', () => {
  const f = figure();
  const crown = part(f.head, [.9, .3, .9], [0, .7, 0], '#e8bd38', { metalness: .9, roughness: .2 }); crown.visible = false;                  // kept for a later scene
  part(f.handR, [.06, .9, .02], [0, .4, 0], '#e4e8f0', { metalness: .9, roughness: .2 });                                                    // a sword
  const shield = new T.Group(); f.armL.add(shield); part(shield, [.62, .94, .07], [0, -.32, -.16], '#8a1a1a'); f.props.shield = shield;        // a shield on the arm
  part(f.head, [.57, .2, .57], [0, .725, 0], { all: S.mosaic('#2b6f86', 9, 3, { kind: 'cloth' }) });                                         // a flat cap: 0.2 above the head, 7% to its sides
  assert.deepEqual(S.judgeAudit(S.auditFigure(f)), [], 'round 01: 519 problems on a page of the series, most of them for shields, swords and hidden props');
  // what is worn is still judged: a pauldron 40% of the arm to the side is bulk, and polished armour is a card
  part(f.armL, [.42, .17, .35], [0, .03, 0], { all: S.mosaic('#48526a', 7, 3, { kind: 'steel' }) }).userData.surface = { kind: 'steel', piece: true, name: 'big pad' };
  const k2 = S.judgeAudit(S.auditFigure(f)); assert.ok(k2.some(q => q.kind === 'bulk' && /big pad/.test(q.problem)), JSON.stringify(k2));
  crown.visible = true; assert.ok(S.judgeAudit(S.auditFigure(f)).some(q => q.kind === 'card'), 'a polished crown that is drawn was not judged');
  // a cast-kit figure's own metal piece after the one call: softened and given an edge, and its size (the series' design,
  // which the call cannot change) is a note, not a problem; before the call it is a problem like any other
  const g = figure(), pad = part(g.armL, [.33, .17, .35], [-.03, .03, 0], '#d8aa38', { metalness: .6, roughness: .42 });
  assert.ok(S.judgeAudit(S.auditFigure(g)).some(q => q.kind === 'bulk'), 'a pauldron 35% of the arm to the side is not bulk');
  S.surfaceFigure(g);
  const after = S.judgeAudit(S.auditFigure(g));
  assert.ok(pad.userData.surface.kit && after.some(q => q.kind === 'kit' && /35%/.test(q.problem)), JSON.stringify(after)); assert.ok(!after.some(q => q.kind === 'bulk' || q.kind === 'square'));
});

test('round 02: a painted picture is read cell by cell as its most common colour, and thin contrasty lines are kept one pixel wide', () => {
  // Haldor's chest as the cast kit paints it, 40 x 60 on a face of 8 x 12 pixels: noisy blue, a cream centre, a gold
  // edge 2 px wide either side of it (0.48 of a pixel), a belt. Round 01 took a cell's colour as three separate medians.
  const W = 40, H = 60, d = new Uint8ClampedArray(W * H * 4), blue = [27, 71, 164], gold = [232, 189, 56], cream = [236, 230, 218], belt = [74, 44, 20];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = 1 + .2 * (rnd(x >> 1, y >> 2) - .5); let c = blue.map(v => v * k);
    if (x >= 14 && x < 27) c = cream; if (x === 11 || x === 12 || x === 26 || x === 27) c = gold; if (y >= 40 && y < 45) c = belt;
    if (x === 3 && y === 22) c = [255, 255, 120]; // a rivet one texel wide
    d.set([...c, 255], (y * W + x) * 4);
  }
  const { grid } = S.regridPixels(d, W, H, 8, 12), isC = (h, c, t = 60) => Math.abs(rgb(h)[0] - c[0]) + Math.abs(rgb(h)[1] - c[1]) + Math.abs(rgb(h)[2] - c[2]) < t;
  for (const y of [0, 3, 6, 10]) {
    assert.ok(isC(grid[y][2], gold) && isC(grid[y][5], gold), `row ${y}: the gold edges were dropped (${grid[y].join(' ')})`);
    assert.ok(isC(grid[y][3], cream) && isC(grid[y][4], cream)); for (const x of [0, 1, 6, 7]) assert.ok(isC(grid[y][x], blue, 90), `row ${y}, ${x}: ${grid[y][x]}`);
  }
  for (let x = 0; x < 8; x++) assert.ok(isC(grid[8][x], belt), 'the belt');
  assert.ok(isC(grid[4][0], blue, 90), 'a rivet finer than a pixel was kept or smeared');
  // every cell's colour is a colour of the picture: never the middle red, the middle green and the middle blue of two colours
  for (const row of grid) for (const h of row) assert.ok([blue, gold, cream, belt].some(c => isC(h, c, 90)), `${h} is on nothing in the picture (round 01: a blue trim came out pink (181,138,141))`);
  // a pauldron's front, 21 x 11: gold plates over a blue trim that fills half of the last row of pixels
  const P = new Uint8ClampedArray(21 * 11 * 4); for (let y = 0; y < 11; y++) for (let x = 0; x < 21; x++) P.set([...(y >= 9 ? blue : [216, 170, 56].map(v => v * (1 + .28 * (rnd(x >> 1, y) - .5)))), 255], (y * 21 + x) * 4);
  for (const h of S.regridPixels(P, 21, 11, 5, 3).grid[2]) assert.ok(isC(h, blue), `the trim's row holds ${h}`);
  assert.deepEqual(S.commonColour([[10, 20, 200], [10, 20, 200], [10, 20, 200], [240, 200, 40], [240, 200, 40]]).map(Math.round), [10, 20, 200]);
});

test('round 02: the cast kit’s painted face is cleaned, stays clean when the expression redraws it, and keeps its features', () => {
  // the kit's face: skin as noise on 16 x 20 (twice as fine as the figure's pixel), eyes, brows and a mouth on the same plane
  const f = figure(), cv = document.createElement('canvas'); cv.width = 128; cv.height = 160;
  const ctx = cv.getContext('2d'), tex = new T.CanvasTexture(cv), skin = [190, 142, 110];
  const plane = new T.Mesh(new T.PlaneGeometry(.5, .625), new T.MeshStandardMaterial({ map: tex, transparent: true, alphaTest: .5 })); f.head.add(plane);
  const P = (x, y, c, w = 1, h = 1) => { ctx.fillStyle = c; ctx.fillRect(x * 8, y * 8, w * 8, h * 8); };
  let drawn = 0;
  f.face = { plane, set(e = {}) { drawn++; for (let y = 0; y < 20; y++) for (let x = 0; x < 16; x++) P(x, y, 'rgb(' + skin.map(v => Math.round(v * (1 + .12 * (rnd(x, y) - .5)))).join(',') + ')'); for (const x0 of [2, 10]) { P(x0, 8, '#ebe6de', 4, 2); P(x0 + 1, 8, '#2a7e56', 2, 2); P(x0, 6, '#3a2010', 4, 1); } P(5, 17, e.mouthOpen ? '#2a0e0a' : '#7a5844', 6, e.mouthOpen ? 2 : 1); tex.needsUpdate = true; } };
  const at = (x, y) => { const i = ((y * 8 + 4) * 128 + x * 8 + 4) * 4; return [cv.data[i], cv.data[i + 1], cv.data[i + 2]]; }, hexAt = (x, y) => '#' + at(x, y).map(v => v.toString(16).padStart(2, '0')).join('');
  f.face.set({});
  assert.ok(S.judgeAudit(S.auditFigure(f)).some(q => q.kind === 'noise'), 'the kit’s speckled face is not seen by the audit (round 01: the check could not see it)');
  const done = S.surfaceFigure(f, { skin: '#be8e6e' });
  assert.equal(done.face, 'kit');
  const skinCells = () => { const out = []; for (let y = 0; y < 20; y++) for (let x = 0; x < 16; x++) { const c = at(x, y); if (!['#ebe6de', '#2a7e56', '#3a2010', '#7a5844', '#2a0e0a'].includes(hexAt(x, y))) out.push(hexAt(x, y)); } return out; };
  assert.ok(new Set(skinCells()).size <= 6, `${new Set(skinCells()).size} skin colours after the call: still noise`);
  for (let y = 0; y < 20; y += 2) for (let x = 0; x < 16; x += 2) { const q = [hexAt(x, y), hexAt(x + 1, y), hexAt(x, y + 1), hexAt(x + 1, y + 1)].filter(h => skinCells().includes(h)); assert.ok(new Set(q).size <= 1, `figure pixel ${x / 2},${y / 2} holds ${new Set(q).size} skin tones`); }
  assert.deepEqual(at(3, 8), [42, 126, 86], 'the iris'); assert.deepEqual(at(2, 8), [235, 230, 222], 'the white of the eye'); assert.deepEqual(at(3, 6), [58, 32, 16], 'the brow'); assert.deepEqual(at(6, 17), [122, 88, 68], 'the lips');
  assert.deepEqual(S.judgeAudit(S.auditFigure(f)).filter(q => q.kind === 'noise'), []);
  // a new expression redraws the whole face as noise: it is cleaned again, and the open mouth is there
  const before = drawn; f.face.set({ mouthOpen: 1 });
  assert.equal(drawn, before + 1); assert.deepEqual(at(6, 18), [42, 14, 10], 'the open mouth');
  assert.ok(new Set(skinCells()).size <= 6, 'the face went back to noise at the first change of expression');
  assert.ok(plane.material.emissiveMap, 'the kit’s face has no floor');
  // an army's template with an acting face hides the kit's painted face, but the crowd draws that face on every copy
  // (cineCrowd.js captures it once for each expression): for a template (floor: false) it is cleaned as well
  const colours = canvas => { const q = new Set(); for (let i = 0; i < canvas.data.length; i += 4 * 8) q.add(canvas.data[i] << 16 | canvas.data[i + 1] << 8 | canvas.data[i + 2]); return q.size; };
  for (const [floor, clean] of [[false, true], [true, false]]) {
    const t = figure(), kc = document.createElement('canvas'); kc.width = 128; kc.height = 160; const kx = kc.getContext('2d'), kt = new T.CanvasTexture(kc);
    const kitPlane = new T.Mesh(new T.PlaneGeometry(.5, .625), new T.MeshStandardMaterial({ map: kt, transparent: true, alphaTest: .5 })); kitPlane.visible = false; t.head.add(kitPlane);
    const sc = document.createElement('canvas'); sc.width = 64; sc.height = 80; const sx = sc.getContext('2d'); sx.fillStyle = '#be8e6e'; sx.fillRect(0, 0, 64, 80);
    const skinPlane = new T.Mesh(new T.PlaneGeometry(.5, .625), new T.MeshStandardMaterial({ map: new T.CanvasTexture(sc), transparent: true })); t.head.add(skinPlane); t.userData.skinPlane = skinPlane;
    t.face = { plane: kitPlane, acting: {}, set() { for (let y = 0; y < 20; y++) for (let x = 0; x < 16; x++) { kx.fillStyle = 'rgb(' + skin.map(v => Math.round(v * (1 + .12 * (rnd(x, y) - .5)))).join(',') + ')'; kx.fillRect(x * 8, y * 8, 8, 8); } kt.needsUpdate = true; } };
    S.surfaceFigure(t, { skin: '#be8e6e', floor }); t.face.set({ smile: 1 });
    assert.equal(colours(kc) <= 6, clean, `floor ${floor}: the hidden kit face holds ${colours(kc)} colours`);
  }
});

test('round 02: an army of several templates deals its slots in turn, audits its templates and names one that was not surfaced', () => {
  const scene = new T.Scene(), drawn = [];
  const fake = (sc, o) => { const fig = o.figure(); sc.add(new T.InstancedMesh(new T.BoxGeometry(.2, .2, .2), new T.MeshStandardMaterial({ color: '#3d4c66' }), o.n)); const a = { size: o.n, name: fig.name, draw(list) { drawn.push([fig.name, list.map(q => q.i)]); }, hide() {} }; return a; };
  const mk = (name, surfaced) => () => { const f = figure(); f.name = name; S.helmet(f); if (surfaced) S.surfaceFigure(f, { floor: false }); return f; };
  const { army, templates, meshes } = S.createSurfacedArmy(scene, fake, { n: 14, figures: [mk('a', true), mk('b', true), mk('c', false)] });
  assert.equal(meshes.length, 3); assert.equal(templates.length, 3);
  army.draw(Array.from({ length: 14 }, (_, i) => ({ i })));
  assert.deepEqual(drawn.map(q => q[1].length), [5, 5, 4]); assert.deepEqual(drawn[1][1].slice(0, 3), [1, 4, 7], 'the slots are not dealt in turn: a rank is three blocks of one man each');
  assert.deepEqual(templates.map(q => q.problems.some(k => k.kind === 'army')), [false, false, true], 'a template that was not surfaced is not named');
  assert.ok(templates.every(q => q.audit.pieces.length >= 5 && q.copies === 5));
  assert.ok(meshes.every(m => m.userData.surfaceArmy && m.userData.surfaceTemplates === templates));
});

test('a plate is painted as an object lit from above: its top lighter than its front, its sides darker, its underside darkest, its cut edges palest', () => {
  const p = S.plate(new T.Group(), [.5, .5, .5], [0, 0, 0], { kind: 'steel', colour: '#8795b4' }); // 8 x 8 pixels a face: enough for a mean
  const mean = m => { if (!m.map) { const c = m.color.clone().convertLinearToSRGB(); return .2126 * c.r + .7152 * c.g + .0722 * c.b; } const d = m.map.image.data; let s = 0; for (let i = 0; i < d.length; i += 4) s += (.2126 * d[i] + .7152 * d[i + 1] + .0722 * d[i + 2]) / 255; return s / (d.length / 4); };
  const [right, left, top, bottom, back, front, edge] = p.material.map(mean);
  assert.ok(top > front * 1.1, `top ${top.toFixed(3)} is not a step above the front ${front.toFixed(3)}`);
  assert.ok(right < front * .92 && left < front * .92, 'the sides are not a step down');
  assert.ok(bottom < front * .65, `the underside ${bottom.toFixed(3)} is not two steps down`);
  assert.ok(edge > top && edge <= front * 1.25, `the cut edge (${edge.toFixed(2)}) is the palest tone of the plate and no more than 1.25 times its front (${front.toFixed(2)}): a paler edge blooms into a halo (round 01: 10-15 px beyond a helmet's horn)`);
  assert.ok(back < front);
});

test('steel takes the sky: a plate reflects the scene’s environment at its own strength, cloth does not', () => {
  const steel = S.plate(new T.Group(), [.3, .15, .3], [0, 0, 0], { kind: 'steel' }), cloth = S.plate(new T.Group(), [.3, .15, .3], [0, 0, 0], { kind: 'cloth', colour: '#5c3a6a' });
  const sky = new T.Texture(), scene = { environment: sky };
  assert.equal(typeof cloth.userData.skyOn, 'undefined');
  steel.onBeforeRender(null, scene);
  for (const m of steel.material) { assert.equal(m.envMap, sky); assert.ok(m.envMapIntensity >= .5, 'at the scene’s 0.15 a plate facing up reflects almost nothing'); }
  steel.onBeforeRender(null, { environment: null });
  assert.equal(steel.material[0].envMap, null, 'a look without a sky left the last one on the plate');
});

test('the acting face’s own pieces are left to the face: not repainted, not lit from within, not counted as clothing', () => {
  const f = figure();
  const brow = new T.Mesh(new T.BoxGeometry(.16, .03, .008), new T.MeshStandardMaterial({ color: '#2a1b15', roughness: .6 })); brow.name = 'face:brow-1'; brow.position.set(-.1, .42, -.254); f.head.add(brow);
  S.surfaceFigure(f);
  assert.equal(brow.material.roughness, .6); assert.equal(brow.material.emissive.getHex(), 0, 'a brow given the floor’s light no longer sits in the face’s own exposure');
  const a = S.auditFigure(f);
  assert.equal(a.pieces.filter(p => /^face:/.test(p.name)).length, 0, 'a brow 0.8% of the head proud was called paint');
  assert.deepEqual(S.judgeAudit(a).filter(p => p.kind === 'paint' || p.kind === 'square'), []);
});
