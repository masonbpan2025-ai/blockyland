// Layered outfits without flicker, for the game's models and the films' figures alike.
//
// A character is built of boxes: a body, and over it clothes, armour, a hood, a collar, a belt, bracers. Where a layer's
// face lies in the same plane as the face beneath it (the same direction, a few millimetres apart or less) the two
// surfaces take turns winning the depth test as the body moves or the camera creeps, and the layer beneath "shows up and
// disappears" (the user, episode 2: "there is some general problem of people's clothing. Under layer is not properly
// covered and show up and disappear just as the character moves the body slightly, causing flickering effect").
// Minecraft's own answer is the second skin layer, drawn half a pixel outside the first. Here:
//   layerConflicts(root)  every pair of boxes in a model with faces that point the same way, lie closer than `eps` and
//                         overlap: the places that flicker
//   resolveLayers(root)   each such outer layer is grown along that axis until it stands `gap` clear of the one under
//                         it, and drawn with a polygon offset so it also wins at any distance
//   layerOutfit(root)     both; returns what it changed
// Boxes are read from each mesh's geometry bounds in the model's own space, so a model is checked as it stands (pose it
// first to check a pose). Skinned limbs are read in their bind pose.
import * as THREE from 'three';

const _m = new THREE.Matrix4(), _inv = new THREE.Matrix4(), _c = new THREE.Vector3(), _bb = new THREE.Box3();

// hidden inside the model (a prop put away): not drawn, not checked. The model itself may be hidden (a film hides its
// actors until it poses them): that does not count
function visibleFrom(o, root) { for (; o && o !== root; o = o.parent) if (o.visible === false) return false; return true; }

/** The boxes of a model: { mesh, c (centre), ax [3 unit axes], h [3 half sizes] } in the root's space.
 *  fresh: the caller has just brought the model's matrices up to date (root.updateMatrixWorld(true) after its pose), so
 *  they are not made again here. */
export function boxesOf(root, { includeHidden = false, only = null, fresh = false } = {}) {
  if (!fresh) root.updateMatrixWorld(true);
  _inv.copy(root.matrixWorld).invert();
  const out = [];
  root.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh || !o.geometry || (only && !only.has(o))) return;
    if (!includeHidden && !visibleFrom(o, root)) return;
    if (o.material && (Array.isArray(o.material) ? o.material.every(m => m.visible === false || m.opacity === 0) : (o.material.visible === false || o.material.opacity === 0))) return;
    o.geometry.boundingBox ?? o.geometry.computeBoundingBox();
    _bb.copy(o.geometry.boundingBox); if (_bb.isEmpty()) return;
    _m.multiplyMatrices(_inv, o.matrixWorld);
    const e = _m.elements, ax = [], h = [];
    for (let i = 0; i < 3; i++) {
      const v = new THREE.Vector3(e[i * 4], e[i * 4 + 1], e[i * 4 + 2]), len = v.length() || 1;
      ax.push(v.multiplyScalar(1 / len)); h.push((_bb.max.getComponent(i) - _bb.min.getComponent(i)) / 2 * len);
    }
    _bb.getCenter(_c);
    out.push({ mesh: o, c: _c.clone().applyMatrix4(_m), ax, h });
  });
  return out;
}

// the rectangle of face (axis i, side s) of box b: centre, in-plane axes and half sizes
function face(b, i, s) {
  const u = (i + 1) % 3, v = (i + 2) % 3;
  return { n: b.ax[i].clone().multiplyScalar(s), p: b.c.clone().addScaledVector(b.ax[i], s * b.h[i]), u: b.ax[u], v: b.ax[v], hu: b.h[u], hv: b.h[v] };
}
// the area of face B's rectangle inside face A's (projected onto A's plane; B's corners bound it, so rotated faces
// count their bounding rectangle in A's frame)
function overlap(A, B) {
  let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity;
  for (const su of [-1, 1]) for (const sv of [-1, 1]) {
    const q = B.p.clone().addScaledVector(B.u, su * B.hu).addScaledVector(B.v, sv * B.hv).sub(A.p);
    const u = q.dot(A.u), v = q.dot(A.v);
    u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v);
  }
  const du = Math.min(u1, A.hu) - Math.max(u0, -A.hu), dv = Math.min(v1, A.hv) - Math.max(v0, -A.hv);
  return du > 0 && dv > 0 ? du * dv : 0;
}

