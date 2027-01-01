// Foxes and ocelots after chickens (https://minecraft.wiki/w/Fox and /w/Ocelot), and the fox eating the raw chicken that
// one leaves. Once begun, a hunt goes on until the prey is dead or has got away. Wolves after foxes: wolfCombat.js.
import * as THREE from 'three';
import { canSee } from './piglin.js';
import { steerGround } from './netherMobAI.js';

export const HUNT = { from: 16, until: 28, speed: 4, reach: 1.2, cooldown: 1, ocelotBite: 3 };
/** The fox goes for raw chicken lying this near, and chews on it so long. */
export const FOX_MEAL = { food: 'chicken', from: 12, reach: 0.9, seconds: 2, bite: 0.5 };
const LOOK_AGAIN = 0.5;
const alive = (m) => m && m.health > 0 && !m.dying;
const raised = (at, y) => new THREE.Vector3(at.x, at.y + y, at.z);

/** The chicken this one is after: the same until it is dead or far away, then the nearest it can see. */
export function chickenFor(manager, hunter, dt) {
  const at = hunter.mesh.position, far = (m) => m.mesh.position.distanceTo(at);
  if (alive(hunter.huntTarget) && manager.mobs.includes(hunter.huntTarget) && far(hunter.huntTarget) < HUNT.until) return hunter.huntTarget;
  hunter.huntTarget = null;
  hunter.huntLook = (hunter.huntLook ?? 0) - dt;
  if (hunter.huntLook > 0 || hunter.isBaby) return null;
  hunter.huntLook = LOOK_AGAIN;
  let near = HUNT.from;
  for (const m of manager.mobs) {
    if (m.type !== 'chicken' || !alive(m)) continue;
    const d = far(m);
    if (d < near && canSee(manager, raised(at, 0.5), raised(m.mesh.position, 0.4))) { near = d; hunter.huntTarget = m; }
  }
  return hunter.huntTarget;
}

/** One tick of an ocelot's hunt. Returns true while it has prey. One that is hurt runs instead. */
export function ocelotHunts(manager, ocelot, dt) {
  if (ocelot.type !== 'ocelot' || ocelot.inLove > 0) return false;
  ocelot.attackCooldown = Math.max(0, (ocelot.attackCooldown || 0) - dt);
  const prey = chickenFor(manager, ocelot, dt);
  if (!prey) return false;
  const at = ocelot.mesh.position, to = prey.mesh.position, dx = to.x - at.x, dz = to.z - at.z, dist = Math.hypot(dx, dz);
  ocelot.yaw = Math.atan2(dx, dz);
  if (dist > HUNT.reach - 0.3) steerGround(manager, ocelot, to, dt, HUNT.speed);
  else { ocelot.velocity.x *= 0.5; ocelot.velocity.z *= 0.5; }
  if (dist <= HUNT.reach && Math.abs(to.y - at.y) < 1.5 && !ocelot.attackCooldown) {
    ocelot.attackCooldown = HUNT.cooldown;
    manager.damageMob(prey, HUNT.ocelotBite, at, false, ocelot);
  }
  return true;
}

/** Take one off a stack that lies on the ground. */
function pickOne(entities, item) {
  if (--item.count > 0) return;
  (entities.itemVisuals ?? null)?.release?.(item.group);
  item.group?.removeFromParent?.();
  entities.droppedItems.splice(entities.droppedItems.indexOf(item), 1);
}

/** One tick of a fox's meal: to the raw chicken, up with it, and chewing. Returns true while that is what it does. */
export function foxEats(manager, fox, dt) {
  const { entities } = manager;
  if (fox.meal) {
    fox.velocity.x = fox.velocity.z = 0;
    const before = fox.meal.left;
    fox.meal.left -= dt;
    if (fox.head) fox.head.rotation.x = Math.sin(fox.meal.left * 18) * 0.15;
    if (Math.floor(before / FOX_MEAL.bite) !== Math.floor(fox.meal.left / FOX_MEAL.bite)) manager.sounds?.playEat?.();
    if (fox.meal.left <= 0) {
      fox.meal = null;
      if (fox.head) fox.head.rotation.x = 0;
      manager.setFoxHeldItem(fox, fox.heldBefore ?? null);
      fox.heldBefore = null;
      fox.mealsEaten = (fox.mealsEaten ?? 0) + 1;
      fox.health = Math.min(fox.maxHealth, fox.health + 2);
    }
    return true;
  }
  let food = null, near = FOX_MEAL.from;
  for (const item of entities?.droppedItems ?? []) {
    if (item.isBlock || item.itemType !== FOX_MEAL.food || !(item.count > 0) || !item.group) continue;
    const d = item.group.position.distanceTo(fox.mesh.position);
    if (d < near) { near = d; food = item; }
  }
  if (!food) return false;
  const at = fox.mesh.position, to = food.group.position, dx = to.x - at.x, dz = to.z - at.z;
  if (Math.hypot(dx, dz) > FOX_MEAL.reach || Math.abs(to.y - at.y) > 1.5) {
    fox.yaw = Math.atan2(dx, dz);
    steerGround(manager, fox, to, dt, 2.6);
    return true;
  }
  pickOne(entities, food);
  fox.heldBefore = fox.heldItem ?? null;
  manager.setFoxHeldItem(fox, FOX_MEAL.food);
  fox.meal = { left: FOX_MEAL.seconds };
  return true;
}
