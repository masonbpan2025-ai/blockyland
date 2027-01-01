// What the Player Inspector shows around the player: the symbol of the effect being shown, and the numbers of health and
// hunger -- which a Creative player (or a spectator) does not have, as in the game.
import { MEASURES } from './liveStage.js';

/** Whether this player has health, hunger and experience bars. */
export const hasBars = (player) => !['creative', 'spectator'].includes(player?.gamemode);

/**
 * The effects whose symbols are in the corner, as something with `statusEffects` (effectHud.js drawEffects).
 * A demonstration shows its own effect's symbol and no other, from its start until the effect is switched off or another
 * takes its place: also while its player does not have the effect yet, has it no longer, or has what it turned into
 * (Bad Omen becomes Raid Omen). `chosen` are the effects switched on under the page's own choices; anything else shows
 * what its player has.
 */
export function symbolsOf({ playing = null, chosen = null, player }) {
  const only = playing?.effect ? [playing.effect] : chosen;
  return only ? { statusEffects: new Map([...only].map(([id, level]) => [id, { duration: Infinity, level }])) } : player;
}

const OF_BARS = new Set(['health', 'hunger']);
/** The rows of the table of numbers for one or two stages. A player without bars has no health and hunger to tell. */
export function numberRows(measures, stages) {
  return measures.filter((what) => !OF_BARS.has(what) || stages.some((s) => hasBars(s.player)))
    .map((what) => [MEASURES[what][0], ...stages.map((s) => (OF_BARS.has(what) && !hasBars(s.player) ? '—' : s.measure(what)))]);
}
