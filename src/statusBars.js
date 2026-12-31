// The health and hunger bars as Minecraft Java draws them: the same icons from the same sheet (gui/icons.png), at the
// same places, with the same colours for effects and the same movements (net.minecraft Gui.renderHearts, renderFood).
// `StatusBars` works out what every icon shows; `drawBar` puts that into a bar's elements. style: statusBars.css.

/** Where the icons are in the sheet, in its pixels; each is 9 x 9. `flash` is the pale one of a heart just lost. */
export const HEARTS = {
  normal: { full: [52, 0], half: [61, 0], flash: [70, 0], flashHalf: [79, 0] },
  poison: { full: [88, 0], half: [97, 0], flash: [106, 0], flashHalf: [115, 0] },
  wither: { full: [124, 0], half: [133, 0], flash: [142, 0], flashHalf: [151, 0] },
  absorption: { full: [160, 0], half: [169, 0] },
};
export const HEART_EMPTY = [16, 0], HEART_EMPTY_FLASH = [25, 0];
/** Hardcore's hearts, the ones with dark eyes: every heart above again, this much lower in the sheet. */
export const HARDCORE_ROW = 45;
export const isHardcore = (player) => Boolean(player?.game?.settings?.hardcore);
export const FOOD = {
  normal: { empty: [16, 27], full: [52, 27], half: [61, 27] },
  hunger: { empty: [133, 27], full: [88, 27], half: [97, 27] },
};
/** The game's screen pixels for one of the sheet's. */
export const HUD_SCALE = 2;
/** Every icon has this many layers, top first; one not used shows an empty part of the sheet. */
const LAYERS = 3, NOTHING = [200, 200];

/** The colour of the hearts: "poison overrides wither, which overrides absorption" (wiki, Health). */
export const heartKind = (player) => ['poison', 'wither'].find((effect) => player.hasStatusEffect?.(effect)) ?? 'normal';

const icon = (layers, dy = 0) => ({ layers, dy });

export class StatusBars {
  constructor(random = Math.random) {
    this.random = random;
    this.time = 0; // in game ticks
    this.shakes = [];
    this.shakenAt = -1;
    this.last = null; // the health seen last
    this.shown = 0; // the health before the hit: its hearts stay, pale, while the bar flashes
    this.shownFrom = 0;
    this.flashUntil = 0;
  }

  /** Time passes (not while the game is paused): `dt` in seconds. */
  advance(dt) { this.time += dt * 20; }

  /** What the bars show now: `hearts` from the left (ten a row, rows going up), `food` from the right. */
  look(player) {
    const tick = Math.floor(this.time);
    const health = Math.max(0, Math.ceil(player.health ?? 20)), absorption = Math.max(0, Math.ceil(player.absorption || 0));
    if (this.last === null) { this.last = this.shown = health; this.shownFrom = tick; }
    if (health < this.last) { this.shownFrom = tick; this.flashUntil = tick + 20; } else if (health > this.last) { this.shownFrom = tick; this.flashUntil = tick + 10; }
    if (tick - this.shownFrom > 20) { this.shown = health; this.shownFrom = tick; }
    this.last = health;
    if (health > this.shown) this.shown = health;
    const flash = this.flashUntil > tick && Math.floor((this.flashUntil - tick) / 3) % 2 === 1;

    const maxHealth = player.maxHealth || 20;
    const own = Math.max(10, Math.ceil(maxHealth / 2)), extra = Math.ceil(absorption / 2);
    // The small random steps are thrown once a tick, so that a frame in between draws nothing new.
    const low = health + absorption <= 4;
    if (this.shakenAt !== tick) {
      this.shakenAt = tick;
      this.shakes = low ? Array.from({ length: own + extra }, () => Math.floor(this.random() * 2)) : [];
      const hungry = !((player.saturation ?? 1) > 0) && tick % (Math.max(0, Math.ceil(player.hunger ?? 20)) * 3 + 1) === 0;
      this.foodShakes = hungry ? Array.from({ length: 10 }, () => Math.floor(this.random() * 3) - 1) : [];
    }
    const wave = player.hasStatusEffect?.('regeneration') ? tick % Math.ceil(maxHealth + 5) : -1;

    const kind = heartKind(player), sprites = HEARTS[kind], gold = kind === 'normal' ? HEARTS.absorption : sprites;
    const hearts = [], row = isHardcore(player) ? HARDCORE_ROW : 0;
    for (let i = 0; i < own + extra; i++) {
      const at = i * 2, layers = [];
      if (i >= own) layers.push(at - own * 2 + 1 === absorption ? gold.half : gold.full);
      if (at < health) layers.push(at + 1 === health ? sprites.half : sprites.full);
      if (flash && i < own && at < this.shown) layers.push(at + 1 === this.shown ? sprites.flashHalf : sprites.flash);
      layers.push(flash ? HEART_EMPTY_FLASH : HEART_EMPTY);
      hearts.push(icon(row ? layers.map(([u, v]) => [u, v + row]) : layers, (this.shakes[i] ?? 0) - (i === wave ? 2 : 0)));
    }

    const points = Math.max(0, Math.ceil(player.hunger ?? 20)), foodSprites = player.hasStatusEffect?.('hunger') ? FOOD.hunger : FOOD.normal;
    const food = Array.from({ length: 10 }, (_, i) => {
      const at = i * 2, layers = [];
      if (at < points) layers.push(at + 1 === points ? foodSprites.half : foodSprites.full);
      layers.push(foodSprites.empty);
      return icon(layers, this.foodShakes[i] ?? 0);
    });
    return { hearts, food };
  }
}

/** Make a bar's icons. */
export function buildBar(element, count, doc = document) {
  element.innerHTML = '';
  for (let i = 0; i < count; i++) {
    const el = doc.createElement('div');
    el.className = 'stat-icon hud-sprite';
    element.appendChild(el);
  }
}

/** Show `icons` in a bar's elements. */
export function drawBar(element, icons) {
  // More than ten hearts go in rows, closer together the more there are, as Java stacks them.
  const rows = Math.ceil(icons.length / 10), step = Math.max(10 - (rows - 2), 3) * HUD_SCALE;
  for (let i = 0; i < icons.length; i++) {
    const { style } = element.children[i] ?? {};
    if (!style) return;
    const layers = [...icons[i].layers];
    while (layers.length < LAYERS) layers.push(NOTHING);
    style.backgroundPosition = layers.map(([u, v]) => `${-u * HUD_SCALE}px ${-v * HUD_SCALE}px`).join(', ');
    style.transform = icons[i].dy ? `translateY(${icons[i].dy * HUD_SCALE}px)` : '';
    if (i >= 10) style.marginBottom = `${step - 9 * HUD_SCALE}px`;
  }
}
