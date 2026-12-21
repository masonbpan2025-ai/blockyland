// One polished model, duplicated: an army drawn as instanced copies of a finished film actor (a cast figure with its
// armour, weapons and painted face) or of the game's own horse, never of a separate cruder figure (the user: "You
// should create one polished soldier with good look and duplicate a lot of them and then every soldier would look
// polished"; "You already have the horse mob from the game ... Why do you create terribly ugly looking horse").
//
//   const crowd = modelCrowd(scene, raiderFigure, 150, { segments: { armL: fig.armL, ... }, props: [fig.handR, fig.props.shield] });
//   crowd.draw([{ root: Matrix4, seg: { armR: [rx, ry, rz], ... }, face: 'fierce', drop: Matrix4 | null }, ...]);
//
// Every visible mesh of the template becomes an InstancedMesh sharing its geometry and material. A mesh rides the
// nearest of the named segments above it (a limb's group), so each copy can swing its arms and legs and turn its head:
// world = parentSegment × segmentRest × rotation(seg) × meshInSegment: segments nest (a forearm under its arm, a shin
// under its thigh). A skinned two-bone limb is cut at its joint into an upper and a lower piece (with the blend zone in
// both, so a bent joint shows no hole), and the lower piece rides its bone when that bone is a named segment: the
// elbows and knees of every copy bend (film/guides/CHARACTER.md: no soldier is a rigid block). The painted face is captured once per
// expression into its own texture, so a copy can be fierce, stern, afraid or dead. Prop meshes (a weapon, a shield)
// can be laid on the ground with a `drop` matrix (a weapon thrown down) or hidden.
import './cineCanvas.js'; // first: the film's 2D canvases are CPU-backed, so a read does not wait on the GPU
import * as T from 'three';

const _m = new T.Matrix4(), _r = new T.Matrix4(), _e = new T.Euler(), _q = new T.Quaternion(), ZERO = new T.Matrix4().makeScale(0, 0, 0);

/**
 * Opt-in (a film sets it before it makes a crowd; every film that does not is as it was). slimLower: the share (for example 0.985) by which the
 * LOWER piece of a split two-bone limb (a shin, a forearm) is narrower than the upper one. The blend zone round the joint is in both pieces, and
 * on a straight or lightly bent knee the two copies of its triangles lie in one plane and fight from frame to frame (the scout's FLICKER on
 * episode 1's kneeling mourners, clip 6, 2026-12-11: 1557 px). Narrowed by 1.5% about the limb's own axis the lower copy lies 1.7 mm inside the
 * upper one: the same limb to the eye, no shared plane, nothing hidden under anything.
 */
export const crowdOptions = { slimLower: 0 };

/** One piece of a two-bone skinned box: the triangles mostly on bone `piece` (0 upper, 1 lower), and those in the blend
 *  zone round the joint in both pieces. Positions stay in the mesh's bind space (the bones' rest), so a piece is placed
 *  by its bone's segment. */
function splitSkinned(geometry, skeleton, piece) {
  const idx = geometry.index.array, w = geometry.attributes.skinWeight, si = geometry.attributes.skinIndex, keep = [];
  const lowerW = v => { let s = 0; for (let c = 0; c < 4; c++) if (si.getComponent(v, c) === 1) s += w.getComponent(v, c); return s; };
  for (let i = 0; i < idx.length; i += 3) {
    const a = (lowerW(idx[i]) + lowerW(idx[i + 1]) + lowerW(idx[i + 2])) / 3;
    if (piece === 1 ? a > .02 : a < .98) keep.push(idx[i], idx[i + 1], idx[i + 2]);
  }
  const g = new T.BufferGeometry();
  for (const k of ['position', 'normal', 'uv']) if (geometry.attributes[k]) g.setAttribute(k, geometry.attributes[k]);
  if (piece === 1 && crowdOptions.slimLower > 0 && crowdOptions.slimLower < 1) {
    const p = geometry.attributes.position.clone(); geometry.computeBoundingBox(); const c = geometry.boundingBox.getCenter(new T.Vector3()), k = crowdOptions.slimLower;
    for (let i = 0; i < p.count; i++) { p.setX(i, c.x + (p.getX(i) - c.x) * k); p.setZ(i, c.z + (p.getZ(i) - c.z) * k); }
    g.setAttribute('position', p);
  }
  g.setIndex(keep);
  // keep the material groups (one material per box face) for the triangles kept
  const faceOf = new Map(); for (const gr of geometry.groups) for (let i = gr.start; i < gr.start + gr.count; i += 3) faceOf.set(i, gr.materialIndex);
  let start = 0, cur = null, n = 0, j = 0;
  for (let i = 0; i < idx.length; i += 3) {
    const a = (lowerW(idx[i]) + lowerW(idx[i + 1]) + lowerW(idx[i + 2])) / 3;
    if (!(piece === 1 ? a > .02 : a < .98)) continue;
    const m = faceOf.get(i) ?? 0;
    if (m !== cur) { if (n) g.addGroup(start, n, cur); start = j; n = 0; cur = m; }
    n += 3; j += 3;
  }
  if (n) g.addGroup(start, n, cur);
  return g;
}

