// Compact figures: a film figure drawn in a handful of calls instead of two hundred.
//
// A figure of the cast kit is boxes, and every face of every box has a material of its own: about 190-250 draw calls a
// figure in the picture and as many into the shadow map. Each of those draws makes three.js refresh and upload the
// whole set of uniforms of its material (the look's arrays among them): 30-45 microseconds a draw on an Iris Xe laptop,
// so thirteen figures were 110 ms of a 130 ms frame (outputs/skill-tests/theater-speed/round-01/DELIVERY.md).
//
//   compactFigure(fig)   after the figure is dressed (surfaceFigure, armour, hair, floorMaterials) and before the first
//                        frame. Every plain opaque piece of the figure and its skinned limbs are drawn from then on by
//                        ONE skinned mesh:
//     - its bones are the pieces themselves, so each piece is drawn exactly where its own object is, whatever moves
//       it afterwards (a pose, a fist turned by wristFists, a squash), and a piece that is hidden is not drawn;
//     - the pictures of all faces are side by side in one atlas a figure (and one for the emissive "floor"), each
//       face's uv moved into its cell; the atlas has its own mip levels, made cell by cell, so nothing bleeds;
//     - there is one material for each kind of surface the figure has (roughness, metalness, glow, sky), three to six
//       a figure, and figures painted alike share them;
//     - the depth steps that keep flush layers from flickering (outfitLayers.js) are kept: pieces of one step are one
//       draw, and a step that changes later is followed;
//     - the shadow is cast by a second mesh over the same vertices: one draw.
//   The figure's own meshes stay where they are, with their materials, boxes and names: they are moved to a layer no
//   camera draws (COMPACT_LAYER), so everything that measures a figure (the checks, the look rig's skin tone, a
//   raycast) reads what it always read. What is left as it was: the acting face's pieces, flat planes, anything
//   see-through, unlit, coloured by its vertices or with a shader of its own, and any mesh with userData.compact === false.
//   What the film does afterwards is followed: a piece hidden or shown, a prop that leaves the figure (its own mesh is
//   drawn while it is away), a depth step, and a piece whose picture or shape is changed (it goes back to its own mesh).
//
//   Opt-in: a film that does not call it draws as before. By default it acts in Theater Mode only (?theater), where a
//   frame has 33 ms; ?compact=1 turns it on anywhere and ?compact=0 off (the film's own pieces, for a before/after).
//   handle.set(false) / setCompact(false) switch back at run time.
//
// Call it BEFORE the look rig first sees the figure (or pass { rig }) and before cineGI.applyGI: both add to a
// material's shader once, and the compact materials are new.
import './cineCanvas.js'; // first: the film's 2D canvases are CPU-backed, so a read does not wait on the GPU
import * as T from 'three';
import { DEPTH_STEP, settleLayers } from '../outfitLayers.js';

/** The layer a compacted figure's own meshes are moved to: no camera draws it, a probe that enables its own layer on
 *  them still does. */
export const COMPACT_LAYER = 30;
/** The atlas: `pad` pixels of a cell's own edge colour round it, `levels` mip levels made cell by cell (a cell's origin
 *  is a multiple of 2^(levels-1), so a level's texel never covers two cells), a plain colour as a cell of `plain`. */
export const ATLAS = { pad: 4, levels: 3, plain: 2, max: 4096 };

// ------------------------------------------------------------------ when it acts
let forced = null;
/** Is compaction on for this page? Theater Mode (?theater, or a Theater bundle), or ?compact=1; never with ?compact=0
 *  or in an export. Without a page (node): yes. */
export function compactEnabled() {
  if (forced !== null) return forced;
  try {
    const q = new URLSearchParams(globalThis.location?.search ?? '');
    if (q.get('compact') === '0') return false; if (q.get('compact') === '1') return true;
    return typeof globalThis.location === 'undefined' || (!q.has('export') && (q.has('theater') || Boolean(globalThis.__THEATER_CONFIG__)));
  } catch { return true; }
}
/** Force it on or off for figures compacted from now on (null: the page decides again). */
export function forceCompact(on) { forced = on; }
const handles = new Set();
/** Every compacted figure back to its own pieces (false) or compact again (true): the same frame both ways. */
export function setCompact(on) { for (const h of handles) h.set(on); return handles.size; }
export const compactHandles = () => [...handles];
/** What a page hands its tools as window.pilot.compact: the switch and what each figure became. */
export const compactPilot = () => ({ set: setCompact, get on() { return [...handles].some(h => h.on); },
  report: () => [...handles].map(h => ({ name: h.fig.name, on: h.on, pieces: h.pieces, left: h.left.length, drawsBefore: h.drawsBefore, draws: h.draws, shadowDraws: h.shadowDraws, materials: h.materials, atlas: `${h.atlas.width}x${h.atlas.height}`, cells: h.atlas.cells, shared: h.atlas.shared, vertices: h.vertices, bones: h.bones, why: [...new Set(h.left.map(l => l.why))] })) });

// ------------------------------------------------------------------ colour
const LIN = new Float32Array(256); for (let i = 0; i < 256; i++) { const c = i / 255; LIN[i] = c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; }
const ENC = new Uint8Array(4097); for (let i = 0; i <= 4096; i++) { const c = i / 4096; ENC[i] = Math.round(255 * (c <= .0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - .055)); }
/** linear 0..1 -> sRGB byte (exact to the byte for values that came from a byte) */
export const encode = v => { v = v <= 0 ? 0 : v >= 1 ? 1 : v; const b = ENC[Math.round(v * 4096)]; return LIN[b] > v && b > 0 && v - LIN[b - 1] < LIN[b] - v ? b - 1 : LIN[b] < v && b < 255 && LIN[b + 1] - v < v - LIN[b] ? b + 1 : b; };

