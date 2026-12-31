import { Box3, Matrix4, Vector3 } from 'three';
import { eyePoint } from './cineFaceAct.js';
import { apertureRadius, blurDiameterPx } from './cineLens.js';

// Which face the lens focuses on (the look rig's `shots`, cineLook.js).
//
// The rule (CAMERA_SHOTS, cinematic-look, B-36): the lens is focused on the eyes of the shot's subject, and one face shown is sharp.
// The subject's face can be HIDDEN: an over-the-shoulder single whose lens stands in line with the other figure puts that figure's head
// between the lens and the subject's, and the picture shows the NEAR face, big, while the lens is focused on the face behind it (episode 2,
// clip 4's `bors2`: Bors's face filled the frame, soft, Haldor's eyes behind it sharp and unseen: B-49, the user: "if you are just showing
// one face, this face should be in focus"). So the focus goes to the face the picture shows: the subject's eyes, unless another head
// covers them, and then the nearest head that does.
//
//   headCovering(cam, eyes, heads) -> the head (of { at: head centre, r: its radius } ) nearest the lens that covers the eyes, or null.
// A head covers the eyes when it is nearer the lens than the eyes by more than its own radius' half, and the line from the lens to the
// eyes passes within `cover` (0.8) of its radius of its centre. A head at the picture's edge (the line passes outside) does not.
export const COVER = .8;

/** cam, eyes: {x,y,z}. heads: [{ at: {x,y,z}, r, ref }]. Returns the covering head nearest the lens, or null. */
export function headCovering(cam, eyes, heads, cover = COVER) {
  const dx = eyes.x - cam.x, dy = eyes.y - cam.y, dz = eyes.z - cam.z, len = Math.hypot(dx, dy, dz) || 1;
  let best = null, bestT = Infinity;
  for (const h of heads) {
    const px = h.at.x - cam.x, py = h.at.y - cam.y, pz = h.at.z - cam.z;
    const t = (px * dx + py * dy + pz * dz) / len;                     // along the line, from the lens
    if (t <= 0 || t >= len - h.r * .5) continue;                       // behind the lens, or not nearer than the eyes
    const qx = px - dx / len * t, qy = py - dy / len * t, qz = pz - dz / len * t;
    if (Math.hypot(qx, qy, qz) <= h.r * cover && t < bestT) { best = h; bestT = t; }
  }
  return best;
}

// Measure the same plane as the renderer's depth buffer, including for a face on the edge of the frame.
export const focusDepth = (camera, point) => {
  const m = camera.matrixWorldInverse.elements;
  return -(m[2] * point.x + m[6] * point.y + m[10] * point.z + m[14]);
};

const local = new Vector3(), center = new Vector3(), sample = new Vector3(), screen = new Vector3(), inverse = new Matrix4();
const headSize = actor => actor.spec?.head?.size ?? [.5, .5, .5];
export const FACE_DETAIL_BLUR = 2; // diameter in pixels at 1080 lines, before the renderer's background blur

/** Eyes and the depth spanned by the visible face's features, including a protruding nose. */
export function faceFocus(camera, actor) {
  const [w, h] = headSize(actor), point = eyePoint(actor);
  const matrix = (actor.face?.acting ? actor.face.group : actor.head).matrixWorld;
  const eye = local.copy(point).applyMatrix4(inverse.copy(matrix).invert());
  const depth = focusDepth(camera, point);
  let near = depth, far = depth;
  for (const [x, y, z] of [[-.44, -.31, 0], [.44, -.31, 0], [-.44, .24, 0], [.44, .24, 0], [0, -.15, -.09]]) {
    sample.set(eye.x + x * w, eye.y + y * h, eye.z + z * w / .5).applyMatrix4(matrix);
    const d = focusDepth(camera, sample);
    near = Math.min(near, d);
    far = Math.max(far, d);
  }
  return { actor, point, depth, near, far };
}