/**
 * Faces of two different boxes of a model that point the same way, lie within `eps` of each other along that direction
 * and overlap by more than `minArea`: { a, b, normal, gap (b's face outside a's, may be < 0), area, axisA, axisB }.
 * `eps`: 2 mm by default. Faces that close take turns in the depth buffer; 5 mm apart already stay apart at any distance
 * a camera looks from (the game player model's outer skin layer stands 5 mm and more outside its body).
 */
// what a face of a box looks like, when it is plain (a colour, no texture): BoxGeometry draws its faces with the
// materials +x, -x, +y, -y, +z, -z. Null when it is painted or see-through (two such faces may differ)
function faceLook(mesh, axis, sign) {
  const ms = mesh.material, m = Array.isArray(ms) ? (ms[axis * 2 + (sign > 0 ? 0 : 1)] ?? ms[0]) : ms;
  if (!m || m.map || m.emissiveMap || m.transparent || m.vertexColors || mesh.geometry?.attributes?.color) return null;
  return [m.type, m.color?.getHexString(), m.roughness, m.metalness, m.emissive?.getHexString(), m.emissiveIntensity].join('|');
}

// The depth step a mesh is drawn with (0: none; more negative: drawn closer). Two faces flush with each other but drawn
// at different steps do not flicker: the step decides, the same way every frame. A film figure's pieces carry their step
// on the mesh (userData.depthStep), applied to the material only while that mesh is drawn (setDepthStep): materials
// shared between pieces (a shield's planks), between figures, or held by a face rig are neither cloned nor changed.
const offsetOf = m => {
  if (m.userData.depthStep !== undefined) return m.userData.depthStep;
  const mat = Array.isArray(m.material) ? m.material[0] : m.material; return mat?.polygonOffset ? (mat.polygonOffsetUnits ?? 0) : 0;
};
/** Draw the mesh `step` depth units closer (step < 0), with a slope factor of -1 so it also wins at grazing angles. */
/** How far one depth step pulls a piece toward the camera: `units` of the depth buffer's resolution and `factor` times
 *  the face's own depth slope, per step (both multiplied by the step, which is negative). */
export const DEPTH_STEP = { factor: .25, units: 1 };
export function setDepthStep(mesh, step) {
  mesh.userData.depthStep = step;
  if (mesh.userData.depthHook) return;
  mesh.userData.depthHook = true;
  const before = mesh.onBeforeRender, after = mesh.onAfterRender; let saved = null;
  const own = (o, material) => Array.isArray(o.material) ? o.material.includes(material) : o.material === material; // not a shadow or override pass
  mesh.onBeforeRender = function (renderer, scene, camera, geometry, material, group) {
    before.call(this, renderer, scene, camera, geometry, material, group);
    const k = this.userData.depthStep; if (!k || !own(this, material)) return;
    saved = [material, material.polygonOffset, material.polygonOffsetFactor, material.polygonOffsetUnits];
    material.polygonOffset = true; material.polygonOffsetFactor = Math.min(material.polygonOffsetFactor || 0, -1) + DEPTH_STEP.factor * k;
    material.polygonOffsetUnits = (saved[1] ? saved[3] : 0) + DEPTH_STEP.units * k;
  };
  mesh.onAfterRender = function (renderer, scene, camera, geometry, material, group) {
    if (saved) { const [m, on, fac, un] = saved; m.polygonOffset = on; m.polygonOffsetFactor = fac; m.polygonOffsetUnits = un; saved = null; }
    after.call(this, renderer, scene, camera, geometry, material, group);
  };
}

