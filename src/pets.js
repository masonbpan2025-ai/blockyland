// Taming, trust and love: https://minecraft.wiki/w/Taming, /w/Breeding, /w/Fox, /w/Ocelot and /w/Creeper, and this
// game's own rules where they go further.
//
// TAMED (wolf, cat, parrot, horses, llamas): belongs to a player, `owner`. A cat follows its owner, comes to them when
// they are far away, and sits when told to. An OCELOT that is tamed turns into a cat: this game's own rule (Java's
// ocelot only learns to trust). TRUSTING (fox): belongs to nobody, but does not run from the players it trusts, and a
// fox learns it only by being born to parents those players fed.
//
// This game's own: a fox that trusts a player also follows them, and attacks monsters near it and whoever hurts them.
import * as THREE from 'three';
import { BLOCKS } from './blocks.js';
import { canSee } from './piglin.js';
import { steerGround } from './netherMobAI.js';

/** Raw fish tames one cat, or ocelot, in three. */
export const FISH_CHANCE = 1 / 3;
export const CAT_FISH = ['cod', 'salmon'];
/** In love: how long it lasts, how near a mate is looked for, and how long the two stand together. */
export const LOVE = { seconds: 30, reach: 8, together: 2.5, hearts: 0.45 };
export const PET_FOLLOW = { from: 5, until: 2.5, comesAt: 12, foxComesAt: 20, speed: 3.2 };
export const FOX_GUARD = { sees: 16, defends: 15, reach: 1.3, cooldown: 1, speed: 4.6, remembers: 10 };
export const CREEPER_CAT_FEAR = { from: 6, until: 9, speed: 3.4 };

/** What a fox goes for near the player it trusts: every monster that walks within its reach. */
const MONSTERS = new Set(('zombie husk zombie_villager drowned skeleton stray bogged parched wither_skeleton spider cave_spider silverfish endermite '
  + 'slime magma_cube witch pillager vindicator evoker illusioner ravager vex blaze breeze hoglin zoglin piglin_brute creeper phantom killer_bunny').split(' '));

const NAMES = new Map(Object.entries(BLOCKS).map(([name, id]) => [id, name.toLowerCase()]));
/** An item's name, also when it is a block in the hand, which goes by its number. */
export const itemNameOf = (id) => (typeof id === 'number' ? NAMES.get(id) ?? '' : typeof id === 'string' ? id.toLowerCase().trim() : id?.id !== undefined ? itemNameOf(id.id) : '');

// --- love ---------------------------------------------------------------------------------------------------------

const MUST_BE_TAMED = new Set(['wolf', 'cat', 'horse', 'donkey', 'llama', 'trader_llama']);
/** Is this an adult that may breed at all: tamed where its kind asks for that, and standing if a wolf? */
export function mayBreed(mob) {
  if (!mob || mob.isBaby || mob.health <= 0 || mob.type === 'mule') return false;
  if (MUST_BE_TAMED.has(mob.type) && !mob.isTamed) return false;
  return !(mob.type === 'wolf' && mob.isSitting);
}
/** Would it take food now and fall in love? Wolves and cats heal first. */
export const readyForLove = (mob) => mayBreed(mob) && !(mob.breedingCooldown > 0) && !(mob.inLove > 0)
  && !mob.isPregnant && !mob.hasEgg && !((mob.type === 'wolf' || mob.type === 'cat') && mob.health < mob.maxHealth);

/** What a newborn owes its parents' players: a pup or kitten is tame like them, a fox cub trusts who fed them. */
export function raiseBaby(baby, a, b, { applyWolfTamed, manager = null, random = Math.random } = {}) {
  const from = a.isTamed && a.owner ? a : b.isTamed && b.owner ? b : null;
  if (from && (baby.type === 'wolf' || baby.type === 'cat')) {
    if (baby.type === 'wolf') applyWolfTamed?.(baby); else baby.isTamed = true;
    baby.owner = from.owner;
    baby.collarColor ??= from.collarColor ?? 'red';
  }
  if (baby.type === 'cat') wearCatCoat(manager, baby, random() < 0.5 ? a.breed : b.breed);
  if (baby.type === 'fox') {
    baby.trustedPlayer = a.lovedBy ?? b.lovedBy ?? null;
    baby.alsoTrusts = b.lovedBy && b.lovedBy !== baby.trustedPlayer ? b.lovedBy : null;
  }
}

