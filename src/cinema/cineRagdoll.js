// Ragdolls for films: from a moment in the film on, an actor stops being animated and falls as a body, under gravity,
// onto the ground, with a push from whatever hit them. Baked with the rest of the physics (cineBake.js: bake.ragdoll),
// so a frame stays a pure function of t.
//
// The body is fifteen points joined by fixed lengths (position-based dynamics, like the cloth): a rigid torso (pelvis,
// neck, shoulders, hips), the head on the neck, and two-bone arms and legs. Knees may only fold forward and elbows
// backward, and no limb folds shut. Each frame the points are turned back into the actor's own pose: the torso's
// turn and place, the head's tilt, and each limb by two-bone IK through its elbow or knee (cineRig.js), so a bendy
// actor falls with bending limbs, and a rigid one with straight ones.
import * as T from 'three';
import { solveTwoBone, HAND_GRIP, LIMB_JOINT as JOINT, WAIST } from './cineRig.js';

/** The body's points, in order. */
export const RAGDOLL_POINTS = ['pelvis', 'neck', 'head', 'shoulderL', 'elbowL', 'handL', 'shoulderR', 'elbowR', 'handR', 'hipL', 'kneeL', 'footL', 'hipR', 'kneeR', 'footR'];
const I = Object.fromEntries(RAGDOLL_POINTS.map((k, i) => [k, i]));
const TORSO = [I.pelvis, I.neck, I.shoulderL, I.shoulderR, I.hipL, I.hipR];
// how far each point keeps off the ground and walls (unscaled): half the depth of the torso, the head's half size …
const RADIUS = [.13, .13, .25, .13, .12, .1, .13, .12, .1, .12, .12, .12, .12, .12, .12];
// a foot's point is inside the shin, its radius above the sole, so a standing body starts just touching the ground
const FOOT = JOINT - RADIUS[I.footL];
const LIMBS = [['leftArm', 'elbowL', I.shoulderL, I.elbowL, I.handL, HAND_GRIP, true], ['rightArm', 'elbowR', I.shoulderR, I.elbowR, I.handR, HAND_GRIP, true],
  ['leftLeg', 'kneeL', I.hipL, I.kneeL, I.footL, FOOT, false], ['rightLeg', 'kneeR', I.hipR, I.kneeR, I.footR, FOOT, false]];
const MAX_FOLD = 2.6; // radians a knee or elbow can fold (about 150°)
// (seen: there is an earlier reading, so the body leaves with the film's own speed)

const _a = new T.Vector3(), _b = new T.Vector3(), _v = new T.Vector3(), _w = new T.Vector3(), _r = new T.Vector3(), _u = new T.Vector3(), _f = new T.Vector3(), _m = new T.Matrix4(), _q = new T.Quaternion(), _ik = {};

/** Where each of the body's points is on the actor as posed now (world), into out (Float64Array of 45). */
export function readBody(actor, out = new Float64Array(45)) {
  actor.updateMatrixWorld(true);
  const R = actor.bendy, put = (i, v) => { out[i * 3] = v.x; out[i * 3 + 1] = v.y; out[i * 3 + 2] = v.z; };
  put(I.pelvis, actor.torso.localToWorld(_v.set(0, -JOINT, 0)));
  put(I.neck, R ? R.chest.localToWorld(_v.set(0, JOINT - WAIST, 0)) : actor.torso.localToWorld(_v.set(0, JOINT, 0)));
  put(I.head, actor.head.localToWorld(_v.set(0, .25, 0)));
  for (const [limb, bone, a, b, c, L2] of LIMBS) {
    put(a, actor[limb].getWorldPosition(_v));
    if (R) { put(b, R[bone].getWorldPosition(_v)); put(c, R[bone].localToWorld(_v.set(0, -L2, 0))); }
    else { put(b, actor[limb].localToWorld(_v.set(0, -JOINT, 0))); put(c, actor[limb].localToWorld(_v.set(0, -JOINT - L2, 0))); }
  }
  return out;
}

