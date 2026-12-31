// A player's spear in the game: the jab (attack button), the charge (hold use) and Lunge, on the rules in spear.js.
// main.js makes one SpearController and calls jab() from a left click, startCharge()/release() from the right button
// and update(dt) every frame; mobs that fight with spears are mobSpear.js's.
//
// The world is read and changed only through the game object (its inventory, player, mobs, other players, sounds and
// held-item renderer), so the controller runs in Node tests with a small stand-in game.
import { ITEMS } from './blocks.js';
import {
  isSpear, spearStats, spearReach, entityBox, spearTargets, jabReady, chargeStage, chargeContact, closingSpeeds,
  contactReady, lungeEffect, firstSolidDistance, jabCooldownTicks, SPEAR_WEAR,
} from './spear.js';
import { attackCharge } from './attackCooldown.js';
import { attackBonus, fireAspectSeconds } from './enchantmentEffects.js';
import { enchantLevel } from './maceSmash.js';
import { spendDurability } from './durability.js';
import { igniteActor } from './heat.js';
import { advancementEvent } from './advancements.js';
import { knockbackFactor } from './mobEnvironment.js';

/** One game tick: the charge, its contacts and the speeds it is judged by run at Java's 20 a second. */
export const TICK = 0.05;

/** A mob's box, sized as the mob collision and pick code size it (a baby at half, a baby horse at 0.7). */
export function mobBox(manager, mob) {
  const scale = mob.isBaby ? (mob.type === 'squid' || mob.type === 'glow_squid' ? 0.625 : mob.type === 'horse' ? 0.7 : 0.5) : 1;
  const dims = (!mob.width || !mob.height) ? manager?.getMobDimensions?.(mob.type) ?? { width: 0.6, height: 1.8 } : null;
  return entityBox(mob.mesh.position, (mob.width || dims.width) * scale, (mob.height || dims.height) * scale);
}

/**
 * Take a mob off whatever it rides: a chicken or spider (jockeys), a strider, a horse or camel (horsemen and the camel
 * husk's riders), a boat or minecart. The charge's engaged stage "dismounts attacked targets from their mounts".
 * @returns {boolean} whether it was riding
 */
export function dismountRider(target) {
  let was = false;
  const vehicle = target.vehicle;
  if (vehicle) {
    if (vehicle.rider === target) vehicle.rider = null;
    if (vehicle.passenger === target) vehicle.passenger = null;
    target.vehicle = null; target.ridingBoat = null; target.isRiding = false;
    was = true;
  }
  const strider = target.jockeyMount;
  if (strider) {
    if (strider.rider === target) strider.rider = null;
    target.jockeyMount = null;
    was = true;
  }
  const mount = target.mount;
  if (mount) {
    if (mount.rider === target) mount.rider = null;
    if (Array.isArray(mount.riders)) mount.riders = mount.riders.filter((r) => r !== target);
    mount.riderCount = Array.isArray(mount.riders) ? mount.riders.length : mount.rider ? 1 : 0;
    if (mount.riderCount === 0 && mount.isJockey) mount.isJockey = false;
    // The horseman links point both ways through `rider` (mobs.js): the zombie's `rider` is its horse.
    if (target.rider === mount) target.rider = null;
    target.mount = null;
    was = true;
  }
  return was;
}

/** Knock a mob back from `origin` without hurting it: what a charge's tired stage does when it is too slow to hurt. */
export function knockMob(mob, origin) {
  const p = mob.mesh.position;
  let dx = p.x - origin.x, dz = p.z - origin.z;
  const len = Math.hypot(dx, dz);
  if (len < 1e-3) { dx = 0; dz = 1; } else { dx /= len; dz /= len; }
  // The weights damageMob uses (mobs.js): 1 minus the knockback resistance, a quarter for bosses and fliers.
  const factor = knockbackFactor(mob.type) ?? (mob.isBoss || mob.isFlying ? 0.25 : 1);
  // The mobs' mover scales this vector, so it is of the position's own class (a THREE.Vector3 in the game).
  const push = typeof p.clone === 'function' ? p.clone() : { x: 0, y: 0, z: 0 };
  push.x = dx * 6 * factor; push.y = 0; push.z = dz * 6 * factor;
  mob.knockback = push;
  mob.knockbackConsumed = true;
  if (mob.velocity) mob.velocity.y += 4 * factor;
}

