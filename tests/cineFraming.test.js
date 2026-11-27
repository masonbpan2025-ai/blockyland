// How a figure sits in the frame (src/cinema/cineFraming.js): a head or a hat cut by the top of the frame, and the back of
// a head to the lens. The expected values are worked by hand from the boxes and lenses built here.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { framing, framingFaults } from '../src/cinema/cineFraming.js';

// a figure whose head is a 0.5 m box from 1.5 m to 2.0 m above its feet, its face toward its -z (BoxGeometry's front)
function figure(name, yaw = 0, hat = 0) {
  const a = new T.Group(); a.name = name; a.rotation.y = yaw;
  const head = new T.Group(); head.position.y = 1.5; a.add(head); a.head = head;
  head.add(new T.Mesh(new T.BoxGeometry(.5, .5, .5)).translateY(.25));
  if (hat) head.add(new T.Mesh(new T.BoxGeometry(.4, hat, .4)).translateY(.5 + hat / 2)); // a tall hat on top
  a.updateMatrixWorld(true); return a;
}
function camera(pos, look, fov = 40) {
  const c = new T.PerspectiveCamera(fov, 16 / 9, .05, 500); c.position.set(...pos); c.lookAt(...look); c.updateMatrixWorld(true); return c;
}

test('a head whose top runs past the frame is cut; the same head from further back is whole', () => {
  // at 1 m with a 40° lens the frame reaches tan 20° = 0.364 m above the aim (1.2 m): its top is at 1.564 m, below the
  // head's top (2.0 m) and above its bottom (1.5 m)
  const [close] = framing(camera([0, 1.2, 1], [0, 1.2, 0]), [figure('kai', Math.PI)]);
  assert.ok(close.top > 1);
  assert.ok(framingFaults(close).includes('cut'));
  // at 5 m the frame reaches 1.6 + 5 × 0.364 = 3.42 m: the head's top sits at (2.0 - 1.6) / 1.82 = 0.22 of the half-height
  const [far] = framing(camera([0, 1.6, 5], [0, 1.6, 0]), [figure('kai', Math.PI)]);
  assert.ok(Math.abs(far.top - .22) < 0.05);
  assert.ok(!framingFaults(far).includes('cut'));
});

test('a hat counts as part of the head: a tall hat cut by the top is a cut head', () => {
  // a 0.6 m hat raises the top to 2.6 m; at 3 m from a lens aimed at 1.6 m the frame reaches 1.6 + 3 × 0.364 = 2.69 m,
  // so the hat's top is at (2.6 - 1.6) / 1.09 = 0.92 of the half-height: inside; at 2.5 m it reaches 2.51 m: cut
  const [inside] = framing(camera([0, 1.6, 3], [0, 1.6, 0]), [figure('vira', Math.PI, .6)]);
  assert.ok(Math.abs(inside.top - .92) < 0.05);
  const [cut] = framing(camera([0, 1.6, 2.5], [0, 1.6, 0]), [figure('vira', Math.PI, .6)]);
  assert.ok(cut.top > 1);
  assert.ok(framingFaults(cut).includes('cut'));
});

test('tells a face toward the lens from the back of a head', () => {
  const cam = camera([0, 1.6, 5], [0, 1.6, 0]);
  // the lens is at +z; a figure turned half round (yaw π) faces +z, one with yaw 0 faces -z, away from it
  const [toward, away, side] = framing(cam, [figure('a', Math.PI), figure('b', 0), figure('c', Math.PI / 2)]);
  assert.ok(Math.abs(toward.facing - 1) < 0.005);
  assert.ok(Math.abs(away.facing - -1) < 0.005);
  assert.ok(Math.abs(side.facing) < .05); // in profile
  assert.ok(framingFaults(away).includes('back'));
  assert.ok(!framingFaults(toward).includes('back'));
  assert.deepEqual(framingFaults(side), []);
});

test('leaves out hidden figures and figures behind the lens', () => {
  const cam = camera([0, 1.6, 5], [0, 1.6, 0]);
  const hidden = figure('h', Math.PI); hidden.visible = false;
  const behind = figure('b', Math.PI); behind.position.z = 8; behind.updateMatrixWorld(true);
  assert.deepEqual(framing(cam, [hidden, behind]).map(f => f.name), []);
});

test('someone lying on his back has no back to the lens', () => {
  // tipped back a quarter turn, the face looks straight up: neither toward the lens nor away from it
  const cam = camera([0, 1.6, 5], [0, 0, 0]), lying = figure('haldor', 0); lying.rotation.x = -Math.PI / 2; lying.updateMatrixWorld(true);
  const [f] = framing(cam, [lying]);
  assert.equal(f.facing, 0);
  assert.ok(!framingFaults(f).includes('back'));
});