/** The torso's frame from the points: up (pelvis to neck), right (across shoulders and hips), forward (the actor's −Z). */
function torsoFrame(P, up, right, fwd) {
  const p = (i, v) => v.fromArray(P, i * 3);
  up.subVectors(p(I.neck, _a), p(I.pelvis, _b)).normalize();
  right.subVectors(p(I.shoulderR, _a), p(I.shoulderL, _b));
  right.add(_a.subVectors(p(I.hipR, _a), p(I.hipL, _b)));
  right.addScaledVector(up, -right.dot(up)).normalize();
  fwd.crossVectors(right, up);
}

/**
 * Pose an actor from the body's points P (world, as readBody gives them): the torso's turn and place, the head,
 * and every limb through its elbow or knee. Everything else of the pose is reset, as pose() does.
 */
export function poseFromBody(actor, P) {
  const s = actor.bendy?.scale ?? actor.scale.x, R = actor.bendy, at = i => _v.fromArray(P, i * 3);
  torsoFrame(P, _u, _r, _f);
  actor.quaternion.setFromRotationMatrix(_m.makeBasis(_r, _u, _f));
  actor.scale.setScalar(s);
  for (const k of ['head', 'torso', 'leftArm', 'rightArm', 'leftLeg', 'rightLeg']) { actor[k].position.copy(actor.base[k]); actor[k].rotation.set(0, 0, 0); actor[k].scale.set(1, 1, 1); }
  if (R) { R.pelvis.rotation.set(0, 0, 0); R.chest.rotation.set(0, 0, 0); }
  // the root sits so that the pelvis lands on its point
  actor.position.copy(at(I.pelvis)).sub(_w.set(0, actor.base.torso.y - JOINT, 0).multiplyScalar(s).applyQuaternion(actor.quaternion));
  const toLocal = (i, out) => out.fromArray(P, i * 3).sub(actor.position).applyQuaternion(_q.copy(actor.quaternion).invert()).divideScalar(s);
  // the head tilts from the neck toward its point
  toLocal(I.head, _w).sub(_v.set(0, actor.base.head.y, 0)).normalize();
  actor.head.quaternion.setFromUnitVectors(_v.set(0, 1, 0), _w);
  const target = new T.Vector3(), joint = new T.Vector3();
  for (const [limb, bone, , b, c, L2, forward] of LIMBS) {
    const g = actor[limb]; toLocal(c, target); toLocal(b, joint);
    if (R) {
      solveTwoBone(g.position, target, JOINT, L2, joint.sub(g.position), forward, _ik);
      g.quaternion.copy(_ik.quaternion); R[bone].rotation.set(_ik.flex, 0, 0);
    } else g.quaternion.setFromUnitVectors(_v.set(0, -1, 0), target.sub(g.position).normalize());
  }
  actor.updateMatrixWorld(true);
}

/**
 * A ragdoll sim for cineBake (bake.ragdoll(opts)). opts: actor, at (the film time it goes limp), until (when the
 * film's own animation takes the actor back; default never), push: [x, y, z] (m/s added to the whole body: a shove),
 * hit: { point: 'neck' | 'head' | any of RAGDOLL_POINTS, velocity: [x, y, z] } (m/s added to one point: a blow that
 * also spins the body), ground(x, z) → height, colliders [{ object, center, half }] (boxes, as for cloth), drag (1/s),
 * friction (0..1: how much of the sliding a touch of the ground takes away), iterations.
 */
