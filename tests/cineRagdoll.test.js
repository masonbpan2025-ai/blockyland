// Ragdolls and cloth that collides with itself (src/cinema/cineRagdoll.js, src/cinema/cineBake.js), checked against
// mechanics worked by hand: a body in free fall moves its centre of mass on the thrown parabola whatever its limbs do,
// a body shoved backwards lands on its back and lies still on the ground, and two layers of cloth keep apart.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createPlayerModel } from '../src/playerModel.js';
import { makeBendy } from '../src/cinema/cineRig.js';
import { createBake } from '../src/cinema/cineBake.js';
import { readBody, poseFromBody, RAGDOLL_POINTS } from '../src/cinema/cineRagdoll.js';

function actor({ bendy = true } = {}) {
  const a = createPlayerModel({ followEquippedSkin: false });
  a.base = Object.fromEntries(['head', 'torso', 'leftArm', 'rightArm', 'leftLeg', 'rightLeg'].map(k => [k, a[k].position.clone()]));
  if (bendy) makeBendy(a);
  a.updateMatrixWorld(true);
  return a;
}
const point = (P, name) => new THREE.Vector3().fromArray(P, RAGDOLL_POINTS.indexOf(name) * 3);
const centre = P => { const c = new THREE.Vector3(); for (let i = 0; i < RAGDOLL_POINTS.length; i++) c.add(new THREE.Vector3().fromArray(P, i * 3)); return c.divideScalar(RAGDOLL_POINTS.length); };

test('a body read off an actor poses the actor back exactly: torso, head and bent limbs', () => {
  for (const bendy of [true, false]) {
    const a = actor({ bendy });
    a.position.set(3, 4, -2); a.rotation.set(.4, 1.1, -.3, 'YXZ');
    a.leftArm.rotation.set(-1.2, 0, -.3); a.rightArm.rotation.set(.6, .2, .4); a.leftLeg.rotation.set(.7, 0, 0); a.rightLeg.rotation.set(-.4, 0, 0);
    a.head.rotation.set(.3, 0, .2);
    if (bendy) { a.bendy.elbowL.rotation.x = 1.1; a.bendy.elbowR.rotation.x = .4; a.bendy.kneeL.rotation.x = -1.3; a.bendy.kneeR.rotation.x = -.2; }
    const P = readBody(a);
    a.position.set(0, 0, 0); a.rotation.set(0, 0, 0); for (const k of ['leftArm', 'rightArm', 'leftLeg', 'rightLeg', 'head']) a[k].rotation.set(0, 0, 0);
    poseFromBody(a, P);
    const back = readBody(a);
    for (const [i, name] of RAGDOLL_POINTS.entries()) {
      assert.ok(new THREE.Vector3().fromArray(back, i * 3).distanceTo(new THREE.Vector3().fromArray(P, i * 3)) < 1e-6, `${bendy ? 'bendy' : 'rigid'} ${name}`);
    }
  }
});

test('in free fall the centre of mass follows the thrown parabola, and the body keeps its proportions', () => {
  const a = actor(), rate = 120, t0 = .25;
  a.position.set(0, 20, 0); a.leftArm.rotation.x = 1; a.rightLeg.rotation.x = -.6; a.updateMatrixWorld(true);
  const bake = createBake({ duration: 1, rate, prewarm: 0 });
  // a blow to the head as well as a shove: the body tumbles, but its centre of mass cannot tell
  const doll = bake.ragdoll({ actor: a, at: t0, push: [2, 1, 0], hit: { point: 'head', velocity: [0, 0, 6] }, drag: 0 });
  bake.run(() => {});
  const P0 = doll.pointsAt(t0 * rate), P1 = doll.pointsAt((t0 + .5) * rate);
  const n = RAGDOLL_POINTS.length, kick = new THREE.Vector3(2, 1, 6 / n); // the hit's speed shared over the 15 equal points
  const want = centre(P0).addScaledVector(kick, .5).add(new THREE.Vector3(0, -9.8 / 2 * .25, 0));
  assert.ok(centre(P1).distanceTo(want) < .02, `centre ${centre(P1).toArray()} vs ${want.toArray()}`);
  for (const [x, y] of [['neck', 'pelvis'], ['shoulderL', 'elbowL'], ['hipR', 'kneeR'], ['kneeR', 'footR'], ['shoulderL', 'hipR']])
    assert.ok(Math.abs(point(P1, x).distanceTo(point(P1, y)) - point(P0, x).distanceTo(point(P0, y))) < .01, `${x}–${y}`);
  assert.ok(point(P1, 'head').distanceTo(point(P1, 'neck')) > .2, 'the head is still on');
});

