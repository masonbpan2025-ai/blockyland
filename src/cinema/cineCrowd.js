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
import { setDepthStep } from '../outfitLayers.js';

const _m = new T.Matrix4(), _r = new T.Matrix4(), _e = new T.Euler(), _q = new T.Quaternion(), ZERO = new T.Matrix4().makeScale(0, 0, 0);

/**
 * Opt-in (a film sets it before it makes a crowd; every film that does not is as it was). slimLower: the share (for example 0.985) by which the
 * LOWER piece of a split two-bone limb (a shin, a forearm) is narrower than the upper one. The blend zone round the joint is in both pieces, and
 * on a straight or lightly bent knee the two copies of its triangles lie in one plane and fight from frame to frame (the scout's FLICKER on
 * episode 1's kneeling mourners, clip 6, 2026-12-11: 1557 px). Narrowed by 1.5% about the limb's own axis the lower copy lies 1.7 mm inside the
 * upper one: the same limb to the eye, no shared plane, nothing hidden under anything.
 * ownFaces: every captured expression keeps a picture of its own. A clone of a texture shares its map's Source, so `tex.image = c` gives the template's
 * map the first capture too: each later expression is painted on a canvas nobody reads, and every copy keeps the first one's face whatever it is told.
 */
export const crowdOptions = { slimLower: 0, ownFaces: false };

/** The least gap between two layers of a copy's clothes, in metres. On the figure itself flush layers are kept in order by a depth step on each mesh (outfitLayers.js setDepthStep), and a sleeve stands 1.8 mm over the arm. A copy
 *  loses the first, and the second is too little: the film's places stand kilometres from the world's origin, where the graphics card rounds a copy's place to about half a millimetre, each piece its own way, so the two change places
 *  from frame to frame (the armies at Suncrown Bluff, episode 3, clips 22-25, 2026-12-28: up to 9,900 px of a 960 x 540 picture). */
export const LAYER_GAP = .006;
const stepOfMesh = o => { if (o.userData?.depthStep !== undefined) return o.userData.depthStep; const m = Array.isArray(o.material) ? o.material[0] : o.material; return m?.polygonOffset ? (m.polygonOffsetUnits ?? 0) : 0; };

/** The flat four-cornered faces of a geometry (two triangles in one plane), placed by `M`: [{ n, d, p: the corners }]. */
function quadsOf(geometry, M) {
  const P = geometry.attributes.position, ix = geometry.index, count = ix ? ix.count : P.count, out = [], at = i => new T.Vector3().fromBufferAttribute(P, ix ? ix.getX(i) : i).applyMatrix4(M);
  for (let i = 0; i + 5 < count; i += 6) {
    const p = [0, 1, 2, 3, 4, 5].map(k => at(i + k)), n = p[1].clone().sub(p[0]).cross(p[2].clone().sub(p[0])).normalize(), n2 = p[4].clone().sub(p[3]).cross(p[5].clone().sub(p[3])).normalize();
    if (n.lengthSq() < .5 || n.dot(n2) < .999) continue;
    out.push({ n, d: n.dot(p[0]), p });
  }
  return out;
}

/** Sets `lift` on every raw (see mergeParts): how far its faces go out along their normals so that no two layers of one body part, or of one prop, lie nearer than LAYER_GAP. The outer one of the two goes out; of two in one plane the one with the
 *  stronger depth step, else the later. A piece that is lifted lifts what lies on it. */
