// BVH (Biovision Hierarchy) motion-capture parser and vector-space retargeter for Blockyland rigs
// (ironFigure.js & cineTracks.js). Works identically in Node tests and browser WebGL without needing
// a T-pose match between source skeleton (Mixamo/CMU/SFU/Blender) and blocky actors.
import * as T from 'three';
import { sampleKeys } from './cineTracks.js';

const DEG = Math.PI / 180;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

const CHAN_MAP = {
  Xposition: 'px', Yposition: 'py', Zposition: 'pz',
  Xrotation: 'rx', Yrotation: 'ry', Zrotation: 'rz',
};

/**
 * Parse ASCII BVH text into { root, list, frames, frameTime }.
 * Preserves arbitrary channel orders per joint (e.g. ZXY, XYZ, ZYX).
 */
export function parseBvh(text) {
  const tokens = text.trim().split(/\s+/);
  let idx = 0;
  const next = () => tokens[idx++];
  const peek = () => tokens[idx];

  const list = [];
  function readNode(parent, isEnd = false) {
    const type = isEnd ? 'End' : next(); // ROOT | JOINT
    const name = isEnd ? `${parent.name}_End` : next();
    const node = { name, parent, offset: new T.Vector3(), channels: [], children: [], isEnd };
    if (!isEnd) list.push(node);
    if (next() !== '{') throw new Error(`BVH syntax error near ${name}`);
    while (idx < tokens.length) {
      const tok = peek();
      if (tok === '}') { next(); break; }
      if (tok === 'OFFSET') {
        next();
        node.offset.set(parseFloat(next()), parseFloat(next()), parseFloat(next()));
      } else if (tok === 'CHANNELS') {
        next();
        const n = parseInt(next(), 10);
        for (let i = 0; i < n; i++) node.channels.push(next());
      } else if (tok === 'JOINT') {
        node.children.push(readNode(node, false));
      } else if (tok === 'End') {
        next();
        if (peek() === 'Site') next();
        node.children.push(readNode(node, true));
      } else {
        throw new Error(`Unexpected BVH token "${tok}" in ${name}`);
      }
    }
    return node;
  }

  if (next() !== 'HIERARCHY') throw new Error('BVH missing HIERARCHY');
  const root = readNode(null, false);
  if (next() !== 'MOTION') throw new Error('BVH missing MOTION');
  if (next() !== 'Frames:') throw new Error('BVH missing Frames:');
  const frameCount = parseInt(next(), 10);
  if (next() !== 'Frame' || next() !== 'Time:') throw new Error('BVH missing Frame Time:');
  const frameTime = parseFloat(next());

  const totalChans = list.reduce((a, n) => a + n.channels.length, 0);
  const frames = [];
  for (let f = 0; f < frameCount; f++) {
    const row = new Float32Array(totalChans);
    for (let c = 0; c < totalChans; c++) row[c] = parseFloat(next());
    frames.push(row);
  }
  return { root, list, frames, frameTime };
}

function normName(n) {
  return n.replace(/^mixamorig\d*[:_]?/i, '').replace(/[\s._-]+/g, '').toLowerCase();
}

const ALIASES = {
  hips: ['hips', 'hip', 'pelvis', 'root'],
  spine: ['spine', 'abdomen', 'waist'],
  chest: ['spine1', 'spine2', 'chest', 'upperback', 'torso'],
  neck: ['neck', 'neck1'],
  head: ['head'],
  shoulderL: ['leftshoulder', 'lshoulder', 'claviclel', 'lclavicle'],
  shoulderR: ['rightshoulder', 'rshoulder', 'clavicler', 'rclavicle'],
  armL: ['leftarm', 'larm', 'leftupperarm', 'lupperarm', 'upperarml', 'shldrl'],
  armR: ['rightarm', 'rarm', 'rightupperarm', 'rupperarm', 'upperarmr', 'shldrr'],
  foreL: ['leftforearm', 'lforearm', 'leftlowerarm', 'llowerarm', 'forearml'],
  foreR: ['rightforearm', 'rforearm', 'rightlowerarm', 'rlowerarm', 'forearmr'],
  handL: ['lefthand', 'lhand', 'handl'],
  handR: ['righthand', 'rhand', 'handr'],
  legL: ['leftupleg', 'lupleg', 'leftthigh', 'lthigh', 'thighl'],
  legR: ['rightupleg', 'rupleg', 'rightthigh', 'rthigh', 'thighr'],
  shinL: ['leftleg', 'lleg', 'leftshin', 'lshin', 'shinl'],
  shinR: ['rightleg', 'rleg', 'rightshin', 'rshin', 'shinr'],
};

