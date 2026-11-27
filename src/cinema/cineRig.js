// The bendy rig for film actors: elbows, knees and a waist that bend, two-bone IK for hands and feet, a crouch that
// keeps the feet planted, and squash and stretch. An actor opts in with makeActor({ bendy: true, ... }); everyone
// else keeps the rigid player model.
//
// Each limb (and the torso) becomes one skinned box, cut into thin slices along its length and bound to two bones
// (upper and lower), so a bend is one smooth fold, the way Mine-imator's bendable parts look, not two boxes
// overlapping. The box keeps the 64×64 skin layout of the player model, so painted skins still fit.
//
// Like pose(), everything here is set from scratch each frame: a frame is a pure function of its pose.
import * as T from 'three';
import { applyBoxUVs } from '../playerModel.js';

const LIMB = .75, JOINT = LIMB / 2;   // limbs are 12 px (0.75) long, bending at the middle
export const WAIST = -.1;             // the torso bends a little above its centre (torso-local y)
/** Where a limb bends, below its pivot (and how long the upper half is). */
export const LIMB_JOINT = JOINT;

/**
 * A box w × h × d cut into `slices` along its height, with the player-model skin UVs of a 64×64 skin box at
 * tex = [x, y, w, h, d] (in skin pixels), so each slice shows its own strip of the painted texture.
 */
export function skinBoxGeometry(w, h, d, tex, slices = 12) {
  const geometry = new T.BoxGeometry(w, h, d, 1, slices, 1), plain = new T.BoxGeometry(w, h, d);
  applyBoxUVs(plain, ...tex);
  // the plain box's four UV corners per face; BoxGeometry orders faces +x, −x, +y, −y, +z, −z, and its own UVs run
  // (0,1) (1,1) (0,0) (1,0) over a face's corners, so each sliced vertex maps bilinearly between them
  const corners = plain.attributes.uv.array, uv = geometry.attributes.uv, normal = geometry.attributes.normal;
  for (let i = 0; i < uv.count; i++) {
    const nx = normal.getX(i), ny = normal.getY(i), nz = normal.getZ(i);
    const face = nx > .5 ? 0 : nx < -.5 ? 1 : ny > .5 ? 2 : ny < -.5 ? 3 : nz > .5 ? 4 : 5;
    const c = k => [corners[face * 8 + k * 2], corners[face * 8 + k * 2 + 1]];
    const [a, b, e, f] = [c(0), c(1), c(2), c(3)], x = uv.getX(i), y = uv.getY(i);
    const lo = [e[0] + (f[0] - e[0]) * x, e[1] + (f[1] - e[1]) * x], hi = [a[0] + (b[0] - a[0]) * x, a[1] + (b[1] - a[1]) * x];
    uv.setXY(i, lo[0] + (hi[0] - lo[0]) * y, lo[1] + (hi[1] - lo[1]) * y);
  }
  plain.dispose();
  return geometry;
}

const smooth = (a, b, x) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };

/**
 * Bind a sliced box (its vertices in the mesh's frame) to two bones: vertices above `jointY` follow bone 0, those
 * below follow bone 1 (or the other way round with `childBelow` false), blended smoothly over `blend` either side,
 * so the fold is rounded, not a hinge.
 */
export function skinTwoBones(geometry, jointY, { blend = .12, childBelow = true } = {}) {
  const pos = geometry.attributes.position, n = pos.count, index = new Uint16Array(n * 4), weight = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) {
    const below = smooth(jointY + blend, jointY - blend, pos.getY(i)), lower = childBelow ? below : 1 - below;
    index[i * 4] = 0; index[i * 4 + 1] = 1; weight[i * 4] = 1 - lower; weight[i * 4 + 1] = lower;
  }
  geometry.setAttribute('skinIndex', new T.Uint16BufferAttribute(index, 4));
  geometry.setAttribute('skinWeight', new T.Float32BufferAttribute(weight, 4));
  return geometry;
}

/** A skinned part: geometry already in the part group's frame; bones at `rootY` and `jointY` (group-local). */
function skinnedPart(group, geometry, material, rootY, jointY) {
  skinTwoBones(geometry, jointY, { childBelow: jointY < rootY });
  const mesh = new T.SkinnedMesh(geometry, material);
  const upper = new T.Bone(), lower = new T.Bone();
  upper.position.y = rootY; lower.position.y = jointY - rootY; upper.add(lower);
  mesh.add(upper); group.add(mesh);
  group.updateMatrixWorld(true);
  mesh.bind(new T.Skeleton([upper, lower]));
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.frustumCulled = false; // skinned bounds are the rest pose's; a bent limb can leave them
  return { mesh, upper, lower };
}

// skin boxes of the player model: [texX, texY, texW, texH, texD]
const SKIN = { torso: [16, 16, 8, 12, 4], rightArm: [40, 16, 4, 12, 4], leftArm: [32, 48, 4, 12, 4], rightLeg: [0, 16, 4, 12, 4], leftLeg: [16, 48, 4, 12, 4] };

