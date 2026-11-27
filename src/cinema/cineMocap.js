// Video into motion: a person filmed with any camera becomes animation tracks for a film actor (cineTracks.js), with
// no suit, no markers and no 3D software. The motion page (mocap.html, mocapPage.js) runs a pose detector in the
// browser (MediaPipe's pose landmarker: 33 body points per frame, in metres) on each frame of the video; this module
// turns those points into the actor's own pose keys, smooths them, and keeps only the keys the motion needs.
//
// The capture's frame (MediaPipe "world landmarks"): metres, origin between the hips, x to the image's right, y down,
// z away from the camera. Turned into the film's frame: x, −y, −z (y up, z toward the camera), so a performer who faces
// the camera faces +z, south: yaw π. `turn` rotates the whole capture on the set.
//
// What comes out, per frame: yaw, lean, twist (the body), armL / armR [x, z] and elbowL / elbowR (the arms), legL /
// legR and kneeL / kneeR (the legs), headYaw / headPitch (the head), and with travel, x / z / y (where the actor
// stands, from where the performer's hips move in the picture, with jumps). The limits: legs swing only forward and
// back (pose() has no sideways leg), a forearm always folds in front of its upper arm, the spine bends as one piece
// at the hips, and travel toward or away from the camera is only as good as the guess of the camera's distance.
import * as T from 'three';
import { sampleKeys } from './cineTracks.js';

/** MediaPipe's pose landmark indices ("L" is the performer's own left). */
export const LM = { nose: 0, eyeL: 2, eyeR: 5, earL: 7, earR: 8, shoulderL: 11, shoulderR: 12, elbowL: 13, elbowR: 14, wristL: 15, wristR: 16, hipL: 23, hipR: 24, kneeL: 25, kneeR: 26, ankleL: 27, ankleR: 28 };
/** One landmark in the film's frame. */
export const toFilm = p => new T.Vector3(p.x, -p.y, -p.z);

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const angleBetween = (a, b) => Math.acos(clamp(a.dot(b) / (a.length() * b.length() || 1), -1, 1));
const ROLE = { body: ['shoulderL', 'shoulderR', 'hipL', 'hipR'], armL: ['shoulderL', 'elbowL', 'wristL'], armR: ['shoulderR', 'elbowR', 'wristR'], legL: ['hipL', 'kneeL', 'ankleL'], legR: ['hipR', 'kneeR', 'ankleR'], head: ['eyeL', 'eyeR', 'earL', 'earR'] };

/**
 * The actor's pose keys for one frame of world landmarks (33 { x, y, z, visibility? }). Keys whose landmarks were not
 * seen (visibility under minVisibility) are left out.
 */
export function poseFromLandmarks(world, { minVisibility = .5 } = {}) {
  const P = name => toFilm(world[LM[name]]), seen = role => ROLE[role].every(n => (world[LM[n]].visibility ?? 1) >= minVisibility);
  const out = {};
  if (!seen('body')) return out;
  // the body's turn from the hips: the actor's local +x (its right) is (cos ψ, 0, −sin ψ) in the world
  const right = P('hipR').sub(P('hipL')), yaw = Math.atan2(-right.z, right.x);
  const toBody = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), -yaw), B = v => v.applyQuaternion(toBody);
  const hipMid = P('hipL').add(P('hipR')).multiplyScalar(.5), shoulderMid = P('shoulderL').add(P('shoulderR')).multiplyScalar(.5);
  const up = B(shoulderMid.clone().sub(hipMid)).normalize(), across = B(P('shoulderR').sub(P('shoulderL')));
  // pose() turns the upper body by twist about the vertical after bowing it by lean (Euler YXZ): undo the twist first
  const twist = Math.atan2(-across.z, across.x);
  up.applyAxisAngle(new T.Vector3(0, 1, 0), -twist);
  const lean = Math.atan2(-up.z, up.y);
  Object.assign(out, { yaw, lean, twist });
  // an arm's rotation in pose(): x = −lean + armX, y = twist, z = armZ (Euler XYZ) turns its −y to the arm's direction
  for (const side of ['L', 'R']) {
    if (!seen('arm' + side)) continue;
    const s = P('shoulder' + side), e = P('elbow' + side), w = P('wrist' + side), d = B(e.clone().sub(s)).normalize();
    const phi = Math.asin(clamp(d.x / Math.cos(twist), -1, 1));
    const wy = -Math.cos(phi), wz = -Math.sin(phi) * Math.sin(twist);
    // an arm straight out to the side has no swing of its own to find: it keeps none
    const swing = Math.hypot(wy, wz) < 1e-6 ? 0 : Math.atan2(d.z, d.y) - Math.atan2(wz, wy);
    out['arm' + side] = [Math.atan2(Math.sin(swing + lean), Math.cos(swing + lean)), phi];
    out['elbow' + side] = angleBetween(e.clone().sub(s), w.clone().sub(e));
  }
  for (const side of ['L', 'R']) {
    if (!seen('leg' + side)) continue;
    const h = P('hip' + side), k = P('knee' + side), a = P('ankle' + side), d = B(k.clone().sub(h)).normalize();
    out['leg' + side] = Math.atan2(-d.z, -d.y);
    out['knee' + side] = angleBetween(k.clone().sub(h), a.clone().sub(k));
  }
  if (seen('head')) {
    // the head looks from between the ears to between the eyes; pose() turns it by x = −lean + headPitch, y = twist + headYaw
    const f = B(P('eyeL').add(P('eyeR')).sub(P('earL')).sub(P('earR'))).normalize();
    out.headYaw = clamp(Math.asin(clamp(-f.x, -1, 1)) - twist, -1.4, 1.4);
    out.headPitch = clamp(Math.atan2(f.y, -f.z) + lean, -.9, .9);
  }
  return out;
}

