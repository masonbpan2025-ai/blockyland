// What an ominous trial adds (https://minecraft.wiki/w/Ominous_Trial_Spawner; the numbers are Java 1.21.4's own data:
// loot_table/equipment/trial_chamber*, loot_table/spawners/trial_chamber/items_to_drop_when_ominous):
//   * zombies, husks, skeletons, strays and bogged come with a sword or bow and perhaps a helmet and a chestplate, all
//     with Protection IV; they never drop them;
//   * every 8 seconds something appears over the head of a player or a mob, hangs there for 3 to 6 seconds, and falls:
//     a lingering potion, or one to three of an arrow, a fire charge or a wind charge.
import * as THREE from 'three';
import { ITEMS } from './blocks.js';
import { armourForMob } from './playerModel.js';
import { handItemMatrix, heldItemMesh } from './playerHands.js';

const ARMOUR = [['chainmail', 4], ['iron', 2], ['diamond', 1]];
const SWORDS = [[{ id: 'iron_sword' }, 4], [{ id: 'iron_sword', sharpness: 1 }, 1], [{ id: 'iron_sword', knockback: 1 }, 1], [{ id: 'diamond_sword' }, 1]];
const BOWS = [[{ id: 'bow' }, 2], [{ id: 'bow', power: 1 }, 1], [{ id: 'bow', punch: 1 }, 1]];
const MELEE = new Set(['zombie', 'husk', 'baby_zombie']), RANGED = new Set(['skeleton', 'stray', 'bogged']);
const EXTRA_DAMAGE = { iron_sword: 5, diamond_sword: 6 };

const weighted = (list, random) => { let n = random() * list.reduce((s, [, w]) => s + w, 0); for (const [v, w] of list) if ((n -= w) < 0) return v; return list.at(-1)[0]; };

/** What an ominous spawner's mob of this kind wears and holds, or null for one that can wear nothing. */
export function rollGear(kind, random = Math.random) {
  if (!MELEE.has(kind) && !RANGED.has(kind)) return null;
  const material = weighted(ARMOUR, random);
  return { head: random() < 0.5 ? `${material}_helmet` : null, chest: random() < 0.5 ? `${material}_chestplate` : null, weapon: weighted(MELEE.has(kind) ? SWORDS : BOWS, random) };
}

const SHOULDER = 0.375; // over the middle of a zombie's arm
/** Put it on the mob: its numbers, and what is seen of it. `visuals` (itemVisuals.js) draws the sword. */
export function wearGear(mob, gear, visuals = null) {
  if (!gear || !mob) return mob;
  mob.trialGear = gear;
  if (!mob.mesh) return mob;
  const { head, chest, sleeves } = armourForMob(gear), scaleHead = mob.head, arms = mob.gearArms ?? [];
  if (head && scaleHead?.add) scaleHead.add(head);
  // The body is the box under the head: its middle is 0.6 to 0.65 below the head's.
  if (chest && scaleHead) { chest.position.y = scaleHead.position.y - (RANGED.has(mob.type) ? 0.65 : 0.6); mob.mesh.add(chest); }
  arms.forEach((arm, i) => { if (sleeves[i]) { sleeves[i].position.y = SHOULDER; arm.add(sleeves[i]); } });
  // In the fist, as a player holds one (playerHands.js), whose arm hangs from its shoulder and looks the other way.
  if (visuals?.create && arms.length && gear.weapon.id !== 'bow') {
    const hand = new THREE.Group();
    hand.name = 'hand_slot';
    hand.matrixAutoUpdate = false;
    hand.matrix.makeRotationY(Math.PI).setPosition(0, SHOULDER, 0).multiply(handItemMatrix('handheld', 'right'));
    hand.add(heldItemMesh(gear.weapon.id, visuals));
    arms[0].add(hand);
  }
  return mob;
}

/** The share of a hit that gets through what the mob wears: 4% off a point of armour, 16% off a piece's Protection IV. */
export function gearDamageTaken(mob) {
  const gear = mob?.trialGear;
  if (!gear) return 1;
  const pieces = [gear.head, gear.chest].filter(Boolean);
  const points = pieces.reduce((sum, id) => sum + (ITEMS[id]?.armor ?? 0), 0);
  return (1 - Math.min(20, points) * 0.04) * (1 - 0.16 * pieces.length);
}

