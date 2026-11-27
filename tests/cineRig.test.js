// The bendy film rig (src/cinema/cineRig.js), checked against the Minecraft skin layout, hand calculations and
// three.js's own forward kinematics and CPU skinning (SkinnedMesh.getVertexPosition).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createPlayerModel } from '../src/playerModel.js';
import { skinBoxGeometry, makeBendy, solveTwoBone, bendPose, HAND_GRIP } from '../src/cinema/cineRig.js';

const near = (a, b, eps = 1e-6) => Math.abs(a - b) < eps;
const nearV = (a, b, eps = 1e-6, msg) => assert.ok(a.distanceTo(b) < eps, `${msg ?? ''} ${a.toArray().map(x => x.toFixed(4))} vs ${b.toArray().map(x => x.toFixed(4))}`);

test('a sliced limb keeps the skin layout: the right arm front shows skin pixels 44–48 × 20–32', () => {
  // the 64×64 player skin: the right arm's box starts at (40, 16), 4 × 12 × 4 px; its front face is x 44..48, y 20..32
  const g = skinBoxGeometry(.25, .75, .25, [40, 16, 4, 12, 4], 12), pos = g.attributes.position, uv = g.attributes.uv, nrm = g.attributes.normal;
  let front = 0;
  for (let i = 0; i < pos.count; i++) {
    if (nrm.getZ(i) > -.5) continue;
    front++;
    const u = uv.getX(i) * 64, v = (1 - uv.getY(i)) * 64;       // back to skin pixels, y down
    // seen from the front (from −Z), the picture's left edge is the arm's +x side
    const wantU = 44 + (.125 - pos.getX(i)) / .25 * 4, wantV = 20 + (.375 - pos.getY(i)) / .75 * 12;
    assert.ok(near(u, wantU, 1e-4) && near(v, wantV, 1e-4), `vertex at ${pos.getX(i)}, ${pos.getY(i)}: ${u}, ${v}`);
  }
  assert.equal(front, 2 * 13); // 12 slices: 13 rows of 2 vertices
});

function bendyActor() {
  const actor = createPlayerModel({ followEquippedSkin: false });
  const sword = new THREE.Object3D(); sword.position.set(0, -.66, -.02); actor.rightArm.add(sword); // a prop in the hand
  makeBendy(actor); actor.updateMatrixWorld(true);
  return { actor, sword };
}
const armMesh = actor => actor.rightArm.children.find(c => c.isSkinnedMesh);

test('bending the elbow 90° folds the forearm forward about the elbow; the upper arm stays put', () => {
  const { actor, sword } = bendyActor(), mesh = armMesh(actor), pos = mesh.geometry.attributes.position;
  const shoulder = actor.rightArm.position.clone(); // (0.38, 1.375, 0) in the actor's frame; the actor is at the origin
  actor.bendy.elbowR.rotation.x = Math.PI / 2; actor.updateMatrixWorld(true);
  const out = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    mesh.getVertexPosition(i, out); out.applyMatrix4(mesh.matrixWorld);
    if (near(y, 0)) nearV(out, shoulder.clone().add(new THREE.Vector3(x, y, z)), 1e-6, 'shoulder end');
    // the hand end, 0.375 below the elbow, now points forward (−Z): (x, y, z) about the elbow → (x, −z, −0.375)
    if (near(y, -.75)) nearV(out, shoulder.clone().add(new THREE.Vector3(x, -.375 - z, -.375)), 1e-6, 'hand end');
  }
  // every vertex is bound to the two bones in full
  const w = mesh.geometry.attributes.skinWeight;
  for (let i = 0; i < w.count; i++) assert.ok(near(w.getX(i) + w.getY(i), 1));
  // the sword, hung 0.66 below the shoulder, rides on the forearm: 0.285 along it, forward
  nearV(sword.getWorldPosition(new THREE.Vector3()), shoulder.clone().add(new THREE.Vector3(0, -.375 + .02, -.285)), 1e-6, 'sword');
});

