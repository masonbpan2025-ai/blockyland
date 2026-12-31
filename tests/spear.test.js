// The spear (all seven tiers) against the Minecraft Wiki (Spear, Lunge, Durability, Zombie, Piglin, Zombified Piglin;
// Java Edition): its numbers, the jab and the charge, Lunge, recipes and repair, enchanting, the held picture and the
// mobs that carry one. Expected values are written out from the wiki's own tables here, not read back from spear.js.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import {
  SPEAR_STATS, SPEAR_IDS, isSpear, jabCooldownTicks, spearReach, entityBox, spearTargets, canJab, chargeStage,
  chargeContact, chargeDamage, closingSpeeds, contactReady, lungeEffect, firstSolidDistance, rollZombieWeapon,
  rollPiglinWeapon, equipmentDropChance, stepMobSpear, spearPicture, spearSoundEvent, JAB_KIND, KINETIC, jabReady,
} from '../src/spear.js';
import { ITEMS, BLOCKS } from '../src/blocks.js';
import { attackCharge, attackSpeedFor } from '../src/attackCooldown.js';
import { classifyAttack } from '../src/pvpCombat.js';
import { attackWear, blockBreakWear } from '../src/toolWear.js';
import { maxDurabilityFor } from '../src/durability.js';
import { findMatchingRecipe, RECIPES_3X3, gridRepairResult } from '../src/crafting.js';
import { calculateAnvilResult } from '../src/anvil.js';
import { calculateSmithingResult, NETHERITE_UPGRADE_TEMPLATE, isFireproof } from '../src/smithing.js';
import { eligibleEnchantments, ENCHANTMENT_REGISTRY, enchantabilityOf, anvilAccepts } from '../src/enchanting.js';
import { tabFor } from '../src/recipeBook.js';
import { heldItemKind, handItemMatrix } from '../src/playerHands.js';
import { HeldItemRenderer, spearFirstPersonMatrix, spearPose } from '../src/heldItem.js';
import { SpearController, dismountRider, TICK } from '../src/spearCombat.js';
import { mobSpearStep, armZombie, scaleForDifficulty } from '../src/mobSpear.js';
import { AdvancementTracker } from '../src/advancements.js';

const TIERS = ['wooden', 'golden', 'stone', 'copper', 'iron', 'diamond', 'netherite'];

// --- the item -------------------------------------------------------------------------------------------------------

// Spear, Attacking table (Java): damage, attack speed, durability; Enchanting: enchantability; Charge table: multiplier.
const WIKI = {
  wooden: { damage: 1, speed: 1.54, cooldown: 0.65, durability: 59, enchantability: 15, multiplier: 0.7, delay: 0.75, stages: [5, 5, 5], dismount: 14 },
  golden: { damage: 1, speed: 1.05, cooldown: 0.95, durability: 32, enchantability: 22, multiplier: 0.7, delay: 0.7, stages: [3.5, 5, 5.25], dismount: 13 },
  stone: { damage: 2, speed: 1.33, cooldown: 0.75, durability: 131, enchantability: 5, multiplier: 0.82, delay: 0.7, stages: [4.5, 4.5, 4.75], dismount: 13 },
  copper: { damage: 2, speed: 1.18, cooldown: 0.85, durability: 190, enchantability: 13, multiplier: 0.82, delay: 0.65, stages: [4, 4.25, 4.25], dismount: 12 },
  iron: { damage: 3, speed: 1.05, cooldown: 0.95, durability: 250, enchantability: 14, multiplier: 0.95, delay: 0.6, stages: [2.5, 4.25, 4.5], dismount: 11 },
  diamond: { damage: 4, speed: 0.95, cooldown: 1.05, durability: 1561, enchantability: 10, multiplier: 1.075, delay: 0.5, stages: [3, 3.5, 3.5], dismount: 10 },
  netherite: { damage: 5, speed: 0.87, cooldown: 1.15, durability: 2031, enchantability: 15, multiplier: 1.2, delay: 0.4, stages: [2.5, 3, 3.25], dismount: 9 },
};

test('every tier is an item with the wiki\'s name, damage, speed, durability and enchantability', () => {
  assert.deepEqual([...SPEAR_IDS].sort(), TIERS.map((t) => `${t}_spear`).sort());
  for (const t of TIERS) {
    const id = `${t}_spear`, w = WIKI[t], item = ITEMS[id];
    assert.equal(item.name, `${t[0].toUpperCase()}${t.slice(1)} Spear`);
    assert.equal(item.stackSize, 1, `${id} stacks to 1`);
    assert.equal(item.attack, w.damage, `${id} jab damage`);
    assert.equal(Math.round(attackSpeedFor(id) * 100) / 100, w.speed, `${id} attack speed`);
    assert.equal(jabCooldownTicks(id) / 20, w.cooldown, `${id} cooldown`);
    assert.equal(maxDurabilityFor(id), w.durability, `${id} durability`);
    assert.equal(enchantabilityOf(id), w.enchantability, `${id} enchantability`);
    assert.equal(SPEAR_STATS[id].chargeMultiplier, w.multiplier);
    assert.equal(isFireproof(id), t === 'netherite', `${id} survives lava only if netherite`);
    assert.equal(SPEAR_STATS[id].renewable, !['diamond', 'netherite'].includes(t));
  }
});

