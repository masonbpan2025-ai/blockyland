// Riding a pig and a zombie horse as the wiki's pages say (pigRiding.js, undeadHorseBehavior.js, animalBehaviors.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { BLOCKS } from '../src/blocks.js';
import { MobManager } from '../src/mobs.js';
import { serializeMobState, restoreMobState } from '../src/mobState.js';
import { PIG_RIDDEN_SPEED, pigSpeed } from '../src/pigRiding.js';

function fixture() {
  const world = { water: 0, getVoxel(x, y) { return y < 1 ? BLOCKS.STONE : y < this.water ? BLOCKS.WATER : BLOCKS.AIR; } };
  const drops = [], quiet = new Proxy({}, { get: () => () => {} });
  const manager = new MobManager(new THREE.Scene(), world, quiet, { spawnParticleBurst() {}, spawnDroppedItem: (_, id) => drops.push(id), spawnXpOrbs() {} });
  const hands = { main: null, off: null };
  const inventory = { getActiveItem: () => hands.main, getOffhandItem: () => hands.off, consumeActiveItem() { if (!--hands.main.count) hands.main = null; } };
  const player = { position: new THREE.Vector3(9, 1, 9), velocity: new THREE.Vector3(), keys: {}, gamemode: 'survival', inventory, camera: { getWorldDirection: (v) => v.set(1, 0, 0) }, takeDamage() {} };
  const b = manager.animalBehaviors, use = (mob, item) => { hands.main = item ? { count: 1, ...item } : null; return b.canInteract(mob, player, inventory) && b.interact(mob, player, inventory); };
  return { world, manager, player, hands, drops, b, use, run: (s) => { for (let i = 0; i < s * 60; i++) manager.update(1 / 60, player); } };
}
const speed = (mob) => Math.hypot(mob.velocity.x, mob.velocity.z);

test('a saddled pig goes where its rider looks, only with a carrot on a stick in a hand', () => {
  const f = fixture(), pig = f.manager.spawnMob('pig', 0, 1, 0);
  assert.equal(f.use(pig, null), false, 'no saddle, no ride');
  assert.equal(f.use(pig, { id: 'saddle' }), true);
  assert.equal(f.use(pig, null), true);
  assert.equal(f.player.ridingMob, pig);
  f.player.keys = { KeyW: true, KeyA: true };
  f.run(1);
  assert.ok(Math.hypot(pig.mesh.position.x, pig.mesh.position.z) < 0.05, 'the keys do not steer it');
  f.player.keys = {};
  for (const hand of ['main', 'off']) {
    f.hands.main = f.hands.off = null;
    f.hands[hand] = { id: 'carrot_on_a_stick', count: 1 };
    const from = pig.mesh.position.x;
    f.b.updateMountSteering(1 / 60, f.player, {});
    assert.ok(Math.abs(pig.velocity.x - PIG_RIDDEN_SPEED) < 1e-9 && Math.abs(pig.velocity.z) < 1e-9, hand);
    f.run(1);
    assert.ok(pig.mesh.position.x > from + 1.5, 'and it gets there');
  }
  f.player.keys = { ShiftLeft: true };
  f.run(0.1);
  assert.equal(f.player.ridingMob, null, 'Shift gets off');
  assert.equal(f.use(pig, { id: 'shears' }), true);
  assert.ok(!pig.isSaddled && !pig.hasSaddle && f.drops.includes('saddle'), 'shears take the saddle off');
});

