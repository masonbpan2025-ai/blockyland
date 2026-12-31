// Figures for 309暗室 · 铁门大冒险 (ironFilm.js): characters of any proportions (a 10-year-old, a 2.7 m iron golem with
// arms to its knees, a bull-headed king, a four-legged beast) on the bendy rig of cineRig.js. Each limb and the torso is
// one skinned box cut into slices and bound to two bones, so an elbow, a knee or the waist bends as one smooth fold.
// Every face of every box is painted on its own canvas (front = −z, the way a figure faces).
//
// A figure is a THREE.Group the director treats like a film actor: it has `head`, `face.set(expression)`, `props`, and
// `poseFn`, which claudeActors.pose() hands the pose to. Like pose(), a frame is set from scratch.
//
// Pose keys (the director's, with the same signs): x y z yaw turn (hip/body turn added to yaw; > 0 drives right shoulder
// forward) · phase stride (walk) · lean (bow at the hips, > 0 forward) · spine (curl at the waist) twist (> 0 drives
// right shoulder forward) · headYaw headPitch headRoll · armL armR [x, z] (x > 0 swings forward and up; z > 0 swings the
// right arm out, < 0 the left) · elbowL elbowR (> 0 folds the forearm forward) · legL legR (> 0 forward) · kneeL kneeR
// (> 0 folds the shin back) · crouch (m: drops the hips; when legL/legR are omitted, folds both knees symmetrically with
// feet planted; when explicit legL/legR are given, lowers the hips into the stride without erasing it) · kneel (0…1) ·
// sit (on a chair, seat: its height) · sitFloor (0…1) · lie ('back' | 'front') · fly (lean of the body, rad) · squash ·
// breathe.
import './cineCanvas.js'; // first: the film's 2D canvases are CPU-backed, so a read does not wait on the GPU
import * as T from 'three';
import { skinTwoBones, solveTwoBone } from './cineRig.js';
import * as bodiesMod from './cineBodies.js';

// ------------------------------------------------------------------ painting
/** A canvas texture, `draw(g)` paints it: g.r(u, v, w, h, colour) in 0…1 units, g.p the 2D context, g.w, g.h pixels. */
export function canvasTexture(wPx, hPx, draw) {
  const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(wPx)); c.height = Math.max(1, Math.round(hPx));
  const p = c.getContext('2d'); p.imageSmoothingEnabled = false; draw(painter(p, c.width, c.height));
  const t = new T.CanvasTexture(c); t.magFilter = T.NearestFilter; t.minFilter = T.LinearMipmapLinearFilter; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
