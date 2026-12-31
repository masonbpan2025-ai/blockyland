// The spear (Java Edition 1.21.11, "Mounts of Mayhem"): its seven tiers and every rule they follow, as pure data
// and functions so each number can be tested. The game wires them in spearCombat.js (the jab, the charge, Lunge), in
// heldItem.js / playerHands.js (the held picture), and in the mob, recipe, enchanting and anvil modules.
//
// Sources, read as wikitext (Spear, Lunge, Melee attack, Durability, Zombie, Piglin, Zombified Piglin, Zombie Horse,
// Camel Husk) and checked against vanilla 1.21.11's own item components (misode/mcmeta 1.21.11-summary,
// item_components: attack_range, kinetic_weapon, piercing_weapon, swing_animation, minimum_attack_charge) and its
// data pack (recipes, tags, enchantment/lunge.json):
//   - Jab (attack button): damage by tier (Java 1 / 2 / 2 / 3 / 1 / 4 / 5); reach from 2 to 4.5 blocks, the target's
//     box inflated by 0.125; it hits every entity along the reach; no critical hits and no sprint-knockback; only at a
//     full (100%) attack charge ("minimum_attack_charge": 1).
//   - Charge (hold use): after an activation delay it is engaged (damage, knockback, dismount), then tired (damage,
//     knockback), then disengaged (damage only), each for the tier's ticks. Damage needs a closing speed of 4.6
//     blocks/s and deals the base attack + floor(closing speed x the tier's multiplier); knockback needs the
//     attacker's own speed of 5.1 blocks/s; a dismount the tier's own speed. Non-player entities need a fifth of the
//     speeds ("scaled by 0.2") and reach half as far (1 to 2.25 blocks; mob_factor 0.5). A 10-tick (0.5 s) delay
//     separates two contacts with one entity.
//   - Where the wiki and 1.21.11 differ, the wiki wins (it follows the newest Java): the dismount speeds were made
//     stricter in 26.1-pre-2 (wooden 14, golden and stone 13, copper 12, iron 11, diamond 10, netherite 9 blocks/s).

/** The seven tiers, in the order the wiki's Variants section names them. */
export const SPEAR_TIERS = Object.freeze(['wooden', 'golden', 'stone', 'copper', 'iron', 'diamond', 'netherite']);

const tier = (t) => Object.freeze(t);
/**
 * Each spear: its name; the jab's attack damage (Java) and attack speed (the true value; the tooltip shows two
 * places); durability (Java max_damage); enchantability; renewable; the charge's damage multiplier, activation delay
 * (ticks) and the tick each stage ends at, counted from the end of the delay (kinetic_weapon's max_duration_ticks:
 * dismount = engaged, knockback = tired, damage = disengaged); the speed a dismount needs (blocks/s); the repair
 * material (the tier's *_tool_materials tag); and its sound set (the wooden spear has its own).
 */