// Older shots pass world points from inside the head. Leave other points (drums, banners, rack marks) alone.
function actorAtHeadPoint(point, cast) {
  let match = null, best = Infinity;
  for (const actor of cast) {
    if (actor.visible === false || !actor.head || !actor.face) continue;
    const [w, h, d] = headSize(actor), matrix = actor.head.matrixWorld;
    const gap = center.setFromMatrixPosition(matrix).distanceToSquared(point);
    if (gap >= best || gap > (h + w) ** 2 * (actor.scale?.x ?? 1) ** 2) continue;
    local.copy(point).applyMatrix4(inverse.copy(matrix).invert());
    if (Math.abs(local.x) > w * .3 || local.y < -.03 || local.y > h * .85 || Math.abs(local.z) > d * .65) continue;
    match = actor;
    best = gap;
  }
  return match;
}

/** Keep the authored subjects sharp within the actual camera projection, after blocking and camera drift. */
export function subjectFocus(camera, lens, cast, { lensScale = 1, farBlur = 0 } = {}) {
  const details = [], points = [], seenActors = new Set();
  for (const target of lens.focusTargets ?? []) {
    if (!target?.head && !target?.isVector3) continue;
    const actor = target.head ? target : actorAtHeadPoint(target, cast);
    if (actor && (actor.visible === false || seenActors.has(actor))) continue;
    const detail = actor ? faceFocus(camera, actor) : null;
    const point = detail?.point ?? target, depth = detail?.depth ?? focusDepth(camera, point);
    if (!(depth > camera.near) || !Number.isFinite(depth) || (detail && !Number.isFinite(detail.near + detail.far))) continue;
    screen.copy(point).project(camera);
    if (!(Math.abs(screen.x) <= 1.10 && Math.abs(screen.y) <= 1.10)) continue;
    if (actor) { seenActors.add(actor); details.push(detail); }
    points.push(detail ?? { point, depth, near: depth, far: depth });
  }
  if (!details.length) return lens;
  const near = Math.max(camera.near, Math.min(...points.map(p => p.near)));
  const far = Math.max(...points.map(p => p.far));
  const focus = points.length === 1 ? points[0].depth : 2 / (1 / near + 1 / far);
  const p11 = camera.projectionMatrix.elements[5];
  const needed = lens.fstop > 0 ? Math.max(...[near, far].map(z =>
    blurDiameterPx(z, focus, apertureRadius(camera.fov, 1) * lensScale, p11, 1080))) / FACE_DETAIL_BLUR : 0;
  const fstop = Math.max(lens.fstop ?? 0, needed);
  const first = points.reduce((closest, p) =>
    Math.abs(p.depth - focus) < Math.abs(closest.depth - focus) ? p : closest);
  const radius = lens.backgroundBlur?.radius ?? farBlur;
  const start = Math.max(far, lens.backgroundBlur?.start ?? focus * 1.6);
  const end = Math.max(start + .1, lens.backgroundBlur?.end ?? focus * 3.2);
  return {
    ...lens, focus, fstop, point: first.point,
    ...(radius > 0 && { backgroundBlur: { radius, start, end } }),
    subjects: details,
  };
}

// ---- The face rule for every lens (B-54). The director (claudeDirector.js lensFor) passes each frame's lens through
// focusLens, so the rule does not depend on how a film wrote its lens:
//   - faces named to the lens (focusTargets: actors, or points inside a head) are kept sharp: subjectFocus above;
//   - a rack focus (cineShots.js rackFocus: lens.rack) keeps the face it starts on and the face it ends on sharp, and
//     pulls the focus and the aperture between the two, so the pull neither starts nor ends with a jump;
//   - a lens that shows a face a viewer reads and holds none of them sharp is corrected (faceGuard): when it names no
//     face in the picture (a distance, a point on a prop, a crowd lens whose few are out of the frame), or when the faces
//     it names are not shown (the backs of their heads: an over-the-shoulder lens named on the near man, episode 2 clip
//     19 `stamp`, clip 20 `wr1`, clip 25 `gb`; or a face too small to read: clip 9 `plea2`). The read face nearest the
//     focus is then held sharp, and the named faces as far as they are still shown; every weight is a smooth step, so a
//     head that turns or a face that grows never makes the focus jump, and nothing is left halfway between two faces.
// A shot that means a face it shows to be soft says so: lens.focusIntent 'object' (the lens is on a thing: an arrow's
// flight, a scroll) or 'rack'. check-film-focus.mjs reports any frame that still shows a read face with no face sharp.
const smooth = (a, b, x) => { const s = Math.min(1, Math.max(0, (x - a) / (b - a))); return s * s * (3 - 2 * s); };
const lerp = (a, b, k) => a + (b - a) * k;
// A mix in 1/x: for an f-stop, in aperture.
const mixInverse = (a, b, k) => 1 / ((1 - k) / a + k / b);
/** A face a viewer reads: its head 60-90 px wide at 1080 lines, turned 0.12-0.38 (the cosine: 83-68 degrees off the
 *  lens) to the lens, its eyes inside the picture (0.8-0.9 of the half-width, 0.82-0.92 of the half-height). Each band
 *  is a smooth step, and each reaches 1 where check-film-focus.mjs starts to count a face as read, so whatever the
 *  check judges is fully guarded. */