export function painter(p, w, h) {
  return {
    p, w, h,
    r(u, v, uw, vh, c) { p.fillStyle = c; p.fillRect(Math.round(u * w), Math.round(v * h), Math.max(1, Math.round(uw * w)), Math.max(1, Math.round(vh * h))); },
    /** Fill with `c` and a fine hash noise of ±amt in brightness: cloth, fur, metal grain. */
    noise(c, amt = .06, seed = 1, cell = 1) {
      const [r0, g0, b0] = rgb(c); let s = seed * 9301 + 49297;
      for (let y = 0; y < h; y += cell) for (let x = 0; x < w; x += cell) { s = (s * 16807) % 2147483647; const k = 1 + ((s / 2147483647) - .5) * 2 * amt; p.fillStyle = `rgb(${clamp255(r0 * k)},${clamp255(g0 * k)},${clamp255(b0 * k)})`; p.fillRect(x, y, cell, cell); }
    },
  };
}
const clamp255 = v => Math.max(0, Math.min(255, Math.round(v)));
const clamp01 = v => Math.max(0, Math.min(1, v));
export const rgb = c => { const n = parseInt(c.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
export const shade = (c, k) => { const [r, g, b] = rgb(c); return `rgb(${clamp255(r * k)},${clamp255(g * k)},${clamp255(b * k)})`; };
export const hash = (a, b = 0, c = 0) => { let h = Math.imul(a * 73856093 ^ b * 19349663 ^ c * 83492791, 2654435761); h ^= h >>> 15; return (h >>> 0) / 4294967296; };

const ORDER = ['right', 'left', 'top', 'bottom', 'back', 'front']; // BoxGeometry's groups: +x, −x, +y, −y, +z, −z
const DIMS = { right: (w, h, d) => [d, h], left: (w, h, d) => [d, h], top: (w, h, d) => [w, d], bottom: (w, h, d) => [w, d], back: (w, h, d) => [w, h], front: (w, h, d) => [w, h] };
/**
 * Materials for a w × h × d box. faces: { all, sides, front, back, left, right, top, bottom } each a colour, a painter
 * g => …, or { paint, glow } (glow: a painter for an emissive map, for gold veins and eyes that shine).
 * look: { roughness, metalness, density (pixels per metre), emissive (intensity) }.
 */
export function boxMaterials([w, h, d], faces, look) {
  look ??= {};
  const { roughness = .85, metalness = 0, density = 64, emissive = 1.6 } = look;
  return ORDER.map(k => {
    const f = faces[k] ?? (k === 'top' || k === 'bottom' ? faces.all : faces.sides ?? faces.all) ?? '#ff00ff';
    const [fw, fh] = DIMS[k](w, h, d), m = new T.MeshStandardMaterial({ roughness, metalness });
    const paint = typeof f === 'object' ? f.paint : f, glow = typeof f === 'object' ? f.glow : null;
    if (typeof paint === 'function') m.map = canvasTexture(fw * density, fh * density, paint); else m.color.set(paint);
    if (glow) { m.emissiveMap = canvasTexture(fw * density, fh * density, g => { g.r(0, 0, 1, 1, '#000'); glow(g); }); m.emissive.set(0xffffff); m.emissiveIntensity = emissive; }
    return m;
  });
}
/** A plain box on `parent`. */
export function part(parent, size, at, faces, look, rot) {
  const m = new T.Mesh(new T.BoxGeometry(...size), boxMaterials(size, typeof faces === 'string' ? { all: faces } : faces, look));
  m.position.set(...at); if (rot) m.rotation.set(...rot); m.castShadow = m.receiveShadow = true; parent.add(m); return m;
}
/** A glowing (unlit, HDR) box: eyes, gems, energy. */
export function glowBox(parent, size, at, color, strength = 2.2) {
  const c = new T.Color(color).multiplyScalar(strength), m = new T.Mesh(new T.BoxGeometry(...size), new T.MeshBasicMaterial({ color: c }));
  m.position.set(...at); parent.add(m); return m;
}

// ------------------------------------------------------------------ the rig
/**
 * A two-bone skinned box hanging from its group's origin down to −len, bending at `joint` (fraction of len from the
 * top). Returns { mesh, upper, lower } (lower: the bone at the joint, where forearms and shins hang).
 */
function skinnedLimb(group, [w, len, d], faces, look, joint = .5, slices = 12, up = false) {
  const geometry = new T.BoxGeometry(w, len, d, 1, slices, 1);
  geometry.translate(0, up ? len / 2 : -len / 2, 0);
  const jointY = up ? len * joint : -len * joint;
  skinTwoBones(geometry, jointY, { childBelow: !up, blend: Math.min(.12, len * .12) });
  const mesh = new T.SkinnedMesh(geometry, boxMaterials([w, len, d], faces, look));
  const upper = new T.Bone(), lower = new T.Bone(); lower.position.y = jointY; upper.add(lower);
  mesh.add(upper); group.add(mesh); group.updateMatrixWorld(true);
  mesh.bind(new T.Skeleton([upper, lower]));
  mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false;
  return { mesh, upper, lower };
}

/**
 * spec: {
 *   name, scale,
 *   leg: { size: [w, len, d], gap, faces, look, foot: { size, faces } },
 *   hips: { size, faces } (a rigid block at the top of the legs: a golem's narrow waist, a skirt),
 *   torso: { size: [w, h, d], faces, look, waist (fraction of h where it bends), lift (hip → torso bottom), forward },
 *   arm: { size: [w, len, d], faces, look, joint, hand: { size, faces }, shoulderY (from the torso bottom), inset },
 *   head: { size, faces, look, neck (gap above the torso), forward },
 *   face: a face object { plane?, set(e) } built by the caller (it is added to the head),
 *   extras(fig): props and details (fig.head, fig.chest, fig.torso, fig.armL/R, fig.foreL/R, fig.legL/R, fig.shinL/R, fig.hips)
 * }
 */
export function makeFigure(spec) {
  const fig = new T.Group(); fig.name = spec.name; fig.spec = spec; fig.props = {};
  const L = spec.leg, To = spec.torso, A = spec.arm, H = spec.head;
  const legLen = L.size[1], hipY = legLen + (spec.hipLift ?? 0);
  const hips = new T.Group(); hips.position.y = hipY; fig.add(hips); fig.hips = hips;
  if (spec.hips) part(hips, spec.hips.size, [0, spec.hips.at ?? spec.hips.size[1] / 2 - .02, 0], spec.hips.faces, spec.hips.look);
  // legs
  const legGap = L.gap ?? To.size[0] / 2 - L.size[0] / 2;
  for (const [s, k] of [[-1, 'L'], [1, 'R']]) {
    const g = new T.Group(); g.position.set(s * legGap, 0, 0); hips.add(g);
    const faces = typeof L.faces === 'function' ? L.faces(s) : L.faces;
    const { lower } = skinnedLimb(g, L.size, faces, L.look, L.joint ?? .5);
    if (L.foot) part(lower, L.foot.size, [0, -(legLen * (1 - (L.joint ?? .5))) + L.foot.size[1] / 2 - .001, -(L.foot.size[2] - L.size[2]) / 2 - .004], L.foot.faces, L.look);
    fig['leg' + k] = g; fig['shin' + k] = lower;
  }
  fig.legLen = legLen; fig.legJoint = L.joint ?? .5;
  // torso: a pelvis bone at its bottom, a chest bone at the waist; the head and arms hang on the chest
  const torso = new T.Group(); torso.position.set(0, To.lift ?? 0, To.forward ?? 0); hips.add(torso); fig.torso = torso;
  const tb = skinnedLimb(torso, To.size, To.faces, To.look, To.waist ?? .35, 12, true);
  fig.pelvis = tb.upper; fig.chest = tb.lower;
  const chestY = To.size[1] * (To.waist ?? .35), top = To.size[1] - chestY;
  // arms
  const shoulderY = (A.shoulderY ?? To.size[1] - A.size[0] / 2) - chestY;
  for (const [s, k] of [[-1, 'L'], [1, 'R']]) {
    const g = new T.Group(); g.position.set(s * (To.size[0] / 2 + A.size[0] / 2 - (A.inset ?? 0)), shoulderY, A.forward ?? 0); fig.chest.add(g);
    const faces = typeof A.faces === 'function' ? A.faces(s) : A.faces;
    const { lower } = skinnedLimb(g, A.size, faces, A.look, A.joint ?? .5);
    const below = A.size[1] * (1 - (A.joint ?? .5));
    if (A.hand) fig['fist' + k] = part(lower, A.hand.size, [0, -below - A.hand.size[1] / 2 + .02, 0], A.hand.faces, A.look); // (kept by name for wristFists: the same box in the same place)
    const grip = new T.Object3D(); grip.position.set(0, -below - (A.hand ? A.hand.size[1] * .45 : -.05), 0); lower.add(grip);
    fig['arm' + k] = g; fig['fore' + k] = lower; fig['hand' + k] = grip;
  }
  fig.armLen = A.size[1];
  fig.armJoint = A.joint ?? .5;
  fig.armGripDist = fig.armLen * (1 - fig.armJoint) + (A.hand ? A.hand.size[1] * .45 : -.05);
  fig.shoulderY = shoulderY;
  // head
  const head = new T.Group(); head.position.set(0, top + (H.neck ?? 0), H.forward ?? 0); fig.chest.add(head); fig.head = head;
  if (H.size) fig.skull = part(head, H.size, [0, H.size[1] / 2, 0], H.faces, H.look);
  fig.face = spec.face ?? { set() {} };
  if (fig.face.plane) head.add(fig.face.plane);
  fig.baseScale = spec.scale ?? 1; fig.scale.setScalar(fig.baseScale);
  fig.poseFn = poseFigure;
  spec.extras?.(fig);
  fig.traverse(o => { if (o.isMesh && !o.material?.isMeshBasicMaterial) { o.castShadow = o.castShadow !== false; o.receiveShadow = true; } });
  fig.height = hipY + (To.lift ?? 0) + To.size[1] + (H.neck ?? 0) + (H.size?.[1] ?? 0);
  return fig;
}

const _ikT = new T.Vector3(), _ikOut = {}, _ikInv = new T.Matrix4(), _ikPole = new T.Vector3();
const ELBOW_POLE = new T.Vector3(0, -.35, 1).normalize();

/**
 * Compute normalized 2D eye-gaze [gazeX, gazeY] in [-1, 1] from fig.head toward a world target (Vector3 or [x,y,z]).
 */
export function gazeForTarget(fig, target) {
  fig.updateMatrixWorld(true);
  const p = Array.isArray(target) ? _ikT.set(...target) : _ikT.copy(target);
  const local = fig.head.worldToLocal(p.clone());
  // head looks toward local -z; +x is right (screen-left from viewer looking back, face flips plane yaw π)
  const dist = Math.max(.25, -local.z);
  const gx = Math.max(-1, Math.min(1, -local.x / dist * 1.4));
  const gy = Math.max(-1, Math.min(1, -(local.y - .25 * (fig.baseScale ?? 1)) / dist * 1.4));
  return [gx, gy];
}

/** Pose a figure for one frame, from scratch (keys: see the top of the file). */
export function poseFigure(fig, q) {
  const s = fig.baseScale; fig.scale.setScalar(s);
  for (const k of ['legL', 'legR', 'armL', 'armR', 'head', 'torso']) fig[k].rotation.set(0, 0, 0);
  for (const k of ['shinL', 'shinR', 'foreL', 'foreR', 'chest', 'pelvis', 'handL', 'handR']) fig[k].rotation.set(0, 0, 0);
  fig.armL.position.y = fig.shoulderY; fig.armR.position.y = fig.shoulderY;
  fig.hips.position.y = fig.legLen + (fig.spec.hipLift ?? 0); fig.hips.position.z = 0; fig.hips.rotation.set(0, 0, 0);
  fig.userData.gait = q; // the pose keys of this frame, for the motion check (claudeDirector.js checkMotion)
  const stride = q.stride ?? 0, ph = q.phase ?? 0, swing = Math.sin(ph) * stride, walk = Math.min(1, stride / .62);
  const walking = stride > 0 && q.legL === undefined && q.legR === undefined;
  // run (0…1, from cineGait.js): the body leans into it, the trailing knee folds up behind, the arms bend and pump
  const run = walking ? clamp01(q.run ?? 0) : 0;
  let y = q.y ?? 0;
  // legs and knees: the thigh swings forward and back; the knee bends while the leg swings through (the foot clears
  // the ground), much more in a run, where the heel kicks up behind and the leading knee lifts
  let legL = q.legL ?? swing * (1 + .15 * run) + .12 * run, legR = q.legR ?? -swing * (1 + .15 * run) + .12 * run;
  const kneeWalk = c => walking ? (.95 * walk * Math.max(0, c) ** 1.5) * (1 - run) + run * (.35 + 1.55 * Math.max(0, c)) : 0;
  let kneeL = q.kneeL ?? kneeWalk(Math.cos(ph)), kneeR = q.kneeR ?? kneeWalk(-Math.cos(ph));
  // the body rises twice a cycle, as the legs pass each other: a little in a walk, a bound in a run
  y += Math.abs(Math.cos(ph)) * (.04 + .1 * run) * stride * s;
  const L = fig.legLen, up = L * fig.legJoint, lo = L - up;
  if (q.crouch) { // hips drop; if legs were not posed into a stride, fold both knees symmetrically with feet planted
    const c = Math.min(q.crouch / s, L * .9);
    fig.hips.position.y -= c;
    if (q.legL === undefined && q.legR === undefined) {
      const a = Math.acos(Math.max(-1, Math.min(1, ((L - c) ** 2 + up * up - lo * lo) / (2 * (L - c) * up))));
      const knee = Math.PI - Math.acos(Math.max(-1, Math.min(1, (up * up + lo * lo - (L - c) ** 2) / (2 * up * lo))));
      legL = legR = a; kneeL = kneeR = knee;
    }
  }
  if (q.kneel) { const k = q.kneel; legL = legR = 0; kneeL = kneeR = 1.55 * k; fig.hips.position.y -= lo * k; legL = legR = .05 * k; }
  if (q.sitFloor) { const k = q.sitFloor; legL = legR = 1.5 * k; kneeL = kneeR = (q.sitKnee ?? .2) * k; fig.hips.position.y -= (L - .06) * k; }
  if (q.sit) { // on a chair: thighs level, shins hanging, the hips on the seat (q.seat: its height in the world)
    legL = legR = 1.5; kneeL = kneeR = 1.5; fig.hips.position.y = Math.max(.05, ((q.seat ?? y + lo * s + .05) - y) / s);
  }
  fig.legL.rotation.x = legL; fig.legR.rotation.x = legR; fig.shinL.rotation.x = -kneeL; fig.shinR.rotation.x = -kneeR;
  fig.legL.rotation.z = q.legLz ?? 0; fig.legR.rotation.z = q.legRz ?? 0;
  // torso: lean at the hips, curl at the waist, twist
  // walking, the shoulders turn against the hips (the right shoulder comes forward with the left leg), and a run leans
  // the body forward (about 20 degrees, the reference's sprints 25-35)
  const counter = walking ? swing * (.18 + .12 * run) : 0;
  fig.torso.rotation.set(-((q.lean ?? 0) + .36 * run), (q.twist ?? 0) + counter, q.tilt ?? 0, 'YXZ');
  if (q.spine) fig.chest.rotation.x = -q.spine;
  const breathe = Math.sin((q.breathe ?? 0) * 1.7) * .015; fig.chest.scale.set(1, 1, 1 + breathe);
  // arms
  // arms swing against the legs; running, they pump from the hip up to the chin with the elbows bent near square
  const armSwing = swing * (.8 + .5 * run);
  const armL = q.armL ?? [-armSwing + .2 * run, -.06 - breathe - .08 * run], armR = q.armR ?? [armSwing + .2 * run, .06 + breathe + .08 * run];
  fig.armL.rotation.set(armL[0], armL[2] ?? 0, armL[1], 'XYZ'); fig.armR.rotation.set(armR[0], armR[2] ?? 0, armR[1], 'XYZ');
  const elbow = s2 => .12 + .35 * walk * Math.max(0, s2) + run * (1.25 + .3 * Math.max(0, s2));
  fig.foreL.rotation.x = q.elbowL ?? elbow(-Math.sin(ph)); fig.foreR.rotation.x = q.elbowR ?? elbow(Math.sin(ph));
  // a hand that carries something the scene leaves it (film/guides/CHARACTER_DESIGN.md, "Carrying what a hand holds";
  // the user, 2026-11-27: weapons "can penetrate through their body as they walk"): on a figure that asks for it
  // (fig.userData.carryArms), the arm takes the carry of what it holds instead of the walk's swing. A pole or a crossbow
  // is held with the forearm level and the fist ahead at the waist, so the shaft stands in front of the shoulder and
  // the crossbow rides above the thighs; a sword hangs with a small swing at the side; a shield's arm swings little. A
  // scene that sets that arm, its wrist, an IK target or free<k> owns it.
  if (fig.userData.carryArms) for (const [k, arm, fore, side, sw] of [['L', fig.armL, fig.foreL, -1, -armSwing], ['R', fig.armR, fig.foreR, 1, armSwing]]) {
    if (q['arm' + k] !== undefined || q['wrist' + k] !== undefined || q['free' + k] || q['ik' + k] || q['elbow' + k] !== undefined) continue;
    const kind = carriedKind(fig['hand' + k]), c = fig.userData.carry?.[kind] ?? CARRY[kind]; if (!c) continue; // (a film's own carry: fig.userData.carry, carryHeld)
    arm.rotation.set(c.fwd + c.swing * sw, -side * (c.turn ?? 0), side * c.out, 'XYZ'); fore.rotation.x = c.elbow; // (turn: the forearm turned out from the body, a film's carry only)
  }
  // shoulder clavicle shrug (explicit shrugL/shrugR or autoShrug lift when arm raises high)
  const autoShrugL = q.autoShrug ? Math.max(0, armL[0] - 1.1) * .035 : 0;
  const autoShrugR = q.autoShrug ? Math.max(0, armR[0] - 1.1) * .035 : 0;
  fig.armL.position.y += Math.max(-.04, Math.min(.09, (q.shrugL ?? 0) + autoShrugL));
  fig.armR.position.y += Math.max(-.04, Math.min(.09, (q.shrugR ?? 0) + autoShrugR));
  // liftL / liftR (m, 0 by default, at most 0.22): the whole shoulder carried up for an arm raised overhead, as a real
  // shoulder girdle rises when the arm passes the horizontal. A block figure's arm is shorter than its head is tall, so
  // without it a hand cannot get above the head (film/guides/BODY_ACTING.md "Overhead"). Up to 0.22 the raised arm
  // still meets the torso's top; use it only with the arm above the shoulder.
  if (q.liftL) fig.armL.position.y += Math.max(0, Math.min(.22, q.liftL));
  if (q.liftR) fig.armR.position.y += Math.max(0, Math.min(.22, q.liftR));
  // wrist pitch/yaw/roll (handL/handR grips)
  for (const [key, hand] of [['wristL', fig.handL], ['wristR', fig.handR]]) {
    const w = q[key]; if (w === undefined) continue;
    if (Array.isArray(w)) hand.rotation.set(w[0] ?? 0, w[1] ?? 0, w[2] ?? 0, 'XYZ');
    else hand.rotation.set(w, 0, 0);
  }
  // running, the head stays up, looking ahead, although the body leans
  fig.head.rotation.set((q.headPitch ?? 0) + .28 * run, q.headYaw ?? 0, q.headRoll ?? 0, 'YXZ');
  // the whole body
  fig.position.set(q.x ?? 0, y, q.z ?? 0);
  let rx = 0;
  if (q.fly) rx = -q.fly;
  if (q.lie === 'back') { rx = Math.PI / 2; fig.position.y = y + (fig.spec.torso.size[2] / 2) * s; }
  if (q.lie === 'front') { rx = -Math.PI / 2; fig.position.y = y + (fig.spec.torso.size[2] / 2) * s; }
  fig.rotation.set(rx, (q.yaw ?? 0) + (q.turn ?? 0), q.roll ?? 0, 'YXZ');
  if (q.squash && q.squash !== 1) { const k = q.squash; fig.scale.set(s / Math.sqrt(k), s * k, s / Math.sqrt(k)); }
  // optional two-bone arm IK (world Vector3/[x,y,z]/Object3D target solved in chest local frame)
  if (q.ikL || q.ikR) {
    fig.updateMatrixWorld(true);
    _ikInv.copy(fig.chest.matrixWorld).invert();
    for (const [kKey, arm, fore, poleOpt] of [['ikL', fig.armL, fig.foreL, q.poleL], ['ikR', fig.armR, fig.foreR, q.poleR]]) {
      const tgt = q[kKey]; if (!tgt) continue;
      if (tgt.isObject3D) tgt.getWorldPosition(_ikT);
      else if (Array.isArray(tgt)) _ikT.set(tgt[0], tgt[1], tgt[2]);
      else _ikT.copy(tgt);
      _ikT.applyMatrix4(_ikInv);
      const L1 = fig.armLen * fig.armJoint, L2 = fig.armGripDist;
      const pole = poleOpt ? _ikPole.set(poleOpt[0], poleOpt[1], poleOpt[2]).normalize() : ELBOW_POLE;
      solveTwoBone(arm.position, _ikT, L1, L2, pole, true, _ikOut);
      arm.quaternion.copy(_ikOut.quaternion);
      fore.rotation.set(_ikOut.flex, 0, 0);
    }
  }
  fig.spec.onPose?.(fig, q);
  carryHeld(fig, q);
  keepHeldClear(fig, q);
  if (fig.userData.fists) turnFists(fig); // (opt-in: wristFists)
  if (fig.userData.caps) setCaps(fig);    // (opt-in: shoulderCaps)
}

/**
 * Fists that turn with the wrist (opt-in, per figure; body-acting round 06, the user: "the arm is pointing up but the
 * sword is tilted side ways as if the sword is going to fall out of the hand"). As a figure is built, the hand a viewer
 * sees is a block fixed on the forearm, and the wrist keys (wristL, wristR) turn only the grip a prop hangs on: every
 * degree of wrist is a sword swivelling in a fist that stays square on the arm. wristFists(fig) makes each fist block
 * follow its grip from then on: it turns about its own middle by what the wrist key turns the grip (and by what
 * carryHeld or keepHeldClear turn the prop in it), so a cocked wrist is seen as a wrist and a sword that is turned is
 * turned by a hand. { cube: true } (the default) makes the block as long as it is wide: the block as built is a slab
 * 0.12 m long, which turned through a right angle reads as a paddle; a cube reads as a fist round a handle at any
 * angle (it reaches 5 cm further than the slab, and the grip stays where it was). { sides: ['R'] } for one hand only.
 * A figure that never calls this is drawn exactly as before.
 */
export function wristFists(fig, { cube = true, sides = ['L', 'R'] } = {}) {
  const fists = (fig.userData.fists ??= {});
  for (const k of sides) {
    const mesh = fig['fist' + k]; if (!mesh || fists[k]) continue;
    const p = mesh.geometry.parameters;
    if (cube && p) mesh.scale.y = Math.max(1, Math.min(p.width, p.depth) / p.height);
    fists[k] = { mesh, rest: mesh.quaternion.clone() };
  }
  return fig;
}
const _fq2 = new T.Quaternion(), _fq3 = new T.Quaternion();
function turnFists(fig) {
  for (const k of ['L', 'R']) {
    const f = fig.userData.fists[k]; if (!f) continue;
    const hand = fig['hand' + k]; _fq2.copy(hand.quaternion);
    // what the fist holds may have been turned in the grip (a staff kept upright, a blade turned clear of the body): the fist goes with it
    const prop = hand.children.find(c => c.visible !== false && (c.isMesh || c.children.length));
    if (prop?.userData.restQ) _fq2.multiply(prop.quaternion).multiply(_fq3.copy(prop.userData.restQ).invert());
    f.mesh.quaternion.copy(_fq2).multiply(f.rest);
  }
}

/**
 * Shoulders that stay on the trunk (opt-in, per figure; body-acting round 09, the user, 2026-12-08, of a wave over the
 * head: "some arms are too detached from the body"). An arm is a box hung from its pivot, and the pivot stands half an
 * arm's width outside the trunk's side and half a width under its top. Hanging, the box lies against the trunk. Turned
 * out to the side its root end turns away from the trunk and leaves a wedge of air (half a width, 11.5 cm, with the arm
 * level), and shrug and lift carry the pivot up out of the trunk altogether: the arm floats beside the jaw.
 * shoulderCaps(fig) gives each arm a cap: the arm's own box carried on back past the pivot, into the trunk, by what the
 * pose opens the joint: up to half a width as the arm goes out sideways, and the shrug and the lift as far as the arm
 * points up. So the root of a raised arm is always in the trunk, as the game's own arm (pivoted half a width inside its
 * top) is. With the arm hanging or swinging in a walk the cap is nothing: a figure at rest looks as it did.
 * The cap wears the sleeve's own painting, from `skip` (a share of the sleeve's length, .06) under its top edge: a hem
 * painted along the top of a sleeve stays one line at the shoulder and is not drawn a second time on the cap.
 * fig.userData.caps[k].len is the cap's length this frame (rig units), for a check (cineGesture.js shoulderGap).
 * Call it before the cast is made compact (cineCompact.js leaves the caps as meshes of their own). A figure that never
 * calls this is drawn exactly as before.
 */
export function shoulderCaps(fig, { sides = ['L', 'R'], skip = .06 } = {}) {
  const caps = (fig.userData.caps ??= {}), [w, , d] = fig.spec.arm.size;
  for (const k of sides) {
    if (caps[k]) continue;
    const arm = fig['arm' + k], limb = arm.children.find(c => c.isSkinnedMesh);
    const src = limb ? (Array.isArray(limb.material) ? limb.material[ORDER.indexOf('front')] : limb.material) : null;
    const plain = fig.spec.arm.faces?.sides ?? fig.spec.arm.faces?.all; // (no limb to copy: the arm's own colour, where it is one)
    const material = src ? src.clone() : new T.MeshStandardMaterial({ color: typeof plain === 'string' ? plain : '#888888', roughness: .85 });
    // the top strip of the sleeve's own painting, kept at the sleeve's pixel size whatever the cap's length (setCaps)
    let map = null; if (src?.map) { map = material.map = src.map.clone(); map.needsUpdate = true; }
    const g = new T.BoxGeometry(w, 1, d); g.translate(0, .5, 0);
    const mesh = new T.Mesh(g, material); mesh.name = 'shoulderCap' + k; mesh.visible = false; mesh.castShadow = mesh.receiveShadow = true;
    mesh.userData.compact = false; // (its length and its texture's strip change every frame)
    arm.add(mesh); caps[k] = { mesh, map, len: 0, skip };
  }
  return fig;
}
const _cu = new T.Vector3();
function setCaps(fig) {
  const w = fig.spec.arm.size[0], len = fig.armLen;
  for (const [k, sx] of [['L', -1], ['R', 1]]) {
    const c = fig.userData.caps[k]; if (!c) continue;
    const arm = fig['arm' + k], u = _cu.set(0, -1, 0).applyQuaternion(arm.quaternion); // the upper arm's way, in the chest's frame
    // (from 12 degrees out, where the bare arm's root is still 2 mm from the trunk and a runner's pumping arm is, to 40)
    const o = clamp01((sx * u.x - .2) / .45), out = o * o * (3 - 2 * o);
    const h = out * w / 2 + Math.max(0, arm.position.y - fig.shoulderY) * Math.max(0, u.y);
    c.len = h; c.mesh.visible = h > .002; if (!c.mesh.visible) continue;
    c.mesh.scale.y = h; if (c.map) { c.map.repeat.y = -h / len; c.map.offset.y = 1 - c.skip; } // (mirrored at the pivot: the sleeve's painting runs on, at its own pixel size)
  }
}

/**
 * The last guard (film/guides/CHARACTER.md, "Holding things"): whatever posed the hand (a carry, a gesture, a battle
 * pose with its own wrist), a held prop that would sit inside its holder's head, torso, legs or other arm is turned
 * about the fist just far enough to leave it (up to 0.8 rad): a blade drawn back past the head goes beside it, a
 * crossbow held over a rider's shin lifts. The turn (cineBodies.js clearTurn) is a smooth function of the pose alone:
 * it grows from nothing as the thing goes in, and a frame is the same whichever frame was drawn before it.
 * q.keepIn: true leaves a prop where the pose has it (a sheathed sword meant to touch the hip): on its own rotation,
 * never on the turn an earlier frame gave it. Each prop's own rest rotation is kept and the turn is applied on top of it.
 */
const _hq2 = new T.Quaternion(), GUARDED = new WeakMap(); // (a prop the guard has turned: the rotation it had, and the one it was left on)
export function keepHeldClear(fig, q = {}) {
  if (!fig.spec?.torso) return;
  // this guard's own turn of an earlier frame is taken off first (a rotation anyone has set since is theirs, and stays)
  for (const hand of [fig.handL, fig.handR]) for (const p of hand?.children ?? []) { const g = GUARDED.get(p); if (g) { if (p.quaternion.equals(g.left)) p.quaternion.copy(g.own); GUARDED.delete(p); } }
  if (q.keepIn) return;
  let vols = null;
  for (const [k, hand] of [['L', fig.handL], ['R', fig.handR]]) {
    if (!hand) continue;
    for (const p of hand.children) {
      if (p.visible === false || !p.children.length && !p.isMesh) continue;
      // start from the prop's own rest rotation (a carry already set this frame's)
      if (!p.userData.restQ) p.userData.restQ = p.quaternion.clone();
      if (!p.userData.carried) p.quaternion.copy(p.userData.restQ);
      if (!vols) { fig.updateWorldMatrix(true, true); vols = bodiesMod.holderVolumes(fig); if (!vols) return; }
      const turn = bodiesMod.clearTurn(vols, p, k, { scale: fig.scale.x || 1 }); if (!turn) continue;
      const own = p.quaternion.clone(); hand.getWorldQuaternion(_hq2).normalize(); // (the world's turn, in the hand's frame)
      p.quaternion.premultiply(_hq2).premultiply(turn).premultiply(_hq2.invert()).normalize();
      GUARDED.set(p, { own, left: p.quaternion.clone() });
    }
  }
}


/**
 * How a hand carries what it holds when the scene does not pose that wrist (film/guides/CHARACTER.md, "Holding
 * things"). A prop is fixed to the grip along the forearm, so a long one swings with every gesture and stride and goes
 * through its holder's chest or head (episode 1: George's staff at 5:16). A prop marked userData.hold = 'upright' (a
 * staff, a spear at rest, a trident, a torch, a lantern pole, a sceptre) is turned about the fist each frame so it
 * stands near vertical, leaning userData.tilt (radians, default 0.1) forward, whatever the arm does: the fist grips a
 * standing pole. A crossbow marked hold = 'level' (its bolt along the grip's -Z) points ahead and a little
 * down (userData.tilt, default 0.35), so pumping arms in a run never swing it into the face. A shield marked
 * hold = 'shield' (its board along the grip's -Y, its height along Z: minecraftWeapons.js) is carried at the side: the
 * board upright, facing out, the fist behind it, never a flat tray under the fist that cuts the thigh. A scene that sets wristL/wristR (a thrust, a chop, a parry, a guard), or q.freeL/q.freeR, owns that
 * hand.
 */
const _sideL = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(0, 0, 1), new T.Vector3(1, 0, 0), new T.Vector3(0, 1, 0)));
const _sideR = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(0, 0, -1), new T.Vector3(-1, 0, 0), new T.Vector3(0, 1, 0)));
const _hq = new T.Quaternion(), _fq = new T.Quaternion(), _tq = new T.Quaternion(), _tiltQ = new T.Quaternion(), _te = new T.Euler();
const _halfY = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), Math.PI);
/** The arm's carry for each kind of held thing (userData.hold): forward (rad), how much of the walk's swing it keeps,
 *  out from the body (rad), the elbow (rad). An upright pole: the upper arm 0.55 forward and the forearm level, the fist
 *  about 0.6 m ahead of the shoulder at the waist, so what it holds stands well in front of the face (the user,
 *  2026-11-28, of a piglin whose axe hid his face: "His arm should be more forward"). A crossbow is carried as a pole is, standing up in front of
 *  the shoulder (its bolt end up, its prod across the top: the user, 2026-11-27, of crossbows carried across the body:
 *  "Why not hold the crossbow up like how other character hold the spears"), on the spear's own arm (0.18 out). A blade: the arm hanging, a little out, swinging a little. A shield: the arm a little
 *  out and forward, the elbow soft. Measured over a stand, a walk and a run (cineBodies.js carryClashes). */