export const SPEAR_STATS = Object.freeze({
  wooden_spear: tier({ tier: 'wooden', name: 'Wooden Spear', attackDamage: 1, attackSpeed: 1.5384615659713745, durability: 59, enchantability: 15, renewable: true,
    chargeMultiplier: 0.7, delayTicks: 15, engagedTicks: 100, tiredTicks: 200, disengagedTicks: 300, dismountSpeed: 14, repair: 'planks', sounds: 'spear_wood' }),
  golden_spear: tier({ tier: 'golden', name: 'Golden Spear', attackDamage: 1, attackSpeed: 1.0526316165924072, durability: 32, enchantability: 22, renewable: true,
    chargeMultiplier: 0.7, delayTicks: 14, engagedTicks: 70, tiredTicks: 170, disengagedTicks: 275, dismountSpeed: 13, repair: 'gold_ingot', sounds: 'spear' }),
  stone_spear: tier({ tier: 'stone', name: 'Stone Spear', attackDamage: 2, attackSpeed: 1.3333333730697632, durability: 131, enchantability: 5, renewable: true,
    chargeMultiplier: 0.82, delayTicks: 14, engagedTicks: 90, tiredTicks: 180, disengagedTicks: 275, dismountSpeed: 13, repair: 'stone_tool_materials', sounds: 'spear' }),
  copper_spear: tier({ tier: 'copper', name: 'Copper Spear', attackDamage: 2, attackSpeed: 1.1764705181121826, durability: 190, enchantability: 13, renewable: true,
    chargeMultiplier: 0.82, delayTicks: 13, engagedTicks: 80, tiredTicks: 165, disengagedTicks: 250, dismountSpeed: 12, repair: 'copper_ingot', sounds: 'spear' }),
  iron_spear: tier({ tier: 'iron', name: 'Iron Spear', attackDamage: 3, attackSpeed: 1.0526316165924072, durability: 250, enchantability: 14, renewable: true,
    chargeMultiplier: 0.95, delayTicks: 12, engagedTicks: 50, tiredTicks: 135, disengagedTicks: 225, dismountSpeed: 11, repair: 'iron_ingot', sounds: 'spear' }),
  diamond_spear: tier({ tier: 'diamond', name: 'Diamond Spear', attackDamage: 4, attackSpeed: 0.9523810148239136, durability: 1561, enchantability: 10, renewable: false,
    chargeMultiplier: 1.075, delayTicks: 10, engagedTicks: 60, tiredTicks: 130, disengagedTicks: 200, dismountSpeed: 10, repair: 'diamond', sounds: 'spear' }),
  netherite_spear: tier({ tier: 'netherite', name: 'Netherite Spear', attackDamage: 5, attackSpeed: 0.8695652484893799, durability: 2031, enchantability: 15, renewable: false,
    chargeMultiplier: 1.2, delayTicks: 8, engagedTicks: 50, tiredTicks: 110, disengagedTicks: 175, dismountSpeed: 9, repair: 'netherite_ingot', sounds: 'spear', fireResistant: true }),
});

/** Every spear's item id. */
export const SPEAR_IDS = Object.freeze(Object.keys(SPEAR_STATS));

/** Is this item a spear (the #minecraft:spears tag)? */
export const isSpear = (itemId) => typeof itemId === 'string' && Object.prototype.hasOwnProperty.call(SPEAR_STATS, itemId);

/** A spear's stats, or null. */
export const spearStats = (itemId) => (isSpear(itemId) ? SPEAR_STATS[itemId] : null);

/** The jab's attack cooldown in ticks: 20 / attack speed (13, 19, 15, 17, 19, 21, 23 -- the swing_animation's length). */
export const jabCooldownTicks = (itemId) => (isSpear(itemId) ? Math.round(20 / SPEAR_STATS[itemId].attackSpeed) : null);

// --- reach -------------------------------------------------------------------------------------------------------

/** The attack_range component every spear has. */
export const SPEAR_RANGE = Object.freeze({ minReach: 2, maxReach: 4.5, minCreativeReach: 2, maxCreativeReach: 6.5, hitboxMargin: 0.125, mobFactor: 0.5 });

/**
 * How far a spear reaches, in blocks along the look: a player 2 to 4.5 (6.5 in Creative, "increased by 2 when in
 * Creative Mode, like other weapons, totaling to 6.5"); a mob in a charge half of that, 1 to 2.25 ("The minimum attack
 * range for non-player entities inside of a charge attack is 1 block, whilst the maximum is 2.25 blocks"). A mob's jab
 * keeps the player's 2 to 4.5 ("Like players, the 2-4.5 blocks attacking range applies to these mobs as well").
 */
export function spearReach({ creative = false, mob = false, charge = false } = {}) {
  const r = SPEAR_RANGE;
  if (mob && charge) return { min: r.minReach * r.mobFactor, max: r.maxReach * r.mobFactor, margin: r.hitboxMargin };
  return creative && !mob ? { min: r.minCreativeReach, max: r.maxCreativeReach, margin: r.hitboxMargin } : { min: r.minReach, max: r.maxReach, margin: r.hitboxMargin };
}

