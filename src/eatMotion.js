// How eating and drinking look, as Minecraft Java moves them (ItemInHandRenderer.applyEatTransform,
// LivingEntity.shouldTriggerItemUseEffects and spawnItemParticles): the food comes up to the mouth within a few ticks,
// bobs with every bite once the first fifth has gone by, and drops crumbs of itself every four ticks, and more at the
// last bite. Used by the player's own hand (heldItem.js), every player body in third person (playerPose.js; there Java
// has no such pose, so the arm is raised as Bedrock's is) and the crumbs (foodCrumbs.js).
export const CONSUME_TICKS = { default: 32, dried_kelp: 16, honey_bottle: 40 };
export const consumeSeconds = (id) => (CONSUME_TICKS[id] ?? CONSUME_TICKS.default) / 20;

/** `elapsed` seconds into something that takes `seconds`: how far up it is (0 to 1) and how high the bob (0 to 1). */
export function eatMotion(elapsed, seconds) {
  const left = Math.max(0, Math.min(1, 1 - elapsed / seconds));
  return { raise: 1 - left ** 27, bob: left < 0.8 ? Math.abs(Math.cos(left * seconds * 20 / 4 * Math.PI)) : 0 };
}

/** Crumbs a bite, and at the last one. */
export const BITE_CRUMBS = 5;
export const LAST_CRUMBS = 16;
/** The bites taken between two moments of eating: one every four ticks, after the first 21.875%. */
export function bitesBetween(before, after, seconds) {
  const ticks = Math.round(seconds * 20), first = ticks * 0.21875;
  let bites = 0;
  for (let tick = Math.floor(before * 20 + 1e-6) + 1; tick <= after * 20 + 1e-6 && tick < ticks; tick++) if (tick > first && (ticks - tick) % 4 === 0) bites++;
  return bites;
}

/** Drinks go down without crumbs. */
export const isDrink = (id) => typeof id === 'string' && /potion|bottle|milk/.test(id);
