// A host of thousands made of the game's own illagers: the pillager's and the vindicator's boxes and sheets (src/mobs.js by
// way of episode-2/cast.js GAME_MOBS), each man a copy whose head, arms, legs and trunk move in the vertex shader, so eight
// thousand men that breathe, shift, turn their heads, shake their weapons and march are four draw calls.
//   const host = await createHost(scene, { ground: 3 });
//   host.add({ x, z, yaw, kind: 0 pillager | 1 vindicator, act: 0 stands | 1 shakes his weapon | 2 marches, k: 0..1, tall })
//   host.bake(); host.draw(t, camera, { near: 70, skip: (m) => false })
// Men beyond `near` are drawn with fewer triangles (no weapon grip, no hidden faces). A man never leaves the host.
import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { GAME_MOBS, gamePixels } from './broken-blocks/episode-2/cast.js';
import { rngOf } from './cineCatapultOpusBreak.js';

const PX = 1 / 16;
/** A box of a mob on its 64 x 64 sheet, in vanilla's layout; part: which joint moves it (0 trunk, 1 head, 2 right arm, 3 left arm, 4 right leg, 5 left leg). */
function mobBox([u, v, w, h, d], at, part, pivot, { grow = 0, skip = [], sheet = 64 } = {}) {
  const g = new T.BoxGeometry(w * PX + grow, h * PX + grow, d * PX + grow), uv = g.attributes.uv; // groups: +x -x +y -y +z -z; front is -z
  const R = [[u, v + d, d, h], [u + d + w, v + d, d, h], [u + d, v, w, d], [u + d + w, v, w, d], [u + 2 * d + w, v + d, w, h], [u + d, v + d, w, h]], e = .04;
  for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) { const k = f * 4 + i, [x, y, rw, rh] = R[f]; uv.setXY(k, (x + e + uv.getX(k) * (rw - 2 * e)) / sheet, 1 - (y + e + (1 - uv.getY(k)) * (rh - 2 * e)) / sheet); }
  const idx = []; for (let f = 0; f < 6; f++) if (!skip.includes(f)) for (let i = 0; i < 6; i++) idx.push(g.index.array[f * 6 + i]); g.setIndex(idx); g.clearGroups();
  return tag(g.translate(...at), part, pivot);
}
function tag(g, part, pivot) { const n = g.attributes.position.count, a = new Float32Array(n * 4); for (let i = 0; i < n; i++) a.set([part, ...pivot], i * 4); g.setAttribute('aPart', new T.BufferAttribute(a, 4)); return g; }
/** A flat item held in the right fist, as the game draws an item: a thin card on both sides, its texture in the sheet's free corner. */
function mobGeometry(M, far, item) {
  const a = 22 * PX, L = []; // the game's biped: legs 12, body 12, head 10 (an illager's) pixels
  L.push(mobBox(M.head, [0, 24 * PX + 5 * PX, 0], 1, [0, 24 * PX, 0], { skip: far ? [3] : [] })); if (!far) L.push(mobBox(M.nose, [0, 24 * PX + 1.8 * PX, -5 * PX], 1, [0, 24 * PX, 0]));
  L.push(mobBox(M.body, [0, 18 * PX, 0], 0, [0, 12 * PX, 0], { skip: far ? [2, 3] : [3] }));
  for (const s of [1, -1]) { L.push(mobBox(M.arm, [s * 6 * PX, 18 * PX, 0], s > 0 ? 2 : 3, [s * 5 * PX, a, 0], { grow: .004, skip: far ? [s > 0 ? 1 : 0] : [] })); L.push(mobBox(M.leg, [s * 2 * PX, 6 * PX, 0], s > 0 ? 4 : 5, [s * 2 * PX, 12 * PX, 0], { skip: far ? [2, 3] : [2] })); }
  if (item) L.push(item(far));
  return mergeGeometries(L.map(g => { const n = g.index ? g.toNonIndexed() : g; return n; }), false);
}
const itemCard = ({ size, at, rot, uv }) => far => { const w = size, g = new T.PlaneGeometry(w, w), b = g.clone().rotateY(Math.PI); const fix = q => { const t = q.attributes.uv; for (let i = 0; i < t.count; i++) t.setXY(i, uv[0] + t.getX(i) * uv[2], uv[1] + t.getY(i) * uv[3]); return q; };
  const back = fix(b); { const t = back.attributes.uv; for (let i = 0; i < t.count; i++) t.setX(i, 2 * uv[0] + uv[2] - t.getX(i)); }
  const m = mergeGeometries([fix(g), back], false); m.rotateY(Math.PI / 2).rotateX(rot).translate(...at); return tag(m, 2, [5 * PX, 22 * PX, 0]); };

