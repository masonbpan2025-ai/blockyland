// A face is not a plane (src/cinema/cineLook.js lookLens `depth`; B-51). The lens is focused on the eyes; the near side of the head (nose, cheeks, a crown) lies a quarter
// of a block nearer. With the background blur of a close look (40-52 px at infinity) at 1-3 m, that side was 4-8 px out of focus and the whole face read soft
// (episode 2: clip 9's close-ups, clip 5's Wylan). The blur is measured here with the renderer's own optics (cineLens.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { LOOKS, lookLens, FACE_BLUR_PX, FACE_DEPTH } from '../src/cinema/cineLook.js';
import { apertureRadius, blurDiameterPx } from '../src/cinema/cineLens.js';

const p11 = fov => 1 / Math.tan(fov * Math.PI / 360);
/** Blur (px diameter, 1080 high) of a point at `z` for a lens at `fstop` focused at `f`. */
const blurAt = (fov, fstop, f, z) => blurDiameterPx(z, f, apertureRadius(fov, fstop), p11(fov), 1080);
const look = { blur: { close: 52, medium: 14, wide: 4, far: 20 } };

test('a close-up with the head\'s depth given keeps the near side of the head inside 2.5 px; without it the near side was out of focus', () => {
  for (const [fov, f] of [[27, 1.7], [27, 2.9], [30, 2.3], [28, 2.6], [40, 1.2]]) {
    const before = lookLens(look, fov, f, 'close').fstop, after = lookLens(look, fov, f, 'close', FACE_DEPTH).fstop;
    const near = f - FACE_DEPTH, bBefore = blurAt(fov, before, f, near), bAfter = blurAt(fov, after, f, near);
    assert.ok(bBefore > 3.5, `before (fov ${fov}, ${f} m): the near side is ${bBefore.toFixed(1)} px soft`);
    assert.ok(bAfter <= FACE_BLUR_PX + .1, `after (fov ${fov}, ${f} m): ${bAfter.toFixed(2)} px`);
    assert.ok(after > before, 'a smaller aperture: a larger f-number');
  }
});

test('a shot where the head is a small part of the depth is not changed: a medium or wide shot, a far subject, no depth', () => {
  assert.equal(lookLens(look, 30, 6, 'medium', FACE_DEPTH).fstop, lookLens(look, 30, 6, 'medium').fstop);
  assert.equal(lookLens(look, 30, 20, 'wide', FACE_DEPTH).fstop, lookLens(look, 30, 20, 'wide').fstop);
  assert.equal(lookLens(look, 27, 2.9, 'close', 0).fstop, lookLens(look, 27, 2.9, 'close').fstop);
  assert.equal(lookLens({ blur: undefined }, 27, 2.9, 'close', FACE_DEPTH).fstop, 0);
});

test('the background still goes soft: at infinity the capped lens blurs by the face budget scaled by distance, not by zero', () => {
  const f = 2.9, fstop = lookLens(look, 27, f, 'close', FACE_DEPTH).fstop, far = blurAt(27, fstop, f, 1e9);
  assert.ok(far > 15 && far < 52, `the background at infinity is ${far.toFixed(1)} px (look 52, the far blur adds the rest)`);
});

test('a head too near to have a far side (distance under the depth) is left as the look says', () => {
  assert.equal(lookLens(look, 27, .2, 'close', FACE_DEPTH).fstop, lookLens(look, 27, .2, 'close').fstop);
  assert.ok(LOOKS.natural.blur.close > 0);
});