/** An entity's box from its feet position, width and height. */
export const entityBox = (p, width = 0.6, height = 1.8) => ({
  minX: p.x - width / 2, maxX: p.x + width / 2, minY: p.y, maxY: p.y + height, minZ: p.z - width / 2, maxZ: p.z + width / 2,
});

/** The box grown by `m` on every side (the hitbox margin). */
export const inflateBox = (b, m) => ({ minX: b.minX - m, maxX: b.maxX + m, minY: b.minY - m, maxY: b.maxY + m, minZ: b.minZ - m, maxZ: b.maxZ + m });

/**
 * Where a ray enters and leaves a box (the slab method): [tEnter, tExit] along a unit direction, or null when it
 * misses. A ray that starts inside the box enters at 0 or before.
 */
export function rayBoxInterval(origin, dir, box) {
  let t0 = -Infinity, t1 = Infinity;
  for (const [o, d, lo, hi] of [[origin.x, dir.x, box.minX, box.maxX], [origin.y, dir.y, box.minY, box.maxY], [origin.z, dir.z, box.minZ, box.maxZ]]) {
    if (Math.abs(d) < 1e-12) { if (o < lo || o > hi) return null; continue; }
    let a = (lo - o) / d, b = (hi - o) / d;
    if (a > b) [a, b] = [b, a];
    t0 = Math.max(t0, a); t1 = Math.min(t1, b);
    if (t0 > t1) return null;
  }
  return [t0, t1];
}

/**
 * Everything a spear's attack reaches: each candidate whose box, inflated by the margin, crosses the stretch of the
 * look from `min` to `max` blocks (cut short at `blockDistance`, the first solid block: "Spears can no longer attack
 * through solid blocks"). A box wholly nearer than `min` is out of reach ("cannot hit targets that are too close").
 * Every one is hit, nearest first ("Spears can damage multiple entities with a single attack").
 * @param {{origin:{x,y,z}, direction:{x,y,z}, candidates:Array<{ref:any, box:object}>, min:number, max:number,
 *   margin?:number, blockDistance?:number}} a
 * @returns {Array<{ref:any, distance:number}>}
 */
export function spearTargets({ origin, direction, candidates, min, max, margin = SPEAR_RANGE.hitboxMargin, blockDistance = Infinity }) {
  const len = Math.hypot(direction.x, direction.y, direction.z) || 1;
  const dir = { x: direction.x / len, y: direction.y / len, z: direction.z / len };
  const far = Math.min(max, blockDistance);
  const out = [];
  for (const c of candidates ?? []) {
    if (!c?.box) continue;
    const hit = rayBoxInterval(origin, dir, inflateBox(c.box, margin));
    if (!hit) continue;
    const [enter, exit] = hit;
    if (exit < min || enter > far) continue;
    out.push({ ref: c.ref, distance: Math.max(enter, min) });
  }
  return out.sort((a, b) => a.distance - b.distance);
}

/**
 * How far along the look the first solid block starts, or Infinity within `max` blocks: what a spear cannot reach
 * through ("Spears can no longer attack through solid blocks"; it does go through "non-solid blocks like cobwebs and
 * tall grass"). `isSolid(x, y, z)` answers for one block.
 */