export function layerConflicts(root, { eps = .002, minArea = .0006, boxes, includeHidden = false } = {}) {
  const B = boxes ?? boxesOf(root, { includeHidden }), out = [];
  for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) {
    const a = B[i], b = B[j];
    // two skinned body parts (a torso and a leg) meet at a joint and are deformed by their bones: not a layer
    if (a.mesh.isSkinnedMesh && b.mesh.isSkinnedMesh) continue;
    const oa = offsetOf(a.mesh), ob = offsetOf(b.mesh);
    // far apart: skip (the boxes cannot share a face)
    if (a.c.distanceTo(b.c) > Math.hypot(...a.h) + Math.hypot(...b.h) + eps) continue;
    for (let ia = 0; ia < 3; ia++) for (const sa of [-1, 1]) {
      const A = face(a, ia, sa);
      for (let ib = 0; ib < 3; ib++) {
        const d = A.n.dot(b.ax[ib]); if (Math.abs(d) < .9995) continue;
        const Bf = face(b, ib, Math.sign(d)), gap = Bf.p.clone().sub(A.p).dot(A.n);
        if (Math.abs(gap) >= eps) continue;
        // drawn at different depth offsets: one wins the tie the same way every frame (the piece further out, as
        // resolveLayers orders them; pieces whose gap changes sign with the pose may go either way, consistently)
        if (oa !== ob) continue;
        // two plain faces of one colour and finish: whichever wins, the picture is the same (a hood's panels)
        const la = faceLook(a.mesh, ia, sa), lb = faceLook(b.mesh, ib, Math.sign(d));
        if (la && la === lb) continue;
        const area = overlap(A, Bf);
        if (area > minArea) out.push({ a: a.mesh, b: b.mesh, normal: A.n.clone(), gap, area, axisA: ia, axisB: ib, boxA: a, boxB: b });
      }
    }
  }
  return out;
}

/**
 * Settle each conflict: the outer layer (the box whose face is further out; on a tie the smaller box, the accessory) is
 * grown along that axis so its face stands `gap` clear of the other, and drawn with a polygon offset (its material
 * cloned once, so a shared material is not changed for other models). Returns the meshes changed.
 * grow: false (the films): nothing changes size; the outer piece is drawn one depth-offset step closer than the piece
 * beneath (a chain of three flush pieces gets three steps over passes). Growing can cascade on a prop of many flush
 * pieces (a plank grown clear of a rim overlaps its neighbour plank), and offsets cannot: the films use offsets. The game
 * grows geometry (its materials are shared and take their textures later; offset 0 leaves them alone).
 */
