// The crossbow's rules (https://minecraft.wiki/w/Crossbow), without anything drawn: what it loads, how long that takes,
// and its picture. The shooting is crossbow.js.
import { isTippedArrow } from './tippedArrows.js';

/** Seconds to load. The wiki's is 1.25; this game's is 1, as its maker asked. Quick Charge takes a quarter off a level. */
export const LOAD_SECONDS = 1;
export const loadSeconds = (quickCharge = 0) => Math.max(0.25, LOAD_SECONDS - 0.25 * quickCharge);

export const isArrow = (id) => id === 'arrow' || id === 'spectral_arrow' || isTippedArrow(id);
const THROWN = new Set(['firework_rocket', 'snowball', 'egg', 'ender_pearl', 'wind_charge', 'fire_charge', 'experience_bottle', 'trident']);
/** Anything a crossbow shoots. Java's shoots arrows and firework rockets; this one, all that can be thrown. */
export const isCrossbowAmmo = (id) => typeof id === 'string' && (isArrow(id) || THROWN.has(id) || /^(splash|lingering)_potion/.test(id));

/**
 * The stack it loads from: whatever it can shoot in the off hand, else the first arrow, hotbar before storage. Only
 * arrows are taken from the inventory (Java asks the same of rockets), so ender pearls are never shot by accident.
 */
export function crossbowAmmo({ offhand = null, hotbar = [], storage = [] }) {
  const usable = (item) => Boolean(item && !item.isBlock && item.count > 0);
  if (usable(offhand) && isCrossbowAmmo(offhand.id)) return offhand;
  return [...hotbar, ...storage].find((item) => usable(item) && isArrow(item.id)) ?? null;
}

/** Durability a shot costs: 1, a firework rocket 3; Multishot three times that. */
export const shotWear = (id, shots = 1) => (id === 'firework_rocket' ? 3 : 1) * shots;

/** Its picture, `drawn` of the way (0 to 1) into loading (Java's item model: 0, 0.58, 1) or `loaded` with an item id. */
export function crossbowPicture(drawn = 0, loaded = null) {
  if (loaded) return loaded === 'firework_rocket' ? 'crossbow_firework' : 'crossbow_arrow';
  if (!(drawn > 0)) return 'crossbow';
  return drawn < 0.58 ? 'crossbow_pulling_0' : drawn < 1 ? 'crossbow_pulling_1' : 'crossbow_pulling_2';
}
