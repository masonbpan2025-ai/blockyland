// The bloom's threshold follows the frame (src/cinema/cineBloom.js; cineRender.js `present`). UnrealBloomPass's high-pass keeps
// the whole colour of every pixel over the threshold; the blur of it is laid over the picture. Modelled here with the high-pass and a
// mean (a wide blur's level far from any edge), on synthetic frames: a white hall and a night street.
import test from 'node:test';
import assert from 'node:assert/strict';
import { bloomThreshold, medianOf, lumaOf, BLOOM_K } from '../src/cinema/cineBloom.js';

const highPass = (frame, thr) => frame.map(l => (l > thr ? l : 0));
const mean = a => a.reduce((s, v) => s + v, 0) / a.length;
/** HDR luminance of a frame: n pixels, `share` of them `bright` (the walls and floor), the rest `dark` (a shadowed corner), a few `lamp`s. */
const frame = (n, share, bright, dark, lamps = 0, lamp = 8) => Array.from({ length: n }, (_, i) => (i < lamps ? lamp : i < n * share ? bright : dark));
const STRENGTH = .22, BASE = 1.05;   // clip 3's look: bloom .22, threshold 1.05

test('a white hall: the look threshold blooms the whole picture, the relative one only the lamps', () => {
  const hall = frame(1000, .8, 1.9, .3, 5);                       // 80% white walls at 1.9, a shadowed fifth at .3, five windows
  const veilBefore = STRENGTH * mean(highPass(hall, BASE));        // the veil the blur lays over the dark corner
  const thr = bloomThreshold(BASE, medianOf(hall));
  const veilAfter = STRENGTH * mean(highPass(hall, thr));
  assert.ok(veilBefore > .3, `before: the veil lifts the dark ${veilBefore.toFixed(2)} (HDR) over the black point`);
  assert.ok(veilAfter < .06, `after: only the windows bloom, the veil is ${veilAfter.toFixed(3)}`);
  assert.ok(thr > 2.8 && thr < 3.2, `the threshold rose to ${thr.toFixed(2)} = 1.6 x the median 1.9`);
});

test('a frame with a dark middle is bloomed as it always was', () => {
  const night = frame(1000, .05, 1.5, .08, 6, 6);                  // a night street: a few lit windows, lamps, the rest dark
  assert.equal(bloomThreshold(BASE, medianOf(night)), BASE);
  const day = frame(1000, .5, .9, .4, 3, 6);                       // a day scene whose middle is .65: 1.6 x .65 = 1.04 < 1.05
  assert.equal(bloomThreshold(BASE, medianOf(day)), BASE);
});

test('the threshold never goes below the look\'s, and a missing median changes nothing', () => {
  assert.equal(bloomThreshold(.95, 0), .95);
  assert.equal(bloomThreshold(.95, NaN), .95);
  assert.equal(bloomThreshold(.95, undefined), .95);
  assert.equal(bloomThreshold(.95, 1), 1.6);
  assert.equal(BLOOM_K, 1.6);
});

test('medianOf and lumaOf', () => {
  assert.equal(medianOf([3, 1, 2]), 2); assert.equal(medianOf([1, 2, 3, 4]), 2.5); assert.equal(medianOf([]), 0);
  assert.ok(Math.abs(lumaOf(1, 1, 1) - 1) < 1e-9); assert.ok(lumaOf(0, 1, 0) > lumaOf(1, 0, 0));
});

test('the glow\'s energy is capped in a bright frame only: a white hall keeps a little glow, a night street with lamps is untouched', async () => {
  const { bloomStrength, passedOf, BLOOM_CAP } = await import('../src/cinema/cineBloom.js');
  const hall = frame(1000, .8, 1.3, .3, 5);                       // the measured hall: median 0.69-1.3, a tenth of it over the threshold
  const med = medianOf(hall), passed = passedOf(hall, bloomThreshold(BASE, med));
  assert.equal(bloomStrength(.22, .5, .05), .22, 'a dark middle (a night street, a bright lamp share): untouched');
  assert.equal(bloomStrength(.22, .02, .8), .22, 'a bright frame with a few lamps (under the cap): untouched');
  const scaled = bloomStrength(.22, .13, .69);
  assert.ok(Math.abs(scaled * .13 - .22 * BLOOM_CAP) < 1e-9, 'in a bright frame the veil strength x passed is held at strength x cap');
  assert.ok(scaled < .22 * .35, `clip 3's hall (passed .13): the strength goes from .22 to ${scaled.toFixed(3)}`);
  const mid = bloomStrength(.22, .13, .3);                           // between the two bounds: part of the way
  assert.ok(mid < .22 && mid > scaled, `blended at a median of .3: ${mid.toFixed(3)}`);
  assert.ok(passedOf(hall, BASE) > .9 && passed < .05 && passedOf([], 1) === 0, 'passedOf: the whole hall is over the look threshold, only the lamps over the relative one');
});
