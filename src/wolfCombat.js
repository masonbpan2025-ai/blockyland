// Whom a wolf fights: https://minecraft.wiki/w/Wolf#Behavior, and this game's own rules where they go further.
//
// WILD. When a player or mob hurts it, and does not kill it in one hit, it turns hostile toward that attacker for 20-39
// seconds, chases it and bites, and every other wild wolf within 16 blocks joins in against that attacker. This game's
// own: the wolf a PLAYER hit bites that player first and then whoever is near, players and mobs alike, one after
// another, but never another wolf. A fox it sees within 16 blocks makes it angry too, and every wild wolf near it: they
// hunt the fox together, with the angry face, until it is dead (or has got away), and are then calm again.
//
// TAMED. It never fights its owner. Hit by another player (or a mob), it stands up and goes for that one. It attacks
// monsters it sees within 16 blocks, except creepers, from which it runs away. It leaves sheep and other animals alone.
// One that was told to sit stays where it is until somebody else hits it.
import * as THREE from 'three';
import { meleeDamage } from './mobEnvironment.js';
import { canSee } from './piglin.js';
import { steerGround } from './netherMobAI.js';

export const WOLF_ANGER_SECONDS = { min: 20, max: 39 };
export const WOLF_PACK_RADIUS = 16;
export const WOLF_BITE_REACH = 1.5;
export const WOLF_BITE_COOLDOWN = 1.0;
export const WOLF_CHASE_SPEED = 5.0;
export const TAMED_WOLF_BITE = 4;
export const WOLF_SENSE_RADIUS = 16;
/** A tamed wolf runs from a creeper this near, until it is `until` away. */
export const CREEPER_FEAR = { from: 8, until: 12 };
/** Wild wolves see a fox from this far, and give up when it is `until` away. */
export const FOX_HUNT = { from: 16, until: 32 };
const LOOK_AGAIN = 0.5; // seconds between two looks round for monsters
const NEXT_VICTIM = 8; // blocks within which a raging wolf turns to somebody it did not just bite
const TOO_HIGH = 4; // blocks up or down that a wolf does not go after

/** The hostile mobs a tamed wolf attacks. Not the neutral ones (endermen, piglins), nor what flies out of its reach. */
export const WOLF_PREY_MONSTERS = new Set(['zombie', 'husk', 'zombie_villager', 'drowned', 'skeleton', 'stray', 'bogged', 'parched', 'wither_skeleton', 'spider', 'cave_spider',
  'silverfish', 'endermite', 'slime', 'magma_cube', 'witch', 'pillager', 'vindicator', 'evoker', 'illusioner', 'ravager', 'vex', 'blaze', 'breeze', 'hoglin', 'zoglin', 'piglin_brute',
  'guardian', 'elder_guardian', 'shulker', 'phantom', 'warden', 'giant', 'killer_bunny']);

const isMob = (t) => !!t?.mesh && !t.takeDamage;
const placeOf = (t) => t?.position ?? t?.mesh?.position;
const targetable = (t) => !!t && (isMob(t) ? t.health > 0 && !t.dying && !t.invulnerable && t.type !== 'armor_stand' : t.gamemode !== 'creative' && t.gamemode !== 'spectator' && !t.isDead);
const seconds = (random) => WOLF_ANGER_SECONDS.min + random() * (WOLF_ANGER_SECONDS.max - WOLF_ANGER_SECONDS.min + 1);
const calm = (wolf) => { wolf.angerTimer = 0; wolf.isAngry = wolf.rampage = false; wolf.angerTarget = wolf.hunting = null; };

/** A wolf was hurt by `attacker`. Returns true if it (and, for a wild one, its pack) is now angry. */
export function angerWolf(manager, wolf, attacker, random = Math.random) {
  if (wolf?.type !== 'wolf' || wolf.health <= 0 || !attacker) return false;
  if (wolf.isTamed) {
    if (attacker === wolf.owner || attacker === wolf || attacker.type === 'creeper' || (attacker.isTamed && attacker.owner === wolf.owner)) return false;
    wolf.angerTimer = seconds(random);
    wolf.angerTarget = attacker;
    wolf.isSitting = false;
    return true;
  }
  const time = seconds(random);
  wolf.hunting = null; // who hurt it comes before a fox
  wolf.angerTimer = Math.max(wolf.angerTimer || 0, time);
  wolf.angerTarget = attacker;
  wolf.isAngry = true;
  if (!isMob(attacker)) wolf.rampage = true;
  for (const other of manager.mobs) {
    if (other === wolf || other === attacker || other.type !== 'wolf' || other.isTamed || other.health <= 0 || other.angerTimer > 0) continue;
    if (other.mesh.position.distanceTo(wolf.mesh.position) > WOLF_PACK_RADIUS) continue;
    other.angerTimer = time;
    other.angerTarget = attacker;
    other.isAngry = true;
  }
  return true;
}

