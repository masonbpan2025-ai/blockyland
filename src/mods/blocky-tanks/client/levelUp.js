// Blocky Tanks' level-up banner (pure, for the tests): what the screen says when the player levels up. A level-up
// that comes while the banner is still up joins it, so a shape worth three levels, or a run of quick ones, reads as
// one banner that counts every skill point they gave.

import { CLASSES, MAX_LEVEL, skillPointsForLevel } from '../logic/tanks.js';

/** How long the banner stays up, in seconds. The stylesheet's animation is given the same length (tankUI.js). */
export const BANNER_SECONDS = 2.6;

/** True when the tree offers `classId` a new class at a level above `from`, up to and including `level`. */
export function upgradeReached(classId, from, level) {
  const tree = CLASSES[classId]?.upgrades;
  return Boolean(tree) && Object.keys(tree).some(at => Number(at) > from && Number(at) <= level);
}

/**
 * The banner for a `levelUp` event `{ from, level }` of a player of class `classId`, at view time `now` (seconds).
 * `previous` is the last banner, if any: while it is still up and this level-up carries on from it, the two join and
 * the banner counts from where the first began. Returns `{ at, from, level, points, upgrade, title, detail }`.
 */
export function levelUpBanner(event, classId, previous = null, now = 0) {
  const joins = Boolean(previous) && now - previous.at < BANNER_SECONDS && previous.level === event.from;
  const from = joins ? previous.from : event.from;
  const level = event.level;
  const points = skillPointsForLevel(level) - skillPointsForLevel(from);
  const upgrade = upgradeReached(classId, from, level);
  const parts = [];
  if (upgrade) parts.push('Choose an upgrade (top left)');
  if (points > 0) parts.push(`+${points} skill point${points === 1 ? '' : 's'}: press 1-8`);
  if (level >= MAX_LEVEL) parts.push('Top level');
  return { at: now, from, level, points, upgrade, title: `Level ${level}!`, detail: parts.join(' · ') };
}
