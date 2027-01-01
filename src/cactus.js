// The cactus (https://minecraft.wiki/w/Cactus). It pricks a player or a mob that touches any side of it, its top or its
// underside: 1 health every half second. And this game's own rule for towers of it: one cactus stands on another as high
// as anyone likes, but two towers may not stand side by side. Of two that touch, the lower breaks; if they are as high
// as each other, both do. Corner to corner is not touching.
import { BLOCKS } from './blocks.js';

export const CACTUS = { damage: 1, every: 0.5, touch: 0.13 };
const SIDES = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const UNHURT = new Set(['ender_dragon', 'armor_stand']);
const isCactus = (world, x, y, z) => world.getVoxel(x, y, z) === BLOCKS.CACTUS;

/** Whether a body (feet at `at`, `width` wide, `height` high) is against a cactus. Who walks stops just short of a block, hence the margin. */
export function touchesCactus(world, at, width, height) {
  const r = width / 2 + CACTUS.touch, floor = Math.floor;
  for (let y = floor(at.y - CACTUS.touch); y <= floor(at.y + height + CACTUS.touch); y++) {
    // Beside it, over it or under it; not past its edge at a slant.
    const level = y < at.y + height && y + 1 > at.y;
    for (let x = floor(at.x - r); x <= floor(at.x + r); x++) for (let z = floor(at.z - r); z <= floor(at.z + r); z++) {
      if (!isCactus(world, x, y, z)) continue;
      const overX = x < at.x + width / 2 && x + 1 > at.x - width / 2, overZ = z < at.z + width / 2 && z + 1 > at.z - width / 2;
      if (level + overX + overZ >= 2) return true;
    }
  }
  return false;
}

/** One tick for a player. */
export function cactusHurtsPlayer(player, dt) {
  player.cactusIn = Math.max(0, (player.cactusIn ?? 0) - dt);
  if (player.cactusIn > 0 || player.isDead || !player.world?.getVoxel) return;
  if (!touchesCactus(player.world, player.position, player.width ?? 0.6, player.isSneaking ? 1.5 : player.height ?? 1.8)) return;
  player.cactusIn = CACTUS.every;
  player.takeDamage(CACTUS.damage, null, 'cactus');
}

/** One tick for every mob; looked at ten times a second. */
export function cactusHurtsMobs(manager, dt) {
  manager.cactusLook = (manager.cactusLook ?? 0) + dt;
  if (manager.cactusLook < 0.1) return;
  const passed = manager.cactusLook;
  manager.cactusLook = 0;
  for (const mob of [...manager.mobs]) {
    if (!(mob.health > 0) || mob.dying || UNHURT.has(mob.type) || !mob.mesh) continue;
    mob.cactusIn = Math.max(0, (mob.cactusIn ?? 0) - passed);
    if (mob.cactusIn > 0) continue;
    const size = mob.width && mob.height ? mob : manager.getMobDimensions(mob.type), scale = mob.isBaby ? 0.5 : 1;
    if (!touchesCactus(manager.world, mob.mesh.position, size.width * scale, size.height * scale)) continue;
    mob.cactusIn = CACTUS.every - 0.01;
    manager.damageMob(mob, CACTUS.damage, null, true);
  }
}

/** The tower the cactus at a place is part of: where it stands, from `bottom` to `top`. */
export function cactusTower(world, x, y, z) {
  let bottom = y, top = y;
  while (isCactus(world, x, bottom - 1, z)) bottom--;
  while (isCactus(world, x, top + 1, z)) top++;
  return { x, z, bottom, top, height: top - bottom + 1 };
}

/** The blocks that break once a cactus has been put at a place: `[x, y, z]` each, from the top down. */
export function cactusBreaks(world, x, y, z) {
  if (!isCactus(world, x, y, z)) return [];
  const mine = cactusTower(world, x, y, z), lost = new Set();
  for (const [dx, dz] of SIDES) for (let h = mine.bottom; h <= mine.top; h++) {
    if (!isCactus(world, x + dx, h, z + dz)) continue;
    const other = cactusTower(world, x + dx, h, z + dz);
    if (other.height >= mine.height) lost.add(mine);
    if (other.height <= mine.height) lost.add(other);
    h = other.top;
  }
  return [...lost].flatMap((t) => Array.from({ length: t.height }, (_, i) => [t.x, t.top - i, t.z]));
}
