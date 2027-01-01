// Placing a solid block where something thin stands: a flower, grass, a crop, a cobweb, coral, fire, a layer of snow or a
// moss carpet gives way, and the block takes its place. (Java does so for grass, fire, snow and the like; this game for
// every plant and the cobweb too.) Nothing drops. What a player builds with -- torches, ladders, rails, redstone, doors
// standing open -- is not replaced: a block goes beside it.
import { BLOCKS, BLOCK_DEFS } from './blocks.js';

const THIN = new Set(Object.entries(BLOCKS).filter(([name]) => /_CORAL_WALL_FAN$|^SNOW_LAYER$|^VINES?$|^PINK_PETALS$|^(PALE_)?MOSS_CARPET$/.test(name)).map(([, id]) => id));

// A sapling in a pot is a pot.
const POTTED = new Set(Object.entries(BLOCKS).filter(([name]) => /^POTTED_/.test(name)).map(([, id]) => id));

export const isSemiSolid = (id) => (Boolean(BLOCK_DEFS[id]?.plant) && !POTTED.has(id)) || THIN.has(id);
export const isSolid = (id) => { const def = BLOCK_DEFS[id]; return Boolean(def) && id !== BLOCKS.AIR && def.solid !== false && !def.plant && !def.liquid && !THIN.has(id); };

/** Every semi-solid block, by name: `[{ name, ids }]` (a crop has a block for each stage it grows through). */
export function semiSolidBlocks() {
  const byName = new Map();
  for (const id of new Set(Object.values(BLOCKS))) if (isSemiSolid(id)) { const { name } = BLOCK_DEFS[id]; byName.set(name, [...(byName.get(name) ?? []), id]); }
  return [...byName].map(([name, ids]) => ({ name, ids })).sort((a, b) => a.name.localeCompare(b.name));
}

/** The cell a block goes into when `target` ({ x, y, z, normal }) is clicked: the target's own if it gives way, else the one beside. */
export function placementCell(world, target, blockId) {
  if (isSolid(blockId) && isSemiSolid(world.getVoxel(target.x, target.y, target.z))) return [target.x, target.y, target.z];
  return [target.x + target.normal.x, target.y + target.normal.y, target.z + target.normal.z];
}

/** Where the other half of a two-block plant is, if there is one at this place: it goes with it. */
export function otherHalfAt(world, x, y, z) {
  const id = world.getVoxel(x, y, z), at = id === BLOCKS.SUNFLOWER ? [y - 1, BLOCKS.SUNFLOWER_STALK] : id === BLOCKS.SUNFLOWER_STALK ? [y + 1, BLOCKS.SUNFLOWER] : null;
  return at && world.getVoxel(x, at[0], z) === at[1] ? [x, at[0], z] : null;
}
