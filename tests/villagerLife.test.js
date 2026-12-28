// Villager clothes and daily life (src/villagerAppearance.js, src/villagerLife.js) against the wiki's Villager page.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import { MobManager } from '../src/mobs.js';
import { createDebugWorld } from '../src/mobDebugSession.js';
import { BLOCKS } from '../src/blocks.js';
import { serializeMobState, restoreMobState } from '../src/mobState.js';
import { PROFESSIONS, startZombieVillagerCure, tradeRefusal, tradeUntilLevelUp, updateZombieVillagerCuring } from '../src/villagerEconomy.js';
import { VILLAGER_TYPES, buildVillagerModel, childVillagerType, villagerLayers, villagerTypeForBiome } from '../src/villagerAppearance.js';
import { HERO_GIFTS, ringBell, shareFood, villagerActivity } from '../src/villagerLife.js';
import { putInBag, bagCount, foodInBag, wantsItem } from '../src/villagerBreeding.js';
import { DoorManager } from '../src/door.js';

const inventory = { getActiveItem: () => null, addItem: () => true, updateUI() {}, updateHotbar() {} };
function setup(worldTime = 6000) {
  const world = createDebugWorld();
  world.dimension = 'overworld'; world.selectedBiome = 'plains';
  const sounds = new Proxy({}, { get: () => () => {} });
  const drops = [];
  const entities = { droppedItems: drops, spawnDroppedItem(pos, itemType, isBlock, count = 1) { const d = { itemType, isBlock, count, age: 0, pickupDelay: 0.5, group: { position: pos.clone(), removeFromParent() {} } }; drops.push(d); return d; }, spawnXpOrbs() {}, spawnDeathParticles() {} };
  const mobs = new MobManager(new THREE.Scene(), world, sounds, entities);
  mobs.sounds = sounds;
  const player = { type: 'player', position: new THREE.Vector3(0, 0, 200), velocity: new THREE.Vector3(), gamemode: 'survival', health: 20, inventory, hasStatusEffect: () => false, takeDamage() {} };
  const beds = new Map();
  const game = mobs.game = { player, inventory, world, mobs, worldTime, difficulty: 'normal', weather: { weatherType: 'clear' }, simSeconds: 0, mechanisms: { isFeatureEnabled: () => false },
    bedManager: { beds, getBed: (x, y, z) => beds.get(`${x},${y},${z}`) ?? null } };
  const bed = (x, z) => { const b = { footPos: [x, 0, z], headPos: [x + 1, 0, z] }; beds.set(`${x},0,${z}`, b); beds.set(`${x + 1},0,${z}`, b); return b; };
  const run = (seconds) => { for (let t = 0; t < seconds; t += 0.05) { game.simSeconds += 0.05; for (const d of drops) d.age += 0.05; mobs.update(0.05, player); } };
  const villager = (profession, x = 0, z = 0, options = {}) => mobs.spawnMob('villager', x, 0, z, { profession, ...options });
  return { world, mobs, game, player, drops, bed, run, villager };
}
const flat = (m, x, z) => Math.hypot(m.mesh.position.x - x, m.mesh.position.z - z);
const files = (mob) => villagerLayers(mob).map((l) => l.path.replace('/assets/entity/', ''));

test('uniform by job, robe by biome, badge by level; babies and the jobless wear less', () => {
  const look = (o) => files({ type: 'villager', profession: 'unemployed', level: 1, villagerType: 'plains', ...o });
  assert.deepEqual(look({ profession: 'farmer', level: 3, villagerType: 'desert' }), ['villager.png', 'villager/type/desert.png', 'villager/profession/farmer.png', 'villager/profession_level/gold.png']);
  assert.deepEqual([1, 2, 3, 4, 5].map((level) => look({ profession: 'mason', level }).at(-1).split('/').pop()), ['stone.png', 'iron.png', 'gold.png', 'emerald.png', 'diamond.png']);
  assert.deepEqual(look({}), ['villager.png', 'villager/type/plains.png']);
  assert.deepEqual(look({ profession: 'nitwit' }).slice(2), ['villager/profession/nitwit.png'], 'no badge on a nitwit');
  assert.equal(look({ profession: 'farmer', isBaby: true }).length, 2);
  for (const type of ['villager', 'zombie_villager']) for (const job of [...Object.keys(PROFESSIONS), 'nitwit']) for (const villagerType of VILLAGER_TYPES) for (const level of [1, 2, 3, 4, 5]) {
    for (const { path } of villagerLayers({ type, profession: job, savedProfession: job, level, savedLevel: level, villagerType })) assert.ok(fs.existsSync(`public${path}`), path);
  }
});

