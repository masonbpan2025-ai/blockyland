// The crossbow (https://minecraft.wiki/w/Crossbow): hold use to load it, which takes one arrow; it stays loaded, in any
// slot and in a saved world, until use is pressed again and it shoots. What is loaded is kept on the item (`charged`).
import * as THREE from 'three';
import { canShoot } from './bow.js';
import { BLOCKS, BLOCK_DEFS } from './blocks.js';
import { crossbowAmmo, isArrow, loadSeconds, shotWear } from './crossbowRules.js';
import { enchantLevel } from './maceSmash.js';
import { spendDurability } from './durability.js';
import { tippedArrowEffect } from './tippedArrows.js';
import { throwSnowball } from './netherCombat.js';
import { EndItemController } from './endItems.js';
import { WindChargeSystem, WIND_CHARGE } from './windCharge.js';
import { isSplashPotion, throwSplashPotion } from './splashPotion.js';
import { isLingeringPotion } from './lingeringPotion.js';
import { POTION_DATA } from './brewing.js';
import { igniteActor } from './heat.js';

/** Java: use held on after a shot begins to load again 4 ticks later. */
export const RELOAD_WAIT = 0.2;
/** The bow's full 30 blocks a second, by Java's 3.15 to 3; what is thrown flies half as fast again as from the hand. */
export const ARROW_SPEED = 31.5;
const FASTER = 1.5;
/** Multishot's outer two shots, to each side. */
export const MULTISHOT_ANGLE = 10 * Math.PI / 180;

/** "7 to 11". */
export const crossbowDamage = (random = Math.random) => 7 + Math.min(4, Math.floor(random() * 5));

/**
 * A rocket flies straight at 32 blocks a second and bursts on what it meets, or after 32 to 49.6 blocks (one gunpowder,
 * as this game's are made). Its burst hurts within 5 blocks, less further off. This game has no firework stars to add,
 * and every rocket bursts in colours, so each counts as having one star: 6 damage.
 */
export const ROCKET = Object.freeze({ speed: 32, seconds: [1, 1.55], radius: 5, damage: 6 });
export const rocketDamage = (distance) => (distance >= ROCKET.radius ? 0 : ROCKET.damage * Math.sqrt((ROCKET.radius - distance) / ROCKET.radius));

const solidAt = (world, p) => {
  const def = BLOCK_DEFS[world.getVoxel(Math.floor(p.x), Math.floor(p.y), Math.floor(p.z))];
  return Boolean(def && def.solid !== false && !def.plant);
};
const flightOf = (id) => (id === 'firework_rocket' ? { speed: ROCKET.speed, gravity: 0, color: 0xe23b3b }
  : id === 'fire_charge' ? { speed: 30, gravity: 0, color: 0xf97316 }
    : { speed: 30, gravity: 12, color: id === 'experience_bottle' ? 0xa3e635 : parseInt((potionColor(id) ?? '#508cdd').slice(1), 16) });
const potionColor = (id) => POTION_DATA[String(id).replace(/^(splash|lingering)_/, '')]?.color;

/** The middle direction, and with Multishot one 10 degrees to each side of it. */
export function shotDirections(direction, multishot) {
  if (!multishot) return [direction.clone()];
  const right = new THREE.Vector3().crossVectors(direction, new THREE.Vector3(0, 1, 0));
  if (right.lengthSq() < 1e-6) right.set(1, 0, 0);
  const up = right.normalize().cross(direction).normalize();
  return [0, -MULTISHOT_ANGLE, MULTISHOT_ANGLE].map((angle) => direction.clone().applyAxisAngle(up, angle));
}

export class CrossbowController {
  constructor(game, { random = Math.random, canUse = () => canShoot(game) } = {}) {
    this.game = game;
    this.random = random;
    this.canUse = canUse;
    this.shots = []; // rockets, potions, bottles and fire charges in flight
    this.held = false; // the use button is down
    this.cancel();
  }

  get creative() { return this.game.player.gamemode === 'creative'; }
  active() { const item = this.game.inventory.getActiveItem(); return item && !item.isBlock && item.id === 'crossbow' ? item : null; }

  /** Use pressed: a loaded crossbow shoots, an empty one begins to load. True when a crossbow is held. */
  start() {
    const item = this.active();
    if (!item) return false;
    if (!this.canUse()) return true;
    this.held = true;
    if (item.charged) { this.shoot(item); this.wait = RELOAD_WAIT; } else this.begin();
    return true;
  }

  begin() {
    const item = this.active();
    if (!item || item.charged || (!this.creative && !crossbowAmmo(this.game.inventory))) return;
    this.item = item;
    this.slot = this.game.inventory.activeSlot;
    this.time = 0;
    this.loading = true;
  }

  /** Use let go: loading that is not done is lost, and no arrow with it. */
  release() { this.held = false; this.cancel(); }

  cancel() {
    this.loading = false;
    this.time = this.wait = 0;
    this.item = null;
    if (this.game.player) this.game.player.crossbowDraw = 0;
  }

