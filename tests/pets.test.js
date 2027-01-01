// Taming, trust, love and creepers that fear cats (src/pets.js, src/petScenarios.js), on the game's own mobs.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createMobDebugSession } from '../src/mobDebugSession.js';
import { petScenarios } from '../src/petScenarios.js';
import { mobScenarios } from '../src/mobShowcase.js';
import { BREEDING_FOODS } from '../src/animalBehaviors.js';
import { BLOCKS } from '../src/blocks.js';
import { mayBreed, readyForLove, whoHurt } from '../src/pets.js';
import { serializeMobState, restoreMobState } from '../src/mobState.js';
import { applyWolfTamed } from '../src/wolfBehavior.js';

import { captureNests, restoreNests, HATCH_SECONDS } from '../src/turtleNests.js';

const fresh = (type) => { const s = createMobDebugSession(new THREE.Scene(), () => {}); s.reset(type); return s; };
const run = (s, seconds, each) => { for (let i = 0; i < seconds * 30; i++) { s.tick(1 / 30); each?.(); } };
const play = (type, c) => { const s = fresh(type); c.setup(s); run(s, c.duration, () => c.update?.(s, s.time)); assert.ok(c.check(s), s.checkDetail); };
const use = (s, id, mob = s.mob) => { s.inventory.active = { id, count: 9 }; const b = s.manager.animalBehaviors; return b.canInteract(mob, s.player, s.inventory) && b.interact(mob, s.player, s.inventory); };

for (const type of ['cat', 'ocelot', 'wolf', 'fox', 'parrot', 'creeper', 'cow', 'villager', 'turtle', 'spider', 'cave_spider', 'skeleton', 'zombie', 'chicken', 'drowned']) {
  for (const c of petScenarios(type)) test(`Mob Inspector, ${type}: ${c.label}`, () => play(type, c));
}
for (const type of Object.keys(BREEDING_FOODS).filter((t) => t !== 'strider')) {
  test(`${type}: the Inspector's breeding case works`, () => play(type, mobScenarios(type).find((c) => c.id === 'breeding')));
}

test('every food of a kind is taken, also a block in the hand', () => {
  for (const [type, foods] of Object.entries(BREEDING_FOODS)) {
    if (type === 'bee' || type === 'strider') continue;
    for (const food of foods) {
      const s = fresh(type);
      s.player.gamemode = 'survival';
      s.mob.isTamed = true; s.mob.owner = s.player;
      assert.ok(use(s, food), `${type} takes ${food}`);
      assert.ok(s.mob.inLove > 0, `${type} falls in love from ${food}`);
    }
  }
  for (const [type, block] of [['llama', BLOCKS.HAY_BLOCK], ['camel', BLOCKS.CACTUS], ['rabbit', BLOCKS.DANDELION]]) {
    const s = fresh(type); s.mob.isTamed = true;
    assert.ok(use(s, block) && s.mob.inLove > 0, `${type}, from a block`);
  }
});

test('who may breed: tamed, trusting, grown, standing and rested', () => {
  const s = fresh('wolf'), wolf = s.mob;
  assert.ok(!mayBreed(wolf));
  applyWolfTamed(wolf); wolf.owner = s.player;
  assert.ok(readyForLove(wolf));
  wolf.health -= 1; assert.ok(!readyForLove(wolf), 'it heals first'); wolf.health = wolf.maxHealth;
  wolf.isSitting = true; assert.ok(!mayBreed(wolf)); wolf.isSitting = false;
  wolf.breedingCooldown = 300; assert.ok(!readyForLove(wolf)); wolf.breedingCooldown = 0;
  wolf.isBaby = true; assert.ok(!mayBreed(wolf));
  assert.ok(!mayBreed(fresh('mule').mob));
});

test('an axolotl eats from the bucket and gives the water back', () => {
  const s = fresh('axolotl'); s.player.gamemode = 'survival';
  assert.ok(use(s, 'tropical_fish_bucket'));
  assert.equal(s.inventory.storage.at(-1).id, 'water_bucket');
  assert.ok(!use(fresh('axolotl'), 'tropical_fish'), 'not the fish by itself');
});

test('a fox keeps its trust when saved, and grows up with it', () => {
  const s = fresh('fox'), fox = s.mob;
  fox.trustedPlayer = s.player; fox.isBaby = true; fox.babyGrowthTimer = 0.1;
  const state = JSON.parse(JSON.stringify(serializeMobState(fox, { player: s.player })));
  assert.equal(restoreMobState({ type: 'fox', health: 10, maxHealth: 10 }, state, { player: s.player }).trustedPlayer, s.player);
  run(s, 1);
  assert.ok(!fox.isBaby && fox.trustedPlayer === s.player);
});