test('a job hat takes the place of the biome one', () => {
  const typeHat = (profession, villagerType) => villagerLayers({ type: 'villager', profession, level: 1, villagerType })[1].hat;
  assert.equal(typeHat('farmer', 'desert'), false);
  assert.equal(typeHat('butcher', 'desert'), false);
  assert.equal(typeHat('butcher', 'plains'), true);
  assert.equal(typeHat('mason', 'desert'), true);
});

test('outfits follow the biome, and a child takes a parent\'s half the time', () => {
  assert.equal(villagerTypeForBiome('badlands'), 'desert');
  assert.equal(villagerTypeForBiome('snowy_taiga'), 'snow');
  assert.equal(villagerTypeForBiome('mangrove_swamp'), 'swamp');
  assert.equal(villagerTypeForBiome('flower_forest'), 'plains');
  assert.deepEqual([0.1, 0.3, 0.7].map((r) => childVillagerType('desert', 'snow', 'jungle', () => r)), ['desert', 'snow', 'jungle']);
});

test('the model stands on the ground at Java\'s height', () => {
  const { group, head } = buildVillagerModel();
  for (const name of ['hat', 'hat_rim']) head.getObjectByName(name).removeFromParent();
  const box = new THREE.Box3();
  group.updateMatrixWorld(true);
  group.traverse((o) => { if (o.isMesh) box.expandByObject(o); });
  assert.ok(Math.abs(box.min.y) < 1e-6);
  assert.ok(Math.abs(box.max.y - 34 / 16 * 0.9375) < 1e-6);
});

test('a level-up and a new job change what it wears at once, and a save keeps it', () => {
  const { mobs, run, villager } = setup(undefined);
  const v = villager('toolsmith', 0, 0, { villagerType: 'taiga' });
  tradeUntilLevelUp(v, inventory);
  run(0.1);
  assert.deepEqual(v.mat.map.villagerLayers.slice(1).map((p) => p.split('/').pop()), ['taiga.png', 'toolsmith.png', 'iron.png']);
  const again = mobs.spawnMob('villager', 3, 0, 0);
  restoreMobState(again, JSON.parse(JSON.stringify(serializeMobState(v))));
  run(0.1);
  assert.equal(again.mat.map, v.mat.map, 'the same look shares one texture');
});

test('zombified it keeps its clothes, and cured it takes up its career again', () => {
  const { mobs, game, run, villager } = setup(undefined);
  game.difficulty = 'hard';
  const v = villager('cleric', 0, 0, { villagerType: 'swamp' });
  tradeUntilLevelUp(v, inventory);
  const offers = v.trades.map((t) => t.key);
  v.hitCooldown = 0;
  mobs.damageMob(v, 100, new THREE.Vector3(1, 0, 0), false, { type: 'zombie', mesh: { position: new THREE.Vector3(1, 0, 0) } });
  run(0.2);
  const zv = mobs.mobs.find((m) => m.type === 'zombie_villager');
  assert.deepEqual(zv.mat.map.villagerLayers.slice(1).map((p) => p.split('/').pop()), ['swamp.png', 'cleric.png', 'iron.png']);
  zv.hasWeakness = true;
  assert.ok(startZombieVillagerCure(zv, { id: 'golden_apple' }));
  const back = updateZombieVillagerCuring(zv, 0.1, mobs, { instantCure: true });
  assert.deepEqual([back.profession, back.level, back.villagerType], ['cleric', 2, 'swamp']);
  assert.deepEqual(back.trades.map((t) => t.key), offers);
});

