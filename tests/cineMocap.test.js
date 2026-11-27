// Video into motion (src/cinema/cineMocap.js): body points as a pose detector reports them become the actor's pose
// keys. The landmarks here come from the film rig itself, posed by pose() with known keys and read back with
// three.js's own forward kinematics (or drawn by hand for a T-pose), so the keys must come back as they went in.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createPlayerModel } from '../src/playerModel.js';
import { makeBendy, HAND_GRIP, LIMB_JOINT } from '../src/cinema/cineRig.js';
import { pose } from '../src/cinema/claudeActors.js';
import { sampleKeys } from '../src/cinema/cineTracks.js';
import { LM, poseFromLandmarks, footLift, reduceKeys, tracksFromCapture } from '../src/cinema/cineMocap.js';

const wrapPi = a => Math.atan2(Math.sin(a), Math.cos(a));
// a film-frame point (y up, z toward the camera) as MediaPipe reports it: x right, y down, z away
const mp = (v, visibility = 1) => ({ x: v.x, y: -v.y, z: -v.z, visibility });
function landmarks(points) { const out = Array.from({ length: 33 }, () => ({ x: 0, y: 0, z: 0, visibility: 0 })); for (const [k, v] of Object.entries(points)) out[LM[k]] = mp(v); return out; }

test('a T-pose facing the camera: facing south, arms straight out to the sides, everything else at rest', () => {
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  // facing the camera (+z), the performer's own right is on the image's left (−x)
  const q = poseFromLandmarks(landmarks({
    hipL: V(.1, 1, 0), hipR: V(-.1, 1, 0), kneeL: V(.1, .55, 0), kneeR: V(-.1, .55, 0), ankleL: V(.1, .1, 0), ankleR: V(-.1, .1, 0),
    shoulderL: V(.2, 1.5, 0), shoulderR: V(-.2, 1.5, 0), elbowL: V(.48, 1.5, 0), elbowR: V(-.48, 1.5, 0), wristL: V(.74, 1.5, 0), wristR: V(-.74, 1.5, 0),
    eyeL: V(.03, 1.72, .09), eyeR: V(-.03, 1.72, .09), earL: V(.07, 1.72, 0), earR: V(-.07, 1.72, 0),
  }));
  assert.ok(Math.abs(wrapPi(q.yaw - Math.PI)) < 1e-9, `yaw ${q.yaw}`);
  for (const k of ['lean', 'twist', 'elbowL', 'elbowR', 'legL', 'legR', 'kneeL', 'kneeR', 'headYaw', 'headPitch']) assert.ok(Math.abs(q[k]) < 1e-9, `${k} ${q[k]}`);
  // pose(): a positive z swings the right arm out to the right (+x of the actor), a negative one the left arm
  assert.ok(Math.abs(q.armR[0]) < 1e-9 && Math.abs(q.armR[1] - Math.PI / 2) < 1e-9, `armR ${q.armR}`);
  assert.ok(Math.abs(q.armL[0]) < 1e-9 && Math.abs(q.armL[1] + Math.PI / 2) < 1e-9, `armL ${q.armL}`);
});

function rig() {
  const a = createPlayerModel({ followEquippedSkin: false });
  a.base = Object.fromEntries(['head', 'torso', 'leftArm', 'rightArm', 'leftLeg', 'rightLeg'].map(k => [k, a[k].position.clone()]));
  makeBendy(a);
  return a;
}
/** What a pose detector would see on the posed rig: its joints, read off the bones. */
function seen(a) {
  a.updateMatrixWorld(true);
  const w = (o, x = 0, y = 0, z = 0) => o.localToWorld(new THREE.Vector3(x, y, z)), R = a.bendy;
  return landmarks({
    shoulderL: w(a.leftArm), shoulderR: w(a.rightArm), elbowL: w(R.elbowL), elbowR: w(R.elbowR), wristL: w(R.elbowL, 0, -HAND_GRIP), wristR: w(R.elbowR, 0, -HAND_GRIP),
    hipL: w(a.leftLeg), hipR: w(a.rightLeg), kneeL: w(R.kneeL), kneeR: w(R.kneeR), ankleL: w(R.kneeL, 0, -LIMB_JOINT), ankleR: w(R.kneeR, 0, -LIMB_JOINT),
    // the head: a half-block cube on the neck; eyes on its front face (−z), ears on its sides
    eyeL: w(a.head, -.1, .25, -.25), eyeR: w(a.head, .1, .25, -.25), earL: w(a.head, -.25, .25, 0), earR: w(a.head, .25, .25, 0),
  });
}

test('a pose made by the rig, seen as landmarks, comes back as the same pose keys', () => {
  const keys = { yaw: 2, lean: .35, twist: .25, armL: [1.1, -.3], armR: [-.6, .5], elbowL: .9, elbowR: 1.4, legL: .7, legR: -.3, kneeL: 1.2, kneeR: .4, headYaw: -.5, headPitch: .3 };
  const a = rig(); pose(a, { x: 4, y: 3, z: -2, ...keys });
  const q = poseFromLandmarks(seen(a));
  assert.ok(Math.abs(wrapPi(q.yaw - keys.yaw)) < 1e-6, `yaw ${q.yaw}`);
  for (const k of ['lean', 'twist', 'elbowL', 'elbowR', 'legL', 'legR', 'kneeL', 'kneeR', 'headYaw', 'headPitch']) assert.ok(Math.abs(q[k] - keys[k]) < 1e-6, `${k}: ${q[k]} for ${keys[k]}`);
  for (const k of ['armL', 'armR']) assert.ok(Math.abs(q[k][0] - keys[k][0]) < 1e-6 && Math.abs(q[k][1] - keys[k][1]) < 1e-6, `${k}: ${q[k]} for ${keys[k]}`);
});