export const READ_FACE = { width: [60, 90], facing: [.12, .38], x: [.8, .9], y: [.82, .92] };
/** A named face is shown when it is 30-45 px wide and turned from the lens no further than AWAY (the cosine: from
 *  -0.2, a little past profile, to -0.45, 117 degrees off the lens: the back of the head and an ear), inside READ_FACE's edges. check-film-focus.mjs counts a
 *  sharp face from 45 px and -0.2. */
export const SHOWN_FACE = { width: [30, 45], facing: [-.45, -.2], x: READ_FACE.x, y: READ_FACE.y };
export const AWAY = SHOWN_FACE.facing;
/** A face is soft from SOFT_FACE[0] px of blur at 1080 lines across its features, and fully soft from [1] (the check's
 *  limit: 3 px). */
export const SOFT_FACE = [2, 3];

const scaleV = new Vector3(), aim = new Vector3(), toLens = new Vector3(), lensAt = new Vector3(), eyeScreen = new Vector3();
const weigh = (b, r) => smooth(...b.width, r.width) * smooth(...b.facing, r.facing) * (1 - smooth(...b.x, Math.abs(r.x))) * (1 - smooth(...b.y, Math.abs(r.y)));
/** A face's two weights from its measures ({ width (px at 1080), facing (the cosine), x, y (in the picture, -1..1),
 *  covered (0-1, faceCovered) }): read (READ_FACE) and shown (SHOWN_FACE), each down to nothing as the face goes behind
 *  another figure (COVERED). check-film-focus.mjs judges with these, so the check and the guard agree. */
export const faceWeights = r => { const open = 1 - smooth(...COVERED, r.covered ?? 0); return { read: weigh(READ_FACE, r) * open, shown: weigh(SHOWN_FACE, r) * open }; };
/** How much a viewer reads a face (faceFocus's detail), 0-1, how much of it is shown, its size and turn, and (with the
 *  cast) how much of it another figure covers: { read, shown, width (px at 1080), facing, x, y, covered }. */
export function faceRead(camera, detail, cast) {
  const { actor, point, depth } = detail;
  const width = headSize(actor)[0] * actor.head.getWorldScale(scaleV).x * camera.projectionMatrix.elements[5] * 540 / depth;
  aim.set(0, 0, -1).transformDirection(actor.head.matrixWorld);
  const facing = aim.dot(toLens.copy(lensAt.setFromMatrixPosition(camera.matrixWorld)).sub(point).normalize());
  eyeScreen.copy(point).project(camera);
  const r = { width, facing, x: eyeScreen.x, y: eyeScreen.y, covered: 0 };
  const open = faceWeights(r);
  if (cast && (open.read > 0 || open.shown > 0)) r.covered = faceCovered(camera, actor, cast);
  return { ...r, ...faceWeights(r) };
}