test('the icons and in-hand pictures are the installed vanilla files, the golden spear\'s too', () => {
  for (const id of SPEAR_IDS) {
    assert.equal(ITEMS[id].icon, `/assets/items/${id}.png`);
    assert.equal(ITEMS[id].inHandIcon, `/assets/items/${id}_in_hand.png`);
    assert.ok(fs.existsSync(`public${ITEMS[id].icon}`), `${id} icon on disk`);
    assert.ok(fs.existsSync(`public${ITEMS[id].inHandIcon}`), `${id} in-hand picture on disk`);
    // The inventory, the ground and a frame show the icon; a hand the in-hand picture.
    assert.equal(spearPicture(id, 'gui'), ITEMS[id].icon);
    assert.equal(spearPicture(id, 'ground'), ITEMS[id].icon);
    assert.equal(spearPicture(id, 'fixed'), ITEMS[id].icon);
    assert.equal(spearPicture(id, 'thirdperson_righthand'), ITEMS[id].inHandIcon);
    assert.equal(spearPicture(id, 'firstperson_righthand'), ITEMS[id].inHandIcon);
  }
  assert.notEqual(ITEMS.golden_spear.icon, '/assets/items/trident.png');
  assert.equal(spearPicture('trident', 'gui'), null);
});

// --- the jab --------------------------------------------------------------------------------------------------------

test('a jab waits for a full attack charge: exactly the cooldown, not a tick less', () => {
  for (const id of SPEAR_IDS) {
    const ticks = jabCooldownTicks(id);
    assert.equal(jabReady(ticks / 20, id), true, `${id} ready after ${ticks} ticks`);
    assert.equal(jabReady((ticks - 0.05) / 20, id), false, `${id} not ready before`);
    assert.equal(canJab(attackCharge(ticks / 20, id)), true, `${id} at full charge then`);
  }
});

test('reach: nothing nearer than 2 blocks, nothing past 4.5 (6.5 in Creative), the box grown by 0.125', () => {
  const origin = { x: 0, y: 1.62, z: 0 }, direction = { x: 0, y: 0, z: 1 };
  const at = (z) => ({ ref: z, box: entityBox({ x: 0, y: 0, z: z + 0.3 }, 0.6, 1.8) }); // its near face at z
  const r = spearReach();
  const hits = (zs, reach = r) => spearTargets({ origin, direction, candidates: zs.map(at), min: reach.min, max: reach.max }).map((h) => h.ref);
  // A box wholly nearer than 2 is out; one reaching past 2 is in. The near face may be up to 4.5 + 0.125 away.
  assert.deepEqual(hits([1.0]), [], 'a target whose box ends at 1.6 is too close');
  assert.deepEqual(hits([1.5]), [1.5], 'a box from 1.5 to 2.1 reaches into the window');
  assert.deepEqual(hits([4.6]), [4.6], 'the 0.125 margin brings a face at 4.6 into reach');
  assert.deepEqual(hits([4.7]), [], 'a face at 4.7 is out of reach');
  // "Spears can damage multiple entities with a single attack."
  assert.deepEqual(hits([3, 2.2, 4]), [2.2, 3, 4], 'every target in the window, nearest first');
  assert.deepEqual(hits([6.3], spearReach({ creative: true })), [6.3], 'Creative reaches 6.5');
  const mob = spearReach({ mob: true, charge: true });
  assert.deepEqual([mob.min, mob.max], [1, 2.25], 'a mob\'s charge reaches 1 to 2.25');
  assert.deepEqual([spearReach({ mob: true }).min, spearReach({ mob: true }).max], [2, 4.5], 'a mob\'s jab keeps 2 to 4.5');
});

test('a solid block stops the jab; air and plants do not', () => {
  const solid = (x, y, z) => z === 3; // a wall 3 blocks ahead
  const d = firstSolidDistance({ x: 0.5, y: 1.62, z: 0.5 }, { x: 0, y: 0, z: 1 }, 4.5, solid);
  assert.ok(Math.abs(d - 2.5) < 1e-9, `the wall starts 2.5 blocks ahead (${d})`);
  assert.equal(firstSolidDistance({ x: 0.5, y: 1.62, z: 0.5 }, { x: 0, y: 0, z: 1 }, 4.5, () => false), Infinity);
  const behind = spearTargets({ origin: { x: 0.5, y: 1.62, z: 0.5 }, direction: { x: 0, y: 0, z: 1 }, candidates: [{ ref: 'behind', box: entityBox({ x: 0.5, y: 0, z: 4 }) }], min: 2, max: 4.5, blockDistance: d });
  assert.deepEqual(behind, [], 'nothing behind the wall');
});

