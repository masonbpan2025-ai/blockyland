// The Player Inspector's live stage: the game's own Player moved by its own update (player.js) on a flat grass floor --
// walking, crouching, jumping, falling, hurt by the game's own arrows and by other players, under real status effects --
// as a script says. Nobody plays it: the keys come from the script alone, and the keyboard and mouse never reach it.
//
// DOM-free, so the cases that use it (shieldScenarios.js, playerEffectScenarios.js, firstPersonScenarios.js) run the
// same in Node and on the page.
import * as THREE from 'three';
import { BLOCKS, BLOCK_DEFS } from './blocks.js';
import { showcasePlayer, stageView, armourSet, PATH_RADIUS } from './playerShowcase.js';
import { spawnArrow, updateArrows, removeArrow } from './arrows.js';
import { effectLabel } from './effectHud.js';
import { BOW_CYCLE, bowCycle } from './bowLook.js';
import { bowPower } from './bow.js';
import { CrossbowController } from './crossbow.js';
import { drinkPotion } from './potionUse.js';
import { potionDataFor } from './brewing.js';
import { updatePlayerBurning, ignitePlayer, extinguish } from './playerBurning.js';
import { ITEMS } from './blocks.js';
import { finishFoodUse } from './foodUse.js';
import { BITE_CRUMBS, LAST_CRUMBS, bitesBetween, consumeSeconds, isDrink } from './eatMotion.js';
import { FoodCrumbs } from './foodCrumbs.js';
import { modeRules } from './gameModeRules.js';
import { breakTimeSeconds } from './miningRules.js';
import { miningSpeedMultiplier } from './statusEffects.js';
import { underwaterMiningMultiplier } from './waterRules.js';
import { attackCharge, scaleBaseDamage } from './attackCooldown.js';
import { classifyAttack } from './pvpCombat.js';
import { MobManager } from './mobs.js';
import { RaidManager } from './raids.js';
import { omenInVillage, omenExpired } from './omens.js';
import { TrialSpawners, trialValues } from './trialSpawner.js';
import { OminousDrops, launchDown } from './ominousTrial.js';
import { LingeringClouds } from './lingeringPotion.js';
import { WindChargeSystem } from './windCharge.js';
import { cactusBreaks } from './cactus.js';
import { placementCell, isSolid } from './replaceBlocks.js';
import { bindPlayerEffects } from './mobEffects.js';
import { HERO_GIFTS } from './villagerLife.js';

/** The player's views in the order the page's P goes through them, as F5 does in the game (player.js setupInputs). */
export const PERSPECTIVES = ['First person', 'Third person, from behind', 'Third person, from in front'];
/** The view P changes to; from the page's own free camera (null), the first person. */
export const nextPerspective = (perspective) => (perspective === null || perspective === undefined ? 0 : (perspective + 1) % PERSPECTIVES.length);

const tidy = (n) => String(Math.round(n * 10) / 10);
/** What can be compared: its name, and how it reads on a stage. */
export const MEASURES = {
  speed: ['Speed', (s) => `${(s.player.ridingMob ? Math.hypot(s.player.ridingMob.velocity.x, s.player.ridingMob.velocity.z) : s.player.isSwimming ? s.player.velocity.length() : Math.hypot(s.player.velocity.x, s.player.velocity.z)).toFixed(2)} blocks/s`],
  distance: ['Distance', (s) => `${s.travelled.toFixed(1)} blocks`],
  height: ['Height', (s) => `${Math.max(0, s.player.position.y).toFixed(2)} blocks`],
  peak: ['Highest', (s) => `${s.peak.toFixed(2)} blocks`],
  health: ['Health', (s) => `${tidy(s.player.health)} of ${s.player.maxHealth}${s.player.absorption ? ` + ${tidy(s.player.absorption)} golden` : ''}`],
  hunger: ['Hunger', (s) => `${tidy(s.player.hunger)} of 20`],
  breath: ['Air left', (s) => `${Math.ceil(s.player.breath)} s`],
  mined: ['Blocks broken', (s) => String(s.mined)],
  dealt: ['Damage dealt', (s) => `${tidy(s.dealt)} in ${s.hits} ${s.hits === 1 ? 'hit' : 'hits'}`],
  items: ['Potions left', (s) => String(s.player.inventory.getActiveItem()?.id.startsWith('potion') ? s.player.inventory.getActiveItem().count : 0)],
  drops: ['Items dropped', (s) => String(s.drops.length)],
  arrows: ['Arrows left', (s) => String(s.crossbow?.game.inventory.hotbar[0]?.count ?? 0)],
  omen: ['The raid', (s) => (s.raid ? `here: ${s.raid.raidMobs.length} pillagers, ${s.raid.maxWaves} waves` : s.player.hasStatusEffect('raid_omen') ? `in ${Math.ceil(s.player.statusEffects.get('raid_omen').duration)} s` : s.player.hasStatusEffect('bad_omen') ? 'not yet' : 'called off')],
  trial: ['The trial', (s) => { const t = s.trialState(); return t ? `${t.ominous ? 'ominous' : 'ordinary'}: ${t.made} of ${trialValues(s.live.trial.mob, 'normal', t.ominous).total} mobs so far` : 'not begun'; }],
  mode: ['Game mode', (s) => `${s.live.hardcore && s.player.gamemode === 'survival' ? 'hardcore' : s.player.gamemode}`],
};
const DT = 1 / 60;
const WALK_UP = 1.2; // seconds a visitor takes to come, and to go

