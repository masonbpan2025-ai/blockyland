// The snowfield of the Opus build of The Hammer and Anvil, built from the plan's words alone (ANNOTATED_STORY.md 2.2 and
// ARMY_RUSH_BATTLE.md section 2 rule 11: the old film's set file is not read): a wide flat field of trodden snow at the
// ground's one height wherever anyone walks (GY), and beyond what the film puts there (every man and horse of the battle,
// padded 9 m, and every lens, padded 5 m) the land: a long rise behind Qi in the west, swells, low hills under far
// mountains, boulders under snow and stands of spruce where the land is clear. The chunks are merged into one mesh of
// each kind for each 64 m (the draw budget), the stage's mountain ranges into one mesh, and its clouds are not drawn.
// Falling snow is one Points laid round the camera; trodden snow a patch the size of two feet where the battle ran.
import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { BLOCKS as B } from '../../blocks.js';
import { rand } from '../claudeStage.js';

const SNOW = B.SNOW ?? B.SNOW_BLOCK, LOG = B.SPRUCE_LOG, LEAF = B.SPRUCE_LEAVES, ROCK = B.COBBLESTONE, MOSS = B.MOSSY_COBBLESTONE ?? B.COBBLESTONE, DIRT = B.DIRT;
export const X0 = -96, X1 = 111;
/**
 * keepOut(battle, { lenses, step }) -> clear(x, z): metres from (x, z) to the nearest thing the film puts on the field
 * (every man and horse of the battle over the whole film, 0 inside 9 m of one; every lens position, 0 inside 5 m).
 */
export function keepOut(battle, { lenses = [], step = 10 } = {}) {
  const W = X1 - X0 + 1, D = new Float32Array(W * W).fill(1e9), idx = (x, z) => (Math.round(z) - X0) * W + (Math.round(x) - X0);
  const seed = (x, z, pad) => { const xi = Math.round(x), zi = Math.round(z); if (xi < X0 || xi > X1 || zi < X0 || zi > X1) return; D[idx(xi, zi)] = Math.min(D[idx(xi, zi)], -pad); };
  const { X, Z } = battle.record, N = battle.N;
  for (let f = 0; f < battle.NF; f += step) for (let i = 0; i < N; i++) seed(X[f * N + i], Z[f * N + i], 9);
  for (const m of battle.men) if (m.kind === 'horse') for (let t = battle.from; t <= battle.to; t += .5) { const h = battle.horseOf(m.idx, t); seed(h.x, h.z, 9); }
  for (const p of lenses) seed(p[0], p[1], 5);
  // a chamfer distance (two passes), the seeds carrying their pad as a negative start
  const S = Math.SQRT2;
  for (let z = 0; z < W; z++) for (let x = 0; x < W; x++) { let d = D[z * W + x]; if (x) d = Math.min(d, D[z * W + x - 1] + 1); if (z) d = Math.min(d, D[(z - 1) * W + x] + 1); if (x && z) d = Math.min(d, D[(z - 1) * W + x - 1] + S); if (z && x < W - 1) d = Math.min(d, D[(z - 1) * W + x + 1] + S); D[z * W + x] = d; }
  for (let z = W - 1; z >= 0; z--) for (let x = W - 1; x >= 0; x--) { let d = D[z * W + x]; if (x < W - 1) d = Math.min(d, D[z * W + x + 1] + 1); if (z < W - 1) d = Math.min(d, D[(z + 1) * W + x] + 1); if (x < W - 1 && z < W - 1) d = Math.min(d, D[(z + 1) * W + x + 1] + S); if (z < W - 1 && x) d = Math.min(d, D[(z + 1) * W + x - 1] + S); D[z * W + x] = d; }
  return (x, z) => { const xi = Math.round(x), zi = Math.round(z); if (xi < X0 || xi > X1 || zi < X0 || zi > X1) return 99; return Math.max(0, D[idx(xi, zi)]); };
}
const sm = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const noise = (x, z, s, k) => { const xi = Math.floor(x / s), zi = Math.floor(z / s), fx = x / s - xi, fz = z / s - zi, r = (a, b) => rand(a, b, k), u = fx * fx * (3 - 2 * fx), w = fz * fz * (3 - 2 * fz);
  return (r(xi, zi) * (1 - u) + r(xi + 1, zi) * u) * (1 - w) + (r(xi, zi + 1) * (1 - u) + r(xi + 1, zi + 1) * u) * w; };
