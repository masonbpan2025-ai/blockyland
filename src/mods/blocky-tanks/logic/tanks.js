// Blocky Tanks' tanks: the eight stats, the level curve, the classes and their upgrade tree, the secondary
// abilities, and the arithmetic that turns a level, a class and the points spent into speeds, damage and health.
// Pure data, shared by the rules (world.js), the bots (bots.js) and the interface.
//
// The levelling follows havre.io, which counts as diep.io does (the numbers below are diep.io's, as the open
// reimplementation diepcustom has them): the score a level needs, a skill point a level to 28 and then every third
// level (33 in all), seven points a stat at most (ten in the Smasher line, none in its gun stats), what each point
// is worth, and a new class at levels 15, 30 and 45. Our tree is a selection from havre.io's, with its tier skips:
// a basic tank can wait to become a Smasher at 30 or an Auto Tank at 45, a Machine Gun a Sprayer at 45.
//
// Units: blocks and seconds. A level-1 tank is 0.82 blocks in radius.

export const MAX_LEVEL = 45;
/** The most points a stat can take, unless its class says otherwise (the Smasher line takes ten). */
export const MAX_STAT = 7;
/** The most points any class lets a stat take. */
export const MAX_CAP = 10;
export const BASE_RADIUS = 0.82;
/** The levels at which the tree offers new classes: tiers 1, 2 and 3. */
export const UPGRADE_LEVELS = Object.freeze([15, 30, 45]);
/** Seconds without damage before the fast regeneration starts. */
export const HYPER_REGEN_DELAY = 30;

export const STATS = Object.freeze([
  Object.freeze({ key: 'regen', name: 'Health Regen', color: '#eda34c' }),
  Object.freeze({ key: 'maxHealth', name: 'Max Health', color: '#e34fe0' }),
  Object.freeze({ key: 'bodyDamage', name: 'Body Damage', color: '#9a5ff0' }),
  Object.freeze({ key: 'bulletSpeed', name: 'Bullet Speed', color: '#5b86ee' }),
  Object.freeze({ key: 'bulletPen', name: 'Bullet Penetration', color: '#eed84a' }),
  Object.freeze({ key: 'bulletDamage', name: 'Bullet Damage', color: '#ee5353' }),
  Object.freeze({ key: 'reload', name: 'Reload', color: '#86e04a' }),
  Object.freeze({ key: 'moveSpeed', name: 'Movement Speed', color: '#57c9ee' }),
]);
export const STAT_KEYS = Object.freeze(STATS.map(stat => stat.key));

/**
 * The score at which each level starts (index = level): each level costs 40/9 x 1.06^(n-1) x min(31, n) more than
 * the one before. A score reaches a level when it is at least that sum, so the whole-number threshold is its ceiling:
 * level 15 at 788, level 30 at 6,185, level 45 at 23,537.
 */
const LEVEL_SCORES = (() => {
  const table = [0, 0];
  let sum = 0;
  for (let n = 1; n < MAX_LEVEL; n++) {
    sum += (40 / 9) * 1.06 ** (n - 1) * Math.min(31, n);
    table.push(Math.ceil(sum - 1e-9));
  }
  return Object.freeze(table);
})();

/** The score at which a level starts. */
export function scoreForLevel(level) {
  return LEVEL_SCORES[Math.max(1, Math.min(MAX_LEVEL, Math.floor(level) || 1))];
}

export function levelForScore(score) {
  let level = 1;
  while (level < MAX_LEVEL && score >= LEVEL_SCORES[level + 1]) level++;
  return level;
}

/** Skill points earned by a level: one a level up to 28, then one every third level (33 in all at level 45). */
export function skillPointsForLevel(level) {
  const l = Math.min(Math.floor(level), MAX_LEVEL);
  if (l <= 1) return 0;
  return l <= 28 ? l - 1 : Math.floor(l / 3) + 18;
}
export const TOTAL_SKILL_POINTS = skillPointsForLevel(MAX_LEVEL);