export const CARRY = Object.freeze({
  upright: { fwd: .55, swing: .1, out: .15, elbow: 1.0 },
  level: { fwd: .55, swing: .06, out: .18, elbow: 1.0 },
  blade: { fwd: .05, swing: .45, out: .1, elbow: .25 },
  shield: { fwd: .1, swing: .3, out: .16, elbow: .45 },
});
/** The kind of what a hand carries: the hold of its first shown prop that has one, or undefined. */
export function carriedKind(hand) {
  if (!hand) return undefined;
  for (const p of hand.children) if (p.visible !== false && p.userData?.hold) return p.userData.hold;
  return undefined;
}
const _bladeQ = new T.Quaternion(), _yAxis = new T.Vector3(0, 1, 0), _cantQ = new T.Quaternion(), _zAxis = new T.Vector3(0, 0, 1);
/**
 * A film's own carry (opt-in, per figure: fig.userData.carry; a figure without it is carried as before):
 *   { upright: { fwd, swing, out, elbow }, level: {...}, ... }  the arm's carry for that kind, in place of CARRY's;
 *   cant: rad   an upright pole (and a crossbow stood up) leans this much outward, away from the head, about the
 *               figure's forward line: its upper half stands clear of the face seen from a three-quarter lens;
 *   frame: 'torso'   the held thing is stood up in the torso's frame, not the figure's: a run's lean and the shoulders'
 *               counter-turn take it with the arm that holds it, so the forearm does not sweep into the handle.
 * CARRY_BESIDE is the carry that keeps the face clear (cineBodies.js faceClear).
 */