test('shoved backwards, a standing body falls onto its back, never into the ground, and lies still', () => {
  const a = actor(), rate = 120, ground = () => 3;
  const bake = createBake({ duration: 4, rate, prewarm: 0 });
  const doll = bake.ragdoll({ actor: a, at: .5, push: [0, 0, 1.6], ground });
  // the film stands the actor on the ground at y = 3, facing −Z (yaw 0), until it goes limp at 0.5 s
  bake.run(() => { a.position.set(0, 3, 0); a.rotation.set(0, 0, 0); a.updateMatrixWorld(true); });
  const radius = { head: .25, pelvis: .13, neck: .13 };
  for (let f = .5 * rate; f <= 4 * rate; f++) {
    const P = doll.pointsAt(f);
    for (const [i, name] of RAGDOLL_POINTS.entries()) assert.ok(P[i * 3 + 1] > 3 + (radius[name] ?? .1) - .01, `${name} in the ground at step ${f}`);
    // knees only fold forward: the knee is never behind the line from hip to foot, seen from the way the body faces
    const up = point(P, 'neck').sub(point(P, 'pelvis')), right = point(P, 'shoulderR').sub(point(P, 'shoulderL')), ahead = up.clone().cross(right).normalize();
    for (const k of ['L', 'R']) {
      const mid = point(P, 'hip' + k).add(point(P, 'foot' + k)).multiplyScalar(.5);
      assert.ok(point(P, 'knee' + k).sub(mid).dot(ahead) > -1e-3, `knee${k} bends backwards at step ${f}`);
    }
  }
  const end = doll.pointsAt(4 * rate), before = doll.pointsAt(4 * rate - 12);
  // lying on its back: the hips on the ground by half the torso's depth (4 px = .25), the head by half its size (.5);
  // the head is the thicker, so it props the neck a little off the ground
  assert.ok(Math.abs(point(end, 'pelvis').y - (3 + .125)) < .02, `pelvis at ${point(end, 'pelvis').y}`);
  assert.ok(Math.abs(point(end, 'head').y - (3 + .25)) < .02, `head at ${point(end, 'head').y}`);
  assert.ok(point(end, 'neck').y > 3.12 && point(end, 'neck').y < 3.26, `neck at ${point(end, 'neck').y}`);
  assert.ok(point(end, 'head').z > point(end, 'pelvis').z + .5, 'it fell backwards, head first the way it was pushed');
  let moved = 0; for (let i = 0; i < end.length; i++) moved = Math.max(moved, Math.abs(end[i] - before[i]));
  assert.ok(moved < .01, `still moving ${moved} in the last tenth of a second`);
  // posed from the body, the actor faces the sky
  doll.apply(4 * rate);
  const facing = new THREE.Vector3(0, 0, -1).applyQuaternion(a.quaternion);
  assert.ok(facing.y > .8, `the actor faces ${facing.toArray()}`);
  // and before it went limp the film's own pose is left alone
  a.position.set(5, 3, 5); a.updateMatrixWorld(true); doll.apply(.25 * rate);
  assert.deepEqual(a.position.toArray(), [5, 3, 5]);
});

test('cloth that falls in a heap lies on itself: no two layers come closer than its thickness', () => {
  const heap = selfCollide => {
    const bake = createBake({ duration: 3, rate: 120, prewarm: 0 });
    // hung just above the floor, three times longer than the drop: the rest of it has to pile up
    const cloth = bake.cloth({ top: [[-.3, .5, 0], [.3, .5, 0]], cols: 5, rows: 16, length: 1.6, down: [0, -1, .25], ground: () => 0, radius: .02, selfCollide });
    bake.run(() => {});
    return cloth;
  };
  const closest = cloth => {
    const p = cloth.positionsAt(3 * 120), rest = cloth.shape.rest, gap = cloth.thickness || .08;
    let least = Infinity;
    for (let i = 0; i < rest.length; i++) for (let j = i + 1; j < rest.length; j++) if (rest[i].distanceTo(rest[j]) > gap * 1.05)
      least = Math.min(least, Math.hypot(p[i * 3] - p[j * 3], p[i * 3 + 1] - p[j * 3 + 1], p[i * 3 + 2] - p[j * 3 + 2]));
    return least;
  };
  const free = heap(false), held = heap(true);
  assert.ok(Math.abs(held.thickness - .8 * 1.6 / 15) < 1e-9); // 0.8 of the grid's spacing: 0.6 / 4 across and 1.6 / 15 down, the smaller
  assert.ok(closest(free) < held.thickness * .5, `without it the layers pass into each other (${closest(free)})`);
  assert.ok(closest(held) > held.thickness * .9, `with it they keep ${closest(held)} apart`);
});