/** The level a destroyed player comes back at: one below, and at most 3.28 x the square root of the level. */
export function respawnLevel(level) {
  return Math.min(Math.max(level - 1, 1), Math.floor(Math.sqrt(level) * 3.2796));
}

/**
 * A barrel. `angle` is from the aim, `offset` sideways from the tank's centre line, `length` from the centre to the
 * muzzle and `width` across, all at level-1 size. `delay` is the share of a reload this barrel waits behind the
 * first. A 'thruster' throws weak bullets backwards to push the tank on; a 'drone' barrel launches drones; an 'auto'
 * barrel is a small turret `mount` blocks from the centre (at `angle` from the aim) that turns and fires on its own.
 * `pellets` bullets leave at once, each with its own share of the `spread`.
 */
const barrel = spec => Object.freeze({
  angle: 0, offset: 0, length: 1.25, width: 0.42, delay: 0, spread: 0, pellets: 1, mount: 0,
  damage: 1, pen: 1, speed: 1, size: 1, recoil: 1, flare: 1, reload: 1, kind: 'gun', ...spec,
});
const thruster = (angle, length, width, delay) => barrel({ angle, length, width, delay, damage: 0.35, pen: 0.6, recoil: 2.6, kind: 'thruster' });
const auto = (angle, mount, spec = {}) => barrel({ kind: 'auto', angle, mount, length: 0.74, width: 0.3, damage: 0.5, pen: 0.75, speed: 1.1, recoil: 0.1, ...spec });
/** Two barrels side by side at `angle`, taking turns. */
const twinPair = (angle, length = 1.2) => [
  barrel({ angle, offset: -0.23, width: 0.36, length }), barrel({ angle, offset: 0.23, width: 0.36, length, delay: 0.5 }),
];
/** The Smasher line: no gun stats, ten points in the rest. */
const SMASHER_CAPS = Object.freeze({ regen: 10, maxHealth: 10, bodyDamage: 10, bulletSpeed: 0, bulletPen: 0, bulletDamage: 0, reload: 0, moveSpeed: 10 });

const tank = spec => {
  const cls = {
    tier: 0, reload: 0.6, damage: 1, pen: 1, speed: 1, life: 1, recoil: 1, move: 1, fov: 1, dash: 1, drones: 0,
    body: 1, size: 1, caps: null, shell: null, upgrades: {}, ...spec,
  };
  cls.autos = cls.barrels.filter(b => b.kind === 'auto').length;
  return Object.freeze(cls);
};

const GUNNER_BARRELS = [
  barrel({ offset: -0.3, width: 0.22, length: 1.02, delay: 0.75 }), barrel({ offset: 0.3, width: 0.22, length: 1.02, delay: 0.25 }),
  barrel({ offset: -0.12, width: 0.24, length: 1.3, delay: 0.5 }), barrel({ offset: 0.12, width: 0.24, length: 1.3 }),
];
const DESTROYER_BARREL = barrel({ length: 1.38, width: 0.76, recoil: 4.6 });
const DRONE_HATCH = angle => barrel({ angle, length: 0.95, width: 0.5, flare: 1.45, kind: 'drone' });
const TRI_THRUSTERS = [thruster(Math.PI - 0.52, 1.02, 0.38, 0.5), thruster(Math.PI + 0.52, 1.02, 0.38, 0.5)];