export class SpearController {
  constructor(game) {
    this.game = game;
    this.charging = false;
    this.useTicks = 0;
    this.stage = null;
    this.tickClock = 0;
    this.tickCount = 0;
    /** Tick of the last charge contact with each entity (a mob, or another player's id). */
    this.contacts = new Map();
    /** The mobs this charge has hurt, for "Mob Kabob". */
    this.chargeHits = new Set();
    this.kabobGranted = false;
    /** The player's movement over the last tick, blocks a second: the charge's attacker speed. */
    this.velocity = { x: 0, y: 0, z: 0 };
    this.lastPosition = null;
    /** Each nearby mob's last position and movement, for the closing speed. */
    this.tracks = new Map();
    this.chargeItem = null;
  }

  /** The spear in the main hand, or null. */
  held() {
    const item = this.game.inventory?.getActiveItem?.();
    return item && !item.isBlock && isSpear(item.id) ? item : null;
  }

  isCreative() { return this.game.player?.gamemode === 'creative'; }
  wooden(item) { return spearStats(item?.id)?.sounds === 'spear_wood'; }
  playSound(kind, item) { this.game.sounds?.playSpear?.(kind, this.wooden(item)); }

  /** What a spear can hit: the living mobs (not the one the player rides) and the other players of a shared world. */
  candidates() {
    const out = [];
    const p = this.game.player;
    const ridden = p?.ridingMob ?? this.game.riding ?? null;
    for (const mob of this.game.mobs?.mobs ?? []) {
      if (!mob?.mesh || mob.health <= 0 || mob.dying || mob === ridden || mob.invulnerable) continue;
      out.push({ ref: mob, box: mobBox(this.game.mobs, mob) });
    }
    const sync = this.game.worldSync;
    if (sync?.client?.connected) {
      for (const peer of sync.remotePlayers?.remotePlayers?.values?.() ?? []) {
        if (peer.dead || peer.avatar?.mesh?.visible === false || !peer.currentPos) continue;
        out.push({ ref: { peerId: peer.peerId, peer }, box: entityBox(peer.currentPos, 0.6, peer.isSneaking ? 1.5 : 1.8) });
      }
    }
    return out;
  }

  /** The entities in the spear's reach along the look, nearest first, stopped by the first solid block. */
  targetsAlong(origin, direction) {
    const reach = spearReach({ creative: this.isCreative() });
    const solid = (x, y, z) => Boolean(this.game.player?.isBlockSolid?.(x, y, z));
    const blockDistance = firstSolidDistance(origin, direction, reach.max, solid);
    return spearTargets({ origin, direction, candidates: this.candidates(), min: reach.min, max: reach.max, margin: reach.margin, blockDistance });
  }

  /** A jab's damage to one target: the spear's attack, Strength/Weakness, and the enchantments against that target. */
  jabDamage(item, targetType) {
    const base = ITEMS[item.id]?.attack ?? spearStats(item.id).attackDamage;
    const effect = this.game.player?.attackDamageBonus?.() ?? 0;
    return Math.max(0, base + effect) + attackBonus(item.enchantments, targetType);
  }

  /** Burn the target for Fire Aspect, as a sword's hit does. */
  fireAspect(item, target) {
    const level = enchantLevel(item.enchantments, 'fire_aspect');
    const seconds = level > 0 ? fireAspectSeconds(level) : 0;
    if (seconds > 0) igniteActor(target, seconds);
  }

  /** Wear on the spear (Survival only); a broken spear leaves the hand. */
  wear(item, amount) {
    if (amount <= 0 || this.game.player?.gamemode !== 'survival') return;
    if (spendDurability(item, amount).broke) {
      this.game.inventory?.consumeActiveItem?.(1);
      this.game.ui?.addChatMessage?.(`<span style="color:#ef4444;">Your ${ITEMS[item.id]?.name || item.id} broke.</span>`);
      this.game.sounds?.playBreak?.('wood');
      this.game.ui?.updateHotbar?.();
      this.cancel();
    }
  }

