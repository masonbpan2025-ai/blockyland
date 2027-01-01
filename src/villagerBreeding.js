// Villager breeding.
//
// Wiki (Villager, "Breeding"): villagers pick up bread, carrots, potatoes and beetroots; a villager with enough food --
// 12 food points: "3 bread, 12 carrots, 12 potatoes or 12 beetroots" -- is willing; two willing adults next to each
// other breed if there is a bed nearby that no villager has claimed; each parent uses up its food and cannot breed again
// for 5 minutes, and the baby grows up in 20 minutes. Found by the wiki-tutorial play-test (Creating a village: "Repeat
// this process every 5 minutes for efficient breeding"): villagers had no breeding at all.
import { LOVE } from './pets.js';
import { childVillagerType, BABY_SCALE } from './villagerAppearance.js';

export const VILLAGER_FOOD = { bread: 4, carrot: 1, potato: 1, beetroot: 1 };
export const WILLING_FOOD = 12;
export const BREED_COOLDOWN = 300;
export const BABY_GROWTH = 1200;
const BED_RANGE = 48;

/** Wiki: villagers have "8 hidden inventory slots"; everything in these is lost when they die. */
const BAG_SLOTS = 8, STACK = 64;
const PICKS_UP = new Set([...Object.keys(VILLAGER_FOOD), 'wheat', 'wheat_seeds', 'beetroot_seeds']);

export const bagCount = (mob, id) => mob.bag?.[id] ?? 0;
export const foodInBag = (mob) => Object.entries(VILLAGER_FOOD).reduce((sum, [id, value]) => sum + bagCount(mob, id) * value, 0);

/** Put items in a villager's bag; returns how many fitted. */
export function putInBag(mob, id, count) {
  const bag = mob.bag ??= {};
  const others = Object.entries(bag).reduce((sum, [k, n]) => sum + (k === id ? 0 : Math.ceil(n / STACK)), 0);
  const taken = Math.max(0, Math.min(count, (BAG_SLOTS - others) * STACK - bagCount(mob, id)));
  if (taken) bag[id] = bagCount(mob, id) + taken;
  mob.foodPoints = foodInBag(mob);
  return taken;
}

export function takeFromBag(mob, id, count) {
  const left = bagCount(mob, id) - count;
  if (left > 0) mob.bag[id] = left; else if (mob.bag) delete mob.bag[id];
  mob.foodPoints = foodInBag(mob);
}

/** Would it pick this up? Food, wheat and seeds; a farmer bone meal as well. */
export function wantsItem(mob, id) {
  return !mob.isBaby && (PICKS_UP.has(id) || (id === 'bone_meal' && mob.profession === 'farmer'));
}

/** Eat what a birth costs, from the first slot on. */
function eatForBirth(mob) {
  let need = WILLING_FOOD;
  for (const id of Object.keys(mob.bag ?? {})) {
    if (need <= 0 || !VILLAGER_FOOD[id]) continue;
    const eaten = Math.min(bagCount(mob, id), Math.ceil(need / VILLAGER_FOOD[id]));
    need -= eaten * VILLAGER_FOOD[id];
    takeFromBag(mob, id, eaten);
  }
}

const isBedFoot = (bed) => !!bed?.footPos;

/** Beds within range of a point, and villagers within the same range (each claims one bed). */
export function freeBedsNear(manager, pos) {
  const beds = [...(manager.game?.bedManager?.beds?.values?.() ?? [])].filter(isBedFoot);
  const unique = new Set();
  for (const b of beds) {
    const [x, y, z] = b.footPos;
    if (Math.hypot(x + 0.5 - pos.x, y - pos.y, z + 0.5 - pos.z) <= BED_RANGE) unique.add(`${x},${y},${z}`);
  }
  const villagers = (manager.mobs ?? []).filter((m) => m.type === 'villager' && m.health > 0 && m.mesh.position.distanceTo(pos) <= BED_RANGE).length;
  return unique.size - villagers;
}

/** One villager's breeding step: pick up food, become willing, find a partner. */
export function updateVillagerBreeding(manager, mob, dt) {
  if (mob.type !== 'villager' || mob.health <= 0) return;
  mob.breedCooldown = Math.max(0, (mob.breedCooldown ?? 0) - dt);
  if (mob.isBaby) {
    mob.growUpTimer = (mob.growUpTimer ?? BABY_GROWTH) - dt;
    if (mob.growUpTimer <= 0) { mob.isBaby = false; }
    return;
  }
  // Pick up food and seeds lying within reach.
  const drops = manager.entities?.droppedItems ?? [];
  for (let i = drops.length - 1; i >= 0; i--) {
    const d = drops[i];
    if (!wantsItem(mob, d.itemType) || d.thrownBy === mob || d.age < (d.pickupDelay ?? 1) || d.group.position.distanceTo(mob.mesh.position) > 1.6) continue;
    d.count -= putInBag(mob, d.itemType, d.count);
    if (d.count > 0) continue;
    manager.entities.itemVisuals?.release?.(d.group) ?? d.group.removeFromParent?.();
    drops.splice(i, 1);
  }
  mob.willing = mob.breedCooldown <= 0 && (mob.foodPoints ?? 0) >= WILLING_FOOD;
  if (!mob.willing) { mob.courting = 0; return; }
  const partner = (manager.mobs ?? []).find((m) => m !== mob && m.type === 'villager' && m.willing && !m.isBaby && m.health > 0 && m.mesh.position.distanceTo(mob.mesh.position) < 8);
  if (!partner || freeBedsNear(manager, mob.mesh.position) <= 0) { mob.courting = 0; return; }
  // The two stand together for two and a half seconds, with hearts above their heads, and then the baby is there.
  mob.courting = (mob.courting ?? 0) + dt;
  mob.heartTimer = (mob.heartTimer ?? 0) - dt;
  if (mob.heartTimer <= 0) { mob.heartTimer = LOVE.hearts; manager.animalBehaviors?.spawnHeartParticles?.(mob, 2); }
  if (mob.courting < LOVE.together) return;
  const at = mob.mesh.position.clone().lerp(partner.mesh.position, 0.5);
  const baby = manager.spawnVillager?.(at.x, at.y, at.z);
  if (baby) {
    baby.isBaby = true; baby.growUpTimer = BABY_GROWTH; baby.mesh?.scale?.setScalar?.(BABY_SCALE);
    baby.villagerType = childVillagerType(mob.villagerType, partner.villagerType, manager.world?.getBiome?.(Math.floor(at.x), Math.floor(at.z)), manager.random ?? Math.random);
  }
  for (const parent of [mob, partner]) { eatForBirth(parent); parent.willing = false; parent.courting = 0; parent.breedCooldown = BREED_COOLDOWN; }
  manager.animalBehaviors?.spawnHeartParticles?.(mob); manager.animalBehaviors?.spawnHeartParticles?.(partner);
}
