// What villagers do all day (Java Edition). Wiki (Villager, "Schedule" and "Behavior").
//
// The day, in ticks: up at 10; the employed work from 2000; everyone but nitwits gathers at the bell from 9000; free time
// from 11000; bed from 12000. Babies play from 3000 to 6000 and from 10000. Over all of it: they flee what they fear,
// hide indoors in a raid or when a bell rings, open and close doors, share food and gossip, and thank a village's hero.
import { soundsAt } from './soundRange.js';
import * as THREE from 'three';
import { BLOCKS, BLOCK_DEFS } from './blocks.js';
import { steerGround, flee } from './netherMobAI.js';
import { wanderMob } from './mobMotion.js';
import { getCropInfo } from './farming.js';
import { applyMobEffect } from './mobEffects.js';
import { NON_TRADING_PROFESSIONS, canonicalItemKey, shareGossip, tradeSide } from './villagerEconomy.js';
import { VILLAGER_FOOD, WILLING_FOOD, bagCount, foodInBag, putInBag, takeFromBag, wantsItem } from './villagerBreeding.js';
import { PANIC_RADIUS, canSeeMob, summonGolemByGossip } from './golemSummoning.js';
import { nearestBell } from './villagePoi.js';

/** Cells a villager's route search may look at. */
const PATH_NODES = 300;
const WALK = 1.2, HURRY = 2.2, RUN = 3.2;
/** How far from home a villager strays, and how far it looks for a bed or a bell. */
const VILLAGE_RANGE = 48;
/** Java: villagers within 32 blocks of a rung bell hide for 15 seconds; raiders within 48 glow for 3. */
export const BELL = { hearRange: 32, hideSeconds: 15, glowRange: 48, glowSeconds: 3 };
const ILLAGERS = new Set(['pillager', 'vindicator', 'evoker', 'illusioner', 'ravager', 'witch']);

/** Java's Hero of the Village gifts, by job. */
export const HERO_GIFTS = {
  armorer: ['chainmail_helmet', 'chainmail_chestplate', 'chainmail_leggings', 'chainmail_boots'],
  butcher: ['cooked_rabbit', 'cooked_chicken', 'cooked_porkchop', 'cooked_beef', 'cooked_mutton'],
  cartographer: ['map', 'paper'],
  cleric: ['redstone', 'lapis_lazuli'],
  farmer: ['bread', 'pumpkin_pie', 'cookie'],
  fisherman: ['cod', 'salmon'],
  fletcher: ['arrow'],
  leatherworker: ['leather'],
  librarian: ['book'],
  mason: ['clay'],
  shepherd: ['white_wool'],
  toolsmith: ['stone_pickaxe', 'stone_axe', 'stone_hoe', 'stone_shovel'],
  weaponsmith: ['stone_axe', 'golden_axe', 'iron_axe'],
  nitwit: ['wheat_seeds'],
  unemployed: ['wheat_seeds']
};

/** What a villager's schedule says at a time of day; a world with no clock leaves it free. */
export function villagerActivity(mob, time) {
  if (!Number.isFinite(time)) return 'idle';
  const t = ((time % 24000) + 24000) % 24000;
  if (t < 10 || t >= 12000) return 'rest';
  if (mob.isBaby) return (t >= 3000 && t < 6000) || t >= 10000 ? 'play' : 'idle';
  if (t < 2000 || t >= 11000) return 'idle';
  if (t < 9000) return NON_TRADING_PROFESSIONS.includes(mob.profession) ? 'idle' : 'work';
  return mob.profession === 'nitwit' ? 'idle' : 'meet';
}

const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const face = (mob, at) => { mob.yaw = Math.atan2(at.x - mob.mesh.position.x, at.z - mob.mesh.position.z); };
const stand = (mob) => { mob.velocity.x = mob.velocity.z = 0; };
const above = (mob, dy) => mob.mesh.position.clone().add(new THREE.Vector3(0, dy, 0));
const villagersOf = (manager) => manager.mobs.filter((m) => m.type === 'villager' && m.health > 0);