// ------------------------------------------------------------------ merging a template's boxes for the crowd
const mergeableMat = m => !!m && m.isMeshStandardMaterial && !m.transparent && !m.alphaTest && !m.emissiveMap && !m.normalMap
  && !(m.emissiveIntensity > 0 && m.emissive && m.emissive.getHex() !== 0)
  && (!m.map || (m.map.image?.width > 0 && m.map.repeat.x === 1 && m.map.repeat.y === 1 && m.map.offset.x === 0 && m.map.offset.y === 0));
const _v = new T.Vector3(), _n = new T.Vector3(), _nm = new T.Matrix3(), _inv = new T.Matrix4();

/**
 * raws: [{ geometry, material (one or an array, by geometry group), seg, local, prop, propLocal }]. Returns the parts to
 * instance: every raw whose materials are all plain lit surfaces (MeshStandardMaterial, opaque, no glow) is merged with
 * the others of the same segment, prop and surface (metalness, roughness, side) into one geometry over an atlas of
 * their textures and colours; the rest are returned as they are.
 */
function mergeParts(raws) {
  const out = [], buckets = new Map(), propIds = new Map();
  for (const r of raws) {
    const mats = Array.isArray(r.material) ? r.material : [r.material], geo = r.geometry;
    const count = geo.index ? geo.index.count : geo.attributes.position.count;
    const ranges = geo.groups.length ? geo.groups : [{ start: 0, count, materialIndex: 0 }];
    if (!geo.attributes.uv || !geo.attributes.normal || !ranges.every(g => mergeableMat(mats[g.materialIndex ?? 0] ?? mats[0]))) { out.push({ ...r, prop: r.prop }); continue; }
    if (r.prop && !propIds.has(r.prop)) propIds.set(r.prop, propIds.size + 1);
    for (const g of ranges) {
      const m = mats[g.materialIndex ?? 0] ?? mats[0];
      const key = `${r.seg}|${r.prop ? propIds.get(r.prop) : 0}|${m.metalness.toFixed(2)}|${m.roughness.toFixed(2)}|${m.side}`;
      let b = buckets.get(key); if (!b) buckets.set(key, b = { seg: r.seg, prop: r.prop, items: [], m });
      b.items.push({ r, g, m });
    }
  }
  for (const b of buckets.values()) {
    // the bucket's frame: a prop's own space (so a dropped weapon can be laid down), else the segment's
    const first = b.items[0].r;
    const local = b.prop ? new T.Matrix4().copy(first.local).multiply(_inv.copy(first.propLocal).invert()) : new T.Matrix4();
    // the atlas: one cell per texture and colour, shelf-packed, each padded by its own edge pixels
    const cells = new Map(), PAD = 2;
    for (const it of b.items) {
      const img = it.m.map?.image ?? null, col = it.m.color.getHexString();
      const k = (img ? (img.__atlasId ??= Math.random().toString(36).slice(2)) : 'flat') + '|' + col;
      if (!cells.has(k)) cells.set(k, { img, col, w: img ? img.width : 4, h: img ? img.height : 4 });
      it.cell = cells.get(k);
    }
    const list = [...cells.values()].sort((a, c) => c.h - a.h);
    const area = list.reduce((s, c) => s + (c.w + 2 * PAD) * (c.h + 2 * PAD), 0);
    const W = Math.min(4096, Math.max(64, 2 ** Math.ceil(Math.log2(Math.sqrt(area) * 1.15)), ...list.map(c => c.w + 2 * PAD)));
    let x = 0, y = 0, row = 0;
    for (const c of list) { if (x + c.w + 2 * PAD > W) { x = 0; y += row; row = 0; } c.x = x + PAD; c.y = y + PAD; x += c.w + 2 * PAD; row = Math.max(row, c.h + 2 * PAD); }
    const H = Math.max(4, y + row);
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const g2 = cv.getContext('2d'); g2.imageSmoothingEnabled = false;
    for (const c of list) {
      if (c.img) { g2.drawImage(c.img, c.x - PAD, c.y - PAD, c.w + 2 * PAD, c.h + 2 * PAD); g2.drawImage(c.img, c.x, c.y, c.w, c.h); }
      if (!c.img || c.col !== 'ffffff') {
        g2.globalCompositeOperation = c.img ? 'multiply' : 'source-over'; g2.fillStyle = '#' + c.col;
        g2.fillRect(c.x - PAD, c.y - PAD, c.w + 2 * PAD, c.h + 2 * PAD); g2.globalCompositeOperation = 'source-over';
      }
    }
    const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.magFilter = T.NearestFilter; tex.minFilter = T.LinearMipmapLinearFilter; tex.anisotropy = 4;
    // the triangles, moved into the bucket's frame, their UVs into their cells
    let total = 0; for (const it of b.items) total += it.g.count;
    const P = new Float32Array(total * 3), N = new Float32Array(total * 3), U = new Float32Array(total * 2);
    let o = 0;
    for (const it of b.items) {
      const geo = it.r.geometry, idx = geo.index, pos = geo.attributes.position, nor = geo.attributes.normal, uv = geo.attributes.uv;
      const M = b.prop ? it.r.propLocal : it.r.local; _nm.getNormalMatrix(M);
      const c = it.cell, u0 = c.x / W, uw = c.w / W;
      for (let i = it.g.start; i < it.g.start + it.g.count; i++, o++) {
        const v = idx ? idx.getX(i) : i;
        _v.fromBufferAttribute(pos, v).applyMatrix4(M); P[o * 3] = _v.x; P[o * 3 + 1] = _v.y; P[o * 3 + 2] = _v.z;
        _n.fromBufferAttribute(nor, v).applyNormalMatrix(_nm); N[o * 3] = _n.x; N[o * 3 + 1] = _n.y; N[o * 3 + 2] = _n.z;
        const uu = Math.min(1, Math.max(0, uv.getX(v))), vv = Math.min(1, Math.max(0, uv.getY(v)));
        U[o * 2] = u0 + uu * uw; U[o * 2 + 1] = 1 - (c.y + (1 - vv) * c.h) / H;
      }
    }
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position', new T.BufferAttribute(P, 3)); geometry.setAttribute('normal', new T.BufferAttribute(N, 3)); geometry.setAttribute('uv', new T.BufferAttribute(U, 2));
    geometry.computeBoundingSphere();
    const material = new T.MeshStandardMaterial({ map: tex, metalness: b.m.metalness, roughness: b.m.roughness, side: b.m.side, envMapIntensity: b.m.envMapIntensity ?? 1 });
    out.push({ geometry, material, seg: b.seg, local, prop: b.prop, propLocal: b.prop ? new T.Matrix4() : null });
  }
  return out;
}