/**
 * Turn a player-model actor (from makeActor) into a bendy one: its torso, arms and legs become skinned boxes. Props
 * already hung on an arm or leg below the elbow or knee move onto the lower bone, so a sword follows the forearm.
 * Adds actor.bendy = { scale, elbowL, elbowR, kneeL, kneeR, chest, pelvis } (bones).
 */
export function makeBendy(actor) {
  const material = actor.baseMaterial, R = { scale: actor.scale.x };
  const skinMats = new Set([actor.baseMaterial, actor.overlayMaterial, actor.headMaterial]);
  const original = group => group.children.filter(c => c.isMesh && skinMats.has(c.material)); // the player model's own boxes
  for (const [part, w, d, bone] of [['leftArm', .25, .25, 'elbowL'], ['rightArm', .25, .25, 'elbowR'], ['leftLeg', .24, .24, 'kneeL'], ['rightLeg', .24, .24, 'kneeR']]) {
    const group = actor[part], old = original(group);
    const geometry = skinBoxGeometry(w, LIMB, d, SKIN[part]); geometry.translate(0, -JOINT, 0);
    const { lower } = skinnedPart(group, geometry, material, 0, -JOINT);
    for (const m of old) group.remove(m);
    // props hung below the joint ride on the lower bone
    for (const c of [...group.children]) if (!c.isSkinnedMesh && !old.includes(c) && c.position.y < -JOINT) { lower.add(c); c.position.y += JOINT; }
    R[bone] = lower;
  }
  const torso = actor.torso, old = original(torso);
  // the torso's bones: the pelvis at the hip holds the lower half; the chest bone, at the waist, bends the upper half
  const { upper, lower } = skinnedPart(torso, skinBoxGeometry(.5, LIMB, .25, SKIN.torso), material, -JOINT, WAIST);
  for (const m of old) torso.remove(m);
  R.pelvis = upper; R.chest = lower;
  actor.bendy = R;
  return actor;
}

// ------------------------------------------------------------------ two-bone IK
const _d = new T.Vector3(), _p = new T.Vector3(), _u = new T.Vector3(), _w = new T.Vector3(), _x = new T.Vector3(), _y = new T.Vector3(), _z = new T.Vector3(), _m = new T.Matrix4();
/**
 * Two-bone IK in one frame: a limb hangs from `root` along its local −Y, upper bone `L1` long, lower bone `L2` to the
 * effector. Returns the limb's orientation (quaternion), the lower bone's bend about its local X (`flex`, radians,
 * signed as the joint bends), the joint position, and whether the target was in reach. `pole` is the way the joint
 * points (knees forward, elbows back). `bendsForward`: the lower bone folds toward the limb's front (−Z), as an
 * elbow does; a knee folds toward its back.
 */
export function solveTwoBone(root, target, L1, L2, pole, bendsForward = false, out = {}) {
  _d.subVectors(target, root);
  const dist = _d.length(), reach = Math.min(Math.max(dist, Math.abs(L1 - L2) + 1e-4), L1 + L2 - 1e-6);
  if (dist < 1e-9) _d.set(0, -1, 0); else _d.divideScalar(dist);
  const a1 = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + reach * reach - L2 * L2) / (2 * L1 * reach))));
  _p.copy(pole).addScaledVector(_d, -_d.dot(pole));
  if (_p.lengthSq() < 1e-12) _p.set(1, 0, 0).addScaledVector(_d, -_d.x); // pole along the limb: any side will do
  _p.normalize();
  _u.copy(_d).multiplyScalar(Math.cos(a1)).addScaledVector(_p, Math.sin(a1));    // upper bone direction
  _w.copy(_d).multiplyScalar(Math.sin(a1)).addScaledVector(_p, -Math.cos(a1));   // how the lower bone leaves it
  const flex = Math.PI - Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + L2 * L2 - reach * reach) / (2 * L1 * L2))));
  _y.copy(_u).negate(); _z.copy(_w).multiplyScalar(bendsForward ? -1 : 1); _x.crossVectors(_y, _z);
  out.quaternion = (out.quaternion ?? new T.Quaternion()).setFromRotationMatrix(_m.makeBasis(_x, _y, _z));
  out.flex = bendsForward ? flex : -flex;
  out.joint = (out.joint ?? new T.Vector3()).copy(root).addScaledVector(_u, L1);
  out.reached = dist <= L1 + L2 + 1e-6 && dist >= Math.abs(L1 - L2);
  return out;
}

/** Scale (x, y, z) for a squash or stretch `s` that keeps the volume: s < 1 squashes, s > 1 stretches. */
export const squashScale = s => [1 / Math.sqrt(s), s, 1 / Math.sqrt(s)];

