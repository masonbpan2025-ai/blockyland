// The Mob Inspector's cases for taming, trust, love and creepers that fear cats (pets.js).
import * as THREE from 'three';
import { BLOCKS } from './blocks.js';
import { applyWolfTamed } from './wolfBehavior.js';
import { makeBabyZombie, mountChicken } from './chickenJockey.js';
import { seatPlace, seatRiders } from './jockeys.js';
import { putInBag, VILLAGER_FOOD } from './villagerBreeding.js';

const hold = (s, id) => { s.inventory.active = id ? { id, count: 64, isBlock: typeof id === 'number' } : null; };
const use = (s, id, mob = s.mob) => { hold(s, id); const did = s.manager.animalBehaviors.interact(mob, s.player, s.inventory); hold(s, null); return did; };
const survival = (s, z) => { s.player.gamemode = 'survival'; s.player.health = 100; s.player.position.set(0, 0, z); s.manager.game.worldTime = 18000; s.manager.game.isDaytime = false; };
const gap = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const at = (m) => m.mesh.position;
const hearts = (s) => s.entities.combatParticles.live.filter((p) => p.kind === 'love');
/** Chance is not what these cases show: `roll` decides every throw of the dice. */
const withLuck = (roll, act) => { const real = Math.random; Math.random = () => roll; try { return act(); } finally { Math.random = real; } };
const seeHearts = (s) => { const over = at(s.mob).y + (s.mob.height ?? 0.7) * 0.6; if (hearts(s).some((p) => p.sprite.position.y > over)) s.sawHearts = true; };
const babyOf = (s, type = s.mob.type) => s.manager.mobs.find((m) => m.type === type && m.isBaby);
/** Two grown foxes, fed berries by the player, who sneaks so that they stay. */
const breedFoxes = (s) => {
  survival(s, 3); s.player.isSneaking = true;
  s.mate = s.manager.spawnMob('fox', 1.2, 0, 0, { heldItem: null });
  use(s, 'sweet_berries'); use(s, 'sweet_berries', s.mate);
};
const cub = (s) => { const c = s.manager.spawnMob('fox', 0, 0, 0, { isBaby: true, heldItem: null, trustedPlayer: s.player }); c.babyGrowthTimer = 1200; s.manager.removeMob?.(s.mob, 'test'); return (s.cub = c); };

/** How far a rider strays from its seat, at most, over the whole case. */
const watchSeat = (s) => {
  const b = at(s.mount);
  s.off = Math.max(s.off ?? 0, at(s.rider).distanceTo(seatPlace(s.rider)));
  s.moved = Math.max(s.moved ?? 0, gap(b, s.from));
};
const seated = (s) => { s.checkDetail = `never more than ${s.off.toFixed(2)} blocks off its seat while the two went ${s.moved.toFixed(1)}`; return s.off < 0.01 && s.moved > 1 && s.rider.vehicle === s.mount && s.rider.leftLeg.rotation.x < -1.3 && s.rider.rightLeg.rotation.x < -1.3; };
const spiderJockey = (s, type, mine) => {
  survival(s, 9);
  s.mount = mine ? s.mob : s.manager.spawnMob(type, 0, 0, 0, { noJockey: true });
  s.rider = mine ? s.manager.spawnMob('skeleton', 0, 0, 0) : s.mob;
  s.rider.vehicle = s.mount; s.mount.rider = s.rider; s.mount.isJockey = true; seatRiders(s.manager); s.from = at(s.mount).clone();
};
const chickenJockey = (s, mine) => {
  survival(s, 9);
  s.mount = mine ? s.mob : s.manager.spawnMob('chicken', 0, 0, 0);
  s.rider = makeBabyZombie(mine ? s.manager.spawnMob('zombie', 0, 0, 0) : s.mob);
  mountChicken(s.rider, s.mount); seatRiders(s.manager); s.from = at(s.mount).clone();
};