function shownInTemplate(o, root) { for (; o && o !== root; o = o.parent) if (o.visible === false) return false; return true; }

/**
 * template: an Object3D in its rest pose (not added to a scene; it is detached and never drawn itself).
 * segments: { name: Object3D } posable groups inside it. props: Object3Ds whose meshes are the weapons and shield
 * (dropped or hidden per copy). faces: { name: Mesh with a canvas-texture material, variants: { name: () => void } }
 * paints each expression on the template's face once (variants[name]() repaints it before the capture).
 */
export function modelCrowd(scene, template, n, { segments = {}, props = [], face = null, shadow = false } = {}) {
  template.position.set(0, 0, 0); template.rotation.set(0, 0, 0); template.updateMatrixWorld(true);
  const rootInv = new T.Matrix4().copy(template.matrixWorld).invert();
  const segNames = Object.keys(segments), segObj = new Map(segNames.map(k => [segments[k], k]));
  const segRest = Object.fromEntries(segNames.map(k => [k, new T.Matrix4().multiplyMatrices(rootInv, segments[k].matrixWorld)]));
  // nesting: each segment's nearest named ancestor, its rest relative to that parent, and an order parents-first
  const segParent = {}, depth = {};
  for (const k of segNames) { let p = segments[k].parent, d = 0; while (p && p !== template && !segObj.has(p)) p = p.parent; segParent[k] = p && segObj.has(p) ? segObj.get(p) : null; }
  const depthOf = k => depth[k] ?? (depth[k] = segParent[k] ? depthOf(segParent[k]) + 1 : 0);
  const order = [...segNames].sort((a, b) => depthOf(a) - depthOf(b));
  const segRel = Object.fromEntries(segNames.map(k => [k, segParent[k] ? new T.Matrix4().copy(segRest[segParent[k]]).invert().multiply(segRest[k]) : segRest[k].clone()]));
  const segOf = o => { for (let p = o; p && p !== template; p = p.parent) if (segObj.has(p)) return segObj.get(p); return 'root'; };
  const propSet = new Set(props.filter(Boolean));
  const parts = [], raws = [];
  template.traverse(o => {
    if (!o.isMesh || !shownInTemplate(o, template) || (face && o === face.mesh)) return;
    let seg = 'root', prop = null;
    for (let p = o; p && p !== template; p = p.parent) { if (!prop && propSet.has(p)) prop = p; if (seg === 'root' && segObj.has(p)) seg = segObj.get(p); }
    const base = seg === 'root' ? template.matrixWorld : segments[seg].matrixWorld;
    const local = new T.Matrix4().copy(base).invert().multiply(o.matrixWorld);
    const propLocal = prop ? new T.Matrix4().copy(prop.matrixWorld).invert().multiply(o.matrixWorld) : null;
    // a two-bone skinned limb whose lower bone is a segment: cut it at the joint, the lower piece riding that bone
    const bones = o.isSkinnedMesh ? o.skeleton?.bones : null;
    if (bones?.length === 2 && segObj.has(bones[1]) && o.geometry.index && o.geometry.attributes.skinWeight) {
      const lowerSeg = segObj.get(bones[1]), upperSeg = segOf(bones[0]) === 'root' ? seg : segOf(bones[0]);
      for (const [piece, segName] of [[0, upperSeg], [1, lowerSeg]]) {
        const geo = splitSkinned(o.geometry, o.skeleton, piece);
        const b2 = segName === 'root' ? template.matrixWorld : segments[segName].matrixWorld;
        const loc = new T.Matrix4().copy(b2).invert().multiply(o.matrixWorld);
        raws.push({ geometry: geo, material: o.material, seg: segName, local: loc, prop, propLocal });
      }
      return;
    }
    raws.push({ geometry: o.geometry, material: o.material, seg, local, prop, propLocal });
  });
  // one instanced mesh per segment (and per prop, and per kind of surface), its boxes merged into one geometry over a
  // texture atlas: an army of copies of a 40-box figure with six materials a box would cost hundreds of draw calls a
  // pass (episode 1's camps: 9,600 calls, 170 ms a frame); merged, about a dozen. Glows, see-through and emissive-
  // painted parts stay as they are.
  for (const r of mergeParts(raws)) {
    const im = new T.InstancedMesh(r.geometry, r.material, n);
    im.castShadow = shadow; im.receiveShadow = true; im.frustumCulled = false; im.count = 0; scene.add(im);
    im.userData.crowd = 'armL' in segments || 'armR' in segments ? 'man' : 'beast';   // (what its copies are, for the scout's FROZEN: a still horse is a note, a still man a finding; changes no picture)
    parts.push({ im, seg: r.seg, local: r.local, prop: !!r.prop, propLocal: r.propLocal });
  }
  // the face, one instanced plane per expression, each with its own captured texture
  const faces = {};
  if (face) {
    const o = face.mesh, base = segments[face.seg] ?? template, seg = face.seg ?? 'root';
    const local = new T.Matrix4().copy(base.matrixWorld).invert().multiply(o.matrixWorld);
    for (const [name, paint] of Object.entries(face.variants)) {
      paint();
      const src = o.material.map.image, c = document.createElement('canvas'); c.width = src.width; c.height = src.height; c.getContext('2d').drawImage(src, 0, 0);
      const tex = o.material.map.clone(); tex.image = c; tex.needsUpdate = true;
      const mat = o.material.clone(); mat.map = tex;
      const im = new T.InstancedMesh(o.geometry, mat, n); im.castShadow = false; im.receiveShadow = true; im.frustumCulled = false; im.count = 0; scene.add(im);
      faces[name] = { im, seg, local, k: 0 };
    }
  }
  template.removeFromParent();
  const segW = {};
  const crowd = {
    parts, faces, size: n,
    /** list: [{ root: Matrix4 (the figure's world matrix), seg: { name: [rx, ry, rz] }, face: name, drop: Matrix4 | null, hideProps, world: { name: Matrix4 } (opt-in: that segment's world matrix, whole) }] */
    draw(list) {
      let i = 0;
      for (const f of list) {
        if (i >= n) break;
        for (const k of order) {
          const r = f.seg?.[k];
          segW[k] = segW[k] ?? new T.Matrix4();
          if (f.world?.[k]) { segW[k].copy(f.world[k]); continue; } // (opt-in: a segment's world matrix given whole, by a baked performance: cineMelee.js createBackdrop)
          segW[k].multiplyMatrices(segParent[k] ? segW[segParent[k]] : f.root, segRel[k]);
          if (r) { _q.setFromEuler(_e.set(r[0] ?? 0, r[1] ?? 0, r[2] ?? 0)); _r.makeRotationFromQuaternion(_q); segW[k].multiply(_r); }
        }
        for (const p of parts) {
          if (p.prop && (f.drop || f.hideProps)) { if (f.drop) _m.multiplyMatrices(f.drop, p.propLocal); else _m.copy(ZERO); p.im.setMatrixAt(i, _m); continue; }
          _m.multiplyMatrices(p.seg === 'root' ? f.root : segW[p.seg], p.local); p.im.setMatrixAt(i, _m);
        }
        const fv = faces[f.face] ?? Object.values(faces)[0];
        if (fv) { _m.multiplyMatrices(fv.seg === 'root' ? f.root : segW[fv.seg], fv.local); fv.im.setMatrixAt(fv.k++, _m); }
        i++;
      }
      for (const p of parts) { p.im.count = i; p.im.instanceMatrix.needsUpdate = true; }
      for (const fv of Object.values(faces)) { fv.im.count = fv.k; fv.k = 0; fv.im.instanceMatrix.needsUpdate = true; }
      return i;
    },
    hide() { for (const p of parts) p.im.count = 0; for (const fv of Object.values(faces)) fv.im.count = 0; },
  };
  return crowd;
}

