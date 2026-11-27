// The figure rig of the Iron Door film (src/cinema/ironFigure.js): figures of any proportions must pose with the same
// signs as the film's other actors (CINEMA_GUIDELINES.md: "limbs move toward the face"). Expected positions are worked
// out by hand from the figure's own measurements below.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { makeFigure, poseFigure } from '../src/cinema/ironFigure.js';

// a golem-like figure: legs 0.8, torso 0.9 tall, arms 1.4 long hanging from 0.7 up the torso, plain colours only
const LEG = .8, TORSO = .9, ARM = 1.4, SHOULDER = .7;
const figure = () => makeFigure({
  name: 'test', scale: 1,
  leg: { size: [.3, LEG, .3], gap: .2, faces: { all: '#888888' } },
  torso: { size: [1, TORSO, .6], waist: .3, faces: { all: '#999999' } },
  arm: { size: [.3, ARM, .3], shoulderY: SHOULDER, faces: { all: '#aaaaaa' } },
  head: { size: [.5, .6, .5], faces: { all: '#bbbbbb' } },
});
// the sole of a foot: the end of the shin bone (a skinned mesh's cached bounding box would not follow the bend)
const sole = (f, shin) => { f.updateMatrixWorld(true); return shin.localToWorld(new THREE.Vector3(0, -LEG / 2, 0)); };
const world = o => { o.updateMatrixWorld(true); return o.getWorldPosition(new THREE.Vector3()); };
const close = (a, b, eps, what) => assert.ok(Math.abs(a - b) < eps, `${what}: ${a.toFixed(3)} is not ${b.toFixed(3)}`);

test('an arm raised to 90° reaches straight ahead (−z, the way the figure faces) by its length', () => {
  const f = figure();
  poseFigure(f, { yaw: 0, armR: [Math.PI / 2, 0], elbowR: 0 });
  const shoulder = world(f.armR), hand = world(f.handR);
  // the grip sits just past the elbow's lower half: ahead of the shoulder by about the arm's length, level with it
  assert.ok(shoulder.z - hand.z > ARM * .85, `hand only ${(shoulder.z - hand.z).toFixed(2)} ahead`);
  close(hand.y, shoulder.y, .12, 'hand height');
  // turned to face +x (yaw −π/2), the same pose reaches toward +x
  poseFigure(f, { yaw: -Math.PI / 2, armR: [Math.PI / 2, 0], elbowR: 0 });
  assert.ok(world(f.handR).x - world(f.armR).x > ARM * .85);
});

test('an elbow folds the forearm forward and up, toward the face', () => {
  const f = figure();
  poseFigure(f, { yaw: 0, armR: [0, 0], elbowR: Math.PI / 2 });
  const elbow = world(f.foreR), hand = world(f.handR);
  assert.ok(elbow.z - hand.z > .4, 'the forearm points ahead');
  close(hand.y, elbow.y, .1, 'forearm level with the elbow');
});

test('a crouch drops the hips by its depth and keeps the feet on the ground under them', () => {
  const f = figure();
  poseFigure(f, { yaw: 0 });
  const hips0 = world(f.hips).y, foot0 = sole(f, f.shinL).y, under0 = sole(f, f.shinL).z;
  close(foot0, 0, .02, 'standing: soles on the ground');
  poseFigure(f, { yaw: 0, crouch: .3 });
  close(world(f.hips).y, hips0 - .3, .01, 'hips');
  // the shin ends where a straight leg would have: thigh forward, shin back, foot under the hip
  const knee = world(f.shinL), dz = knee.z - world(f.legL).z;
  assert.ok(dz < -.1, 'the knee comes forward');
  close(sole(f, f.shinL).y, 0, .01, 'crouching: soles still on the ground'); close(sole(f, f.shinR).y, 0, .01, 'right sole');
  close(sole(f, f.shinL).z, under0, .01, 'the foot has not slid');
});

test('sitting puts the hips on the seat; lying on the back turns the face to the sky', () => {
  const f = figure();
  poseFigure(f, { yaw: 0, y: 0, sit: true, seat: .55 });
  close(world(f.hips).y, .55, .01, 'hips on the seat');
  poseFigure(f, { yaw: 0, y: 0, lie: 'back' });
  f.updateMatrixWorld(true);
  const facing = new THREE.Vector3(0, 0, -1).applyQuaternion(f.getWorldQuaternion(new THREE.Quaternion()));
  close(facing.y, 1, 1e-6, 'face up');
  // the body lies flat: the head is about a body's height away along the ground, not above it
  assert.ok(world(f.head).y < .8, `head ${world(f.head).y.toFixed(2)} m up`);
});