test('an arm that is out of the picture is left to the film; footLift keeps a crouching actor on the ground', () => {
  const a = rig(); pose(a, { x: 0, y: 3, z: 0, armR: [.4, .2], elbowR: .5 });
  const lm = seen(a); lm[LM.wristR].visibility = .2;
  const q = poseFromLandmarks(lm);
  assert.equal(q.armR, undefined); assert.equal(q.elbowR, undefined); assert.ok(q.armL);
  // a crouch: thighs forward, shins folded back; lowered by footLift, the lower sole is on the ground at y = 3
  const legs = { legL: 1.1, kneeL: 1.9, legR: .5, kneeR: 1.0 }, b = rig();
  pose(b, { x: 0, z: 0, y: 3 - footLift(legs), ...legs });
  b.updateMatrixWorld(true);
  const sole = k => b.bendy[k].localToWorld(new THREE.Vector3(0, -LIMB_JOINT, 0)).y;
  assert.ok(Math.abs(Math.min(sole('kneeL'), sole('kneeR')) - 3) < 1e-6, `soles at ${sole('kneeL')}, ${sole('kneeR')}`);
});

test('keys are thinned to the fewest that stay within the tolerance', () => {
  const times = Array.from({ length: 241 }, (_, i) => i / 24), values = times.map(t => [Math.sin(t * 1.7), Math.cos(t)]);
  const keys = reduceKeys(times, values, .01);
  // a chord h long sags h²·ω²/8 off a sine of speed ω: within 0.01 needs h ≥ 0.166 s for sin 1.7t, so about 60 keys
  // in 10 s; the thinning should come near that, far below the 241 frames
  assert.ok(keys.length < 80, `${keys.length} keys`);
  assert.deepEqual(keys[0][0], 0); assert.deepEqual(keys.at(-1)[0], 10);
  for (const [i, t] of times.entries()) { const v = sampleKeys(keys, t); assert.ok(Math.abs(v[0] - values[i][0]) <= .01 + 1e-12 && Math.abs(v[1] - values[i][1]) <= .01 + 1e-12, `at ${t}`); }
});

test('travel: a performer who steps a metre to the side and jumps moves the actor as far, scaled to the actor', () => {
  // a pinhole camera 4 m in front of the performer, 1.2 m up, level; the picture 16:9, a 60° vertical field of view
  const D = 4, f = .5 / Math.tan(Math.PI / 6), aspect = 16 / 9;
  const project = v => ({ x: .5 + f * v.x / (D - v.z) / aspect, y: .5 - f * (v.y - 1.2) / (D - v.z), z: 0, visibility: 1 });
  const frames = [];
  for (let i = 0; i <= 48; i++) {
    const t = i / 24, side = Math.min(1, t), jump = t > 1.2 && t < 1.8 ? .3 * Math.sin((t - 1.2) / .6 * Math.PI) : 0;
    const V = (x, y, z) => new THREE.Vector3(x + side, y + jump, z);
    const body = { hipL: V(.1, .9, 0), hipR: V(-.1, .9, 0), kneeL: V(.1, .45, 0), kneeR: V(-.1, .45, 0), ankleL: V(.1, 0, 0), ankleR: V(-.1, 0, 0),
      shoulderL: V(.2, 1.4, 0), shoulderR: V(-.2, 1.4, 0), elbowL: V(.2, 1.1, 0), elbowR: V(-.2, 1.1, 0), wristL: V(.2, .85, 0), wristR: V(-.2, .85, 0),
      eyeL: V(.03, 1.62, .09), eyeR: V(-.03, 1.62, .09), earL: V(.07, 1.62, 0), earR: V(-.07, 1.62, 0) };
    const hip = body.hipL.clone().add(body.hipR).multiplyScalar(.5);
    const world = landmarks(Object.fromEntries(Object.entries(body).map(([k, v]) => [k, v.clone().sub(hip)])));
    const image = Array.from({ length: 33 }, () => ({ x: 0, y: 0, z: 0, visibility: 0 })); for (const [k, v] of Object.entries(body)) image[LM[k]] = project(v);
    frames.push({ t: 3 + t, world, image, aspect });
  }
  const { hero } = tracksFromCapture(frames, { actor: 'hero', at: 10, parts: { travel: true }, place: { x: 2, z: 5, ground: 4 }, distance: D, smooth: 0, tolerance: .005 });
  const k = .75 / .9; // the actor's leg over the performer's
  assert.equal(hero.x[0][0], 10); assert.equal(hero.x.at(-1)[0], 12);           // film time: the clip starts at 10 s
  assert.ok(Math.abs(sampleKeys(hero.x, 12) - (2 + 1 * k)) < .02, `x ${sampleKeys(hero.x, 12)}`); // a metre to the image's right: +x
  assert.ok(Math.abs(sampleKeys(hero.z, 12) - 5) < .02, `z ${sampleKeys(hero.z, 12)}`);
  assert.ok(Math.abs(sampleKeys(hero.y, 10.5) - 4) < .01, 'standing on the ground');
  const peak = Math.max(...hero.y.map(k => k[1]));
  assert.ok(Math.abs(peak - (4 + (.3 - .04) * k)) < .02, `the jump peaks at ${peak}`); // less the 4 cm the feet may wobble
});
