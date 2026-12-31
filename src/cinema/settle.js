// Nothing that grows hangs in the air (the user, 2026-12-28, of a crown with no trunk by Yan's castle: "This should never be allowed. Come up with a general solution"). A set's builder that clears ground cuts whatever
// tree stands across its edge; a tree planted on another's crown stands on nothing. settleNature(world) takes away what is left, as leaves decay in the game: meshWorld (claudeStage.js) calls it before every film's
// world is drawn, whoever built it and whatever a clip did to it.
//   a log is held when its trunk, by touching logs, rests on or leans against something that is neither log, leaf, plant nor water
//   leaves are held by a held log, through other leaves, or when they lie on the ground themselves (a bush, a hedge)
//   snow and plants go with what they lay on
// A tree cut by the edge of the built world is left: its trunk may stand in the land beyond. Things people built are never touched: findFloating (film/scripts/floating.mjs) reports those. `world.keepFloating = true`
// for a scene whose story hangs a tree in the air.
import { BLOCKS as B, BLOCK_DEFS } from '../blocks.js';

const ids = re => new Set(Object.entries(B).filter(([k]) => re.test(k)).map(([, v]) => v));
export const LEAVES = ids(/_LEAVES$|^AZALEA_LEAVES$/), LOGS = ids(/^(?!STRIPPED).*_(LOG|STEM)$|^MANGROVE_ROOTS$/);
const HANGS = ids(/VINE|HANGING|SPORE_BLOSSOM|GLOW_LICHEN|PALE_MOSS|LILY_PAD|SEAGRASS|KELP|CORAL|DRIPLEAF|COCOA/), THIN = ids(/CARPET$|^SNOW_LAYER$|LITTER$|PETALS$/);
const DIRS = [[0, -1, 0], [0, 1, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]], AROUND = []; for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) if (x || y || z) AROUND.push([x, y, z]);

/** -> the blocks taken away, [x, y, z, id] each. */
export function settleNature(world) {
  if (world.keepFloating) return [];
  const chunkAt = (x, z) => world.chunks.get(`${x >> 4},${z >> 4}`), get = (x, y, z) => { const c = chunkAt(x, z); return !c ? -1 : y < 0 || y > 255 ? 0 : c.voxels[y * 256 + (z & 15) * 16 + (x & 15)]; };
  const lies = id => id > 0 && (THIN.has(id) || (BLOCK_DEFS[id]?.plant && !HANGS.has(id))), firm = id => id > 0 && !LEAVES.has(id) && !LOGS.has(id) && !BLOCK_DEFS[id]?.plant && !THIN.has(id) && !HANGS.has(id) && id !== B.WATER;
  const key = (x, y, z) => ((x + 32768) * 65536 + (z + 32768)) * 256 + y, logs = [], leaves = [];
  for (const c of world.chunks.values()) for (let i = 0; i < c.voxels.length; i++) { const id = c.voxels[i]; if (!id) continue; if (LOGS.has(id)) logs.push([c.cx * 16 + (i & 15), i >> 8, c.cz * 16 + ((i >> 4) & 15)]); else if (LEAVES.has(id)) leaves.push([c.cx * 16 + (i & 15), i >> 8, c.cz * 16 + ((i >> 4) & 15)]); }
  let lost = null; const held = new Set(), queue = [], hold = p => { const k = key(...p); if (!held.has(k)) { held.add(k); queue.push(p); } };
  const spread = (kind, dirs) => { while (queue.length) { const [x, y, z] = queue.pop(); for (const [a, b, c] of dirs) if (kind.has(get(x + a, y + b, z + c)) && !lost?.has(key(x + a, y + b, z + c))) hold([x + a, y + b, z + c]); } };
  for (const [x, y, z] of logs) if (DIRS.some(([a, b, c]) => { const id = get(x + a, y + b, z + c); return id < 0 || firm(id); })) hold([x, y, z]);
  spread(LOGS, AROUND);   // (an acacia's bends and a big oak's branches meet at their corners)
  // a crown grown into another one goes with its own trunk: leaves nearer to a trunk that is held by nothing are its leaves (none of them lower than its foot: those are the tree's it stands on)
  const loose = logs.filter(p => !held.has(key(...p))); lost = new Set(); if (loose.length) { const steps = from => { const d = new Map(); let ring = from; for (let n = 1; ring.length && n < 12; n++) { const next = []; for (const [x, y, z, foot] of ring) for (const [a, b, c] of DIRS) { const p = [x + a, y + b, z + c, foot], k = key(x + a, y + b, z + c); if (y + b >= foot && LEAVES.has(get(x + a, y + b, z + c)) && !d.has(k)) { d.set(k, n); next.push(p); } } ring = next; } return d; };
    const foot = ([x, y, z]) => { while (LOGS.has(get(x, y - 1, z))) y--; return y; };
    const own = steps(loose.map(p => [...p, foot(p)])), other = steps(logs.filter(p => held.has(key(...p))).map(p => [...p, 0])); for (const [k, n] of own) if (n < (other.get(k) ?? 99)) lost.add(k); }
  for (const [x, y, z] of leaves) if (!lost.has(key(x, y, z))) if (firm(get(x, y - 1, z)) || DIRS.some(([a, b, c]) => { const id = get(x + a, y + b, z + c); return LOGS.has(id) && held.has(key(x + a, y + b, z + c)); })) hold([x, y, z]);
  spread(LEAVES, DIRS);
  // a crown at the edge of the built world: its trunk may stand beyond, unless its own trunk is here and held by nothing
  const seen = new Set(); for (const p of leaves) { if (held.has(key(...p)) || seen.has(key(...p))) continue; const g = [p]; let edge = false, trunk = false; seen.add(key(...p));
    for (let q = 0; q < g.length; q++) { const [x, y, z] = g[q]; for (const [a, b, c] of DIRS) { const n = [x + a, y + b, z + c], id = get(...n), k = key(...n); if (id < 0) edge = true; else if (LOGS.has(id)) trunk = true; else if (LEAVES.has(id) && !seen.has(k)) { seen.add(k); g.push(n); } } }
    if (edge && !trunk) for (const q of g) held.add(key(...q)); }
  const gone = [], take = (x, y, z) => { gone.push([x, y, z, get(x, y, z)]); chunkAt(x, z).setVoxel(x & 15, y, z & 15, B.AIR); };
  for (const p of [...logs, ...leaves]) if (!held.has(key(...p))) take(...p);
  for (const [x, y, z] of [...gone]) { for (let q = y + 1; lies(get(x, q, z)); q++) take(x, q, z);
    for (const [a, , c] of DIRS) for (let q = y; HANGS.has(get(x + a, q, z + c)) && !firm(get(x + a, q + 1, z + c)); q--) take(x + a, q, z + c); }
  return gone;
}