/**
 * Walk to a point; true once within `reach` of it. A village's day sends everyone off at the same moment, across the
 * whole village, so a villager looks only a leg ahead (PATH_NODES cells), walks it, and looks again from there; and only
 * one of them searches in any one step.
 */
function goTo(manager, mob, at, dt, speed = WALK, reach = 0.6) {
  const p = mob.mesh.position;
  if (flat(p, at) <= reach && Math.abs(p.y - at.y) < 2) { stand(mob); mob.tripFrom = null; return true; }
  mob.pathMaxNodes = PATH_NODES;
  // Four seconds without getting anywhere: stroll about for a while, longer each time, and then try again.
  if (mob.giveUpSeconds > 0) { wanderMob(manager, mob, dt, WALK); return false; }
  if (!mob.tripFrom || flat(p, mob.tripFrom) > 1.5) { mob.tripFrom = p.clone(); mob.tripSeconds = 0; mob.giveUps = mob.tripGoal && flat(mob.tripGoal, at) < 2 ? mob.giveUps : 0; mob.tripGoal = { x: at.x, z: at.z }; }
  mob.tripSeconds += dt;
  if (mob.tripSeconds > 4) { mob.giveUps = Math.min(5, (mob.giveUps ?? 0) + 1); mob.giveUpSeconds = 4 * 2 ** mob.giveUps; mob.tripFrom = null; mob.path = null; }
  // At the end of a leg that brought it closer: look again at once, instead of waiting out a failed search.
  if (mob.pathReached === false && !mob.path?.length && mob.legFrom && flat(p, mob.legFrom) > 2) {
    mob.pathFailures = 0;
    mob.pathCooldown = 0;
    mob.legFrom = null;
  }
  const searched = manager.villagerSearchFrame === manager.lodFrame && manager.lodFrame !== undefined;
  if (searched) mob.pathCooldown = Math.max(mob.pathCooldown ?? 0, dt * 1.5);
  const path = mob.path;
  steerGround(manager, mob, at, dt, speed, reach * 0.8);
  if (mob.path !== path && mob.path) { manager.villagerSearchFrame = manager.lodFrame; mob.legFrom = p.clone(); }
  return false;
}

/** A free place to stand beside any of these blocks, the nearest to the villager. */
function besideBlock(manager, mob, cells) {
  let best = null, bestD = Infinity;
  for (const [x, y, z] of cells) for (const dy of [0, -1]) for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const cx = x + dx, cy = y + dy, cz = z + dz;
    if (manager.isBlockSolid(cx, cy, cz) || manager.isBlockSolid(cx, cy + 1, cz) || !manager.isBlockSolid(cx, cy - 1, cz)) continue;
    const at = { x: cx + 0.5, y: cy, z: cz + 0.5 }, d = mob.mesh.position.distanceTo(at);
    if (d < bestD) { best = at; bestD = d; }
  }
  return best;
}

// ---------------------------------------------------------------- beds

const bedsOf = (manager) => manager.game?.bedManager;
const bedKey = (foot) => foot.join(',');

/** The bed this villager holds, while it still stands. */
function ownBed(manager, mob) {
  if (!mob.bedPos) return null;
  const bed = bedsOf(manager)?.getBed?.(...mob.bedPos);
  if (bed && bedKey(bed.footPos) === bedKey(mob.bedPos)) return bed;
  mob.bedPos = null;
  return null;
}

/** Claim the nearest bed no other villager holds. Wiki: green particles show it. */
function claimBed(manager, mob) {
  const beds = bedsOf(manager)?.beds;
  if (!beds?.size) return null;
  const taken = new Set(manager.mobs.filter((m) => m !== mob && m.type === 'villager' && m.bedPos).map((m) => bedKey(m.bedPos)));
  let best = null, bestD = VILLAGE_RANGE;
  for (const bed of beds.values()) {
    if (!bed?.footPos || taken.has(bedKey(bed.footPos))) continue;
    const d = mob.mesh.position.distanceTo({ x: bed.footPos[0] + 0.5, y: bed.footPos[1], z: bed.footPos[2] + 0.5 });
    if (d < bestD) { best = bed; bestD = d; }
  }
  if (!best) return null;
  mob.bedPos = [...best.footPos];
  manager.spawnParticleBurst?.(above(mob, 1.8), 0x22c55e, 5);
  return best;
}