const HEAD = `
attribute vec4 aPart; attribute vec4 iAt; attribute vec4 iHow; uniform float uT; // iAt: x z yaw tall; iHow: act k seed tint
varying float vTint;
mat3 rx(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);} mat3 ry(float a){float c=cos(a),s=sin(a);return mat3(c,0.,-s,0.,1.,0.,s,0.,c);} mat3 rz(float a){float c=cos(a),s=sin(a);return mat3(c,s,0.,-s,c,0.,0.,0.,1.);}
mat3 gJ; vec3 gP; float gY; vec3 gOff;
void joint(){
  float s = iHow.z * 6.283, k = iHow.y, act = iHow.x, w = uT * (1.1 + .5 * fract(iHow.z * 7.13)) + s, shift = sin(uT * .45 + s * 3.);
  float march = act > 1.5 ? 1. : 0., ph = uT * 6.6 + s * .12, shake = act > .5 && act < 1.5 ? 1. : 0., b = shake * k;
  float up = b * (.62 + .38 * sin(uT * (5.2 + 2.2 * fract(iHow.z * 3.7)) + s * 5.));
  gJ = mat3(1.); gP = aPart.yzw; int p = int(aPart.x + .5);
  if (p == 1) gJ = ry(.5 * sin(uT * .33 + s * 2.) * (1. - .6 * b) ) * rx(.1 * sin(w * .7) + .16 * b);
  else if (p == 2) gJ = rx(mix(.95 + .05 * sin(w), 2.75, up) + march * .12 * sin(ph)) * rz(.05 + .18 * b);
  else if (p == 3) gJ = rx(mix(.55 + .05 * sin(w + 1.), 1.5 + .5 * sin(uT * 4. + s), b * step(.5, fract(iHow.z * 11.))) - march * .5 * sin(ph)) * rz(-.08 - .2 * b);
  else if (p == 4) gJ = rx(march * .52 * sin(ph) + .03 * shift); else if (p == 5) gJ = rx(-march * .52 * sin(ph) - .03 * shift);
  if (p < 4) gJ = (rz(.022 * shift) * rx(-.05 * b * sin(uT * 6. + s) - .012 * sin(w))) * gJ;
  gOff = vec3(p < 4 ? .012 * shift : 0., (p < 4 ? .006 * sin(w) : 0.) + march * .03 * abs(cos(ph)) + b * .05 * max(0., sin(uT * 5.6 + s * 5.)), 0.);
}`;
const BODY = `
  vec3 transformed = gJ * (position - gP) + gP + gOff; { float c = cos(iAt.z), s = sin(iAt.z); transformed *= iAt.w; transformed = vec3(c * transformed.x + s * transformed.z, transformed.y, -s * transformed.x + c * transformed.z); }
  transformed.xz += iAt.xy; vTint = iHow.w;`;
const NORM = `joint(); vec3 objectNormal = gJ * vec3(normal); { float c = cos(iAt.z), s = sin(iAt.z); objectNormal = vec3(c * objectNormal.x + s * objectNormal.z, objectNormal.y, -s * objectNormal.x + c * objectNormal.z); }`;