test('no critical hits, no sprint-knockback and no sweep with a spear; a sword keeps them', () => {
  const falling = { charge: 1, sprinting: false, onGround: false, fallDistance: 1, itemId: 'iron_spear' };
  assert.equal(classifyAttack(falling).critical, false);
  assert.equal(classifyAttack({ ...falling, itemId: 'iron_sword' }).critical, true);
  const sprint = { charge: 1, sprinting: true, onGround: true, fallDistance: 0, itemId: 'diamond_spear', horizontalSpeed: 5.6, walkSpeed: 4.3 };
  assert.equal(classifyAttack(sprint).sprintKnockback, false);
  assert.equal(classifyAttack({ ...sprint, itemId: 'diamond_sword' }).sprintKnockback, true);
  assert.equal(classifyAttack({ ...sprint, sprinting: false, horizontalSpeed: 0, itemId: 'iron_spear' }).sweep, false);
  assert.deepEqual({ critical: JAB_KIND.critical, sprintKnockback: JAB_KIND.sprintKnockback, sweep: JAB_KIND.sweep }, { critical: false, sprintKnockback: false, sweep: false });
});

test('durability: a jab or charge hit costs 1, breaking a block nothing (Durability)', () => {
  for (const id of SPEAR_IDS) {
    assert.equal(attackWear(id), 1, `${id} hit`);
    assert.equal(blockBreakWear(id, BLOCKS.STONE), 0, `${id} breaks no block`);
  }
});

// --- the charge -----------------------------------------------------------------------------------------------------

test('charge stages last the wiki\'s seconds for every tier', () => {
  for (const t of TIERS) {
    const id = `${t}_spear`, w = WIKI[t];
    const delay = Math.round(w.delay * 20), [s1, s2, s3] = w.stages.map((s) => Math.round(s * 20));
    assert.equal(chargeStage(id, delay - 1), 'raising', `${id} still raising`);
    assert.equal(chargeStage(id, delay), 'engaged', `${id} engaged after ${w.delay} s`);
    assert.equal(chargeStage(id, delay + s1), 'engaged');
    assert.equal(chargeStage(id, delay + s1 + 1), 'tired', `${id} tired after ${w.stages[0]} s`);
    assert.equal(chargeStage(id, delay + s1 + s2), 'tired');
    assert.equal(chargeStage(id, delay + s1 + s2 + 1), 'disengaged');
    assert.equal(chargeStage(id, delay + s1 + s2 + s3), 'disengaged');
    assert.equal(chargeStage(id, delay + s1 + s2 + s3 + 1), 'spent');
  }
});

test('speed thresholds: damage at a closing 4.6, knockback at 5.1, a dismount at the tier\'s speed; mobs a fifth', () => {
  for (const t of TIERS) {
    const id = `${t}_spear`, engaged = SPEAR_STATS[id].delayTicks + 1;
    const tired = SPEAR_STATS[id].delayTicks + SPEAR_STATS[id].engagedTicks + 1;
    const disengaged = SPEAR_STATS[id].delayTicks + SPEAR_STATS[id].tiredTicks + 1;
    assert.equal(chargeContact({ itemId: id, useTicks: engaged, attackerSpeed: 0, relativeSpeed: 4.6 })?.damage, true);
    assert.equal(chargeContact({ itemId: id, useTicks: engaged, attackerSpeed: 0, relativeSpeed: 4.59 }), null, 'too slow to do anything');
    assert.equal(chargeContact({ itemId: id, useTicks: engaged, attackerSpeed: 5.1, relativeSpeed: 0 })?.knockback, true);
    assert.equal(chargeContact({ itemId: id, useTicks: engaged, attackerSpeed: 5.09, relativeSpeed: 0 }), null);
    assert.equal(chargeContact({ itemId: id, useTicks: engaged, attackerSpeed: WIKI[t].dismount, relativeSpeed: 0 }).dismount, true, `${id} dismounts at ${WIKI[t].dismount}`);
    assert.equal(chargeContact({ itemId: id, useTicks: engaged, attackerSpeed: WIKI[t].dismount - 0.01, relativeSpeed: 0 }).dismount, false);
    // Tired: damage and knockback, no dismount. Disengaged: damage only.
    assert.deepEqual(pick(chargeContact({ itemId: id, useTicks: tired, attackerSpeed: 30, relativeSpeed: 30 })), { damage: true, knockback: true, dismount: false });
    assert.deepEqual(pick(chargeContact({ itemId: id, useTicks: disengaged, attackerSpeed: 30, relativeSpeed: 30 })), { damage: true, knockback: false, dismount: false });
    // "The speed requirements for non-player entities are scaled by 0.2."
    assert.equal(chargeContact({ itemId: id, useTicks: engaged, attackerSpeed: 0, relativeSpeed: 0.92, isPlayer: false })?.damage, true);
    assert.equal(chargeContact({ itemId: id, useTicks: engaged, attackerSpeed: 0, relativeSpeed: 0.91, isPlayer: false }), null);
    assert.equal(chargeContact({ itemId: id, useTicks: 1, attackerSpeed: 30, relativeSpeed: 30 }), null, 'nothing during the activation delay');
  }
  function pick(c) { return { damage: c.damage, knockback: c.knockback, dismount: c.dismount }; }
});