export function firstSolidDistance(origin, direction, max, isSolid) {
  const len = Math.hypot(direction.x, direction.y, direction.z) || 1;
  const d = { x: direction.x / len, y: direction.y / len, z: direction.z / len };
  let x = Math.floor(origin.x), y = Math.floor(origin.y), z = Math.floor(origin.z);
  if (isSolid(x, y, z)) return 0;
  const step = { x: Math.sign(d.x), y: Math.sign(d.y), z: Math.sign(d.z) };
  const delta = { x: Math.abs(1 / d.x), y: Math.abs(1 / d.y), z: Math.abs(1 / d.z) };
  const next = (o, c, s, dl) => (s > 0 ? (c + 1 - o) * dl : s < 0 ? (o - c) * dl : Infinity);
  let tx = next(origin.x, x, step.x, delta.x), ty = next(origin.y, y, step.y, delta.y), tz = next(origin.z, z, step.z, delta.z);
  for (;;) {
    let t;
    if (tx <= ty && tx <= tz) { x += step.x; t = tx; tx += delta.x; }
    else if (ty <= tz) { y += step.y; t = ty; ty += delta.y; }
    else { z += step.z; t = tz; tz += delta.z; }
    if (t > max) return Infinity;
    if (isSolid(x, y, z)) return t;
  }
}

// --- the jab -----------------------------------------------------------------------------------------------------

/** "attacking is not possible until 100% charge" (minimum_attack_charge 1): the jab waits for a full cooldown. */
export const canJab = (charge) => charge >= 1 - 1e-9;

/**
 * Is the jab ready `secondsSinceSwing` after the last one? Java counts the cooldown in whole ticks and asks for a
 * full charge half a tick ahead (getAttackStrengthScale(0.5)): ready after 13, 19, 15, 17, 19, 21, 23 ticks -- the
 * wiki's 0.65 to 1.15 seconds -- even though the float speeds make 20 / speed a hair over the whole number.
 */
export function jabReady(secondsSinceSwing, itemId) {
  const s = spearStats(itemId);
  if (!s) return false;
  const ticks = Math.floor(Math.max(0, secondsSinceSwing) * 20 + 1e-6);
  return (ticks + 0.5) / (20 / s.attackSpeed) >= 1;
}

/**
 * What kind of hit a jab is: never critical, never a sprint-knockback attack, never a sweep ("Unlike all other
 * weapons, including a bare hand, spears cannot do critical hits or sprint-knockback attacks"), at full strength.
 */
export const JAB_KIND = Object.freeze({ strong: true, critical: false, sprintKnockback: false, sweep: false, sound: 'strong' });

// --- the charge --------------------------------------------------------------------------------------------------

/** The kinetic_weapon numbers every spear shares. */
export const KINETIC = Object.freeze({
  /** "If the user is moving at 5.1 blocks per second or faster, the spear also deals knockback". */
  knockbackSpeed: 5.1,
  /** "If the user and the target are moving toward each other at 4.6 blocks per second or faster". */
  damageRelativeSpeed: 4.6,
  /** "There is a 0.5 second (10 tick) delay between repeated charge attack connections against a single entity". */
  contactCooldownTicks: 10,
  /** "The speed requirements for non-player entities are scaled by 0.2". */
  mobSpeedFactor: 0.2,
});

/**
 * The stage of a charge held for `useTicks` (ticks since use began): 'raising' during the activation delay, then
 * 'engaged', 'tired' and 'disengaged', then 'spent' once the last stage has run out. Each stage lasts up to and
 * including its last tick (the conditions test `ticks <= max_duration_ticks`).
 */
export function chargeStage(itemId, useTicks) {
  const s = spearStats(itemId);
  if (!s) return null;
  const t = useTicks - s.delayTicks;
  if (t < 0) return 'raising';
  if (t <= s.engagedTicks) return 'engaged';
  if (t <= s.tiredTicks) return 'tired';
  if (t <= s.disengagedTicks) return 'disengaged';
  return 'spent';
}

/** How long a whole charge lasts, in ticks from the start of use (the delay and the three stages). */
export const chargeLengthTicks = (itemId) => { const s = spearStats(itemId); return s ? s.delayTicks + s.disengagedTicks : 0; };

/**
 * The two speeds a charge contact is judged by, in blocks per second: the attacker's own speed along its look, and
 * how fast attacker and target close along that look (never below 0). A target running at the attacker adds to it,
 * which is why "Charge attacks can still deal damage while the user is standing still, if the target is moving toward
 * the user".
 */