/** What the mob's sword adds to its blow. */
export const gearMeleeBonus = (mob) => { const w = mob?.trialGear?.weapon; return w ? (EXTRA_DAMAGE[w.id] ?? 0) + (w.sharpness ? 1 : 0) : 0; };
/** What its bow does to its arrows (spawnArrow's options). */
export const gearShot = (mob) => { const w = mob?.trialGear?.weapon; return w?.power ? { damage: 5 } : w?.punch ? { punch: 1 } : {}; };

// ---------------------------------------------------------------------------------------------------------------------
export const DROP_INTERVAL = 160; // ticks between two items
const POTIONS = ['wind_charging', 'oozing', 'weaving', 'infestation', 'strength', 'swiftness', 'slow_falling'].map((p) => `lingering_potion_of_${p}`);
const SHOTS = [['arrow', 1], ['arrow_of_poison', 1], ['arrow_of_slowness', 1], ['fire_charge', 3], ['wind_charge', 3]];

/** The two things one spawner drops in one trial, each with its weight. */
export function rollDrops(random = Math.random) {
  const [shot, most] = SHOTS[Math.floor(random() * SHOTS.length)];
  return [[POTIONS[Math.floor(random() * POTIONS.length)], 1], [shot, 1 + Math.floor(random() * most)]];
}
export const pickDrop = (drops, random = Math.random) => weighted(drops, random);

/** Where it hangs over someone `height` tall whose feet are at `feet`: 1 to 4 blocks over the head, under any ceiling. */
export function placeAbove(isOpen, feet, height, random = Math.random) {
  const x = Math.floor(feet.x), z = Math.floor(feet.z), top = Math.floor(feet.y + height + 1 + Math.floor(random() * 4));
  let y = Math.floor(feet.y + height);
  while (y < top && isOpen(x, y + 1, z)) y++;
  return { x: x + 0.5, y: y + 0.5, z: z + 0.5 };
}

/** The items hanging in the air. `launch(item, position)` lets one go. */
export class OminousDrops {
  constructor({ scene = null, visuals = () => null, launch, random = Math.random }) { Object.assign(this, { scene, visuals, launch, random, items: [] }); }

  hang(item, position) {
    const entry = { item, position, left: 3 + this.random() * 3, mesh: null };
    const visuals = this.visuals();
    if (this.scene && visuals) {
      entry.mesh = visuals.create(item.startsWith('arrow') ? 'arrow' : item, false, 0.5);
      entry.mesh.position.set(position.x, position.y, position.z);
      this.scene.add(entry.mesh);
    }
    this.items.push(entry);
    return entry;
  }

  update(dt) {
    for (const entry of [...this.items]) {
      entry.left -= dt;
      if (entry.mesh) entry.mesh.rotation.y += dt * 4;
      if (entry.left > 0) continue;
      this.items.splice(this.items.indexOf(entry), 1);
      entry.mesh?.removeFromParent();
      this.launch(entry.item, entry.position);
    }
  }

  clear() { for (const entry of this.items) entry.mesh?.removeFromParent(); this.items = []; }
}

/** How the game lets them go: straight down. `clouds` lingeringPotion.js, `windCharges` windCharge.js. */
export function launchDown({ mobs, clouds = null, windCharges = null }) {
  return (item, at) => {
    const from = new THREE.Vector3(at.x, at.y, at.z), down = new THREE.Vector3(0, -1, 0);
    if (item.startsWith('lingering_')) clouds?.()?.throw(from, item);
    else if (item === 'wind_charge') windCharges?.()?.launch({ origin: from, direction: down, source: 'dispenser' });
    else if (item === 'fire_charge') mobs()?.spawnFireball(from, from.clone().add(down), 5);
    // A tipped arrow's effect lasts an eighth of its potion's.
    else mobs()?.spawnArrow(from, down, null, { speed: 22, damage: 3, effect: item === 'arrow_of_poison' ? { id: 'poison', duration: 45 / 8, level: 1 } : item === 'arrow_of_slowness' ? { id: 'slowness', duration: 20 / 8, level: 4 } : undefined });
  };
}
