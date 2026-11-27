// Behavioral unit tests for:
//   1. ironFigure Thomas/BPS extensions (wrist articulation, shoulder shrug, two-bone arm IK, eye-target gaze)
//   2. cineBvh ASCII BVH parser + vector retargeter to cineTracks/poseFigure
//   3. cineGltfProp Blockbench/glTF 2.0 loader + deterministic AnimationMixer.setTime + IK prop handoff
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { makeFigure, poseFigure, gazeForTarget } from '../src/cinema/ironFigure.js';
import { parseBvh, bvhToPoseKeys, bvhToTracks, sampleBvhPose, sampleSwordCleaveBvh } from '../src/cinema/cineBvh.js';
import { loadGltfProp, createSampleAnimatedGltf } from '../src/cinema/cineGltfProp.js';

const testFigure = () => makeFigure({
  name: 'knight',
  scale: 1,
  leg: { size: [.24, .75, .24], gap: .13, faces: { all: '#445566' } },
  torso: { size: [.5, .75, .25], waist: .35, faces: { all: '#334477' } },
  arm: { size: [.22, .72, .22], shoulderY: .64, hand: { size: [.2, .12, .2], faces: { all: '#d8a888' } }, faces: { all: '#334477' } },
  head: { size: [.48, .48, .48], faces: { all: '#d8a888' } },
});

const worldPos = o => { o.updateMatrixWorld(true); return o.getWorldPosition(new THREE.Vector3()); };

test('ironFigure wrist articulation tilts hand grip and resets cleanly on the next frame', () => {
  const f = testFigure();
  poseFigure(f, { yaw: 0, armR: [Math.PI / 2, 0], elbowR: 0 });
  const swordTip = new THREE.Object3D();
  swordTip.position.set(0, 0.85, 0);
  f.handR.add(swordTip);
  const tipNeutral = worldPos(swordTip);

  // Cocking wrist forward (+X pitch on handR when arm points ahead along -Z) drops tip ahead (-Z -> lower Y / further -Z)
  poseFigure(f, { yaw: 0, armR: [Math.PI / 2, 0], elbowR: 0, wristR: [0.75, 0, -0.35] });
  const tipCocked = worldPos(swordTip);
  assert.ok(tipNeutral.distanceTo(tipCocked) > 0.35, `wrist tilt should move weapon tip significantly, moved ${tipNeutral.distanceTo(tipCocked).toFixed(3)} m`);

  // Next frame without wristR must reset handR rotation cleanly
  poseFigure(f, { yaw: 0, armR: [Math.PI / 2, 0], elbowR: 0 });
  const tipReset = worldPos(swordTip);
  assert.ok(tipReset.distanceTo(tipNeutral) < 1e-5, 'wristR must reset when omitted');
});

test('ironFigure shoulder shrug lifts shoulder joint without drifting on subsequent frames', () => {
  const f = testFigure();
  poseFigure(f, { yaw: 0 });
  const shBase = worldPos(f.armR).y;

  poseFigure(f, { yaw: 0, shrugR: 0.06, armR: [1.8, 0.2], autoShrug: true });
  const shLifted = worldPos(f.armR).y;
  assert.ok(shLifted - shBase > 0.05 && shLifted - shBase <= 0.091, `shoulder lifted ${(shLifted - shBase).toFixed(3)} m`);

  poseFigure(f, { yaw: 0 });
  assert.ok(Math.abs(worldPos(f.armR).y - shBase) < 1e-6, 'shoulder must return to rest height');
});

test('ironFigure two-bone IK (ikR) reaches arbitrary world targets even when turned and leaning', () => {
  const f = testFigure();
  poseFigure(f, { yaw: -Math.PI / 4, lean: 0.22, twist: 0.28, x: 2.0, y: 4.0, z: -1.5 });
  const sh = worldPos(f.armR);
  const target = new THREE.Vector3(sh.x + 0.32, sh.y + 0.08, sh.z - 0.34);

  poseFigure(f, { yaw: -Math.PI / 4, lean: 0.22, twist: 0.28, x: 2.0, y: 4.0, z: -1.5, ikR: target });
  const hand = worldPos(f.handR);
  const err = hand.distanceTo(target);
  assert.ok(err < 0.04, `hand IK world error too large: ${err.toFixed(4)} m`);
});

