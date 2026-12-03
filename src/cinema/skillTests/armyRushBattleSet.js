// The place of the army-rush-battle skill test: the snowy slopes below Yan at a winter dawn. The armies stand IN a place
// (the lead, 2026-11-27, beside the reference's strips: "the field is an empty flat white plane"): ground with relief round
// the field (a long rise in the east the raiders' side comes from, hills in the north, hollows and drifts), snow-covered
// boulders, stands of dark spruce at several distances, the mountains and Yan's keep far behind as silhouettes, snow
// trodden grey where the armies have run, and a light fall of snow.
//
// What the battle walks on stays flat (the battle draws every man at the ground's one height): the relief, the rocks and
// the trees stand only where no man, horse or lens comes within `pad` m over the whole film (keepOut), and rise from there.
// Cheap: the near ground, rocks and trees are blocks in the stage's chunks (one mesh a chunk); the far ground, the far trees,
// the mountains and the keep are one merged or instanced mesh each; the trodden snow and the falling snow one each.
import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const smooth = k => { k = clamp(k); return k * k * (3 - 2 * k); };
const hash = (x, z, s = 0) => { let h = Math.imul((x | 0) + s * 131 + 71, 374761393) ^ Math.imul((z | 0) + 613, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
/** Smooth value noise (0..1) on a lattice of `cell` m. */
function noise(x, z, cell, s) {
  const gx = x / cell, gz = z / cell, x0 = Math.floor(gx), z0 = Math.floor(gz), fx = smooth(gx - x0), fz = smooth(gz - z0);
  const a = hash(x0, z0, s), b = hash(x0 + 1, z0, s), c = hash(x0, z0 + 1, s), d = hash(x0 + 1, z0 + 1, s);
  return lerp(lerp(a, b, fx), lerp(c, d, fx), fz);
}

/**
 * The height of the land over the battle's flat ground (m) where nothing of the film stands: gentle swells everywhere, a long
 * rise to the east (the raiders' side), hills to the north (under the mountains and Yan), a hollow to the south-west.
 */
export function landHeight(x, z) {
  const swell = 3.2 * noise(x, z, 34, 3) + 1.6 * noise(x, z, 13, 5) - 1.2;
  const east = 9 * smooth((x - 70) / 90), north = 11 * smooth((-z - 55) / 80), south = 4 * smooth((z - 60) / 70);
  const hollow = -3.5 * Math.exp(-(((x + 120) / 40) ** 2 + ((z - 95) / 30) ** 2));
  return swell + east + north + south + hollow;
}

/**
 * Where the film needs the ground flat and clear: every man and horse of the battle over the film, and every lens.
 * keepOut(battle, { lenses: [[x, z], ...], pad, lensPad }) -> { dist(x, z) } the distance (m) to the nearest of them.
 */
export function keepOut(battle, { lenses = [], pad = 9, pads = {}, lensPad = 5, step = .5, cell = 2, extent = [-150, 150, -130, 130] } = {}) {
  const [x0, x1, z0, z1] = extent, W = Math.ceil((x1 - x0) / cell), H = Math.ceil((z1 - z0) / cell), D = new Float32Array(W * H).fill(Infinity);
  const seed = (x, z, r) => { const i = Math.floor((x - x0) / cell), j = Math.floor((z - z0) / cell); if (i < 0 || j < 0 || i >= W || j >= H) return; const k = j * W + i; D[k] = Math.min(D[k], -r); };
  for (let t = battle.from; t <= battle.to + 1e-9; t += step) for (const m of battle.men) { const w = m.kind === 'horse' ? battle.horseOf(m.idx, t) : battle.where(m.idx, t); seed(w.x, w.z, pads[m.unit] ?? pad); }
  for (const [x, z] of lenses) seed(x, z, lensPad);
  // a chamfer pass each way: the distance to the nearest seed less its pad (negative inside it)
  const d1 = cell, d2 = cell * Math.SQRT2;
  for (let pass = 0; pass < 2; pass++) {
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const k = j * W + i; let v = D[k];
      if (i > 0) v = Math.min(v, D[k - 1] + d1); if (j > 0) v = Math.min(v, D[k - W] + d1); if (i > 0 && j > 0) v = Math.min(v, D[k - W - 1] + d2); if (i < W - 1 && j > 0) v = Math.min(v, D[k - W + 1] + d2); D[k] = v; }
    for (let j = H - 1; j >= 0; j--) for (let i = W - 1; i >= 0; i--) { const k = j * W + i; let v = D[k];
      if (i < W - 1) v = Math.min(v, D[k + 1] + d1); if (j < H - 1) v = Math.min(v, D[k + W] + d1); if (i < W - 1 && j < H - 1) v = Math.min(v, D[k + W + 1] + d2); if (i > 0 && j < H - 1) v = Math.min(v, D[k + W - 1] + d2); D[k] = v; }
  }
  return { dist(x, z) { const i = Math.floor((x - x0) / cell), j = Math.floor((z - z0) / cell); if (i < 0 || j < 0 || i >= W || j >= H) return 200; return D[j * W + i]; } };
}

/** The relief the near ground takes (whole blocks over the flat ground): nothing within 2 m of what keepOut keeps, rising over 18 m. */
export const reliefAt = (x, z, clear) => Math.max(0, Math.round(landHeight(x, z) * smooth((clear.dist(x, z) - 2) / 18)));

/**
 * The near land in the stage's blocks: the ground over the whole of the stage's chunks, the relief, snow-covered boulders, and
 * stands of spruce (where the land is clear of the film by 3-4 m and more). Call before meshWorld.
 */
export function buildNearLand(stage, { GY, B, clear, extent = [-96, 111, -96, 111], seed = 7 }) {
  const { put, fill } = stage, [x0, x1, z0, z1] = extent, top = new Map();
  for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
    const r = reliefAt(x, z, clear); top.set(x + ',' + z, GY + r);
    put(x, 0, z, B.DIRT); put(x, 1, z, B.DIRT); put(x, 2, z, r > 0 ? B.DIRT : B.SNOW);
    if (r > 0) { if (r > 1) fill(x, GY, z, x, GY + r - 2, z, B.DIRT); put(x, GY + r - 1, z, B.SNOW); }
    fill(x, GY + r, z, x, GY + r + 18, z, B.AIR);
  }
  const groundAt = (x, z) => top.get(Math.round(x) + ',' + Math.round(z)) ?? GY;
  // boulders under snow: grey stone heaped 1-3 m, snow on whatever faces the sky
  let rocks = 0;
  for (let k = 0; k < 600 && rocks < 70; k++) {
    const x = Math.round(lerp(x0 + 4, x1 - 4, hash(k, 1, seed))), z = Math.round(lerp(z0 + 4, z1 - 4, hash(k, 2, seed))); if (clear.dist(x, z) < 2.5) continue;
    const rx = 1 + Math.floor(hash(k, 3, seed) * 2.2), rz = 1 + Math.floor(hash(k, 4, seed) * 2), ry = 1 + Math.floor(hash(k, 5, seed) * 2.4), g = groundAt(x, z) - 1;
    for (let dx = -rx; dx <= rx; dx++) for (let dz = -rz; dz <= rz; dz++) for (let dy = 0; dy <= ry; dy++) {
      if ((dx / (rx + .5)) ** 2 + (dz / (rz + .5)) ** 2 + (dy / (ry + .5)) ** 2 > 1) continue;
      put(x + dx, g + dy, z + dz, hash(x + dx, z + dz, dy) < .35 ? B.COBBLESTONE : B.STONE);
    }
    for (let dx = -rx; dx <= rx; dx++) for (let dz = -rz; dz <= rz; dz++) { let yTop = -1; for (let dy = ry; dy >= 0; dy--) if ((dx / (rx + .5)) ** 2 + (dz / (rz + .5)) ** 2 + (dy / (ry + .5)) ** 2 <= 1) { yTop = dy; break; } if (yTop >= 0 && hash(dx, dz, k) < .8) put(x + dx, g + yTop + 1, z + dz, B.SNOW); }
    rocks++;
  }
  // stands of spruce: a few trees together, under snow; on the slopes and at the field's edges, some near enough to a lens to pass before it
  const spruce = (x, z, h) => { const g = groundAt(x, z);
    for (let y = g; y < g + h; y++) put(x, y, z, B.SPRUCE_LOG);
    for (let y = g + 2; y <= g + h; y++) { const r = Math.max(0, Math.round((g + h - y) / 2.2)); for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) if (Math.abs(dx) + Math.abs(dz) <= r + (y % 2) && (dx || dz)) put(x + dx, y, z + dz, (y - g) % 3 === 2 && Math.abs(dx) + Math.abs(dz) >= r ? B.SNOW : B.SPRUCE_LEAVES); }
    put(x, g + h, z, B.SPRUCE_LEAVES); put(x, g + h + 1, z, B.SNOW); };
  let stands = 0, trees = 0;
  for (let k = 0; k < 900 && stands < 48; k++) {
    const cx = lerp(x0 + 5, x1 - 5, hash(k, 11, seed)), cz = lerp(z0 + 5, z1 - 5, hash(k, 12, seed)); if (clear.dist(cx, cz) < 4) continue;
    const n = 3 + Math.floor(hash(k, 13, seed) * 6);
    for (let i = 0; i < n; i++) { const a = hash(k, 20 + i, seed) * Math.PI * 2, d = 1.5 + hash(k, 40 + i, seed) * 6, x = Math.round(cx + Math.cos(a) * d), z = Math.round(cz + Math.sin(a) * d); if (clear.dist(x, z) < 2.5) continue; spruce(x, z, 6 + Math.floor(hash(x, z, 9) * 6)); trees++; }
    stands++;
  }
  return { groundAt, rocks, stands, trees };
}