export function resolveLayers(root, conflicts = layerConflicts(root), { gap = .012, offset = -2, grow: growGeometry = true } = {}) {
  const changed = new Set(), grown = new Map();
  if (!growGeometry) {
    // every pair found so far (in any pose, any frame) is an edge outer -> inner, kept on the root; the steps are solved
    // from all of them at once: each piece a step closer than every piece it lies over, and never further back than its
    // own bone's step. Flush pieces can form a cycle (a hood's top over its back, the back over a side, the side over the
    // top, as tilted panels do): the depth-first pass drops the edge that closes it, and that pair is still ordered (the
    // kept path through the others puts one over the other), so no two pieces that were ever flush share a step.
    const edges = root.userData.layerEdges ??= new Map();
    for (const k of conflicts) {
      const sa = k.a.isSkinnedMesh, sb = k.b.isSkinnedMesh, vol = b => b.h[0] * b.h[1] * b.h[2];
      const outerIsB = sa !== sb ? sa : k.gap > 1e-4 || (Math.abs(k.gap) <= 1e-4 && vol(k.boxB) <= vol(k.boxA));
      const outer = outerIsB ? k.b : k.a, inner = outerIsB ? k.a : k.b;
      if (!edges.has(outer)) edges.set(outer, new Set());
      edges.get(outer).add(inner);
    }
    const base = m => (m.userData.depthBase ??= offsetOf(m)), memo = new Map(), open = new Set();
    const solve = m => {
      if (memo.has(m)) return memo.get(m);
      open.add(m); let st = base(m);
      for (const n of edges.get(m) ?? []) if (!open.has(n)) st = Math.min(st, solve(n) - 1); // an open one: a cycle, dropped
      open.delete(m); memo.set(m, st); return st;
    };
    const meshes = []; root.traverse(o => { if (o.isMesh && (edges.has(o) || [...edges.values()].some(v => v.has(o)))) meshes.push(o); });
    for (const m of meshes) { const st = solve(m); if (st !== offsetOf(m) && !m.isSkinnedMesh) { setDepthStep(m, st); changed.add(m); } }
    return [...changed];
  }
  // which of each pair is the outer layer is decided once, from the boxes as they were (growing one must not make it
  // count as the bigger box for its next face: then the body beneath would be grown too)
  const vol = b => b.h[0] * b.h[1] * b.h[2];
  const plan = conflicts.map(k => {
    // a skinned body part (the rig's torso, a limb) is never the one grown: the piece on it is
    const sa = k.a.isSkinnedMesh, sb = k.b.isSkinnedMesh;
    const outerIsB = sa !== sb ? sa : k.gap > 1e-4 || (Math.abs(k.gap) <= 1e-4 && vol(k.boxB) <= vol(k.boxA));
    return { box: outerIsB ? k.boxB : k.boxA, axis: outerIsB ? k.axisB : k.axisA, need: gap - Math.abs(k.gap) };
  });
  for (const { box, axis, need } of plan) {
    const mesh = box.mesh, key = mesh.uuid + axis, done = grown.get(key) ?? 0;
    if (need <= done) continue;
    const grow = need - done; grown.set(key, need);
    // grown on both sides about its centre (it stays where it was): its half size along the axis gains `grow`
    const local = mesh.scale.getComponent(axis), half = box.h[axis];
    mesh.scale.setComponent(axis, local * (half + grow) / half);
    box.h[axis] += grow;
    if (offset && !mesh.userData.layered) { // offset 0: geometry only (shared materials that take their textures later)
      const one = m => { const c = m.clone(); c.polygonOffset = true; c.polygonOffsetFactor = offset; c.polygonOffsetUnits = offset; return c; };
      mesh.material = Array.isArray(mesh.material) ? mesh.material.map(one) : one(mesh.material);
      mesh.userData.layered = true;
    }
    changed.add(mesh);
  }
  root.updateMatrixWorld(true);
  return [...changed];
}

/**
 * Every piece of a figure that is not its skinned body (clothes, armour, a hood, a shield, a held prop) drawn a depth
 * step over the body, a step more for each bone deeper in the rig (root < hips < torso < chest < head; a hand's prop
 * deeper still): whatever pose brings a piece flush with one on another bone (a shield laid against the chest, a hood
 * meeting the collar as the head turns), the same one wins every frame. Pieces on one bone are settled by layerOutfit.
 */
export function offsetOverBody(root, offset = -1) {
  root.traverse(o => {
    if (!o.isMesh || o.isSkinnedMesh || o.isInstancedMesh || o.userData.depthStep !== undefined || o.userData.layered) return;
    let depth = 0; for (let p = o.parent; p && p !== root; p = p.parent) depth++;
    o.userData.depthBase = offset - depth; setDepthStep(o, offset - depth);
  });
}

// An acting face's pieces (cineFaceAct.js: whites, irises, lids, teeth) are ordered by the face alone, each its own steps in front of the skin. Taken for
// clothes they ended behind the skin, and the eyes and teeth were gone (episode 3 clip 7, 2026-12-24). When the layers beneath get new steps, the face is told.
const clothesOnly = k => k.a.userData.faceStep === undefined && k.b.userData.faceStep === undefined;
const tellFaces = root => root.traverse(o => { if (o.userData.actingFace) o.userData.keepSteps?.(); });

/** Find and settle every flickering layer of a model. Returns { conflicts, changed, left } (left: what remains). */
export function layerOutfit(root, opts = {}) {
  // ordering by depth offset (grow: false) settles pieces up to 6 mm apart, not only the 2 mm the check flags: a bendy
  // rig's squash and stretch moves a pair 5 mm apart in the model to either side of 2 mm from frame to frame, and the
  // piece further out drawn closer is right at any distance
  if (opts.grow === false) opts = { eps: .006, ...opts };
  // growing one layer can bring it flush with a third (a hood's side panel grown back to its back panel): settle again
  // until nothing is left, at most eight times
  const find = () => layerConflicts(root, opts).filter(clothesOnly), first = find(), changed = new Set();
  let left = first;
  for (let pass = 0; pass < 8 && left.length; pass++) { for (const m of resolveLayers(root, left, opts)) changed.add(m); left = find(); }
  if (changed.size) tellFaces(root);
  return { conflicts: first.length, changed: changed.size, left: left.length };
}