// ------------------------------------------------------------------ the atlas (no canvas: pixels in, pixels out)
const up = (v, a) => Math.ceil(v / a) * a;
/**
 * Places for cells [{ w, h }] in an atlas: each gets x, y (its first pixel) with `pad` pixels free on every side and
 * its origin on a multiple of `align`. Returns { width, height } (multiples of `align`, so every mip level is whole). Shelves, tallest first.
 */
export function packCells(cells, { pad = ATLAS.pad, align = 2 ** (ATLAS.levels - 1), max = ATLAS.max } = {}) {
  const order = cells.map((c, i) => i).sort((a, b) => cells[b].h - cells[a].h || cells[b].w - cells[a].w || a - b);
  const slot = c => [up(c.w + 2 * pad, align), up(c.h + 2 * pad, align)];
  let best = null;
  for (let W = 64; W <= max; W += 64) {
    if (cells.some(c => slot(c)[0] > W)) continue;
    let x = 0, y = 0, shelf = 0; const at = [];
    for (const i of order) { const [sw, sh] = slot(cells[i]); if (x + sw > W) { y += shelf; x = 0; shelf = 0; } at[i] = [x + up(pad, align), y + up(pad, align)]; x += sw; shelf = Math.max(shelf, sh); }
    const H = up(y + shelf, align);
    if (H > max) continue;
    if (!best || W * H < best.W * best.H || (W * H === best.W * best.H && Math.abs(Math.log2(W / H)) < Math.abs(Math.log2(best.W / best.H)))) best = { W, H, at };
    if (H <= W / 4) break;                                   // wider than this only wastes the last shelf
  }
  if (!best) throw new Error(`compactFigure: the faces do not fit an atlas of ${max} x ${max}`);
  cells.forEach((c, i) => { c.x = best.at[i][0]; c.y = best.at[i][1]; });
  return { width: best.W, height: best.H };
}
/**
 * The atlas's pixels. cells: [{ x, y, w, h, pixel(px, py, out) }] where pixel writes the cell's sRGB bytes at (px, py)
 * into out[0..2]. Each cell is drawn with its edge pixels carried out `pad` pixels (as a texture of its own clamps).
 */
export function paintAtlas(cells, width, height, { pad = ATLAS.pad } = {}) {
  const data = new Uint8Array(width * height * 4), out = [0, 0, 0];
  for (let i = 3; i < data.length; i += 4) data[i] = 255;
  for (const c of cells) {
    for (let y = -pad; y < c.h + pad; y++) {
      const ay = c.y + y; if (ay < 0 || ay >= height) continue;
      const sy = y < 0 ? 0 : y >= c.h ? c.h - 1 : y;
      for (let x = -pad; x < c.w + pad; x++) {
        const ax = c.x + x; if (ax < 0 || ax >= width) continue;
        c.pixel(x < 0 ? 0 : x >= c.w ? c.w - 1 : x, sy, out);
        const o = (ay * width + ax) * 4; data[o] = out[0]; data[o + 1] = out[1]; data[o + 2] = out[2];
      }
    }
  }
  return data;
}
/** The mip levels of sRGB pixels, averaged in linear light, two by two: [{ data, width, height }] with level 0 first. */
export function mipLevels(data, width, height, levels = ATLAS.levels) {
  const out = [{ data, width, height }];
  for (let l = 1; l < levels && width > 1 && height > 1; l++) {
    const w = width >> 1, h = height >> 1, d = new Uint8Array(w * h * 4);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const a = (2 * y * width + 2 * x) * 4, b = a + 4, c = a + width * 4, e = c + 4, o = (y * w + x) * 4;
      for (let k = 0; k < 3; k++) { const p0 = data[a + k]; d[o + k] = p0 === data[b + k] && p0 === data[c + k] && p0 === data[e + k] ? p0 : encode((LIN[p0] + LIN[data[b + k]] + LIN[data[c + k]] + LIN[data[e + k]]) / 4); }
      d[o + 3] = 255;
    }
    out.push({ data: d, width: w, height: h }); data = d; width = w; height = h;
  }
  return out;
}
const hashBytes = d => { let h = 2166136261; for (let i = 0; i < d.length; i++) { h ^= d[i]; h = Math.imul(h, 16777619); } return (h >>> 0).toString(36) + ':' + d.length; };

/** The pixels of a texture's image: { data, width, height } (RGBA bytes, the first row as the image stores it). */
function pixelsOf(image) {
  if (!image) return null;
  if (image.data && image.width) return image;
  if (typeof document === 'undefined') return null;
  try {
    let cv = image;
    if (!image.getContext) { cv = document.createElement('canvas'); cv.width = image.width; cv.height = image.height; cv.getContext('2d').drawImage(image, 0, 0); }
    const ctx = cv.getContext('2d', { willReadFrequently: true });
    return { data: ctx.getImageData(0, 0, cv.width, cv.height).data, width: cv.width, height: cv.height };
  } catch { return null; }
}
function atlasTexture(levels) {
  const t = new T.DataTexture(levels[0].data, levels[0].width, levels[0].height, T.RGBAFormat, T.UnsignedByteType);
  t.mipmaps = levels; t.generateMipmaps = false; t.magFilter = T.NearestFilter; t.minFilter = levels.length > 1 ? T.LinearMipmapLinearFilter : T.LinearFilter;
  t.anisotropy = 4; t.colorSpace = T.SRGBColorSpace; t.flipY = false; t.unpackAlignment = 1; t.needsUpdate = true; t.name = 'compact atlas';
  return t;
}

// ------------------------------------------------------------------ which pieces, which materials
const plainMap = t => !t || (!!t.image && t.image.width > 0 && !t.isVideoTexture && !t.isCompressedTexture && t.repeat.x === 1 && t.repeat.y === 1 && t.offset.x === 0 && t.offset.y === 0 && t.rotation === 0 && (t.channel ?? 0) === 0 && t.colorSpace === T.SRGBColorSpace);
const LIT = new Set(['MeshStandardMaterial', 'MeshLambertMaterial', 'MeshPhongMaterial']);
/** Can this material's face go into the atlas? A plain, opaque, lit material (standard, Lambert or Phong) with no
 *  shader of its own. */
