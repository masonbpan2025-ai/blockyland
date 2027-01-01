// What each status effect does, shown: for every effect the steps the Player Inspector plays, in order, once. A step is
// a view of the live stage (liveStage.js) with, where it helps, the same thing beside it WITHOUT the effect (`compare`)
// and a table of examples worked out by the game's own rules (trading prices, fishing chances, ...).
//
// A step: { title, view, seconds?, example? }. In a view: `compare` { label, withLabel, live, ... } is what the second
// player does differently; `measure` the rows of the table of the two; `rate` how many times faster than life it runs.
import { BLOCKS } from './blocks.js';
import { EFFECTS } from './statusEffects.js';
import { PROFESSION_TRADES, instantiateTrade, calculateTradeCost } from './villagerEconomy.js';
import { HERO_GIFTS } from './villagerLife.js';
import { categoryChances } from './fishing.js';
import { ITEMS } from './blocks.js';
import { trialValues } from './trialSpawner.js';

export const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V'];
const WALK = () => ({ KeyW: true }), SPRINT = () => ({ KeyW: true, ControlLeft: true });
/** Things to look at, nearer and farther: what a closed view hides. */
export const LANDMARKS = [[-1, -4, BLOCKS.GOLD_BLOCK], [2, -8, BLOCKS.DIAMOND_BLOCK], [-3, -12, BLOCKS.REDSTONE_BLOCK], [1, -16, BLOCKS.EMERALD_BLOCK]]
  .flatMap(([x, z, id]) => [0, 1, 2].map((y) => [x, y, z, id]));
const WALL = [[0, 0], [1, 0], [0, 1], [1, 1], [-1, 0], [-1, 1]].map(([x, y]) => [x, y, 1, BLOCKS.STONE]);

/** What Hero of the Village takes off prices, by the game's own price rule (villagerEconomy.js). */
export function heroPrices(levels = [1, 5]) {
  const trades = [PROFESSION_TRADES.farmer[0], PROFESSION_TRADES.farmer[1], PROFESSION_TRADES.librarian.find((r) => /bookshelf/i.test(JSON.stringify(r))), PROFESSION_TRADES.librarian.find((r) => /enchanted_book/.test(JSON.stringify(r)))]
    .filter(Boolean).map((row) => instantiateTrade(row, () => 0.5));
  return {
    title: 'What a trade costs you',
    head: ['Trade', 'Normal price', ...levels.map((l) => `Hero ${ROMAN[l]}`)],
    rows: trades.map((t) => [`${t.reward.count} ${t.reward.name}`, `${calculateTradeCost(t, null, { reputation: 0 }).effectiveCount} ${t.cost.name}`,
      ...levels.map((l) => { const p = calculateTradeCost(t, null, { reputation: 0, heroOfTheVillageLevel: l }); return `${p.effectiveCount} ${t.cost.name} (${p.heroDiscount} off)`; })]),
  };
}

/** What comes up on a fishing rod, in a hundred catches. */
export function fishingTable(id, level) {
  const plain = categoryChances(0), lucky = categoryChances(id === 'luck' ? level : -level), n = (v) => `${v.toFixed(1)}%`;
  return { title: 'What a fishing rod brings up', head: ['', 'Normally', `${EFFECTS[id].name} ${ROMAN[level]}`], rows: [['Fish', n(plain.fish), n(lucky.fish)], ['Treasure', n(plain.treasure), n(lucky.treasure)], ['Junk', n(plain.junk), n(lucky.junk)]] };
}

/**
 * The demonstration of an effect at a level: `{ title, effect: [id, level], steps }`. The player has no other effect, and the one beside
 * has none, so that what differs between the two is this effect alone.
 */