function spreadLayers(raws, GAP = LAYER_GAP) {
  const groups = new Map(); for (const r of raws) { r.lift = 0; const k = r.prop ?? r.seg; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(r); }
  for (const list of groups.values()) {
    if (list.length < 2) continue;
    const Q = []; list.forEach((r, k) => { const count = r.geometry.index ? r.geometry.index.count : r.geometry.attributes.position.count; if (count <= 4500) for (const q of quadsOf(r.geometry, r.local)) Q.push({ ...q, k }); });
    const pairs = new Map();      // 'under|over' -> the least gap between them
    for (const a of Q) {
      const e1 = a.p[1].clone().sub(a.p[0]).normalize(), e2 = a.n.clone().cross(e1), span = (q, e) => { let lo = Infinity, hi = -Infinity; for (const p of q.p) { const v = p.dot(e); if (v < lo) lo = v; if (v > hi) hi = v; } return [lo, hi]; }, A1 = span(a, e1), A2 = span(a, e2);
      for (const b of Q) {
        if (b.k === a.k || a.n.dot(b.n) < .999) continue;
        const gap = a.n.dot(b.p[0]) - a.d; if (gap < -1e-5 || gap >= GAP) continue;
        if (gap < 1e-5) { const sa = list[a.k].step ?? 0, sb = list[b.k].step ?? 0; if (sb > sa || (sb === sa && b.k < a.k)) continue; }      // (in one plane: is b the one on top?)
        const B1 = span(b, e1), B2 = span(b, e2); if (Math.max(0, Math.min(A1[1], B1[1]) - Math.max(A1[0], B1[0])) * Math.max(0, Math.min(A2[1], B2[1]) - Math.max(A2[0], B2[0])) < .0015) continue;
        const key = a.k + '|' + b.k; pairs.set(key, Math.min(pairs.get(key) ?? Infinity, Math.max(0, gap)));
      }
    }
    for (let turn = 0; turn < 6; turn++) for (const [key, gap] of pairs) { const [a, b] = key.split('|').map(Number); list[b].lift = Math.min(.024, Math.max(list[b].lift, list[a].lift + GAP - gap)); }
  }
}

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
    if (!geo.attributes.uv || !geo.attributes.normal || !ranges.every(g => mergeableMat(mats[g.materialIndex ?? 0] ?? mats[0]))) {
      let geometry = geo;
      if (r.lift > 0 && geo.attributes.normal) { geometry = geo.clone(); const P = geometry.attributes.position, N = geometry.attributes.normal; for (let i = 0; i < P.count; i++) P.setXYZ(i, P.getX(i) + N.getX(i) * r.lift, P.getY(i) + N.getY(i) * r.lift, P.getZ(i) + N.getZ(i) * r.lift); }
      out.push({ ...r, geometry, prop: r.prop }); continue;
    }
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
      const c = it.cell, u0 = c.x / W, uw = c.w / W, lift = it.r.lift ?? 0;
      for (let i = it.g.start; i < it.g.start + it.g.count; i++, o++) {
        const v = idx ? idx.getX(i) : i;
        _n.fromBufferAttribute(nor, v).applyNormalMatrix(_nm);
        _v.fromBufferAttribute(pos, v).applyMatrix4(M).addScaledVector(_n, lift); P[o * 3] = _v.x; P[o * 3 + 1] = _v.y; P[o * 3 + 2] = _v.z; N[o * 3] = _n.x; N[o * 3 + 1] = _n.y; N[o * 3 + 2] = _n.z;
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

// ------------------------------------------------------------------ the full merge, for a host in the thousands (opt-in: modelCrowd's `solid`)
const solidMat = m => !!m && m.isMeshStandardMaterial && !m.transparent && !m.alphaTest && !m.normalMap && !(m.emissiveIntensity > 1.001)
  && [m.map, m.emissiveMap].every(t => !t || (t.image?.width > 0 && t.repeat.x === 1 && t.repeat.y === 1 && t.offset.x === 0 && t.offset.y === 0));
/** Which triangles of a raw to keep at a distance: those of at least `minTri` square metres; of a pixel item (a sword of cubes, over 300 triangles) only its two flat sides. Returns the kept first indices of triangles. */
function keptTris(r, start, count, detail) {
  const geo = r.geometry, idx = geo.index, P = geo.attributes.position, N = geo.attributes.normal, out = [], total = idx ? idx.count : P.count, a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3();
  let thin = -1; if (detail && total / 3 > 300) { geo.computeBoundingBox(); const s = geo.boundingBox.getSize(new T.Vector3()).toArray(); thin = s.indexOf(Math.min(...s)); }
  for (let i = start; i < start + count; i += 3) {
    if (detail) { const v = [0, 1, 2].map(k => idx ? idx.getX(i + k) : i + k);
      if (thin >= 0) { if (Math.abs(N.getComponent(v[0], thin)) < .9) continue; }
      else { a.fromBufferAttribute(P, v[0]).applyMatrix4(r.local); b.fromBufferAttribute(P, v[1]).applyMatrix4(r.local).sub(a); c.fromBufferAttribute(P, v[2]).applyMatrix4(r.local).sub(a); if (b.cross(c).length() / 2 < (detail.minTri ?? 0)) continue; } }
    out.push(i);
  }
  return out;
}
/**
 * As mergeParts, but everything opaque of a segment (and of a prop) becomes ONE part: the colour, the glow and the roughness and metalness each in an atlas of the same cells, vertex colours kept. Since the films' look gives
 * every figure a faint glow of its own (emissiveMap), mergeParts merges none of a dressed figure: a copy was 45 to 65 parts of six draws each (episode 3's clip 25, 2026-12-28: 16,000 draws, 32 million triangles a frame).
 * `detail` { minTri, minSize }: a distant copy, without its small pieces and faces.
 */
function mergeSolid(raws, detail = null) {
  const out = [], buckets = new Map(), propIds = new Map(), size = new T.Vector3();
  for (const r of raws) {
    const mats = [r.material].flat(), geo = r.geometry, count = geo.index ? geo.index.count : geo.attributes.position.count, ranges = geo.groups.length ? geo.groups : [{ start: 0, count, materialIndex: 0 }];
    const plain = geo.attributes.uv && geo.attributes.normal && ranges.every(g => solidMat(mats[g.materialIndex ?? 0] ?? mats[0]));
    if (detail) { geo.computeBoundingBox(); geo.boundingBox.clone().applyMatrix4(r.local).getSize(size); if (!plain || size.length() < (detail.minSize ?? 0)) continue; }
    if (!plain) { out.push(...mergeParts([r])); continue; }
    if (r.prop && !propIds.has(r.prop)) propIds.set(r.prop, propIds.size + 1);
    const key = `${r.seg}|${r.prop ? propIds.get(r.prop) : 0}`; let b = buckets.get(key); if (!b) buckets.set(key, b = { seg: r.seg, prop: r.prop, items: [] });
    for (const g of ranges) { const tris = keptTris(r, g.start, g.count, detail); if (tris.length) b.items.push({ r, tris, m: mats[g.materialIndex ?? 0] ?? mats[0] }); }
  }
  for (const b of buckets.values()) {
    if (!b.items.length) continue;
    const first = b.items[0].r, local = b.prop ? new T.Matrix4().copy(first.local).multiply(_inv.copy(first.propLocal).invert()) : new T.Matrix4();
    const cells = new Map(), PAD = 2, idOf = img => (img ? (img.__atlasId ??= Math.random().toString(36).slice(2)) : 'flat');
    for (const it of b.items) { const m = it.m, img = m.map?.image ?? null, glow = m.emissiveMap?.image ?? null, k = [idOf(img), idOf(glow), m.color.getHexString(), m.emissive.getHexString(), m.emissiveIntensity, m.roughness.toFixed(2), m.metalness.toFixed(2)].join('|');
      if (!cells.has(k)) cells.set(k, { img, glow, m, w: Math.max(4, img?.width ?? 0, glow?.width ?? 0), h: Math.max(4, img?.height ?? 0, glow?.height ?? 0) }); it.cell = cells.get(k); }
    const list = [...cells.values()].sort((a, c) => c.h - a.h), area = list.reduce((s, c) => s + (c.w + 2 * PAD) * (c.h + 2 * PAD), 0);
    const W = Math.min(4096, Math.max(64, 2 ** Math.ceil(Math.log2(Math.sqrt(area) * 1.15)), ...list.map(c => c.w + 2 * PAD)));
    let x = 0, y = 0, row = 0; for (const c of list) { if (x + c.w + 2 * PAD > W) { x = 0; y += row; row = 0; } c.x = x + PAD; c.y = y + PAD; x += c.w + 2 * PAD; row = Math.max(row, c.h + 2 * PAD); }
    const H = Math.max(4, y + row);
    const sheet = (paint, srgb) => { const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
      for (const c of list) { const [img, tint] = paint(c), R = [c.x - PAD, c.y - PAD, c.w + 2 * PAD, c.h + 2 * PAD]; if (img) { g.drawImage(img, ...R); g.drawImage(img, c.x, c.y, c.w, c.h); } if (!img || tint !== '#ffffff') { g.globalCompositeOperation = img ? 'multiply' : 'source-over'; g.fillStyle = tint; g.fillRect(...R); g.globalCompositeOperation = 'source-over'; } }
      const t = new T.CanvasTexture(cv); if (srgb) t.colorSpace = T.SRGBColorSpace; t.magFilter = T.NearestFilter; t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = 4; return t; };
    const byte = v => Math.round(Math.min(1, Math.max(0, v)) * 255), glows = list.some(c => c.m.emissiveIntensity > 0 && c.m.emissive.getHex() !== 0);
    const map = sheet(c => [c.img, '#' + c.m.color.getHexString()], true);
    const emissiveMap = glows ? sheet(c => [c.glow, '#' + new T.Color().copy(c.m.emissive).multiplyScalar(c.m.emissiveIntensity).getHexString()], true) : null;
    const rough = sheet(c => [null, `rgb(0,${byte(c.m.roughness)},${byte(c.m.metalness)})`], false);
    const total = b.items.reduce((s, it) => s + it.tris.length * 3, 0), P = new Float32Array(total * 3), N = new Float32Array(total * 3), U = new Float32Array(total * 2), tinted = b.items.some(it => it.m.vertexColors && it.r.geometry.attributes.color), C = tinted ? new Float32Array(total * 3).fill(1) : null;
    let o = 0;
    for (const it of b.items) {
      const geo = it.r.geometry, idx = geo.index, pos = geo.attributes.position, nor = geo.attributes.normal, uv = geo.attributes.uv, col = it.m.vertexColors ? geo.attributes.color : null, M = b.prop ? it.r.propLocal : it.r.local, c = it.cell, lift = it.r.lift ?? 0; _nm.getNormalMatrix(M);
      for (const t0 of it.tris) for (let k = 0; k < 3; k++, o++) { const v = idx ? idx.getX(t0 + k) : t0 + k;
        _n.fromBufferAttribute(nor, v).applyNormalMatrix(_nm); _v.fromBufferAttribute(pos, v).applyMatrix4(M).addScaledVector(_n, lift);
        _v.toArray(P, o * 3); _n.toArray(N, o * 3); if (col) { C[o * 3] = col.getX(v); C[o * 3 + 1] = col.getY(v); C[o * 3 + 2] = col.getZ(v); }
        U[o * 2] = (c.x + Math.min(1, Math.max(0, uv.getX(v))) * c.w) / W; U[o * 2 + 1] = 1 - (c.y + (1 - Math.min(1, Math.max(0, uv.getY(v)))) * c.h) / H; }
    }
    const geometry = new T.BufferGeometry(); geometry.setAttribute('position', new T.BufferAttribute(P, 3)); geometry.setAttribute('normal', new T.BufferAttribute(N, 3)); geometry.setAttribute('uv', new T.BufferAttribute(U, 2)); if (C) geometry.setAttribute('color', new T.BufferAttribute(C, 3)); geometry.computeBoundingSphere();
    const material = new T.MeshStandardMaterial({ map, roughnessMap: rough, metalnessMap: rough, roughness: 1, metalness: 1, side: b.items.some(it => it.m.side === T.DoubleSide) ? T.DoubleSide : T.FrontSide, vertexColors: !!C, envMapIntensity: b.items[0].m.envMapIntensity ?? 1, ...(emissiveMap ? { emissiveMap, emissive: 0xffffff } : {}) });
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
export function modelCrowd(scene, template, n, { segments = {}, props = [], face = null, shadow = false, solid = false, detail = null, gap = LAYER_GAP } = {}) {      // (solid, detail, gap: a host in the thousands, mergeSolid)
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
        raws.push({ geometry: geo, material: o.material, seg: segName, local: loc, prop, propLocal, step: stepOfMesh(o) });
      }
      return;
    }
    raws.push({ geometry: o.geometry, material: o.material, seg, local, prop, propLocal, step: stepOfMesh(o) });
  });
  // one instanced mesh per segment (and per prop, and per kind of surface), its boxes merged into one geometry over a
  // texture atlas: an army of copies of a 40-box figure with six materials a box would cost hundreds of draw calls a
  // pass (episode 1's camps: 9,600 calls, 170 ms a frame); merged, about a dozen. Glows, see-through and emissive-
  // painted parts stay as they are.
  spreadLayers(raws, gap);
  for (const r of solid ? mergeSolid(raws, detail) : mergeParts(raws)) {
    const im = new T.InstancedMesh(r.geometry, r.material, n);
    im.castShadow = shadow; im.receiveShadow = true; im.frustumCulled = false; im.count = 0; scene.add(im);
    if (r.step) setDepthStep(im, r.step);   // (a part drawn as it is: it keeps its step)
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
      const tex = o.material.map.clone(); if (crowdOptions.ownFaces) tex.source = new T.TextureSource(c); else tex.image = c; tex.needsUpdate = true;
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