const CASES = {
  drowned: [['drowned_walks', 'On land it walks up to the player and hits', 8, (s) => survival(s, 7),
    (s) => { s.checkDetail = `went ${gap(at(s.mob), { x: 0, z: 0 }).toFixed(1)} blocks, player hurt ${s.player.damageEvents} times`; return s.player.damageEvents > 0; }]],
  spider: [['spider_jockey_seat', 'Spider jockey: the skeleton sits on the spider, legs in front', 6, (s) => spiderJockey(s, 'spider', true), seated, watchSeat]],
  cave_spider: [['cave_spider_jockey_seat', 'Spider jockey: the skeleton sits on the cave spider, legs in front', 6, (s) => spiderJockey(s, 'cave_spider', true), seated, watchSeat]],
  skeleton: [['skeleton_jockey_seat', 'Spider jockey: it sits on its spider, legs in front', 6, (s) => spiderJockey(s, 'spider', false), seated, watchSeat]],
  zombie: [['chicken_jockey_seat', 'Chicken jockey: a baby zombie sits on its chicken, legs in front', 6, (s) => chickenJockey(s, false), seated, watchSeat]],
  cat: [
    ['cat_tamed_by_fish', 'Raw fish tames a cat (1 in 3): hearts, a collar, and it sits', 1,
      (s) => { survival(s, 2); withLuck(0.9, () => use(s, 'cod')); s.first = !!s.mob.isTamed; withLuck(0.1, () => use(s, 'cod')); },
      (s) => { s.checkDetail = `after an unlucky fish: ${s.first}, after a lucky one: ${!!s.mob.isTamed}`; return !s.first && s.mob.isTamed && s.mob.isSitting && s.mob.collarMesh.visible && s.sawHearts; }, seeHearts],
    ['cat_follows_owner', 'A tamed cat follows its owner', 5, (s) => { survival(s, 9); s.mob.isTamed = true; s.mob.owner = s.player; },
      (s) => { const d = gap(at(s.mob), s.player.position); s.checkDetail = `from 9 blocks away to ${d.toFixed(1)}`; return d < 4; }],
    ['cat_kitten_is_tame', 'The kitten of a tamed pair belongs to the same player', 8, (s) => {
      survival(s, 3); s.mate = s.manager.spawnMob('cat', 1, 0, 0); for (const c of [s.mob, s.mate]) { c.isTamed = true; c.owner = s.player; use(s, 'salmon', c); }
    }, (s) => { const k = babyOf(s); s.checkDetail = k ? `kitten tamed: ${!!k.isTamed}` : 'no kitten'; return !!k?.isTamed && k.owner === s.player && s.sawHearts; }, seeHearts],
  ],
  ocelot: [
    ['ocelot_becomes_cat', 'Tamed with raw fish (1 in 3): hearts, and it turns into a cat', 4, (s) => { survival(s, 2); s.player.isSneaking = true; s.coat = s.mob.body.material.map; },
      (s) => { s.checkDetail = `${s.before} -> ${s.mob.type} (${s.mob.breed}), tamed: ${!!s.mob.isTamed}`; return s.before === 'ocelot' && s.mob.type === 'cat' && s.mob.isTamed && s.mob.owner === s.player && s.mob.isSitting && s.mob.collarMesh.visible && s.sawHearts; },
      // It is seen as an ocelot first.
      (s, t) => { if (t > 1.5 && !s.before) { s.before = s.mob.type; withLuck(0.1, () => use(s, 'salmon')); } seeHearts(s); }],
    ['ocelot_unlucky', 'A fish that does not tame it: it stays an ocelot', 1, (s) => { survival(s, 2); s.player.isSneaking = true; withLuck(0.9, () => use(s, 'cod')); },
      (s) => { s.checkDetail = `${s.mob.type}, tamed: ${!!s.mob.isTamed}`; return s.mob.type === 'ocelot' && !s.mob.isTamed; }],
    ['ocelot_cat_follows', 'The cat it became follows that player', 6, (s) => { survival(s, 9); withLuck(0.1, () => use(s, 'cod')); use(s, null); },
      (s) => { const d = gap(at(s.mob), s.player.position); s.checkDetail = `${s.mob.type}, from 9 blocks away to ${d.toFixed(1)}`; return s.mob.type === 'cat' && d < 4; }],
    ['ocelot_cat_breeds', 'Two that became cats have a kitten', 8, (s) => {
      survival(s, 3); s.mate = s.manager.spawnMob('ocelot', 1, 0, 0);
      for (const c of [s.mob, s.mate]) { withLuck(0.1, () => use(s, 'cod', c)); use(s, 'cod', c); }
    }, (s) => { const k = babyOf(s, 'cat'); s.checkDetail = k ? `a ${k.breed} kitten, tamed: ${!!k.isTamed}` : 'no kitten'; return !!k?.isTamed; }],
    ['ocelot_hunts_chicken', 'It hunts a chicken until it is dead', 9, (s) => { survival(s, 100); s.prey = s.manager.spawnMob('chicken', 0, 0, -7); },
      (s) => { s.checkDetail = `chicken: ${Math.max(0, s.prey.health)} of ${s.prey.maxHealth}`; return s.prey.health <= 0; }],
    ['ocelot_runs', 'A wild one runs away from the player', 3, (s) => { survival(s, 3); },
      (s) => { const d = gap(at(s.mob), s.player.position); s.checkDetail = `from 3 blocks away to ${d.toFixed(1)}`; return d > 5; }],
  ],
  wolf: [
    ['wolf_hunts_fox', 'Wild wolves hunt a fox together, angry until it is dead, then calm', 10, (s) => {
      survival(s, 100); s.pack = [s.mob, s.manager.spawnMob('wolf', -3, 0, 1), s.manager.spawnMob('wolf', 3, 0, 1)]; s.prey = s.manager.spawnMob('fox', 0, 0, -8);
    }, (s) => {
      s.checkDetail = `angry together: ${s.angry ?? 0} of 3, fox: ${s.prey.health > 0 ? 'alive' : 'dead'}, faces now: ${s.pack.map((w) => w.skinShown ?? 'wild').join(', ')}`;
      return s.angry === 3 && s.prey.health <= 0 && s.pack.every((w) => !w.isAngry && (w.skinShown ?? 'wild') === 'wild');
    }, (s) => { if (s.prey.health > 0) s.angry = Math.max(s.angry ?? 0, s.pack.filter((w) => w.isAngry && w.skinShown === 'angry').length); }],
    ['wolf_tamed_by_bone', 'A bone tames a wolf (1 in 3): hearts, and it sits', 1, (s) => { survival(s, 2); withLuck(0.1, () => use(s, 'bone')); },
      (s) => { s.checkDetail = `tamed: ${!!s.mob.isTamed}`; return s.mob.isTamed && s.mob.isSitting && s.sawHearts; }, seeHearts],
    ['wolf_pup_is_tame', 'Two tamed wolves fed meat: the pup belongs to the same player', 8, (s) => {
      survival(s, 3); s.mate = s.manager.spawnMob('wolf', 1, 0, 0); for (const w of [s.mob, s.mate]) { applyWolfTamed(w); w.owner = s.player; use(s, 'beef', w); }
    }, (s) => { const p = babyOf(s); s.checkDetail = p ? `pup tamed: ${!!p.isTamed}` : 'no pup'; return !!p?.isTamed && p.owner === s.player; }],
    ['wolf_wild_no_love', 'A wild wolf does not take meat and does not breed', 1, (s) => { survival(s, 4); s.took = use(s, 'beef'); }, (s) => { s.checkDetail = `took it: ${s.took}`; return !s.took && !(s.mob.inLove > 0); }],
  ],
  fox: [
    ['fox_cub_trusts', 'Two foxes fed sweet berries: hearts, and a cub that trusts the player who fed them', 8, breedFoxes,
      (s) => { const c = babyOf(s); s.checkDetail = c ? `cub trusts: ${c.trustedPlayer === s.player}, parents: ${!!s.mob.trustedPlayer}` : 'no cub'; return c?.trustedPlayer === s.player && !s.mob.trustedPlayer && s.sawHearts; }, seeHearts],
    ['fox_cub_follows', 'The cub follows that player', 6, (s) => { survival(s, 10); cub(s); },
      (s) => { const d = gap(at(s.cub), s.player.position); s.checkDetail = `from 10 blocks away to ${d.toFixed(1)}`; return d < 5; }],
    ['fox_fights_monsters', 'It attacks a zombie nearby', 7, (s) => { survival(s, 2); s.player.gamemode = 'creative'; cub(s); s.foe = s.manager.spawnMob('zombie', 0, 0, -6); s.foe.frozen = true; },
      (s) => { s.checkDetail = `zombie health ${Math.max(0, s.foe.health)} of ${s.foe.maxHealth}`; return s.foe.health < s.foe.maxHealth; }],
    ['fox_defends_from_player', 'Another player hurts its player: it attacks them', 5, (s) => {
      survival(s, 2); cub(s); s.bites = 0;
      s.stranger = { type: 'player', name: 'Stranger', gamemode: 'survival', position: new THREE.Vector3(0, 0, -4), takeDamage() { s.bites++; } };
      s.player.takeDamage(1, s.stranger.position, 'player', s.stranger);
    }, (s) => { s.checkDetail = `the stranger was bitten ${s.bites} times, its own player hurt ${s.player.damageEvents} time`; return s.bites > 0 && s.player.damageEvents === 1; }],
    ['fox_hunts_chicken', 'It hunts a chicken until it is dead, then eats the raw chicken and leaves the feathers', 16, (s) => { survival(s, 100); s.entities.lie = true; s.prey = s.manager.spawnMob('chicken', 0, 0, -7); },
      (s) => {
        const left = s.entities.droppedItems.map((d) => d.itemType), meat = s.entities.drops.some((d) => d.id === 'chicken');
        s.checkDetail = `chicken: ${s.prey.health > 0 ? 'alive' : 'dead'}, meals: ${s.mob.mealsEaten ?? 0}, left on the ground: ${left.join(', ') || 'nothing'}`;
        return s.prey.health <= 0 && meat && s.mob.mealsEaten === 1 && !left.includes('chicken');
      }],
    ['fox_wild_runs', 'A fox that trusts nobody runs from the player', 3, (s) => { survival(s, 3); }, (s) => { const d = gap(at(s.mob), s.player.position); s.checkDetail = `from 3 blocks away to ${d.toFixed(1)}`; return d > 5; }],
  ],
  chicken: [['chicken_jockey_mount', 'Chicken jockey: it carries a baby zombie that sits, legs in front', 6, (s) => chickenJockey(s, true), seated, watchSeat]],
  parrot: [
    ['parrot_hearts', 'Tamed by seeds (1 in 10): hearts above its head', 1, (s) => { survival(s, 2); withLuck(0.01, () => use(s, 'wheat_seeds')); },
      (s) => { s.checkDetail = `tamed: ${!!s.mob.isTamed}`; return s.mob.isTamed && s.sawHearts; }, seeHearts],
  ],
  creeper: ['cat', 'ocelot'].map((type) => [`creeper_flees_${type}`, `Runs from ${type === 'cat' ? 'a cat' : 'an ocelot'} instead of hunting the player`, 4, (s) => {
    survival(s, 7); s.cat = s.manager.spawnMob(type, 0, 0, 3); s.cat.frozen = true; s.nearest = 99;
  }, (s) => { const d = gap(at(s.mob), at(s.cat)); s.checkDetail = `from 3 blocks away to ${d.toFixed(1)}, player hurt ${s.player.damageEvents} times`; return d > 6 && s.player.damageEvents === 0; }]),
  cow: [
    ['love_hearts', 'Two cows fed wheat: hearts above both heads, then a calf', 8, (s) => { survival(s, 3); s.mate = s.manager.spawnMob('cow', 2, 0, 0); use(s, 'wheat'); use(s, 'wheat', s.mate); },
      (s) => { s.checkDetail = `hearts: ${!!s.sawHearts}, calf: ${!!babyOf(s)}`; return s.sawHearts && !!babyOf(s); }, seeHearts],
    ['love_alone', 'One in love on its own: after 30 seconds it is over', 2, (s) => { survival(s, 3); use(s, 'wheat'); s.start = s.mob.inLove; s.mob.inLove = 1; },
      (s) => { s.checkDetail = `started with ${s.start} s`; return s.start === 30 && !(s.mob.inLove > 0) && !babyOf(s); }],
  ],
  villager: [
    ['villager_hearts', 'Two villagers with food and a free bed: hearts, then a baby', 6, (s) => {
      survival(s, 6); s.player.gamemode = 'creative'; s.mate = s.manager.spawnMob('villager', 1.2, 0, 0);
      s.manager.game.worldTime = 6000; s.manager.game.isDaytime = true;
      s.manager.game.bedManager = { beds: new Map([0, 1, 2].map((i) => [`b${i}`, { footPos: [i * 3 - 3, 0, 8] }])) };
      for (const v of [s.mob, s.mate]) putInBag(v, 'bread', Math.ceil(12 / VILLAGER_FOOD.bread));
    }, (s) => { delete s.manager.game.bedManager; s.checkDetail = `hearts: ${!!s.sawHearts}, baby: ${!!babyOf(s)}`; return s.sawHearts && !!babyOf(s); }, seeHearts],
  ],
  turtle: [
    ['turtle_lays_eggs', 'Two turtles fed seagrass: one goes home and lays eggs on the sand', 14, (s) => {
      survival(s, 4); for (let x = -3; x <= 4; x++) for (let z = -3; z <= 3; z++) s.world.setVoxel(x, -1, z, BLOCKS.SAND);
      s.manager.turtleEggs = new Map(); s.mate = s.manager.spawnMob('turtle', 1.4, 0, 0); use(s, 'seagrass'); use(s, 'seagrass', s.mate);
    }, (s) => { const eggs = [...s.manager.turtleEggs.values()].some((n) => s.world.getVoxel(n.x, n.y, n.z) === BLOCKS.TURTLE_EGG); s.checkDetail = `${s.manager.turtleEggs.size} nest, eggs to be seen: ${eggs}, baby born at once: ${!!babyOf(s)}`; return eggs && !babyOf(s); }],
  ],
};

export const petScenarios = (type) => (CASES[type] ?? []).map(([id, label, duration, setup, check, update]) => ({ id, label, duration, setup, check, ...(update ? { update } : {}) }));