  update(dt) {
    if (this.wait > 0) {
      this.wait -= dt;
      if (this.wait <= 0 && this.held && this.canUse()) this.begin();
    }
    if (!this.loading) return;
    const g = this.game;
    if (!this.canUse() || this.active() !== this.item || g.inventory.activeSlot !== this.slot) { this.cancel(); return; }
    this.time += Math.max(0, dt);
    const drawn = this.time / loadSeconds(enchantLevel(this.item.enchantments, 'quick_charge'));
    g.player.crossbowDraw = Math.min(1, drawn);
    if (drawn >= 1 - 1e-6) this.load();
  }

  /** Loaded: one of the ammunition is used up now, not when it is shot. Creative uses none, and needs none. */
  load() {
    const g = this.game, { item } = this, ammo = crossbowAmmo(g.inventory);
    this.cancel();
    if (!ammo && !this.creative) return;
    item.charged = ammo ? { ...ammo, count: 1 } : { id: 'arrow', isBlock: false, count: 1 };
    if (!this.creative) {
      ammo.count--;
      if (ammo.count <= 0) {
        if (g.inventory.offhand === ammo) g.inventory.offhand = null;
        for (const slots of [g.inventory.hotbar, g.inventory.storage]) { const i = slots?.indexOf(ammo) ?? -1; if (i >= 0) slots[i] = null; }
      }
    }
    g.sounds?.playClick?.();
    g.ui?.updateHotbar?.();
  }

  shoot(item) {
    const g = this.game, p = g.player, load = item.charged;
    item.charged = null;
    const origin = p.position.clone().add(new THREE.Vector3(0, p.eyeHeight ?? 1.62, 0));
    const directions = shotDirections(g.camera.getWorldDirection(new THREE.Vector3()).normalize(), enchantLevel(item.enchantments, 'multishot') > 0);
    // Only the middle one of three is the one loaded: the others cannot be picked up again.
    directions.forEach((direction, i) => this.launch(load, origin, direction, { pickup: i === 0 && !this.creative, pierce: enchantLevel(item.enchantments, 'piercing') }));
    if (!this.creative && spendDurability(item, shotWear(load.id, directions.length), this.random).broke) g.inventory.consumeActiveItem?.(1);
    g.heldItemRenderer?.recoil?.();
    g.ui?.updateHotbar?.();
  }

  launch(load, origin, direction, { pickup, pierce }) {
    const g = this.game, { id } = load;
    if (isArrow(id)) {
      return g.mobs.spawnArrow(origin, direction, 'player', { spectral: id === 'spectral_arrow', effect: tippedArrowEffect(id), arrowItem: id, speed: ARROW_SPEED, damage: crossbowDamage(this.random), pierce, pickup });
    }
    if (id === 'trident') {
      const arrow = g.mobs.spawnArrow(origin, direction, 'player', { arrowItem: load, speed: ARROW_SPEED, damage: 8, pickup });
      const look = g.entities?.itemVisuals?.create?.('trident', false, 0.9);
      if (arrow?.mesh && look) {
        // The picture's prongs are at its upper left: turned to point the way it flies.
        for (const part of arrow.mesh.children) part.visible = false;
        look.rotation.set(Math.PI / 2, 0, -Math.PI / 4);
        look.position.z = -0.4;
        arrow.mesh.add(look);
      }
      return arrow;
    }
    g.sounds?.playBowShoot?.();
    if (id === 'snowball') return throwSnowball(g, direction, 22 * FASTER);
    if (id === 'egg') return g.mobs.animalBehaviors.throwEgg(g.player, direction, 22 * FASTER);
    if (id === 'ender_pearl') return (g.endItems ??= new EndItemController(g)).throwPearl(direction, 30 * FASTER);
    if (id === 'wind_charge') {
      const charge = (g.windCharges ??= new WindChargeSystem(g)).launch({ origin, direction, owner: g.player, speed: WIND_CHARGE.speed * FASTER });
      g.worldSync?.shareShot?.('wind_charge', charge.position, charge.velocity);
      return charge;
    }
    return this.fly(id, origin, direction);
  }