export function compactable(m) {
  return !!m && LIT.has(m.type) && !m.specularMap && m.visible !== false && !m.transparent && !m.alphaTest && m.opacity === 1 && m.blending === T.NormalBlending
    && !m.alphaMap && !m.normalMap && !m.bumpMap && !m.roughnessMap && !m.metalnessMap && !m.aoMap && !m.lightMap && !m.displacementMap && !m.vertexColors && !m.wireframe
    && !(m.clippingPlanes?.length) && !m.userData?.whiteCap && (!Object.prototype.hasOwnProperty.call(m, 'onBeforeCompile') || !!m.userData?.lookShade) && plainMap(m.map) && plainMap(m.emissiveMap);
}
const glows = m => !!m.emissiveMap || (m.emissive && m.emissive.getHex() !== 0);
const skyOf = (m, mesh) => (mesh.userData?.skyOn != null && m.isMeshStandardMaterial && m.metalness >= .2 ? mesh.userData.skyOn : null);
/** What must be the same for two faces to be drawn by one material (the atlas carries colour and glow). */
export function surfaceKey(m, mesh) {
  const sky = skyOf(m, mesh);
  return [m.type, m.roughness, m.metalness, m.reflectivity ?? '', m.combine ?? '', m.shininess ?? '', m.specular?.getHex() ?? '', m.side, m.shadowSide ?? '', +m.flatShading, +m.fog, +m.toneMapped, +m.dithering, +m.depthTest, +m.depthWrite, m.depthFunc, +m.colorWrite,
    +m.polygonOffset, m.polygonOffsetFactor, m.polygonOffsetUnits, sky ?? 'no-sky', sky == null ? `${m.envMap?.uuid ?? ''}:${m.envMapIntensity}` : '', JSON.stringify(m.defines ?? {}), m.userData?.lookSoft ? 'soft' : ''].join('|');
}
const stepOf = mesh => (mesh.userData?.depthHook ? mesh.userData.depthStep || 0 : 0);
// how a face's picture is drawn when it is smaller on the screen than in its texture: 'N' nearest (a texture with
// minFilter NearestFilter: the game's horse coats, 32 x 32 noise), 'L' filtered (mip levels: every film figure's own
// textures), '?' no picture (a plain colour is the same either way). A kind of surface is drawn by one material per filter.
const filterOf = m => { const t = m.map ?? m.emissiveMap ?? null; return !t ? '?' : t.minFilter === T.NearestFilter ? 'N' : 'L'; };
// a piece as the film has it now: shown, hidden (it or something it hangs on is invisible), out of the figure (a weapon
// dropped, a shield handed over: its own mesh is drawn again), or given back for good (its picture or its shape changed)
const SHOWN = 0, HIDDEN = 1, OUT = 2, GONE = 3;
const stateUnder = (o, root) => { let hidden = false; for (; o; o = o.parent) { if (o.visible === false) hidden = true; if (o === root) return hidden ? HIDDEN : SHOWN; } return OUT; };

/** The meshes of a figure that compactFigure would take, and those it leaves with the reason. */
export function compactPlan(fig, { keep = null, props = true } = {}) {
  const take = [], left = [];
  // props: true takes all of fig.props (the cast kit keeps helmets, capes, crowns and weapons there), false none of it,
  // ['shield', 'helmet'] those, a function (name, object) => true the ones it says
  const takeProp = (k, p) => props === true || (Array.isArray(props) && props.includes(k)) || (typeof props === 'function' && !!props(k, p));
  const propRoots = new Set(Object.entries(fig.props ?? {}).filter(([k, p]) => p?.isObject3D && !takeProp(k, p)).map(([, p]) => p));
  const faceRoots = new Set([fig.face?.group, fig.face?.plane, fig.userData?.skinPlane].filter(Boolean));
  fig.traverse(o => {
    if (!o.isMesh || o.userData?.compactMesh) return;
    const why = (() => {
      if (o.userData?.compact === false || keep?.(o)) return 'kept by the film';
      for (let p = o; p && p !== fig; p = p.parent) { if (propRoots.has(p)) return 'a prop'; if (faceRoots.has(p) || /^face:/.test(p.name ?? '') || p.name === 'actingFace') return 'the face'; }
      if (o.isInstancedMesh || o.isBatchedMesh) return 'instanced';
      const g = o.geometry; if (!g?.attributes?.position || !g.attributes.normal) return 'no normals';
      if (g.type === 'PlaneGeometry') return 'a plane (a face, a decal)';
      if (g.morphAttributes && Object.keys(g.morphAttributes).length) return 'morphs';
      if (g.attributes.position.usage !== T.StaticDrawUsage || g.userData?.dynamic) return 'a shape that changes';
      if (g.drawRange.start !== 0 || g.drawRange.count !== Infinity) return 'a draw range';
      if (o.customDepthMaterial || o.customDistanceMaterial) return 'its own shadow material';
      if (!(o.layers.mask & 1)) return 'not on the drawn layer';
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      if (Array.isArray(o.material) && !g.groups?.length) return 'no groups';
      const used = Array.isArray(o.material) ? [...new Set(g.groups.map(gr => gr.materialIndex))].map(i => mats[i]) : mats;
      if (used.some(m => m && m.visible === false)) return 'a hidden face';
      if (!used.every(compactable)) return used.some(m => m?.transparent || m?.alphaTest) ? 'see-through' : used.some(m => m && !LIT.has(m.type)) ? 'unlit or another material' : 'a material of its own kind';
      if (used.some(m => m.map) && !g.attributes.uv) return 'no uv';
      if (o.isSkinnedMesh && (o.bindMode !== 'attached' || !o.skeleton || !g.attributes.skinIndex || !g.attributes.skinWeight)) return 'a skin of another kind';
      return null;
    })();
    if (why) left.push({ mesh: o, why }); else take.push(o);
  });
  return { take, left };
}