// ------------------------------------------------------------------ beyond the stage's chunks: merged and instanced
const box = (geos, cols, [sx, sy, sz], [px, py, pz], color, ry = 0) => {
  const g = new T.BoxGeometry(sx, sy, sz); if (ry) g.rotateY(ry); g.translate(px, py, pz);
  const c = new T.Color(color), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
  g.setAttribute('color', new T.BufferAttribute(a, 3)); geos.push(g.toNonIndexed ? g : g);
};
function merge(geos) {
  let n = 0; for (const g of geos) n += (g.index ? g.index.count : g.attributes.position.count);
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3); let o = 0;
  for (const g of geos) { const gi = g.index ? g.toNonIndexed() : g, P = gi.attributes.position.array, N = gi.attributes.normal.array, C = gi.attributes.color.array; pos.set(P, o * 3); nor.set(N, o * 3); col.set(C, o * 3); o += gi.attributes.position.count; g.dispose(); }
  const out = new T.BufferGeometry(); out.setAttribute('position', new T.BufferAttribute(pos, 3)); out.setAttribute('normal', new T.BufferAttribute(nor, 3)); out.setAttribute('color', new T.BufferAttribute(col, 3)); out.computeBoundingSphere(); return out;
}

/**
 * The far land, the far trees, the mountains and Yan's keep: buildFarLand(stage, { GY, inner: [x0, x1, z0, z1] (the chunks'
 * square, where the blocks are), haze }) -> { meshes }.
 */
