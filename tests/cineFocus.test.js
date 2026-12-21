// Which face the lens focuses on (src/cinema/cineFocus.js; the look rig's `shots`, cineLook.js): the subject's eyes, unless another
// head covers them. The numbers are episode 2 clip 4's `bors2` at 9.0 s as the render drew it (B-49).
import test from 'node:test';
import assert from 'node:assert/strict';
import { headCovering } from '../src/cinema/cineFocus.js';

const P = (x, y, z) => ({ x, y, z });
const cam = P(4486.81, 5.83, 52.53), haldorFace = P(4488.46, 5.86, 50.57);
const bors = { at: P(4487.84, 5.59 + .318, 50.97), r: .318, ref: 'bors' };

test('bors2 as rendered: Bors\'s head is between the lens and Haldor\'s face, so the picture shows Bors', () => {
  assert.equal(headCovering(cam, haldorFace, [bors])?.ref, 'bors');
});

test('the same two heads with the lens moved round (13 degrees of Bors off the axis): Haldor\'s eyes are the focus', () => {
  const round = P(4487.70, 5.83, 53.05);
  assert.equal(headCovering(round, haldorFace, [bors]), null);
});

test('a head beside the line, behind the subject, behind the lens or farther than the eyes covers nothing', () => {
  const side = { at: P(4487.0, 6.0, 51.9), r: .3 }, behind = { at: P(4489.4, 5.9, 49.4), r: .3 }, back = { at: P(4486.5, 5.9, 54), r: .3 };
  assert.equal(headCovering(cam, haldorFace, [side]), null);
  assert.equal(headCovering(cam, haldorFace, [behind]), null);
  assert.equal(headCovering(cam, haldorFace, [back]), null);
  assert.equal(headCovering(cam, haldorFace, []), null);
});

test('of two heads in line the nearer to the lens is the face shown', () => {
  const far = { at: P(4487.7, 5.9, 51.2), r: .3, ref: 'far' }, near = { at: P(4487.3, 5.9, 51.9), r: .3, ref: 'near' };
  assert.equal(headCovering(cam, haldorFace, [far, near])?.ref, 'near');
});