/** How far above the actor's root (its feet, standing) the lower foot is, for these leg keys (unscaled blocks). */
export function footLift(q) {
  const foot = (leg = 0, knee = 0) => .75 - .375 * Math.cos(leg) - .375 * Math.cos(leg - knee);
  return Math.min(foot(q.legL, q.kneeL), foot(q.legR, q.kneeR));
}

/** Centred moving average over `radius` frames each side (values: numbers or arrays; missing frames are skipped). */
export function smoothSeries(values, radius = 2) {
  if (!radius) return values;
  return values.map((v, i) => {
    if (v === undefined) return v;
    let sum = null, n = 0;
    for (let j = Math.max(0, i - radius); j <= Math.min(values.length - 1, i + radius); j++) {
      const u = values[j]; if (u === undefined) continue;
      sum = sum === null ? (Array.isArray(u) ? [...u] : u) : Array.isArray(u) ? sum.map((x, k) => x + u[k]) : sum + u; n++;
    }
    return Array.isArray(sum) ? sum.map(x => x / n) : sum / n;
  });
}
/** Angles that wrap (a turn past ±π) made continuous, so smoothing and keys do not spin the long way round. */
export function unwrap(values) {
  let prev; return values.map(v => { if (v === undefined) return v; if (prev !== undefined) v = prev + Math.atan2(Math.sin(v - prev), Math.cos(v - prev)); prev = v; return v; });
}

/**
 * The fewest keys [t, value] whose straight lines stay within `tolerance` of every sample (Ramer–Douglas–Peucker,
 * per component for arrays). times and values are parallel arrays; frames without a value are skipped.
 */
export function reduceKeys(times, values, tolerance = .02) {
  const pts = times.map((t, i) => [t, values[i]]).filter(p => p[1] !== undefined);
  if (pts.length <= 2) return pts.map(p => [p[0], p[1]]);
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
  const off = (a, b, p) => { const u = (p[0] - a[0]) / (b[0] - a[0]), at = x => Array.isArray(x) ? x : [x]; const A = at(a[1]), Bv = at(b[1]), V = at(p[1]); return Math.max(...V.map((v, k) => Math.abs(v - (A[k] + (Bv[k] - A[k]) * u)))); };
  const stack = [[0, pts.length - 1]];
  while (stack.length) {
    const [i, j] = stack.pop(); let worst = -1, at = -1;
    for (let k = i + 1; k < j; k++) { const d = off(pts[i], pts[j], pts[k]); if (d > worst) { worst = d; at = k; } }
    if (worst > tolerance) { keep[at] = 1; stack.push([i, at], [at, j]); }
  }
  return pts.filter((_, k) => keep[k]).map(p => [p[0], p[1]]);
}

const round = (v, d = 1000) => Array.isArray(v) ? v.map(x => Math.round(x * d) / d) : Math.round(v * d) / d;