export function buildFarLand(stage, { GY, inner = [-96, 112, -96, 112], haze = 0xe6d8e2, seed = 11 }) {
  const { scene } = stage, [ix0, ix1, iz0, iz1] = inner, out = [];
  // the far ground: blocky steps of 6 m cells, from the chunks' edge out to 330 m, the land rising slowly with distance
  const C = 6, R = 330, hOf = (x, z) => { const out_ = Math.max(ix0 - x, x - ix1, iz0 - z, z - iz1, 0); return Math.max(0, Math.round((landHeight(x, z) + out_ * .05) / 1.5) * 1.5); };   // (the same land as the blocks at the chunks' edge, rising a little with distance)
  const geos = [], snow = [0xeef1f6, 0xe6eaf2, 0xf2f2f6];
  const cells = new Map(); for (let x = -R; x < R; x += C) for (let z = -R; z < R; z += C) { const cx = x + C / 2, cz = z + C / 2; if (x >= ix0 && x + C <= ix1 && z >= iz0 && z + C <= iz1) continue; cells.set(x + ',' + z, hOf(cx, cz)); }
  for (const [k, h] of cells) { const [x, z] = k.split(',').map(Number); if (h <= 0) continue;
    // a column from the flat ground up to its step, its sides shown where a lower neighbour leaves them
    box(geos, null, [C, h, C], [x + C / 2, GY + h / 2 - .02, z + C / 2], snow[Math.floor(hash(x, z, 5) * 3)]); }
  const ground = new T.Mesh(merge(geos), new T.MeshLambertMaterial({ vertexColors: true })); ground.receiveShadow = true; ground.name = 'far land'; scene.add(ground); out.push(ground);
  // far spruce: one merged tree, instanced in stands over the far ground (100-230 m)
  const tg = []; box(tg, null, [.5, 2.2, .5], [0, 1.1, 0], 0x3a2a1e);
  for (let i = 0; i < 4; i++) { const w = 3.6 - i * .8; box(tg, null, [w, 1.6, w], [0, 2.2 + i * 1.5, 0], 0x1f3524); box(tg, null, [w * .86, .25, w * .86], [0, 3.05 + i * 1.5, 0], 0xf0f2f6); }
  const treeGeo = merge(tg), spots = [];
  for (let k = 0; k < 500 && spots.length < 420; k++) {
    const a = hash(k, 1, seed) * Math.PI * 2, r = 105 + hash(k, 2, seed) * 125, cx = Math.cos(a) * r, cz = Math.sin(a) * r * .9, n = 4 + Math.floor(hash(k, 3, seed) * 9);
    if (cx > ix0 - 4 && cx < ix1 + 4 && cz > iz0 - 4 && cz < iz1 + 4) continue;
    for (let i = 0; i < n && spots.length < 420; i++) { const x = cx + (hash(k, 10 + i, seed) - .5) * 22, z = cz + (hash(k, 30 + i, seed) - .5) * 22; if (x > ix0 && x < ix1 && z > iz0 && z < iz1) continue; spots.push([x, z, .8 + hash(k, 50 + i, seed) * .7]); }
  }
  const trees = new T.InstancedMesh(treeGeo, new T.MeshLambertMaterial({ vertexColors: true }), spots.length); const m4 = new T.Matrix4(), q = new T.Quaternion(), s = new T.Vector3(), p = new T.Vector3();
  spots.forEach(([x, z, k], i) => { const h = cells.get((Math.floor(x / C) * C) + ',' + (Math.floor(z / C) * C)) ?? 0; trees.setMatrixAt(i, m4.compose(p.set(x, GY + h, z), q.setFromAxisAngle(new T.Vector3(0, 1, 0), hash(i, 7) * 6), s.set(k * 1.6, k * 1.8, k * 1.6))); });
  trees.name = 'far spruce'; trees.frustumCulled = false; scene.add(trees); out.push(trees);
  // mountains: stepped peaks round the north and east, snow with bands of rock, as unlit silhouettes paler with distance
  const mg = [], hazeC = new T.Color(haze);
  const ridge = (cx, cz, along, count, hMin, hMax, far, s) => {
    for (let i = 0; i < count; i++) {
      const u = (i - count / 2) * 34 + (hash(i, s) - .5) * 20, h = lerp(hMin, hMax, hash(s, i)), w = 40 + hash(i, s, 2) * 30, x = cx + along[0] * u, z = cz + along[1] * u;
      for (let tier = 0; tier < 7; tier++) { const k = 1 - tier / 7, rock = tier % 2 === 1 && tier < 5 ? 0x6e7484 : 0xf2f4f8, c = new T.Color(rock).lerp(hazeC, far);
        box(mg, null, [along[0] ? w * k : 18 * k + 10, h / 7, along[1] ? w * k : 18 * k + 10], [x + (hash(i, tier, s) - .5) * 8, GY + h / 14 + tier * h / 7, z + (hash(tier, i, s) - .5) * 8], c.getHex()); }
    }
  };
  ridge(0, -420, [1, 0], 26, 50, 110, .45, 3); ridge(470, 0, [0, 1], 22, 40, 90, .5, 5); ridge(-60, 440, [1, 0], 20, 30, 70, .58, 7); ridge(-470, -120, [0, 1], 12, 45, 95, .5, 9);
  const mountains = new T.Mesh(merge(mg), new T.MeshBasicMaterial({ vertexColors: true, fog: false })); mountains.name = 'mountains'; scene.add(mountains); out.push(mountains);
  // Yan's keep, on a shoulder of the hills to the north-west (behind Qi): a dark silhouette with snow on its tops
  const kg = [], stone = new T.Color(0x4a4e5e).lerp(hazeC, .32).getHex(), cap = new T.Color(0xf4f4f8).lerp(hazeC, .25).getHex(), KX = -300, KZ = -250, KY = GY + 28;
  box(kg, null, [90, 28, 70], [KX, GY + 14, KZ], new T.Color(0xe8ecf2).lerp(hazeC, .3).getHex());                       // the shoulder it stands on
  box(kg, null, [60, 12, 5], [KX, KY + 6, KZ + 22], stone); box(kg, null, [60, 12, 5], [KX, KY + 6, KZ - 22], stone);    // walls
  box(kg, null, [5, 12, 44], [KX - 30, KY + 6, KZ], stone); box(kg, null, [5, 12, 44], [KX + 30, KY + 6, KZ], stone);
  for (const [dx, dz] of [[-30, -22], [30, -22], [-30, 22], [30, 22]]) { box(kg, null, [9, 20, 9], [KX + dx, KY + 10, KZ + dz], stone); box(kg, null, [10, 1.2, 10], [KX + dx, KY + 20.6, KZ + dz], cap); }
  box(kg, null, [16, 34, 16], [KX + 4, KY + 17, KZ - 2], stone); box(kg, null, [17.5, 1.5, 17.5], [KX + 4, KY + 34.8, KZ - 2], cap);   // the keep
  for (let i = 0; i < 9; i++) box(kg, null, [2, 2, 2], [KX - 26 + i * 6.5, KY + 13, KZ + 22], stone);                    // battlements
  const keep = new T.Mesh(merge(kg), new T.MeshBasicMaterial({ vertexColors: true, fog: false })); keep.name = "Yan's keep"; scene.add(keep); out.push(keep);
  return { meshes: out, trees: spots.length };
}

