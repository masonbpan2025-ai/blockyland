// The picture of a break (cineCatapultOpusBreak.js): every block of every piece as one instance, with the game's own block
// texture cut from the page's atlas, so a falling block is the same stone as the wall it left. Two draw calls a texture.
//   const rubble = createRubble(stage, brk, { fileOf });   fileOf(id, face): the texture of a block ('calcite.png')
//   rubble.update(t)   before the hit nothing is drawn (the wall is whole); from the hit frame the pieces are
import * as T from 'three';

const tiles = new Map();
/** One of the atlas's tiles as a texture of its own (the pack the page uses, 16 or 64 pixels a block). */
export function tileTexture(textures, file) {
  const key = file; if (tiles.has(key)) return tiles.get(key);
  const c = document.createElement('canvas'), n = textures.tileSize, t = textures.tileCoords[file]; c.width = c.height = n; const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  if (t) g.drawImage(textures.atlasCanvas ?? textures.atlasTexture.image, t.col * n, t.row * n, n, n, 0, 0, n, n); else { g.fillStyle = '#c8c6c0'; g.fillRect(0, 0, n, n); }
  const tex = new T.CanvasTexture(c); Object.assign(tex, { magFilter: T.NearestFilter, minFilter: T.LinearMipmapLinearFilter, colorSpace: T.SRGBColorSpace, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, anisotropy: 4 }); tiles.set(key, tex); return tex;
}

export function createRubble({ scene, textures }, brk, { fileOf, tint = () => 0xffffff } = {}) {
  const by = new Map(); brk.bodies.forEach((b, i) => { for (const c of b.cells) { const f = fileOf(c[4]); (by.get(f) ?? by.set(f, []).get(f)).push([i, c]); } });
  const geo = new T.BoxGeometry(1, 1, 1), meshes = [], group = new T.Group(); group.name = 'rubble'; scene.add(group);
  for (const [file, list] of by) {
    const im = new T.InstancedMesh(geo, new T.MeshStandardMaterial({ map: tileTexture(textures, file), color: tint(file), roughness: .95, metalness: 0 }), list.length);
    im.castShadow = im.receiveShadow = true; im.frustumCulled = false; im.name = `rubble ${file}`; group.add(im); meshes.push([im, list]);
  }
  const N = brk.bodies.length, M = brk.bodies.map(() => new T.Matrix4()), P = [0, 0, 0], Q = [0, 0, 0, 1], p = new T.Vector3(), q = new T.Quaternion(), one = new T.Vector3(1, 1, 1), m = new T.Matrix4(), e = m.elements;
  let last = null;
  return { group, meshes, update(t) {
    group.visible = t >= brk.t - 1e-6; if (!group.visible) return; const tt = Math.min(t, brk.settled + .05); if (tt === last) return; last = tt;
    for (let i = 0; i < N; i++) { brk.pose(i, tt, P, Q); M[i].compose(p.set(...P), q.set(...Q), one); }
    for (const [im, list] of meshes) { list.forEach(([i, [dx, dy, dz, s]], k) => { const a = M[i].elements, k1 = s * .998; // (a hair under the block: faces of two pieces never lie in one plane)
      for (let j = 0; j < 12; j++) e[j] = a[j] * (j % 4 === 3 ? 1 : k1); e[12] = a[0] * dx + a[4] * dy + a[8] * dz + a[12]; e[13] = a[1] * dx + a[5] * dy + a[9] * dz + a[13]; e[14] = a[2] * dx + a[6] * dy + a[10] * dz + a[14]; e[3] = e[7] = e[11] = 0; e[15] = 1; im.setMatrixAt(k, m); }); im.instanceMatrix.needsUpdate = true; }
  } };
}