// A face behind another figure is no face the viewer reads (episode 2 clip 20 `storm`: Haldor's back filled the
// picture and the guard pulled the focus to Corin's face, hidden behind Haldor's shoulder). Nine points over the face
// (a 3 x 3 grid from the brows to the mouth) are each judged by the line from the lens to them: how far it goes into
// a part (a mesh's box) of any other figure of the cast, from COVER_EDGE (0.1 m) outside to COVER_EDGE inside, so the cover
// grows smoothly as a figure slides across; the face is as covered as the mean of its points. A face 10% covered is
// read in full, one 90% covered not at all, the steps between as gentle as they can be (COVERED): a face that comes
// out from behind a passing figure is taken up as it comes out, not in a frame.
export const COVERED = [.1, .9];
const COVER_EDGE = .1;   // (metres)
const FACE_GRID = [[-.3, .2], [0, .2], [.3, .2], [-.3, -.05], [0, -.05], [.3, -.05], [-.3, -.28], [0, -.28], [.3, -.28]];
const gA = new Vector3(), gB = new Vector3(), gP = new Vector3(), gC = new Vector3(), gS = new Vector3(), gInv = new Matrix4(), gM = new Matrix4(), gBox = new Box3();
const gScale = new Vector3(), gLocal = FACE_GRID.map(() => new Vector3()), gEnds = FACE_GRID.map(() => new Vector3()), gMost = FACE_GRID.map(() => 0);
/** The furthest the segment a-b (in a box's own frame) goes into the box (min, max), in metres (s: the frame's scale on
 *  each axis); negative: it passes that far outside. Below -edge it is not worked out (returns -Infinity). */
function segmentInto(a, b, min, max, s, edge) {
  const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z;
  let t0 = 0, t1 = 1;   // (the slab test on the box grown by edge: a miss is clear)
  const slab = (o, d, lo, hi) => {
    if (Math.abs(d) < 1e-12) return o >= lo && o <= hi;
    let u = (lo - o) / d, v = (hi - o) / d; if (u > v) { const w = u; u = v; v = w; }
    if (u > t0) t0 = u; if (v < t1) t1 = v; return t0 <= t1;
  };
  if (!slab(a.x, dx, min.x - edge / s.x, max.x + edge / s.x) || !slab(a.y, dy, min.y - edge / s.y, max.y + edge / s.y) || !slab(a.z, dz, min.z - edge / s.z, max.z + edge / s.z)) return -Infinity;
  const into = t => {
    const x = a.x + dx * t, y = a.y + dy * t, z = a.z + dz * t;
    return Math.min(Math.min(x - min.x, max.x - x) * s.x, Math.min(y - min.y, max.y - y) * s.y, Math.min(z - min.z, max.z - z) * s.z);
  };
  let lo = t0, hi = t1;   // (concave along the segment)
  for (let i = 0; i < 20; i++) { const m1 = lo + (hi - lo) / 3, m2 = hi - (hi - lo) / 3; if (into(m1) < into(m2)) lo = m1; else hi = m2; }
  return into((lo + hi) / 2);
}
const segmentGap = (a, b, p) => { const ab = gS.copy(b).sub(a), t = Math.max(0, Math.min(1, gP.copy(p).sub(a).dot(ab) / (ab.lengthSq() || 1))); return gP.copy(a).addScaledVector(ab, t).distanceTo(p); };
// A sphere round each figure in its own frame, from its parts as first seen, 0.4 m wider for its limbs and what it holds.
const SPHERES = new WeakMap();
function figureSphere(o) {
  if (SPHERES.has(o)) return SPHERES.get(o);
  const box = new Box3(), inv = new Matrix4().copy(o.matrixWorld).invert();
  o.traverse(m => { if (!m.isMesh || !m.geometry) return; if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); box.union(gBox.copy(m.geometry.boundingBox).applyMatrix4(gM.multiplyMatrices(inv, m.matrixWorld))); });
  const out = box.isEmpty() ? null : { c: box.getCenter(new Vector3()), r: box.getSize(new Vector3()).length() / 2 + .4 };
  SPHERES.set(o, out);
  return out;
}
/** How much of an actor's face (0-1) the other figures of the cast hide from the lens. */
export function faceCovered(camera, actor, cast) {
  const lens = gC.setFromMatrixPosition(camera.matrixWorld).clone(), [w, h] = headSize(actor);
  const matrix = (actor.face?.acting ? actor.face.group : actor.head).matrixWorld, eye = local.copy(eyePoint(actor)).applyMatrix4(inverse.copy(matrix).invert());
  const ends = gEnds.map((e, i) => e.set(eye.x + FACE_GRID[i][0] * w, eye.y + FACE_GRID[i][1] * h, eye.z).applyMatrix4(matrix));
  for (const e of ends) e.sub(lens).multiplyScalar(1 - .03 / Math.max(.1, e.length())).add(lens);   // (stopping 3 cm short of the face)
  const mid = ends[4], spread = Math.max(w, h) * actor.head.getWorldScale(scaleV).x * .6 + COVER_EDGE;
  gMost.fill(-Infinity);
  for (const o of cast) {
    if (o === actor || o.visible === false || !o.isObject3D) continue;
    const sp = figureSphere(o); if (!sp) continue;
    if (segmentGap(lens, mid, gB.copy(sp.c).applyMatrix4(o.matrixWorld)) > sp.r * o.matrixWorld.getMaxScaleOnAxis() + spread) continue;
    o.traverseVisible(m => {
      if (!m.isMesh || m.isInstancedMesh || !m.geometry) return;
      const g = m.geometry;
      if (!g.boundingSphere) g.computeBoundingSphere();
      if (segmentGap(lens, mid, gB.copy(g.boundingSphere.center).applyMatrix4(m.matrixWorld)) > g.boundingSphere.radius * m.matrixWorld.getMaxScaleOnAxis() + spread) return;
      if (!g.boundingBox) g.computeBoundingBox();
      gInv.copy(m.matrixWorld).invert(); gA.copy(lens).applyMatrix4(gInv);
      const e = m.matrixWorld.elements, sc = gScale.set(Math.hypot(e[0], e[1], e[2]), Math.hypot(e[4], e[5], e[6]), Math.hypot(e[8], e[9], e[10]));
      for (let i = 0; i < ends.length; i++) if (gMost[i] < COVER_EDGE) gMost[i] = Math.max(gMost[i], segmentInto(gA, gLocal[i].copy(ends[i]).applyMatrix4(gInv), g.boundingBox.min, g.boundingBox.max, sc, COVER_EDGE));
    });
  }
  let sum = 0;
  for (const v of gMost) sum += smooth(-COVER_EDGE, COVER_EDGE, v);
  return sum / gMost.length;
}