test('gazeForTarget returns opposite horizontal signs for left vs right world targets', () => {
  const f = testFigure();
  poseFigure(f, { yaw: 0, x: 0, y: 0, z: 0 });
  const [gxLeft] = gazeForTarget(f, [-2.0, 1.65, -2.0]);
  const [gxRight] = gazeForTarget(f, [2.0, 1.65, -2.0]);
  assert.ok(gxLeft * gxRight < 0, `expected opposite gazeX signs for left (${gxLeft}) vs right (${gxRight})`);
  assert.ok(Math.abs(gxLeft) <= 1 && Math.abs(gxRight) <= 1);
});

test('cineBvh parses sampleSwordCleaveBvh, builds valid cineTracks, and captures windup -> cleave dynamics', () => {
  const bvhText = sampleSwordCleaveBvh({ frames: 25, frameTime: 1 / 24 });
  const parsed = parseBvh(bvhText);
  assert.equal(parsed.frames.length, 25);
  assert.ok(Math.abs(parsed.frameTime - 1 / 24) < 1e-5);

  const { tracks, keys, duration } = bvhToTracks(bvhText);
  assert.equal(keys.length, 25);
  assert.ok(Math.abs(duration - 1.0) < 1e-4);
  for (const req of ['armR', 'elbowR', 'wristR', 'shrugR', 'twist', 'lean', 'legL', 'kneeL']) {
    assert.ok(Array.isArray(tracks[req]) && tracks[req].length === 25, `missing track ${req}`);
  }

  // Windup peak (~0.35s): arm raised high overhead, twist < 0 (shoulder coiled back), wrist cocked back
  const pWind = sampleBvhPose(tracks, 0.35);
  // Cleave strike (~0.62s): arm driven forward/down, twist > 0 (right shoulder driven through), lunge knee bent
  const pHit = sampleBvhPose(tracks, 0.62);

  assert.ok(pWind.armR[0] > 1.8, `windup armR[0] should be overhead (> 1.8), got ${pWind.armR[0]}`);
  assert.ok(pHit.armR[0] < 1.3, `strike armR[0] should swing down (< 1.3), got ${pHit.armR[0]}`);
  assert.ok(pWind.twist < -0.2 && pHit.twist > 0.2, `twist should reverse through strike: wind=${pWind.twist}, hit=${pHit.twist}`);
  assert.ok(pHit.kneeL > pWind.kneeL + 0.15, `lead knee should lunge deeper at strike`);

  // Ensure sampled pose cleanly drives poseFigure without NaN
  const f = testFigure();
  poseFigure(f, { ...pHit, x: 0, y: 0, z: 0 });
  const hand = worldPos(f.handR);
  assert.ok(Number.isFinite(hand.x) && Number.isFinite(hand.y) && Number.isFinite(hand.z));
});

test('cineGltfProp deterministically scrubs skeletal animation via mixer.setTime and couples with ironFigure IK', async () => {
  const scene = new THREE.Scene();
  const gltfJson = createSampleAnimatedGltf();
  const prop = await loadGltfProp(scene, gltfJson, { position: [1.5, 0, -2.0] });

  assert.equal(prop.animations.length, 1);
  assert.equal(prop.animations[0].name, 'LaunchCycle');
  const arm = prop.findBone('LaunchArm');
  const grip = prop.findBone('LeverGrip');
  assert.ok(arm && grip, 'named glTF bones LaunchArm and LeverGrip should exist');

  // Scrub forward then back and verify exact determinism
  prop.update(0.9);
  const q0 = arm.quaternion.clone();
  const g0 = worldPos(grip);

  prop.update(1.4);
  const gMoved = worldPos(grip);
  assert.ok(g0.distanceTo(gMoved) > 0.15, 'LaunchArm lever should move between t=0.9 and t=1.4');

  prop.update(0.9);
  const q1 = arm.quaternion.toArray();
  assert.ok(q0.toArray().every((v, i) => Math.abs(v - q1[i]) < 1e-6), 'mixer must restore identical pose when scrubbing backward');

  // Couple ironFigure right hand cleanly to the animated glTF LeverGrip node via two-bone IK
  const fig = testFigure();
  for (const tSample of [0.2, 0.9, 1.3]) {
    prop.update(tSample);
    poseFigure(fig, { x: 2.05, y: 0, z: -1.1, yaw: 0.15, ikR: grip });
    const err = worldPos(fig.handR).distanceTo(worldPos(grip));
    assert.ok(err < 0.05, `at t=${tSample}, IK hand should grip animated glTF LeverGrip within 5 cm (err=${err.toFixed(4)})`);
  }
});
