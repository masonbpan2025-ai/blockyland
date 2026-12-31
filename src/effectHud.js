// The player's effects in the top right corner of the view: Minecraft Java's icons in Java's frame, one under another,
// the one applied first at the top (statusEffects.js MAX_PLAYER_EFFECTS: three at most). In its last ten seconds an
// icon blinks, faster toward the end, as in Java (Gui.renderEffects). The game and the Player Inspector both use this.
// style: statusBars.css.
import { EFFECTS } from './statusEffects.js';

const NUMERALS = ['', '', ' II', ' III', ' IV', ' V', ' VI'];
export const effectIcon = (id) => `/assets/gui/effects/${id}.png`;
export const effectLabel = (id, level = 1) => `${EFFECTS[id]?.name ?? id.replaceAll('_', ' ')}${NUMERALS[level] ?? ` ${level}`}`;

/** How solid an icon is with `seconds` of its effect left: Java's blink over the last 200 ticks. */
export function iconOpacity(seconds) {
  const ticks = Math.floor(seconds * 20);
  if (!(ticks <= 200)) return 1;
  const gone = 10 - Math.floor(ticks / 20);
  return Math.min(0.5, Math.max(0, ticks / 100)) + Math.cos(ticks * Math.PI / 5) * Math.min(0.25, Math.max(0, gone / 40));
}

/** What the corner shows, top to bottom. */
export function effectList(player) {
  return [...(player?.statusEffects?.entries?.() ?? [])].filter(([id]) => EFFECTS[id])
    .map(([id, { duration, level = 1 }]) => ({ id, level, opacity: Math.round(iconOpacity(duration) * 20) / 20 }));
}

/** Show the player's effects in `element`. Nothing is touched while nothing changes. */
export function drawEffects(element, player, doc = globalThis.document) {
  if (!element) return;
  const list = effectList(player), key = list.map((e) => `${e.id}.${e.level}`).join();
  if (element.effectKey !== key) {
    element.effectKey = key;
    element.replaceChildren(...list.map(({ id, level }) => {
      const frame = doc.createElement('div'), icon = doc.createElement('img');
      frame.className = 'effect-frame';
      frame.dataset.effect = id;
      icon.src = effectIcon(id);
      icon.alt = frame.title = effectLabel(id, level);
      frame.append(icon);
      return frame;
    }));
  }
  list.forEach(({ opacity }, i) => { const { style } = element.children[i].firstChild; if (style.opacity !== String(opacity)) style.opacity = String(opacity); });
}
