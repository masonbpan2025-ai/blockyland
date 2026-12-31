// What each block is worth and how it breaks. `hp` is hits to break; Infinity takes TNT or a fireball.
// `pass` blocks shatter without turning the ball. `color` is the colour of the pieces that fly off.

const block = (hp, points, color, extra = {}) => Object.freeze({ hp, points, color, ...extra });

export const KINDS = Object.freeze({
  grass: block(1, 50, 0x6aa84f),
  dirt: block(1, 50, 0x8a5f3c),
  stone: block(1, 60, 0x8b8b8b),
  cobble: block(2, 90, 0x747a7a),
  bricks: block(2, 100, 0xa4513f),
  iron_ore: block(2, 120, 0xd8af93),
  diamond_ore: block(2, 200, 0x5decf5),
  diamond: block(3, 300, 0x5decf5),
  gold: block(1, 150, 0xf9d849),
  emerald: block(1, 150, 0x2fd96b),
  redstone: block(1, 120, 0xd21f12),
  lapis: block(1, 120, 0x2f5fd0),
  magma: block(1, 140, 0xff7a1a, { drop: 'fire', dropChance: 0.3 }),
  tnt: block(1, 100, 0xe0402a, { explodes: true }),
  obsidian: block(Infinity, 400, 0x3b2a5c),
  glass_red: block(1, 40, 0xe0474c, { pass: true }),
  glass_orange: block(1, 40, 0xf08a32, { pass: true }),
  glass_yellow: block(1, 40, 0xf2da45, { pass: true }),
  glass_green: block(1, 40, 0x7ed23f, { pass: true }),
  glass_blue: block(1, 40, 0x4a80f0, { pass: true }),
  glass_purple: block(1, 40, 0xb054e8, { pass: true }),
  bone: block(1, 100, 0xe8dfc2),
  eye: block(3, 500, 0xffc53a),
});

/** The falling power-ups. `seconds` is how long a timed one lasts; `weight` how often it drops. */
export const POWERS = Object.freeze({
  multi: Object.freeze({ label: 'Multi-ball', color: 0x4cc4ff, weight: 24 }),
  fire: Object.freeze({ label: 'Fireball', color: 0xff8a1f, weight: 16, seconds: 8 }),
  wide: Object.freeze({ label: 'Wide paddle', color: 0x7dff4a, weight: 24, seconds: 14 }),
  slow: Object.freeze({ label: 'Slow potion', color: 0x35d07a, weight: 14, seconds: 8 }),
  bolt: Object.freeze({ label: 'Lightning', color: 0xffd23a, weight: 14 }),
  heart: Object.freeze({ label: 'Extra life', color: 0xff3344, weight: 8 }),
});

export const PADDLES = Object.freeze({
  diamond: Object.freeze({ label: 'Diamond', note: 'Balanced', width: 2.7, speed: 1, score: 1 }),
  lapis: Object.freeze({ label: 'Lapis', note: 'Slower ball', width: 2.5, speed: 0.88, score: 0.9 }),
  redstone: Object.freeze({ label: 'Redstone', note: 'Wide, faster ball', width: 3.3, speed: 1.1, score: 1 }),
  gold: Object.freeze({ label: 'Gold', note: 'Short, score x1.5', width: 2.1, speed: 1, score: 1.5 }),
});