  /** What bursts, breaks or burns where it lands, flown here. */
  fly(id, origin, direction) {
    const { speed, gravity, color } = flightOf(id);
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, id === 'firework_rocket' ? 0.4 : 0.2), new THREE.MeshLambertMaterial({ color, emissive: color, emissiveIntensity: 0.4 }));
    mesh.position.copy(origin);
    const [least, most] = ROCKET.seconds;
    const shot = { id, mesh, gravity, velocity: direction.clone().multiplyScalar(speed), life: id === 'firework_rocket' ? least + this.random() * (most - least) : 10 };
    mesh.lookAt(origin.clone().add(shot.velocity));
    this.scene()?.add(mesh);
    if (id === 'firework_rocket') this.game.sounds?.playFireworkLaunch?.();
    this.shots.push(shot);
    return shot;
  }

  scene() { return this.game.scene ?? this.game.mobs?.scene; }

  updateShots(dt) {
    for (const shot of [...this.shots]) {
      const steps = Math.max(1, Math.ceil(shot.velocity.length() * dt / 0.1)), step = dt / steps;
      for (let i = 0; i < steps; i++) {
        shot.life -= step;
        shot.velocity.y -= shot.gravity * step;
        const from = shot.mesh.position.clone(), next = from.clone().addScaledVector(shot.velocity, step);
        const wall = solidAt(this.game.world, next), mob = wall ? null : this.mobAt(next);
        const spent = shot.life <= 0;
        // Another player in a shared world: the host judges a rocket's or fire charge's hit as it does an arrow's.
        const damage = shot.id === 'firework_rocket' ? ROCKET.damage : 5;
        const peer = !wall && !mob && ['firework_rocket', 'fire_charge'].includes(shot.id)
          && this.game.worldSync?.projectileHit?.(from, next, { kind: 'arrow', damage, flame: shot.id === 'fire_charge' });
        if (!wall) shot.mesh.position.copy(next);
        if (!wall && !mob && !peer && !spent) continue;
        this.remove(shot);
        if (!(spent && !wall && !mob) || shot.id === 'firework_rocket') this.land(shot, from, { mob });
        break;
      }
    }
  }

  mobAt(p) {
    const m = this.game.mobs;
    return m?.mobs?.find((mob) => {
      if (!(mob.health > 0) || mob.dying || !mob.mesh) return false;
      const size = m.getMobDimensions?.(mob.type) ?? {}, at = mob.mesh.position;
      const half = (mob.width ?? size.width ?? 0.6) / 2 + 0.12;
      return Math.abs(p.x - at.x) < half && Math.abs(p.z - at.z) < half && p.y >= at.y && p.y <= at.y + (mob.height ?? size.height ?? 1.8);
    }) ?? null;
  }

  /** What a shot does where it stops: `at` is the last place in the open. */
  land(shot, at, { mob = null } = {}) {
    const g = this.game, { id } = shot, { player } = g;
    if (id === 'firework_rocket') {
      g.entities?.burstFirework?.(at);
      g.worldSync?.shareShot?.('firework', at, null, { top: at.y + 0.5 });
      for (const target of [...(g.mobs?.mobs ?? [])]) {
        if (!(target.health > 0) || target.dying || !target.mesh) continue;
        const height = target.height ?? g.mobs.getMobDimensions?.(target.type)?.height ?? 1.8;
        const damage = target === mob ? ROCKET.damage : this.burstOn(at, target.mesh.position, height);
        if (damage > 0) g.mobs.damageMob(target, damage, at.clone(), false, player);
      }
      const own = player.isDead ? 0 : this.burstOn(at, player.position, player.height ?? 1.8);
      if (own > 0) player.takeDamage?.(own, at.clone(), 'firework');
    } else if (id === 'fire_charge') {
      if (mob) { g.mobs.damageMob(mob, 5, at.clone(), false, player); igniteActor(mob, 5); return; }
      const [x, y, z] = [at.x, at.y, at.z].map(Math.floor);
      if (g.world.getVoxel(x, y, z) === BLOCKS.AIR) { g.world.setVoxel(x, y, z, BLOCKS.FIRE); g.refreshDirtyChunks?.(); }
    } else if (id === 'experience_bottle') {
      g.entities?.spawnXpOrbs?.(at, 3 + Math.floor(this.random() * 9));
      g.worldSync?.shareShot?.(id, at);
    } else {
      if (isLingeringPotion(id)) { g.lingeringClouds?.throw(at.clone(), id); g.worldSync?.shareShot?.('lingering_potion', at, null, { item: id }); }
      else if (isSplashPotion(id)) { throwSplashPotion(g, at, id); g.worldSync?.shareShot?.('splash_potion', at, null, { item: id }); }
      g.mobs?.spawnParticleBurst?.(at, flightOf(id).color, 16);
      g.sounds?.playPotionSplash?.();
    }
  }

  /** What a rocket bursting at `at` does to a body standing at `feet`: nothing through a wall. */
  burstOn(at, feet, height) {
    const nearest = new THREE.Vector3(feet.x, Math.max(feet.y, Math.min(feet.y + height, at.y)), feet.z);
    const middle = new THREE.Vector3(feet.x, feet.y + height / 2, feet.z), way = middle.clone().sub(at), length = way.length();
    for (let d = 0.2; d < length; d += 0.2) if (solidAt(this.game.world, at.clone().addScaledVector(way, d / length))) return 0;
    return rocketDamage(nearest.distanceTo(at));
  }

  remove(shot) {
    shot.mesh.removeFromParent();
    shot.mesh.geometry.dispose();
    shot.mesh.material.dispose();
    this.shots.splice(this.shots.indexOf(shot), 1);
  }

  /** Another dimension or world: nothing in flight comes along. */
  clearShots() { for (const shot of [...this.shots]) this.remove(shot); }
}