export function effectDemo(id, level = 1) {
  const def = EFFECTS[id], name = def.scalesWithPotency ? `${def.name} ${ROMAN[level] ?? level}` : def.name;
  const on = [[id, level]];
  /** The player with the effect beside one without. */
  const beside = (title, live, measure, more = {}) => ({ title, view: { ...more, live: { effects: on, ...live }, compare: { label: `Without ${def.name}`, withLabel: `With ${name}`, live: { effects: [], apply: [] } }, measure } });
  /** Through the player's eyes (or at the body): two seconds without, then with. */
  const before = (title, live, more = {}) => ({ title, view: { ...more, live: { loop: 7, ...live, apply: [[2, id, level]] } } });
  const sight = (title, live = {}, more = {}) => before(title, { blocks: LANDMARKS, ...live }, { perspective: 0, ...more });
  const race = (title, keys, loop = 2.4) => beside(title, { start: [0, 5], keys, loop }, ['speed', 'distance'], { main: 'iron_sword' });
  const swim = (title) => beside(title, { water: 3, start: [0, 10], keys: SPRINT, loop: 2.6 }, ['speed', 'distance'], { pool: 40 });
  const shot = (title, live, measure = ['health']) => beside(title, { arrows: { at: [1, 2.5, 4], damage: 5 }, loop: 5.5, ...live }, measure, { apart: 2.6 });
  const dying = (title) => beside(title, { health: 4, arrows: { at: [1.2], damage: 5 }, lucky: true, loop: 5 }, ['health'], { apart: 5 });
  const mining = (title, live = {}) => beside(title, { mine: BLOCKS.STONE, loop: 7, ...live }, ['mined'], { main: 'iron_pickaxe', apart: 2.4 });
  const hitting = (title, live = {}) => beside(title, { target: 'zombie', attack: true, loop: 5.5, ...live }, ['dealt'], { main: 'iron_sword', apart: 2.6 });

  const steps = {
    speed: () => [race('Walking, a race', WALK), race('Sprinting, a race', SPRINT, 1.8)],
    slowness: () => [race('Walking, a race', WALK), race('Sprinting, a race', SPRINT, 1.8)],
    jump_boost: () => [beside('Jumps higher', { keys: (t) => ({ Space: t > 0.8 && t < 0.9 }), loop: 3.2 }, ['height', 'peak']), beside('Falls farther unhurt', { height: 6, loop: 2.5 }, ['height', 'health'])],
    slow_falling: () => [beside('Falls slowly and lands unhurt', { height: 8, loop: 5 }, ['height', 'health'])],
    levitation: () => [beside('Floats up', { loop: 3.5 }, ['height']), beside('And falls when it ends', { seconds: 3, loop: 6, height: 2 }, ['height', 'health'])],
    poison: () => [beside('Loses health, but never the last half heart', { health: 8, hunger: 10, loop: 11 }, ['health'])],
    wither: () => [beside('Loses health, and can die of it', { health: 5, hunger: 10, loop: 13 }, ['health'])],
    regeneration: () => [beside('Gains health', { health: 6, hunger: 10, loop: 8 }, ['health'])],
    absorption: () => [shot('Golden hearts are spent before the red ones', { hunger: 10 })],
    resistance: () => [shot('Arrows hurt less', { hunger: 10 })],
    fire_resistance: () => [beside('Does not burn', { fire: true, hunger: 10, loop: 8 }, ['health'])],
    health_boost: () => [beside('Room for more hearts, which then fill up', { saturation: 20, loop: 6 }, ['health']), shot('It takes more to die', { hunger: 10, health: 20 })],
    strength: () => [hitting('Each hit is harder')],
    weakness: () => [hitting('Each hit is weaker')],
    haste: () => [mining('Mines faster')],
    mining_fatigue: () => [mining('Mines much slower')],
    hunger: () => [beside('Standing still, 12 times as fast as life: normally that costs nothing', { saturation: 0, loop: 120 }, ['hunger'], { rate: 12 }),
      { ...beside('Sprinting, 6 times as fast as life: beside the normal loss', { circle: true, saturation: 0, keys: SPRINT, loop: 48 }, ['hunger'], { rate: 6 }), example: hungerTable(level) }],
    saturation: () => [beside('Fills the hunger bar', { hunger: 2, saturation: 0, seconds: 0.5, loop: 3 }, ['hunger'])],
    water_breathing: () => [beside('Keeps its air under water, 4 times as fast as life', { water: 3, loop: 22, hunger: 10 }, ['breath', 'health'], { rate: 4 })],
    conduit_power: () => [
      beside('1. Does not run out of air, 4 times as fast as life', { water: 3, loop: 22, hunger: 10 }, ['breath', 'health'], { rate: 4 }),
      sight('2. Sees clearly under water', { water: 4 }),
      mining('3. Mines faster under water', { water: 3, loop: 14 }),
    ],
    dolphins_grace: () => [swim('Swims faster, a race')],
    night_vision: () => [sight('1. Sees in the dark as by day', {}, { night: true }), sight('2. Sees clearly under water', { water: 4 })],
    blindness: () => [sight('1. Sees only a few blocks'),
      beside('2. No critical hits: a falling hit is an ordinary one', { target: 'zombie', keys: (t) => ({ Space: t % 1.4 > 0.2 && t % 1.4 < 0.3 }), strikes: [0.75, 2.15], loop: 3.4 }, ['dealt'], { main: 'iron_sword', apart: 2.6 }),
      swimBlind()],
    darkness: () => [sight('The view closes in, and the light comes and goes', { loop: 11 })],
    nausea: () => [sight('The view sways', { loop: 9 })],
    invisibility: () => [before('1. The body fades', { loop: 5 }), before('2. Armour and what is held still show', { loop: 5 }, { armour: 'iron', main: 'iron_sword' })],
    glowing: () => [before('1. A white outline', { loop: 5 }), before('2. It shows through walls', { loop: 5, blocks: WALL })],
    luck: () => [{ title: 'Better catches', view: { main: 'fishing_rod', live: { effects: on, loop: 8 } }, example: fishingTable('luck', level) }],
    unluck: () => [{ title: 'Worse catches', view: { main: 'fishing_rod', live: { effects: on, loop: 8 } }, example: fishingTable('unluck', level) }],
    hero_of_the_village: () => [
      { title: '1. Villagers sell cheaper', view: { main: 'emerald', live: { effects: on, mobs: [{ type: 'villager', x: 0, z: -2, options: { profession: 'librarian' } }], loop: 9 } }, example: heroPrices([...new Set([level, 5])]) },
      { title: '2. And give presents', view: { live: { effects: on, mobs: [{ type: 'villager', x: 0, z: -2, options: { profession: 'farmer' } }], gift: 2, loop: 6 } },
        example: { title: 'What they give', head: ['Villager', 'Presents'], rows: ['farmer', 'librarian', 'fisherman', 'armorer'].map((job) => [job, HERO_GIFTS[job].map((g) => ITEMS[g]?.name ?? g).join(', ')]) } },
    ],
    bad_omen: () => [
      { title: '1. In a village it turns into Raid Omen', view: { live: { apply: [[1.5, id, level]], village: true, mobs: VILLAGER, loop: 6 }, measure: ['omen'] } },
      { title: '2. Seen by a trial spawner it turns into Trial Omen', view: { live: { apply: [[3, id, level]], trial: { mob: 'zombie', at: [0, 0, -4] }, loop: 9 }, measure: ['trial'] } },
    ],
    infested: () => [shot('Hurt, it can let silverfish out (one hit in ten; here every hit)', { lucky: true, hunger: 10 })],
    oozing: () => [dying('Killed, it leaves two slimes')],
    weaving: () => [dying('Killed, it leaves cobwebs')],
    wind_charged: () => [dying('Killed, it bursts in a gust of wind')],
    raid_omen: () => [
      { title: '1. After 30 seconds the raid begins, shown 6 times as fast', view: { rate: 6, live: { effects: [[id, level, 30]], village: true, mobs: VILLAGER, loop: 42 }, measure: ['omen'] }, example: raidTable() },
      { title: '2. Milk calls it off', view: { rate: 6, live: { effects: [[id, level, 30]], village: true, mobs: VILLAGER, loop: 42 }, measure: ['omen'], apart: 5, compare: { label: 'With milk after 12 s', withLabel: `With ${name}`, live: { milk: 12 } } } },
    ],
    trial_omen: () => [
      { ...beside('1. The trial spawner turns ominous: its mobs are armed', { trial: { mob: 'zombie', at: [0, 0, -4] }, loop: 7 }, ['trial'], { apart: 12 }), example: trialTable() },
      beside('2. Every 8 seconds something falls from above', { trial: { mob: 'husk', at: [0, 0, -4] }, loop: 24 }, ['trial', 'health'], { apart: 12 }),
      { title: '3. When every mob is beaten it gives a better reward', view: { live: { effects: on, trial: { mob: 'zombie', at: [0, 0, -4], beat: 3 }, loop: 13 }, measure: ['trial', 'drops'] } },
    ],
  }[id];
  function swimBlind() {
    return beside('3. Cannot sprint-swim', { water: 3, start: [0, 6], keys: SPRINT, loop: 2.6 }, ['speed', 'distance'], { pool: 40 });
  }
  return { title: name, effect: [id, level], steps: steps() };
}