export function closingSpeeds(look, attackerVelocity, targetVelocity = { x: 0, y: 0, z: 0 }) {
  const len = Math.hypot(look.x, look.y, look.z) || 1;
  const along = (v) => ((v?.x ?? 0) * look.x + (v?.y ?? 0) * look.y + (v?.z ?? 0) * look.z) / len;
  const attackerSpeed = along(attackerVelocity);
  return { attackerSpeed, relativeSpeed: Math.max(0, attackerSpeed - along(targetVelocity)) };
}

/** Charge damage: the attacker's base attack (a player's fist, 1; a mob's own attack) + floor(closing speed x multiplier). */
export function chargeDamage(itemId, relativeSpeed, baseDamage = 1) {
  const s = spearStats(itemId);
  return s ? baseDamage + Math.floor(Math.max(0, relativeSpeed) * s.chargeMultiplier) : 0;
}

/**
 * What one charge contact does to one target: whether it deals damage (and how much), knocks back and dismounts.
 * Null when the charge is not active (raising or spent) or nothing applies.
 * @param {{itemId:string, useTicks:number, attackerSpeed:number, relativeSpeed:number, isPlayer?:boolean, baseDamage?:number}} a
 */
export function chargeContact({ itemId, useTicks, attackerSpeed, relativeSpeed, isPlayer = true, baseDamage = 1 }) {
  const s = spearStats(itemId);
  if (!s) return null;
  const t = useTicks - s.delayTicks;
  if (t < 0 || t > s.disengagedTicks) return null;
  const f = isPlayer ? 1 : KINETIC.mobSpeedFactor;
  const dismount = t <= s.engagedTicks && attackerSpeed >= s.dismountSpeed * f;
  const knockback = t <= s.tiredTicks && attackerSpeed >= KINETIC.knockbackSpeed * f;
  const damage = relativeSpeed >= KINETIC.damageRelativeSpeed * f;
  if (!dismount && !knockback && !damage) return null;
  return { damage, amount: damage ? chargeDamage(itemId, relativeSpeed, baseDamage) : 0, knockback, dismount, stage: chargeStage(itemId, useTicks) };
}

/** Is a target ready for another contact? Never touched, or touched 10 ticks ago or more. */
export const contactReady = (lastTick, nowTick) => lastTick === undefined || lastTick === null || nowTick - lastTick >= KINETIC.contactCooldownTicks;

// --- Lunge -------------------------------------------------------------------------------------------------------

/** Lunge (enchantment/lunge.json): a post-piercing-attack effect, III levels. */
export const LUNGE = Object.freeze({ maxLevel: 3, weight: 5, impulsePerLevel: 0.458, exhaustionPerLevel: 4, durability: 1, minFood: 7, anvilCost: 2 });

/**
 * What a jab with a Lunge spear does to its wielder: an impulse of 0.458 x level blocks/tick along the look with its
 * vertical part dropped (so looking level goes furthest), 4 x level exhaustion and 1 durability. It does nothing while
 * riding, gliding with an elytra or in water, nor for a player with fewer than 7 hunger points ("only be activated if
 * the wielder has 7 or more hunger points") unless in Creative. The impulse is returned in blocks per second.
 * @returns {{impulse:{x:number,z:number}, exhaustion:number, durability:number}|null}
 */
export function lungeEffect({ level = 0, look, riding = false, gliding = false, inWater = false, isPlayer = true, food = 20, creative = false }) {
  if (!(level > 0) || !look || riding || gliding || inWater) return null;
  if (isPlayer && !creative && food < LUNGE.minFood) return null;
  const m = LUNGE.impulsePerLevel * level * 20;
  return { impulse: { x: look.x * m, z: look.z * m }, exhaustion: isPlayer ? LUNGE.exhaustionPerLevel * level : 0, durability: LUNGE.durability };
}