/**
 * Settle a figure in the poses it will take, not only the one it was built in: a head as wide as its torso is flush with
 * it when it nods; a hood meets a collar when the head turns. pose(q) poses the figure (ironFigure.js poseFigure);
 * the figure is left in the last pose given (pose it again afterwards).
 */
export function layerOutfitPosed(root, pose, poses = POSES, opts = {}) {
  let total = { conflicts: 0, changed: 0, left: 0 };
  for (const q of [{}, ...poses]) { pose(q); const r = layerOutfit(root, opts); total = { conflicts: total.conflicts + r.conflicts, changed: total.changed + r.changed, left: r.left }; }
  pose({});
  return total;
}
export const POSES = [
  { headPitch: .45 }, { headPitch: -.4 }, { headYaw: .6 }, { headYaw: -.6 }, { lean: .35, headPitch: .2 },
  { armR: [2.4, .3], armL: [2.4, -.3], elbowR: .4, elbowL: .4 }, { armR: [1.5, .2], elbowR: 1.4, twist: .35 },
];

// the bones turned one way and the other, as far as acting turns them: [bone, axis, radians]
const BENDS = [[], [['head', 'x', .45]], [['head', 'x', -.4]], [['head', 'y', .6]], [['head', 'y', -.6]], [['chest', 'x', .3], ['torso', 'x', .2]], [['chest', 'x', -.25]],
  [['armR', 'x', 1.5], ['armL', 'x', 1.5], ['foreR', 'x', 1], ['foreL', 'x', 1]], [['armR', 'x', -1.5], ['armL', 'x', -1.5], ['foreR', 'x', -1], ['foreL', 'x', -1]],
  [['legL', 'x', .55], ['legR', 'x', -.55], ['shinL', 'x', .3], ['shinR', 'x', -.3]], [['legL', 'x', -.55], ['legR', 'x', .55], ['shinL', 'x', -.3], ['shinR', 'x', .3]]];
/**
 * Put a film figure's flush layers in order once, when the film is set up (cineCompact.js compactCast calls it for every
 * figure of every film): each pair is found with the figure as it stands and with its bones bent either way, its hidden
 * pieces included (a cloak not yet on, a helmet not yet worn), and the outer piece is drawn a depth step closer. Only
 * pieces that are flush get a step, so a compact figure costs 2-10 more draws, not the 5-16 of a step for every bone.
 * The figure is left exactly as it stood. A piece made later, while the film plays, is watchLayers' business.
 */
export function settleLayers(root) {
  const kept = []; let conflicts = 0;
  const bones = new Set(BENDS.flat().map(b => root[b[0]]).filter(o => o?.isObject3D)); for (const o of bones) kept.push([o, o.quaternion.clone()]);
  for (const bend of BENDS) {
    const turns = bend.filter(b => root[b[0]]?.isObject3D); if (bend.length && !turns.length) continue;
    for (const [n, axis, a] of turns) root[n]['rotate' + axis.toUpperCase()](a);
    conflicts += layerOutfit(root, { includeHidden: true, grow: false }).conflicts;
    for (const [o, q] of kept) o.quaternion.copy(q);
  }
  root.updateMatrixWorld(true);
  return conflicts;
}

