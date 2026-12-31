// The shulker's shell (src/shulkerShell.js): the Mob Inspector's cases for it, run in Node, and what a save keeps.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createMobDebugSession } from '../src/mobDebugSession.js';
import { specificScenarios } from '../src/mobSpecificScenarios.js';
import { MobManager } from '../src/mobs.js';
import { serializeMobState, restoreMobState } from '../src/mobState.js';
import { shulkerDamage, holdShulker } from '../src/shulkerShell.js';

for (const scenario of specificScenarios('shulker')) test(`Inspector: ${scenario.label}`, () => {
  const session = createMobDebugSession(new THREE.Scene(), () => {});
  session.reset('shulker');
  scenario.setup(session);
  const dt = 0.05;
  for (let t = 0; t < scenario.duration; t += dt) { scenario.update?.(session, t, dt); session.tick(dt); }
  assert.ok(scenario.check(session), session.checkDetail);
});

test('the reduction never heals, and only a closed shulker has it', () => {
  assert.equal(shulkerDamage({ type: 'shulker', shellOpen: false }, 3), 0);
  assert.equal(shulkerDamage({ type: 'shulker', shellOpen: true }, 3), 3);
  assert.equal(shulkerDamage({ type: 'zombie', shellOpen: false }, 3), 3);
});

test('a save keeps the shell as it was; a teleport moves a shulker and a push does not', () => {
  const manager = new MobManager(new THREE.Scene(), { getVoxel: () => 0, getSurfaceHeight: () => 0 }, {}, null);
  const a = manager.spawnMob('shulker', 0, 0, 0);
  a.shellOpen = false; a.shellTimer = 3;
  const b = manager.spawnMob('shulker', 5, 0, 0);
  restoreMobState(b, serializeMobState(a));
  assert.deepEqual([b.shellOpen, b.shellTimer], [false, 3]);
  holdShulker(b);
  const { x } = b.mesh.position;
  b.mesh.position.x += 0.4; holdShulker(b);
  assert.equal(b.mesh.position.x, x);
  b.mesh.position.x += 20; holdShulker(b);
  assert.equal(b.mesh.position.x, x + 20);
});

test('shut, the lid comes down round the base: a block high, with no gap', () => {
  const mob = new MobManager(new THREE.Scene(), { getVoxel: () => 0, getSurfaceHeight: () => 0 }, {}, null).spawnMob('shulker', 0, 0, 0);
  const size = new THREE.Box3().setFromObject(mob.mesh).getSize(new THREE.Vector3());
  assert.ok(Math.abs(size.y - 1) < 1e-6, `${size.y} high`);
  const lid = new THREE.Box3().setFromObject(mob.lidMesh), base = new THREE.Box3().setFromObject(mob.shellMesh);
  assert.ok(lid.min.y < base.max.y);
});
