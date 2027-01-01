// Falling onto a stalagmite, pointed dripstone that stands up from the floor (https://minecraft.wiki/w/Pointed_Dripstone),
// for a player and for a mob. This game's own rule: a fall of N blocks costs 2N health on one a block high, 3N on one two
// high, and so on, a time more for every block. It is that instead of the ordinary damage of a fall, so there are no
// blocks for free. As on the wiki, who takes no fall damage takes none here, and what hangs from a ceiling does nothing.
import { BLOCKS } from './blocks.js';

const stands = (world, x, y, z) => world?.getVoxel?.(x, y, z) === BLOCKS.POINTED_DRIPSTONE && world.structureOrientations?.get?.(`${x},${y},${z}`)?.verticalDirection !== 'down';

/** How many blocks high the stalagmite at a block is; 0 for none. */
export function stalagmiteHeight(world, x, y, z) {
  if (!stands(world, x, y, z)) return 0;
  let bottom = y, top = y;
  while (stands(world, x, bottom - 1, z)) bottom--;
  while (stands(world, x, top + 1, z)) top++;
  return top - bottom + 1;
}

/**
 * The damage of a fall of `fell` blocks that ended with the feet at `y`, if it came down on a stalagmite's tip; null if
 * not, and then it is an ordinary fall. The fall goes on through the dripstone to the floor: only what was above the tip
 * counts. A measured fall is a few hundredths off a whole number of blocks, which must not cost or save a point.
 */
export function stalagmiteDamage(world, x, y, z, fell) {
  const height = stalagmiteHeight(world, Math.floor(x), Math.floor(y + 0.1), Math.floor(z));
  let above = fell - height;
  if (Math.abs(above - Math.round(above)) < 0.06) above = Math.round(above);
  return height && above > 0 ? Math.floor((height + 1) * above) : null;
}