  /**
   * The attack button with a spear in hand: a jab, which always takes the click (a spear breaks no blocks: "a jab attack
   * is performed even if the player is looking at a block"). Before a full attack charge it does nothing at all.
   * @returns {boolean} true when a spear was held (the click is used up)
   */
  jab() {
    const item = this.held();
    if (!item) return false;
    const p = this.game.player;
    if (!jabReady(p.secondsSinceSwing ?? Infinity, item.id)) return true;
    const charge = attackCharge(p.secondsSinceSwing ?? Infinity, item.id);
    const { origin, direction } = this.game.getInteractionRay();
    const targets = this.targetsAlong(origin, direction);
    p.secondsSinceSwing = 0;
    p.lastAttackCritical = false;
    p.lastAttackCharge = charge;
    this.game.heldItemRenderer?.stab?.(jabCooldownTicks(item.id) * TICK);
    this.playSound('attack', item);
    let hits = 0;
    for (const { ref } of targets) {
      if (ref.peerId !== undefined) {
        const knockbackLevel = enchantLevel(item.enchantments, 'knockback');
        const fireAspect = enchantLevel(item.enchantments, 'fire_aspect');
        if (this.game.worldSync?.attackRemotePlayer?.(ref.peerId, this.jabDamage(item, 'player'), { isCritical: false, isSprint: false, weapon: item.id, knockbackLevel, fireAspect })) hits++;
        continue;
      }
      const landed = this.game.mobs.damageMob(ref, this.jabDamage(item, ref.type), p.position, false, p);
      if (landed === false) continue;
      hits++;
      this.fireAspect(item, ref);
    }
    if (hits > 0) {
      this.playSound('hit', item);
      // Exhaustion for the attack, and "Hitting a mob with a jab attack counts as 1 use" (afterMeleeHit, toolWear.js).
      if (this.game.afterMeleeHit) this.game.afterMeleeHit(item);
      else { p.addExhaustion?.(0.1); this.wear(item, SPEAR_WEAR.jabHit); }
    }
    this.lunge(item, direction);
    return true;
  }

  /** Lunge, after every jab (not only one that hits): the push, its hunger and its 1 durability. */
  lunge(item, look) {
    const p = this.game.player;
    const effect = lungeEffect({
      level: enchantLevel(item.enchantments, 'lunge'), look, riding: Boolean(p.ridingMob || this.game.riding),
      gliding: Boolean(p.elytraFlight || p.isGliding), inWater: Boolean(p.inWater), food: p.hunger ?? 20, creative: this.isCreative(),
    });
    if (!effect) return null;
    p.velocity.x += effect.impulse.x;
    p.velocity.z += effect.impulse.z;
    // The push is moved with Java's drag (player.js movePvpKnockback): a short slide on the ground, further in the air.
    p.pvpKnockbackActive = true;
    p.pvpKnockbackAccumulator = 0;
    p.pvpKnockbackGrounded = p.onGround;
    if (effect.exhaustion) p.addExhaustion?.(effect.exhaustion);
    this.playSound('lunge', item);
    this.wear(item, effect.durability);
    return effect;
  }

  /**
   * Hold use: lower the spear into a charge. A spear in the main hand only.
   * @returns {boolean} whether a charge started
   */
  startCharge() {
    const item = this.held();
    if (!item || this.game.player?.gamemode === 'spectator') return false;
    this.charging = true;
    this.chargeItem = item;
    this.useTicks = 0;
    this.stage = 'raising';
    this.contacts.clear();
    this.chargeHits.clear();
    this.kabobGranted = false;
    this.playSound('use', item);
    return true;
  }

  /** Let go of use: the charge ends ("A charge attack can be canceled at any time, regardless of the stage"). */
  release() { this.cancel(); }

  cancel() {
    this.charging = false;
    this.chargeItem = null;
    this.stage = null;
    this.useTicks = 0;
  }

  /** Every frame: the speeds, the charge's ticks, and the held spear's pose. */
  update(dt) {
    if (this.charging && (this.held() !== this.chargeItem || this.game.ui?.isModalOpen?.())) this.cancel();
    this.tickClock += Math.max(0, Math.min(0.25, dt));
    while (this.tickClock >= TICK - 1e-9) {
      this.tickClock -= TICK;
      this.tick();
    }
    const item = this.chargeItem;
    this.game.heldItemRenderer?.setSpearCharge?.(this.charging ? this.stage : null, item ? this.useTicks / Math.max(1, spearStats(item.id).delayTicks) : 0);
  }