test('charge damage matches the wiki\'s table of speeds', () => {
  // Spear, "Charge attack damage": blocks per second -> wooden/golden, stone/copper, iron, diamond, netherite.
  const rows = [
    [6.7344, [5, 6, 7, 8, 9]], [7.8568, [6, 7, 8, 9, 10]], [8.203, [6, 7, 8, 9, 10]], [9.16, [7, 8, 9, 10, 11]],
    [9.71, [7, 8, 10, 11, 12]], [14.57, [11, 12, 14, 16, 18]], [18.32, [13, 16, 18, 20, 22]], [27.48, [20, 23, 27, 30, 33]],
    [33.5, [24, 28, 32, 37, 41]],
    // The sprinting row (5.612) and the Creative flying row (22) are given to fewer places than the speeds that made
    // them: a diamond spear at 5.612 would be 7 (the table says 6, which needs under 5.581) and a stone one at 22 would
    // be 19 (18). Their other cells are checked.
    [5.612, [4, 5, 6, null, 7]], [22, [16, null, 21, 24, 27]],
  ];
  const ids = ['wooden_spear', 'stone_spear', 'iron_spear', 'diamond_spear', 'netherite_spear'];
  for (const [speed, damages] of rows) {
    damages.forEach((d, i) => { if (d !== null) assert.equal(chargeDamage(ids[i], speed), d, `${ids[i]} at ${speed} b/s`); });
  }
  assert.equal(chargeDamage('golden_spear', 9.16), chargeDamage('wooden_spear', 9.16));
  assert.equal(chargeDamage('copper_spear', 9.16), chargeDamage('stone_spear', 9.16));
});

test('closing speed: a standing spear still hurts a target running onto it; never below 0', () => {
  const look = { x: 0, y: 0, z: 1 };
  assert.deepEqual(closingSpeeds(look, { x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: -5 }), { attackerSpeed: 0, relativeSpeed: 5 });
  assert.deepEqual(closingSpeeds(look, { x: 0, y: 0, z: 6 }, { x: 0, y: 0, z: 2 }), { attackerSpeed: 6, relativeSpeed: 4 });
  assert.equal(closingSpeeds(look, { x: 0, y: 0, z: 1 }, { x: 0, y: 0, z: 5 }).relativeSpeed, 0);
  // Ten ticks between two contacts with one entity.
  assert.equal(contactReady(undefined, 3), true);
  assert.equal(contactReady(100, 109), false);
  assert.equal(contactReady(100, 110), true);
  assert.equal(KINETIC.contactCooldownTicks, 10);
});

// --- Lunge ----------------------------------------------------------------------------------------------------------

test('Lunge: 9.16 blocks/s a level along the level look, 4 exhaustion a level, 1 durability; its conditions', () => {
  const look = { x: 0.6, y: 0.8, z: 0 }; // looking up: the vertical part is dropped, not normalised away
  for (const level of [1, 2, 3]) {
    const e = lungeEffect({ level, look });
    assert.ok(Math.abs(e.impulse.x - 0.6 * 9.16 * level) < 1e-9);
    assert.equal(e.impulse.z, 0);
    assert.equal(e.exhaustion, 4 * level);
    assert.equal(e.durability, 1);
  }
  assert.equal(lungeEffect({ level: 0, look }), null);
  assert.equal(lungeEffect({ level: 1, look, riding: true }), null, 'not while riding');
  assert.equal(lungeEffect({ level: 1, look, gliding: true }), null, 'not while gliding');
  assert.equal(lungeEffect({ level: 1, look, inWater: true }), null, 'not in water');
  assert.equal(lungeEffect({ level: 1, look, food: 6 }), null, 'not under 7 hunger');
  assert.ok(lungeEffect({ level: 1, look, food: 7 }), 'at 7 hunger');
  assert.ok(lungeEffect({ level: 1, look, food: 0, creative: true }), 'Creative ignores hunger');
  assert.equal(lungeEffect({ level: 1, look, food: 0, isPlayer: false }).exhaustion, 0, 'a mob has no hunger to pay');
});

// --- recipes, repair, smithing --------------------------------------------------------------------------------------

test('crafting: the material diagonal over two sticks, mirrored too, from every material the wiki lists', () => {
  const S = { id: 'stick', count: 1 };
  const grid = (m) => [null, null, m, null, S, null, S, null, null];
  const mirrored = (m) => [m, null, null, null, S, null, null, null, S];
  const planks = Object.keys(BLOCKS).filter((k) => k.endsWith('_PLANKS')).map((k) => ({ id: BLOCKS[k], count: 1 }));
  assert.ok(planks.length >= 12);
  const cases = [
    ...planks.map((m) => [m, 'wooden_spear']),
    [{ id: BLOCKS.COBBLESTONE, count: 1 }, 'stone_spear'], [{ id: BLOCKS.BLACKSTONE, count: 1 }, 'stone_spear'], [{ id: BLOCKS.COBBLED_DEEPSLATE, count: 1 }, 'stone_spear'],
    [{ id: 'copper_ingot', count: 1 }, 'copper_spear'], [{ id: 'iron_ingot', count: 1 }, 'iron_spear'], [{ id: 'gold_ingot', count: 1 }, 'golden_spear'], [{ id: 'diamond', count: 1 }, 'diamond_spear'],
  ];
  for (const [m, id] of cases) {
    assert.equal(findMatchingRecipe(grid(m), 3, 3, RECIPES_3X3)?.id, id, `${id} from ${m.id}`);
    assert.equal(findMatchingRecipe(mirrored(m), 3, 3, RECIPES_3X3)?.id, id, `${id} mirrored`);
  }
  assert.equal(findMatchingRecipe(grid({ id: 'netherite_ingot', count: 1 }), 3, 3, RECIPES_3X3), null, 'netherite is smithed, not crafted');
  for (const id of SPEAR_IDS) assert.equal(tabFor({ id }), 'equipment', `${id} is in the recipe book's equipment tab`);
});

