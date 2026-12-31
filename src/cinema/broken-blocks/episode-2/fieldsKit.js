// Longspoon's stake lines and its brown mud (INVENTIONS I12-9; B-04/S-13-03), written for clip 12 and shared by clips 12-16 (clips/clip12/sets.js) and the structure page.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/** Two staggered rows of sharpened posts on each flank, leaning toward the enemy. */
export function stakeLines(scene, at, groundAt, STAKES, F) {
  return (() => { const geos = [], tip = new T.ConeGeometry(.12, .46, 4), post = new T.BoxGeometry(.16, 1.7, .16), m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), sc = new T.Vector3(1, 1, 1);
    const [ix, iz] = STAKES.inner, [ox, oz] = STAKES.outer, L = Math.hypot(ox - ix, oz - iz), n = Math.round(L / .85);
    for (const sgn of [-1, 1]) for (const row of [0, 1]) for (let i = 0; i <= n; i++) {
      const u = i / n, x = ix + (ox - ix) * u + (row ? -.45 * Math.sign(oz - iz) * 0 + .35 : 0), z = sgn * (iz + (oz - iz) * u) + (row ? sgn * .35 : 0), h = 1.0 + .08 * Math.sin(i * 12.9 + row * 4.1 + sgn), g = groundAt(x, z);
      const [wx, , wz] = at(x, F, z); e.set(.0, 0, .0); const lean = -.62 + .05 * Math.sin(i * 7.7);       // (leaning toward +x, the enemy: a rotation about z of -lean; round 06, the lead's leftovers (m10): 35 degrees, was 24, and the points larger: they read as a fence)
      for (const [geo, dy] of [[post, .85], [tip, 1.93]]) { const gg = geo.clone(); gg.translate(0, dy, 0); e.set(0, 0, lean); q.setFromEuler(e); m4.compose(new T.Vector3(wx, g - .1 * h, wz), q, sc); gg.applyMatrix4(m4); geos.push(gg); } }
    const merged = mergeGeometries(geos, false), mesh = new T.Mesh(merged, new T.MeshStandardMaterial({ color: 0x6b4a2a, roughness: .95 })); mesh.name = 'stakes'; mesh.castShadow = true; mesh.receiveShadow = true; scene.add(mesh); return mesh; })();
}

/** The game's mud tile lifted to a wet dark brown in every level of the atlas; call it once the world is meshed. */
export function liftMud(stage) {
  const { scene } = stage;
  { const tx = stage.textures, tc = tx.tileCoords?.['mud.png']; if (tc && tx.atlasCanvas && tx.atlasTexture) { const ts = tx.tileSize, ctx = tx.atlasCanvas.getContext('2d', { willReadFrequently: true }), im = ctx.getImageData(tc.col * ts, tc.row * ts, ts, ts), d = im.data;
    for (let i = 0; i < d.length; i += 4) { const l = d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11, u = Math.min(1, Math.max(0, (l - 30) / 60)); d[i] = 112 + 48 * u; d[i + 1] = 82 + 36 * u; d[i + 2] = 56 + 26 * u; }
    ctx.putImageData(im, tc.col * ts, tc.row * ts); tx.atlasTexture.needsUpdate = true;
    const sum = [0, 0, 0]; for (let i = 0; i < d.length; i += 4) for (let c = 0; c < 3; c++) sum[c] += d[i + c]; tx.repainted = { ...tx.repainted, mud: sum.map(v => v / (d.length / 4)) }; } }   // (the film look's 128x mud takes this colour too: filmLook.js repaint)
  // (the Opus builder, 2026-12-13, clip 13's critics K-2/B-01: the world's atlas keeps its own smaller levels, drawn from the tile sheet before the lift above, so past a few metres the mud stayed #382e2b
  //  black; the lifted tile is drawn down into every level of every texture made from that sheet)
  { const tx = stage.textures, tc = tx.tileCoords?.['mud.png'], src = tx.atlasTexture?.image, seen = new Set(); let n = 0;
    if (tc && src) scene.traverse(o => { for (const m of [o.material].flat()) { const mp = m?.map; if (!mp || seen.has(mp) || !mp.mipmaps?.length || mp.mipmaps[0] !== src) continue; seen.add(mp);
      let ts = tx.tileSize; for (let i = 1; i < mp.mipmaps.length && ts >= 2; i++) { const a = mp.mipmaps[i - 1], b = mp.mipmaps[i], t2 = ts / 2, g = b.getContext?.('2d'); if (!g) break; g.imageSmoothingEnabled = true; g.clearRect(tc.col * t2, tc.row * t2, t2, t2); g.drawImage(a, tc.col * ts, tc.row * ts, ts, ts, tc.col * t2, tc.row * t2, t2, t2); ts = t2; }
      mp.needsUpdate = true; n++; } });
    console.info(`clip12 sets: the mud tile lifted in the smaller levels of ${n} atlas texture(s)`); }
}