function lieDown(mob, bed) {
  const [fx, fy, fz] = bed.footPos, dx = bed.headPos[0] - fx, dz = bed.headPos[2] - fz;
  mob.isSleeping = true;
  stand(mob);
  mob.velocity.y = 0;
  mob.yaw = Math.atan2(-dx, -dz);
  const back = mob.isBaby ? 0 : 0.49;
  mob.mesh.position.set(fx + 0.5 - dx * back, fy + 0.5625 + (mob.isBaby ? 0.13 : 0.26), fz + 0.5 - dz * back);
  mob.mesh.rotation.order = 'YXZ';
  mob.mesh.rotation.set(-Math.PI / 2, mob.yaw, 0);
  for (const leg of [mob.leftLeg, mob.rightLeg]) if (leg) leg.rotation.x = 0;
}

export function wakeVillager(mob) {
  if (!mob.isSleeping) return false;
  mob.isSleeping = false;
  mob.mesh.rotation.set(0, mob.yaw, 0);
  const [x, y, z] = mob.bedPos ?? [mob.mesh.position.x, Math.floor(mob.mesh.position.y), mob.mesh.position.z];
  mob.mesh.position.set(Math.floor(x) + 0.5, y + 1, Math.floor(z) + 0.5);
  return true;
}

/** In bed: true while it sleeps on. Wiki: hurt, food thrown at it, a lost or taken bed, a bell or morning wakes it. */
function sleepOn(manager, mob, activity) {
  const bed = ownBed(manager, mob), player = bedsOf(manager);
  const taken = player?.isSleeping && bed && player.sleepingBed && bedKey(player.sleepingBed.footPos ?? []) === bedKey(bed.footPos);
  const fed = manager.entities?.droppedItems?.some((d) => VILLAGER_FOOD[d.itemType] && d.group.position.distanceTo(mob.mesh.position) < 1.2);
  if (activity === 'rest' && bed && !taken && !fed && !(mob.hurtTime > 0) && !(mob.hideSeconds > 0)) { lieDown(mob, bed); return true; }
  if (!bed) mob.bedPos = null;
  wakeVillager(mob);
  mob.awakeSeconds = 5;
  if (taken) mob.bedPos = null;
  return false;
}

// ---------------------------------------------------------------- doors

/** Open the wooden door in the way, and close it once through. Iron doors stay shut to villagers. */
function useDoors(manager, mob) {
  const doors = manager.game?.doorManager, p = mob.mesh.position;
  if (!doors) return;
  const y = Math.floor(p.y + 0.1), speed = Math.hypot(mob.velocity.x, mob.velocity.z);
  if (speed > 0.1) for (const reach of [0, 0.8]) {
    const x = Math.floor(p.x + mob.velocity.x / speed * reach), z = Math.floor(p.z + mob.velocity.z / speed * reach);
    const def = BLOCK_DEFS[manager.world.getVoxel(x, y, z)];
    if (!def?.door || def.isIron || def.solid === false) continue;
    if (!doors.getDoor(x, y, z)) doors.adoptDoor([x, y, z]);
    if (doors.toggleDoor(x, y, z).success !== false) mob.openedDoor = [x, y, z];
  }
  closeDoor(manager, mob);
}

function closeDoor(manager, mob) {
  const doors = manager.game?.doorManager, p = mob.mesh.position;
  if (!doors || !mob.openedDoor) return;
  const [x, dy, z] = mob.openedDoor, at = { x: x + 0.5, y: dy, z: z + 0.5 };
  if (flat(p, at) < 1.3 || villagersOf(manager).some((v) => v !== mob && v.mesh.position.distanceTo(at) < 1.3)) return;
  mob.openedDoor = null;
  if (doors.getDoor(x, dy, z)?.open) doors.toggleDoor(x, dy, z);
}

