// The player on fire.
//
// Touching fire or soul fire, standing on a magma block, or going into lava sets the player on fire. A fire burns for
// BURN_SECONDS and costs BURN_DAMAGE health over that time, one point every BURN_SECONDS / BURN_DAMAGE seconds, and
// never more: staying in the fire (or on the magma) keeps the player burning -- each touch restarts the 10 seconds --
// but adds no damage, so a burn costs three hearts however long it lasts. Water or rain puts it out; Fire Resistance
// keeps the player from catching fire; Creative and Spectator players do not burn. Lava keeps its own contact damage
// on top (4 every half second, as in Java): lava is meant to be deadly.
//
// Before this, the player went through heat.js (the mobs' rule): one block sampled at the middle of the feet, so a
// fire beside the player or under one foot did nothing, magma did nothing at all, soul fire did nothing, and a fire
// that did catch kept costing a point a second (8 s after fire, 15 s after lava) on top of a point a second while
// standing in it -- a walk through the Nether's fires and lava burned a player to death.
//
// The burn is kept on the player: `fireTicks` (seconds left, the field the rest of the game reads and that respawn and
// the mini-games clear), `isOnFire`, and this module's `burnTime` and `burnDealt` for the burn in progress. Anything
// that sets `fireTicks` (heat.js's igniteActor: Fire Aspect, a blaze's fireball, lightning) is burned by the same rule.
import { BLOCKS } from './blocks.js';
import { exposedToRain } from './weatherRules.js';
import { takesDamage } from './gameModeRules.js';

/** How long one fire burns, in seconds; a touch while burning starts it again. */
export const BURN_SECONDS = 10;
/** Health one fire costs in all (3 hearts), in even steps over BURN_SECONDS. */
export const BURN_DAMAGE = 6;
/** Seconds between the burn's points of damage. */
export const BURN_STEP = BURN_SECONDS / BURN_DAMAGE;
/** Lava's own contact damage and how often it bites (Java: 4, with the half-second hurt window). */
export const LAVA_DAMAGE = 4;
export const LAVA_INTERVAL = 0.5;

const EPS = 1e-6;

/** Is this player kept from burning at all: Creative, Spectator, Fire Resistance, or fire-immune? */
export function cannotBurn(player) {
  if (!player) return true;
  if (!takesDamage(player.gamemode, 'on_fire')) return true;
  if (player.fireImmune || player.isFireImmune) return true;
  return Boolean(player.hasStatusEffect?.('fire_resistance') || player.statusEffects?.fire_resistance);
}

/** The height of a lava cell's surface above its floor (heat.js's rule: a source or a fall is full, flowing lava lower). */
function lavaSurface(world, x, y, z) {
  const level = world.getLavaLevel?.(x, y, z) || 0;
  return level === 8 ? 1 : (8 - level) / 9;
}

/**
 * What hot thing the player's body touches now: 'lava', 'fire' (fire or soul fire anywhere in the body's box),
 * 'magma' (a magma block under either foot while standing on it, unless sneaking, as Java spares a sneaking player),
 * or null. Also whether any of the body is in water.
 */
export function burningContact(world, player) {
  const p = player?.position;
  if (!world?.getVoxel || !p) return { contact: null, inWater: false };
  const half = (player.width ?? 0.6) / 2 - 0.001;
  const height = player.height ?? 1.8;
  const x0 = Math.floor(p.x - half), x1 = Math.floor(p.x + half);
  const z0 = Math.floor(p.z - half), z1 = Math.floor(p.z + half);
  const y0 = Math.floor(p.y + 0.001), y1 = Math.floor(p.y + height - 0.001);
  let lava = false, fire = false, inWater = Boolean(player.inWater);
  for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) for (let y = y0; y <= y1; y++) {
    const id = world.getVoxel(x, y, z);
    if (id === BLOCKS.FIRE || id === BLOCKS.SOUL_FIRE) fire = true;
    else if (id === BLOCKS.WATER) inWater = true;
    else if (id === BLOCKS.LAVA && p.y < y + lavaSurface(world, x, y, z)) lava = true;
  }
  let magma = false;
  const below = Math.floor(p.y - 0.05);
  const standing = player.onGround !== false && p.y - (below + 1) < 0.05;
  if (standing && !player.isSneaking) {
    for (let x = x0; x <= x1 && !magma; x++) for (let z = z0; z <= z1; z++) {
      if (world.getVoxel(x, below, z) === BLOCKS.MAGMA_BLOCK) { magma = true; break; }
    }
  }
  return { contact: lava ? 'lava' : fire ? 'fire' : magma ? 'magma' : null, inWater };
}