/** The blur in pixels across, at 1080 lines, that the renderer gives a depth (cineRender.js): the lens's own blur
 *  and the far blur a look adds behind backgroundBlur.start (a radius in the shader, so twice that across). */
export function lensBlur(camera, lens, depth, { lensScale = 1, farBlur = 0 } = {}) {
  const r = apertureRadius(camera.fov, lens.fstop) * lensScale;
  if (!(r > 0)) return 0;
  const focus = Math.max(.2, lens.focus), far = lens.backgroundBlur?.radius ?? farBlur ?? 0;
  const a = lens.backgroundBlur?.start ?? focus * 1.6, b = lens.backgroundBlur?.end ?? focus * 3.2;
  return blurDiameterPx(depth, focus, r, camera.projectionMatrix.elements[5], 1080) + 2 * far * smooth(a, b, depth);
}
const faceBlur = (camera, lens, d, settings) => Math.max(lensBlur(camera, lens, d.near, settings), lensBlur(camera, lens, d.far, settings));

/** The faces of the cast in the picture a viewer reads, each with its depths (faceFocus) and faceRead's measures; with
 *  { cover: false } before any is judged for what covers it (coverFace does that, for the few the guard weighs). */
export function shownFaces(camera, cast, { cover = true } = {}) {
  const out = [];
  for (const actor of cast) {
    if (actor.visible === false || !actor.face || !actor.head) continue;
    const d = faceFocus(camera, actor);
    if (!(d.near > camera.near) || !Number.isFinite(d.near + d.far)) continue;
    const r = faceRead(camera, d, cover ? cast : undefined);
    if (r.read > 0) out.push({ ...d, ...r, judged: cover });
  }
  return out;
}
const COVER_TRIES = 8, NEAR_GAP = .06;   // (dioptres)
const coverFace = (camera, f, cast) => { if (!f.judged) { f.covered = faceCovered(camera, f.actor, cast); Object.assign(f, faceWeights(f)); f.judged = true; } return f; };