/**
 * Snow trodden by the armies: a patch of grey, churned snow over each cell the battle marks trodden (battle.ground().trampled:
 * where six men or two horses have run), shown from the frame it was trodden. update(t).
 */
/**
 * The near land's chunks merged, for Theater Mode's draw budget (film/guides/THEATER_MODE.md, "Keeping the frame rate"):
 * meshWorld draws every 16 x 16 chunk as an opaque mesh and a cut-out one (the spruce's needles), each with a material of
 * its own, and draws them again in the shadow map, so a wide shot of the field took a few hundred draws for the snow
 * alone (round 03, b2: ten shots over 700). Here the chunks of each `cell` x `cell` metres become one mesh of each kind,
 * all of a kind sharing one material. The blocks themselves (stage.world) are not touched: the checks read those.
 * Returns { before, after } (meshes).
 */
export function mergeLand({ scene }, chunkMeshes, { cell = 64 } = {}) {
  const groups = new Map(), shared = new Map(); let before = 0, after = 0;
  for (const meshes of chunkMeshes.values()) for (const m of meshes) {
    before++;
    if (m.position.lengthSq() || m.rotation.x || m.rotation.y || m.rotation.z || m.parent !== scene) { after++; continue; }   // (a chunk mesh sits at the origin in world coordinates)
    const mat = m.material, kind = `${mat.type}|${m.castShadow}|${m.receiveShadow}|${mat.alphaTest}|${!!mat.roughnessMap}|${!!mat.normalMap}|${mat.side}`;
    m.geometry.computeBoundingBox(); const c = m.geometry.boundingBox.getCenter(new T.Vector3()), key = `${kind}|${Math.floor(c.x / cell)}|${Math.floor(c.z / cell)}`;
    (groups.get(key) ?? groups.set(key, []).get(key)).push(m); if (!shared.has(kind)) shared.set(kind, mat);
  }
  for (const [key, list] of groups) {
    const kind = key.split('|').slice(0, 7).join('|'), merged = list.length > 1 ? mergeGeometries(list.map(m => m.geometry), false) : null;
    if (!merged) { after += list.length; continue; }
    const mesh = new T.Mesh(merged, shared.get(kind)); mesh.castShadow = list[0].castShadow; mesh.receiveShadow = list[0].receiveShadow; mesh.name = 'near land (merged chunks)';
    scene.add(mesh); after++;
    for (const m of list) { m.removeFromParent(); m.geometry.dispose(); if (m.material !== mesh.material) m.material.dispose(); }
  }
  return { before, after };
}