/** For a page that draws only part of a world (structurePage.js): a tree half inside a drawn part is taken away whole, so no crown floats at the edge without its trunk and no trunk stands with half a crown.
 *  parts: [(chunkX, chunkZ) -> is it drawn]. A tree is a trunk that touches nothing built but the ground at its foot, with the leaves nearer to it than to any other log. -> how many trees were taken. */
export function trimTrees(world, parts) {
  const chunkAt = (x, z) => world.chunks.get(`${x >> 4},${z >> 4}`), get = (x, y, z) => (y < 0 || y > 255 ? 0 : chunkAt(x, z)?.voxels[y * 256 + (z & 15) * 16 + (x & 15)] ?? 0);
  const key = (x, y, z) => ((x + 32768) * 65536 + (z + 32768)) * 256 + y, firm = id => id > 0 && !LEAVES.has(id) && !LOGS.has(id) && !BLOCK_DEFS[id]?.plant && !THIN.has(id) && !HANGS.has(id) && id !== B.WATER;
  const owner = new Map(), trees = [];
  for (const c of world.chunks.values()) for (let i = 0; i < c.voxels.length; i++) { if (!LOGS.has(c.voxels[i])) continue; const p = [c.cx * 16 + (i & 15), i >> 8, c.cz * 16 + ((i >> 4) & 15)]; if (owner.has(key(...p))) continue;
    const t = { cells: [p], leaves: 0, built: false }; owner.set(key(...p), t); trees.push(t); let foot = p[1];
    for (let q = 0; q < t.cells.length; q++) { const [x, y, z] = t.cells[q]; foot = Math.min(foot, y); for (const [a, b, d] of AROUND) { const n = [x + a, y + b, z + d]; if (LOGS.has(get(...n)) && !owner.has(key(...n))) { owner.set(key(...n), t); t.cells.push(n); } } }
    t.built = t.cells.some(([x, y, z]) => y > foot + 2 && DIRS.some(([a, b, d]) => firm(get(x + a, y + b, z + d)))); }
  let ring = trees.flatMap(t => t.cells.map(p => [p, t])); for (let n = 0; ring.length && n < 12; n++) { const next = []; for (const [[x, y, z], t] of ring) for (const [a, b, d] of DIRS) { const p = [x + a, y + b, z + d]; if (LEAVES.has(get(...p)) && !owner.has(key(...p))) { owner.set(key(...p), t); t.leaves++; t.cells.push(p); next.push([p, t]); } } ring = next; }
  let n = 0; for (const t of trees) { if (t.built || !t.leaves) continue; if (!parts.some(on => { const k = t.cells.filter(([x, , z]) => on(x >> 4, z >> 4)).length; return k > 0 && k < t.cells.length; })) continue; n++;
    for (const [x, y, z] of t.cells) chunkAt(x, z).setVoxel(x & 15, y, z & 15, B.AIR);
    for (const [x, y, z] of t.cells) for (let q = y + 1; THIN.has(get(x, q, z)) && !get(x, q - 1, z); q++) chunkAt(x, z).setVoxel(x & 15, q, z & 15, B.AIR); }
  return n;
}