// (the fist at the belt, 0.4 m ahead and 0.6 m out from the middle: the forearm near level and turned 0.6 rad out, so
// the pole stands beside the head's side, not ahead of the face; measured over episode 1's armed cast with the game's
// items, standing, walking and running, from 0, 30 and 45 degrees each side: nothing over 10% of a face, nothing in the body)
export const CARRY_BESIDE = Object.freeze({
  upright: { fwd: .2, swing: .05, out: .35, elbow: 1.3, turn: .6 },
  level: { fwd: .2, swing: .05, out: .35, elbow: 1.3, turn: .5 },
  cant: .2, frame: 'torso', tilt: 0,
});
// The carry between the two, which the user chose on 2026-11-28 ("In between": the weapon in front, as the spear carry
// holds it, but further out, so it passes beside the face rather than across it). Standing, the fist is 0.48 m ahead of
// the shoulder (the spear carry's is 0.65 m, CARRY_BESIDE's 0.35 m) and 0.75 m out from the body's middle, and the pole
// leans 13 degrees out. Over episode 1's 29 armed figures with the game's items, standing, walking and running, from 0,
// 30 and 45 degrees each side: no face hidden over 10%, nothing in the body (cineBodies.js faceClear, carryClashes).
// An axe's wide head needs a little more lean: CARRY_BETWEEN_AXE_CANT.
export const CARRY_BETWEEN = Object.freeze({
  upright: { fwd: .45, swing: .08, out: .42, elbow: 1.1, turn: .4 },
  level: { fwd: .45, swing: .05, out: .42, elbow: 1.1, turn: .4 },
  cant: .22, frame: 'torso', tilt: 0,
});
export const CARRY_BETWEEN_AXE_CANT = .3;
/**
 * The hand-over (opt-in, per figure: fig.userData.handOver = true). Where a pose with a wrist of its own is blended with one that leaves the hand to the
 * carry, the held thing goes from the carry to the wrist by the blend's own share, in place of all at once on its first frame (the user, B-30: a guard's
 * board turned 130 degrees in one frame as he raised it). A pose HELD at a part of a blend holds the thing part way too: look at those before switching
 * it on. A board at the side is about half a turn from a board raised, so the shortest way there changes sides as the arm moves; it always goes
 * round the way measured on the library's shield poses (_boardWay; the right hand's is its mirror image).
 */
