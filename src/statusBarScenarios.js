// The Player Inspector's "Health and hunger bars" cases: what the bars above the hotbar show for the game's own player
// under each effect (statusBars.js), against Minecraft Java. The page draws the same bars under the player.
import * as THREE from 'three';
import { Player } from './player.js';
import { StatusBars, HEARTS, FOOD, HEART_EMPTY } from './statusBars.js';

/** What the page offers to look at. */
export const BAR_EFFECTS = [['None', ''], ['Hunger', 'hunger'], ['Poison', 'poison'], ['Wither', 'wither'], ['Poison and Wither', 'poison,wither'],
  ['Regeneration', 'regeneration'], ['Absorption', 'absorption']];

/**
 * Set the player up for the bars: `{ effects, health, hunger, saturation, maxHealth, hit }`. `hit` is a loop of losing
 * that much health and getting it back, 2 s each.
 */
export function stageBars(player, { effects = [], health = 20, hunger = 20, saturation = 5, maxHealth = 20, hit = 0 } = {}, t = 0) {
  player.maxHealth = maxHealth;
  player.health = health - (hit && t % 4 >= 1 && t % 4 < 3 ? hit : 0);
  player.hunger = hunger;
  player.saturation = saturation;
  for (const effect of [...player.statusEffects.keys()]) if (!effects.includes(effect)) player.clearStatusEffect(effect);
  if (!effects.includes('absorption')) player.absorption = 0;
  for (const effect of effects) if (!player.hasStatusEffect(effect)) player.applyStatusEffect(effect, 600, 1);
  return player;
}

const verdict = (checks) => ({ ok: checks.every(([ok]) => ok), detail: checks.map(([ok, text]) => `${ok ? '✓' : '✗'} ${text}`).join('\n') });
const shows = (icon, sprite) => icon.layers.includes(sprite);
const freshPlayer = () => {
  const p = new Player(new THREE.PerspectiveCamera(), {}, { getVoxel: () => 0 }, {});
  p.gamemode = 'survival';
  return p;
};
/** The bars at once, and at every tick of `seconds`. */
function seen(bars, seconds = 0, player = freshPlayer()) {
  const status = new StatusBars(), looks = [];
  for (let tick = 0; tick <= seconds * 20; tick++) {
    stageBars(player, bars, tick / 20);
    looks.push(status.look(player));
    status.advance(1 / 20 + 1e-9);
  }
  return looks;
}
const all = (icons, sprite) => icons.every((icon) => shows(icon, sprite));