test('the schedule', () => {
  const at = (o, ...times) => times.map((t) => villagerActivity({ profession: 'mason', ...o }, t));
  assert.deepEqual(at({}, 100, 2000, 9000, 11000, 12000, 23999), ['idle', 'work', 'meet', 'idle', 'rest', 'rest']);
  assert.deepEqual(at({ profession: 'nitwit' }, 3000, 9000, 12000), ['idle', 'idle', 'rest']);
  assert.deepEqual(at({ profession: 'unemployed' }, 3000, 9000), ['idle', 'meet']);
  assert.deepEqual(at({ isBaby: true }, 100, 3000, 6000, 10000, 12000), ['idle', 'play', 'idle', 'play', 'rest']);
});

test('it sleeps in its bed at night, does not trade there, and gets up in the morning', () => {
  const s = setup(13000);
  s.bed(4, 0);
  const v = s.villager('mason');
  s.run(8);
  assert.equal(v.isSleeping, true);
  assert.deepEqual(v.bedPos, [4, 0, 0]);
  assert.equal(tradeRefusal(v).reason, 'asleep');
  const box = new THREE.Box3().setFromObject(v.mesh);
  assert.ok(box.max.x - box.min.x > 1.8 && box.max.y < 1.4, 'lying along the bed');
  s.game.worldTime = 100;
  s.run(1);
  assert.equal(v.isSleeping, false);
  assert.equal(v.mesh.rotation.x, 0);
});

test('two villagers do not share a bed; being hit wakes one', () => {
  const s = setup(13000);
  s.bed(4, 0); s.bed(4, 5);
  const a = s.villager('mason', 0, 0), b = s.villager('mason', 0, 2);
  s.run(10);
  assert.ok(a.isSleeping && b.isSleeping);
  assert.notDeepEqual(a.bedPos, b.bedPos);
  s.mobs.damageMob(a, 1, new THREE.Vector3(8, 0, 0), false, s.player);
  assert.equal(a.isSleeping, false);
});

test('it works at its job site by day and gathers at the bell in the afternoon', () => {
  const s = setup(3000);
  s.world.setVoxel(6, 0, 0, BLOCKS.LECTERN);
  s.world.setVoxel(-12, 0, 0, BLOCKS.BELL);
  const v = s.villager('librarian');
  s.run(8);
  assert.ok(flat(v, 6.5, 0.5) < 2.5, 'at the lectern');
  s.game.worldTime = 9000;
  s.run(22);
  assert.ok(flat(v, -11.5, 0.5) < 9, 'at the bell');
});

test('a rung bell sends villagers indoors and makes raiders glow', () => {
  const s = setup(6000);
  s.bed(9, 0);
  const v = s.villager('mason'), raider = s.mobs.spawnMob('pillager', 0, 0, 40);
  ringBell(s.mobs, { x: 0, y: 0, z: 0 });
  assert.ok(v.hideSeconds > 0);
  assert.ok(raider.effects?.has('glowing'));
  s.run(6);
  assert.ok(flat(v, 9.5, 0.5) < 3);
});

test('it opens a wooden door in its way and shuts it behind it', () => {
  const s = setup(13000);
  for (let z = -8; z <= 8; z++) for (let y = 0; y < 3; y++) s.world.setVoxel(3, y, z, BLOCKS.STONE);
  s.world.setVoxel(3, 0, 0, BLOCKS.OAK_DOOR); s.world.setVoxel(3, 1, 0, BLOCKS.OAK_DOOR_TOP);
  s.world.getChunk = () => null;
  s.game.doorManager = new DoorManager(s.game);
  s.game.doorManager.adoptDoor([3, 0, 0], 0);
  let opened = 0;
  const toggle = s.game.doorManager.toggleDoor.bind(s.game.doorManager);
  s.game.doorManager.toggleDoor = (...a) => { opened++; return toggle(...a); };
  s.bed(6, 0);
  const v = s.villager('mason', 0.5, 0.5);
  s.run(10);
  assert.equal(v.isSleeping, true, 'it got through to its bed');
  assert.equal(opened, 2);
  assert.equal(s.world.getVoxel(3, 0, 0), BLOCKS.OAK_DOOR, 'closed again');
});