// ---------------------------------------------------------------- bells and raids

/** Ring a bell: villagers in earshot run indoors, and raiders near it glow. */
export function ringBell(manager, at) {
  soundsAt(manager.sounds, at)?.playBell?.();
  const p = new THREE.Vector3(at.x + 0.5, at.y, at.z + 0.5);
  for (const mob of [...manager.mobs]) {
    if (!(mob.health > 0) || !mob.mesh) continue;
    const d = mob.mesh.position.distanceTo(p);
    if (mob.type === 'villager' && d <= BELL.hearRange) mob.hideSeconds = BELL.hideSeconds;
    else if (ILLAGERS.has(mob.type) && d <= BELL.glowRange) applyMobEffect(manager, mob, 'glowing', BELL.glowSeconds);
  }
}

const raidAt = (manager, pos) => {
  const raid = manager.game?.raidManager;
  return raid?.isRaidActive && raid.villageCenter && flat(raid.villageCenter, pos) <= 96 ? raid : null;
};

/** Go indoors: to its own bed, else the nearest one. False with nowhere to hide. */
function hide(manager, mob, dt) {
  let bed = ownBed(manager, mob), bestD = VILLAGE_RANGE;
  if (!bed) for (const b of bedsOf(manager)?.beds?.values() ?? []) {
    const d = b?.footPos ? mob.mesh.position.distanceTo({ x: b.footPos[0], y: b.footPos[1], z: b.footPos[2] }) : Infinity;
    if (d < bestD) { bed = b; bestD = d; }
  }
  const spot = bed && besideBlock(manager, mob, [bed.footPos, bed.headPos]);
  if (!spot) return false;
  goTo(manager, mob, spot, dt, HURRY, 1);
  return true;
}

// ---------------------------------------------------------------- giving things

function toss(manager, mob, id, count, toward) {
  const side = tradeSide(id, count);
  const from = above(mob, mob.isBaby ? 0.6 : 1.2), dir = toward.clone().sub(mob.mesh.position).setY(0).normalize();
  const item = manager.entities?.spawnDroppedItem?.(from, side.id, side.isBlock, count, { velocity: dir.multiplyScalar(3).setY(2.5) });
  if (item) item.thrownBy = mob;
  face(mob, toward);
  return item ?? null;
}

/**
 * Give food to another villager. Wiki: one with 24 or more food points shares if it is a farmer or the other has under
 * 12. It throws half of its first food stack over 32 items, or what a stack holds past 24; a farmer shares wheat too.
 */
export function shareFood(manager, from, to) {
  if (foodInBag(from) >= 24 && (from.profession === 'farmer' || foodInBag(to) < WILLING_FOOD)) {
    const id = Object.keys(from.bag).find((k) => VILLAGER_FOOD[k] && from.bag[k] > 24);
    if (id) {
      const count = from.bag[id] > 32 ? Math.floor(from.bag[id] / 2) : from.bag[id] - 24;
      takeFromBag(from, id, count);
      toss(manager, from, id, count, to.mesh.position);
      return { id, count };
    }
  }
  const wheat = bagCount(from, 'wheat');
  if (from.profession === 'farmer' && to.profession === 'farmer' && wheat > 32) {
    takeFromBag(from, 'wheat', Math.floor(wheat / 2));
    toss(manager, from, 'wheat', Math.floor(wheat / 2), to.mesh.position);
    return { id: 'wheat', count: Math.floor(wheat / 2) };
  }
  return null;
}

/** Thank a hero of the village with a present, every half minute to five and a half minutes. */
function thankHero(manager, mob, player, dt, distance, random) {
  mob.giftSeconds = Math.max(0, (mob.giftSeconds ?? random() * 30) - dt);
  if (mob.giftSeconds > 0 || distance > 10 || !player?.hasStatusEffect?.('hero_of_the_village')) return false;
  if (!goTo(manager, mob, player.position, dt, WALK, 4)) return true;
  const gifts = mob.isBaby ? ['poppy'] : HERO_GIFTS[mob.profession] ?? HERO_GIFTS.unemployed;
  toss(manager, mob, gifts[Math.floor(random() * gifts.length)], 1, player.position);
  mob.giftSeconds = 30 + random() * 300;
  return true;
}