test('smithing: Netherite Upgrade + Diamond Spear + Netherite Ingot -> Netherite Spear, enchantments kept', () => {
  const made = calculateSmithingResult({ id: NETHERITE_UPGRADE_TEMPLATE }, { id: 'diamond_spear', enchantments: [{ id: 'lunge', level: 2 }] }, { id: 'netherite_ingot' });
  assert.equal(made.valid, true);
  assert.equal(made.result.id, 'netherite_spear');
  assert.deepEqual(made.result.enchantments, [{ id: 'lunge', level: 2 }]);
  assert.equal(calculateSmithingResult({ id: NETHERITE_UPGRADE_TEMPLATE }, { id: 'iron_spear' }, { id: 'netherite_ingot' }).valid, false);
});

test('repair: an anvil takes the tier\'s material (a quarter each), grids and anvils combine two spears', () => {
  const materials = {
    wooden_spear: [{ id: BLOCKS.OAK_PLANKS }, { id: BLOCKS.CRIMSON_PLANKS }], stone_spear: [{ id: BLOCKS.COBBLESTONE }, { id: BLOCKS.BLACKSTONE }, { id: BLOCKS.COBBLED_DEEPSLATE }],
    copper_spear: [{ id: 'copper_ingot' }], iron_spear: [{ id: 'iron_ingot' }], golden_spear: [{ id: 'gold_ingot' }], diamond_spear: [{ id: 'diamond' }], netherite_spear: [{ id: 'netherite_ingot' }],
  };
  for (const [id, list] of Object.entries(materials)) {
    const max = maxDurabilityFor(id);
    for (const m of list) {
      const out = calculateAnvilResult({ id, count: 1, durability: 1, maxDurability: max }, { ...m, count: 1 });
      assert.equal(out.valid, true, `${id} + ${m.id}`);
      assert.equal(out.result.durability, 1 + Math.floor(max * 0.25), `${id}: a quarter a unit`);
    }
  }
  assert.equal(calculateAnvilResult({ id: 'iron_spear', durability: 1, maxDurability: 250 }, { id: 'gold_ingot', count: 1 }).valid, false, 'the wrong metal');
  assert.equal(calculateAnvilResult({ id: 'wooden_spear', durability: 1, maxDurability: 59 }, { id: BLOCKS.STONE, count: 1 }).valid, false, 'not stone for wood');
  const combined = gridRepairResult([{ id: 'iron_spear', count: 1, durability: 100, maxDurability: 250 }, { id: 'iron_spear', count: 1, durability: 100, maxDurability: 250 }]);
  assert.equal(combined.durability, 100 + 100 + Math.floor(250 * 0.05));
});

// --- enchanting -----------------------------------------------------------------------------------------------------

test('enchanting: the melee enchantments and Lunge, not Sweeping Edge; Lunge only on spears', () => {
  const wiki = ['bane_of_arthropods', 'fire_aspect', 'knockback', 'looting', 'lunge', 'sharpness', 'smite', 'unbreaking'];
  for (const id of SPEAR_IDS) assert.deepEqual(eligibleEnchantments(id).map((c) => c.key).sort(), wiki, `${id} at the table`);
  const lunge = ENCHANTMENT_REGISTRY.lunge;
  assert.equal(lunge.maxLevel, 3);
  assert.equal(lunge.weight, 5);
  assert.deepEqual(lunge.cost.slice(0, 3), [[5, 12], [13, 20], [21, 41]]);
  assert.equal(anvilAccepts(lunge, 'iron_spear'), true);
  assert.equal(anvilAccepts(lunge, 'iron_sword'), false);
  assert.equal(anvilAccepts(ENCHANTMENT_REGISTRY.sweeping_edge, 'iron_spear'), false, 'a spear does not sweep');
  for (const id of ['mending', 'vanishing_curse', 'unbreaking']) {
    if (ENCHANTMENT_REGISTRY[id]) assert.equal(anvilAccepts(ENCHANTMENT_REGISTRY[id], 'diamond_spear'), true, `${id} by anvil`);
  }
});

// --- the held picture -----------------------------------------------------------------------------------------------

test('third person: the spear is held level and long, its point forward, mirrored in the left hand; others unchanged', () => {
  assert.equal(heldItemKind('iron_spear'), 'spear');
  assert.equal(heldItemKind('iron_sword'), 'handheld');
  assert.equal(heldItemKind('trident'), 'handheld');
  const right = handItemMatrix('spear', 'right'), left = handItemMatrix('spear', 'left');
  const tip = new THREE.Vector3(-0.5, 0.5, 0).applyMatrix4(right), butt = new THREE.Vector3(0.5, -0.5, 0).applyMatrix4(right);
  const sword = new THREE.Vector3(0.5, 0.5, 0).applyMatrix4(handItemMatrix('handheld', 'right'));
  assert.ok(tip.z < -1, `the point is well forward of the hand (${tip.z.toFixed(2)})`);
  assert.ok(Math.sign(tip.z) === Math.sign(sword.z), 'forward as a sword\'s point is');
  assert.ok(Math.abs(tip.y - butt.y) < 0.05, 'level');
  assert.ok(tip.distanceTo(butt) > 2.3, `long: ${tip.distanceTo(butt).toFixed(2)} blocks`);
  // Java gives the left hand its own transform, the right one's turned (y and z), which apply() turns back: the
  // left hand holds it the same way, level and pointing forward.
  const ltip = new THREE.Vector3(-0.5, 0.5, 0).applyMatrix4(left), lbutt = new THREE.Vector3(0.5, -0.5, 0).applyMatrix4(left);
  assert.ok(ltip.z < -1 && Math.abs(ltip.y - lbutt.y) < 0.05, 'the left hand: level, point forward');
});