export const CLASSES = Object.freeze({
  // --- tier 0, level 1 ---
  basic: tank({ id: 'basic', name: 'Tank', ability: 'dash', barrels: [barrel({})],
    upgrades: { 15: ['twin', 'sniper', 'machineGun', 'flankGuard'], 30: ['smasher'], 45: ['autoTank'] } }),

  // --- tier 1, level 15 ---
  twin: tank({ id: 'twin', name: 'Twin', tier: 1, damage: 0.65, pen: 0.9, ability: 'overdrive', barrels: twinPair(0),
    upgrades: { 30: ['tripleShot', 'quad', 'twinFlank', 'gunner'] } }),
  sniper: tank({ id: 'sniper', name: 'Sniper', tier: 1, reload: 0.95, damage: 1.5, speed: 1.45, life: 1.5, fov: 1.22, ability: 'charge',
    barrels: [barrel({ length: 1.62, width: 0.4, recoil: 1.4 })],
    upgrades: { 30: ['assassin', 'overseer', 'hunter'] } }),
  machineGun: tank({ id: 'machineGun', name: 'Machine Gun', tier: 1, reload: 0.32, damage: 0.7, pen: 0.85, ability: 'overdrive',
    barrels: [barrel({ length: 1.15, width: 0.46, flare: 1.55, spread: 0.17 })],
    upgrades: { 30: ['destroyer', 'gatling', 'shotgun'], 45: ['sprayer'] } }),
  flankGuard: tank({ id: 'flankGuard', name: 'Flank Guard', tier: 1, ability: 'dash',
    barrels: [barrel({}), barrel({ angle: Math.PI, length: 1.02 })],
    upgrades: { 30: ['triAngle', 'quad', 'twinFlank', 'auto3'] } }),

  // --- tier 2, level 30 ---
  tripleShot: tank({ id: 'tripleShot', name: 'Triple Shot', tier: 2, damage: 0.75, pen: 0.9, ability: 'overdrive',
    barrels: [barrel({ angle: -Math.PI / 4, length: 1.18, width: 0.38 }), barrel({ angle: Math.PI / 4, length: 1.18, width: 0.38 }), barrel({ length: 1.3, width: 0.4 })],
    upgrades: { 45: ['triplet', 'pentaShot', 'spreadShot'] } }),
  quad: tank({ id: 'quad', name: 'Quad Tank', tier: 2, reload: 0.62, damage: 0.8, ability: 'overdrive',
    barrels: [0, 1, 2, 3].map(i => barrel({ angle: (i * Math.PI) / 2, delay: (i % 2) * 0.5 })),
    upgrades: { 45: ['octo', 'auto5'] } }),
  twinFlank: tank({ id: 'twinFlank', name: 'Twin Flank', tier: 2, damage: 0.65, pen: 0.9, ability: 'dash',
    barrels: [...twinPair(0), ...twinPair(Math.PI, 1.12)], upgrades: { 45: ['tripleTwin'] } }),
  gunner: tank({ id: 'gunner', name: 'Gunner', tier: 2, reload: 0.5, damage: 0.5, pen: 0.7, speed: 1.1, ability: 'overdrive',
    barrels: GUNNER_BARRELS, upgrades: { 45: ['autoGunner', 'streamliner'] } }),
  assassin: tank({ id: 'assassin', name: 'Assassin', tier: 2, reload: 1.15, damage: 1.65, speed: 1.6, life: 1.7, fov: 1.38, move: 0.95, ability: 'charge',
    barrels: [barrel({ length: 1.95, width: 0.4, recoil: 1.6 })], upgrades: { 45: ['ranger'] } }),
  overseer: tank({ id: 'overseer', name: 'Overseer', tier: 2, reload: 0.9, fov: 1.12, drones: 6, ability: 'swarm',
    barrels: [DRONE_HATCH(Math.PI / 2), DRONE_HATCH(-Math.PI / 2)], upgrades: { 45: ['overlord'] } }),
  hunter: tank({ id: 'hunter', name: 'Hunter', tier: 2, reload: 1.05, damage: 0.8, speed: 1.4, life: 1.45, fov: 1.25, ability: 'charge',
    barrels: [barrel({ length: 1.68, width: 0.3, size: 0.9 }), barrel({ length: 1.36, width: 0.46, delay: 0.16 })], upgrades: { 45: ['predator'] } }),
  destroyer: tank({ id: 'destroyer', name: 'Destroyer', tier: 2, reload: 1.9, damage: 3.1, pen: 2.6, speed: 0.72, life: 1.1, move: 0.95, ability: 'charge',
    barrels: [DESTROYER_BARREL], upgrades: { 45: ['annihilator', 'hybrid'] } }),
  gatling: tank({ id: 'gatling', name: 'Gatling Gun', tier: 2, reload: 0.26, damage: 0.62, pen: 0.85, speed: 1.3, life: 1.15, ability: 'overdrive',
    barrels: [barrel({ length: 1.55, width: 0.38, flare: 1.3, spread: 0.07 })], upgrades: { 45: ['minigun'] } }),
  shotgun: tank({ id: 'shotgun', name: 'Shotgun', tier: 2, reload: 1.25, damage: 0.42, pen: 0.7, speed: 1.05, life: 0.85, ability: 'charge',
    barrels: [barrel({ length: 1.2, width: 0.62, flare: 1.35, spread: 0.3, pellets: 6, size: 0.45, recoil: 2.2 })] }),
  triAngle: tank({ id: 'triAngle', name: 'Tri-Angle', tier: 2, move: 1.06, dash: 1.2, ability: 'dash',
    barrels: [barrel({}), ...TRI_THRUSTERS], upgrades: { 45: ['booster', 'fighter'] } }),
  auto3: tank({ id: 'auto3', name: 'Auto 3', tier: 2, ability: 'overdrive',
    barrels: [0, 1, 2].map(i => auto((i * 2 * Math.PI) / 3, 0.52)), upgrades: { 45: ['auto5', 'autoGunner'] } }),
  smasher: tank({ id: 'smasher', name: 'Smasher', tier: 2, body: 1.5, move: 1.05, dash: 1.2, caps: SMASHER_CAPS, shell: 'smasher', ability: 'dash',
    barrels: [], upgrades: { 45: ['spike', 'megaSmasher'] } }),

  // --- tier 3, level 45 ---
  triplet: tank({ id: 'triplet', name: 'Triplet', tier: 3, damage: 0.6, pen: 0.8, ability: 'overdrive',
    barrels: [barrel({ offset: -0.27, width: 0.34, length: 1.12, delay: 0.5 }), barrel({ offset: 0.27, width: 0.34, length: 1.12, delay: 0.5 }), barrel({ width: 0.36, length: 1.34 })] }),
  pentaShot: tank({ id: 'pentaShot', name: 'Penta Shot', tier: 3, damage: 0.62, pen: 0.85, ability: 'overdrive',
    barrels: [barrel({ angle: -Math.PI / 4, length: 1.08, width: 0.36, delay: 0.66 }), barrel({ angle: Math.PI / 4, length: 1.08, width: 0.36, delay: 0.66 }),
      barrel({ angle: -Math.PI / 8, length: 1.2, width: 0.38, delay: 0.33 }), barrel({ angle: Math.PI / 8, length: 1.2, width: 0.38, delay: 0.33 }),
      barrel({ length: 1.32, width: 0.4 })] }),
  spreadShot: tank({ id: 'spreadShot', name: 'Spread Shot', tier: 3, reload: 0.7, damage: 0.55, pen: 0.8, ability: 'overdrive',
    barrels: [3, 2, 1].flatMap(k => [-1, 1].map(side => barrel({ angle: side * k * 0.36, length: 1.32 - 0.12 * k, width: 0.28, size: 0.8, delay: k * 0.25 })))
      .concat(barrel({ length: 1.32, width: 0.4 })) }),
  octo: tank({ id: 'octo', name: 'Octo Tank', tier: 3, reload: 0.62, damage: 0.75, ability: 'overdrive',
    barrels: [0, 1, 2, 3, 4, 5, 6, 7].map(i => barrel({ angle: (i * Math.PI) / 4, length: 1.12, width: 0.38, delay: (i % 2) * 0.5 })) }),
  auto5: tank({ id: 'auto5', name: 'Auto 5', tier: 3, ability: 'overdrive', barrels: [0, 1, 2, 3, 4].map(i => auto((i * 2 * Math.PI) / 5, 0.56)) }),
  tripleTwin: tank({ id: 'tripleTwin', name: 'Triple Twin', tier: 3, damage: 0.6, pen: 0.85, ability: 'dash',
    barrels: [0, 1, 2].flatMap(i => twinPair((i * 2 * Math.PI) / 3, 1.14)) }),
  autoGunner: tank({ id: 'autoGunner', name: 'Auto Gunner', tier: 3, reload: 0.5, damage: 0.5, pen: 0.7, speed: 1.1, ability: 'overdrive',
    barrels: [...GUNNER_BARRELS, auto(0, 0, { length: 0.8 })] }),
  streamliner: tank({ id: 'streamliner', name: 'Streamliner', tier: 3, reload: 0.55, damage: 0.42, pen: 0.75, speed: 1.15, ability: 'overdrive',
    barrels: [1.7, 1.55, 1.4, 1.25, 1.1].map((length, i) => barrel({ length, width: 0.3 + 0.03 * i, delay: i * 0.2 })) }),
  ranger: tank({ id: 'ranger', name: 'Ranger', tier: 3, reload: 1.2, damage: 1.75, speed: 1.7, life: 1.9, fov: 1.55, move: 0.92, ability: 'charge',
    barrels: [barrel({ length: 2.05, width: 0.4, recoil: 1.7 })] }),
  overlord: tank({ id: 'overlord', name: 'Overlord', tier: 3, reload: 0.85, fov: 1.15, drones: 8, ability: 'swarm',
    barrels: [0, 1, 2, 3].map(i => DRONE_HATCH((i * Math.PI) / 2)) }),
  predator: tank({ id: 'predator', name: 'Predator', tier: 3, reload: 1.1, damage: 0.85, speed: 1.45, life: 1.55, fov: 1.4, ability: 'charge',
    barrels: [barrel({ length: 1.75, width: 0.28, size: 0.9 }), barrel({ length: 1.48, width: 0.4, delay: 0.12 }), barrel({ length: 1.2, width: 0.52, delay: 0.24 })] }),
  annihilator: tank({ id: 'annihilator', name: 'Annihilator', tier: 3, reload: 2.1, damage: 4.2, pen: 3.4, speed: 0.7, life: 1.1, move: 0.92, ability: 'charge',
    barrels: [barrel({ length: 1.38, width: 0.98, recoil: 6.2 })] }),
  hybrid: tank({ id: 'hybrid', name: 'Hybrid', tier: 3, reload: 1.9, damage: 3.1, pen: 2.6, speed: 0.72, life: 1.1, move: 0.95, drones: 3, ability: 'charge',
    barrels: [DESTROYER_BARREL, DRONE_HATCH(Math.PI)] }),
  minigun: tank({ id: 'minigun', name: 'Minigun', tier: 3, reload: 0.24, damage: 0.58, pen: 0.85, speed: 1.3, life: 1.15, ability: 'overdrive',
    barrels: [barrel({ length: 1.65, width: 0.34, spread: 0.05 }), barrel({ length: 1.38, width: 0.44, delay: 0.5, spread: 0.05 })] }),
  sprayer: tank({ id: 'sprayer', name: 'Sprayer', tier: 3, reload: 0.3, damage: 0.65, pen: 0.85, ability: 'overdrive',
    barrels: [barrel({ length: 1.6, width: 0.3, damage: 0.8, speed: 1.2, spread: 0.03 }), barrel({ length: 1.15, width: 0.46, flare: 1.55, spread: 0.17, delay: 0.5 })] }),
  booster: tank({ id: 'booster', name: 'Booster', tier: 3, move: 1.1, dash: 1.35, ability: 'dash',
    barrels: [barrel({}), thruster(Math.PI - 0.62, 1.05, 0.36, 0.5), thruster(Math.PI + 0.62, 1.05, 0.36, 0.5),
      thruster(Math.PI - 0.32, 0.92, 0.34, 0.75), thruster(Math.PI + 0.32, 0.92, 0.34, 0.75)] }),
  fighter: tank({ id: 'fighter', name: 'Fighter', tier: 3, move: 1.06, dash: 1.2, ability: 'dash',
    barrels: [barrel({}), barrel({ angle: Math.PI / 2, length: 1.02 }), barrel({ angle: -Math.PI / 2, length: 1.02 }), ...TRI_THRUSTERS] }),
  spike: tank({ id: 'spike', name: 'Spike', tier: 3, body: 2.1, move: 1.05, dash: 1.2, caps: SMASHER_CAPS, shell: 'spike', ability: 'dash', barrels: [] }),
  megaSmasher: tank({ id: 'megaSmasher', name: 'Mega Smasher', tier: 3, body: 1.75, size: 1.15, move: 0.97, dash: 1.1, caps: SMASHER_CAPS, shell: 'smasher',
    ability: 'dash', barrels: [] }),
  autoTank: tank({ id: 'autoTank', name: 'Auto Tank', tier: 3, ability: 'dash', barrels: [barrel({}), auto(0, 0, { length: 0.8, damage: 0.3, speed: 1.2 })] }),
});
export const CLASS_IDS = Object.freeze(Object.keys(CLASSES));