function findJoints(list, customMap = {}) {
  const byNorm = new Map(list.map(j => [normName(j.name), j]));
  const out = {};
  for (const [role, names] of Object.entries(ALIASES)) {
    const explicit = customMap[role];
    if (explicit && byNorm.has(normName(explicit))) { out[role] = byNorm.get(normName(explicit)); continue; }
    for (const a of names) {
      if (byNorm.has(a)) { out[role] = byNorm.get(a); break; }
    }
  }
  return out;
}

const _qTmp = new T.Quaternion(), _ax = new T.Vector3();
function channelQuat(channels, vals, off, flipZ) {
  const q = new T.Quaternion();
  const s = flipZ ? -1 : 1;
  // Intrinsic XYZ/ZXY order: multiply left-to-right per BVH spec
  for (let i = 0; i < channels.length; i++) {
    const k = CHAN_MAP[channels[i]], v = vals[off + i];
    if (!k || k[0] !== 'r') continue;
    const rad = v * DEG;
    if (k === 'rx') _qTmp.setFromAxisAngle(_ax.set(1, 0, 0), rad * s);
    else if (k === 'ry') _qTmp.setFromAxisAngle(_ax.set(0, 1, 0), rad);
    else _qTmp.setFromAxisAngle(_ax.set(0, 0, 1), rad * s);
    q.multiply(_qTmp);
  }
  return q;
}