// ------------------------------------------------------------------ the pose
/** How far below the elbow a held thing sits: the grip of the hand (the player model holds items 0.66 below the shoulder). */
export const HAND_GRIP = .29;
const GRIP = HAND_GRIP, SOLE = JOINT; // effector lengths below the joint: the grip, the sole of the foot
const KNEE_POLE = new T.Vector3(0, 0, -1), ELBOW_POLE = new T.Vector3(0, -.35, 1).normalize();
const _inv = new T.Matrix4(), _t = new T.Vector3(), _q = new T.Quaternion(), _qi = new T.Quaternion(), _c = new T.Vector3(), _ik = {};

/**
 * The bendy part of a pose, applied by pose() after the rigid one. q adds:
 *   elbowL, elbowR, kneeL, kneeR  bends in radians (default: a relaxed arm, and knees that fold through a stride)
 *   spine        curl of the upper body at the waist (> 0 bows forward), on top of `lean` at the hips
 *   crouch       lower the hips by this much (blocks) with the feet kept planted: the knees fold to suit
 *   footL, footR, handL, handR   world points (Vector3 or Object3D) the foot or hand reaches for (two-bone IK)
 *   squash       1 is none, < 1 squashes, > 1 stretches, keeping the volume, about the feet
 */
export function bendPose(actor, q) {
  const R = actor.bendy;
  const stride = q.stride ?? 0, ph = q.phase ?? 0, walk = Math.min(1, stride / .62);
  const walking = stride > 0 && q.legL === undefined && q.legR === undefined;
  const sit = q.sit === true ? 1 : q.sit || 0;
  // knees fold as each leg swings forward through its stride; a sitter's shins hang down
  const kneeWalk = s => walking ? .95 * walk * Math.max(0, s) ** 1.5 : 0;
  R.kneeL.rotation.set(-(q.kneeL ?? kneeWalk(Math.cos(ph)) + (q.sitLegs ?? 1.35) * sit), 0, 0);
  R.kneeR.rotation.set(-(q.kneeR ?? kneeWalk(-Math.cos(ph)) + (q.sitLegs ?? 1.35) * sit), 0, 0);
  // elbows hang a little bent, more on the forward swing of a walk
  R.elbowL.rotation.set(q.elbowL ?? .15 + .35 * walk * Math.max(0, -Math.sin(ph)), 0, 0);
  R.elbowR.rotation.set(q.elbowR ?? .15 + .35 * walk * Math.max(0, Math.sin(ph)), 0, 0);
  R.pelvis.rotation.set(0, 0, 0); R.chest.rotation.set(0, 0, 0);
  // the spine: the chest bone folds the upper torso, and the head and arms swing with it about the waist
  if (q.spine) {
    R.chest.rotation.x = -q.spine;
    const tq = actor.torso.quaternion; // the curl about the torso's own X axis, written in the actor's frame
    _q.setFromAxisAngle(_t.set(1, 0, 0), -q.spine).premultiply(tq).multiply(_qi.copy(tq).invert());
    _c.set(0, WAIST, 0).applyQuaternion(actor.torso.quaternion).add(actor.torso.position); // the waist, in the actor's frame
    for (const k of ['head', 'leftArm', 'rightArm']) { actor[k].position.sub(_c).applyQuaternion(_q).add(_c); actor[k].quaternion.premultiply(_q); }
  }
  // crouch: the hips drop, the feet stay where they stood
  const s = R.scale, crouch = (q.crouch ?? 0) / s;
  if (crouch) {
    actor.position.y -= crouch * s;
    for (const [leg, knee] of [[actor.leftLeg, R.kneeL], [actor.rightLeg, R.kneeR]]) {
      const target = _t.set(leg.position.x, crouch, leg.position.z - .02);
      limbIK(leg, knee, target, SOLE, KNEE_POLE, false);
    }
  }
  const reach = [['footL', actor.leftLeg, R.kneeL, SOLE, KNEE_POLE, false], ['footR', actor.rightLeg, R.kneeR, SOLE, KNEE_POLE, false],
    ['handL', actor.leftArm, R.elbowL, GRIP, ELBOW_POLE, true], ['handR', actor.rightArm, R.elbowR, GRIP, ELBOW_POLE, true]].filter(r => q[r[0]]);
  if (reach.length) {
    actor.updateMatrixWorld(true); _inv.copy(actor.matrixWorld).invert();
    for (const [key, limb, joint, L2, pole, fwd] of reach) {
      const p = q[key]; (p.isObject3D ? p.getWorldPosition(_t) : _t.copy(p)).applyMatrix4(_inv);
      limbIK(limb, joint, _t, L2, pole, fwd);
    }
  }
  const [sx, sy, sz] = squashScale(q.squash ?? 1);
  actor.scale.set(s * sx, s * sy, s * sz);
}

function limbIK(limb, joint, target, L2, pole, forward) {
  solveTwoBone(limb.position, target, JOINT, L2, pole, forward, _ik);
  limb.quaternion.copy(_ik.quaternion); joint.rotation.set(_ik.flex, 0, 0);
}