const _boardWay = { L: new T.Quaternion(.5, .8, .15, .3).normalize(), R: new T.Quaternion(.5, -.8, -.15, .3).normalize() }, _plainWay = new T.Quaternion(), _pw = new T.Quaternion(), _pa = new T.Vector3();
function partWay(q, to, share, way) {
  _pw.copy(q).invert().multiply(to).normalize(); if (_pw.dot(way) < 0) _pw.set(-_pw.x, -_pw.y, -_pw.z, -_pw.w);
  const l = Math.hypot(_pw.x, _pw.y, _pw.z); if (l < 1e-9) return;
  q.multiply(_pw.setFromAxisAngle(_pa.set(_pw.x / l, _pw.y / l, _pw.z / l), 2 * Math.atan2(l, _pw.w) * share));
}
export function carryHeld(fig, q = {}) {
  let ready = false;
  const own = fig.userData?.carry;
  for (const [k, hand] of [['L', fig.handL], ['R', fig.handR]]) {
    if (!hand) continue;
    const w = q['wrist' + k], owned = w !== undefined || q['free' + k];
    const share = !owned ? 0 : fig.userData?.handOver && !q['free' + k] && w?.length > 3 ? w[3] : 1; // (a wrist on its way in or out: cineActing.js blendPose)
    for (const p of hand.children) {
      const hold = p.userData?.hold; if (hold !== 'upright' && hold !== 'shield' && hold !== 'level' && hold !== 'blade') continue;
      if (!p.userData.restQ) p.userData.restQ = p.quaternion.clone();
      p.userData.carried = share < 1;
      if (share >= 1) { p.quaternion.copy(p.userData.restQ); continue; }
      if (!ready) { fig.updateWorldMatrix(true, true); ready = true; }
      (own?.frame === 'torso' && fig.torso ? fig.torso : fig).getWorldQuaternion(_fq); hand.getWorldQuaternion(_hq);
      // (a film's cant: the pole's top leans out, away from the head, on the side of the hand that holds it)
      if (own?.cant && (hold === 'upright' || (hold === 'level' && fig.userData.carryArms))) _fq.multiply(_cantQ.setFromAxisAngle(_zAxis, (k === 'L' ? 1 : -1) * own.cant));
      // in the figure's own frame (so a body lying down carries it with it): a pole upright, tipped forward a little;
      // a shield at the side, its board facing out
      // a blade at rest: its length (+Y) forward and down, 0.6 rad (35 degrees) below the level, its flat turned on its
      // side so an edge leads down (CHARACTER_DESIGN.md: at the side, outside the leg, the point clear of the ground)
      // a crossbow, on a figure that carries as designed: stood up like a spear, its bolt end (the grip's -Z) up and
      // tipped a little forward, its prod across the top (carried level ahead, its stock ran back along the forearm and
      // the thigh walked into it; across the body it read as held sideways)
      if (hold === 'level' && fig.userData.carryArms) _tq.copy(_fq).multiply(_tiltQ.setFromEuler(_te.set(Math.PI / 2 - (p.userData.tilt ?? own?.tilt ?? .1), 0, 0)));
      else if (hold === 'blade') _tq.copy(_fq).multiply(_tiltQ.setFromEuler(_te.set(-(Math.PI / 2 + (p.userData.tilt ?? .6)), 0, 0))).multiply(_bladeQ.setFromAxisAngle(_yAxis, Math.PI / 2));
      else _tq.copy(_fq).multiply(_tiltQ.setFromEuler(_te.set(-(p.userData.tilt ?? (hold === 'shield' ? 0 : hold === 'level' ? .35 : own?.tilt ?? .1)), 0, 0)));
      // an upright thing with one working side (the game's axe: minecraftWeapons.js userData.edgeDir, in its own space)
      // is turned about its own length so that side faces forward, away from its holder (film/README.md guideline 6)
      if (hold === 'upright' && Array.isArray(p.userData.edgeDir)) { const [dx, , dz] = p.userData.edgeDir; if (dx || dz) _tq.multiply(_bladeQ.setFromAxisAngle(_yAxis, Math.atan2(dx, -dz))); }
      if (hold === 'shield') _tq.multiply(k === 'L' ? _sideL : _sideR);
      // (the side carry hangs the board with its top rim, the grip's -Z, DOWN: nobody sees it on a plain board, which is the same either way up. A board
      //  with a device on it says so, userData.device, and is carried the right way up: half a turn about its own face. film/README.md guideline 6)
      if (hold === 'shield' && p.userData.device) _tq.multiply(_halfY);
      p.quaternion.copy(_hq.clone().invert().multiply(_tq));
      if (share > 0) partWay(p.quaternion, p.userData.restQ, share, hold === 'shield' ? _boardWay[k] : _plainWay);
    }
  }
}