function solvePoseFrame(bvh, joints, row, { flipZ = true, rootScale = .056, includeRoot = false, basePos } = {}) {
  // Compute local & world transforms for each node
  const localQ = new Map(), worldQ = new Map(), worldP = new Map();
  let off = 0;
  for (const node of bvh.list) {
    const lq = channelQuat(node.channels, row, off, flipZ);
    const lp = node.offset.clone();
    if (flipZ) { lp.x = -lp.x; lp.z = -lp.z; } // turn +Z-facing BVH around Y by π so face points -Z
    for (let i = 0; i < node.channels.length; i++) {
      const k = CHAN_MAP[node.channels[i]], v = row[off + i];
      if (k === 'px') lp.x += (flipZ ? -v : v);
      if (k === 'py') lp.y += v;
      if (k === 'pz') lp.z += (flipZ ? -v : v);
    }
    off += node.channels.length;
    localQ.set(node, lq);
    if (!node.parent) {
      worldQ.set(node, lq.clone());
      worldP.set(node, lp);
    } else {
      const pq = worldQ.get(node.parent), pp = worldP.get(node.parent);
      worldQ.set(node, pq.clone().multiply(lq));
      worldP.set(node, lp.applyQuaternion(pq).add(pp));
    }
  }
  // End sites inherit worldQ of parent
  for (const node of bvh.list) {
    for (const c of node.children) if (c.isEnd) {
      const lp = c.offset.clone(); if (flipZ) { lp.x = -lp.x; lp.z = -lp.z; }
      worldQ.set(c, worldQ.get(node).clone());
      worldP.set(c, lp.applyQuaternion(worldQ.get(node)).add(worldP.get(node)));
    }
  }

  const boneDir = (parent, child) => {
    const p0 = worldP.get(parent), p1 = worldP.get(child ?? parent.children[0]);
    if (!p0 || !p1) return null;
    const d = p1.clone().sub(p0);
    return d.lengthSq() > 1e-8 ? d.normalize() : null;
  };
  const invWorld = node => (worldQ.get(node) ?? new T.Quaternion()).clone().invert();

  const hipsQ = worldQ.get(joints.hips) ?? new T.Quaternion();
  const hipsE = new T.Euler().setFromQuaternion(hipsQ, 'YXZ');
  const torsoQ = worldQ.get(joints.chest ?? joints.spine ?? joints.hips) ?? hipsQ;
  const relTorsoQ = hipsQ.clone().invert().multiply(torsoQ);
  const relTorsoE = new T.Euler().setFromQuaternion(relTorsoQ, 'YXZ');

  const out = {
    yaw: hipsE.y,
    lean: -(hipsE.x + relTorsoE.x * .6),
    twist: relTorsoE.y,
    tilt: -relTorsoE.z,
  };
  if (joints.chest && joints.spine) {
    const spE = new T.Euler().setFromQuaternion(localQ.get(joints.chest), 'YXZ');
    out.spine = -spE.x;
  }

  if (includeRoot && joints.hips) {
    const hp = worldP.get(joints.hips);
    if (!basePos.set) { basePos.x = hp.x; basePos.y = hp.y; basePos.z = hp.z; basePos.set = true; }
    out.x = +((hp.x - basePos.x) * rootScale).toFixed(4);
    out.y = +(Math.max(0, (hp.y - basePos.y) * rootScale)).toFixed(4);
    out.z = +((hp.z - basePos.z) * rootScale).toFixed(4);
  }

  const invChest = torsoQ.clone().invert();
  const invHips = invWorld(joints.hips);

  for (const [armRole, foreRole, handRole, shRole, keyA, keyE, keyW, keyS] of [
    ['armL', 'foreL', 'handL', 'shoulderL', 'armL', 'elbowL', 'wristL', 'shrugL'],
    ['armR', 'foreR', 'handR', 'shoulderR', 'armR', 'elbowR', 'wristR', 'shrugR'],
  ]) {
    const aj = joints[armRole], fj = joints[foreRole], hj = joints[handRole], sj = joints[shRole];
    if (!aj || !fj) continue;
    const upperW = boneDir(aj, fj);
    const lowerW = boneDir(fj, hj ?? fj.children[0]);
    if (upperW) {
      const u = upperW.clone().applyQuaternion(invChest).normalize();
      const rz = Math.asin(clamp(u.x, -1, 1));
      const rx = Math.atan2(-u.z, -u.y);
      out[keyA] = [+rx.toFixed(4), +rz.toFixed(4)];
    }
    if (upperW && lowerW) {
      out[keyE] = +Math.acos(clamp(upperW.dot(lowerW), -1, 1)).toFixed(4);
    }
    if (hj) {
      const he = new T.Euler().setFromQuaternion(localQ.get(hj), 'XYZ');
      out[keyW] = [+clamp(he.x, -1.2, 1.2).toFixed(4), +clamp(he.y, -1.2, 1.2).toFixed(4), +clamp(he.z, -1.2, 1.2).toFixed(4)];
    }
    if (sj) {
      const se = new T.Euler().setFromQuaternion(localQ.get(sj), 'XYZ');
      out[keyS] = +clamp(Math.abs(se.z) * .12, -.03, .08).toFixed(4);
    }
  }

  for (const [legRole, shinRole, keyL, keyK, keyLz] of [
    ['legL', 'shinL', 'legL', 'kneeL', 'legLz'],
    ['legR', 'shinR', 'legR', 'kneeR', 'legRz'],
  ]) {
    const lj = joints[legRole], sj = joints[shinRole];
    if (!lj || !sj) continue;
    const thighW = boneDir(lj, sj);
    const shinW = boneDir(sj, sj.children[0]);
    if (thighW) {
      const d = thighW.clone().applyQuaternion(invHips).normalize();
      out[keyL] = +Math.atan2(-d.z, -d.y).toFixed(4);
      out[keyLz] = +clamp(Math.asin(clamp(d.x, -1, 1)), -.8, .8).toFixed(4);
    }
    if (thighW && shinW) {
      out[keyK] = +clamp(Math.acos(clamp(thighW.dot(shinW), -1, 1)), 0, 2.5).toFixed(4);
    }
  }

  if (joints.head) {
    const relH = torsoQ.clone().invert().multiply(worldQ.get(joints.head));
    const he = new T.Euler().setFromQuaternion(relH, 'YXZ');
    out.headYaw = +clamp(he.y, -1.3, 1.3).toFixed(4);
    out.headPitch = +clamp(he.x, -1.0, 1.0).toFixed(4);
    out.headRoll = +clamp(he.z, -.8, .8).toFixed(4);
  }
  return out;
}

/**
 * Retarget an ASCII BVH clip into time-stamped Blockyland pose frames [{ t, ...poseKeys }].
 */