// forward kinematics with plain three.js objects: a limb at root turned by q, the lower bone L1 down bent by flex
function effector(root, q, L1, L2, flex) {
  const limb = new THREE.Object3D(), lower = new THREE.Object3D(), tip = new THREE.Object3D();
  limb.position.copy(root); limb.quaternion.copy(q); lower.position.y = -L1; lower.rotation.x = flex; tip.position.y = -L2;
  limb.add(lower); lower.add(tip); limb.updateMatrixWorld(true);
  return { tip: tip.getWorldPosition(new THREE.Vector3()), limb };
}

test('two-bone IK puts the effector on the target, with the joint toward the pole', () => {
  const root = new THREE.Vector3(.2, 1, -.1), L1 = .375, L2 = .3;
  for (const [target, pole, fwd] of [
    [new THREE.Vector3(.3, .5, -.4), new THREE.Vector3(0, 0, -1), false],
    [new THREE.Vector3(-.1, .6, .2), new THREE.Vector3(0, -.3, 1), true],
    [new THREE.Vector3(.5, 1.3, -.2), new THREE.Vector3(1, 0, 0), true],
  ]) {
    const r = solveTwoBone(root, target, L1, L2, pole, fwd);
    assert.ok(r.reached);
    const { tip, limb } = effector(root, r.quaternion, L1, L2, r.flex);
    nearV(tip, target, 1e-9, 'effector');
    // the joint sits on the pole's side of the root–target line
    const d = target.clone().sub(root).normalize(), side = r.joint.clone().sub(root);
    assert.ok(side.addScaledVector(d, -side.dot(d)).dot(pole) > 0);
    // an elbow folds toward the limb's front (−Z), a knee toward its back
    const local = limb.worldToLocal(tip.clone());
    assert.ok(fwd ? local.z < 0 : local.z > 0);
  }
  // out of reach: the limb points straight at the target, fully extended
  const far = new THREE.Vector3(2, 0, 1), r = solveTwoBone(root, far, L1, L2, new THREE.Vector3(0, 0, -1));
  assert.equal(r.reached, false);
  const { tip } = effector(root, r.quaternion, L1, L2, r.flex);
  nearV(tip, root.clone().add(far.clone().sub(root).setLength(L1 + L2)), 1e-5, 'straight');
});

test('a hand reaches a world point and a crouch keeps the feet on the ground, for a turned and scaled actor', () => {
  const { actor } = bendyActor();
  actor.scale.setScalar(.97); actor.bendy.scale = .97;
  actor.position.set(3, 4, -2); actor.rotation.set(0, .7, 0, 'YXZ');
  const target = new THREE.Vector3(3.3, 5.2, -2.45);
  bendPose(actor, { handR: target, crouch: .2 });
  actor.updateMatrixWorld(true);
  nearV(actor.bendy.elbowR.localToWorld(new THREE.Vector3(0, -HAND_GRIP, 0)), target, 1e-6, 'hand');
  assert.ok(near(actor.position.y, 3.8));                     // the hips came down 0.2
  for (const knee of [actor.bendy.kneeL, actor.bendy.kneeR]) {
    const sole = knee.localToWorld(new THREE.Vector3(0, -.375, 0));
    assert.ok(near(sole.y, 4, 1e-6), `sole at ${sole.y}`);   // the soles are still on the ground at y = 4
    assert.ok(knee.rotation.x < -.3);                         // the knees folded to do it
  }
});

test('squash keeps the volume and stands on the feet; a spine curl swings the head forward about the waist', () => {
  const { actor } = bendyActor();
  bendPose(actor, { squash: .8 });
  assert.ok(near(actor.scale.y, .8) && near(actor.scale.x * actor.scale.y * actor.scale.z, 1));
  const head0 = actor.head.position.clone();
  bendPose(actor, { spine: .5 });
  const waist = new THREE.Vector3(0, 1.025, 0);              // torso centre 1.125, the waist 0.1 below it
  assert.ok(near(actor.head.position.distanceTo(waist), head0.distanceTo(waist)));
  assert.ok(actor.head.position.z < -.2 && actor.head.position.y < head0.y);  // forward (−Z) and down
});