// --- durability --------------------------------------------------------------------------------------------------

/** Durability a spear spends: "Hitting a mob with a jab attack counts as 1 use", "Hitting a mob while charging counts as 1 use". */
export const SPEAR_WEAR = Object.freeze({ jabHit: 1, chargeHit: 1, lunge: 1 });

// --- mobs --------------------------------------------------------------------------------------------------------

/** Zombie, husk and zombie villager: the chance of a weapon by difficulty (Zombie: Weapon 1% / 1% / 5%). */
export const ZOMBIE_WEAPON_CHANCE = Object.freeze({ peaceful: 0, easy: 0.01, normal: 0.01, hard: 0.05 });
/** "1/6 chance of an iron sword, 1/6 chance of an iron spear, 2/3 chance of an iron shovel". */
export const ZOMBIE_WEAPONS = Object.freeze([['iron_sword', 1 / 6], ['iron_spear', 1 / 6], ['iron_shovel', 2 / 3]]);

/** Pick from `[[id, chance], ...]` with one roll in [0, 1). */
function pick(table, roll) {
  let acc = 0;
  for (const [id, p] of table) { acc += p; if (roll < acc) return id; }
  return table[table.length - 1][0];
}

/** The weapon a natural zombie, husk or zombie villager spawns with, or null (two rolls: whether, then which). */
export function rollZombieWeapon(difficulty = 'normal', random = Math.random) {
  if (!(random() < (ZOMBIE_WEAPON_CHANCE[difficulty] ?? ZOMBIE_WEAPON_CHANCE.normal))) return null;
  return pick(ZOMBIE_WEAPONS, random());
}

/** "Every adult piglin spawns with a weapon: either a golden sword (45% chance), a golden spear (5% chance) or a crossbow (50% chance)". */
export const PIGLIN_WEAPONS = Object.freeze([['golden_sword', 0.45], ['crossbow', 0.5], ['golden_spear', 0.05]]);
export const rollPiglinWeapon = (random = Math.random) => pick(PIGLIN_WEAPONS, random());

/** "5% of zombified piglins spawn with a golden spear" (the rest a golden sword). */
export const ZOMBIFIED_PIGLIN_SPEAR_CHANCE = 0.05;

/** Zombie horsemen and the camel husk jockey's husk always hold an iron spear. */
export const RIDER_SPEAR = 'iron_spear';

/** "These spears have an 8.5% chance of dropping upon death, increased to a maximum of 11.5% with the Looting III enchantment." */
export const EQUIPMENT_DROP_CHANCE = 0.085;
export const equipmentDropChance = (looting = 0) => EQUIPMENT_DROP_CHANCE + 0.01 * Math.max(0, Math.min(3, Math.floor(looting || 0)));

/**
 * How a mob with a spear fights (Zombie, Husk, Zombie Villager, Piglin, Zombified Piglin, "Using spears"): "they use
 * the spear's charge attack while moving toward their target. They hold the charge through its full duration, using
 * all 3 stages. Once the charge attack has ended or they get too close to their target, they walk away to increase
 * the distance between them and their target before turning around to begin another charge."
 *
 * The wiki gives no distance for "too close" or for the walk away. Too close is inside the mob's own minimum reach
 * (1 block, where the charge cannot connect); the walk away ends 5 blocks off or after 2 seconds, the figures this
 * game's zombified piglin already used.
 */
export const MOB_SPEAR_RETREAT = Object.freeze({ tooClose: SPEAR_RANGE.minReach * SPEAR_RANGE.mobFactor, until: 5, seconds: 2 });

/**
 * One step of a spear mob's charge-and-retreat cycle. `state` is `{phase, useTicks, retreatSeconds}` (made when
 * missing); returns the new state. In 'charge' it closes on the target and counts the charge's ticks; in 'retreat' it
 * walks away.
 */
