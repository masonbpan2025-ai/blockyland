// Mobs and spears: which mobs spawn with one, the spear in their hand, and how they fight with it (spear.js's rules).
//
// Wiki (Zombie, Husk, Zombie Villager, Piglin, Zombified Piglin): "they use the spear's charge attack while moving
// toward their target. They hold the charge through its full duration, using all 3 stages. Once the charge attack has
// ended or they get too close to their target, they walk away to increase the distance between them and their target
// before turning around to begin another charge." A mob's charge reaches 1 to 2.25 blocks and needs a fifth of a
// player's speeds; its damage is the mob's own attack + floor(closing speed x the spear's multiplier), scaled by the
// difficulty as a mob's hits on a player are.
import * as THREE from 'three';
import {
  isSpear, stepMobSpear, chargeStage, chargeContact, closingSpeeds, spearReach, spearTargets, entityBox,
  rollZombieWeapon, KINETIC,
} from './spear.js';
import { spearHandMesh } from './playerHands.js';
import { dismountRider, knockMob } from './spearCombat.js';
import { ITEMS } from './blocks.js';

/** A natural or spawner zombie or husk may spawn armed (spear.js rollZombieWeapon); `options.weapon` sets it. */
export function armZombie(manager, mob, options = {}) {
  if (!mob) return mob;
  const weapon = options.weapon !== undefined ? options.weapon
    : (options.natural || options.fromSpawner) ? rollZombieWeapon(manager?.game?.difficulty ?? 'normal', manager?.random ?? Math.random) : null;
  if (weapon) mob.weapon = weapon;
  return mob;
}

/** What a mob's hit on a player deals at a difficulty, from its Normal figure (Difficulty: Easy min(x/2+1, x), Hard x1.5). */
export function scaleForDifficulty(amount, difficulty = 'normal') {
  if (difficulty === 'peaceful') return 0;
  if (difficulty === 'easy') return Math.min(amount / 2 + 1, amount);
  if (difficulty === 'hard') return amount * 1.5;
  return amount;
}

/**
 * The spear as a mob holds it: the in-hand picture at the third-person size (1.7), level, its point along +z of
 * `parent` (a mob faces +z), its middle in the fist. Shared by zombies, husks, piglins and zombified piglins.
 * @param {string} id
 * @param {'z'|'y'} [along] the axis of the parent the point goes along
 */
export function mobSpearMesh(id, along = 'z') {
  const group = new THREE.Group();
  group.name = 'mob_spear';
  group.userData.itemId = id;
  const plane = spearHandMesh(id);
  plane.scale.setScalar(1.7);
  // The picture's point is its top left corner: a quarter turn back about z puts it on +y, a quarter turn about x
  // then on +z.
  plane.rotation.set(along === 'z' ? Math.PI / 2 : 0, 0, -Math.PI / 4, 'XYZ');
  group.add(plane);
  return group;
}

/** A flat item (a sword, a shovel) as a mob holds it: its icon, upright in the fist. */
function mobItemMesh(id) {
  const group = new THREE.Group();
  group.name = 'mob_weapon';
  group.userData.itemId = id;
  const url = ITEMS[id]?.icon;
  let map;
  if (typeof document === 'undefined' || !url) { map = new THREE.Texture(); map.name = url ?? id; }
  else { map = new THREE.TextureLoader().load(url); map.magFilter = map.minFilter = THREE.NearestFilter; map.colorSpace = THREE.SRGBColorSpace; }
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.7), new THREE.MeshLambertMaterial({ map, transparent: true, alphaTest: 0.1, side: THREE.DoubleSide }));
  plane.rotation.set(0, Math.PI / 2, Math.PI / 4);
  plane.position.set(0, 0.2, 0.1);
  group.add(plane);
  return group;
}

/**
 * Show a zombie's (or husk's) weapon in its hand, made once and remade only when the weapon changes. The zombie model
 * holds its arms out in front; the fist is at the end of the right one.
 */
export function syncZombieWeapon(mob) {
  const id = typeof mob.weapon === 'string' ? mob.weapon : null;
  if ((mob.heldWeaponMesh?.userData.itemId ?? null) === id) return mob.heldWeaponMesh ?? null;
  if (mob.heldWeaponMesh) {
    mob.heldWeaponMesh.removeFromParent();
    mob.heldWeaponMesh.traverse((o) => o.geometry?.dispose?.());
    mob.heldWeaponMesh = null;
  }
  if (!id || !mob.mesh) return null;
  const mesh = isSpear(id) ? mobSpearMesh(id) : mobItemMesh(id);
  mesh.position.set(0.38, 0.75, 0.62);
  mob.mesh.add(mesh);
  mob.heldWeaponMesh = mesh;
  return mesh;
}

