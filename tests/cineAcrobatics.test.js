// The moves that turn a whole body over (src/cinema/cineAcrobatics.js): a somersault, a flat turning pass, a roll on the
// ground, the bend back from the knees. The user, 2026-12-19, on the sword-duel skill test: "there is not enough body
// movement ... There are a lot of cool dodging and attacking body movements".
// Expected values come from geometry (a whole turn is 2 pi; a point that keeps its place keeps it; a body that is
// level has its head at its hips' height; a body on the ground has its lowest corner ON the ground) and from the cast
// kit's boxes below (legs 0.75, a trunk 0.75, a head 0.625 on a neck of 0.01: 2.135 tall), not from the code.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { makeFigure, poseFigure } from '../src/cinema/ironFigure.js';
import { tumble, lowestOf, flip, barrel, roll, tucked, backbendKeys, mixPose } from '../src/cinema/cineAcrobatics.js';

const figure = () => makeFigure({
  name: 'tumbler', scale: 1,
  leg: { size: [.24, .75, .24], gap: .125, faces: { all: '#555555' }, foot: { size: [.25, .1, .29], faces: { all: '#222222' } } },
  torso: { size: [.5, .75, .3], waist: .3, faces: { all: '#666666' } },
  arm: { size: [.23, .75, .23], faces: { all: '#777777' }, hand: { size: [.22, .12, .22], faces: { all: '#aa8866' } } },
  head: { size: [.5, .625, .5], neck: .01, faces: { all: '#888888' } },
});
const TAU = 2 * Math.PI, near = (a, b, tol, what) => assert.ok(Math.abs(a - b) <= tol, `${what}: ${a} is not within ${tol} of ${b}`);
/** A move's pose on a figure, as a film plays it: the joints, the place, `up` over the floor, then the turn. */
const play = (fig, p, floor = 0) => { poseFigure(fig, { ...p, y: floor + (p.up ?? 0) }); tumble(fig, p.tumble, { floor }); fig.updateMatrixWorld(true); return fig; };
const worldY = o => o.getWorldPosition(new T.Vector3()).y;
const STAND = {};

describe('cineAcrobatics: tumble', () => {
  it('turns the body about a point over its hips, and that point keeps its place', () => {
    const fig = figure(); poseFigure(fig, { x: 2, y: 0, z: -3, yaw: .7 }); fig.updateMatrixWorld(true);
    const pivot = fig.hips.localToWorld(new T.Vector3(0, .3, 0)), headUp = worldY(fig.head) > worldY(fig.hips);
    poseFigure(fig, { x: 2, y: 0, z: -3, yaw: .7 }); tumble(fig, { pitch: Math.PI, pivot: .3, lift: 0 }); fig.updateMatrixWorld(true);
    const after = fig.hips.localToWorld(new T.Vector3(0, .3, 0));
    assert.ok(headUp, 'the figure stood on its feet before the turn');
    near(after.distanceTo(pivot), 0, 1e-6, 'the pivot moved');
    assert.ok(worldY(fig.head) < worldY(fig.hips), 'after half a turn the head is under the hips');
  });
  it('lifts a body that the turn would put under the floor, and no further', () => {
    // upside down about a point 1.05 m up, a body 2.135 m tall has its crown 3.5 cm under the ground it stood on
    const fig = figure(); poseFigure(fig, { y: 0 }); tumble(fig, { pitch: Math.PI, pivot: .3, lift: 0 }); near(lowestOf(fig), -.035, .01, 'the crown of an upside-down body, not lifted');
    poseFigure(fig, { y: 0 }); tumble(fig, { pitch: Math.PI, pivot: .3 }, { floor: 0 }); near(lowestOf(fig), 0, 1e-6, 'the crown of an upside-down body, lifted to the floor');
    poseFigure(fig, { y: 1 }); tumble(fig, { pitch: Math.PI, pivot: .3 }, { floor: 0 }); near(lowestOf(fig), .965, .01, 'a body in the air is left where it is');
  });
  it('does nothing without a turn to make', () => {
    const fig = figure(); poseFigure(fig, { x: 1, y: 0, z: 1, yaw: .3 }); const q = fig.quaternion.clone(), p = fig.position.clone();
    tumble(fig, null); tumble(fig, { pitch: 0 }); assert.deepEqual(fig.quaternion.toArray(), q.toArray()); assert.deepEqual(fig.position.toArray(), p.toArray());
  });
});

