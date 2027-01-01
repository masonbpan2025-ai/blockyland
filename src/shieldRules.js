// The shield. It is held in the left hand and used by crouching (Shift): then it stops every projectile and blow that
// comes at the front of the upper body, and only while it is in use. A blow from an axe is stopped too, but the shield
// cannot be used for the next 5 seconds (pvpCombat.js SHIELD_DISABLE_SECONDS). Two things get past it: what was shot from
// a crossbow with Piercing, and anything at all while its holder draws a bow or loads a crossbow, which takes both hands.
import { ITEMS } from './blocks.js';

/** The bottom of what a shield covers, in blocks above the feet: the top of the legs. Lower down, it is not in the way. */
export const SHIELD_BOTTOM = 0.7;

/** What no shield stops, wherever it comes from. */
const PASSES = new Set(['fall', 'starvation', 'void', 'wither', 'drowning', 'suffocation', 'magic', 'dragon_breath', 'sonic_boom', 'outside_border']);

export const leftHandShield = (player) => {
  const item = player?.inventory?.getOffhandItem?.();
  return item?.id === 'shield' ? item : null;
};

/** Is the player drawing a bow or loading a crossbow? A crossbow that is loaded already leaves the hand free. */
export const handsBusy = (player) => player.bowDraw > 0 || player.crossbowDraw > 0;

/** Is the player holding the shield up now? Crouching, on their feet, with a shield in the left hand that is not knocked out, and no bow being drawn. */
export function usesShield(player) {
  return Boolean(player.isSneaking && !player.isFlying && !player.isSwimming && !player.isDead
    && leftHandShield(player) && !(player.shieldDisabledTimer > 0) && !handsBusy(player));
}

/**
 * Does the raised shield stop this hit? `from` is where it comes from (a projectile: a point back along its flight);
 * harm that comes from nowhere -- fire, poison, a command -- is not stopped. `hitY` is the height it strikes at, when
 * that is known: a shot at the legs passes under the shield. `piercing`: shot from a crossbow with that enchantment.
 */
export function shieldStops(player, { from, type, hitY = null, piercing = false }) {
  if (piercing || handsBusy(player)) return false;
  if (!player.isBlocking || player.shieldDisabledTimer > 0 || !leftHandShield(player) || PASSES.has(type)) return false;
  if (!from || !Number.isFinite(from.x) || !Number.isFinite(from.z)) return false;
  if (hitY !== null && hitY < player.position.y + SHIELD_BOTTOM) return false;
  // In front: within the half circle the player faces.
  return -Math.sin(player.yaw) * (from.x - player.position.x) - Math.cos(player.yaw) * (from.z - player.position.z) >= 0;
}

/** Where a projectile came from: a point back along its flight. */
export const behindShot = (position, velocity) => position.clone().addScaledVector(velocity, -1);

const ALWAYS_ARMED = { vindicator: 'iron_axe', piglin_brute: 'golden_axe' };
/** The id of what a mob strikes with in its right hand, or null. */
export function mobWeapon(mob) {
  const held = mob?.weapon ?? mob?.equipment?.weapon ?? null;
  const id = typeof held === 'object' ? held?.id : held;
  return ITEMS[id] ? id : ALWAYS_ARMED[mob?.type] ?? null;
}