// ------------------------------------------------------------------ normals as each piece's own mesh had them
// three.js turns a skinned mesh's normals by the skin matrix itself, where a mesh of its own has them turned by its normal
// matrix (the inverse transpose). The two differ when a piece's frame is scaled unevenly against the figure: a figure
// posed by ironFigure.poseFigure breathes (its chest bone scaled 1.5% along z, everything on the chest with it), and a
// squash or a stretched piece does the same. The compact materials (define COMPACT_NORMALS) give each vertex the normal
// its own mesh gave it: for a piece of its own, invT(P) n, P the piece's frame in the figure's; for a skinned limb, its
// mesh's own arithmetic, invT(P) P^-1 S n, S the limb's skin matrix (the limb's normal matrix after its own skinning).
// One 3 x 3 inverse a vertex. compactPiece is the piece's bone (the same numbers as lookPiece, which only the look rig reads).
export const NORMALS = true;
const NORMALS_PARS = 'attribute float compactPiece;\n';
const NORMALS_MAIN = `
#if defined( COMPACT_NORMALS ) && defined( USE_SKINNING )
	{
	mat3 compactInv = inverse( mat3( bindMatrixInverse * getBoneMatrix( compactPiece ) * bindMatrix ) );
	objectNormal = transpose( compactInv ) * ( compactInv * objectNormal );
	}
#endif
`;
function compactNormals(shader) {
  if (!shader.vertexShader.includes('#include <skinnormal_vertex>')) return;
  shader.vertexShader = NORMALS_PARS + shader.vertexShader.replace('#include <skinnormal_vertex>', '#include <skinnormal_vertex>' + NORMALS_MAIN);
}

// figures painted alike share their atlas and their materials; every figure's shadow mesh shares its material
const shared = new Map(), shadowMats = new Map();
function shadowMaterial(key) {
  if (!shadowMats.has(key)) { const [side, ss] = key.split('|'); const m = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false, depthFunc: T.NeverDepth, side: +side }); if (ss !== '') m.shadowSide = +ss; m.name = 'compact shadow'; m.userData.compactShadow = true; shadowMats.set(key, m); }
  return shadowMats.get(key);
}

// ------------------------------------------------------------------ the call
/**
 * Draw the figure in a few calls (see the top of the file). Returns its handle, also kept as fig.userData.compact:
 *   { on, pieces, left: [{ mesh, why }], drawsBefore, draws, shadowDraws, materials, atlas: { width, height, cells },
 *     meshes, shadow, set(on), sync(), dispose() }
 * or null when the page does not ask for it (compactEnabled) or nothing of the figure can be taken.
 *   rig      the film's look rig, when it has already seen the figure (rig.prepare is called on the new meshes)
 *   keep     mesh => true for a piece to leave as it is (one whose material or geometry the film changes while it plays)
 *   props    what the hands hold and the body wears (fig.props): true (all of it that can be taken, the default),
 *            false (none), ['shield', 'helmet'], or (name, object) => true. A prop that leaves the figure (dropped,
 *            handed over) is drawn by its own mesh again while it is away; a piece whose picture or shape the film
 *            changes while it plays is given back to its own mesh for good the frame it changes (handle.gone)
 *   share    false: this figure's atlas and materials are its own
 *   force    true: whatever the page says
 *   normals  false: the normals as three.js skins them (the drawing as it was first made: unevenly scaled pieces,
 *            a breathing chest among them, are shaded a degree or so off their own meshes)
 *   skipHidden  true: a piece that is hidden (or out of the figure, or given back to its own mesh) has no run of its own
 *            in the compact mesh: its draws stop when it is hidden and come back when it is shown (the runs are laid out
 *            again on the frame its state changes). Without it (the default) a hidden piece's runs are drawn with no
 *            area, as before: a shield that breaks and is hidden for good still costs its draws. The picture is the same.
 */