export function stepMobSpear(state, { itemId, dt, distance }) {
  const s = { phase: 'charge', useTicks: 0, retreatSeconds: 0, ...(state ?? {}) };
  if (s.phase === 'charge') {
    s.useTicks += dt * 20;
    if (s.useTicks > chargeLengthTicks(itemId) || distance < MOB_SPEAR_RETREAT.tooClose) { s.phase = 'retreat'; s.retreatSeconds = 0; }
  } else {
    s.retreatSeconds += dt;
    if (distance >= MOB_SPEAR_RETREAT.until || s.retreatSeconds >= MOB_SPEAR_RETREAT.seconds) { s.phase = 'charge'; s.useTicks = 0; }
  }
  return s;
}

// --- the held picture --------------------------------------------------------------------------------------------

/**
 * How vanilla draws a spear (items/<tier>_spear.json selects on display_context): its 16 x 16 icon in the GUI, on the
 * ground, in an item frame and on a shelf; everywhere else -- in a hand, first or third person, a player's or a
 * mob's -- the 32 x 32 `<tier>_spear_in_hand` picture with the `item/spear_in_hand` model's display transforms.
 */
export const SPEAR_IN_HAND_DISPLAY = Object.freeze({
  firstperson_righthand: { rotation: [-20, 90, -35], translation: [3.13, 2.0, 0.13], scale: [1.36, 1.36, 0.68] },
  firstperson_lefthand: { rotation: [-20, -90, 35], translation: [3.13, 2.0, 0.13], scale: [1.36, 1.36, 0.68] },
  thirdperson_righthand: { rotation: [5, 270, -40], translation: [0, 2, 2], scale: [1.7, 1.7, 0.85] },
  thirdperson_lefthand: { rotation: [5, -270, 40], translation: [0, 2, 2], scale: [1.7, 1.7, 0.85] },
});
/** Java's item/handheld first-person transform, which every other flat item in a hand shares (item/generated too). */
export const HANDHELD_FIRST_PERSON = Object.freeze({ rotation: [0, -90, 25], translation: [1.13, 3.2, 1.13], scale: [0.68, 0.68, 0.68] });
/** The contexts in which the icon, not the held picture, is drawn. */
export const ICON_CONTEXTS = Object.freeze(['gui', 'ground', 'fixed', 'on_shelf']);
/** "swap_animation_scale": 1.95. */
export const SPEAR_SWAP_ANIMATION_SCALE = 1.95;

/** The picture to draw a spear with in a display context: the in-hand one in a hand, the icon elsewhere; null for other items. */
export function spearPicture(itemId, context = 'gui') {
  if (!isSpear(itemId)) return null;
  return ICON_CONTEXTS.includes(context) ? `/assets/items/${itemId}.png` : `/assets/items/${itemId}_in_hand.png`;
}

// --- sounds ------------------------------------------------------------------------------------------------------

/** Java's sound events (sounds.json): the wooden spear has its own set; Lunge has one of its own. */
export function spearSoundEvent(itemId, kind) {
  if (kind === 'lunge') return 'item.spear.lunge';
  const set = spearStats(itemId)?.sounds ?? 'spear';
  return `item.${set}.${kind}`;
}

// --- the item table ----------------------------------------------------------------------------------------------

/**
 * Give the game's item table each spear's facts: name, icon, its in-hand picture, a stack of 1, the jab's attack and
 * true attack speed, enchantability, and the netherite spear's fire resistance. Run once by blocks.js.
 */
export function applySpearItems(items) {
  for (const [id, s] of Object.entries(SPEAR_STATS)) {
    const def = items[id] ?? (items[id] = {});
    Object.assign(def, {
      name: s.name, type: 'weapon', stackSize: 1, attack: s.attackDamage, attackSpeed: s.attackSpeed, enchantability: s.enchantability,
      icon: `/assets/items/${id}.png`, inHandIcon: `/assets/items/${id}_in_hand.png`, renewable: s.renewable,
    });
    if (s.fireResistant) def.fireResistant = true;
  }
  return items;
}