/**
 * Tracks for one actor from a capture. frames: [{ t (seconds into the video), world (33 world landmarks), image (33
 * normalised image landmarks, optional: travel needs them), aspect (video width / height) }].
 * opts: actor (name), at (film time of the clip's first frame), parts { body, arms, legs, head, travel } (all on but
 * travel by default), place { x, z, ground, turn } (where the performer's start lands on the set, the ground's height
 * there, and a turn of the whole capture), scale (the actor's), distance (metres from camera to performer, for travel
 * toward the lens), smooth (frames), tolerance (radians, or blocks for x / y / z).
 */
export function tracksFromCapture(frames, { actor = 'hero', at = 0, parts = {}, place = {}, scale = 1, distance = 3, smooth = 2, tolerance = .02, minVisibility = .5 } = {}) {
  const use = { body: true, arms: true, legs: true, head: true, travel: false, ...parts };
  const turn = place.turn ?? 0, times = frames.map(f => +(at + f.t - frames[0].t).toFixed(4));
  const poses = frames.map(f => poseFromLandmarks(f.world, { minVisibility }));
  const channel = key => poses.map(p => p[key]);
  const series = {};
  if (use.body) { series.yaw = unwrap(channel('yaw').map(y => y === undefined ? y : y + turn)); series.lean = channel('lean'); series.twist = channel('twist'); }
  if (use.arms) for (const k of ['armL', 'armR', 'elbowL', 'elbowR']) series[k] = channel(k);
  if (use.legs) for (const k of ['legL', 'legR', 'kneeL', 'kneeR']) series[k] = channel(k);
  if (use.head) for (const k of ['headYaw', 'headPitch']) series[k] = channel(k);
  // the actor is about 2 blocks tall: distances in the capture grow by the actor's leg (0.75) over the performer's
  const legs = frames.map(f => { const p = n => toFilm(f.world[LM[n]]); return ['L', 'R'].map(s => p('hip' + s).distanceTo(p('knee' + s)) + p('knee' + s).distanceTo(p('ankle' + s))); }).flat().sort((a, b) => a - b);
  const k = .75 * scale / (legs[legs.length >> 1] || .85);
  let air = frames.map(() => 0);
  if (use.travel && frames[0].image) {
    // the picture's scale at the performer from the torso: image heights per metre
    const mid = (lm, a, b) => [(lm[LM[a]].x + lm[LM[b]].x) / 2, (lm[LM[a]].y + lm[LM[b]].y) / 2];
    const track = frames.map(f => {
      const hi = mid(f.image, 'hipL', 'hipR'), sh = mid(f.image, 'shoulderL', 'shoulderR'), a = f.aspect ?? 16 / 9;
      const torso = toFilm(f.world[LM.shoulderL]).add(toFilm(f.world[LM.shoulderR])).sub(toFilm(f.world[LM.hipL])).sub(toFilm(f.world[LM.hipR])).length() / 2;
      const ppm = Math.hypot((hi[0] - sh[0]) * a, hi[1] - sh[1]) / (torso || .5);
      return { x: hi[0] * a, y: hi[1], foot: Math.max(f.image[LM.ankleL].y, f.image[LM.ankleR].y), ppm };
    });
    const ppm = smoothSeries(track.map(p => p.ppm), 6), first = track[0], floor = Math.max(...track.map(p => p.foot));
    const xs = [], zs = [];
    track.forEach((p, i) => {
      const side = (p.x - first.x) / ppm[i], toward = -distance * (ppm[0] / ppm[i] - 1); // farther away: smaller, −z
      const c = Math.cos(turn), s = Math.sin(turn);
      xs.push((place.x ?? 0) + (side * c + toward * s) * k); zs.push((place.z ?? 0) + (-side * s + toward * c) * k);
      air[i] = Math.max(0, (floor - p.foot) / ppm[i] - .04) * k; // feet above the lowest they ever were: a jump
    });
    series.x = xs; series.z = zs;
  }
  if (place.ground !== undefined && (use.legs || use.travel)) {
    // the root stands where the lower foot touches the ground, plus any jump
    series.y = poses.map((p, i) => place.ground + air[i] - (use.legs ? footLift(p) * scale : 0));
  }
  const out = {};
  for (const [key, values] of Object.entries(series)) {
    const keys = reduceKeys(times, smoothSeries(values, smooth), tolerance);
    if (keys.length) out[key] = keys.map(([t, v]) => [t, round(v)]);
  }
  return { [actor]: out };
}

/** A track's value at t, the way the film will read it (for previews). */
export const trackValue = (keys, t) => sampleKeys(keys, t);