test('crouch lowers the hips without erasing an explicit wide lunge stride, and turn rotates the hips', () => {
  const f = figure();
  poseFigure(f, { yaw: 0 });
  const hips0 = world(f.hips).y;
  poseFigure(f, { yaw: 0, crouch: .2, legL: .7, kneeL: .6, legR: -.65, kneeR: .1 });
  close(world(f.hips).y, hips0 - .2, .01, 'hips drop into lunge');
  close(f.legL.rotation.x, .7, 1e-6, 'front thigh kept');
  close(f.legR.rotation.x, -.65, 1e-6, 'rear thigh kept');
  close(f.shinL.rotation.x, -.6, 1e-6, 'front knee kept');
  // turn < 0 coils the right shoulder back (+z); turn > 0 drives it forward (-z)
  poseFigure(f, { yaw: 0, turn: -.6 });
  assert.ok(world(f.armR).z > .2, 'negative turn draws right shoulder back');
  poseFigure(f, { yaw: 0, turn: .6 });
  assert.ok(world(f.armR).z < -.2, 'positive turn drives right shoulder forward');
});

// Holding things (film/guides/CHARACTER.md, "Holding things"): a staff in the fist must not go through its holder.
// A 1.9 m pole held at the grip, rising 1.5 m above it (like the cast's staff). Arm swung forward and in across the
// body with the elbow bent (a gesture), a pole along the forearm points back from the fist into the torso.
const pole = hand => { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.BoxGeometry(.06, 1.9, .06), new THREE.MeshStandardMaterial()); m.position.y = .55; g.add(m); hand.add(g); return g; };

test('a staff carried upright stays near vertical whatever the arm does', () => {
  const f = figure(); const s = pole(f.handR); s.userData.hold = 'upright';
  for (const armR of [[0, 0], [Math.PI / 2, 0], [2.6, .3], [-.6, 0]]) {
    poseFigure(f, { yaw: .7, armR, elbowR: .4 });
    f.updateMatrixWorld(true);
    const up = new THREE.Vector3(0, 1, 0).applyQuaternion(s.getWorldQuaternion(new THREE.Quaternion()));
    assert.ok(up.y > Math.cos(.2), `arm ${armR}: the staff leans ${(Math.acos(up.y) * 180 / Math.PI).toFixed(0)}° from vertical`);
  }
  // a scene that poses the wrist owns the prop: arm level ahead, wrist straight, the pole lies along the forearm
  poseFigure(f, { yaw: 0, armR: [Math.PI / 2, 0], elbowR: 0, wristR: [0, 0, 0] });
  const up = new THREE.Vector3(0, 1, 0).applyQuaternion(s.getWorldQuaternion(new THREE.Quaternion()));
  assert.ok(Math.abs(up.y) < .2, 'with wristR set, the staff follows the wrist');
});

test('heldClashes reports a pole through the body, and none when it is carried upright', async () => {
  const { heldClashes } = await import('../src/cinema/cineBodies.js');
  const f = figure(); const s = pole(f.handR); f.props.staff = s;
  poseFigure(f, { yaw: 0, armR: [.8, 0, -.8], elbowR: 1, freeR: true, keepIn: true }); // along the forearm, back into the body (the guard off)
  const hits = heldClashes(f);
  assert.ok(hits.some(h => h.prop === 'staff' && ['torso', 'chest', 'head'].includes(h.part) && h.depth > .05), JSON.stringify(hits));
  // the rig's last guard (keepHeldClear) turns it about the fist until it is out of the body
  poseFigure(f, { yaw: 0, armR: [.8, 0, -.8], elbowR: 1, freeR: true });
  assert.deepEqual(heldClashes(f).filter(h => h.depth > .05), [], 'keepHeldClear');
  s.userData.hold = 'upright';
  for (const [armR, elbowR] of [[[0, 0], .3], [[Math.PI / 2, 0], .3], [[-.5, 0], .3], [[.8, 0, -.8], 1]]) {
    poseFigure(f, { yaw: 0, armR, elbowR });
    assert.deepEqual(heldClashes(f).filter(h => h.depth > .05), [], `arm ${armR}`);
  }
});