// ---------------------------------------------------------------- showing what it sells

function putAway(manager, mob) {
  if (!mob.shown) return;
  const visuals = manager.entities?.itemVisuals;
  if (visuals?.release) visuals.release(mob.shown.object); else mob.shown.object.removeFromParent();
  mob.shown = null;
}

/** Wiki: a villager holds up what it offers for the item in the player's hand, one offer after another. */
function showOffers(manager, mob, player, distance) {
  const visuals = manager.entities?.itemVisuals;
  const held = distance < 4.2 && !mob.isBaby ? (player?.inventory ?? manager.game?.inventory)?.getActiveItem?.() : null;
  const key = held ? canonicalItemKey(held.id, held.isBlock) : null;
  const offers = key === null || !visuals?.create ? [] : (mob.trades ?? []).filter((t) => t.uses < t.maxUses
    && [t.cost, t.cost2].some((c) => c && canonicalItemKey(c.id, c.isBlock) === key));
  if (!offers.length) { putAway(manager, mob); return false; }
  const offer = offers[Math.floor(mob.lifeClock / 2) % offers.length];
  if (mob.shown?.offer !== offer) {
    putAway(manager, mob);
    const object = visuals.create(offer.reward.id, offer.reward.isBlock);
    if (!object) return false;
    object.position.set(0, 1.0, 0.45);
    mob.mesh.add(object);
    mob.shown = { offer, object };
  }
  stand(mob);
  face(mob, player.position);
  return true;
}

// ---------------------------------------------------------------- work, company and play

const SEEDS = ['wheat_seeds', 'carrot', 'potato', 'beetroot_seeds'];

/** The nearest thing a farmer can do in its field: harvest, plant, or feed a crop bone meal. */
function fieldJob(manager, mob) {
  const [ox, oy, oz] = [mob.workstation.x, mob.workstation.y, mob.workstation.z], world = manager.world;
  const seed = SEEDS.find((id) => bagCount(mob, id) > 0), meal = bagCount(mob, 'bone_meal') > 0;
  let best = null, bestD = Infinity;
  for (let x = ox - 9; x <= ox + 9; x++) for (let z = oz - 9; z <= oz + 9; z++) for (let y = oy - 1; y <= oy + 1; y++) {
    const block = world.getVoxel(x, y, z);
    const crop = block === BLOCKS.AIR ? null : getCropInfo(block);
    const soil = block === BLOCKS.AIR && seed ? world.getVoxel(x, y - 1, z) : null;
    const task = crop?.isMature ? 'harvest' : crop && meal ? 'feed' : soil !== null && (soil === BLOCKS.FARMLAND || soil === BLOCKS.FARMLAND_MOIST) ? 'plant' : null;
    if (!task) continue;
    const d = mob.mesh.position.distanceTo({ x: x + 0.5, y, z: z + 0.5 });
    if (d < bestD) { best = { x, y, z, task, seed }; bestD = d; }
  }
  return best;
}

function farm(manager, mob, dt) {
  const farming = manager.game?.farmingManager;
  if (!farming) return false;
  mob.fieldSeconds = (mob.fieldSeconds ?? 0) - dt;
  if (!mob.fieldJob) {
    if (mob.fieldSeconds > 0) return false;
    mob.fieldSeconds = 3;
    mob.fieldJob = fieldJob(manager, mob);
    if (!mob.fieldJob) return false;
    mob.fieldSeconds = 12; // give up on a crop it cannot reach
  }
  const { x, y, z, task, seed } = mob.fieldJob;
  if (mob.fieldSeconds <= 0) { mob.fieldJob = null; return false; }
  if (!goTo(manager, mob, { x: x + 0.5, y, z: z + 0.5 }, dt, WALK, 1.3)) return true;
  if (task === 'harvest') farming.harvest(x, y, z, null);
  else if (task === 'feed') { if (farming.applyBoneMeal(x, y, z, { gamemode: 'creative' })) takeFromBag(mob, 'bone_meal', 1); }
  else if (farming.plant(x, y, z, seed, null)) takeFromBag(mob, seed, 1);
  mob.fieldJob = null;
  mob.fieldSeconds = 1;
  return true;
}