test('panic reaches as far as the wiki says, and no farther', () => {
  for (const [type, far, near] of [['zombie', 9.5, 7], ['pillager', 16, 14]]) {
    for (const [distance, flees] of [[far, false], [near, true]]) {
      const s = setup(6000), v = s.villager('mason'), threat = s.mobs.spawnMob(type, 0, 0, distance);
      threat.frozen = true; v.wanderTimer = 99; v.socialSeconds = 99;
      s.run(0.5);
      assert.equal(Math.hypot(v.velocity.x, v.velocity.z) > 2, flees, `${type} at ${distance}`);
    }
  }
});

test('eight slots of food; sharing leaves 24, or half of a big stack', () => {
  const s = setup(11000), farmer = s.villager('farmer'), mason = s.villager('mason', 2, 0);
  assert.equal(putInBag(farmer, 'bread', 1000), 512);
  farmer.bag = {}; putInBag(farmer, 'bread', 30);
  assert.deepEqual(shareFood(s.mobs, farmer, mason), { id: 'bread', count: 6 });
  putInBag(farmer, 'carrot', 0); farmer.bag = { bread: 41 };
  assert.deepEqual(shareFood(s.mobs, farmer, mason), { id: 'bread', count: 20 });
  assert.equal(bagCount(farmer, 'bread'), 21);
  mason.bag = { bread: 30 }; farmer.bag = {};
  assert.ok(shareFood(s.mobs, mason, farmer));
  putInBag(farmer, 'carrot', 12);
  assert.equal(foodInBag(farmer), 12);
  assert.equal(shareFood(s.mobs, mason, farmer), null, 'only a farmer feeds one that has enough');
  assert.ok(wantsItem(farmer, 'bone_meal') && !wantsItem(mason, 'bone_meal') && !wantsItem(mason, 'diamond'));
});

test('a farmer harvests, replants and bakes', () => {
  const s = setup(3000), calls = [];
  s.world.setVoxel(4, 0, 0, BLOCKS.COMPOSTER);
  s.world.setVoxel(2, -1, 2, BLOCKS.FARMLAND);
  s.world.setVoxel(2, 0, 2, BLOCKS.WHEAT_STAGE_7);
  s.game.farmingManager = {
    harvest(x, y, z) { calls.push('harvest'); s.world.setVoxel(x, y, z, BLOCKS.AIR); },
    plant(x, y, z, seed) { calls.push(`plant ${seed}`); s.world.setVoxel(x, y, z, BLOCKS.WHEAT_STAGE_0); return true; }, applyBoneMeal: () => false
  };
  const v = s.villager('farmer');
  putInBag(v, 'wheat', 6); putInBag(v, 'wheat_seeds', 2);
  s.run(20);
  assert.deepEqual(calls, ['harvest', 'plant wheat_seeds']);
  assert.equal(bagCount(v, 'bread'), 2);
  assert.equal(bagCount(v, 'wheat_seeds'), 1);
});

test('a hero of the village is given something from its trade', () => {
  const s = setup(11500);
  s.player.position.set(3, 0, 0);
  s.player.hasStatusEffect = (name) => name === 'hero_of_the_village';
  const v = s.villager('butcher'); v.giftSeconds = 0;
  s.run(0.5);
  assert.equal(s.drops.length, 1);
  assert.ok(HERO_GIFTS.butcher.includes(s.drops[0].itemType));
});