/**
 * Draws cut only from what is not in the frame (film/README.md, "Nobody vanishes or pops in"; the user, 2026-12-14: "why do you make it disappear
 * instead of keeping it there?"). Opt-in: lensCull(scene, meshes, { radius, shadow }) hooks the scene's render: at each render, an instanced mesh
 * none of whose copies is inside that render's lens (a sphere of `radius` m round each copy's position; `shadow` m for a mesh that casts a shadow,
 * which may fall into the frame from outside it) is hidden for that render and shown again after it. One bounding sphere round a whole army
 * (an army spread over the field) is in the frame whenever any of the field is: every template, part and face of it costs a draw with no man
 * in sight (Broken Blocks episode 2, clip 16's `cling`: 440 of 814 meshes). This never hides a copy the lens sees, and is never a per-shot table.
 * Returns { add(meshes), remove() } (remove puts the scene's own hooks back).
 */
export function lensCull(scene, meshes = [], { radius = 1.5, shadow = 6 } = {}) {
  const set = new Set(meshes), hid = [], fr = new T.Frustum(), pv = new T.Matrix4(), s = new T.Sphere(), before = scene.onBeforeRender, after = scene.onAfterRender;
  const seen = m => {
    const a = m.instanceMatrix.array, W = m.matrixWorld, id = W.equals(_IDENTITY);
    s.radius = m.castShadow ? Math.max(radius, shadow) : radius;
    for (let i = 0; i < m.count; i++) {
      const b = 16 * i; s.center.set(a[b + 12], a[b + 13], a[b + 14]); if (!id) s.center.applyMatrix4(W);
      if (fr.intersectsSphere(s)) return true;
    }
    return false;
  };
  scene.onBeforeRender = function (renderer, sc, camera, target) {
    before.call(this, renderer, sc, camera, target);
    pv.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); fr.setFromProjectionMatrix(pv);
    for (const m of set) if (m.visible && m.count > 0 && !seen(m)) { m.visible = false; hid.push(m); }
  };
  scene.onAfterRender = function (renderer, sc, camera) { for (const m of hid) m.visible = true; hid.length = 0; after.call(this, renderer, sc, camera); };
  return { add(list) { for (const m of list) set.add(m); }, remove() { for (const m of hid) m.visible = true; hid.length = 0; scene.onBeforeRender = before; scene.onAfterRender = after; } };
}
const _IDENTITY = new T.Matrix4();
