import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { MobManager } from '../src/mobs.js';
import { Inventory } from '../src/inventory.js';
import { serializeMobState, restoreMobState } from '../src/mobState.js';
import { poseSkeletonBow, skeletonBowDrop } from '../src/skeletonBow.js';
import { specificScenarios } from '../src/mobSpecificScenarios.js';

const ARCHERS = ['skeleton', 'stray', 'bogged', 'parched'];
const managerFixture = () => new MobManager(new THREE.Scene(), { getVoxel: () => 0, getSurfaceHeight: () => 0 }, {}, null);
/** The side of its body the bow is on: it faces +z, so its left is +x. */
const bowSide = (mob) => (mob.bowVisual.parent.position.x > 0 ? 'left' : 'right');

test('every archer skeleton holds a bow in its main hand, half of them the left', () => {
  const manager = managerFixture();
  for (const type of ARCHERS) {
    let left = 0;
    for (let i = 0; i < 300; i++) {
      const mob = manager.spawnMob(type, 0, 0, 0);
      assert.ok(mob.bowVisual?.visible, `${type} holds a bow`);
      assert.equal(bowSide(mob), mob.leftHanded ? 'left' : 'right');
      left += mob.leftHanded;
      manager.removeMob(mob);
    }
    assert.ok(left > 100 && left < 200, `${type}: ${left} of 300 left-handed`);
  }
});

test('the hand comes back from a save', () => {
  const manager = managerFixture();
  for (const leftHanded of [true, false]) {
    const saved = serializeMobState(manager.spawnMob('skeleton', 0, 0, 0, { leftHanded }));
    const mob = manager.spawnMob('skeleton', 0, 0, 0, { leftHanded: !leftHanded });
    restoreMobState(mob, saved); poseSkeletonBow(mob);
    assert.equal(bowSide(mob), leftHanded ? 'left' : 'right');
  }
});

test('aiming brings both hands forward, together at the bow', () => {
  const manager = managerFixture();
  for (const leftHanded of [true, false]) {
    const mob = manager.spawnMob('skeleton', 0, 0, 0, { leftHanded });
    mob.aiming = true; mob.shootCooldown = 0.05; poseSkeletonBow(mob); mob.mesh.updateMatrixWorld(true);
    const hands = [mob.leftArm, mob.rightArm].map((arm) => new THREE.Vector3(0, -0.75, 0).applyMatrix4(arm.matrixWorld));
    for (const hand of hands) assert.ok(hand.z > 0.6, 'in front of it');
    assert.ok(hands[0].distanceTo(hands[1]) < 0.6, 'near each other');
    assert.equal(mob.bowVisual.material.map, mob.bowPictures[3], 'fully drawn');
    // The picture's arrow points to its top left corner.
    const corner = (x, y) => new THREE.Vector3(x, y, 0).applyMatrix4(mob.bowVisual.matrixWorld);
    const arrow = corner(-0.5, 0.5).sub(corner(0.5, -0.5)).normalize();
    assert.ok(arrow.z > 0.9, `the arrow points at the target (${arrow.toArray().map((n) => n.toFixed(2))})`);
  }
});

test('the bow drops now and then, worn but never broken, and only for a player or tame wolf', () => {
  const drops = (mob, n = 40000) => Array.from({ length: n }, () => skeletonBowDrop({ bowVisual: {}, ...mob })).filter(Boolean);
  const share = (mob) => drops(mob).length / 40000;
  assert.ok(Math.abs(share({ playerDamaged: true }) - 0.085) < 0.01);
  assert.ok(Math.abs(share({ wolfKilled: true, lootingLevel: 3 }) - 0.115) < 0.01);
  assert.equal(drops({}).length, 0);
  assert.equal(skeletonBowDrop({ playerDamaged: true }, () => 0), null, 'a mob without a bow drops none');
  const lucky = (wear) => { let n = 0; return skeletonBowDrop({ bowVisual: {}, playerDamaged: true }, () => (n++ ? wear : 0)); };
  assert.equal(lucky(0).durability, 1);
  assert.equal(lucky(0.999999).durability, 384);
  assert.ok(new Set(drops({ playerDamaged: true }).map((b) => b.durability)).size > 200, 'random');
});

test('a dropped bow keeps its wear when it is picked up', () => {
  const inventory = new Inventory();
  inventory.addItem({ ...skeletonBowDrop({ bowVisual: {}, playerDamaged: true }, () => 0.05), count: 1 });
  const bow = [...inventory.hotbar, ...inventory.storage].find((s) => s?.id === 'bow');
  assert.equal(bow.durability, 20);
  assert.equal(bow.maxDurability, 384);
});

test('the Inspector lists the bow cases for every archer', () => {
  for (const type of ARCHERS) {
    const ids = specificScenarios(type).map((c) => c.id);
    for (const id of ['archer_aims', 'archer_hands', 'archer_drops_bow', 'archer_bow_chance']) assert.ok(ids.includes(id), `${type} ${id}`);
  }
});