/** The nearest of `them` that a wolf can go for, within `radius`. */
function nearest(wolf, them, radius) {
  let best = null, near = radius;
  for (const it of them) {
    if (it === wolf || !targetable(it)) continue;
    const at = placeOf(it), d = at ? at.distanceTo(wolf.mesh.position) : Infinity;
    if (d < near && Math.abs(at.y - wolf.mesh.position.y) <= TOO_HIGH) { near = d; best = it; }
  }
  return best;
}
const everyoneBut = (manager, player, wolf) => [player, isMob(wolf.angerTarget) ? null : wolf.angerTarget, ...manager.mobs.filter((m) => m.type !== 'wolf')].filter(Boolean);
const EYES = new THREE.Vector3(0, 0.6, 0), CHEST = new THREE.Vector3(0, 0.8, 0);
const sees = (manager, wolf, mob) => canSee(manager, wolf.mesh.position.clone().add(EYES), mob.mesh.position.clone().add(CHEST));

/** Go for the target, and bite when there. Returns true when it bit. */
function goFor(manager, wolf, target, dt) {
  const dir = placeOf(target).clone().sub(wolf.mesh.position);
  const up = Math.abs(dir.y);
  dir.y = 0;
  const dist = dir.length();
  wolf.biteCooldown = Math.max(0, (wolf.biteCooldown || 0) - dt);
  if (dist > 1e-4) wolf.yaw = Math.atan2(dir.x, dir.z);
  // A wide mob's middle is farther than its side.
  const reach = WOLF_BITE_REACH + Math.max(0, ((target.width ?? 0.6) - 0.6) / 2);
  if (dist > reach - 0.2) steerGround(manager, wolf, placeOf(target), dt, WOLF_CHASE_SPEED); // round what is in the way
  else {
    wolf.velocity.x *= 0.5;
    wolf.velocity.z *= 0.5;
  }
  if (dist > reach || up > 2.5 || wolf.biteCooldown > 0) return false;
  wolf.biteCooldown = WOLF_BITE_COOLDOWN;
  const damage = wolf.isTamed ? TAMED_WOLF_BITE : meleeDamage('wolf', manager.game?.difficulty, 4);
  if (isMob(target)) manager.damageMob(target, damage, wolf.mesh.position, false, wolf);
  else target.takeDamage?.(damage, wolf.mesh.position, 'wolf');
  return true;
}

/**
 * One tick of a wolf that is angry, fighting or running away. Returns true when that has taken over the mob's movement
 * this tick, so the caller applies motion and stops there.
 */
export function updateWolfFight(manager, wolf, dt, player) {
  wolf.busy = wolf.isTamed ? tamed(manager, wolf, dt) : wild(manager, wolf, dt, player);
  return wolf.busy;
}

/** A wild, grown wolf and the fox it is after: found, and the pack called; or dead or gone, and the wolf calm again. */
function huntFoxes(manager, wolf, dt) {
  if (wolf.hunting) {
    const fox = wolf.hunting;
    if (!targetable(fox) || !manager.mobs.includes(fox) || fox.mesh.position.distanceTo(wolf.mesh.position) > FOX_HUNT.until) calm(wolf);
    else wolf.angerTimer = 0.2; // as long as the hunt goes on
    return;
  }
  if (wolf.angerTimer > 0 || wolf.isBaby || wolf.inLove > 0) return;
  wolf.lookIn = (wolf.lookIn ?? 0) - dt;
  if (wolf.lookIn > 0) return;
  wolf.lookIn = LOOK_AGAIN;
  const fox = nearest(wolf, manager.mobs.filter((m) => m.type === 'fox' && m.mesh.position.distanceTo(wolf.mesh.position) < FOX_HUNT.from && sees(manager, wolf, m)), FOX_HUNT.from);
  if (!fox) return;
  for (const one of manager.mobs) {
    if (one.type !== 'wolf' || one.isTamed || one.isBaby || one.health <= 0 || one.angerTimer > 0 || one.inLove > 0) continue;
    if (one.mesh.position.distanceTo(wolf.mesh.position) > WOLF_PACK_RADIUS) continue;
    Object.assign(one, { hunting: fox, angerTarget: fox, angerTimer: 0.2, isAngry: true });
  }
}