/** The most points stat `key` can take in a class (an id or the class itself). */
export function statCap(cls, key) {
  const c = typeof cls === 'string' ? CLASSES[cls] : cls;
  return c?.caps?.[key] ?? MAX_STAT;
}

/** The secondary abilities (right click or Shift). */
export const ABILITIES = Object.freeze({
  dash: Object.freeze({ id: 'dash', name: 'Burst Dash', cooldown: 4.5, duration: 0.3 }),
  overdrive: Object.freeze({ id: 'overdrive', name: 'Overdrive', cooldown: 9, duration: 3 }),
  charge: Object.freeze({ id: 'charge', name: 'Charged Shot', cooldown: 6, duration: 0 }),
  swarm: Object.freeze({ id: 'swarm', name: 'Drone Swarm', cooldown: 10, duration: 4 }),
});

/** The classes a tank of `classId` may become at `level`. */
export function upgradeOptions(classId, level) {
  const cls = CLASSES[classId];
  if (!cls) return [];
  const out = [];
  for (const [at, ids] of Object.entries(cls.upgrades)) if (level >= Number(at)) out.push(...ids);
  return out;
}

/** The level at which a class can first be chosen: its tier's (a class reached by a skip is still of its tier). */
export function unlockLevel(classId) {
  const tier = CLASSES[classId]?.tier ?? 0;
  return tier === 0 ? 1 : UPGRADE_LEVELS[tier - 1];
}