test('first person: the in-hand picture from the lower right corner forward to a point low right of the crosshair', () => {
  const held = new HeldItemRenderer(new THREE.PerspectiveCamera(55, 16 / 9, 0.05, 10));
  held.overlayCamera.aspect = 16 / 9;
  held.overlayCamera.updateProjectionMatrix();
  held.setItem({ id: 'iron_spear' });
  assert.equal(held.currentMesh.userData.isSpear, true);
  assert.equal(held.currentMesh.userData.iconUrl, '/assets/items/iron_spear_in_hand.png');
  const place = () => {
    held.scene.updateMatrixWorld(true);
    const m = held.currentMesh.matrixWorld;
    const tip = new THREE.Vector3(-0.5, 0.5, 0).applyMatrix4(m), grip = new THREE.Vector3(0, 0, 0).applyMatrix4(m);
    return { tip, grip, screen: tip.clone().project(held.overlayCamera) };
  };
  held.update(0, 0);
  const idle = place();
  assert.ok(idle.tip.z < idle.grip.z - 0.8, 'the point goes away from the eye');
  assert.ok(idle.screen.x > 0 && idle.screen.x < 0.6 && idle.screen.y < 0 && idle.screen.y > -0.7, `the point is on screen, low right (${idle.screen.x.toFixed(2)}, ${idle.screen.y.toFixed(2)})`);
  // Java's transform for a 70 degree lens, drawn through this view's 55: the same place on the screen (the hand's
  // idle bob moves it by a few hundredths).
  const java = new THREE.Vector3(-0.5, 0.5, 0).applyMatrix4(spearFirstPersonMatrix(70)).project(new THREE.PerspectiveCamera(70, 16 / 9, 0.05, 10));
  const ours = new THREE.Vector3(-0.5, 0.5, 0).applyMatrix4(spearFirstPersonMatrix(55)).project(held.overlayCamera);
  assert.ok(Math.abs(java.x - ours.x) < 1e-9 && Math.abs(java.y - ours.y) < 1e-9, 'the lens is allowed for');
  assert.ok(Math.abs(java.x - idle.screen.x) < 0.05 && Math.abs(java.y - idle.screen.y) < 0.05, 'the held spear is there');
  // The charge: lowered toward the middle; disengaged, down to the bottom of the screen. A stab drives it forward.
  held.setSpearCharge('engaged', 1); held.update(0.016, 0);
  const engaged = place();
  assert.ok(engaged.screen.x < idle.screen.x, 'engaged: in toward the middle');
  held.setSpearCharge('disengaged', 1); held.update(0.016, 0);
  assert.ok(place().screen.y < engaged.screen.y - 0.3, 'disengaged: lowered');
  held.setSpearCharge(null); held.stab(1); held.update(0.19, 0);
  assert.ok(place().tip.z < idle.tip.z - 0.3, 'a stab drives the point forward');
  held.update(1, 0);
  assert.ok(Math.abs(place().tip.z - idle.tip.z) < 1e-6, 'and back');
  assert.deepEqual(spearPose(), { position: { x: 0, y: 0, z: 0 }, rotation: { x: 0, y: 0, z: 0 } });
  // A sword keeps the game's own place: a 0.5 square.
  held.setItem({ id: 'iron_sword' });
  assert.equal(held.currentMesh.geometry.parameters.width, 0.5);
  assert.notEqual(held.currentMesh.userData.isSpear, true);
});

// --- the controller (a player's jab, charge and Lunge) --------------------------------------------------------------

function fakeGame({ item = { id: 'iron_spear', count: 1 }, mobs = [], gamemode = 'survival' } = {}) {
  const hits = [];
  const player = {
    position: new THREE.Vector3(0, 0, 0), velocity: new THREE.Vector3(), gamemode, secondsSinceSwing: 10, hunger: 20, onGround: true,
    exhaustion: 0, addExhaustion(n) { this.exhaustion += n; }, isBlockSolid: () => false,
  };
  const game = {
    player, hits, sounds: { played: [], playSpear(kind) { this.played.push(kind); } },
    inventory: { item, getActiveItem() { return this.item; }, consumeActiveItem() { this.item = null; } },
    getInteractionRay: () => ({ origin: new THREE.Vector3(0, 1.62, 0), direction: new THREE.Vector3(0, 0, 1) }),
    mobs: {
      mobs, getMobDimensions: () => ({ width: 0.6, height: 1.95 }),
      damageMob(mob, amount, origin) { if (mob.hitCooldown > 0) return false; hits.push({ mob: mob.id, amount, knockback: Boolean(origin) }); mob.hitCooldown = 0.35; },
    },
  };
  return game;
}
const mobAt = (id, z, extra = {}) => ({ id, type: 'zombie', health: 20, hitCooldown: 0, mesh: { position: new THREE.Vector3(0, 0, z) }, velocity: new THREE.Vector3(), ...extra });

