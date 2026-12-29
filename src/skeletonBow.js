// The bow every skeleton, stray, bogged and parched holds (https://minecraft.wiki/w/Skeleton).
//
// It is always in the main hand, and half of them are left-handed (this game's own rule; in Java 5% are). With a target
// in range both arms come up, the bow drawn over the last second before the shot. "Skeletons have infinite durability
// on their bows", but the one they leave behind is worn: 8.5% of the time, plus 1% a Looting level, and only when a
// player or a tame wolf made the kill, it drops with a random durability that is never zero.
import * as THREE from 'three';
import { handItemMatrix } from './playerHands.js';
import { maxDurabilityFor } from './durability.js';

export const BOW_DROP_CHANCE = 0.085;
export const BOW_DROP_PER_LOOTING = 0.01;
export const LEFT_HANDED_CHANCE = 0.5;

/** The bow at rest, then drawn further and further: Java's pulls at 0, 0.65 and 0.9 of a one-second draw. */
const PICTURES = ['bow', 'bow_pulling_0', 'bow_pulling_1', 'bow_pulling_2'];
const AIM = -Math.PI / 2;

/** playerHands.js places items for a model that faces -z; a skeleton faces +z. */
const gripFor = (hand) => new THREE.Matrix4().makeRotationY(Math.PI).multiply(handItemMatrix('bow', hand));
const GRIP = { left: gripFor('left'), right: gripFor('right') };

/** Its two arms by the side they are really on: it faces +z, so its right arm is the one at -x. */
function arms(mob) {
  const [right, left] = mob.leftArm.position.x < mob.rightArm.position.x ? [mob.leftArm, mob.rightArm] : [mob.rightArm, mob.leftArm];
  return { left, right };
}

/** Put a bow in its main hand and settle which hand that is. */
export function giveSkeletonBow(mob, { loadTexture, random = Math.random, leftHanded = null } = {}) {
  mob.leftHanded = leftHanded ?? random() < LEFT_HANDED_CHANCE;
  mob.bowPictures = PICTURES.map((name) => loadTexture(`/assets/items/${name}.png`));
  for (const map of mob.bowPictures) { map.magFilter = map.minFilter = THREE.NearestFilter; map.colorSpace = THREE.SRGBColorSpace; }
  const bow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1),
    new THREE.MeshLambertMaterial({ map: mob.bowPictures[0], transparent: true, alphaTest: 0.5, side: THREE.DoubleSide }));
  bow.name = 'held-bow';
  bow.matrixAutoUpdate = false;
  bow.castShadow = true;
  mob.bowVisual = bow;
  for (const arm of [mob.leftArm, mob.rightArm]) arm.rotation.order = 'YXZ'; // lifted first, then turned in
  poseSkeletonBow(mob);
}

/** Keep the bow in the main hand, and the arms down or aiming (`mob.aiming`). */
export function poseSkeletonBow(mob) {
  const side = mob.leftHanded ? 'left' : 'right', { left, right } = arms(mob), bow = mob.bowVisual;
  if (bow.parent !== (mob.leftHanded ? left : right)) {
    (mob.leftHanded ? left : right).add(bow);
    bow.matrix.copy(GRIP[side]);
    bow.matrixWorldNeedsUpdate = true;
  }
  // Java's BOW_AND_ARROW pose: the bow arm straight ahead, the other hand reaching across to the string.
  const main = mob.leftHanded ? 0.1 : -0.1, across = 0.5;
  left.rotation.set(mob.aiming ? AIM : 0, mob.aiming ? (mob.leftHanded ? -main : -across) : 0, 0);
  right.rotation.set(mob.aiming ? AIM : 0, mob.aiming ? (mob.leftHanded ? across : -main) : 0, 0);
  const drawn = mob.aiming ? 1 - mob.shootCooldown : -1;
  bow.material.map = mob.bowPictures[drawn < 0 ? 0 : drawn < 0.65 ? 1 : drawn < 0.9 ? 2 : 3];
}

/** The bow a killed skeleton leaves, as an inventory stack, or null: most leave none. */
export function skeletonBowDrop(mob, random = Math.random) {
  if (!mob?.bowVisual || !(mob.playerDamaged || mob.wolfKilled)) return null;
  if (random() >= BOW_DROP_CHANCE + BOW_DROP_PER_LOOTING * Math.max(0, mob.lootingLevel || 0)) return null;
  const maxDurability = maxDurabilityFor('bow');
  return { id: 'bow', isBlock: false, count: 1, durability: 1 + Math.floor(random() * maxDurability), maxDurability };
}
