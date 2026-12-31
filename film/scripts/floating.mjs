// What hangs in the air in a film's world. src/cinema/settle.js takes away trees and plants with nothing under them before a world is drawn; this finds everything else, for a person to mend: every group of blocks that
// touches, not even by a corner, anything that stands on the ground (a roof's courses meet edge to edge: they stand).      findFloating(world) -> [{ n, at: [x, y, z], kinds }], the largest first
import { BLOCKS as B } from '../../src/blocks.js';
const NAME = Object.fromEntries(Object.entries(B).map(([k, v]) => [v, k]));
export function findFloating(world, { ground = 3 } = {}) {
  const key = (x, y, z) => ((x + 32768) * 65536 + (z + 32768)) * 256 + y, get = (x, y, z) => (y < 0 || y > 255 ? 0 : world.chunks.get(`${x >> 4},${z >> 4}`)?.voxels[y * 256 + (z & 15) * 16 + (x & 15)] ?? 0);
  const high = [], seen = new Set(), flood = (start) => { const g = [start]; seen.add(key(...start)); for (let q = 0; q < g.length; q++) { const [x, y, z] = g[q]; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) { if (y + b <= ground || !get(x + a, y + b, z + c)) continue; const k = key(x + a, y + b, z + c); if (!seen.has(k)) { seen.add(k); g.push([x + a, y + b, z + c]); } } } return g; };
  for (const c of world.chunks.values()) for (let i = (ground + 1) << 8; i < c.voxels.length; i++) if (c.voxels[i]) high.push([c.cx * 16 + (i & 15), i >> 8, c.cz * 16 + ((i >> 4) & 15)]);
  for (const p of high) if (p[1] === ground + 1 && !seen.has(key(...p)) && get(p[0], ground, p[2])) flood(p);
  const out = []; for (const p of high) if (!seen.has(key(...p))) { const g = flood(p), kinds = {}; for (const q of g) { const n = NAME[get(...q)]; kinds[n] = (kinds[n] ?? 0) + 1; } out.push({ cells: g, n: g.length, at: g.reduce((a, q) => (q[1] < a[1] ? q : a)), kinds }); }
  return out.sort((a, b) => b.n - a.n);
}
/** The chunks a page draws of a world (a Set of their keys), widened where its edge would leave part of a building in the air: the chunk that holds it up is drawn too. Trees are trimTrees' (src/cinema/settle.js). */
export function wholeView(world, keys) {
  const view = new Set(keys), nature = /LEAVES|_LOG$|SNOW_LAYER/;
  for (let round = 0; round < 4; round++) { const more = new Set();
    for (const g of findFloating({ chunks: new Map([...world.chunks].filter(([k]) => view.has(k))) })) if (!Object.keys(g.kinds).every(k => nature.test(k))) for (const [x, y, z] of g.cells) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) {
      const k = `${(x + a) >> 4},${(z + c) >> 4}`; if (!view.has(k) && world.chunks.get(k)?.voxels[(y + b) * 256 + ((z + c) & 15) * 16 + ((x + a) & 15)]) more.add(k); }
    if (!more.size) break; for (const k of more) view.add(k); }
  return view;
}