test('controller: a jab hits every mob 2 to 4.5 blocks along the look, once charged, and wears the spear by 1', () => {
  const mobs = [mobAt('near', 1.2), mobAt('a', 2.6), mobAt('b', 3.8), mobAt('far', 5.5)];
  const game = fakeGame({ mobs });
  const spear = new SpearController(game);
  assert.equal(spear.jab(), true);
  assert.deepEqual(game.hits.map((h) => h.mob), ['a', 'b']);
  assert.deepEqual(game.hits.map((h) => h.amount), [3, 3], 'the iron spear\'s 3');
  assert.equal(game.inventory.item.durability, 249);
  assert.equal(game.player.secondsSinceSwing, 0);
  // Before the cooldown has run, a click does nothing.
  game.hits.length = 0;
  for (const m of mobs) m.hitCooldown = 0;
  game.player.secondsSinceSwing = 0.5;
  assert.equal(spear.jab(), true, 'the click is still the spear\'s');
  assert.deepEqual(game.hits, []);
  // No spear, no jab: the click goes on to the ordinary attack.
  game.inventory.item = { id: 'iron_sword', count: 1 };
  assert.equal(spear.jab(), false);
});

test('controller: Lunge pushes the player on every jab, costs hunger and 1 more durability', () => {
  const game = fakeGame({ item: { id: 'diamond_spear', count: 1, enchantments: [{ id: 'lunge', level: 2 }] } });
  const spear = new SpearController(game);
  spear.jab();
  assert.ok(Math.abs(game.player.velocity.z - 2 * 9.16) < 1e-9);
  assert.equal(game.player.pvpKnockbackActive, true, 'moved with Java\'s drag');
  assert.ok(Math.abs(game.player.exhaustion - 8) < 1e-9);
  assert.equal(game.inventory.item.durability, 1560, 'a miss wears nothing but Lunge\'s 1');
});

test('controller: a charge waits out the delay, hurts by closing speed, then waits 10 ticks per mob', () => {
  // A zombie runs at 4.7 b/s onto a player standing with a lowered wooden spear: its box's near face reaches 4.5
  // blocks on tick 15, the end of the activation delay.
  const target = mobAt('t', 4.8 + 15 * 4.7 * TICK);
  const game = fakeGame({ item: { id: 'wooden_spear', count: 1 }, mobs: [target] });
  const spear = new SpearController(game);
  assert.equal(spear.startCharge(), true);
  const step = () => { target.mesh.position.z -= 4.7 * TICK; spear.update(TICK); target.hitCooldown = 0; };
  for (let i = 0; i < 14; i++) step();
  assert.deepEqual(game.hits, [], 'nothing in the 15-tick activation delay');
  step();
  assert.equal(game.hits.length, 1, 'engaged on tick 15');
  assert.equal(game.hits[0].amount, 1 + Math.floor(4.7 * 0.7), 'the fist\'s 1 + floor(4.7 x 0.7)');
  assert.equal(game.hits[0].knockback, false, 'a standing player does not knock back');
  for (let i = 0; i < 9; i++) step();
  assert.equal(game.hits.length, 1, 'no second contact within 10 ticks');
  step();
  assert.equal(game.hits.length, 2, 'the next after 10');
  spear.release();
  assert.equal(spear.charging, false);
});

test('controller: a dismount takes a rider off its horse, chicken or strider', () => {
  const horse = { rider: null, riderCount: 1 }, zombie = { mount: horse, rider: horse };
  horse.rider = zombie;
  assert.equal(dismountRider(zombie), true);
  assert.equal(horse.rider, null);
  assert.equal(horse.riderCount, 0);
  assert.equal(zombie.mount, null);
  const chicken = {}, baby = { vehicle: chicken };
  chicken.rider = baby;
  assert.equal(dismountRider(baby), true);
  assert.equal(chicken.rider, null);
  assert.equal(dismountRider({}), false);
});

test('Mob Kabob: five mobs hurt by one charge', () => {
  const tracker = new AdvancementTracker({ player: {}, ui: null, sounds: null });
  tracker.activate();
  tracker.event('spear_charge_hits', { count: 4 });
  assert.equal(tracker.has('adventure/spear_many_mobs'), false);
  tracker.event('spear_charge_hits', { count: 5 });
  assert.equal(tracker.has('adventure/spear_many_mobs'), true);
});

// --- mobs -----------------------------------------------------------------------------------------------------------