/**
 * A film figure kept free of flicker frame by frame: call it every frame after the figure is posed, before it is drawn.
 * - When its pieces change (a shield taken up or made anew, a prop added: told by the meshes themselves, not their
 *   number), it is settled whole: offsetOverBody, then layerOutfit with hidden props included.
 * - Every frame, the pairs only a pose can bring flush are tested: pieces on different bones drawn at the same step (a
 *   horse's legs crossing in the gallop, two arms, two legs). A pair found flush is ordered before the frame is drawn,
 *   and stays ordered. Only those few pieces are measured, so it is cheap enough for every figure on screen.
 * Returns the number of pairs settled this frame.
 * Two opt-ins for a film that watches many figures every frame (film/guides/THEATER_MODE.md, "Keeping the frame rate"):
 *   fresh: true   the caller has just made the figure's matrices (`a.updateMatrixWorld(true); watchLayers(a, { fresh: true,
 *                 quick: true })`, as the films' settle() does), and the watch does not make them again: one pass less over
 *                 the figure's objects each frame
 *   quick: true   the pieces are first sorted by whether any piece on another bone is within reach of them (the same test,
 *                 the same arithmetic, that layerConflicts makes for each pair), and only those are compared face by face:
 *                 the pairs found and settled are the same; the dozens of risk pieces of a dressed figure cost a few
 *                 hundred cheap tests instead of a few thousand face comparisons
 * Without them, as before.
 */
export function watchLayers(root, { fresh = false, quick = false } = {}) {
  const u = root.userData;
  let n = 0, sig = 0;
  root.traverse(o => { if (o.isMesh) { n++; sig = (sig * 31 + o.id) % 1000000007; } });
  const key = n + ':' + sig;
  let settled = 0;
  if (u.layerSig !== key) {
    u.layerSig = key; offsetOverBody(root);
    // the pairs settleLayers found are ordered again over the steps offsetOverBody just gave: else the bare head, now at its bone's step, was drawn over the
    // plane that carries the hair, the fringe and the beard (episode 3 clip 6, 2026-12-24)
    resolveLayers(root, [], { grow: false });
    settled += layerOutfit(root, { includeHidden: true, grow: false }).conflicts; u.layerRisk = null; tellFaces(root);
  }
  if (!u.layerRisk) {
    // the pieces that share their step with a piece on another bone
    const byStep = new Map();
    root.traverse(o => { if (o.isMesh && !o.isSkinnedMesh && !o.isInstancedMesh && o.userData.faceStep === undefined) { const s = offsetOf(o); if (!byStep.has(s)) byStep.set(s, []); byStep.get(s).push(o); } });
    u.layerRisk = new Set();
    for (const list of byStep.values()) if (list.length > 1 && new Set(list.map(o => o.parent)).size > 1) for (const o of list) u.layerRisk.add(o);
  }
  if (!u.layerRisk.size) return settled;
  const boxes = boxesOf(root, { only: u.layerRisk, fresh }), eps = .004;
  const found = layerConflicts(root, { boxes: quick ? nearBoxes(boxes, eps) : boxes, eps }).filter(k => k.a.parent !== k.b.parent);
  if (found.length) { resolveLayers(root, found, { grow: false }); tellFaces(root); u.layerRisk = null; settled += found.length; }
  return settled;
}

/** The boxes that have a box on another bone (another parent) within reach: layerConflicts's own first test for a pair
 *  (the centres closer than the two half diagonals and eps), with each half diagonal worked out once. Every pair the
 *  watch keeps (on two bones, flush) is a pair of these, so layerConflicts finds the same pairs among them. */
function nearBoxes(B, eps) {
  const r = B.map(b => Math.hypot(...b.h)), keep = new Uint8Array(B.length);
  for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) {
    if (keep[i] && keep[j]) continue;
    const a = B[i], b = B[j];
    if ((a.mesh.isSkinnedMesh && b.mesh.isSkinnedMesh) || a.mesh.parent === b.mesh.parent) continue;
    if (a.c.distanceTo(b.c) > r[i] + r[j] + eps) continue;
    keep[i] = keep[j] = 1;
  }
  return B.filter((_, i) => keep[i]);
}

/** A readable name for a mesh in a report: its own name, else its parent bones' names. */
export function partName(mesh) {
  const names = []; for (let o = mesh; o && names.length < 3; o = o.parent) if (o.name) names.push(o.name);
  return names.join(' < ') || mesh.uuid.slice(0, 8);
}