// ------------------------------------------------------------------ faces
/**
 * A face painted on a plane in front of the head, at `res` pixels, redrawn when the expression changes. `draw(g, e)`
 * paints it (g from painter(), e the director's expression: smile, happy, browY, browTilt, eyeOpen, gazeX, gazeY,
 * mouthOpen, teeth, round, blush, tears, pout, asym, wink). The plane is size [w, h] centred at `at` (head-local).
 */
export function paintedFace([w, h], at, draw, { res = 96, glow } = {}) {
  const c = document.createElement('canvas'); c.width = res; c.height = Math.round(res * h / w); const p = c.getContext('2d'); p.imageSmoothingEnabled = false;
  const texture = new T.CanvasTexture(c); texture.magFilter = T.NearestFilter; texture.minFilter = T.LinearFilter; texture.generateMipmaps = false; texture.colorSpace = T.SRGBColorSpace;
  const material = new T.MeshStandardMaterial({ map: texture, roughness: .8, transparent: true, alphaTest: .5 });
  let glowTex = null;
  if (glow) { const gc = document.createElement('canvas'); gc.width = c.width; gc.height = c.height; glowTex = new T.CanvasTexture(gc); glowTex.magFilter = T.NearestFilter; glowTex.colorSpace = T.SRGBColorSpace; material.emissiveMap = glowTex; material.emissive.set(0xffffff); material.emissiveIntensity = glow; }
  const plane = new T.Mesh(new T.PlaneGeometry(w, h), material); plane.position.set(...at); plane.rotation.y = Math.PI; plane.receiveShadow = true;
  let last = '';
  return {
    plane,
    set(e = {}) {
      const q = { smile: 0, happy: 0, browY: 0, browTilt: 0, eyeOpen: 1, gazeX: 0, gazeY: 0, mouthOpen: 0, teeth: 0, round: 0, blush: 0, tears: 0, pout: 0, asym: 0, wink: 0, ...e };
      const key = Object.values(q).map(v => Math.round(v * 20)).join(); if (key === last) return; last = key;
      p.clearRect(0, 0, c.width, c.height); const g = painter(p, c.width, c.height); g.glow = null;
      if (glowTex) { const gp = glowTex.image.getContext('2d'); gp.fillStyle = '#000'; gp.fillRect(0, 0, c.width, c.height); g.glow = painter(gp, c.width, c.height); }
      draw(g, q); texture.needsUpdate = true; if (glowTex) glowTex.needsUpdate = true;
    },
  };
}