export function bvhToPoseKeys(bvhText, { startAt = 0, timeScale = 1, flipZ = true, rootScale = .056, includeRoot = false, map } = {}) {
  const bvh = parseBvh(bvhText);
  const joints = findJoints(bvh.list, map);
  const basePos = { set: false, x: 0, y: 0, z: 0 };
  return bvh.frames.map((row, i) => ({
    t: +(startAt + i * bvh.frameTime * timeScale).toFixed(4),
    ...solvePoseFrame(bvh, joints, row, { flipZ, rootScale, includeRoot, basePos }),
  }));
}

/**
 * Convert an ASCII BVH clip directly into a cineTracks.js actor track map:
 * { armR: [[t, val], ...], elbowR: [[t, val], ...], ... }.
 * Pass into trackPose(tracks, actor, t) or save cleanly into a film edit JSON.
 */
export function bvhToTracks(bvhText, opts = {}) {
  const keys = bvhToPoseKeys(bvhText, opts);
  const tracks = {};
  for (const frame of keys) {
    const t = frame.t;
    for (const [k, v] of Object.entries(frame)) {
      if (k === 't' || v === undefined) continue;
      (tracks[k] ??= []).push([t, v, 'linear']);
    }
  }
  return { tracks, keys, duration: keys.length ? keys.at(-1).t - keys[0].t : 0 };
}

/**
 * Sample a pose object at time t cleanly from bvhToTracks output.
 */
export function sampleBvhPose(tracksObj, t) {
  const tracks = tracksObj.tracks ?? tracksObj;
  const out = {};
  for (const [k, list] of Object.entries(tracks)) {
    const v = sampleKeys(list, t);
    if (v !== undefined) out[k] = v;
  }
  return out;
}

/**
 * Generate a clean, valid ASCII BVH string for a heroic sword-cleave combat sequence (arms-down rest, +Z forward):
 * wind-up with shoulder coil & wrist cockback -> explosive waist-twisted downward cleave -> follow-through recover.
 */