/** At its job site. Wiki: a farmer makes bread there; everyone restocks there (villagerEconomy.js). */
function work(manager, mob, dt, random) {
  const site = mob.workstation;
  if (!site) return false;
  if (mob.profession === 'farmer' && farm(manager, mob, dt)) return true;
  // Six to twelve seconds at the block, then a stroll of up to twenty near it.
  mob.workSeconds ??= 6 + random() * 6;
  if (mob.workSeconds <= 0) {
    mob.workSeconds -= dt;
    if (mob.workSeconds > -20 && flat(mob.mesh.position, site) < 8) return false;
    mob.workSeconds = 6 + random() * 6;
  }
  const spot = besideBlock(manager, mob, [[site.x, site.y, site.z]]);
  if (!spot) return false;
  if (!goTo(manager, mob, spot, dt, WALK, 0.7)) return true;
  mob.workSeconds -= dt;
  face(mob, { x: site.x + 0.5, z: site.z + 0.5 });
  if (mob.profession === 'farmer' && bagCount(mob, 'wheat') >= 3 && bagCount(mob, 'bread') <= 36) {
    const loaves = Math.min(3, Math.floor(bagCount(mob, 'wheat') / 3));
    takeFromBag(mob, 'wheat', loaves * 3);
    putInBag(mob, 'bread', loaves);
  }
  return true;
}

/** Two villagers who meet stop and look at each other for 4 to 5 seconds, then pass on gossip and food. */
function socialise(manager, mob, dt, random) {
  if (mob.company) {
    const other = mob.company;
    mob.companySeconds -= dt;
    if (!(other.health > 0) || other.isSleeping || mob.mesh.position.distanceTo(other.mesh.position) > 6) mob.company = null;
    else {
      stand(mob);
      face(mob, other.mesh.position);
      if (mob.companySeconds > 0) return true;
      for (const who of Object.keys(mob.gossip ?? {})) shareGossip(mob, other, who);
      shareFood(manager, mob, other);
      summonGolemByGossip(manager, mob);
      mob.company = null;
    }
    mob.socialSeconds = 8 + random() * 12;
    return true;
  }
  mob.socialSeconds = (mob.socialSeconds ?? random() * 10) - dt;
  if (mob.socialSeconds > 0) return false;
  mob.socialSeconds = 1;
  const other = villagersOf(manager).find((v) => v !== mob && !v.isBaby && !v.isSleeping && !v.company && !v.tradingWith && v.mesh.position.distanceTo(mob.mesh.position) < 3);
  if (!other) return false;
  const seconds = 4 + random();
  mob.company = other; mob.companySeconds = seconds;
  other.company = mob; other.companySeconds = seconds;
  if (manager.game?.player?.position?.distanceTo(mob.mesh.position) < 10) manager.sounds?.playVillager?.();
  return true;
}

/** Babies play tag with each other, and jump on beds when there is nobody to play with. */
function play(manager, mob, dt, random) {
  const friend = villagersOf(manager).filter((v) => v !== mob && v.isBaby && v.mesh.position.distanceTo(mob.mesh.position) < 16)
    .sort((a, b) => a.mesh.position.distanceTo(mob.mesh.position) - b.mesh.position.distanceTo(mob.mesh.position))[0];
  if (friend) {
    mob.tagSeconds = Math.max(0, (mob.tagSeconds ?? 0) - dt);
    if (mob.tagSeconds > 0) flee(manager, mob, friend.mesh.position, dt, HURRY);
    else if (goTo(manager, mob, friend.mesh.position, dt, HURRY * 1.1, 0.9)) mob.tagSeconds = 2 + random() * 2; // tagged: its turn to run
    return true;
  }
  let bed = null, bestD = 16;
  for (const b of bedsOf(manager)?.beds?.values() ?? []) {
    const d = b?.footPos ? mob.mesh.position.distanceTo({ x: b.footPos[0] + 0.5, y: b.footPos[1], z: b.footPos[2] + 0.5 }) : Infinity;
    if (d < bestD) { bed = b; bestD = d; }
  }
  if (!bed) return false;
  if (goTo(manager, mob, { x: bed.footPos[0] + 0.5, y: bed.footPos[1] + 1, z: bed.footPos[2] + 0.5 }, dt, WALK, 0.35) && mob.onGround !== false) mob.velocity.y = 4.5;
  return true;
}