export function createTrodden(scene, battle, { GY, end, color = 0xd6d9de, dark = 0xb6bac2 }) {
  const cells = battle.ground(end).trampled.slice().sort((a, b) => a.t - b.t);
  // (a flat seven-sided blob, not a box: bundle 2's first try at it, boxes, read as square tiles with lit edges)
  // (round 10, Opus m1 and Gemini m1: the seven-sided blobs read as pink heptagons in every big view: a ragged rim of 22 points, each its own distance out, so no two
  //  stamps share an outline once each is turned and stretched; in the cooler grey of trodden snow in shadow)
  const geo = new T.CircleGeometry(.62, 22).rotateX(-Math.PI / 2); { const p = geo.attributes.position; for (let i = 1; i < p.count; i++) { const k = .72 + .5 * hash(i, 31); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } p.needsUpdate = true; }
  const mat = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2 });
  const im = new T.InstancedMesh(geo, mat, Math.max(1, cells.length)); im.receiveShadow = true; im.name = 'trodden snow'; im.frustumCulled = false; scene.add(im);
  const m4 = new T.Matrix4(), q = new T.Quaternion(), s = new T.Vector3(), p = new T.Vector3(), c = new T.Color(), c0 = new T.Color(color), c1 = new T.Color(dark), Y = new T.Vector3(0, 1, 0);
  cells.forEach((cl, i) => { const h = hash(Math.round(cl.x * 7), Math.round(cl.z * 7)), k = .7 + h * .55;
    im.setMatrixAt(i, m4.compose(p.set(cl.x + (h - .5) * .5, GY + .012, cl.z + (hash(i, 3) - .5) * .5), q.setFromAxisAngle(Y, h * 6.28), s.set(cl.size * k, 1, cl.size * k * (.7 + hash(i, 5) * .45))));
    im.setColorAt(i, c.copy(c0).lerp(c1, hash(i, 9) < .15 ? .8 : hash(i, 11) * .35)); });
  im.count = 0;
  return { mesh: im, cells: cells.length, update(t) { let n = 0; while (n < cells.length && cells[n].t <= t) n++; im.count = n; im.visible = n > 0; } };
}