function wild(manager, wolf, dt, player) {
  huntFoxes(manager, wolf, dt);
  if (!(wolf.angerTimer > 0)) { if (wolf.isAngry) calm(wolf); return false; }
  wolf.angerTimer -= dt;
  // One loaded from a save has forgotten whom it was angry with.
  let target = wolf.angerTarget ?? player;
  if (wolf.angerTimer > 0 && wolf.rampage && (wolf.hasBitten || !targetable(target))) {
    const them = everyoneBut(manager, player, wolf);
    target = nearest(wolf, them.filter((it) => it !== target), NEXT_VICTIM) ?? nearest(wolf, them, WOLF_SENSE_RADIUS);
    wolf.hasBitten = false;
    if (target) wolf.angerTarget = target;
    else return false; // still angry, with nobody there
  }
  if (!(wolf.angerTimer > 0) || !placeOf(target) || !targetable(target)) { calm(wolf); return false; }
  if (goFor(manager, wolf, target, dt)) wolf.hasBitten = true;
  return true;
}

function tamed(manager, wolf, dt) {
  if (wolf.isAngry || wolf.rampage) calm(wolf); // tamed while it was angry
  wolf.preyTarget = null;
  if (wolf.isSitting) { wolf.monster = wolf.fears = null; return false; }
  wolf.lookIn = (wolf.lookIn ?? 0) - dt;
  if (wolf.lookIn <= 0) {
    wolf.lookIn = LOOK_AGAIN;
    const creepers = manager.mobs.filter((m) => m.type === 'creeper' && sees(manager, wolf, m));
    wolf.fears = nearest(wolf, creepers, wolf.fears ? CREEPER_FEAR.until : CREEPER_FEAR.from);
    const near = manager.mobs.filter((m) => WOLF_PREY_MONSTERS.has(m.type) && m.mesh.position.distanceTo(wolf.mesh.position) < WOLF_SENSE_RADIUS);
    wolf.monster = nearest(wolf, near.filter((m) => sees(manager, wolf, m)), WOLF_SENSE_RADIUS);
  }
  if (targetable(wolf.fears)) {
    const away = wolf.mesh.position.clone().sub(wolf.fears.mesh.position).setY(0);
    if (away.lengthSq() < 1e-4) away.set(1, 0, 0);
    away.normalize();
    // Held up by somebody in its way (its owner, often): round them for a moment.
    const at = wolf.mesh.position, was = wolf.fledFrom;
    wolf.dodge = Math.max(0, (wolf.dodge ?? 0) - dt);
    if (was && !wolf.dodge && Math.hypot(at.x - was.x, at.z - was.z) < WOLF_CHASE_SPEED * dt * 0.2) { wolf.dodge = 0.5; wolf.dodgeSide = -(wolf.dodgeSide ?? 1); }
    wolf.fledFrom = at.clone();
    if (wolf.dodge) away.applyAxisAngle(new THREE.Vector3(0, 1, 0), wolf.dodgeSide * 1.4);
    steerGround(manager, wolf, at.clone().addScaledVector(away, 6), dt, WOLF_CHASE_SPEED);
    return true;
  }
  wolf.fledFrom = null;
  if (wolf.angerTimer > 0) {
    wolf.angerTimer -= dt;
    if (wolf.angerTimer > 0 && targetable(wolf.angerTarget) && placeOf(wolf.angerTarget)) { goFor(manager, wolf, wolf.angerTarget, dt); return true; }
    calm(wolf);
  }
  if (!targetable(wolf.monster)) return false;
  goFor(manager, wolf, wolf.monster, dt);
  return true;
}