/** A mob's eye: 85% of its height up. */
function eyeOf(mob) {
  const p = mob.mesh.position;
  return { x: p.x, y: p.y + (mob.height || 1.95) * (mob.isBaby ? 0.5 : 1) * 0.85, z: p.z };
}

/** The target's feet, its box and its movement (blocks a second). */
function targetFacts(target, isPlayer) {
  const at = isPlayer ? target.position : target.mesh.position;
  const height = isPlayer ? (target.isSneaking ? 1.5 : 1.8) : (target.height || 1.8) * (target.isBaby ? 0.5 : 1);
  const width = isPlayer ? 0.6 : (target.width || 0.6) * (target.isBaby ? 0.5 : 1);
  return { isPlayer, at, box: entityBox(at, width, height), height, velocity: target.velocity ?? { x: 0, y: 0, z: 0 } };
}

/**
 * One step of a spear mob's fight: the charge-and-retreat cycle (spear.js stepMobSpear) and, while the charge is up,
 * its contacts with the target. The caller moves the mob: toward the target in 'charge', away in 'retreat'.
 * @param {object} manager the mob manager (damageMob, game)
 * @param {object} mob with `weapon` a spear, `mesh` and `velocity`
 * @param {object} target the player or a mob
 * @param {number} dt seconds
 * @param {{baseDamage:number}} opts the mob's own attack at Normal
 * @returns {{phase:string, stage:string|null, contact:object|null}}
 */
export function mobSpearStep(manager, mob, target, dt, { baseDamage = 3 } = {}) {
  const facts = targetFacts(target, target === manager.game?.player || (!target?.mesh && typeof target?.takeDamage === 'function'));
  const pos = mob.mesh.position;
  const distance = Math.hypot(facts.at.x - pos.x, facts.at.z - pos.z);
  const state = mob.spearState = stepMobSpear(mob.spearState, { itemId: mob.weapon, dt, distance });
  mob.spearPhase = state.phase;
  mob.spearContactCooldown = Math.max(0, (mob.spearContactCooldown ?? 0) - dt);
  if (state.phase !== 'charge') return { phase: state.phase, stage: null, contact: null };
  const stage = chargeStage(mob.weapon, state.useTicks);
  if (stage === 'raising' || stage === 'spent') return { phase: state.phase, stage, contact: null };
  const eye = eyeOf(mob);
  const aim = { x: facts.at.x, y: facts.at.y + facts.height / 2, z: facts.at.z };
  const look = { x: aim.x - eye.x, y: aim.y - eye.y, z: aim.z - eye.z };
  const reach = spearReach({ mob: true, charge: true });
  const inReach = spearTargets({ origin: eye, direction: look, candidates: [{ ref: target, box: facts.box }], min: reach.min, max: reach.max, margin: reach.margin }).length > 0;
  if (!inReach || mob.spearContactCooldown > 0) return { phase: state.phase, stage, contact: null };
  // As for a player's charge, the delay starts on being in reach, whether or not the contact does anything.
  mob.spearContactCooldown = KINETIC.contactCooldownTicks / 20;
  const { attackerSpeed, relativeSpeed } = closingSpeeds(look, mob.velocity ?? { x: 0, y: 0, z: 0 }, facts.velocity);
  const contact = chargeContact({ itemId: mob.weapon, useTicks: state.useTicks, attackerSpeed, relativeSpeed, isPlayer: false, baseDamage });
  if (!contact) return { phase: state.phase, stage, contact: null };
  const difficulty = manager.game?.difficulty ?? 'normal';
  mob.attackAnimation = 0.3;
  if (facts.isPlayer) {
    if (contact.dismount) {
      if (target.ridingMob) manager.animalBehaviors?.dismount?.(target);
      else if (manager.game?.riding && manager.game.player === target) manager.game.dismount?.();
    }
    if (contact.damage) target.takeDamage?.(scaleForDifficulty(contact.amount, difficulty), contact.knockback ? pos : null, mob.type);
    else if (contact.knockback && target.velocity) {
      const dx = facts.at.x - pos.x, dz = facts.at.z - pos.z, len = Math.hypot(dx, dz) || 1;
      target.velocity.x += (dx / len) * 3; target.velocity.z += (dz / len) * 3;
      target.velocity.y = Math.max(target.velocity.y, 2.5);
    }
  } else {
    if (contact.dismount) dismountRider(target);
    if (contact.damage) manager.damageMob?.(target, contact.amount, contact.knockback ? pos : null, false, mob);
    else if (contact.knockback) knockMob(target, pos);
  }
  return { phase: state.phase, stage, contact };
}
