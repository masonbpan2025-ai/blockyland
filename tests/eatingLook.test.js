// How eating looks (eatMotion.js): at the mouth in first and third person, for others too, with crumbs of the food.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { bitesBetween, eatMotion, isDrink } from '../src/eatMotion.js';
import { FoodCrumbs } from '../src/foodCrumbs.js';
import { HeldItemRenderer } from '../src/heldItem.js';
import { ItemVisuals } from '../src/itemVisuals.js';
import { EatingController } from '../src/eating.js';
import { LiveStage } from '../src/liveStage.js';

test('the food comes up within a few ticks, then bobs; seven bites in 1.6 s', () => {
  assert.equal(eatMotion(0, 1.6).raise, 0);
  assert.ok(eatMotion(0.2, 1.6).raise > 0.95);
  assert.equal(eatMotion(0.2, 1.6).bob, 0, 'not in the first fifth');
  assert.ok(Math.max(...[0.5, 0.6, 0.7].map((t) => eatMotion(t, 1.6).bob)) > 0.9);
  let bites = 0;
  for (let t = 0; t < 1.6; t += 1 / 60) bites += bitesBetween(t, t + 1 / 60, 1.6);
  assert.equal(bites, 6);
  assert.equal(bitesBetween(0, 1.6, 1.6), 6, 'whatever the frame rate');
  assert.ok(isDrink('potion_of_swiftness') && isDrink('honey_bottle') && !isDrink('bread'));
});

test('in first person the food is in the middle of the view, low, and facing the player', () => {
  const r = new HeldItemRenderer(new THREE.PerspectiveCamera(), {});
  r.setItem({ id: 'bread', count: 1 });
  const middle = () => { r.scene.updateMatrixWorld(true); return r.currentMesh.getWorldPosition(new THREE.Vector3()); };
  r.update(0, 0, null);
  const rest = middle();
  r.update(0, 0, 0.3);
  const at = middle();
  assert.ok(rest.x > 0.3 && Math.abs(at.x) < 0.06, `from ${rest.x} to ${at.x}`);
  assert.ok(at.y > -0.4 && at.y < -0.2 && at.z < -0.8);
  assert.ok(new THREE.Vector3(0, 0, 1).applyQuaternion(r.currentMesh.getWorldQuaternion(new THREE.Quaternion())).z > 0.8);
  r.update(0, 0, null);
  assert.ok(middle().distanceTo(rest) < 1e-9, 'and back');
  r.unsubscribePack(); r.unsubscribeSkin();
});

test('eating drops crumbs with every bite and more at the last; a drink none', () => {
  for (const [id, sound, wanted] of [['bread', null, [5, 5, 5, 5, 5, 5, 16]], ['potion', () => {}, []], ['honey_bottle', null, []]]) {
    const item = { id, count: 1 }, crumbs = [], g = { player: {}, inventory: { activeSlot: 0, getActiveItem: () => item }, onBite: (_, n) => crumbs.push(n), finishEating() {} };
    const eating = new EatingController(g);
    eating.start(item, { sound });
    for (let i = 0; i < 60 && eating.active; i++) eating.update(1 / 20);
    assert.deepEqual(crumbs, wanted, id);
  }
  const scene = new THREE.Scene(), crumbs = new FoodCrumbs(scene, () => new ItemVisuals(null));
  crumbs.bite({ position: new THREE.Vector3(1, 0, 1), yaw: 0 }, 'bread', 5);
  assert.equal(scene.children.length, 5);
  for (const { position: p } of scene.children) assert.ok(p.z < 0.6 && p.y > 0.6 && p.y < 1.4, 'before the face');
  for (let i = 0; i < 130; i++) crumbs.update(1 / 60);
  assert.equal(scene.children.length, 0, 'they are gone within two seconds');
});

test('on the stage the arm goes up while it eats and down after, crumbs falling', () => {
  const stage = new LiveStage();
  stage.setVisuals(new ItemVisuals(null));
  stage.begin({ main: 'cooked_beef', live: { hunger: 10, eat: 0.5 } });
  const { player } = stage;
  stage.step(0.4);
  assert.equal(player.bodyState.rightArmPose, 'item');
  stage.step(0.5); stage.step(0.4);
  assert.equal(player.bodyState.rightArmPose, 'eat');
  assert.ok(player.model.rightArm.rotation.x > 1.2 && stage.crumbs.crumbs.length > 0);
  for (let i = 0; i < 8; i++) stage.step(0.5);
  assert.ok(player.hunger === 18 && player.model.rightArm.rotation.x < 0.6 && stage.crumbs.crumbs.length === 0);
});
