// Turtle eggs in the world: https://minecraft.wiki/w/Turtle_Egg. A nest of 1 to 4 eggs is one block; on sand it hatches
// into as many baby turtles after four to five days, whose home is that place. One whose block is broken is gone.
import { BLOCKS } from './blocks.js';
import { isSandBlock } from './turtleBehavior.js';

const DAY = 1200;
export const HATCH_SECONDS = { min: 4 * DAY, max: 5 * DAY };

export function startNest(manager, nest, random = Math.random) {
  nest.left ??= HATCH_SECONDS.min + random() * (HATCH_SECONDS.max - HATCH_SECONDS.min);
  nest.dimension = manager.world?.dimension ?? 'overworld';
  if (manager.world?.getVoxel?.(nest.x, nest.y, nest.z) === BLOCKS.AIR) manager.world.setVoxel?.(nest.x, nest.y, nest.z, BLOCKS.TURTLE_EGG);
  return nest;
}

export function updateNests(manager, dt) {
  const nests = manager.turtleEggs;
  if (!nests?.size) return;
  for (const [key, nest] of nests) {
    if (nest.dimension !== (manager.world.dimension ?? 'overworld')) continue;
    if (!isSandBlock(manager.blockNameAt(nest.x, nest.y - 1, nest.z))) continue;
    nest.left -= dt;
    if (nest.left > 0) continue;
    nests.delete(key);
    if (manager.world.getVoxel(nest.x, nest.y, nest.z) !== BLOCKS.TURTLE_EGG) continue; // broken, or dug up
    manager.world.setVoxel(nest.x, nest.y, nest.z, BLOCKS.AIR);
    for (let i = 0; i < nest.count; i++) manager.spawnMob('turtle', nest.x + 0.3 + (i % 2) * 0.4, nest.y, nest.z + 0.3 + (i >> 1) * 0.4, { isBaby: true });
  }
}

/** For the save, and back from it. */
export const captureNests = (manager) => [...(manager?.turtleEggs?.values?.() ?? [])].map(({ x, y, z, count, left, dimension }) => ({ x, y, z, count, left, dimension }));
export function restoreNests(manager, saved) {
  if (!manager) return;
  manager.turtleEggs = new Map();
  for (const n of Array.isArray(saved) ? saved : []) {
    if (![n?.x, n?.y, n?.z, n?.count, n?.left].every(Number.isFinite)) continue;
    manager.turtleEggs.set(`${n.x},${n.y},${n.z}`, { x: n.x, y: n.y, z: n.z, count: Math.max(1, Math.min(4, n.count)), cracks: 0, left: n.left, dimension: String(n.dimension ?? 'overworld') });
  }
}