/** The field's blocks: snow at GY - 1 everywhere, relief where clear(x, z) allows it, boulders and spruce. Returns where the spruce stand. */
export function buildField(stage, { GY, clear }) {
  const { put, fill } = stage, trees = [];
  for (let x = X0; x <= X1; x++) for (let z = X0; z <= X1; z++) {
    put(x, 0, z, DIRT); put(x, 1, z, DIRT); put(x, GY - 1, z, SNOW); fill(x, GY, z, x, GY + 14, z, B.AIR);
    const d = clear(x, z); if (d < 2) continue;
    // relief rises from 2 m beyond what the film puts there over 18 m: a long rise behind Qi (west), swells, low hills to the far east and south
    const rise = sm(2, 20, d), west = sm(-60, -90, x) * 5, east = sm(70, 104, x) * 3, south = sm(80, 108, z) * 3, north = sm(-70, -94, z) * 4;
    const h = Math.round(rise * (1.2 + 3.2 * noise(x, z, 17, 3) + west + east + south + north + 2 * noise(x, z, 7, 5) * rise));
    for (let y = GY; y < GY + h; y++) put(x, y, z, SNOW);
    // boulders under snow where the land is clear by 3.5-6 m
    if (d > 4 && rand(x, z, 11) < .006) { const r = 1 + Math.floor(rand(x, z, 12) * 2); for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) if (Math.abs(dx) + Math.abs(dz) <= r + 1) { put(x + dx, GY + h, z + dz, rand(dx, dz, 13) < .5 ? ROCK : MOSS); put(x + dx, GY + h + 1, z + dz, SNOW); } }
    // stands of spruce where the land is clear by 6 m and more
    if (d > 7 && noise(x, z, 13, 21) > .58 && rand(x, z, 22) < .05) trees.push([x, z, GY + h, 6 + Math.floor(rand(x, z, 23) * 5)]);
  }
  for (const [x, z, y0, hgt] of trees) {
    for (let y = y0; y < y0 + hgt; y++) put(x, y, z, LOG);
    for (let y = y0 + 2; y <= y0 + hgt + 1; y++) { const r = Math.max(0, Math.round((y0 + hgt + 1 - y) * .45)); for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) if (Math.abs(dx) + Math.abs(dz) <= r + (r > 1 ? 1 : 0) && (dx || dz || y > y0 + hgt - 1)) put(x + dx, y, z + dz, (y - y0) % 3 === 0 && r > 1 && rand(dx, dz, y) < .4 ? SNOW : LEAF); }
  }
  return trees;
}
/** The chunks merged: one mesh of each kind for each 64 m (meshWorld's chunk meshes are in world space). */
export function mergeLand(stage, chunkMeshes, tile = 64) {
  const groups = new Map();
  for (const meshes of chunkMeshes.values()) meshes.forEach((m, k) => { m.geometry.computeBoundingBox(); const c = m.geometry.boundingBox.getCenter(new T.Vector3()), key = `${k}:${Math.floor(c.x / tile)}:${Math.floor(c.z / tile)}`; (groups.get(key) ?? groups.set(key, []).get(key)).push(m); });
  let n = 0;
  for (const list of groups.values()) {
    const geos = list.map(m => m.geometry); let g = null; try { g = mergeGeometries(geos, false); } catch { g = null; }
    if (!g) continue;
    const m = new T.Mesh(g, list[0].material); m.castShadow = list[0].castShadow; m.receiveShadow = true; stage.scene.add(m); n++;
    for (const o of list) { o.removeFromParent(); }
  }
  return n;
}
/** The stage's mountains as one mesh a material; its clouds not drawn. */
export function mergeMountains(sky) {
  if (sky.clouds) sky.clouds.visible = false;
  const byMat = new Map(); sky.mountains.updateMatrixWorld(true);
  for (const m of [...sky.mountains.children]) { const g = m.geometry.clone().applyMatrix4(m.matrixWorld); (byMat.get(m.material) ?? byMat.set(m.material, []).get(m.material)).push(g); m.removeFromParent(); }
  for (const [mat, geos] of byMat) sky.mountains.add(new T.Mesh(mergeGeometries(geos, false), mat));
  sky.mountains.position.set(0, 0, 0);
}
/** Yan's keep on the far northern hills: a silhouette of boxes, unlit, one mesh. */
export function farKeep(scene, { at = [70, -330], color = 0x8c96a8 } = {}) {
  const geos = [], box = (w, h, d, x, y, z) => { const g = new T.BoxGeometry(w, h, d); g.translate(x, y, z); geos.push(g); };
  box(60, 14, 8, 0, 10, 0); for (const x of [-30, -10, 10, 30]) box(9, 24, 9, x, 15, 0); box(16, 34, 16, 0, 20, -14); box(6, 10, 6, 0, 42, -14);
  const m = new T.Mesh(mergeGeometries(geos, false), new T.MeshBasicMaterial({ color, fog: false })); m.position.set(at[0], 3, at[1]); scene.add(m); return m;
}
/** Falling snow: one Points of n flakes in a box round the camera that draws it; each flake drifts down and with the wind. */
export function createSnowfall(scene, { n = 1400, box = 34, color = 0xf4f6ff } = {}) {
  const pos = new Float32Array(n * 3), seeds = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { seeds[i * 3] = rand(i, 1, 41); seeds[i * 3 + 1] = rand(i, 2, 41); seeds[i * 3 + 2] = rand(i, 3, 41); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3));
  const pts = new T.Points(g, new T.PointsMaterial({ color, size: .06, sizeAttenuation: true, transparent: true, opacity: .85, depthWrite: false }));
  pts.frustumCulled = false; scene.add(pts);
  return { mesh: pts, update(camPos, t, { count = n } = {}) {
    const half = box / 2;
    for (let i = 0; i < n; i++) { const a = seeds[i * 3], b = seeds[i * 3 + 1], c = seeds[i * 3 + 2], fall = .7 + .5 * c;
      const x = a * box - t * .6 - .2 * Math.sin(t * (.7 + c) + a * 9), y = b * box - t * fall, z = c * box + .15 * Math.sin(t * (.5 + a) + b * 7);
      const wrap = (q, o) => o - half + (((q - o + half) % box) + box) % box;
      pos[i * 3] = wrap(x, camPos.x); pos[i * 3 + 1] = wrap(y, camPos.y); pos[i * 3 + 2] = wrap(z, camPos.z); }
    g.setDrawRange(0, count); g.attributes.position.needsUpdate = true; } };
}
/** Trodden snow: a patch the size of two feet, a little greyer, over each cell the battle trod, from the frame it was trodden. */
export function createTrodden(scene, battle, GY, { max = 9000 } = {}) {
  const cells = battle.ground(battle.to).trampled.slice(0, max), geo = new T.PlaneGeometry(.55, .38); geo.rotateX(-PI2);
  const mesh = new T.InstancedMesh(geo, new T.MeshLambertMaterial({ color: 0xc9ced8, transparent: true, opacity: .55, depthWrite: false }), cells.length || 1);
  mesh.frustumCulled = false; mesh.receiveShadow = true; mesh.renderOrder = 1; scene.add(mesh);
  const order = cells.map((c, i) => i).sort((a, b) => cells[a].t - cells[b].t), sorted = order.map(i => cells[i]), m4 = new T.Matrix4(), q = new T.Quaternion(), s = new T.Vector3(1, 1, 1), p = new T.Vector3();
  sorted.forEach((c, i) => { for (let k = 0; k < 1; k++) { q.setFromAxisAngle(new T.Vector3(0, 1, 0), rand(i, 5, 7) * 6.28); p.set(c.x + (rand(i, 1, 7) - .5) * 1.2, GY + .012, c.z + (rand(i, 2, 7) - .5) * 1.2); s.set(1 + rand(i, 3, 7), 1, 1 + rand(i, 4, 7)); m4.compose(p, q, s); mesh.setMatrixAt(i, m4); } });
  mesh.instanceMatrix.needsUpdate = true;
  return { mesh, update(t) { let k = 0; while (k < sorted.length && sorted[k].t <= t) k++; mesh.count = k; mesh.visible = k > 0; } };
}
const PI2 = Math.PI / 2;