// ---------------------------------------------------------------- the whole of it

/** A hit: it wakes, runs from whoever did it, and is angry with a player. */
export function villagerHurt(manager, mob, attacker) {
  wakeVillager(mob);
  const from = attacker?.mesh?.position ?? attacker?.position;
  if (!from) return;
  mob.fleeFrom = from.clone();
  mob.fleeSeconds = 5;
  mob.company = null;
  if (attacker === manager.game?.player) manager.spawnParticleBurst?.(above(mob, 2), 0x7f1d1d, 5);
}

/** The nearest thing it is afraid of and can see, within that thing's own radius. */
function nearestThreat(manager, mob) {
  const p = mob.mesh.position;
  let best = null, bestD = Infinity;
  for (const other of manager.mobs) {
    const radius = PANIC_RADIUS[other.type];
    if (!radius || !(other.health > 0) || !other.mesh) continue;
    const d = other.mesh.position.distanceTo(p);
    if (d <= radius && d < bestD && canSeeMob(manager.world, p, other.mesh.position)) { best = other; bestD = d; }
  }
  return best;
}

/** One step of a villager's day. True while it sleeps, when nothing else may move it. */
export function updateVillagerLife(manager, mob, player, dt) {
  const random = manager.random ?? Math.random, p = mob.mesh.position;
  const distance = player?.position ? p.distanceTo(player.position) : Infinity;
  mob.lifeClock = (mob.lifeClock ?? 0) + dt;
  mob.hideSeconds = Math.max(0, (mob.hideSeconds ?? 0) - dt);
  mob.awakeSeconds = Math.max(0, (mob.awakeSeconds ?? 0) - dt);
  mob.fleeSeconds = Math.max(0, (mob.fleeSeconds ?? 0) - dt);
  mob.giveUpSeconds = Math.max(0, (mob.giveUpSeconds ?? 0) - dt);
  const activity = villagerActivity(mob, manager.game?.worldTime);
  if (mob.isSleeping && sleepOn(manager, mob, activity)) { closeDoor(manager, mob); return true; }
  // Loaded, or pushed, into the block of a bed: up on top of it.
  if (BLOCK_DEFS[manager.world.getVoxel(Math.floor(p.x), Math.floor(p.y), Math.floor(p.z))]?.bed) p.y = Math.floor(p.y) + 1;

  chooseAction(manager, mob, player, dt, { activity, distance, random });
  if (mob.isSleeping) { putAway(manager, mob); closeDoor(manager, mob); return true; }
  useDoors(manager, mob);
  return false;
}

