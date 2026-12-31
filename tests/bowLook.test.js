// How a bow looks while drawn, and a dying player (src/bowLook.js, playerHands.js, heldItem.js, playerModel.js). The
// Inspector's cases are run by tests/playerShowcase.test.js and the archers' here.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import * as THREE from 'three';
import { BOW_PICTURES, bowCycle, bowPicture } from '../src/bowLook.js';
import { LiveStage, playLive } from '../src/liveStage.js';
import { MobManager } from '../src/mobs.js';
import { poseIllusioner } from '../src/illusionerBehavior.js';
import { runPlayerShowcase } from '../src/playerShowcase.js';

test('the pictures change where Java changes them', () => {
  assert.deepEqual([null, 0, 0.64, 0.65, 0.89, 0.9, 1].map(bowPicture), [0, 1, 1, 2, 2, 3, 3]);
  for (const name of BOW_PICTURES) assert.ok(existsSync(new URL(`../public/assets/items/${name}.png`, import.meta.url)), name);
  assert.equal(bowCycle(1.5), 1);
  assert.equal(bowCycle(2), 0);
});

test('the Inspector cases pass', () => {
  for (const result of runPlayerShowcase(['bow', 'bow-pull', 'bow-eyes', 'death', 'death-red'])) assert.ok(result.ok, `${result.title}\n${result.detail}`);
});

test('an illusioner draws its bow with both arms up, and drops them to cast', () => {
  const mob = new MobManager(new THREE.Scene(), { getVoxel: () => 0, getSurfaceHeight: () => 0 }, {}, null).spawnMob('illusioner', 0, 0, 0);
  const picture = () => mob.archer.bowPictures.indexOf(mob.bow.material.map);
  poseIllusioner(mob, 0);
  assert.equal(picture(), 0);
  mob.target = {};
  const pulls = [0.9, 0.3, 0.05].map((cooldown) => { mob.shootCooldown = cooldown; poseIllusioner(mob, 0); return picture(); });
  assert.deepEqual(pulls, [1, 2, 3]);
  assert.ok(mob.arms.every((arm) => arm.rotation.x < -1.5));
  mob.casting = 'blindness';
  poseIllusioner(mob, 0);
  assert.equal(picture(), 0);
});

test('the archer of the shield cases has its bow fully drawn as it shoots', () => {
  const stage = new LiveStage().begin({ live: { arrows: { at: [1.5] } } }), seen = [];
  while (stage.t < 2) { stage.tick(1 / 60); seen.push([stage.t, stage.others.archer.bowDraw]); }
  assert.equal(seen.find(([t]) => t > 0.4)[1], 0);
  assert.ok(Math.max(...seen.map(([, draw]) => draw)) > 0.95);
  assert.equal(seen.at(-1)[1], 0);
});

test('a player killed on the stage has no health and is red until it gets up', () => {
  let red = false;
  const stage = playLive({ live: { effects: [['wither', 4]], health: 1 } }, 3, ({ player }) => {
    if (player.isDead) { assert.equal(player.health, 0); red ||= player.model.baseMaterial.emissive.r > 0; }
  });
  assert.ok(red);
  stage.begin({}); stage.tick(1 / 60);
  assert.equal(stage.player.model.baseMaterial.emissive.r, 0);
});