/** Hunger lost in a minute, by the wiki's exhaustion: 4 a point; sprinting 0.1 a block, Hunger 0.1 a second a level. */
function hungerTable(level) {
  const sprint = 5.612 * 0.1 * 60 / 4, effect = 0.1 * level * 60 / 4;
  return { title: 'Hunger lost in a minute, with no saturation left', head: ['', 'Normally', `Hunger ${ROMAN[level]}`], rows: [['Standing', '0', effect.toFixed(1)], ['Sprinting', sprint.toFixed(1), (sprint + effect).toFixed(1)]] };
}

const VILLAGER = [{ type: 'villager', x: 2, z: 2, options: { profession: 'farmer' } }];

/** How Raid Omen's level tells in the raid. */
const raidTable = () => ({ title: 'What the level does', head: ['Raid Omen', 'Waves'], rows: [['I', '3'], ['II to V', '4']] });

/** An ordinary trial beside an ominous one, by the game's own numbers (trialSpawner.js). */
export function trialTable() {
  const count = (mob, ominous) => { const v = trialValues(mob, 'normal', ominous); return `${v.total}, ${v.simultaneous} at a time`; };
  return { title: 'What an ominous trial changes', head: ['', 'Ordinary', 'Ominous'], rows: [
    ...[['Zombies, skeletons', 'zombie'], ['Spiders, slimes, silverfish', 'spider'], ['Breezes', 'breeze']].map(([who, mob]) => [who, count(mob, false), count(mob, true)]),
    ['What they carry', 'Nothing special', 'Swords or bows, half of them helmets or chestplates'], ['From above', 'Nothing', 'Lingering potions, arrows, fire charges or wind charges'],
    ['Reward', 'Trial Key (50%) or food', 'Ominous Trial Key (30%) or better food'],
  ] };
}