test('zombies, husks and zombie villagers: 1% (5% on Hard), then 1/6 sword, 1/6 spear, 2/3 shovel', () => {
  const seq = (...values) => { let i = 0; return () => values[i++]; };
  assert.equal(rollZombieWeapon('normal', seq(0.0099, 0.2)), 'iron_spear');
  assert.equal(rollZombieWeapon('normal', seq(0.01, 0)), null);
  assert.equal(rollZombieWeapon('easy', seq(0.0099, 0)), 'iron_sword');
  assert.equal(rollZombieWeapon('hard', seq(0.0499, 0.34)), 'iron_shovel');
  assert.equal(rollZombieWeapon('hard', seq(0.05, 0)), null);
  assert.equal(rollZombieWeapon('peaceful', seq(0, 0)), null);
  assert.equal(rollZombieWeapon('hard', seq(0, 1 / 6 - 1e-9)), 'iron_sword');
  assert.equal(rollZombieWeapon('hard', seq(0, 1 / 6)), 'iron_spear');
  assert.equal(rollZombieWeapon('hard', seq(0, 2 / 6 - 1e-9)), 'iron_spear');
  assert.equal(rollZombieWeapon('hard', seq(0, 2 / 6)), 'iron_shovel');
  // A spawn asked for a weapon gets it; a natural spawn rolls; any other spawn is unarmed.
  assert.equal(armZombie({}, {}, { weapon: 'iron_spear' }).weapon, 'iron_spear');
  assert.equal(armZombie({ game: { difficulty: 'hard' }, random: seq(0, 0.2) }, {}, { natural: true }).weapon, 'iron_spear');
  assert.equal(armZombie({ random: seq(0, 0) }, {}, { fromSpawner: true }).weapon, 'iron_sword', 'a monster spawner\'s too');
  assert.equal(armZombie({ random: () => 0 }, {}, {}).weapon, undefined);
});

test('piglins: golden sword 45%, crossbow 50%, golden spear 5%; equipment drops 8.5% + 1% a Looting level', () => {
  assert.equal(rollPiglinWeapon(() => 0.4499), 'golden_sword');
  assert.equal(rollPiglinWeapon(() => 0.45), 'crossbow');
  assert.equal(rollPiglinWeapon(() => 0.9499), 'crossbow');
  assert.equal(rollPiglinWeapon(() => 0.95), 'golden_spear');
  assert.equal(equipmentDropChance(0), 0.085);
  assert.ok(Math.abs(equipmentDropChance(3) - 0.115) < 1e-12);
  assert.ok(Math.abs(equipmentDropChance(5) - 0.115) < 1e-12, 'Looting III is the most');
});

test('a spear mob charges through all three stages, then walks off when spent or too close', () => {
  let s = stepMobSpear(null, { itemId: 'iron_spear', dt: 0.05, distance: 6 });
  assert.equal(s.phase, 'charge');
  const total = SPEAR_STATS.iron_spear.delayTicks + SPEAR_STATS.iron_spear.disengagedTicks;
  for (let i = 1; i < total; i++) s = stepMobSpear(s, { itemId: 'iron_spear', dt: 0.05, distance: 6 });
  assert.equal(s.phase, 'charge', 'holds the charge to its end');
  s = stepMobSpear(s, { itemId: 'iron_spear', dt: 0.1, distance: 6 });
  assert.equal(s.phase, 'retreat', 'then walks off');
  s = stepMobSpear(s, { itemId: 'iron_spear', dt: 0.1, distance: 5.2 });
  assert.equal(s.phase, 'charge', 'and turns to charge again');
  assert.equal(stepMobSpear({ phase: 'charge', useTicks: 30 }, { itemId: 'iron_spear', dt: 0.05, distance: 0.8 }).phase, 'retreat', 'too close');
});

test('a zombie\'s charge on the player: nothing in the delay, then its 3 + the closing speed, by difficulty', () => {
  const player = { position: new THREE.Vector3(0, 0, 2), velocity: new THREE.Vector3(), taken: [], takeDamage(n, from) { this.taken.push({ n, knockback: Boolean(from) }); } };
  const manager = { game: { player, difficulty: 'normal' } };
  const zombie = { type: 'zombie', weapon: 'iron_spear', height: 1.95, mesh: { position: new THREE.Vector3(0, 0, 0) }, velocity: new THREE.Vector3(0, 0, 2.8) };
  for (let i = 0; i < SPEAR_STATS.iron_spear.delayTicks - 1; i++) mobSpearStep(manager, zombie, player, 0.05, { baseDamage: 3 });
  assert.deepEqual(player.taken, []);
  mobSpearStep(manager, zombie, player, 0.05, { baseDamage: 3 });
  assert.deepEqual(player.taken, [{ n: 3 + Math.floor(2.8 * 0.95), knockback: true }]);
  mobSpearStep(manager, zombie, player, 0.05, { baseDamage: 3 });
  assert.equal(player.taken.length, 1, 'half a second between contacts');
  assert.equal(scaleForDifficulty(8, 'easy'), 5);
  assert.equal(scaleForDifficulty(8, 'hard'), 12);
  assert.equal(scaleForDifficulty(8, 'peaceful'), 0);
});

test('sounds: the wooden spear has its own set, Lunge one of its own', () => {
  assert.equal(spearSoundEvent('wooden_spear', 'attack'), 'item.spear_wood.attack');
  assert.equal(spearSoundEvent('iron_spear', 'hit'), 'item.spear.hit');
  assert.equal(spearSoundEvent('golden_spear', 'lunge'), 'item.spear.lunge');
  assert.equal(isSpear('trident'), false);
});