/**
 * The widest aperture (never wider than the lens's own) and the focus nearest the lens's own that hold every face of
 * `faces` ({ near, far, tol }: its depths, and the blur it may have, px at 1080) within its tolerance. In dioptres
 * (u = 1/depth) the blur is linear: k/N |u - U| px, k the blur per dioptre at f/1. A face spanning [lo, hi] is held when
 * U lies in [hi - t, lo + t], t = tol N / k; all are held when every pair (i, j) has hi_i - lo_j <= (tol_i + tol_j) N / k.
 */
export function holdFaces(camera, lens, faces, { lensScale = 1 } = {}) {
  const k = apertureRadius(camera.fov, 1) * lensScale * camera.projectionMatrix.elements[5] * 1080;
  const spans = faces.filter(f => f.tol < 1e5).map(f => ({ lo: 1 / f.far, hi: 1 / f.near, tol: f.tol }));
  let A = 1 / lens.fstop;   // (the aperture, 1/N)
  for (const a of spans) for (const b of spans) { const gap = a.hi - b.lo; if (gap > 0) A = Math.min(A, (a.tol + b.tol) / (k * gap)); }
  const lo = Math.max(...spans.map(f => f.hi - f.tol / (k * A))), hi = Math.min(...spans.map(f => f.lo + f.tol / (k * A)));
  const U = Math.min(Math.max(1 / lens.focus, lo), Math.max(lo, hi));
  return { focus: 1 / U, fstop: 1 / A };
}

/**
 * A lens that shows a face a viewer reads and holds none sharp: the read face nearest its focus is held within a blur
 * that goes from what the lens gives it to FACE_DETAIL_BLUR as w goes from 0 to 1 (w: how much that face is read and no
 * other read face is sharp, times a step that is 1 once the named faces are half NOT shown), while each named face is
 * still held to FACE_DETAIL_BLUR (the lens stops down: both sharp); a named face less than half shown is let go, to the
 * blur the read face's own lens would leave it, only as w goes on from 0.25 to 1 and as the face goes from half to not
 * shown at all (the aperture opens again, the focus on the read face). So a face only partly read (partly covered, at
 * the picture's edge) never takes the focus off the named head (clip 20 `storm`, Lucian 40% read: Haldor's head and
 * Lucian's face were 4 and 22 px). Every tolerance is a smooth function of the weights, so the focus moves as smoothly
 * as they do. A lens whose named faces are shown, or that holds a read face sharp, is kept.
 */
