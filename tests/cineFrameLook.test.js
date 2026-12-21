// The two numbers film/scripts/check-film-render.mjs reads off a finished frame (src/cinema/cineFrameLook.js), on synthetic frames:
// a milky one against a contrasty one, and a face of hard edges against the same face blurred. Calibrated on episode 2's renders:
// clip 3's hall 0.23-0.30 / 0.44-0.51 washed, sound shots under; clip 4's bors2 soft at 0.08, sharp close-ups 0.13-0.40.
import test from 'node:test';
import assert from 'node:assert/strict';
import { washOf, isWashed, grayOf, sharpnessAt, isSoftEdge, isSoft, edgeSharpness, SOFT_EDGE, SOFT_AT, WASH } from '../src/cinema/cineFrameLook.js';

const W = 240, H = 135;
const frame = f => { const a = new Uint8ClampedArray(W * H * 4); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const v = f(x, y), i = (y * W + x) * 4; a[i] = a[i + 1] = a[i + 2] = v; a[i + 3] = 255; } return a; };

test('a milky hall is washed, the same hall with its black point down is not', () => {
  const milky = frame((x, y) => 110 + (x * 3 % 140));              // 0.43..0.98: nothing darker than 0.43
  const crisp = frame((x, y) => (x * 3 % 256));                    // the whole range, 0..1
  assert.ok(isWashed(washOf(milky, W, H)), JSON.stringify(washOf(milky, W, H)));
  assert.ok(!isWashed(washOf(crisp, W, H)), JSON.stringify(washOf(crisp, W, H)));
  assert.equal(WASH.p2, .2);
});

test('the letterbox and the subtitle band are not read: a black bar over the top and a white band under do not change the wash', () => {
  const plain = frame(() => 140), barred = frame((x, y) => (y < H * .09 ? 0 : y > H * .8 ? 255 : 140));
  assert.deepEqual(washOf(plain, W, H), washOf(barred, W, H));
});

test('a face of hard edges is sharp, the same face blurred is soft', () => {
  const face = frame((x, y) => ((Math.floor(x / 6) + Math.floor(y / 6)) % 2 ? 230 : 30));   // blocks of skin and shadow
  const sharp = sharpnessAt(grayOf(face, W, H), W, H, W / 2, H * .4, 20);
  const soft = frame((x, y) => 128 + 40 * Math.sin(x / 25) * Math.sin(y / 25));            // the same area as a gentle gradient
  const blurred = sharpnessAt(grayOf(soft, W, H), W, H, W / 2, H * .4, 20);
  assert.ok(sharp > .3 && !isSoftEdge(sharp), `sharp ${sharp}`);
  assert.ok(blurred < SOFT_AT && isSoftEdge(blurred), `blurred ${blurred}`);
});

test('a point out of the picture, or only in the bars, is not measured', () => {
  const g = grayOf(frame(() => 100), W, H);
  assert.equal(sharpnessAt(g, W, H, W + 50, H / 2, 20), null);
  assert.equal(sharpnessAt(g, W, H, W / 2, H * .95, 20), null);
  assert.equal(isSoftEdge(null), false); assert.equal(isSoft(null), false);
});

// ---- the contrast-relative measure the check uses (edgeSharpness). Calibrated on episode 2's frames (480x270, 90th percentile of 2 x central difference / the 4-pixel step):
//   blurred: old clip 4 bors2 0.35-0.40, old clip 13 under 0.34-0.35;  sharp: clip 9's dark night close-ups 0.92-0.96 (plain gradient 0.057-0.084: the false SOFTs),
//   clip 16 dusk inserts 0.59-0.77, clip 5 guards 0.96, clip 3 yanF 0.77, the fixed bors2 0.98, the fixed under 0.87, decree1 0.88.
const blocks = (lo, hi, size = 6) => frame((x, y) => ((Math.floor(x / size) + Math.floor(y / size)) % 2 ? hi : lo));
/** a separable box blur of a frame, `r` pixels each way, twice: the edges become ramps */
const blur = (a, r) => { let src = Uint8ClampedArray.from(a); for (let pass = 0; pass < 2; pass++) { const out = new Uint8ClampedArray(src.length); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let sum = 0, n = 0; for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const xx = x + dx, yy = y + dy; if (xx >= 0 && xx < W && yy >= 0 && yy < H) { sum += src[(yy * W + xx) * 4]; n++; } } const i = (y * W + x) * 4; out[i] = out[i + 1] = out[i + 2] = sum / n; out[i + 3] = 255; } src = out; } return src; };

test('a dark face with sharp edges passes, a bright blurred one fails: the measure is relative to the contrast', () => {
  const dark = blocks(20, 55, 20), bright = blocks(40, 230, 20), darkBlur = blur(dark, 3), brightBlur = blur(bright, 3);   // dark: luma 0.08-0.22 (a night hall's skin)
  const m = a => edgeSharpness(grayOf(a, W, H), W, H, W / 2, H * .4, 40);
  const [d, b, dB, bB] = [m(dark), m(bright), m(darkBlur), m(brightBlur)];
  assert.ok(d && b && dB && bB, JSON.stringify({ d, b, dB, bB }));
  assert.ok(!isSoft(d) && !isSoft(b), `sharp, dark ${d.s90} and bright ${b.s90}`);
  assert.ok(isSoft(dB) && isSoft(bB), `blurred, dark ${dB.s90} and bright ${bB.s90}`);
  // the plain gradient cannot tell the dark sharp face from the blurred bright one: the reason for the new measure
  const plain = a => sharpnessAt(grayOf(a, W, H), W, H, W / 2, H * .4, 40);
  assert.ok(plain(dark) < plain(brightBlur) * 1.5 || isSoftEdge(plain(dark)), `plain: dark sharp ${plain(dark)}, bright blurred ${plain(brightBlur)}`);
});

test('a window with no edges to judge is not measured, and SOFT_EDGE is the calibrated half', () => {
  assert.equal(edgeSharpness(grayOf(frame(() => 100), W, H), W, H, W / 2, H * .4, 40), null);
  assert.equal(SOFT_EDGE, .43); assert.equal(isSoft({ s90: .46 }), false);
  assert.equal(isSoft({ s90: .38 }), true); assert.equal(isSoft({ s90: .59 }), false); assert.equal(isSoft(null), false);
});