/**
 * A view's `live` part says what happens:
 *   loop      seconds, after which it starts again (none: it goes on)
 *   keys      (t) => the keys held down: { KeyW, ShiftLeft, ControlLeft, Space }
 *   circle    walk round the stage instead of straight on, `radius` blocks from its middle
 *   ride      a mob, tamed and saddled, that the player sits on and steers with those keys
 *   effects   [[effect, level, seconds?], ...]
 *   apply     [[second, effect, level], ...]: effects given on the way
 *   drink     [[second, potion], ...]: potions drunk
 *   health, hunger, saturation, height (blocks above the floor), water (its depth), fire
 *   arrows    { at: [seconds, ...], damage }: another player shoots, at the chest from in front
 *   axe       the second at which another player, come up from in front, strikes with an axe
 *   attack    the player swings what it holds
 *   strikes   [second, ...]: the player swings at these moments instead
 *   target    a mob to hit, two blocks ahead: its type
 *   targetAt  where it stands instead (z)
 *   shoot     with a bow drawn: the arrows fly
 *   mobs      [{ type, x, z, frozen, options }]: others that are there
 *   mine      a block to break ahead, again and again: its id
 *   eat       the second at which the player starts to eat what it holds
 *   mode, hardcore, difficulty: the game mode ('survival' unless said) and the world's
 *   fly       the second at which Space is tapped twice
 *   respawn   the second at which a dead player presses Respawn
 *   start     [x, z] where the player starts, when not in the middle
 *   blocks    [[x, y, z, id], ...] on the stage
 *   gift      the second at which the villager there throws a present
 *   village   the omens work as in the game: a villager near turns Bad Omen into Raid Omen, and that into a raid
 *   milk      the second at which the player drinks milk, which ends every effect
 *   trial     { mob, at: [x, y, z] }: a trial spawner of that mob, at work; its mobs stand still
 *   place     { at: second, on: [x, y, z] }: what is in the hand is placed on the top of that block
 *   oneShot   a shulker's first hit is its last: the rest is what that one does
 *   lucky     every chance comes true (Infested's one in ten)
 * With `once` set, a stage stops at the end (`done`) instead of starting again.
 */