export function faceGuard(camera, lens, cast, settings = {}) {
  if (!(lens.fstop > 0) || lens.fstop === Infinity || !(lens.focus > 0)) return lens;
  const subjects = lens.subjects ?? [], mine = new Set(subjects.map(d => d.actor));
  // (what covers a face is judged only where it can change the answer: when another face is read at all, then for the
  // named faces, the sharp ones, and the nearest the focus until a covered one can no longer come nearer than the best
  // open one, at most COVER_TRIES of them; cover only takes a face's weight away)
  const faces = shownFaces(camera, cast, { cover: false }).filter(f => !mine.has(f.actor));
  if (!faces.length) return lens;
  const named = subjects.map(d => ({ d, shown: faceRead(camera, d, cast).shown }));
  const notShown = 1 - Math.max(0, ...named.map(n => n.shown));
  if (!(notShown > 1e-3)) return lens;
  let sharpShown = 0, tries = 0;
  const sharps = faces.map(f => ({ f, sharp: 1 - smooth(...SOFT_FACE, faceBlur(camera, lens, f, settings)) })).filter(x => x.sharp > 0).sort((a, b) => b.f.read * b.sharp - a.f.read * a.sharp);
  for (const { f, sharp } of sharps) {
    if (f.read * sharp <= sharpShown || ++tries > COVER_TRIES) break;
    sharpShown = Math.max(sharpShown, coverFace(camera, f, cast).read * sharp);
  }
  tries = 0;
  // the read faces nearest the focus (in dioptres, over how much each is read): not one chosen, which would jump from
  // face to face as two come level (clip 19 `stamp`: Bors, partly covered, and a guard behind him), but every one within
  // NEAR_GAP of the nearest in full, and less as it goes on to twice that; the lens stops down to hold them all
  const gapOf = f => Math.abs(1 / f.depth - 1 / lens.focus) / f.read, near = [];
  let g0 = Infinity;
  for (const f of faces.map(f => ({ f, gap: gapOf(f) })).sort((a, b) => a.gap - b.gap)) {
    if (f.gap >= g0 + 2 * NEAR_GAP || (!f.f.judged && ++tries > COVER_TRIES)) break;
    if (!(coverFace(camera, f.f, cast).read > 0)) continue;
    const gap = gapOf(f.f); g0 = Math.min(g0, gap); near.push({ f: f.f, gap });
  }
  const base = (1 - sharpShown) * smooth(0, .5, notShown);
  const holds = near.map(h => ({ ...h, w: h.f.read * base * (1 - smooth(NEAR_GAP, 2 * NEAR_GAP, h.gap - g0)) })).filter(h => h.w > 1e-3);
  if (!holds.length) return lens;
  const best = holds.reduce((a, b) => (b.gap < a.gap ? b : a)), w = Math.max(...holds.map(h => h.w));
  const held = holds.map(h => ({ near: h.f.near, far: h.f.far, tol: lerp(faceBlur(camera, lens, h.f, settings), FACE_DETAIL_BLUR, h.w) }));
  const alone = holdFaces(camera, lens, held, settings);
  const hold = [...held, ...named.map(n => ({ near: n.d.near, far: n.d.far,
    tol: lerp(FACE_DETAIL_BLUR, Math.max(FACE_DETAIL_BLUR, faceBlur(camera, alone, n.d, settings)), smooth(.5, 1, notShown) * smooth(.25, 1, w)) }))];
  const { focus, fstop } = named.length ? holdFaces(camera, lens, hold, settings) : alone;
  // the look's far blur starts behind the faces it now holds, as it does behind a named one (subjectFocus)
  const radius = lens.backgroundBlur?.radius ?? settings.farBlur ?? 0, start0 = lens.backgroundBlur?.start ?? lens.focus * 1.6, end0 = lens.backgroundBlur?.end ?? lens.focus * 3.2;
  const start = Math.max(...holds.map(h => lerp(start0, Math.max(start0, h.f.far), Math.min(1, h.w)))), end = Math.max(start + .1, end0);
  return { ...lens, focus, fstop, ...(radius > 0 && { backgroundBlur: { radius, start, end } }),
    point: w >= .5 ? best.f.point : lens.point, guard: { actor: best.f.actor, weight: w, held: holds.map(h => h.f.actor) } };
}

/** A rack focus (lens.rack = { from, to, s, ends: [focus at s 0, at s 1] }): each end kept on its face, the pull between them. */
export function rackLens(camera, lens, cast, settings = {}) {
  const { from = [], to = [], s = 0, ends = [lens.focus, lens.focus] } = lens.rack;
  const A = subjectFocus(camera, { ...lens, focus: ends[0], focusTargets: from }, cast, settings);
  const B = subjectFocus(camera, { ...lens, focus: ends[1], focusTargets: to }, cast, settings);
  const blurA = A.backgroundBlur, blurB = B.backgroundBlur;
  const bb = blurA && blurB ? { radius: lerp(blurA.radius, blurB.radius, s), start: lerp(blurA.start, blurB.start, s), end: lerp(blurA.end, blurB.end, s) } : (s < .5 ? blurA : blurB);
  const subjects = s <= 0 ? A.subjects : s >= 1 ? B.subjects : undefined;
  return { ...lens, focus: lerp(A.focus, B.focus, s), fstop: A.fstop > 0 && B.fstop > 0 ? mixInverse(A.fstop, B.fstop, s) : lens.fstop,
    backgroundBlur: bb, ...(subjects && { subjects }), point: (s < .5 ? A : B).point ?? lens.point };
}

/** Every frame's lens, after the frame is posed and the camera placed (claudeDirector.js lensFor). */
export function focusLens(camera, lens, cast, settings = {}) {
  if (lens.rack) return rackLens(camera, lens, cast, settings);
  const named = lens.focusTargets?.length ? subjectFocus(camera, lens, cast, settings) : lens;
  return lens.focusIntent ? named : faceGuard(camera, named, cast, settings);
}