  /** The movement of the player and of the mobs near it over the last tick. */
  sampleSpeeds() {
    const pos = this.game.player?.position;
    if (pos) {
      if (this.lastPosition) {
        this.velocity = { x: (pos.x - this.lastPosition.x) / TICK, y: (pos.y - this.lastPosition.y) / TICK, z: (pos.z - this.lastPosition.z) / TICK };
      }
      this.lastPosition = { x: pos.x, y: pos.y, z: pos.z };
    }
    const seen = new Set();
    for (const mob of this.game.mobs?.mobs ?? []) {
      const m = mob?.mesh?.position;
      if (!m || !pos || Math.abs(m.x - pos.x) > 16 || Math.abs(m.z - pos.z) > 16) continue;
      seen.add(mob);
      const last = this.tracks.get(mob);
      const velocity = last ? { x: (m.x - last.x) / TICK, y: (m.y - last.y) / TICK, z: (m.z - last.z) / TICK } : { x: 0, y: 0, z: 0 };
      this.tracks.set(mob, { x: m.x, y: m.y, z: m.z, velocity });
    }
    for (const mob of this.tracks.keys()) if (!seen.has(mob)) this.tracks.delete(mob);
  }

  /** A target's movement over the last tick (another player's from its last two positions, when known). */
  targetVelocity(ref) {
    if (ref.peerId !== undefined) return ref.peer?.velocity ?? { x: 0, y: 0, z: 0 };
    return this.tracks.get(ref)?.velocity ?? { x: 0, y: 0, z: 0 };
  }

  tick() {
    this.tickCount++;
    this.sampleSpeeds();
    if (!this.charging) return;
    const item = this.chargeItem;
    this.useTicks++;
    this.stage = chargeStage(item.id, this.useTicks);
    if (this.stage === 'raising' || this.stage === 'spent') return;
    const { origin, direction } = this.game.getInteractionRay();
    const p = this.game.player;
    for (const { ref } of this.targetsAlong(origin, direction)) {
      const key = ref.peerId !== undefined ? `peer:${ref.peerId}` : ref;
      // Java: the 10-tick delay starts "when in range of an entity even if that entity has not yet been hit".
      if (!contactReady(this.contacts.get(key), this.tickCount)) continue;
      this.contacts.set(key, this.tickCount);
      const { attackerSpeed, relativeSpeed } = closingSpeeds(direction, this.velocity, this.targetVelocity(ref));
      const contact = chargeContact({ itemId: item.id, useTicks: this.useTicks, attackerSpeed, relativeSpeed, isPlayer: true, baseDamage: 1 });
      if (!contact) continue;
      this.applyContact(item, ref, contact);
      // The spear may have broken on this contact.
      if (!this.charging) return;
    }
    if (this.chargeHits.size >= 5 && !this.kabobGranted) {
      this.kabobGranted = true;
      advancementEvent('spear_charge_hits', { count: this.chargeHits.size });
    }
  }

  /**
   * One charge contact: damage (the fist's 1 + the closing speed times the tier's multiplier, plus the weapon's
   * enchantments; not Strength or Weakness), knockback, a dismount. "Hitting a mob while charging counts as 1 use".
   */
  applyContact(item, ref, contact) {
    const p = this.game.player;
    if (ref.peerId !== undefined) {
      if (contact.damage) {
        const amount = contact.amount + attackBonus(item.enchantments, 'player');
        if (this.game.worldSync?.attackRemotePlayer?.(ref.peerId, amount, { weapon: item.id, knockbackLevel: enchantLevel(item.enchantments, 'knockback') })) this.playSound('hit', item);
      }
      return;
    }
    if (contact.dismount) dismountRider(ref);
    if (contact.damage) {
      const amount = contact.amount + attackBonus(item.enchantments, ref.type);
      const landed = this.game.mobs.damageMob(ref, amount, contact.knockback ? p.position : null, false, p);
      if (landed === false) return;
      this.chargeHits.add(ref);
      this.fireAspect(item, ref);
      this.playSound('hit', item);
      if (this.game.afterMeleeHit) this.game.afterMeleeHit(item);
      else { p.addExhaustion?.(0.1); this.wear(item, SPEAR_WEAR.chargeHit); }
    } else if (contact.knockback) {
      knockMob(ref, p.position);
    }
  }
}