export class LiveStage {
  constructor({ scene = new THREE.Scene(), sounds = null } = {}) {
    this.group = new THREE.Group();
    scene.add(this.group);
    const silent = new Proxy({}, { get: () => () => {} });
    this.blocks = new Map(); // "x,y,z" -> id: what stands on the grass
    const at = (x, y, z) => `${Math.floor(x)},${Math.floor(y)},${Math.floor(z)}`;
    this.world = {
      water: 0, dimension: 'overworld',
      getVoxel: (x, y, z) => this.blocks.get(at(x, y, z)) ?? (y < 0 ? BLOCKS.GRASS_BLOCK : y < this.world.water ? BLOCKS.WATER : BLOCKS.AIR),
      setVoxel: (x, y, z, id) => { if (id === BLOCKS.AIR) this.blocks.delete(at(x, y, z)); else this.blocks.set(at(x, y, z), id); },
      getWaterLevel: (x, y, z) => (this.world.getVoxel(x, y, z) === BLOCKS.WATER ? 8 : 0), getLavaLevel: () => 0,
      getHeightAt: () => 0, getBiome: () => 'plains',
    };
    this.silent = sounds ?? silent;
    this.once = this.done = false;
    this.drops = [];
    this.player = showcasePlayer({ sounds: sounds ?? silent });
    this.player.world = this.world;
    this.player.game = { entities: { itemVisuals: null, droppedItems: [], spawnDeathParticles() {}, spawnEndermanParticles() {}, spawnFireParticles() {}, spawnFireworkRocket() {}, burstFirework() {}, spawnXpOrbs() {}, spawnXpOrb() {}, spawnParticles() {}, spawnDroppedItem: (position, id, isBlock, count = 1) => { this.drops.push({ id, isBlock, count }); return null; } }, settings: {}, difficulty: 'normal' };
    this.player.setGameMode('survival');
    this.player.onEffectExpired = (effect, data) => this.expired(effect, data);
    bindPlayerEffects(this.player, () => (['infested', 'oozing', 'weaving', 'wind_charged'].some((id) => this.player.statusEffects.has(id)) ? this.mobs() : null), () => (this.live?.lucky ? 0.05 : Math.random()));
    // What a player's death leaves behind, told and, for the gust of wind, shown.
    const atDeath = this.player.onEffectDeath;
    this.player.onEffectDeath = () => {
      const left = atDeath();
      if (left?.burst) { this.bursts++; this.gust.position.copy(this.player.position).setY(0.9); this.gust.scale.setScalar(0.2); this.gust.visible = true; }
      const what = [left?.slimes ? `${left.slimes} slimes` : '', left?.cobwebs.length ? `${left.cobwebs.length} cobwebs` : '', left?.burst ? 'a gust of wind' : ''].filter(Boolean).join(', ');
      if (what) this.said = `Dead, and leaves ${what}`;
      return left;
    };
    this.gust = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true }));
    this.gust.visible = false;
    this.crumbs = new FoodCrumbs(this.group, () => this.player.game.entities.itemVisuals, this.world);
    this.ownCamera = this.player.camera;
    this.arrows = { arrows: [], mobs: [], scene: this.group, sounds: sounds ?? silent, world: this.world, game: null };
    this.others = { axe: showcasePlayer(), archer: showcasePlayer() };
    this.group.add(this.gust, this.player.model, this.others.axe.model, this.others.archer.model);
    this.begin({});
  }

  /** The item pictures, once the page has them. */
  setVisuals(itemVisuals) { for (const p of Object.values(this.others)) p.game = { entities: { itemVisuals } }; this.player.game.entities.itemVisuals = itemVisuals; }

  /** The game's own mobs, for the views that have some. */
  mobs() {
    if (!this.mobManager) {
      const { player } = this;
      this.mobManager = new MobManager(this.group, this.world, this.silent, player.game.entities);
      this.mobManager.game = { player, inventory: player.inventory, entities: player.game.entities, difficulty: 'normal', weather: { weatherType: 'clear' }, isDaytime: false, mechanisms: { isFeatureEnabled: () => false } };
    }
    return this.mobManager;
  }

  addMob({ type, x = 0, z = -2, frozen = true, options = {} }) {
    const mob = this.mobs().spawnMob(type, x, 0, z, options);
    if (mob) { mob.frozen = frozen; mob.yaw = Math.atan2(this.player.position.x - x, this.player.position.z - z); mob.mesh.rotation.y = mob.standsYaw = mob.yaw; if (frozen) mob.stands = mob.mesh.position.clone(); }
    return mob;
  }

  begin(view) {
    this.view = view;
    this.live = view.live ?? {};
    this.t = 0;
    this.said = '';
    this.deadFor = 0;
    this.blocked = 0;
    this.hits = 0;
    this.done = false;
    this.mined = this.dealt = this.eaten = this.travelled = 0;
    this.drops.length = 0;
    this.target = this.raid = null;
    this.placed = false;
    this.bursts = 0;
    this.shot = false;
    this.gust.visible = false;
    this.peak = 0;
    this.landed = 0;
    for (const arrow of [...this.arrows.arrows]) removeArrow(this.arrows, arrow);
    const p = this.player, { live } = this;
    this.world.water = live.water ?? 0;
    this.blocks.clear();
    this.setTrial(live.trial);
    for (const [x, y, z, id] of live.blocks ?? []) this.world.setVoxel(x, y, z, id);
    if (p.ridingMob) this.mobManager?.animalBehaviors.dismount(p);
    p.ridingMob = null;
    this.crumbs.clear();
    this.radius = live.radius ?? PATH_RADIUS;
    this.mobManager?.clearMobs();
    p.game.settings = { hardcore: Boolean(live.hardcore) };
    p.game.difficulty = live.hardcore ? 'hard' : live.difficulty ?? 'normal';
    p.setGameMode(live.mode ?? 'survival');
    p.lastSpacePress = -1e9;
    p.deathDropsDone = false;
    p.breath = 15;
    p.drownTimer = 0;
    p.secondsSinceSwing = undefined;
    p.isSwimming = false;
    p.botControls = {};
    p.isDead = false;
    p.hurtTime = 0;
    p.velocity.set(0, 0, 0);
    p.position.set(live.circle ? this.radius : live.start?.[0] ?? (live.mine ? 0.5 : 0), live.height ?? 0, live.circle ? 0 : live.start?.[1] ?? 0);
    p.yaw = live.circle ? Math.PI : view.yaw ?? 0;
    p.pitch = view.pitch ?? 0;
    p.onGround = !live.height;
    p.fallDistance = 0;
    p.pvpKnockbackActive = false;
    p.pushVelocity = null;
    p.shieldDisabledTimer = p.invulnerableTimer = p.punchTimer = p.punchCooldown = 0;
    p.isPunching = false;
    extinguish(p);
    p.statusEffects.clear();
    p.absorption = 0;
    p.healthBoost = 0;
    p.maxHealth = 20;
    p.health = live.health ?? 20;
    // Being shot at, a little hungry: a full player heals between the arrows, and the damage would not be plain.
    p.hunger = live.hunger ?? (live.arrows ? 17 : 20);
    p.saturation = live.saturation ?? 5;
    p.exhaustion = 0;
    p._hungerState = null;
    p.ensureHungerState();
    for (const [effect, level, seconds] of live.effects ?? []) p.applyStatusEffect(effect, seconds ?? live.seconds ?? 600, level);
    if (live.fire) ignitePlayer(p);
    this.dress();
    this.poseOthers(0);
    this.mining = live.mine ? { id: live.mine, x: 0, y: 1, z: -2, progress: 0, wait: 0 } : null;
    if (this.mining) this.world.setVoxel(0, 1, -2, live.mine);
    for (const mob of live.mobs ?? []) this.addMob(mob);
    if (live.ride) this.mount(live.ride);
    if (live.target) this.target = this.addMob({ type: live.target, z: live.targetAt ?? -2 });
    this.was = { health: p.health, hunger: p.hunger, breath: p.breath };
    return this;
  }

  /** The player on a tamed and saddled mob. */
  mount(type) {
    const { player: p } = this, mob = this.addMob({ type, x: p.position.x, z: p.position.z, frozen: false });
    mob.isTamed = mob.isSaddled = mob.hasSaddle = true;
    if (mob.saddleMesh) mob.saddleMesh.visible = true;
    mob.movementSpeed = 0.175; // horses differ; this one is a middling one
    mob.yaw = mob.mesh.rotation.y = p.yaw + Math.PI;
    this.mobs().animalBehaviors.mountMob(mob, p);
    this.ride(0);
    this.said = `Riding a ${mob.name?.toLowerCase() ?? type}, tamed and saddled`;
  }

  /** The mount goes where its rider looks, by the keys held: before the rider, who is carried along. */
  ride(dt) {
    const { player: p } = this, { camera } = p, { x, z } = p.position;
    p.keys = { ...p.botControls };
    p.camera = Object.assign(Object.create(camera), { getWorldDirection: (v) => v.set(-Math.sin(p.yaw), 0, -Math.cos(p.yaw)) }); // not the page's, which may look back
    this.mobManager.update(dt, p);
    p.camera = camera;
    if (p.ridingMob) p.position.set(p.ridingMob.mesh.position.x, p.position.y, p.ridingMob.mesh.position.z);
    this.travelled += Math.hypot(p.position.x - x, p.position.z - z);
  }

  /** What the player holds and wears: the view's, kept between steps so a shield's wear is its own. */
  dress() {
    const { view, player: { inventory } } = this;
    const material = view.armour === 'cycle' ? 'iron' : view.armour;
    inventory.activeSlot = 0;
    inventory.hotbar[0] = view.main ? { id: view.main, count: 1 } : null;
    inventory.offhand = view.off ? { id: view.off, count: 1 } : null;
    inventory.armor = material ? armourSet(material, { trim: view.trim ?? null }) : { head: null, chest: null, legs: null, feet: null };
  }

  /** The other players: one that comes up, strikes with an axe and goes, one that stands and shoots. */
  poseOthers(dt) {
    const { axe, archer } = this.others, { live, t } = this;
    axe.model.visible = live.axe !== undefined && t > live.axe - WALK_UP && t < live.axe + 0.5 + WALK_UP;
    if (axe.model.visible) {
      const coming = Math.min(0, t - live.axe + 0.15), going = Math.max(0, t - live.axe - 0.5), away = (going || -coming) / WALK_UP;
      stageView(axe, { main: 'iron_axe' });
      axe.position.set(0.8 + 1.2 * away, 0, -1.4 - 3.4 * away);
      axe.yaw = going ? Math.atan2(-1.2, 3.4) : Math.PI - Math.atan2(0.8, 1.4);
      axe.velocity.set(0, 0, away ? 3.4 / WALK_UP : 0);
      axe.isPunching = t >= live.axe - 0.1 && t < live.axe + 0.15;
      axe.poseBody(dt);
    }
    archer.model.visible = Boolean(live.arrows);
    if (archer.model.visible) {
      stageView(archer, { main: live.arrows.pierce ? 'crossbow' : 'bow' });
      const next = live.arrows.at.find((at) => at >= t);
      archer.bowDraw = next === undefined ? 0 : Math.max(0, 1 - (next - t)); // a second's draw before each shot
      archer.position.set(-0.6, 0, -4.4);
      archer.yaw = Math.PI + Math.atan2(0.6, 4.4);
      archer.poseBody(dt);
    }
  }

  /** `live.crossbow` {use: [[from, to], ...], arrows, offhand}: the game's own crossbow, its use button held at those times. */
  useCrossbow(dt, before) {
    const { player: p, live } = this, plan = live.crossbow;
    if (!plan) { if (this.crossbow) { this.crossbow.clearShots(); this.crossbow = null; } p.crossbowDraw = 0; return; }
    if (!this.crossbow || before === 0) {
      this.crossbow?.clearShots();
      const inventory = { offhand: plan.offhand ? { ...plan.offhand } : null, hotbar: [{ id: 'arrow', isBlock: false, count: plan.arrows ?? 0 }], storage: [], activeSlot: 0, getActiveItem: () => p.inventory.getActiveItem() };
      const camera = { getWorldDirection: (v) => v.set(-Math.sin(p.yaw), 0.03, -Math.cos(p.yaw)).normalize() };
      this.crossbow = new CrossbowController({ player: p, inventory, camera, world: this.world, mobs: this.mobs(), entities: p.game.entities, sounds: this.silent, scene: this.group }, { canUse: () => true });
      const held = p.inventory.getActiveItem();
      if (held) held.charged = null;
    }
    const { crossbow } = this, was = crossbow.active()?.charged;
    const down = plan.use.some(([from, to]) => this.t >= from && this.t < to);
    if (down && !crossbow.held) crossbow.start(); else if (!down && crossbow.held) crossbow.release();
    crossbow.update(dt);
    const is = crossbow.active()?.charged, had = this.target?.health ?? 0;
    if (!was && is) this.said = `Loaded: ${ITEMS[is.id]?.name ?? is.id}`;
    else if (was && !is) this.said = `Shot: ${ITEMS[was.id]?.name ?? was.id}`;
    crossbow.updateShots(dt);
    this.shotHit(had, 'rocket');
  }

  step(dt) {
    for (let left = Math.min(dt, 0.5); left > 1e-6; left -= DT) this.tick(Math.min(DT, left));
    return this.player;
  }

  tick(dt) {
    if (this.done) return;
    this.deadFor = this.player.isDead ? this.deadFor + dt : 0;
    if ((this.live.loop && this.t >= this.live.loop) || (this.deadFor > 2.5 && !this.live.respawn)) {
      if (this.once) { this.done = true; return; }
      this.begin(this.view);
    }
    const { player: p, live } = this, before = this.t, saidBefore = this.said;
    this.t += dt;
    const now = (at) => at > before && at <= this.t;
    // The script's keys, and no others.
    p.controlsDisabled = true;
    p.botControls = { ...(live.keys?.(this.t) ?? {}) };
    if (live.circle) {
      const a = Math.atan2(p.position.z, p.position.x), off = Math.hypot(p.position.x, p.position.z) - this.radius;
      p.yaw = Math.PI - (a + Math.max(-0.5, Math.min(0.5, off)));
    }
    const swings = live.attack && this.t % 0.8 < dt && !(this.target && !(this.target.health > 0)); // until its target is dead
    if (swings) { p.controlsDisabled = false; p.triggerPunch(); p.controlsDisabled = true; } // the script's own punch
    if (live.strikes?.some(now)) { p.punchCooldown = 0; p.controlsDisabled = false; p.triggerPunch(); p.controlsDisabled = true; }
    if (swings || live.strikes?.some(now)) this.strike();
    if (live.fly !== undefined && now(live.fly)) { p.spacePressed(0); p.spacePressed(100); this.said = p.isFlying ? 'Space tapped twice: flying' : 'Space tapped twice: nothing happens'; }
    if (live.respawn !== undefined && p.isDead && now(live.respawn)) {
      p.respawn();
      if (p.gamemode !== 'spectator') p.position.set(0, 0, 0);
      this.said = p.gamemode === 'spectator' ? 'No respawn: only watching from now on' : 'Respawned, with full health and nothing in hand';
    }
    // Eating and drawing a bow slow the player as they do in the game. What `live.eat` starts is eaten for real.
    const food = p.inventory.getActiveItem(), eating = live.eat !== undefined && !this.eaten && this.t >= live.eat && Boolean(food);
    this.eating = live.eat === undefined ? Boolean(this.view.eat) : eating;
    p.usingItem = this.eating;
    const chewed = this.t - (live.eat ?? 0), whole = food ? consumeSeconds(food.id) : 1;
    if (eating && !isDrink(food.id)) this.crumbs.bite(p, food.id, chewed >= whole ? LAST_CRUMBS : BITE_CRUMBS * bitesBetween(Math.max(0, chewed - dt), chewed, whole));
    this.crumbs.update(dt);
    if (eating && this.t >= live.eat + consumeSeconds(food.id)) {
      const had = p.hunger, name = ITEMS[food.id]?.name ?? food.id;
      const ate = finishFoodUse({ player: p, inventory: p.inventory, world: this.world, sounds: this.silent }, food);
      this.eaten = 1;
      this.said = ate ? `Ate the ${name}: hunger ${tidy(had)} → ${tidy(p.hunger)}` : `Too full to eat the ${name}`;
    }
    const drawn = p.bowDraw;
    p.bowDraw = this.view.bow && !(this.t >= BOW_CYCLE * live.shots) ? bowCycle(this.t) : 0;
    // Let go: the arrow a bow drawn that far shoots (bow.js).
    if (live.shoot && drawn > 0.1 && p.bowDraw === 0) {
      const power = bowPower(drawn), up = 0.05;
      this.mobs().spawnArrow(new THREE.Vector3(p.position.x, p.position.y + p.eyeHeight, p.position.z), new THREE.Vector3(-Math.sin(p.yaw), up, -Math.cos(p.yaw)), 'player', { speed: 30 * power, damage: Math.ceil(6 * power) });
    }
    this.useCrossbow(dt, before);
    if (live.die !== undefined && now(live.die) && !p.isDead) { p.die(); this.said = 'No health left: the player dies'; }
    if (p.ridingMob) this.ride(dt);
    const wasUp = !p.onGround, health = p.health, fromX = p.position.x, fromZ = p.position.z;
    p.update(dt);
    this.travelled += Math.hypot(p.position.x - fromX, p.position.z - fromZ);
    this.mine(dt);
    if (this.gust.visible) { const size = this.gust.scale.x + dt * 5; this.gust.scale.setScalar(size); this.gust.material.opacity = Math.max(0, 1 - size / 3); this.gust.visible = size < 3; }
    updatePlayerBurning(this.world, p, dt);
    this.peak = Math.max(this.peak, p.position.y);
    if (wasUp && p.onGround) { this.landed = health - p.health; if (live.height) this.said = this.landed > 0 ? `The fall cost ${this.landed} health` : 'Landed unhurt'; }

    for (const [at, effect, level] of live.apply ?? []) if (now(at)) { p.applyStatusEffect(effect, 600, level ?? 1); this.said = `${effectLabel(effect, level)} applied`; }
    for (const [at, potion] of live.drink ?? []) if (now(at)) { drinkPotion(potion, p, p.inventory, { gamemode: p.gamemode }); this.said = `Drank a ${potionDataFor(potion).name}`; }

    if (live.axe !== undefined && now(live.axe)) {
      const had = p.health;
      p.takeDamage(6, this.others.axe.position.clone(), 'player', null, { weapon: 'iron_axe', fromPlayer: true });
      this.said = p.shieldDisabledTimer > 0 ? 'The axe is blocked, and knocks the shield out' : `The axe: ${had - p.health} damage`;
    }
    if (live.arrows?.at.some(now)) {
      const bow = new THREE.Vector3(0, 1.5, -4);
      spawnArrow(this.arrows, bow, new THREE.Vector3(0, 0, 1), null, { damage: live.arrows.damage ?? 3, speed: 22, pierce: live.arrows.pierce });
    }
    if (this.arrows.arrows.length) {
      const flying = this.arrows.arrows.length, had = p.health + p.absorption;
      updateArrows(this.arrows, dt, p);
      if (this.arrows.arrows.length < flying) {
        const lost = Math.round((had - p.health - p.absorption) * 100) / 100;
        if (lost > 0) this.hits++; else this.blocked++;
        this.said = lost > 0 ? `The arrow hits: ${lost} damage` : 'The arrow is blocked: no damage';
      }
    }
    this.poseOthers(dt);
    this.village(now);
    this.place(now);
    this.runTrial(dt);
    if (this.mobManager?.mobs.length && !p.ridingMob) this.updateMobs(dt);
    this.tell(saidBefore);
  }

  /** A shot that took the target from `had` health: counted and told. */
  shotHit(had, what) {
    const { target } = this, damage = had - Math.max(0, target?.health ?? had);
    if (damage > 0) { this.hits++; this.dealt += damage; this.said = `The ${what} hits: ${tidy(damage)} damage`; }
  }

  /** The mobs. One that stands still is only let go to show a hit or its death, then put back where it stood. */
  updateMobs(dt) {
    const still = this.mobManager.mobs.filter((mob) => mob.stands);
    for (const mob of still) { mob.frozen = mob.health > 0 && !(mob.hitCooldown > 0 || mob.hurtTime > 0); mob.attackCooldown = 99; }
    const { target } = this, had = target?.health ?? 0;
    this.mobManager.update(dt, this.player);
    if (this.live.oneShot && !this.shot && this.player.hasStatusEffect('levitation')) {
      this.shot = true;
      for (const mob of this.mobManager.mobs) if (mob.type === 'shulker') { mob.frozen = true; mob.stands = null; }
      for (const p of this.mobManager.customProjectiles.splice(0)) p.mesh?.removeFromParent();
      this.said = 'Hit by a shulker bullet: Levitation';
    }
    if (this.live.shoot || this.live.crossbow) this.shotHit(had, 'arrow');
    for (const mob of still) if (mob.health > 0) { mob.mesh.position.copy(mob.stands); mob.velocity?.set?.(0, 0, 0); mob.knockback = null; mob.mesh.rotation.y = mob.yaw = mob.standsYaw; }
  }

  /** A swing at the target: the game's own numbers for it (main.js meleeHit). */
  strike() {
    const { player: p, target } = this;
    if (!target || !(target.health > 0)) return;
    const id = p.inventory.getActiveItem()?.id, charge = attackCharge(this.struckAt === undefined || this.struckAt > this.t ? Infinity : this.t - this.struckAt, id);
    this.struckAt = this.t;
    const { critical } = classifyAttack({ charge, sprinting: p.isSprinting, onGround: p.onGround, fallDistance: p.fallDistance, inWater: p.inWater, blind: p.hasStatusEffect('blindness'), slowFalling: p.hasStatusEffect('slow_falling'), flying: p.isFlying, itemId: id });
    const damage = scaleBaseDamage(Math.max(0, (ITEMS[id]?.attack ?? 1) + p.attackDamageBonus()), charge) * (critical ? 1.5 : 1), had = target.health;
    if (damage > 0) this.mobs().damageMob(target, damage, p.position, false, p);
    const did = Math.max(0, had - Math.max(0, target.health));
    this.dealt += did;
    this.hits++;
    this.said = `Hit ${this.hits}${critical ? ', critical' : ''}: ${tidy(did)} damage${target.health > 0 ? `, ${tidy(target.health)} left` : ': dead'}`;
  }

  /** Break the block ahead at the speed the game breaks it (main.js), and find another in its place. */
  mine(dt) {
    const { mining: m, player: p } = this;
    if (!m) return;
    if (m.wait > 0) { m.wait -= dt; if (m.wait <= 0) this.world.setVoxel(m.x, m.y, m.z, m.id); return; }
    const id = p.inventory.getActiveItem()?.id ?? null, tool = id && ITEMS[id] ? ITEMS[id] : null;
    const water = p.inWater || p.headInWater ? underwaterMiningMultiplier({ headInWater: p.headInWater, onGround: p.onGround }) : 1;
    m.seconds = modeRules(p.gamemode).instantBreak ? 0 : Math.max(0.05, breakTimeSeconds(m.id, tool, tool ? id : null, 0, miningSpeedMultiplier(p.statusEffects) * water));
    if (this.t % 0.3 < dt) { p.punchCooldown = 0; p.controlsDisabled = false; p.triggerPunch(); p.controlsDisabled = true; }
    m.progress = m.seconds ? m.progress + dt / m.seconds : 1;
    if (m.progress < 1) return;
    this.world.setVoxel(m.x, m.y, m.z, BLOCKS.AIR);
    this.mined++;
    m.progress = 0;
    m.wait = 0.3;
    this.said = m.seconds ? `Block ${this.mined} broken in ${m.seconds.toFixed(2)} s` : `Block ${this.mined} broken at once`;
  }

  /** What villagers and raiders do. */
  village(now) {
    const { live, player: p } = this;
    if (live.gift !== undefined && now(live.gift)) {
      const villager = this.mobs().mobs.find((m) => m.type === 'villager');
      if (villager && p.hasStatusEffect('hero_of_the_village')) {
        const [present] = HERO_GIFTS[villager.profession] ?? HERO_GIFTS.unemployed;
        p.inventory.hotbar[0] = { id: present, count: 1 };
        this.said = `The ${villager.profession} gives a present: ${ITEMS[present]?.name ?? present}`;
      } else this.said = 'No present for a stranger';
    }
    if (live.milk !== undefined && now(live.milk)) { for (const id of [...p.statusEffects.keys()]) p.clearStatusEffect(id); this.said = 'Drank milk: the omen is gone, and no raid comes'; }
    if (live.village && omenInVillage(p, this.mobs().mobs, { raids: this.raid })) this.said = 'In a village, Bad Omen turns into Raid Omen';
  }

  /** The player's Raid Omen has run out: the game's own raid. */
  expired(effect, data) {
    if (!this.live?.village) return;
    const raid = new RaidManager(this.mobs(), this.world, this.silent, null);
    if (!omenExpired(effect, data, { player: this.player, mobs: this.mobs().mobs, raids: raid })) return;
    this.raid = raid;
    // They come from 28 blocks off; the stage has them arrive.
    raid.raidMobs.forEach((mob, i) => { mob.frozen = true; mob.stands = null; mob.mesh.position.set(i * 1.5 - 2.25, 0, -6); mob.yaw = 0; mob.mesh.rotation.y = 0; });
    this.said = `Raid Omen has run out: the raid begins, ${raid.raidMobs.length} pillagers and ${raid.maxWaves} waves`;
  }

  /** Place what is held, as the game would (main.js placeBlockOnFace). */
  place(now) {
    const plan = this.live.place;
    if (!plan || !now(plan.at)) return;
    const { player: p, world } = this, held = p.inventory.getActiveItem()?.id, [x, y, z] = plan.on, was = world.getVoxel(x, y, z);
    p.punchCooldown = 0; p.controlsDisabled = false; p.triggerPunch(); p.controlsDisabled = true;
    const cell = placementCell(world, { x, y, z, normal: { x: 0, y: 1, z: 0 } }, held), name = (id) => BLOCK_DEFS[id]?.name ?? id;
    if (!isSolid(held)) { this.said = `The ${name(held)} does not replace the ${name(was)}`; return; }
    world.setVoxel(...cell, held);
    p.inventory.hotbar[0] = null;
    this.placed = true;
    this.said = cell[1] === y ? `The ${name(was)} is replaced by ${name(held)}` : `The ${name(held)} goes on the ${name(was)}, which stays`;
    const broken = held === BLOCKS.CACTUS ? cactusBreaks(world, ...cell) : [];
    for (const [bx, by, bz] of broken) { world.setVoxel(bx, by, bz, BLOCKS.AIR); this.drops.push({ id: 'cactus', count: 1 }); }
    if (broken.length) this.said = `The towers touch: ${broken.length} cactus ${broken.length === 1 ? 'block breaks' : 'blocks break'}`;
  }

  /** The view's trial spawner, run by the game's own rules (trialSpawner.js), or none. */
  setTrial(plan) {
    this.trial?.drops.clear();
    this.trialGame?.lingeringClouds.clear();
    for (const c of this.trialGame?.windCharges.charges.splice(0) ?? []) c.mesh?.removeFromParent();
    this.trial = null;
    this.world.trialStates = new Map();
    if (!plan) return;
    const [x, y, z] = plan.at;
    this.world.setVoxel(x, y, z, BLOCKS.TRIAL_SPAWNER);
    this.world.trialSpawners = () => [{ x, y, z, mob: plan.mob, kind: 'normal' }];
    const visuals = () => this.player.game.entities.itemVisuals;
    if (!this.trialGame) {
      const game = this.trialGame = { player: this.player, world: this.world, mobs: this.mobs(), scene: this.group, sounds: this.silent, entities: this.player.game.entities };
      game.lingeringClouds = new LingeringClouds(game);
      game.windCharges = new WindChargeSystem(game);
    }
    const game = this.trialGame;
    this.trial = new TrialSpawners({ world: this.world, mobs: this.mobs(), visuals, drop: (at, stack) => { this.drops.push(stack); this.said = `The trial is won: it gives ${ITEMS[stack.id]?.name ?? stack.id}`; },
      drops: new OminousDrops({ scene: this.group, visuals, launch: (item, at) => { launchDown({ mobs: () => game.mobs, clouds: () => game.lingeringClouds, windCharges: () => game.windCharges })(item, at); this.fell = (this.fell ?? 0) + 1; this.said = `From above falls: ${item.replaceAll('_', ' ')}`; } }) });
    this.trial.elbowRoom = 1.6; // its mobs stand still, so each has room to be seen
    this.trialClock = 0;
    this.fell = 0;
  }

  trialState() { return this.trial ? [...this.trial.state.values()][0] ?? null : null; }

  runTrial(dt) {
    const { trial, trialGame: game, player: p } = this;
    if (!trial) return;
    this.trialClock += dt * 20;
    for (; this.trialClock >= 1; this.trialClock--) {
      const was = this.trialState()?.ominous, had = p.hasStatusEffect('bad_omen');
      trial.tick([{ id: 'player', position: p.position, gamemode: p.gamemode, body: p }]);
      const st = this.trialState();
      if (!was && st?.ominous) this.said = `${had ? 'Bad Omen turns into Trial Omen, and the' : 'The'} trial spawner turns ominous`;
      for (const mob of st?.spawned ?? []) if (!mob.stands) { mob.frozen = true; mob.stands = mob.mesh.position.clone(); mob.yaw = mob.standsYaw = mob.mesh.rotation.y = Math.atan2(p.position.x - mob.stands.x, p.position.z - mob.stands.z); }
      if (this.live.trial.beat !== undefined && this.t > this.live.trial.beat) for (const mob of [...(st?.spawned ?? [])]) { mob.health = 0; this.mobManager.removeMob(mob, 'beaten'); }
    }
    trial.drops.update(dt);
    game.lingeringClouds.update(dt);
    game.windCharges.update(dt);
  }

  /** Say what was lost or gained, when nothing else was said. */
  tell(saidBefore) {
    const { player: p, was } = this, health = Math.ceil(p.health), hunger = Math.ceil(p.hunger);
    if (this.said === saidBefore) {
      const drowning = p.breath <= 0 && this.world.water > 0;
      if (p.isDead && was.health > 0) this.said = drowning ? 'Drowned' : 'Dead';
      else if (drowning && was.breath > 0) this.said = 'Out of air: it starts to drown';
      else if (drowning && health < was.health) this.said = `Drowning: ${was.health - health} damage, ${health} health left`;
      else if (health < was.health) this.said = `Health ${was.health} → ${health}`;
      else if (hunger < was.hunger) this.said = `Hunger ${was.hunger} → ${hunger}`;
      else if (health > was.health) this.said = `Healed: ${was.health} → ${health}`;
    }
    this.was = { health, hunger, breath: p.breath };
  }

  /** A number of the player's, in words, for the page's "with and without" table: one of MEASURES. */
  measure(what) { return MEASURES[what][1](this); }

  /** What is going on, in words. */
  caption() {
    const out = this.player.shieldDisabledTimer;
    return [out > 0 ? `Shield out for ${out.toFixed(1)} s more` : '', this.said].filter(Boolean).join(' · ');
  }
}

/** The other player of a view that compares: the same, but for what `compare` changes. */
export const plainOf = (view) => ({ ...view, ...view.compare?.view, compare: null, live: { ...view.live, ...view.compare?.live } });

/** Run a view on a stage of its own for `seconds`; `each(stage)` after every step. */
export function playLive(view, seconds, each) {
  const stage = new LiveStage().begin(view);
  for (let i = 0; i < Math.round(seconds / DT); i++) { stage.tick(DT); each?.(stage); }
  return stage;
}