/** End the burn in progress. */
export function extinguish(player) {
  player.fireTicks = 0;
  player.isOnFire = false;
  player.burnTime = 0;
  player.burnDealt = 0;
}

/** Set the player on fire for a whole burn (a touch while burning restarts it; the damage already dealt stands). */
export function ignitePlayer(player, seconds = BURN_SECONDS) {
  if (cannotBurn(player)) return false;
  player.fireTicks = Math.max(player.fireTicks > 0 ? player.fireTicks : 0, seconds);
  player.isOnFire = true;
  return true;
}

/**
 * One step of the burning rule, with no world: `contact` is what the body touches ('lava', 'fire', 'magma' or
 * null) and `wet` whether water or rain reaches it. Returns the damage to deal now, as [{amount, type}].
 */
export function stepBurning(player, dt, { contact = null, wet = false } = {}) {
  const hits = [];
  if (!player || !(dt > 0)) return hits;
  if (cannotBurn(player)) {
    if (player.fireTicks > 0 || player.isOnFire) extinguish(player);
    player.lavaTimer = 0;
    return hits;
  }
  // Lava bites on its own clock, as soon as the player is in it, whatever else is going on.
  if (contact === 'lava') {
    player.lavaTimer = (player.lavaTimer ?? 0) - dt;
    if (player.lavaTimer <= EPS) { hits.push({ amount: LAVA_DAMAGE, type: 'lava' }); player.lavaTimer = LAVA_INTERVAL; }
  } else player.lavaTimer = 0;

  if (wet) {
    if (player.fireTicks > 0 || player.isOnFire) extinguish(player);
    return hits;
  }
  if (contact) ignitePlayer(player, BURN_SECONDS);
  if (!(player.fireTicks > 0)) {
    if (player.isOnFire || player.burnTime || player.burnDealt) extinguish(player);
    return hits;
  }
  player.isOnFire = true;
  // The burn's clock runs only while there is fire left on it, so its last step lands as the fire goes out.
  const burning = Math.min(dt, player.fireTicks);
  player.burnTime = (player.burnTime ?? 0) + burning;
  const due = Math.min(BURN_DAMAGE, Math.floor(player.burnTime / BURN_STEP + EPS));
  const owed = due - (player.burnDealt ?? 0);
  if (owed > 0) { hits.push({ amount: owed, type: 'on_fire' }); player.burnDealt = due; }
  // A touch holds the fire at a full burn; away from it, the fire runs down.
  if (!contact) {
    player.fireTicks -= dt;
    if (player.fireTicks <= EPS) extinguish(player);
  }
  return hits;
}

/** The whole rule for one frame: read the world round the player, burn, and deal the damage through takeDamage. */
export function updatePlayerBurning(world, player, dt) {
  if (!player?.position || player.isDead) return [];
  const { contact, inWater } = burningContact(world, player);
  const weather = world?.game?.weather ?? world?.weather;
  const rain = !inWater && exposedToRain(weather, world, { x: player.position.x, y: player.position.y + 0.5, z: player.position.z });
  const hits = stepBurning(player, dt, { contact, wet: inWater || rain });
  for (const hit of hits) player.takeDamage?.(hit.amount, null, hit.type);
  return hits;
}