export function statusBarScenarios() {
  const group = 'Health and hunger bars';
  const add = (id, title, rule, bars, run) => ({ id: `bars-${id}`, group, title, rule, view: { yaw: Math.PI, bars }, run: () => verdict(run(bars)) });
  return [
    add('normal', 'Ten red hearts and ten drumsticks, halves and empty ones', 'Java Gui.renderHearts and renderFood: ten icons each, a point is half an icon. Hearts empty from the right end, the hunger bar from the left.',
      { health: 13, hunger: 7 }, (bars) => {
        const [{ hearts, food }] = seen(bars);
        return [[hearts.length === 10 && food.length === 10, 'ten of each'],
          [all(hearts.slice(0, 6), HEARTS.normal.full) && shows(hearts[6], HEARTS.normal.half) && hearts.slice(7).every((h) => h.layers.length === 1 && shows(h, HEART_EMPTY)), '13 health: six hearts and a half from the left, three empty'],
          [all(food.slice(0, 3), FOOD.normal.full) && shows(food[3], FOOD.normal.half) && food.slice(4).every((f) => f.layers.length === 1), '7 hunger: three drumsticks and a half from the right, six empty']];
      }),
    add('hunger', 'Hunger: the hunger bar turns green', 'With the Hunger effect the drumsticks and their empty places turn green; the hearts stay red.', { effects: ['hunger'], hunger: 13 }, (bars) => {
      const [{ hearts, food }] = seen(bars);
      return [[all(food.slice(0, 6), FOOD.hunger.full) && shows(food[6], FOOD.hunger.half), 'the drumsticks are the green ones'], [all(food, FOOD.hunger.empty), 'and so are the empty places behind them'], [all(hearts, HEARTS.normal.full), 'the hearts stay red']];
    }),
    add('poison', 'Poison: the hearts turn yellowish', 'With the Poison effect the hearts take Java\'s poisoned colour, a yellowish green; the hunger bar does not change.', { effects: ['poison'], health: 15 }, (bars) => {
      const [{ hearts, food }] = seen(bars);
      return [[all(hearts.slice(0, 7), HEARTS.poison.full) && shows(hearts[7], HEARTS.poison.half), 'every heart left is a poisoned one'], [all(food, FOOD.normal.full), 'the hunger bar stays as it is']];
    }),
    add('wither', 'Wither: the hearts turn black', 'With the Wither effect the hearts turn black.', { effects: ['wither'], health: 15 }, (bars) => {
      const [{ hearts }] = seen(bars);
      return [[all(hearts.slice(0, 7), HEARTS.wither.full) && shows(hearts[7], HEARTS.wither.half), 'every heart left is a withered one']];
    }),
    add('both', 'Poison and Wither together: the poisoned colour shows', 'Wiki, Health: "poison overrides wither, which overrides absorption".', { effects: ['wither', 'poison'] }, (bars) => {
      const player = freshPlayer(), [both] = seen(bars, 0, player), [after] = seen({ effects: ['wither'] }, 0, player), [cured] = seen({}, 0, player);
      return [[all(both.hearts, HEARTS.poison.full), 'both: poisoned hearts'], [all(after.hearts, HEARTS.wither.full), 'the poison over: black'], [all(cured.hearts, HEARTS.normal.full), 'both over: red again']];
    }),
    add('absorption', 'Absorption: golden hearts in a row above', 'Absorption adds its own golden hearts after the player\'s, ten to a row.', { effects: ['absorption'] }, (bars) => {
      const [{ hearts }] = seen(bars);
      return [[hearts.length === 12 && all(hearts.slice(0, 10), HEARTS.normal.full), 'the ten red hearts are as they were'], [all(hearts.slice(10), HEARTS.absorption.full), 'two golden ones above them (Absorption I: 4 health)']];
    }),
    add('hit', 'A hit makes the bar flash, showing the hearts lost', 'Java Gui.renderPlayerHealth: after a hit the hearts flash for a second (20 ticks), those just lost in a pale colour.', { hit: 6 }, (bars) => {
      const looks = seen(bars, 2.5), flashed = looks.filter(({ hearts }) => shows(hearts[9], HEARTS.normal.flash)).length;
      return [[!shows(looks[10].hearts[9], HEARTS.normal.flash), 'no flash before the hit'], [flashed > 3 && flashed < 20, `the lost hearts flash (pale in ${flashed} ticks of 20)`], [looks.at(-1).hearts.slice(7).every((h) => h.layers.length === 1), 'then they are gone']];
    }),
    add('low', 'At 4 health or less the hearts shake', 'Wiki, Health: the bar begins to shake at two hearts or less.', { health: 4 }, (bars) => {
      const moved = (list) => list.some(({ hearts }) => hearts.some((h) => h.dy !== 0));
      return [[moved(seen(bars, 1)), '4 health: they shake'], [!moved(seen({ health: 5 }, 1)), '5 health: they are still']];
    }),
    add('regeneration', 'Regeneration: a wave goes through the hearts', 'With Regeneration one heart after the other jumps up by two pixels.', { effects: ['regeneration'], health: 12 }, (bars) => {
      const wave = seen(bars, 0.45).map(({ hearts }) => hearts.findIndex((h) => h.dy === -2));
      return [[wave.slice(0, 10).every((at, i) => at === i), 'from the first heart to the tenth, one a tick']];
    }),
    add('starving', 'With no saturation left the hunger bar trembles', 'Wiki, Hunger: once saturation is gone the hunger bar shakes from time to time, more often the hungrier.', { hunger: 6, saturation: 0 }, (bars) => {
      const trembles = (b) => seen(b, 10).filter(({ food }) => food.some((f) => f.dy !== 0)).length;
      const some = trembles(bars), more = trembles({ hunger: 1, saturation: 0 });
      return [[some > 0, `6 hunger: ${some} times in 10 s`], [more > some, `1 hunger: ${more} times`], [trembles({ hunger: 6, saturation: 2 }) === 0, 'with saturation: never']];
    }),
  ];
}