export const CAT_BREEDS = ['tuxedo', 'tabby', 'siamese', 'british'];
/** Give a cat the coat of its breed: the two share one body, so only the picture on it changes. */
export function wearCatCoat(manager, cat, breed) {
  if (!CAT_BREEDS.includes(breed)) return;
  cat.breed = cat.coatShown = breed;
  const coat = cat.body?.material, picture = manager?.textures?.[`cat_${breed}`] ?? manager?.createCatTexture?.(breed);
  if (coat && picture && coat.map !== picture) { coat.map = picture; coat.needsUpdate = true; }
}

/** An ocelot that `player` tamed is a cat from now on, of any breed, sitting where the ocelot stood. */
export function becomeCat(manager, ocelot, player, random = Math.random) {
  if (ocelot.type !== 'ocelot' || ocelot.health <= 0) return false;
  ocelot.type = 'cat';
  if (ocelot.name === 'Ocelot') ocelot.name = 'Cat'; // a name it was given stays
  wearCatCoat(manager, ocelot, CAT_BREEDS[Math.floor(random() * CAT_BREEDS.length)]);
  ocelot.isTamed = ocelot.isSitting = true;
  ocelot.owner = player;
  ocelot.collarColor = 'red';
  ocelot.fleeTime = 0;
  return true;
}

// --- following ----------------------------------------------------------------------------------------------------

/** A place to stand next to somebody, clear of blocks, or null. */
function besideSomebody(manager, at, height) {
  for (const [dx, dz] of [[1, 1], [-1, 1], [1, -1], [-1, -1], [2, 0], [-2, 0], [0, 2], [0, -2]]) {
    for (const dy of [0, 1, -1]) {
      const x = at.x + dx, y = Math.floor(at.y + 0.01) + dy, z = at.z + dz;
      if (!manager.isBlockSolid(x, y - 0.5, z) || manager.isBlockSolid(x, y + 0.1, z) || manager.isBlockSolid(x, y + height, z)) continue;
      return new THREE.Vector3(x, y, z);
    }
  }
  return null;
}

/** Keep near `who`. Returns true while it is on its way to them. */
export function keepNear(manager, mob, who, dt, { comesAt = PET_FOLLOW.comesAt } = {}) {
  if (!who?.position || who.isDead || who.gamemode === 'spectator') { mob.followsNow = false; return false; }
  const far = mob.mesh.position.distanceTo(who.position);
  if (far > comesAt && !mob.leashHolder && !mob.leashAnchor && !who.isFlying) {
    const spot = besideSomebody(manager, who.position, mob.height ?? 0.7);
    if (spot) { mob.mesh.position.copy(spot); mob.velocity.set(0, 0, 0); mob.followsNow = false; return true; }
  }
  if (far > PET_FOLLOW.from) mob.followsNow = true;
  else if (far < PET_FOLLOW.until) mob.followsNow = false;
  if (!mob.followsNow) return false;
  mob.wanderGoal = null;
  steerGround(manager, mob, who.position, dt, PET_FOLLOW.speed);
  return true;
}

/** A tamed cat that was not told to sit goes with its owner; returns true while it walks to them. */
export const catFollows = (manager, cat, dt) => cat.type === 'cat' && !!cat.isTamed && !cat.isSitting && !(cat.inLove > 0) && keepNear(manager, cat, cat.owner, dt);

/** Does this ocelot run from the player? Not from one who sneaks, or holds out fish. */
export function ocelotFlees(mob, player, held) {
  if (mob.type !== 'ocelot' || !player?.position || player.isSneaking) return false;
  if (player.gamemode === 'creative' || player.gamemode === 'spectator' || CAT_FISH.includes(itemNameOf(held?.id))) return false;
  return mob.mesh.position.distanceTo(player.position) < 8;
}

// --- who hurt the player ------------------------------------------------------------------------------------------

/** Remember who hurt a player, so that those who stand by them know: a mob, another player, or just where it came from. */
export function rememberHurt(player, attacker, from, type) {
  if (type === 'fall' || (!attacker && !from)) return;
  player.hurtBy = { attacker: attacker ?? null, from: from ? { x: from.x, y: from.y, z: from.z } : null, type, left: FOX_GUARD.remembers };
}

/** The mob or player who last hurt `player`, while it is remembered; the nearest mob of that kind where only the place is known. */
export function whoHurt(manager, player) {
  const hurt = player?.hurtBy;
  if (!hurt || !(hurt.left > 0)) return null;
  if (hurt.attacker) return hurt.attacker === player ? null : hurt.attacker;
  if (!hurt.from) return null;
  let best = null, near = 2.5;
  for (const m of manager.mobs) {
    if (m.health <= 0 || (hurt.type !== m.type && hurt.type !== 'mob' && hurt.type !== 'generic')) continue;
    const p = m.mesh.position, d = Math.hypot(p.x - hurt.from.x, p.y - hurt.from.y, p.z - hurt.from.z);
    if (d < near) { near = d; best = m; }
  }
  if (best) hurt.attacker = best;
  return best;
}

