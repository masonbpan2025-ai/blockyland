// Where a village's bells and job sites are. A villager looks for them 48 blocks around itself, far too many cells to
// read one by one, so each chunk's are listed once and listed again only after a block in it changes.
import { BLOCKS } from './blocks.js';
import { WORKSTATION_TO_PROFESSION } from './villagerEconomy.js';

const isPoi = new Uint8Array(65536);
isPoi[BLOCKS.BELL] = 1;
for (const id of Object.keys(WORKSTATION_TO_PROFESSION)) isPoi[id] = 1;

const listed = new WeakMap(); // chunk -> { revision, points }

function chunkPoints(chunk) {
  const known = listed.get(chunk), revision = chunk.weatherRevision ?? 0;
  if (known?.revision === revision) return known.points;
  const points = [], voxels = chunk.voxels, height = voxels.length / 256;
  if (voxels.some((id) => isPoi[id])) {
    for (let y = 0; y < height; y++) for (let z = 0; z < 16; z++) for (let x = 0; x < 16; x++) {
      const block = chunk.getVoxel(x, y, z);
      if (isPoi[block]) points.push({ x: chunk.cx * 16 + x, y, z: chunk.cz * 16 + z, block });
    }
  }
  listed.set(chunk, { revision, points });
  return points;
}

/** The bells and job sites within `radius` of a point, or null for a world that keeps no chunks to list. */
export function villagePoints(world, pos, radius = 48) {
  const near = (p) => (p.x + 0.5 - pos.x) ** 2 + (p.y - pos.y) ** 2 + (p.z + 0.5 - pos.z) ** 2 <= radius * radius;
  if (world?.chunks instanceof Map && world.getChunk) {
    const out = [], lo = (v) => Math.floor((v - radius) / 16), hi = (v) => Math.floor((v + radius) / 16);
    for (let cx = lo(pos.x); cx <= hi(pos.x); cx++) for (let cz = lo(pos.z); cz <= hi(pos.z); cz++) {
      const chunk = world.getChunk(cx, cz);
      if (chunk?.voxels) for (const p of chunkPoints(chunk)) if (near(p)) out.push(p);
    }
    return out;
  }
  if (world?.edits instanceof Map) { // the Mob Inspector's flat world
    const out = [];
    for (const [key, block] of world.edits) {
      if (!isPoi[block]) continue;
      const [x, y, z] = key.split(',').map(Number);
      if (near({ x, y, z })) out.push({ x, y, z, block });
    }
    return out;
  }
  return null;
}

export function nearestBell(world, pos, radius = 48) {
  let best = null, bestD = Infinity;
  for (const p of villagePoints(world, pos, radius) ?? []) {
    const d = (p.x + 0.5 - pos.x) ** 2 + (p.y - pos.y) ** 2 + (p.z + 0.5 - pos.z) ** 2;
    if (p.block === BLOCKS.BELL && d < bestD) { best = p; bestD = d; }
  }
  return best;
}