export function ragdollSim({ actor, at: start, until = Infinity, push = [0, 0, 0], hit = null, ground = null, colliders = [], drag = .2, friction = .6, iterations = 12 }) {
  const n = RAGDOLL_POINTS.length, P = new Float64Array(n * 3), Q = new Float64Array(n * 3), last = new Float64Array(n * 3);
  const s = actor.bendy?.scale ?? actor.scale.x, radius = RADIUS.map(r => r * s);
  const sim = { kind: 'ragdoll', drives: true, actor, count: n, start, until };
  let frames, active = false, pending = false, fresh = false, seen = false, startStep = Infinity, stepIndex = 0;
  const links = [];
  const link = (i, j, k = 1) => links.push([i, j, k, 0]);
  for (let a = 0; a < TORSO.length; a++) for (let b = a + 1; b < TORSO.length; b++) link(TORSO[a], TORSO[b]);
  for (const j of [I.neck, I.shoulderL, I.shoulderR, I.pelvis]) link(I.head, j);
  for (const [, , a, b, c] of LIMBS) { link(a, b); link(b, c); }
  const folds = LIMBS.map(([, , a, , c, L2]) => [a, c, Math.sqrt(JOINT * JOINT + L2 * L2 - 2 * JOINT * L2 * Math.cos(Math.PI - MAX_FOLD)) * s]);
  const cols = colliders.map(c => ({ ...c, M: new T.Matrix4(), inv: new T.Matrix4() }));

  function begin(h) { // the moment it goes limp: the body as the film had it, moving as the film moved it, plus the blow
    for (const l of links) l[3] = Math.hypot(P[l[1] * 3] - P[l[0] * 3], P[l[1] * 3 + 1] - P[l[0] * 3 + 1], P[l[1] * 3 + 2] - P[l[0] * 3 + 2]);
    const H = 1 / sim.rate; // the film moved it from `last` to P over one recorded step
    for (let i = 0; i < n; i++) for (let d = 0; d < 3; d++) {
      const vel = (seen ? (P[i * 3 + d] - last[i * 3 + d]) / H : 0) + push[d] + (hit && I[hit.point ?? 'neck'] === i ? hit.velocity[d] : 0);
      Q[i * 3 + d] = P[i * 3 + d] - vel * h;
    }
    // a body that starts a little in the ground is lifted out whole: pushed out point by point, it would be launched
    let lift = 0;
    if (ground) for (let i = 0; i < n; i++) lift = Math.max(lift, ground(P[i * 3], P[i * 3 + 2]) + radius[i] - P[i * 3 + 1]);
    if (lift > 0) for (let i = 0; i < n; i++) { P[i * 3 + 1] += lift; Q[i * 3 + 1] += lift; }
    active = true;
  }
  sim.begin = steps => {
    frames = new Float32Array((steps + 1) * n * 3); stepIndex = 0; active = pending = seen = false; startStep = Infinity;
    readBody(actor, P);
    if (start <= 0) { pending = true; startStep = 0; }
  };
  // until it goes limp, it only watches the film: the body as posed at each step, and the one before
  sim.sense = t => {
    stepIndex = Math.round(t * sim.rate);
    for (const c of cols) { c.object.updateWorldMatrix(true, false); c.M.copy(c.object.matrixWorld); c.inv.copy(c.M).invert(); }
    if (active) return;
    last.set(P); readBody(actor, P); seen = true;
    if (t >= start - 1e-9) { pending = true; startStep = stepIndex; }
  };
  sim.step = h => {
    // the step it goes limp on records the body as the film left it; it moves from the next step on
    if (pending) { pending = false; fresh = true; begin(h); }
    if (!active || fresh) return;
    const damp = Math.max(0, 1 - drag * h), g = sim.gravity;
    for (let i = 0; i < n * 3; i++) { const p = P[i], vel = (p - Q[i]) * damp; Q[i] = p; P[i] = p + vel + (i % 3 === 1 ? -g * h * h : 0); }
    for (let it = 0; it < iterations; it++) {
      for (const [i, j, k, rest] of links) {
        const dx = P[j * 3] - P[i * 3], dy = P[j * 3 + 1] - P[i * 3 + 1], dz = P[j * 3 + 2] - P[i * 3 + 2], len = Math.hypot(dx, dy, dz) || 1e-9, c = (len - rest) / len * .5 * k;
        P[i * 3] += dx * c; P[i * 3 + 1] += dy * c; P[i * 3 + 2] += dz * c; P[j * 3] -= dx * c; P[j * 3 + 1] -= dy * c; P[j * 3 + 2] -= dz * c;
      }
      for (const [i, j, min] of folds) { // no limb folds shut
        const dx = P[j * 3] - P[i * 3], dy = P[j * 3 + 1] - P[i * 3 + 1], dz = P[j * 3 + 2] - P[i * 3 + 2], len = Math.hypot(dx, dy, dz) || 1e-9;
        if (len < min) { const c = (len - min) / len * .5; P[i * 3] += dx * c; P[i * 3 + 1] += dy * c; P[i * 3 + 2] += dz * c; P[j * 3] -= dx * c; P[j * 3 + 1] -= dy * c; P[j * 3 + 2] -= dz * c; }
      }
      hinges();
      collide();
    }
  };
  // knees bend forward: a knee behind its leg's line is moved onto the line, the hip and the foot moving the other
  // way, so the body's centre of mass does not move (elbows are left free: a raised forearm puts the elbow anywhere)
  function hinges() {
    const p = i => _v.fromArray(P, i * 3);
    torsoFrame(P, _u, _r, _f); _f.negate(); // _f: the way the body faces (the actor's −Z)
    for (const [, , a, b, c, , arm] of LIMBS) {
      if (arm) continue;
      const mid = _w.fromArray(P, a * 3).add(p(c)).multiplyScalar(.5), k = -p(b).sub(mid).dot(_f);
      if (k <= 0) continue;
      for (let d = 0; d < 3; d++) { const c3 = _f.getComponent(d) * k; P[b * 3 + d] += c3; P[a * 3 + d] -= c3 / 2; P[c * 3 + d] -= c3 / 2; }
    }
  }
  function collide() {
    for (let i = 0; i < n; i++) {
      const r = radius[i];
      for (const c of cols) {
        _v.fromArray(P, i * 3).applyMatrix4(c.inv);
        let best = Infinity, axis = -1, sign = 1;
        for (let d = 0; d < 3; d++) { const off = _v.getComponent(d) - c.center[d], depth = c.half[d] + r - Math.abs(off); if (depth <= 0) { best = -1; break; } if (depth < best) { best = depth; axis = d; sign = off < 0 ? -1 : 1; } }
        if (best > 0) { _v.setComponent(axis, c.center[axis] + sign * (c.half[axis] + r)); _v.applyMatrix4(c.M); _v.toArray(P, i * 3); }
      }
      if (ground) {
        const floor = ground(P[i * 3], P[i * 3 + 2]) + r;
        if (P[i * 3 + 1] < floor) {
          P[i * 3 + 1] = floor;
          Q[i * 3] += (P[i * 3] - Q[i * 3]) * friction; Q[i * 3 + 2] += (P[i * 3 + 2] - Q[i * 3 + 2]) * friction;
          if (Q[i * 3 + 1] < floor - 1e-9) Q[i * 3 + 1] = floor; // it stops falling: no bounce
        }
      }
    }
  }
  sim.record = i => { fresh = false; if (active) for (let p = 0; p < n * 3; p++) frames[i * n * 3 + p] = P[p]; };
  /** The body's points at recorded step position f (world), or null before it went limp or after `until`. */
  sim.pointsAt = (f, out = new Float64Array(n * 3)) => {
    const lastStep = frames.length / (n * 3) - 1;
    if (f < startStep || f / sim.rate >= until) return null;
    const i = Math.min(Math.floor(f), lastStep), j = Math.min(i + 1, lastStep), k = f - i;
    for (let p = 0; p < n * 3; p++) out[p] = frames[i * n * 3 + p] + (frames[j * n * 3 + p] - frames[i * n * 3 + p]) * k;
    return out;
  };
  /** During the bake: put the actor where the body is now, so cloth and colliders hung on them follow the fall. */
  sim.drive = () => { if (active && stepIndex / sim.rate < until) poseFromBody(actor, P); };
  sim.state = () => Float64Array.from(P);
  const buf = new Float64Array(n * 3);
  sim.apply = f => { if (actor.visible && sim.pointsAt(f, buf)) poseFromBody(actor, buf); };
  sim.mesh = new T.Group(); // nothing of its own to draw: it moves the actor
  return sim;
}