// --- the fox that trusts ------------------------------------------------------------------------------------------

const placeOf = (t) => t.position ?? t.mesh?.position;
const isMob = (t) => !!t.mesh && !t.takeDamage;
const canFight = (t) => !!t && !!placeOf(t) && (isMob(t) ? t.health > 0 && !t.dying && !t.invulnerable && t.type !== 'armor_stand' : !t.isDead && t.gamemode !== 'creative' && t.gamemode !== 'spectator');
const up = (at, y) => new THREE.Vector3(at.x, at.y + y, at.z);
const sees = (manager, fox, t) => canSee(manager, up(fox.mesh.position, 0.5), up(placeOf(t), 0.7));
const friends = (fox, t, player) => t === fox || t === player || t === fox.trustedPlayer || t === fox.alsoTrusts || t.owner === player || (t.type === 'fox' && t.trustedPlayer === player);

/** Whom a trusting fox goes for: first who hurt its player, then the nearest monster it sees. */
export function foxFoe(manager, fox, player) {
  const at = fox.mesh.position, attacker = whoHurt(manager, player);
  if (canFight(attacker) && !friends(fox, attacker, player) && placeOf(attacker).distanceTo(at) < FOX_GUARD.defends) return attacker;
  let best = null, near = FOX_GUARD.sees;
  for (const m of manager.mobs) {
    if (!MONSTERS.has(m.type) || !canFight(m) || friends(fox, m, player)) continue;
    const d = m.mesh.position.distanceTo(at);
    if (d < near && Math.abs(m.mesh.position.y - at.y) < 3 && sees(manager, fox, m)) { near = d; best = m; }
  }
  return best;
}

/** One tick of a fox with the player it trusts: fight, or follow. Returns 'fighting', 'following' or null. */
export function updateTrustingFox(manager, fox, dt, player, damage) {
  const mine = player && (fox.trustedPlayer === player || fox.alsoTrusts === player);
  if (!mine || player.isDead || player.gamemode === 'spectator') { fox.foe = null; return null; }
  fox.lookIn = (fox.lookIn ?? 0) - dt;
  if (fox.lookIn <= 0 || (fox.foe && !canFight(fox.foe))) { fox.lookIn = 0.4; fox.foe = foxFoe(manager, fox, player); }
  if (!fox.foe) return keepNear(manager, fox, player, dt, { comesAt: PET_FOLLOW.foxComesAt }) ? 'following' : null;
  const to = placeOf(fox.foe), at = fox.mesh.position, dx = to.x - at.x, dz = to.z - at.z, dist = Math.hypot(dx, dz);
  const reach = FOX_GUARD.reach + Math.max(0, ((fox.foe.width ?? 0.6) - 0.6) / 2);
  fox.yaw = Math.atan2(dx, dz);
  if (dist > reach - 0.2) steerGround(manager, fox, to, dt, FOX_GUARD.speed);
  else { fox.velocity.x *= 0.5; fox.velocity.z *= 0.5; }
  if (dist <= reach && Math.abs(to.y - at.y) < 2 && !(fox.attackCooldown > 0)) {
    fox.attackCooldown = FOX_GUARD.cooldown;
    if (isMob(fox.foe)) manager.damageMob(fox.foe, damage, at, false, fox);
    else fox.foe.takeDamage(damage, at, 'fox', fox);
  }
  return 'fighting';
}

// --- creepers and cats --------------------------------------------------------------------------------------------

/** The cat or ocelot this creeper runs from: one within 6 blocks, until it is 9 away. */
export function creeperFears(manager, creeper) {
  let best = null, near = creeper.fears ? CREEPER_CAT_FEAR.until : CREEPER_CAT_FEAR.from;
  for (const m of manager.mobs) {
    if ((m.type !== 'cat' && m.type !== 'ocelot') || m.health <= 0) continue;
    const d = m.mesh.position.distanceTo(creeper.mesh.position);
    if (d < near) { near = d; best = m; }
  }
  return (creeper.fears = best);
}

/** Run from it, round what is in the way. */
export function runFrom(manager, mob, what, dt, speed = CREEPER_CAT_FEAR.speed) {
  const at = mob.mesh.position, away = new THREE.Vector3(at.x - what.mesh.position.x, 0, at.z - what.mesh.position.z);
  if (away.lengthSq() < 1e-4) away.set(1, 0, 0);
  steerGround(manager, mob, at.clone().addScaledVector(away.normalize(), 6), dt, speed);
}