export function compactFigure(fig, { rig = null, keep = null, props = true, share = true, force = false, normals = NORMALS, skipHidden = false } = {}) {
  if (!fig?.isObject3D) return null;
  if (fig.userData.compact) return fig.userData.compact;
  if (!force && !compactEnabled()) return null;
  fig.updateWorldMatrix(true, true);
  const plan = compactPlan(fig, { keep, props }), left = plan.left;
  const read = new Map(), pixels = image => { if (!read.has(image)) read.set(image, pixelsOf(image)); return read.get(image); };
  // a picture that cannot be read (not loaded yet, or one the browser will not hand back) keeps its piece as it is
  const take = plan.take.filter(o => { const ok = [].concat(o.material).every(m => !m || ((!m.map || pixels(m.map.image)) && (!m.emissiveMap || pixels(m.emissiveMap.image)))); if (!ok) left.push({ mesh: o, why: 'a picture that cannot be read' }); return ok; });
  if (!take.length) return null;

  // ---- the faces: one cell a material, one class a kind of surface
  const cellOf = new Map(), cells = [], want = new Map(); // material -> cell; base key -> Map(glow strength | null -> [materials])
  const filters = new Map();   // base key -> the filters its pictured faces use
  for (const o of take) for (const m of [].concat(o.material)) if (m) { const k = surfaceKey(m, o), f = filterOf(m); if (!filters.has(k)) filters.set(k, new Set()); if (f !== '?') filters.get(k).add(f); }
  const keyOf = (m, o) => { const k = surfaceKey(m, o), f = filterOf(m), has = filters.get(k); return `${k}|${f !== '?' ? f : has?.has('L') || !has?.size ? 'L' : 'N'}`; };
  for (const o of take) {
    const mats = Array.isArray(o.material) ? o.material : [o.material], used = Array.isArray(o.material) ? [...new Set(o.geometry.groups.map(g => g.materialIndex))] : [0];
    for (const i of used) {
      const m = mats[i], key = keyOf(m, o), g = glows(m) ? m.emissiveIntensity : null;
      if (!want.has(key)) want.set(key, new Map()); const by = want.get(key); if (!by.has(g)) by.set(g, { rep: m, mesh: o });
      if (cellOf.has(m)) continue;
      const src = m.map ?? m.emissiveMap ?? null, img = src ? pixels(src.image) : null;
      const cell = { m, w: img ? img.width : ATLAS.plain, h: img ? img.height : ATLAS.plain, plain: !img, flipY: src ? src.flipY !== false : false };
      cellOf.set(m, cell); cells.push(cell);
    }
  }
  // classes: every glow strength of a kind is a material; faces that do not glow join the kind's first
  const classes = [], classOf = (m, o) => { const by = want.get(keyOf(m, o)), g = glows(m) ? m.emissiveIntensity : null; return by.get(g)?.cls ?? [...by.values()].find(c => c.cls !== undefined).cls; };
  for (const [key, by] of want) {
    const lit = [...by.entries()].filter(([g]) => g !== null);
    for (const [g, c] of lit.length ? lit : [...by.entries()]) { c.cls = classes.length; classes.push({ key, glow: g, rep: c.rep, sky: skyOf(c.rep, c.mesh), nearest: key.endsWith('|N') }); }
  }
  const { width: W, height: H } = packCells(cells);

  // ---- the pictures (colour, and the glow when any face has one)
  const anyGlow = cells.some(c => glows(c.m));
  const painter = (kind) => cells.map(c => {
    const m = c.m, tex = kind === 'map' ? m.map : m.emissiveMap, img = tex ? pixels(tex.image) : null, tint = kind === 'map' ? m.color : m.emissive;
    const on = kind === 'map' || glows(m), white = tint.r === 1 && tint.g === 1 && tint.b === 1, flip = !!tex && (tex.flipY !== false) !== c.flipY;
    const flat = [encode(tint.r), encode(tint.g), encode(tint.b)];
    return { x: c.x, y: c.y, w: c.w, h: c.h, pixel(px, py, out) {
      if (!on) { out[0] = out[1] = out[2] = 0; return; }
      if (!img) { out[0] = flat[0]; out[1] = flat[1]; out[2] = flat[2]; return; }
      const sx = Math.min(img.width - 1, Math.floor((px + .5) * img.width / c.w)), ry = flip ? c.h - 1 - py : py, sy = Math.min(img.height - 1, Math.floor((ry + .5) * img.height / c.h)), i = (sy * img.width + sx) * 4, d = img.data;
      if (white) { out[0] = d[i]; out[1] = d[i + 1]; out[2] = d[i + 2]; } else { out[0] = encode(LIN[d[i]] * tint.r); out[1] = encode(LIN[d[i + 1]] * tint.g); out[2] = encode(LIN[d[i + 2]] * tint.b); }
    } };
  });
  const mapData = paintAtlas(painter('map'), W, H), glowData = anyGlow ? paintAtlas(painter('emissive'), W, H) : null;
  const tag = share ? `${hashBytes(mapData)}|${glowData ? hashBytes(glowData) : ''}|${classes.map(c => `${c.key}#${c.glow}`).join(';')}|${normals ? 'n' : ''}` : null;
  let look = tag ? shared.get(tag) : null;
  if (!look) {
    const map = atlasTexture(mipLevels(mapData, W, H)), glow = glowData ? atlasTexture(mipLevels(glowData, W, H)) : null;
    const nearest = (t, data) => { const n = new T.DataTexture(data, W, H, T.RGBAFormat, T.UnsignedByteType); n.magFilter = n.minFilter = T.NearestFilter; n.generateMipmaps = false; n.colorSpace = T.SRGBColorSpace; n.flipY = false; n.unpackAlignment = 1; n.needsUpdate = true; n.name = 'compact atlas (nearest)'; return n; };
    const anyNear = classes.some(c => c.nearest), mapN = anyNear ? nearest(map, mapData) : null, glowN = anyNear && glowData ? nearest(glow, glowData) : null;
    const materials = classes.map((c, i) => {
      const m = c.rep.clone(); m.name = `compact ${i}`; m.map = c.nearest ? mapN : map; m.color.set(0xffffff);
      if (c.glow !== null) { m.emissiveMap = c.nearest ? glowN : glow; m.emissive.set(0xffffff); m.emissiveIntensity = c.glow; } else { m.emissiveMap = null; m.emissive.set(0x000000); }
      m.userData = { ...m.userData, compact: true, compactSky: c.sky, compactOffset: [c.rep.polygonOffset, c.rep.polygonOffsetFactor, c.rep.polygonOffsetUnits] }; delete m.userData.lookShade;
      m.defines = { ...(m.defines ?? {}), LOOK_PIECES: '', ...(normals ? { COMPACT_NORMALS: '' } : {}) }; if (normals) m.onBeforeCompile = compactNormals; m.needsUpdate = true;
      return m;
    });
    look = { map, glow, mapN, glowN, materials, users: 0 }; if (tag) shared.set(tag, look);
  }
  look.users++;

  // ---- the vertices: every piece in its own frame, bound to itself
  const bones = [], inverses = [], boneOf = new Map(), ID = new T.Matrix4();
  const carrier = o => { if (!boneOf.has(o)) { boneOf.set(o, bones.length); bones.push(o); inverses.push(new T.Matrix4()); } return boneOf.get(o); };
  const P = [], N = [], UV = [], SI = [], SW = [], LB = [], LH = [], LP = [], pieces = [], chunks = [];
  const figInv = new T.Matrix4().copy(fig.matrixWorld).invert(), L = new T.Matrix4(), n3 = new T.Matrix3(), v = new T.Vector3(), box = new T.Box3(), mid = new T.Vector3(), half = new T.Vector3();
  let drawsBefore = 0;
  for (const o of take) {
    const g = o.geometry, pos = g.attributes.position, nor = g.attributes.normal, uv = g.attributes.uv, index = g.index, mats = Array.isArray(o.material) ? o.material : [o.material];
    const groups = Array.isArray(o.material) ? g.groups : [{ start: 0, count: index ? index.count : pos.count, materialIndex: 0 }];
    drawsBefore += groups.length;
    const own = carrier(o), piece = { mesh: o, bones: [own], cast: o.castShadow === true, receive: o.receiveShadow !== false, step: stepOf(o), chunks: [], state: SHOWN, mask: undefined,
      // what the atlas was made from: when the film changes any of it, the piece is its own mesh's again
      was: { geometry: g, position: pos, shape: pos.version, material: o.material, looks: mats.filter(Boolean).map(m => ({ m, map: m.map, mapV: m.map ? m.map.version : 0, glow: m.emissiveMap, glowV: m.emissiveMap ? m.emissiveMap.version : 0, r: m.color.r, g: m.color.g, b: m.color.b, er: m.emissive.r, eg: m.emissive.g, eb: m.emissive.b, ei: m.emissiveIntensity, vis: m.visible })) } };
    let map = null, si = null, sw = null;
    if (o.isSkinnedMesh) { // its bones, each with the inverse that takes the limb's own vertices to it whatever the pose
      map = o.skeleton.bones.map((b, i) => { bones.push(b); inverses.push(new T.Matrix4().multiplyMatrices(o.skeleton.boneInverses[i], o.bindMatrix)); piece.bones.push(bones.length - 1); return bones.length - 1; });
      si = g.attributes.skinIndex; sw = g.attributes.skinWeight;
    }
    // a mirrored piece turns its triangles; a piece scaled unevenly keeps its normals true (with exact normals the shader
    // turns them by the piece's own frame every frame; without, they are corrected once here, for the scale at the call)
    L.multiplyMatrices(figInv, o.matrixWorld); const flip = !o.isSkinnedMesh && L.determinant() < 0;
    let fixN = null;
    if (!o.isSkinnedMesh && !normals) { const e = L.elements, sx = Math.hypot(e[0], e[1], e[2]), sy = Math.hypot(e[4], e[5], e[6]), sz = Math.hypot(e[8], e[9], e[10]); if (Math.abs(sx - sy) > .03 * sx || Math.abs(sx - sz) > .03 * sx) { n3.setFromMatrix4(L); fixN = new T.Matrix3().copy(n3).transpose().multiply(n3).invert(); } }
    if (!g.boundingBox) g.computeBoundingBox(); box.copy(g.boundingBox); box.getCenter(mid); box.getSize(half).multiplyScalar(.5);
    for (const gr of groups) {
      const m = mats[gr.materialIndex]; if (!m) continue;
      const cell = cellOf.get(m), cls = classOf(m, o), seen = new Map();
      let chunk = piece.chunks.find(c => c.cls === cls); if (!chunk) { chunk = { piece, cls, indices: [] }; piece.chunks.push(chunk); chunks.push(chunk); }
      const end = Math.min(gr.start + gr.count, index ? index.count : pos.count), tri = [];
      for (let i = gr.start; i < end; i++) {
        const vi = index ? index.getX(i) : i; let ni = seen.get(vi);
        if (ni === undefined) {
          ni = P.length / 3; seen.set(vi, ni);
          P.push(pos.getX(vi), pos.getY(vi), pos.getZ(vi));
          v.set(nor.getX(vi), nor.getY(vi), nor.getZ(vi)); if (fixN) v.applyMatrix3(fixN).normalize(); N.push(v.x, v.y, v.z);
          const u = uv ? Math.min(1, Math.max(0, uv.getX(vi))) : .5, w = uv ? Math.min(1, Math.max(0, uv.getY(vi))) : .5;
          if (cell.plain) UV.push((cell.x + cell.w / 2) / W, (cell.y + cell.h / 2) / H); else UV.push((cell.x + u * cell.w) / W, (cell.y + (cell.flipY ? 1 - w : w) * cell.h) / H);
          if (map) { SI.push(map[si.getX(vi)], map[si.getY(vi)], map[si.getZ(vi)], map[si.getW(vi)]); SW.push(sw.getX(vi), sw.getY(vi), sw.getZ(vi), sw.getW(vi)); } else { SI.push(own, 0, 0, 0); SW.push(1, 0, 0, 0); }
          LB.push(half.x > 1e-6 ? (pos.getX(vi) - mid.x) / half.x : 0, half.y > 1e-6 ? (pos.getY(vi) - mid.y) / half.y : 0, half.z > 1e-6 ? (pos.getZ(vi) - mid.z) / half.z : 0); LH.push(half.x, half.y, half.z); LP.push(own);
        }
        tri.push(ni); if (tri.length === 3) { if (flip) chunk.indices.push(tri[0], tri[2], tri[1]); else chunk.indices.push(tri[0], tri[1], tri[2]); tri.length = 0; }
      }
    }
    pieces.push(piece);
  }
  const attrs = { position: new T.Float32BufferAttribute(P, 3), normal: new T.Float32BufferAttribute(N, 3), uv: new T.Float32BufferAttribute(UV, 2), skinIndex: new T.Uint16BufferAttribute(SI, 4), skinWeight: new T.Float32BufferAttribute(SW, 4),
    lookBox: new T.Float32BufferAttribute(LB, 3), lookHalf: new T.Float32BufferAttribute(LH, 3), lookPiece: new T.Float32BufferAttribute(LP, 1) };
  if (normals) attrs.compactPiece = attrs.lookPiece;   // (one buffer, read under two names)
  const skeleton = new T.Skeleton(bones, inverses);
  // a hidden piece is not drawn: its bones collapse its vertices to a point
  // The bones are handed to the shader in the FIGURE's own space, worked out here in double precision, not in the world's:
  // the shader has 32 bits, and a figure 1.5-3 km from the world's origin (every place of an episode has its own corner of
  // the map) was rounded by 0.07-0.5 mm, differently for each piece and each frame. Flush layers changed places with that,
  // whatever their depth step (2 microns at 2 m): the collar that flickered in episode 9, clip 4 (the user, 2026-12-23).
  const toFig = new T.Matrix4(), rel = new T.Matrix4();
  skeleton.update = function () {
    if (handle.on) follow(); const bm = this.boneMatrices; toFig.copy(meshes[0].matrixWorld).invert();
    for (let i = 0; i < this.bones.length; i++) rel.multiplyMatrices(toFig, this.bones[i].matrixWorld).multiply(this.boneInverses[i]).toArray(bm, i * 16);
    if (this.boneTexture) this.boneTexture.needsUpdate = true; for (const p of pieces) if (p.state !== SHOWN) for (const b of p.bones) bm.fill(0, b * 16, b * 16 + 16); };
  const emptyBox = new T.Box3(), noSphere = new T.Sphere(new T.Vector3(), -1);
  const meshOf = (materials, name) => {
    const geo = new T.BufferGeometry(); for (const [k, a] of Object.entries(attrs)) if (k.startsWith('look') || k === 'compactPiece' ? name !== 'compact shadow' : true) geo.setAttribute(k, a);
    geo.boundingBox = emptyBox.clone(); geo.boundingSphere = noSphere.clone();   // nothing that measures a figure by its meshes' boxes counts this one: the pieces are still there
    const mesh = new T.SkinnedMesh(geo, materials); mesh.name = name; mesh.userData.compactMesh = true; mesh.frustumCulled = false;
    mesh.bindMode = T.DetachedBindMode; mesh.bind(skeleton, ID); mesh.boundingBox = emptyBox.clone(); mesh.boundingSphere = noSphere.clone();
    mesh.computeBoundingBox = function () { this.boundingBox ??= new T.Box3(); this.boundingBox.makeEmpty(); }; mesh.computeBoundingSphere = function () { this.boundingSphere ??= new T.Sphere(); this.boundingSphere.radius = -1; };
    mesh.raycast = () => {};
    return mesh;
  };
  // the picture: one mesh for the pieces that take shadows and one for those that do not (there are seldom any)
  const meshes = [];
  for (const receive of [true, false]) {
    if (!pieces.some(p => p.receive === receive)) continue;
    const mesh = meshOf(look.materials, receive ? 'compact' : 'compact (no shadow on it)'); mesh.castShadow = false; mesh.receiveShadow = receive; mesh.userData.receive = receive;
    mesh.onBeforeRender = function (renderer, scene, camera, geometry, material, group) {
      if (!material.userData?.compact || !group) return;        // a depth or an override pass
      const [po, pf, pu] = material.userData.compactOffset, k = group.step;
      if (k) { material.polygonOffset = true; material.polygonOffsetFactor = Math.min(pf || 0, -1) + DEPTH_STEP.factor * k; material.polygonOffsetUnits = (po ? pu : 0) + DEPTH_STEP.units * k; }
      else { material.polygonOffset = po; material.polygonOffsetFactor = pf; material.polygonOffsetUnits = pu; }
      const sky = material.userData.compactSky;
      if (sky != null) { const env = scene.environment ?? null; if (material.envMap !== env) { const swap = (material.envMap == null) !== (env == null); material.envMap = env; if (swap) material.needsUpdate = true; } material.envMapIntensity = sky; }
    };
    meshes.push(mesh);
  }
  // the shadow: the pieces that cast one, in one draw for each side the materials are drawn from
  let shadow = null;
  if (pieces.some(p => p.cast)) {
    const sides = [...new Set(classes.map(c => `${c.rep.side}|${c.rep.shadowSide ?? ''}`))];
    const mats = sides.map(shadowMaterial);
    shadow = meshOf(mats, 'compact shadow'); shadow.castShadow = true; shadow.receiveShadow = false;
    const idx = []; shadow.geometry.clearGroups();
    sides.forEach((s, si) => { const start = idx.length; for (const c of chunks) if (c.piece.cast && `${classes[c.cls].rep.side}|${classes[c.cls].rep.shadowSide ?? ''}` === s) for (const i of c.indices) idx.push(i); if (idx.length > start) shadow.geometry.addGroup(start, idx.length - start, si); });
    shadow.geometry.setIndex(idx);
  }
  /** The picture's triangles in runs of one material and one depth step (skipHidden: of the pieces that are shown). */
  function group() {
    for (const mesh of meshes) {
      const all = chunks.filter(c => c.piece.receive === mesh.userData.receive), mine = (skipHidden ? all.filter(c => c.piece.state === SHOWN) : all).sort((a, b) => a.cls - b.cls || a.piece.step - b.piece.step);
      const total = mine.reduce((n, c) => n + c.indices.length, 0), room = skipHidden ? all.reduce((n, c) => n + c.indices.length, 0) : total, geo = mesh.geometry;
      // (skipHidden: the index has room for every piece, made once, so that a run laid out again is written into the same buffer)
      let arr = geo.index?.array; if (!arr || arr.length !== room) { arr = new (P.length / 3 > 65535 ? Uint32Array : Uint16Array)(room); geo.setIndex(new T.BufferAttribute(arr, 1)); }
      geo.clearGroups(); let at = 0, run = null;
      for (const c of mine) { if (!run || run.materialIndex !== c.cls || run.step !== c.piece.step) { geo.addGroup(at, 0, c.cls); run = geo.groups[geo.groups.length - 1]; run.step = c.piece.step; } arr.set(c.indices, at); at += c.indices.length; run.count += c.indices.length; }
      geo.index.needsUpdate = true;
    }
  }
  group();
  const hide = p => { if (p.mask === undefined) { p.mask = p.mesh.layers.mask; p.mesh.layers.set(COMPACT_LAYER); } }, give = p => { if (p.mask !== undefined) { p.mesh.layers.mask = p.mask; p.mask = undefined; } };
  const changed = p => {
    const o = p.mesh, w = p.was; if (o.geometry !== w.geometry || o.geometry.attributes.position !== w.position || w.position.version !== w.shape || o.material !== w.material) return true;
    const L = w.looks;
    for (let i = 0; i < L.length; i++) {
      const k = L[i], m = k.m;
      if (m.map !== k.map || m.emissiveMap !== k.glow || m.emissiveIntensity !== k.ei || m.visible !== k.vis) return true;
      if ((k.map !== null && k.map.version !== k.mapV) || (k.glow !== null && k.glow.version !== k.glowV)) return true;
      const c = m.color, e = m.emissive; if (c.r !== k.r || c.g !== k.g || c.b !== k.b || e.r !== k.er || e.g !== k.eg || e.b !== k.eb) return true;
    }
    return false;
  };
  /** Follow the film, once a drawn frame, when the renderer reaches the compact mesh (the figure's first child: its
   *  pieces come after it): a piece hidden, shown, taken out of the figure or put back, and a piece whose picture or
   *  shape changed (given back to its own mesh, which is drawn in this same frame). */
  function follow() {
    let regroup = false;
    for (const p of pieces) {
      if (p.state === GONE) continue;
      if (changed(p)) { p.state = GONE; give(p); handle.gone.push(p.mesh); regroup = true; if (typeof console !== 'undefined') console.info(`[compact] ${fig.name}: "${p.mesh.name || p.mesh.parent?.name || 'a piece'}" changes while the film plays: it is drawn by its own mesh from here on`); continue; }
      const st = stateUnder(p.mesh, fig); if (st === OUT) give(p); else hide(p);
      if ((st === SHOWN) !== (p.state === SHOWN)) regroup = true;
      p.state = st;
    }
    if (regroup && skipHidden) group();
  }
  /** A depth step that outfitLayers changed since the last frame: read whenever the figure's matrices are updated
   *  (before the frame is drawn, so the new runs of triangles are the ones drawn). */
  function sync() {
    let regroup = false;
    for (const p of pieces) { if (p.state === GONE) continue; const s = stepOf(p.mesh); if (s !== p.step) { p.step = s; regroup = true; } }
    if (regroup) group(); return regroup;
  }
  const first = meshes[0], update = first.updateMatrixWorld;
  first.updateMatrixWorld = function (force) { if (handle.on) sync(); update.call(this, force); };
  // a ray at the figure meets its own pieces, as before
  first.raycast = (raycaster, hits) => { if (handle.on) for (const p of pieces) if (p.mask !== undefined && stateUnder(p.mesh, fig) === SHOWN) p.mesh.raycast(raycaster, hits); };

  const handle = {
    fig, on: false, pieces: pieces.length, left, gone: [], drawsBefore, materials: look.materials.length, atlas: { width: W, height: H, cells: cells.length, shared: look.users > 1 }, meshes, shadow, vertices: P.length / 3, bones: bones.length,
    get draws() { return meshes.reduce((n, m) => n + m.geometry.groups.length, 0) + (shadow ? shadow.geometry.groups.length : 0); },
    get shadowDraws() { return shadow ? shadow.geometry.groups.length : 0; },
    /** compact (true) or the figure's own pieces (false) */
    set(on) {
      if (on === handle.on) return handle;
      handle.on = on;
      for (const p of pieces) { if (on && p.state !== GONE && p.state !== OUT) hide(p); else give(p); }
      for (const m of meshes) m.visible = on; if (shadow) shadow.visible = on;
      if (on) { follow(); sync(); } return handle;
    },
    sync, follow,
    dispose() { handle.set(false); for (const m of [...meshes, shadow]) if (m) { m.removeFromParent(); m.geometry.dispose(); } skeleton.dispose(); handles.delete(handle); delete fig.userData.compact;
      if (--look.users <= 0) { look.map.dispose(); look.glow?.dispose(); look.mapN?.dispose(); look.glowN?.dispose(); for (const m of look.materials) m.dispose(); if (tag) shared.delete(tag); } },
  };
  // first among the figure's children: the renderer reaches the compact mesh, and follow(), before the pieces
  for (const m of [...meshes, shadow].reverse()) if (m) { fig.add(m); fig.children.splice(fig.children.indexOf(m), 1); fig.children.unshift(m); }
  handle.set(true); handles.add(handle);
  Object.defineProperty(fig.userData, 'compact', { value: handle, enumerable: false, configurable: true, writable: true }); // (not copied by a clone of the figure's userData)
  rig?.prepare?.([...meshes]);
  return handle;
}
/** compactFigure for each figure of a cast; returns { figures, drawsBefore, draws, materials } over those it took. */
export function compactCast(cast, opts = {}) {
  // every film passes here once, with its figures dressed: the one place where flush layers are put in order, for the
  // Theater and the export alike (compactFigure itself does nothing in an export)
  for (const fig of [].concat(cast)) if (fig?.isObject3D && !fig.userData.compact) settleLayers(fig);
  const out = { figures: 0, drawsBefore: 0, draws: 0, materials: new Set(), left: 0 };
  for (const fig of [].concat(cast)) { const h = compactFigure(fig, opts); if (!h) continue; out.figures++; out.drawsBefore += h.drawsBefore; out.draws += h.draws; for (const m of h.meshes[0].material) out.materials.add(m); out.left += h.left.length; }
  if (out.figures && typeof console !== 'undefined') console.info(`[compact] ${out.figures} figures: ${out.drawsBefore} draws -> ${out.draws}, ${out.materials.size} materials; ${out.left} meshes left as they were`);
  return { ...out, materials: out.materials.size };
}

// ------------------------------------------------------------------ what a frame draws (check-theater-draws.mjs)
/**
 * The draw-call budget of a shot in Theater Mode (film/guides/THEATER_MODE.md, "Keeping the frame rate"), from what
 * was measured on an Iris Xe laptop on 2026-11-27: a Cinema frame with nothing in it is about 24 ms of GPU, a draw with
 * a material of its own about 18 microseconds of CPU, and 33 ms is 30 frames a second.
 *   frame    draw calls of a whole frame, every pass (a rank of thirteen compact figures: 590; as built: 3,400)
 *   figure   draws one figure takes in the picture (compact, with an acting face: 30-55; as built: 170-300)
 */
export const DRAW_BUDGET = { frame: 700, figure: 60 };
