// The faces of a world's blocks that lie in one plane and overlap: the depth buffer cannot order them, so they flicker as the lens moves (every block material is drawn from both sides).
// Read from the mesh the game draws, not from pictures: every place, every direction, no camera (the user, 2026-12-28, on the snow of episode 3's spruces: "come up with a general solution").
//   findCoplanar(world, { box }) -> { faces, pairs: [{ kinds, n, area, at: [[x, y, z], ...] }] }; kinds: 'SNOW_LAYER | SPRUCE_LEAVES'
// tests/coplanarFaces.test.js runs it over every kind of block on every other; film/scripts/story-ground.mjs check over an episode's places, and build-inspectors.mjs over every structure page it builds.
import { ChunkMesher } from '../../src/mesher.js';
import { BLOCKS, BLOCK_DEFS } from '../../src/blocks.js';

const NAME = Object.fromEntries(Object.entries(BLOCKS).map(([k, v]) => [v, k]));
const UV = { getFaceUVs: () => ({ u0: 0, v0: 0, u1: .25, v1: .25 }) };
// Two faces back to back between two solid blocks are never seen, from any side; back to back is seen only where one of the blocks can be seen through. Two that look the same way are always seen.
const THROUGH = id => { const d = BLOCK_DEFS[id], n = (NAME[id] ?? d?.name ?? '').toUpperCase(); return !!d && (/LEAVES|GLASS|ICE$|SLIME|HONEY|DOOR|BARS|GRATE|SPAWNER|LADDER|PANE/.test(n) || (!!d.plant && !d.flowerPot) || !!d.pane); };
const NEAR = .0009;   // closer than this is one plane

export function findCoplanar(world, { box = null, mesher = new ChunkMesher(UV) } = {}) {
  const found = new Map(); let faces = 0;
  for (const c of world.chunks.values()) {
    const cx = c.cx ?? c.chunkX ?? c.x, cz = c.cz ?? c.chunkZ ?? c.z;
    if (box && (cx * 16 > box[2] || cx * 16 + 15 < box[0] || cz * 16 > box[3] || cz * 16 + 15 < box[1])) continue;
    const g = mesher.meshChunk(c, world), planes = new Map();
    for (const key of ['opaqueGeo', 'transparentGeo', 'lightGeo']) { const geo = g[key]; if (!geo) continue; const p = geo.attributes.position.array, ix = geo.index.array;
      for (let t = 0; t < ix.length; t += 3) { const a = ix[t] * 3, b = ix[t + 1] * 3, d = ix[t + 2] * 3;
        for (let k = 0; k < 3; k++) { const v = p[a + k]; if (Math.abs(p[b + k] - v) > 1e-5 || Math.abs(p[d + k] - v) > 1e-5) continue;
          const u = (k + 1) % 3, w = (k + 2) % 3, u0 = Math.min(p[a + u], p[b + u], p[d + u]), u1 = Math.max(p[a + u], p[b + u], p[d + u]), w0 = Math.min(p[a + w], p[b + w], p[d + w]), w1 = Math.max(p[a + w], p[b + w], p[d + w]);
          if (u1 - u0 < 1e-4 || w1 - w0 < 1e-4) continue; faces++;
          const n = geo.attributes.normal.array[a + k], cu = Math.floor((u0 + u1) / 2), cw = Math.floor((w0 + w1) / 2), q = `${k},${cu},${cw},${Math.round(v * 16)}`;
          let l = planes.get(q); if (!l) planes.set(q, l = []); const own = Math.floor(v - Math.sign(n) * .002);   // the block the face belongs to lies behind it
          l.push({ v, u0, u1, w0, w1, k, own, cu, cw, tri: [p[a + u], p[a + w], p[b + u], p[b + w], p[d + u], p[d + w]], src: ix[t] >> 2, key, n: Math.sign(n) }); break; } } }
    for (const l of planes.values()) { if (l.length < 3) continue;
      for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) { const A = l[i], C = l[j]; if (A.key === C.key && A.src === C.src) continue; if (Math.abs(A.v - C.v) > NEAR) continue;
        const area = overlap(A.tri, C.tri); if (area < 1e-3) continue;
        const cell = f => { const o = [0, 0, 0]; o[f.k] = f.own; o[(f.k + 1) % 3] = f.cu; o[(f.k + 2) % 3] = f.cw; return o; }, ca = cell(A), cb = cell(C), ia = world.getVoxel(...ca), ib = world.getVoxel(...cb);
        const same = A.n === C.n; if (!same && !THROUGH(ia) && !THROUGH(ib)) continue;
        const kinds = (same ? '= ' : '') + [NAME[ia] ?? ia, NAME[ib] ?? ib].sort().join(' | '), e = found.get(kinds) ?? { kinds, n: 0, area: 0, at: [] }; e.n++; e.area += area; if (e.at.length < 5 && !e.at.some(q => q.join() === ca.join())) e.at.push(ca); found.set(kinds, e); } }
    for (const k of Object.keys(g)) g[k]?.dispose?.();
  }
  return { faces, pairs: [...found.values()].sort((a, b) => b.area - a.area) };
}
/** The area two triangles [x, y, x, y, x, y] share (Sutherland-Hodgman). */
function overlap(s, c) {
  const area2 = q => { let a = 0; for (let i = 0; i < q.length; i++) { const [x, y] = q[i], [u, v] = q[(i + 1) % q.length]; a += x * v - u * y; } return a / 2; };
  let P = [[s[0], s[1]], [s[2], s[3]], [s[4], s[5]]], Q = [[c[0], c[1]], [c[2], c[3]], [c[4], c[5]]]; if (area2(Q) < 0) Q.reverse();
  for (let i = 0; i < 3 && P.length; i++) { const [ax, ay] = Q[i], [bx, by] = Q[(i + 1) % 3], side = ([x, y]) => (bx - ax) * (y - ay) - (by - ay) * (x - ax), out = [];
    for (let j = 0; j < P.length; j++) { const p = P[j], q = P[(j + 1) % P.length], sp = side(p), sq = side(q); if (sp >= 0) out.push(p); if (sp * sq < 0) { const t = sp / (sp - sq); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } } P = out; }
  return P.length < 3 ? 0 : Math.abs(area2(P));
}
export const kindName = id => NAME[id] ?? id;