export function sampleSwordCleaveBvh({ frames = 25, frameTime = 1 / 24 } = {}) {
  const header = `HIERARCHY
ROOT Hips
{
  OFFSET 0.0 16.0 0.0
  CHANNELS 6 Xposition Yposition Zposition Yrotation Xrotation Zrotation
  JOINT LeftUpLeg
  {
    OFFSET -2.0 0.0 0.0
    CHANNELS 3 Xrotation Yrotation Zrotation
    JOINT LeftLeg
    {
      OFFSET 0.0 -8.0 0.0
      CHANNELS 3 Xrotation Yrotation Zrotation
      End Site
      {
        OFFSET 0.0 -8.0 0.0
      }
    }
  }
  JOINT RightUpLeg
  {
    OFFSET 2.0 0.0 0.0
    CHANNELS 3 Xrotation Yrotation Zrotation
    JOINT RightLeg
    {
      OFFSET 0.0 -8.0 0.0
      CHANNELS 3 Xrotation Yrotation Zrotation
      End Site
      {
        OFFSET 0.0 -8.0 0.0
      }
    }
  }
  JOINT Spine
  {
    OFFSET 0.0 4.0 0.0
    CHANNELS 3 Yrotation Xrotation Zrotation
    JOINT Chest
    {
      OFFSET 0.0 6.0 0.0
      CHANNELS 3 Yrotation Xrotation Zrotation
      JOINT Head
      {
        OFFSET 0.0 4.0 0.0
        CHANNELS 3 Yrotation Xrotation Zrotation
        End Site
        {
          OFFSET 0.0 4.0 0.0
        }
      }
      JOINT LeftShoulder
      {
        OFFSET -2.0 3.0 0.0
        CHANNELS 3 Xrotation Yrotation Zrotation
        JOINT LeftArm
        {
          OFFSET -2.0 0.0 0.0
          CHANNELS 3 Xrotation Yrotation Zrotation
          JOINT LeftForeArm
          {
            OFFSET 0.0 -6.0 0.0
            CHANNELS 3 Xrotation Yrotation Zrotation
            JOINT LeftHand
            {
              OFFSET 0.0 -6.0 0.0
              CHANNELS 3 Xrotation Yrotation Zrotation
              End Site
              {
                OFFSET 0.0 -2.0 0.0
              }
            }
          }
        }
      }
      JOINT RightShoulder
      {
        OFFSET 2.0 3.0 0.0
        CHANNELS 3 Xrotation Yrotation Zrotation
        JOINT RightArm
        {
          OFFSET 2.0 0.0 0.0
          CHANNELS 3 Xrotation Yrotation Zrotation
          JOINT RightForeArm
          {
            OFFSET 0.0 -6.0 0.0
            CHANNELS 3 Xrotation Yrotation Zrotation
            JOINT RightHand
            {
              OFFSET 0.0 -6.0 0.0
              CHANNELS 3 Xrotation Yrotation Zrotation
              End Site
              {
                OFFSET 0.0 -2.0 0.0
              }
            }
          }
        }
      }
    }
  }
}
MOTION
Frames: ${frames}
Frame Time: ${frameTime.toFixed(6)}
`;
  const rows = [];
  // Smooth keyframe interpolation in degrees across: 0..0.38 windup, 0.38..0.66 explosive cleave, 0.66..1.0 follow-through
  const keys = [
    [0.00, { hipZ: 0, hipY: 16, hipTwist: 10, chestTwist: 8, spineLean: -4, armRx: 20, armRz: 10, elbowR: 28, wristRx: -10, wristRz: 5, shrugR: 5, armLx: 38, elbowL: 55, legL: 16, kneeL: 12, legR: -14, kneeR: 15, headY: -12 }],
    [0.35, { hipZ: -2.2, hipY: 16.4, hipTwist: -22, chestTwist: -34, spineLean: 14, armRx: 145, armRz: 28, elbowR: 48, wristRx: -38, wristRz: 14, shrugR: 38, armLx: 55, elbowL: 78, legL: 34, kneeL: 28, legR: -26, kneeR: 20, headY: 22 }],
    [0.62, { hipZ: 4.5, hipY: 14.5, hipTwist: 26, chestTwist: 36, spineLean: -24, armRx: 52, armRz: -18, elbowR: 14, wristRx: 42, wristRz: -12, shrugR: 18, armLx: 18, elbowL: 65, legL: 46, kneeL: 48, legR: -38, kneeR: 28, headY: -24 }],
    [1.00, { hipZ: 3.2, hipY: 15.2, hipTwist: 18, chestTwist: 20, spineLean: -10, armRx: 34, armRz: 14, elbowR: 32, wristRx: 15, wristRz: 0, shrugR: 8, armLx: 45, elbowL: 70, legL: 26, kneeL: 22, legR: -22, kneeR: 18, headY: -18 }],
  ];
  const sampleK = u => {
    let i = 0; while (i < keys.length - 2 && u >= keys[i + 1][0]) i++;
    const [u0, a] = keys[i], [u1, b] = keys[i + 1];
    const t = u1 > u0 ? clamp((u - u0) / (u1 - u0), 0, 1) : 1;
    const s = t * t * (3 - 2 * t);
    const o = {}; for (const k of Object.keys(a)) o[k] = a[k] + (b[k] - a[k]) * s;
    return o;
  };
  for (let i = 0; i < frames; i++) {
    const p = sampleK(i / Math.max(1, frames - 1));
    // Notice sign conventions for +Z-facing BVH where flipZ=true converts it to Blockyland -Z frame:
    // Hips: px py pz ry rx rz
    // Legs/Arms: rx ry rz (in +Z BVH, forward swing toward +Z is negative Xrotation)
    rows.push([
      0, p.hipY.toFixed(3), p.hipZ.toFixed(3), p.hipTwist.toFixed(2), (-p.spineLean * .4).toFixed(2), 0,
      (-p.legL).toFixed(2), 0, -4, p.kneeL.toFixed(2), 0, 0,
      (-p.legR).toFixed(2), 0, 4, p.kneeR.toFixed(2), 0, 0,
      (p.chestTwist * .4).toFixed(2), (-p.spineLean * .3).toFixed(2), 0,
      (p.chestTwist * .6).toFixed(2), (-p.spineLean * .3).toFixed(2), 0,
      p.headY.toFixed(2), 5, 0,
      0, 0, -4, (-p.armLx).toFixed(2), 0, -8, (-p.elbowL).toFixed(2), 0, 0, 0, 0, 0,
      0, 0, p.shrugR.toFixed(2), (-p.armRx).toFixed(2), 0, p.armRz.toFixed(2), (-p.elbowR).toFixed(2), 0, 0, (-p.wristRx).toFixed(2), 0, p.wristRz.toFixed(2),
    ].join(' '));
  }
  return header + rows.join('\n') + '\n';
}