/** A light fall of snow round the lens: flakes drift down and across with the wind, laid each frame round the camera that draws them (onBeforeRender). */
// (round 06, Opus m1, Gemini F16, round 05's G15: a flake within `near` m of the lens is not drawn: at 0.5 m a flake of 7 cm was a white square over a face)
export function createSnowfall(scene, { n = 1400, box = 26, fall = .9, wind = [.5, .15], size = .07, seed = 3, near = 2.5 } = {}) {
  const pos = new Float32Array(n * 3), base = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { base[i * 3] = hash(i, 1, seed) * box; base[i * 3 + 1] = hash(i, 2, seed) * box; base[i * 3 + 2] = hash(i, 3, seed) * box; }
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3));
  const pts = new T.Points(geo, new T.PointsMaterial({ color: 0xffffff, size, sizeAttenuation: true, transparent: true, opacity: .8, depthWrite: false }));
  pts.frustumCulled = false; pts.name = 'falling snow'; pts.userData.t = 0; scene.add(pts);
  const wrap = (v, c) => v - box * Math.floor((v - c) / box + .5);
  pts.onBeforeRender = (_r, _s, cam) => { const t = pts.userData.t, cx = cam.position.x, cy = cam.position.y, cz = cam.position.z;
    for (let i = 0; i < n; i++) { const sway = Math.sin(t * 1.3 + i) * .25;
      pos[i * 3] = wrap(base[i * 3] + wind[0] * t + sway, cx); pos[i * 3 + 1] = wrap(base[i * 3 + 1] - fall * t * (.8 + (i % 5) * .1), cy); pos[i * 3 + 2] = wrap(base[i * 3 + 2] + wind[1] * t + sway * .6, cz); }
    if (near > 0) for (let i = 0; i < n; i++) { const dx = pos[i * 3] - cx, dy = pos[i * 3 + 1] - cy, dz = pos[i * 3 + 2] - cz; if (dx * dx + dy * dy + dz * dz < near * near) pos[i * 3 + 1] = cy - 500; }
    geo.attributes.position.needsUpdate = true; };
  return { points: pts, update(t) { pts.userData.t = t; } };
}
