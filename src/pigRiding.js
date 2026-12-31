// Riding a pig (wiki, Pig and Carrot on a Stick): saddled, it goes the way its rider looks while they hold a carrot on
// a stick, at 2.42 blocks a second, and stands without one. Using the stick speeds it up to 2.15 times that and back
// over 7 to 35 seconds, and wears the stick by 7; a stick worn out is a fishing rod again.
import * as THREE from 'three';
import { BLOCKS } from './blocks.js';
import { FIXED_DURABILITY } from './durability.js';

export const PIG_RIDDEN_SPEED = 2.42;
export const BOOST_WEAR = 7;
const STICK = 'carrot_on_a_stick';
const holdsStick = (p) => [p?.inventory?.getActiveItem?.(), p?.inventory?.getOffhandItem?.()].some((item) => item?.id === STICK);

/** Use the stick from the saddle. False when it does nothing: no pig, no stick, or a boost still going. */
export function boostPig(b, p, item) {
  const m = b.mount?.mob;
  if (m?.type !== 'pig' || item?.id !== STICK || m.boostRemaining > 0) return false;
  m.boostDuration = m.boostRemaining = (140 + Math.floor((b.mobManager.random || Math.random)() * 561)) / 20;
  if (p.gamemode !== 'creative') {
    item.durability = Math.max(0, (item.durability ?? FIXED_DURABILITY[STICK]) - BOOST_WEAR);
    if (!item.durability) { item.id = 'fishing_rod'; item.durability = FIXED_DURABILITY.fishing_rod; }
    p.inventory?.updateUI?.();
  }
  return true;
}

export function pigSpeed(m) {
  const boost = m.boostRemaining > 0 ? 1.15 * Math.sin(Math.PI * (1 - m.boostRemaining / m.boostDuration)) : 0;
  const effect = m.statusEffects?.get?.('speed');
  return PIG_RIDDEN_SPEED * (1 + boost) * (1 + 0.2 * (effect?.level ?? 0));
}

export function steerPig(b, m, p, dt, controls = {}) {
  const { x, y, z } = m.mesh.position;
  // Shift, or water over its head, takes the rider off.
  if (p.keys?.ShiftLeft || p.keys?.ShiftRight || controls.dismount || b.world?.getVoxel(Math.floor(x), Math.floor(y + 0.9), Math.floor(z)) === BLOCKS.WATER) { b.dismount(p); return; }
  if (m.boostRemaining > 0) m.boostRemaining = Math.max(0, m.boostRemaining - dt);
  if (!(m.isSaddled || m.hasSaddle) || !holdsStick(p)) { m.velocity.x = m.velocity.z = 0; return; }
  const look = new THREE.Vector3();
  p.camera?.getWorldDirection(look);
  look.y = 0;
  if (!look.lengthSq()) look.set(-Math.sin(p.yaw || 0), 0, -Math.cos(p.yaw || 0));
  look.normalize().multiplyScalar(pigSpeed(m));
  m.yaw = m.mesh.rotation.y = Math.atan2(look.x, look.z);
  m.velocity.x = look.x;
  m.velocity.z = look.z;
}