function chooseAction(manager, mob, player, dt, { activity, distance, random }) {
  const p = mob.mesh.position;
  const threat = nearestThreat(manager, mob);
  if (threat || mob.fleeSeconds > 0) {
    putAway(manager, mob);
    mob.company = null;
    // It runs on for a moment once out of reach, rather than stopping at the edge of it.
    if (threat) { mob.fleeFrom = threat.mesh.position.clone(); mob.fleeSeconds = Math.max(mob.fleeSeconds, 1.5); }
    flee(manager, mob, mob.fleeFrom, dt, RUN);
    return;
  }

  const raid = raidAt(manager, p);
  if (raid) {
    mob.sweatSeconds = (mob.sweatSeconds ?? random() * 2) - dt;
    if (mob.sweatSeconds <= 0) { mob.sweatSeconds = 2; manager.spawnParticleBurst?.(above(mob, 1.9), 0x60a5fa, 2); }
    // One of them runs to ring the bell first.
    if (raid.bellRungFor !== raid.villageCenter && !mob.isBaby) {
      const bell = nearestBell(manager.world, p, VILLAGE_RANGE);
      if (bell && (!raid.bellRinger || !(raid.bellRinger.health > 0))) raid.bellRinger = mob;
      if (bell && raid.bellRinger === mob) {
        if (goTo(manager, mob, besideBlock(manager, mob, [[bell.x, bell.y, bell.z]]) ?? { x: bell.x + 0.5, y: bell.y, z: bell.z + 0.5 }, dt, HURRY, 2)) {
          ringBell(manager, bell);
          raid.bellRungFor = raid.villageCenter;
          raid.bellRinger = null;
        }
        return;
      }
    }
  }
  if ((raid || mob.hideSeconds > 0) && hide(manager, mob, dt)) { putAway(manager, mob); return; }

  if (activity === 'rest') {
    putAway(manager, mob);
    let bed = ownBed(manager, mob);
    mob.bedSearch = (mob.bedSearch ?? 0) - dt;
    if (!bed && mob.bedSearch <= 0) { mob.bedSearch = 5; bed = claimBed(manager, mob); }
    if (bed && mob.awakeSeconds <= 0) {
      const at = { x: bed.footPos[0] + 0.5, y: bed.footPos[1], z: bed.footPos[2] + 0.5 };
      if (p.distanceTo(at) < 2) { lieDown(mob, bed); return; }
      goTo(manager, mob, besideBlock(manager, mob, [bed.footPos, bed.headPos]) ?? at, dt, WALK, 0.6);
      return;
    }
    if (!bed && hide(manager, mob, dt)) return; // no bed of its own: it waits indoors
  } else {
    mob.bedSearch = (mob.bedSearch ?? random() * 10) - dt;
    if (!ownBed(manager, mob) && mob.bedSearch <= 0) { mob.bedSearch = 20; claimBed(manager, mob); }
    if (activity !== 'meet' && showOffers(manager, mob, player, distance)) return;
    if (activity === 'meet') putAway(manager, mob);
    if (activity !== 'work' && thankHero(manager, mob, player, dt, distance, random)) return;
    if (activity === 'play' && play(manager, mob, dt, random)) return;
    // Something it wants lies near: go and get it.
    const find = manager.entities?.droppedItems?.find((d) => d.thrownBy !== mob && wantsItem(mob, d.itemType) && d.group.position.distanceTo(p) < 4);
    if (find) { goTo(manager, mob, find.group.position, dt, WALK, 0.5); return; }
    if (!mob.isBaby && activity !== 'work' && socialise(manager, mob, dt, random)) return;
    if (activity === 'work' && work(manager, mob, dt, random)) return;
    if (activity === 'meet') {
      mob.bellSearch = (mob.bellSearch ?? 0) - dt;
      if (mob.bellSearch <= 0) { mob.bellSearch = 5; mob.bell = nearestBell(manager.world, p, VILLAGE_RANGE); }
      const bell = mob.bell && { x: mob.bell.x + 0.5, y: Math.floor(p.y + 0.1), z: mob.bell.z + 0.5 };
      // All the way in to it, then about it, and back when it has strayed.
      if (bell && flat(p, bell) > 8) mob.toBell = true;
      if (bell && mob.toBell) { mob.toBell = !goTo(manager, mob, bell, dt, WALK, 4); return; }
    }
  }

  // Never far from home.
  const home = mob.bedPos ? { x: mob.bedPos[0], y: mob.bedPos[1], z: mob.bedPos[2] } : mob.workstation;
  if (home && flat(p, home) > VILLAGE_RANGE) { goTo(manager, mob, home, dt, WALK, 8); return; }
  if (distance < 2.5) { face(mob, player.position); mob.velocity.x *= 0.5; mob.velocity.z *= 0.5; return; }
  wanderMob(manager, mob, dt, WALK);
}