test('a trusting fox goes for the mob that hurt its player, never for its friends, and forgets after a while', () => {
  const s = fresh('fox'), fox = s.mob;
  s.player.gamemode = 'survival'; s.player.position.set(0, 0, 2); fox.trustedPlayer = s.player;
  const bear = s.manager.spawnMob('polar_bear', 0, 0, -4); bear.frozen = true;
  run(s, 1); assert.ok(!fox.foe, 'a bear that did nothing is left alone');
  s.player.takeDamage(1, bear.mesh.position.clone(), 'polar_bear');
  assert.equal(whoHurt(s.manager, s.player), bear);
  run(s, 3); assert.ok(bear.health < bear.maxHealth);
  run(s, 9); assert.equal(whoHurt(s.manager, s.player), null);
  const pet = s.manager.spawnMob('wolf', 2, 0, 0); applyWolfTamed(pet); pet.owner = s.player; pet.frozen = true;
  s.player.takeDamage(1, pet.mesh.position, 'wolf', pet);
  run(s, 2); assert.equal(pet.health, pet.maxHealth);
});

test('a creeper already about to blow up does not run from a cat; one beyond 6 blocks hunts on', () => {
  const s = fresh('creeper'); s.player.gamemode = 'survival'; s.player.position.set(0, 0, 2);
  s.tick(0.1); assert.ok(s.mob.swelling);
  s.manager.spawnMob('cat', 0, 0, -3).frozen = true;
  s.tick(0.1); assert.ok(s.mob.swelling && !s.mob.isFleeing);
  const t = fresh('creeper'); t.player.gamemode = 'survival'; t.player.position.set(0, 0, 9);
  t.manager.spawnMob('cat', 0, 0, -7).frozen = true;
  t.tick(0.1); assert.ok(!t.mob.isFleeing && t.mob.velocity.z > 0);
});

test('turtle eggs hatch on sand after four to five days, also after saving, and not when broken', () => {
  const s = fresh('turtle'); s.world.dimension = 'overworld';
  const young = () => s.manager.mobs.filter((m) => m.type === 'turtle' && m.isBaby).length;
  s.world.setVoxel(5, -1, 5, BLOCKS.SAND); s.world.setVoxel(8, -1, 5, BLOCKS.SAND);
  s.manager.turtleEggs = new Map();
  s.manager.placeTurtleEggs(5, 0, 5, 3); s.manager.placeTurtleEggs(8, 0, 5, 2);
  assert.equal(s.world.getVoxel(5, 0, 5), BLOCKS.TURTLE_EGG);
  const saved = JSON.parse(JSON.stringify(captureNests(s.manager)));
  assert.ok(saved.every((n) => n.left >= HATCH_SECONDS.min && n.left <= HATCH_SECONDS.max));
  restoreNests(s.manager, saved);
  s.tick(0.1); assert.equal(young(), 0);
  s.world.setVoxel(8, 0, 5, BLOCKS.AIR);
  for (const n of s.manager.turtleEggs.values()) n.left = 0.01;
  s.tick(0.1);
  assert.equal(young(), 3);
  assert.equal(s.world.getVoxel(5, 0, 5), BLOCKS.AIR);
});

test('a jockey keeps its seat uphill too, and gets off when its mount dies', () => {
  for (const [type, id] of [['spider', 'spider_jockey_seat'], ['chicken', 'chicken_jockey_mount']]) {
    const s = fresh(type), c = petScenarios(type).find((it) => it.id === id);
    c.setup(s);
    for (let x = -4; x <= 4; x++) for (let z = 3; z <= 12; z++) s.world.setVoxel(x, 0, z, BLOCKS.STONE);
    s.player.position.y = 1;
    run(s, 6, () => c.update(s));
    assert.ok(s.off < 0.01, `${type}: ${s.off}`);
    assert.equal(s.rider.health, s.rider.maxHealth, 'sitting down is no fall');
    s.manager.damageMob(s.mount, 1000, s.player.position, true, s.player);
    run(s, 2);
    assert.ok(!s.rider.vehicle && s.rider.health > 0, `${type}: the rider is on its own feet`);
  }
});