/**
 * What a tank can do, from its level, the points in each stat and its class. Each point is worth what it is in
 * havre.io and diep.io: +20 max health; regeneration of 0.1% of max health a second, and 0.4% more a point (after
 * HYPER_REGEN_DELAY seconds without damage, 10% a second on top); body damage +20% of its base; bullet speed +6%;
 * bullet penetration +75% of its base; bullet damage 7 + 3; reload x0.914; movement x1.07. A level adds 2 health,
 * makes the tank 1% bigger, slows it by 1.5% and widens the view by 0.5%.
 */
export function tankStats(level, stats, cls = CLASSES.basic) {
  const p = key => Math.max(0, Math.min(statCap(cls, key), stats?.[key] ?? 0));
  const grown = level - 1;
  return {
    maxHealth: 50 + 2 * grown + 20 * p('maxHealth'),
    regenRate: 0.001 * (1 + 4 * p('regen')), // a share of the maximum, a second
    hyperDelay: HYPER_REGEN_DELAY,
    bodyDamage: 5 * (1 + 0.2 * p('bodyDamage')) * cls.body,
    bulletSpeed: 13 * (1 + 0.06 * p('bulletSpeed')) * cls.speed,
    bulletPen: 6 * (1 + 0.75 * p('bulletPen')) * cls.pen,
    bulletDamage: (7 + 3 * p('bulletDamage')) * cls.damage,
    bulletLife: 1.5 * cls.life,
    reload: cls.reload * 0.914 ** p('reload'),
    moveSpeed: (7.2 * 1.07 ** p('moveSpeed') * cls.move) / 1.015 ** grown,
    radius: BASE_RADIUS * 1.01 ** grown * cls.size,
    fov: cls.fov * 1.01 ** (grown / 2),
  };
}