// ------------------------------------------------------------------ flat parts
// A flat part (a box or a plane with no thickness: the frog's hands and feet, a tongue, a decal) shows two faults that a
// layer of clothing does not (the user, 2026-12-03, of the giant frog on episode 1's cast page: "the frog's feet has
// clear flickering issue. We see similar issues in many other mobs and characters before"; measured in
// outputs/broken-blocks/episode 1 - Ashes of the Oath/build-critic/round-02/FLICKER.md):
//  - lying in the plane of the ground it stands on, it takes turns with the ground in the depth buffer as the camera or
//    the figure moves: stripes that crawl over it (on the cast page 3.3 luma levels a 240th of a second, 7.7% of its
//    pixels over 10; a millimetre's gap, or a depth step closer, brings it to 0.2). Shadows play no part: casting or
//    receiving them, the shadow's biases and the faces' sides changed nothing;
//  - three's BoxGeometry turns BOTH faces of a box with a size of 0 to the negative side, so a flat foot's top is lit as
//    its underside: no sun, nearly black, and the ground's light between its stripes is all the eye sees.
// src/mobVisuals/vanillaModel.js builds flat cubes without either (FLAT_STEP); flatFindings finds what is left.
const _fq = new THREE.Quaternion(), _fp = new THREE.Vector3(), _fs = new THREE.Vector3(), _fv = new THREE.Vector3();
/** Every visible part of a model thinner than `eps` (world units) on an axis: { mesh, normal (world), level, minY, maxY, step }. */
export function flatParts(root, { eps = .0005, includeHidden = false } = {}) {
  root.updateMatrixWorld(true);
  const out = [];
  root.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh || !o.geometry || (!includeHidden && !visibleFrom(o, root))) return;
    const g = o.geometry; g.boundingBox ?? g.computeBoundingBox(); if (g.boundingBox.isEmpty()) return;
    o.matrixWorld.decompose(_fp, _fq, _fs);
    g.boundingBox.getSize(_fv);
    const ext = [_fv.x * Math.abs(_fs.x), _fv.y * Math.abs(_fs.y), _fv.z * Math.abs(_fs.z)], axis = ext.indexOf(Math.min(...ext));
    if (!(ext[axis] < eps)) return;
    const normal = new THREE.Vector3(+(axis === 0), +(axis === 1), +(axis === 2)).applyQuaternion(_fq), box = new THREE.Box3().setFromObject(o);
    out.push({ mesh: o, axis, normal, level: Math.abs(normal.y) > .9, minY: box.min.y, maxY: box.max.y, step: offsetOf(o) });
  });
  return out;
}
/**
 * The flat parts of a model that flicker or go dark: [{ kind, mesh, part, text }].
 *  flat-ground  a level flat part within `near` (5 mm) of the ground it stands on (`ground`: world y; by default the
 *               model's own origin, where the game and the films stand it) and not drawn a depth step closer than it;
 *  flat-dark    a box with no thickness whose upper face carries the normal of its lower one (three's BoxGeometry):
 *               lit as its underside.
 * (Flat parts flush with another part of the model are layerConflicts' pairs, as any layer is.)
 */
export function flatFindings(root, { ground = null, near = .005, eps = .0005 } = {}) {
  const parts = flatParts(root, { eps }), G = ground ?? new THREE.Vector3().setFromMatrixPosition(root.matrixWorld).y, out = [];
  for (const f of parts) {
    const part = partName(f.mesh), g = f.mesh.geometry, p = g.parameters, n = g.attributes?.normal;
    if (g.type === 'BoxGeometry' && n && p) {
      const zero = [p.width, p.height, p.depth].findIndex(v => Math.abs(v) < 1e-9);
      if (zero >= 0 && n.getComponent(zero * 2 * 4, zero) < 0) out.push({ kind: 'flat-dark', mesh: f.mesh, part, text: `${part}: a box with no thickness whose upper face carries the normal of its lower one (three's BoxGeometry), so it is lit as its underside (give each face its own side's normal: vanillaModel.js vanillaCubeGeometry)` });
    }
    if (f.level && f.minY - G < near && f.maxY - G > -near && !(f.step < 0)) out.push({ kind: 'flat-ground', mesh: f.mesh, part, text: `${part}: flat, ${((f.minY - G) * 1000).toFixed(1)} mm from the ground it stands on and drawn at no depth step over it: it flickers with the ground (outfitLayers.js setDepthStep, or vanillaModel.js FLAT_STEP)` });
  }
  return out;
}
