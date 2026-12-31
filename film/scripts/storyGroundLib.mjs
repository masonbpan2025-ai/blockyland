// What film/scripts/story-ground.mjs and tests/storyGround.test.js share: a recording (record-story-ground.mjs) made into a place's map, and a dressed world held against the recording.
import { BLOCKS as B } from '../../src/blocks.js';
import { isPlant } from '../../src/cinema/biomes.js';
import { packRow } from '../../src/cinema/storyGround.js';
const NAME = Object.fromEntries(Object.entries(B).map(([k, v]) => [v, k]));

/** The recordings { clip: { body: [[key, n, name]], lens, sight } } as one map of world blocks a kind: key -> { n, clips, name }. */
export function gather(clips) {
  const out = { body: new Map(), lens: new Map(), sight: new Map() };
  for (const [clip, d] of Object.entries(clips)) for (const kind of ['body', 'lens', 'sight']) for (const [k, n, name] of d[kind]) { const e = out[kind].get(k) ?? { n: 0, clips: new Set(), name }; e.n += n; e.clips.add(clip); out[kind].set(k, e); }
  return out;
}
const floorOf = (world, x, z, top = 40) => { for (let y = top; y > 0; y--) { const id = world.getVoxel(x, y, z); if (id && !isPlant(id) && !/LEAVES/.test(NAME[id] ?? '')) return y; } return 0; };

/** One place's map from the recordings and its plain world. */
export function bakePlace(world, { offset: [ox, oz], box: [x0, z0, x1, z1] }, rec, { round = 1, lens = 2 } = {}) {
  const w = x1 - x0 + 1, h = z1 - z0 + 1, solid = Array.from({ length: h }, () => new Uint8Array(w)), plant = Array.from({ length: h }, () => new Uint8Array(w));
  const set = (m, x, z, r) => { for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) { const i = x - x0 + a, j = z - z0 + b; if (i >= 0 && i < w && j >= 0 && j < h) m[j][i] = 1; } };
  const floors = new Map(), floor = (x, z) => { const k = x + ',' + z; let y = floors.get(k); if (y === undefined) floors.set(k, y = floorOf(world, x, z)); return y; };
  const each = (m, f) => { for (const [k, e] of m) { const [X, y, Z] = k.split(',').map(Number), x = X - ox, z = Z - oz; if (x < x0 - 3 || x > x1 + 3 || z < z0 - 3 || z > z1 + 3) continue; f(x, y, z, y - floor(X, Z), e); } };
  each(rec.body, (x, y, z, up, e) => { if (up > 14) return; set(solid, x, z, round); if (up === 1 && e.n >= 40 && !/figure|soldier|horse|inst|man|archer|guard/i.test(e.name ?? '')) set(plant, x, z, 0); });
  each(rec.lens, (x, y, z, up) => { if (up > 14) return; set(solid, x, z, lens); if (up <= 3) set(plant, x, z, lens); });
  each(rec.sight, (x, y, z, up) => { if (up > 12) return; set(solid, x, z, 0); if (up <= 1) set(plant, x, z, 0); });
  const taken = solid.reduce((s, r) => s + r.reduce((a, b) => a + b, 0), 0);
  return { x0, z0, w, solid: solid.map(packRow), plant: plant.map(packRow), taken: taken / (w * h) };
}

/** Every solid block `dressed` has and `plain` has not, where the story goes. -> [{ place, at, block, what, who, clips, n }], the worst first. */
export function inTheWay(plain, dressed, places, rec, { seen = 10 } = {}) {
  const out = []; let added = 0;
  for (const [key, c] of dressed.chunks) { const o = plain.chunks.get(key); for (let i = 0; i < c.voxels.length; i++) { const id = c.voxels[i], was = o?.voxels[i] ?? 0; if (id === was || !id || isPlant(id) || (was && !isPlant(was))) continue; added++;
    const y = i >> 8, q = i & 255, x = c.cx * 16 + (q & 15), z = c.cz * 16 + (q >> 4), k = `${x},${y},${z}`;
    const b = rec.body.get(k), l = rec.lens.get(k), s = rec.sight.get(k), e = b ?? l ?? (s?.n >= seen ? s : null); if (!e) continue;
    const [place, p] = Object.entries(places).find(([, p]) => x >= p.box[0] + p.offset[0] && x <= p.box[2] + p.offset[0] && z >= p.box[1] + p.offset[1] && z <= p.box[3] + p.offset[1]) ?? ['?', { offset: [0, 0] }];
    out.push({ place, at: [x - p.offset[0], y, z - p.offset[1]], block: NAME[id] ?? id, what: b ? 'in the path of' : l ? 'in the lens' : 'before the lens, hiding someone', who: b?.name ?? '', clips: [...e.clips], n: e.n }); } }
  return Object.assign(out.sort((a, b) => (b.what[0] === 'i') - (a.what[0] === 'i') || b.n - a.n), { added });
}