describe('cineAcrobatics: flip', () => {
  const back = flip({ t0: 1, air: .5, from: [0, 0], to: [0, 2], apex: .8, back: true, q0: STAND, q1: STAND }), fwd = flip({ t0: 1, air: .5, from: [0, 0], to: [0, 2], apex: .8, back: false, q0: STAND, q1: STAND });
  it('leaves and meets the ground upright, one whole turn later, backwards or forwards', () => {
    near(back.pose(1).tumble.pitch, 0, 1e-9, 'pitch at the take-off'); near(back.pose(1.5).tumble.pitch, TAU, 1e-9, 'a back somersault at the landing');
    near(fwd.pose(1.5).tumble.pitch, -TAU, 1e-9, 'a forward somersault at the landing');
    near(back.pose(1).up, 0, 1e-9, 'height at the take-off'); near(back.pose(1.5).up, 0, 1e-9, 'height at the landing');
    assert.equal(back.pose(1).airborne, false); assert.equal(back.pose(1.25).airborne, true); assert.equal(back.pose(1.5).airborne, false);
  });
  it('goes from where it left to where it lands on an arc as high as asked, highest halfway', () => {
    assert.deepEqual(back.place(1), { x: 0, z: 0 }); assert.deepEqual(back.place(1.5), { x: 0, z: 2 }); near(back.place(1.25).z, 1, 1e-9, 'halfway over the ground at half time');
    near(back.up(1.25), .8, 1e-9, 'the top'); near(back.top, 1.25, 1e-9, 'when the top is'); assert.ok(back.up(1.1) < .8 && back.up(1.4) < .8);
  });
  it('has turned the whole way before the feet come down, and is head-down near the top', () => {
    assert.ok(back.pose(1.47).tumble.pitch > TAU - .01, 'upright again 0.03 s before the ground');
    const fig = play(figure(), back.pose(1.22)); assert.ok(worldY(fig.head) < worldY(fig.hips), 'head under hips near the top');
    assert.ok(lowestOf(fig) > .3, 'clear of the ground near the top');
  });
  it('keeps what the caller puts in the tuck (a sword arm held out)', () => {
    const f = flip({ t0: 0, air: 1, from: [0, 0], to: [0, 0], q0: STAND, q1: STAND, tuck: { ...tucked(STAND), armR: [.1, 1.4] } });
    assert.deepEqual(f.pose(.5).armR, [.1, 1.4]); assert.ok(f.pose(.5).kneeL > 1.5, 'knees folded at the top');
  });
});

describe('cineAcrobatics: barrel', () => {
  const b = barrel({ t0: 0, air: 1, from: [0, 0], to: [4, 0], apex: .8, turns: 1, dir: -1, q0: STAND, q1: STAND });
  it('lies level in the middle of the flight and has turned once about its own length at the end', () => {
    const fig = play(figure(), b.pose(.4)); near(worldY(fig.head), worldY(fig.hips), .2, 'the head at the hips\' height, the body level');
    near(b.pose(1).tumble.spin, -TAU, 1e-9, 'one whole turn, the way asked'); near(b.pose(1).tumble.pitch, 0, 1e-9, 'upright at the landing'); near(b.pose(0).tumble.pitch, 0, 1e-9, 'upright at the take-off');
  });
  it('has its legs under it before it meets the ground', () => {
    near(b.pose(.93).tumble.pitch, 0, .02, 'upright by nine tenths of the way');
  });
  it('passes through the pose given as `via` on its way to flat', () => {
    const v = barrel({ t0: 0, air: 1, from: [0, 0], to: [4, 0], q0: STAND, q1: STAND, level: [.2, .6], flat: { armL: [-.2, -.4] }, via: { armL: [.5, -1.4] } });
    assert.deepEqual(v.pose(.1).armL, [.5, -1.4]); assert.deepEqual(v.pose(.3).armL, [-.2, -.4]);
  });
  it('with a drift over 1 goes up first and over late: the same take-off, top and landing, less way made at half time', () => {
    for (const make of [flip, barrel]) {
      const even = make({ t0: 0, air: 1, from: [0, 0], to: [4, 0], apex: .8, q0: STAND, q1: STAND }), late = make({ t0: 0, air: 1, from: [0, 0], to: [4, 0], apex: .8, q0: STAND, q1: STAND, drift: 2 });
      assert.deepEqual(late.place(0), { x: 0, z: 0 }); assert.deepEqual(late.place(1), { x: 4, z: 0 }); near(even.place(.5).x, 2, 1e-9, 'an even speed: halfway at half time'); near(late.place(.5).x, 1, 1e-9, 'drift 2: a quarter of the way at half time');
      near(late.up(.5), .8, 1e-9, 'the top where it was'); near(late.pose(.5).x, late.place(.5).x, 1e-9, 'the pose and the place agree'); assert.ok(late.place(.75).x > late.place(.5).x && late.place(.25).x < late.place(.5).x, 'never back');
    }
  });
});

describe('cineAcrobatics: roll', () => {
  const r = roll({ t0: 0, dur: 1, from: [0, 0], to: [2, 0], q0: STAND, q1: STAND });
  it('is on the ground while it turns: it neither floats nor sinks', () => {
    for (const t of [.45, .55, .65]) near(lowestOf(play(figure(), r.pose(t))), 0, .01, `the lowest of the body at ${t}`);
  });
  it('starts and ends on its feet, a whole turn apart, where it was sent', () => {
    near(r.pose(0).tumble.pitch, 0, 1e-9, 'pitch at the start'); near(Math.abs(r.pose(1).tumble.pitch), TAU, 1e-9, 'a whole turn at the end');
    assert.deepEqual(r.place(0), { x: 0, z: 0 }); assert.deepEqual(r.place(1), { x: 2, z: 0 });
    near(lowestOf(play(figure(), r.pose(1))), 0, .01, 'the feet at the end');
  });
});

describe('cineAcrobatics: the bend back, and mixed poses', () => {
  it('gives the bend as keys from the strike: down before it, held, up', () => {
    const bb = backbendKeys({}, { lead: 3, down: 4, hold: 10, up: 7 });
    assert.equal(bb.start, -3); assert.deepEqual(bb.keys.map(k => k.f), [-3, 1, 11, 18]);
    assert.ok(bb.pose.lean < -.9, 'the trunk laid back'); assert.ok(bb.pose.hips[2] > .2, 'the hips dropped');
  });
  it('mixes numbers and arrays, a missing key counting as 0', () => {
    assert.deepEqual(mixPose({ a: 1, b: [1, 2] }, { b: [3], c: 2 }, .5), { a: .5, b: [2, 1], c: 1 });
    const a = { a: 1 }, b = { a: 3 }; assert.equal(mixPose(a, b, 0), a); assert.equal(mixPose(a, b, 1), b);
  });
});