test('a jockey sits: hips on the mount\'s back, legs forward and apart, clear of its head; and stands when it gets off', () => {
  for (const [type, id] of [['spider', 'spider_jockey_seat'], ['cave_spider', 'cave_spider_jockey_seat'], ['chicken', 'chicken_jockey_mount']]) {
    const s = fresh(type), c = petScenarios(type).find((it) => it.id === id);
    c.setup(s);
    const standing = [0.38, 0];
    run(s, 2, () => c.update(s));
    const { rider, mount } = s, head = new THREE.Box3(), part = new THREE.Box3(), size = mount.mesh.scale.y, baby = rider.mesh.scale.y;
    const inMount = (v) => mount.mesh.worldToLocal(v);
    mount.mesh.rotation.y = rider.mesh.rotation.y; mount.mesh.updateMatrixWorld(true); rider.mesh.updateMatrixWorld(true);
    for (const leg of [rider.leftLeg, rider.rightLeg]) {
      const hip = inMount(leg.localToWorld(new THREE.Vector3(0, 0.375, 0))), foot = inMount(leg.localToWorld(new THREE.Vector3(0, -0.375, 0)));
      assert.ok(foot.z - hip.z > 0.5 * baby / size, `${type}: the leg goes forward, ${foot.z - hip.z}`);
      assert.ok(Math.abs(foot.x) > Math.abs(hip.x) && Math.sign(foot.x) === Math.sign(hip.x), 'and outward');
      assert.ok(hip.y > 0.6 && hip.y < 0.95, `${type}: on its back, ${hip.y}`);
      if (type === 'chicken') for (let i = 0; i <= 20; i++) {
        const p = hip.clone().lerp(foot, i / 20);
        assert.ok(!(p.z > 0.16 && p.z < 0.36 && Math.abs(p.x) < 0.125), 'past the neck, not through it');
      }
    }
    s.manager.damageMob(mount, 1000, s.player.position, true, s.player);
    run(s, 1);
    assert.ok(!rider.ridingPose && Math.abs(rider.leftLeg.position.y - standing[0]) < 0.02, `${type}: it stands again`);
  }
});

test('only wild wolves hunt foxes; one hit by a player during the hunt turns on that player', () => {
  const s = fresh('wolf'), wolf = s.mob; s.player.gamemode = 'survival'; s.player.position.set(0, 0, 5);
  const fox = s.manager.spawnMob('fox', 0, 0, -6); fox.frozen = true;
  applyWolfTamed(wolf); wolf.owner = s.player; wolf.isSitting = false;
  run(s, 4);
  assert.ok(fox.health === fox.maxHealth && !wolf.isAngry, 'a tamed one leaves it alone');
  const wild = s.manager.spawnMob('wolf', 0, 0, 2);
  run(s, 0.2);
  assert.ok(wild.hunting === fox && wild.isAngry && !wolf.isAngry);
  s.manager.damageMob(wild, 1, s.player.position, true, s.player);
  assert.ok(!wild.hunting && wild.angerTarget === s.player);
  assert.equal(s.player.damageEvents, 0);
});

test('a hunt outlasts the range it began in, and ends when the prey gets away; a wall hides the prey', () => {
  const s = fresh('ocelot'); s.player.position.set(0, 0, 100);
  const hen = s.manager.spawnMob('chicken', 0, 0, -14); hen.frozen = true; s.mob.frozen = false;
  run(s, 0.3); assert.equal(s.mob.huntTarget, hen);
  hen.mesh.position.z = s.mob.mesh.position.z - 20; s.tick(1 / 30); assert.equal(s.mob.huntTarget, hen);
  hen.mesh.position.z = s.mob.mesh.position.z - 40; s.tick(1 / 30); assert.equal(s.mob.huntTarget, null);
  const w = fresh('ocelot'); w.player.position.set(0, 0, 100);
  for (let x = -8; x <= 8; x++) for (let y = 0; y < 3; y++) w.world.setVoxel(x, y, -3, BLOCKS.STONE);
  w.manager.spawnMob('chicken', 0, 0, -6).frozen = true; w.mob.frozen = true;
  run(w, 1); assert.ok(!w.mob.huntTarget);
});

test('a fox takes one raw chicken from a stack, not feathers or cooked chicken, and keeps what it carried', () => {
  const s = fresh('fox'), at = new THREE.Vector3(0, 0, -3); s.player.position.set(0, 0, 100);
  s.manager.setFoxHeldItem(s.mob, 'emerald'); s.entities.lie = true;
  s.entities.spawnDroppedItem(at, 'feather', false, 2); s.entities.spawnDroppedItem(at, 'cooked_chicken', false, 1);
  run(s, 4); assert.equal(s.entities.droppedItems.length, 2, 'left alone');
  s.entities.spawnDroppedItem(at, 'chicken', false, 2);
  let chewed = false; run(s, 12, () => { chewed ||= s.mob.meal && s.mob.heldItem === 'chicken' && !!s.mob.heldItemMesh; });
  assert.ok(chewed); assert.equal(s.mob.mealsEaten, 2); assert.equal(s.mob.heldItem, 'emerald');
  assert.deepEqual(s.entities.droppedItems.map((d) => d.itemType), ['feather', 'cooked_chicken']);
});