/**
 * An anime-style face for the human characters: big eyes with two highlights, brows that tilt, a mouth that opens with
 * the voice. look: { skin, iris, brow, lashes, kid, lip, moustache, browThick, eyeSize, mouthY, eyeY, nose }.
 */
export function animeFace(look) {
  const { skin, iris = '#3a2414', brow = '#2a1a10', lashes = false, lip = shade(skin, .62), eyeW = .2, eyeH = .24, eyeY = .38, gap = .135, mouthY = .76, browThick = .045 } = look;
  return (g, e) => {
    const { r } = g;
    // eyes
    for (const side of [-1, 1]) {
      const cx = .5 + side * gap + side * eyeW / 2 * 0, x = .5 + side * (gap + eyeW / 2) - eyeW / 2;
      let open = Math.max(0, Math.min(1.35, e.eyeOpen * (side > 0 && e.wink ? 1 - e.wink : 1)));
      if (e.happy > .55 && open > .15) { // smiling crescents
        r(x, eyeY + eyeH * .45, eyeW * .18, eyeH * .14, '#1e1410'); r(x + eyeW * .15, eyeY + eyeH * .32, eyeW * .7, eyeH * .14, '#1e1410'); r(x + eyeW * .82, eyeY + eyeH * .45, eyeW * .18, eyeH * .14, '#1e1410');
        continue;
      }
      if (open < .2) { r(x, eyeY + eyeH * .55, eyeW, eyeH * .1, '#1e1410'); continue; }
      const h = eyeH * Math.min(open, 1.2), top = eyeY + (eyeH - h) * (open < 1 ? 1 : .5);
      r(x, top, eyeW, h, '#fbf8f2');
      const iw = eyeW * .64, ih = Math.min(h, eyeH * .86), ix = x + (eyeW - iw) / 2 + e.gazeX * eyeW * .16, iy = Math.min(top + h - ih, top + (h - ih) * .7 + e.gazeY * eyeH * .1);
      r(ix, iy, iw, ih, iris); r(ix, iy + ih * .55, iw, ih * .45, shade(iris, 1.35)); r(ix + iw * .25, iy + ih * .2, iw * .5, ih * .55, '#120a06');
      r(ix + iw * .12, iy + ih * .1, iw * .32, ih * .24, '#ffffff'); r(ix + iw * .62, iy + ih * .6, iw * .16, ih * .12, '#ffffff');
      r(x - .01, top - .025, eyeW + .02, .035, '#1e1410'); // upper lid line
      if (lashes) { r(side < 0 ? x - .035 : x + eyeW + .005, top - .045, .03, .045, '#1e1410'); r(side < 0 ? x - .05 : x + eyeW + .02, top - .07, .03, .03, '#1e1410'); }
      if (open < .92) r(x - .005, top - .01, eyeW + .01, Math.max(.015, eyeH * (1 - open) * .6), shade(skin, .85));
    }
    // brows: tilt > 0 knits the inner ends down (cross), < 0 lifts them (worried)
    for (const side of [-1, 1]) {
      const x0 = .5 + side * gap, x1 = .5 + side * (gap + eyeW + .02), n = 6;
      for (let i = 0; i < n; i++) {
        const u = i / (n - 1), x = x0 + (x1 - x0) * u, inner = 1 - u;
        const yy = eyeY - .085 - e.browY * .03 + e.browTilt * .05 * inner - (side > 0 ? e.asym * .02 : 0);
        r(Math.min(x, x + (x1 - x0) / n), yy, Math.abs(x1 - x0) / n + .006, browThick, brow);
      }
    }
    if (e.blush > .05) { g.p.globalAlpha = Math.min(1, e.blush) * .5; r(.14, eyeY + eyeH + .04, .14, .05, '#ef7f86'); r(.72, eyeY + eyeH + .04, .14, .05, '#ef7f86'); g.p.globalAlpha = 1; }
    if (look.nose !== false) r(.485, eyeY + eyeH + .06, .03, .04, shade(skin, .82));
    if (look.moustache) { const m = look.moustache; r(.27, mouthY - .1, .46, .07, m); r(.24, mouthY - .06, .08, .1, m); r(.68, mouthY - .06, .08, .1, m); }
    // mouth
    const open = Math.max(0, Math.min(1, e.mouthOpen)), smile = Math.max(-1, Math.min(1, e.smile)), mw = .2 * (1 - e.round * .4 + Math.max(0, smile) * .3);
    if (open > .12) {
      const mh = .04 + open * .1, x = .5 - mw / 2, y = mouthY - mh / 2;
      r(x, y, mw, mh, '#4a1a16'); if (open > .35 || e.teeth > .5) r(x + .01, y, mw - .02, .025, '#f5f0e6'); if (mh > .08) r(x + mw * .25, y + mh * .6, mw * .5, mh * .35, '#c9545a');
      if (smile > .3) { r(x - .02, y - .02, .025, .025, lip); r(x + mw - .005, y - .02, .025, .025, lip); }
    } else {
      const lift = smile * .03, x = .5 - mw / 2;
      r(x + .02, mouthY, mw - .04, .022, lip); r(x, mouthY - lift, .025, .022, lip); r(x + mw - .025, mouthY - lift - (e.asym > .5 ? .015 : 0), .025, .022, lip);
      if (e.pout > .5) r(x + .05, mouthY + .025, mw - .1, .02, shade(skin, .8));
    }
    if (e.tears > .05) for (const side of [-1, 1]) r(.5 + side * (gap + eyeW * .5) - .01, eyeY + eyeH, .022, .06 + e.tears * .14, '#9fd6f5');
  };
}