export async function createHost(scene, { ground = 3, max = 9000, items = {}, sheets = ['pillager', 'vindicator'], seed = 5 } = {}) {
  const kinds = [], uT = { value: 0 }, load = src => new Promise(ok => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
  for (const name of sheets) {
    const M = GAME_MOBS[name], px = await gamePixels(M.sheet), S = 256, c = document.createElement('canvas'); c.width = S; c.height = S * 2; const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    if (px) { const s = document.createElement('canvas'); s.width = px.width; s.height = px.height; s.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(px.data), px.width, px.height), 0, 0); g.drawImage(s, 0, 0, S, S * px.height / px.width); }
    const it = items[name], im = it && await load(it.src); if (im) g.drawImage(im, 0, S, S, S); // the item under the sheet
    const tex = new T.CanvasTexture(c); Object.assign(tex, { magFilter: T.NearestFilter, minFilter: T.LinearMipmapLinearFilter, colorSpace: T.SRGBColorSpace, anisotropy: 2 });
    const geos = [false, true].map(far => { const geo = mobGeometry(M, far, null), u = geo.attributes.uv; for (let i = 0; i < u.count; i++) u.setY(i, .5 + u.getY(i) * .5 * 1); return geo; });
    if (im) for (const k of [0, 1]) geos[k] = mergeGeometries([geos[k], itemCard({ size: it.size ?? .95, at: it.at ?? [6 * PX, 11.5 * PX, -.12], rot: it.rot ?? -.6, uv: [0, 0, 1, .5] })().toNonIndexed()], false);
    const mat = new T.MeshLambertMaterial({ map: tex, alphaTest: .5 }), dep = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: tex, alphaTest: .5 });
    for (const m of [mat, dep]) { m.onBeforeCompile = sh => { sh.uniforms.uT = uT; sh.vertexShader = HEAD + '\n' + sh.vertexShader.replace('#include <beginnormal_vertex>', NORM).replace('#include <begin_vertex>', (m === dep ? 'joint();' : '') + BODY); if (m === mat) sh.fragmentShader = 'varying float vTint;\n' + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb *= vTint;'); }; m.customProgramCacheKey = () => 'catapult-opus-host' + (m === dep ? 'D' : 'L'); }
    const lods = geos.map((geo, far) => { const ig = new T.InstancedBufferGeometry(); for (const k of Object.keys(geo.attributes)) ig.setAttribute(k, geo.attributes[k]); const at = new T.InstancedBufferAttribute(new Float32Array(max * 4), 4), how = new T.InstancedBufferAttribute(new Float32Array(max * 4), 4); at.setUsage(T.DynamicDrawUsage); how.setUsage(T.DynamicDrawUsage); ig.setAttribute('iAt', at); ig.setAttribute('iHow', how); ig.instanceCount = 0;
      const mesh = new T.Mesh(ig, mat); mesh.customDepthMaterial = dep; mesh.position.y = ground; mesh.frustumCulled = false; mesh.castShadow = !far; mesh.receiveShadow = !far; mesh.name = `host ${name}${far ? ' far' : ''}`; mesh.userData.crowd = 'man'; scene.add(mesh); return { mesh, ig, at, how, n: 0 }; });
    kinds.push(lods);
  }
  // the dark under every man's feet: far ranks stand on the ground, not on nothing
  const blob = new T.InstancedMesh(new T.CircleGeometry(.42, 8).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0x1a1612, transparent: true, opacity: .34, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), max); blob.frustumCulled = false; blob.name = 'host contact shade'; blob.renderOrder = 1; scene.add(blob);
  const men = [], rnd = rngOf(seed), fr = new T.Frustum(), pm = new T.Matrix4(), sph = new T.Sphere(new T.Vector3(), 1.6), m4 = new T.Matrix4();
  return { men, kinds, uT, blob,
    add(m) { men.push({ kind: 0, act: 0, k: 1, tall: .92 + .14 * rnd(), seed: rnd(), tint: .82 + .3 * rnd(), yaw: 0, ...m }); return men.length - 1; },
    draw(t, camera, { near = 46, skip = null, off = false } = {}) {
      uT.value = t; for (const l of kinds) for (const d of l) d.n = 0; let b = 0;
      if (!off) { camera.updateMatrixWorld(); fr.setFromProjectionMatrix(pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)); const c = camera.position;
        for (const m of men) { if (skip?.(m)) continue; const x = m.at ? m.at(t) : null, X = x ? x[0] : m.x, Z = x ? x[1] : m.z; sph.center.set(X, ground + 1, Z); if (!fr.intersectsSphere(sph)) continue;
          const d2 = (X - c.x) ** 2 + (Z - c.z) ** 2 + (ground - c.y) ** 2, D = kinds[m.kind][d2 < near * near ? 0 : 1], i = D.n++; D.at.array.set([X, Z, m.yaw, m.tall], i * 4); D.how.array.set([m.act, typeof m.k === 'function' ? m.k(t) : m.k, m.seed, m.tint], i * 4);
          m4.makeTranslation(X, ground + .02, Z); blob.setMatrixAt(b++, m4); } }
      for (const l of kinds) for (const d of l) { d.ig.instanceCount = d.n; d.mesh.visible = d.n > 0; for (const a of [d.at, d.how]) { a.clearUpdateRanges?.(); a.addUpdateRange?.(0, d.n * 4); a.needsUpdate = true; } }
      blob.count = b; blob.visible = b > 0; blob.instanceMatrix.needsUpdate = true; return b;
    } };
}
/** Men in a block: `files` across and `ranks` deep round (x, z), facing yaw, each a little off his mark. */
export function blockOf({ x, z, yaw = 0, files = 20, ranks = 10, gap = [1.15, 1.45], seed = 1, jitter = .16 }) {
  const r = rngOf(seed), out = [], c = Math.cos(yaw), s = Math.sin(yaw);
  for (let i = 0; i < files; i++) for (let j = 0; j < ranks; j++) { const a = (i - (files - 1) / 2) * gap[0] + (r() - .5) * 2 * jitter, b = (j - (ranks - 1) / 2) * gap[1] + (r() - .5) * 2 * jitter; out.push({ x: x + a * c + b * s, z: z - a * s + b * c, yaw: yaw + (r() - .5) * .16, file: i, rank: j }); }
  return out;
}
/** Ragged standards on poles planted among the men: [{ x, z, yaw, tall }]; two draw calls. draw(t) makes the cloth beat. */
export function createStandards(scene, list, { pole, cloth, ground = 3 } = {}) {
  const P = new T.BoxGeometry(.13, 1, .13).translate(0, .5, 0), bar = new T.BoxGeometry(1.7, .1, .1), uT = { value: 0 }, sides = [];
  for (const [x, w, h] of [[-.6, .4, 2.5], [-.2, .4, 2.9], [.2, .4, 2.2], [.6, .4, 2.7]]) { const g = new T.BoxGeometry(w, h, .05, 1, 6, 1).translate(x, -h / 2, 0), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * w + x + .8, u.getY(i) * h); sides.push(g); }
  const mat = cloth.clone(); mat.onBeforeCompile = sh => { sh.uniforms.uT = uT; sh.vertexShader = 'uniform float uT;\n' + sh.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position; { float q = -position.y * .34, w = instanceMatrix[3].x * 1.7 + instanceMatrix[3].z; transformed.z += q * q * (.55 + .3 * sin(uT * 2.3 + w)) + q * .16 * sin(uT * 5.1 + w - q * 4.); transformed.x += q * .07 * sin(uT * 3.7 + w); }'); }; mat.customProgramCacheKey = () => 'catapult-opus-standard';
  const a = new T.InstancedMesh(mergeGeometries([P.toNonIndexed()], false), pole, list.length), b = new T.InstancedMesh(bar, pole, list.length), c = new T.InstancedMesh(mergeGeometries(sides, false), mat, list.length), m = new T.Matrix4(), q = new T.Quaternion(), Y = new T.Vector3(0, 1, 0);
  list.forEach((e, i) => { const h = e.tall ?? 5.2; q.setFromAxisAngle(Y, e.yaw ?? 0); a.setMatrixAt(i, m.compose(new T.Vector3(e.x, ground, e.z), q, new T.Vector3(1, h, 1))); m.compose(new T.Vector3(e.x, ground + h - .25, e.z), q, new T.Vector3(1, 1, 1)); b.setMatrixAt(i, m); m.compose(new T.Vector3(e.x, ground + h - .3, e.z).add(new T.Vector3(0, 0, .1).applyQuaternion(q)), q, new T.Vector3(1, 1, 1)); c.setMatrixAt(i, m); });
  for (const o of [a, b, c]) { o.castShadow = o.receiveShadow = true; o.frustumCulled = false; o.name = 'standards'; scene.add(o); }
  return { draw(t, on = true) { uT.value = t; for (const o of [a, b, c]) o.visible = on; } };
}