test('the stick speeds a pig up to 2.15 times and back, over 7 to 35 s, wears by 7 and ends as a fishing rod', () => {
  for (const [roll, seconds] of [[0, 7], [0.9999, 35]]) {
    const f = fixture(), pig = f.manager.spawnMob('pig', 0, 1, 0), stick = { id: 'carrot_on_a_stick', count: 1, durability: 25 };
    f.use(pig, { id: 'saddle' }); f.use(pig, null);
    f.hands.main = stick;
    f.manager.random = () => roll;
    assert.equal(f.b.handleActiveItemUse(f.player, f.player.inventory), true);
    assert.deepEqual([pig.boostDuration, stick.durability], [seconds, 18]);
    assert.equal(f.b.handleActiveItemUse(f.player, f.player.inventory), false, 'not again while it lasts');
    assert.equal(stick.durability, 18);
    pig.boostRemaining = seconds / 2;
    assert.ok(Math.abs(pigSpeed(pig) / PIG_RIDDEN_SPEED - 2.15) < 1e-9);
    for (const left of [11, 4, 64]) { pig.boostRemaining = 0; f.b.handleActiveItemUse(f.player, f.player.inventory); assert.equal(stick.durability, left); }
    assert.equal(stick.id, 'fishing_rod');
  }
});

test('water over its head takes the rider off a pig; a baby pig takes no saddle', () => {
  const f = fixture(), pig = f.manager.spawnMob('pig', 0, 1, 0);
  f.use(pig, { id: 'saddle' }); f.use(pig, null);
  f.world.water = 4;
  f.b.updateMountSteering(1 / 60, f.player, {});
  assert.equal(f.player.ridingMob, null);
  const baby = f.manager.spawnMob('pig', 5, 1, 0);
  baby.isBaby = true;
  assert.equal(f.use(baby, { id: 'saddle' }), false);
});

test('a wild zombie horse takes no saddle and throws its rider until it is tame, sooner when fed', () => {
  const f = fixture(), horse = f.manager.spawnMob('zombie_horse', 0, 1, 0);
  f.use(horse, { id: 'saddle' });
  assert.ok(!horse.hasSaddle && f.hands.main?.count === 1, 'the saddle stays in the hand');
  f.use(horse, { id: 'red_mushroom' });
  assert.equal(horse.temper, 3);
  f.manager.random = () => 0.05;
  let rides = 0;
  while (!horse.isTamed && rides < 9) {
    assert.equal(f.use(horse, null), true);
    rides++;
    for (let i = 0; i < 3.2 * 60 && f.player.ridingMob; i++) f.b.updateMountSteering(1 / 60, f.player, {});
    if (!horse.isTamed) assert.equal(f.player.ridingMob, null, 'thrown off');
  }
  assert.equal(rides, 2, 'thrown once at temper 3, tame at 8 with a roll of 5');
  assert.equal(f.player.ridingMob, horse, 'and stays on');
  f.player.keys = { KeyW: true };
  f.b.updateMountSteering(1 / 60, f.player, {});
  assert.equal(speed(horse), 0, 'no steering without a saddle');
  f.b.dismount(f.player);
  assert.equal(f.use(horse, { id: 'saddle' }), true);
  f.use(horse, null);
  f.b.updateMountSteering(1 / 60, f.player, {});
  assert.ok(speed(horse) >= 9.2 && speed(horse) <= 12.3, `${speed(horse)} blocks a second`);
});

test('a tamed zombie horse is still tame, and as fast, in a loaded world; a skeleton horse needs no taming', () => {
  const f = fixture(), horse = f.manager.spawnMob('zombie_horse', 0, 1, 0);
  Object.assign(horse, { isTamed: true, temper: 40 });
  const back = fixture().manager.spawnMob('zombie_horse', 0, 1, 0);
  restoreMobState(back, JSON.parse(JSON.stringify(serializeMobState(horse))));
  assert.deepEqual([back.isTamed, back.temper, back.movementSpeed, back.jumpStrength], [true, 40, horse.movementSpeed, horse.jumpStrength]);
  const bones = f.manager.spawnMob('skeleton_horse', 5, 1, 0, { isTrap: false });
  assert.equal(f.use(bones, { id: 'saddle' }), true);
  f.use(bones, null);
  f.run(4);
  assert.equal(f.player.ridingMob, bones);
  f.b.dismount(f.player);
  const camel = f.manager.spawnMob('camel', 9, 1, 0);
  assert.equal(f.use(camel, null), true, 'and a camel is got on with an empty hand');
  assert.equal(f.player.ridingMob, camel);
});
