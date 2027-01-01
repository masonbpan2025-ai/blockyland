// The cactus (src/cactus.js): it pricks whoever touches it, and of two towers side by side the lower breaks.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { BLOCKS } from '../src/blocks.js';
import { cactusBreaks, touchesCactus } from '../src/cactus.js';
import { playLive } from '../src/liveStage.js';
import { createDebugWorld, createMobDebugSession } from '../src/mobDebugSession.js';
import { placeScenarios } from '../src/placeScenarios.js';
import { playerWorksScenarios } from '../src/playerWorksScenarios.js';
import { World } from '../src/world.js';

const worldOf = (...towers) => { const w = createDebugWorld(); for (const [x, z, bottom, height] of towers) for (let y = 0; y < height; y++) w.setVoxel(x, bottom + y, z, BLOCKS.CACTUS); return w; };
const broken = (w, ...at) => cactusBreaks(w, ...at).map((c) => c.join()).sort();

for (const c of [...placeScenarios(), ...playerWorksScenarios()].filter((c) => c.id.includes('cactus'))) test(`Player Inspector: ${c.title}`, () => { const { ok, detail } = c.run(); assert.ok(ok, detail); });

test('every face pricks: four sides, top and underside; near it or corner to corner does not', () => {
  const w = worldOf([0, 0, 5, 1]), at = (x, y, z) => touchesCactus(w, new THREE.Vector3(x, y, z), 0.6, 1.8);
  for (const p of [[1.35, 5, 0.5], [-0.35, 5, 0.5], [0.5, 5, 1.35], [0.5, 5, -0.35], [0.5, 6, 0.5], [0.5, 3.15, 0.5]]) assert.ok(at(...p), p.join());
  for (const p of [[1.6, 5, 0.5], [0.5, 6.3, 0.5], [0.5, 2.9, 0.5], [1.35, 5, 1.35], [1.35, 6, 0.5]]) assert.ok(!at(...p), p.join());
});

test('1 health every half second, in Survival only', () => {
  const on = (mode) => playLive({ live: { mode, start: [0.5, 0.5], height: 1, hunger: 10, blocks: [[0, 0, 0, BLOCKS.CACTUS]] } }, 2.25).player.health;
  assert.ok([15, 16].includes(on('survival')), `${on('survival')}`);
  assert.equal(on('creative'), 20);
});

test('a mob is hurt as often, and can die of it', () => {
  const s = createMobDebugSession(new THREE.Scene()); s.reset('pig'); s.mob.frozen = true;
  s.mob.mesh.position.set(0.5, 1, 0.5); s.world.setVoxel(0, 0, 0, BLOCKS.CACTUS);
  const before = s.mob.health;
  s.manager.game ??= {};
  for (let i = 0; i < 60; i++) { s.mob.mesh.position.set(0.5, 1, 0.5); s.tick(1 / 30); }
  assert.ok([4, 5].includes(before - s.mob.health), `lost ${before - s.mob.health}`);
  for (let i = 0; i < 150 && s.mob.health > 0; i++) { s.mob.mesh.position.set(0.5, 1, 0.5); s.tick(1 / 30); }
  assert.ok(s.mob.health <= 0);
});

test('towers: the lower breaks, equal ones both, several at once, corners and gaps none', () => {
  assert.deepEqual(broken(worldOf([0, 0, 0, 9]), 0, 8, 0), [], 'alone, as high as you like');
  assert.deepEqual(broken(worldOf([0, 0, 0, 1], [1, 0, 0, 2]), 0, 0, 0), ['0,0,0']);
  assert.deepEqual(broken(worldOf([0, 0, 0, 2], [1, 0, 0, 1]), 0, 1, 0), ['1,0,0']);
  assert.deepEqual(broken(worldOf([0, 0, 0, 1], [0, 1, 0, 1]), 0, 0, 0), ['0,0,0', '0,0,1']);
  assert.deepEqual(broken(worldOf([0, 0, 0, 2], [1, 0, 0, 1], [-1, 0, 0, 3]), 0, 1, 0), ['0,0,0', '0,1,0', '1,0,0']);
  assert.deepEqual(broken(worldOf([0, 0, 0, 2], [1, 1, 0, 2], [2, 0, 0, 2]), 0, 1, 0), []);
  assert.deepEqual(broken(worldOf([0, 0, 0, 2], [1, 0, 2, 2]), 0, 1, 0), [], 'one that begins above the other');
  assert.deepEqual(broken(worldOf([0, 0, 0, 2], [1, 0, 1, 1]), 0, 1, 0), ['1,1,0'], 'on uneven ground');
});

test('no two cactuses grow side by side in a desert', () => {
  const world = new World(4289, 'desert');
  let found = 0;
  for (let cx = 0; cx < 5; cx++) for (let cz = 0; cz < 5; cz++) world.getOrCreateChunk(cx, cz);
  for (let x = 0; x < 80; x++) for (let z = 0; z < 80; z++) for (let y = 10; y < 60; y++) if (world.getVoxel(x, y, z) === BLOCKS.CACTUS) {
    found++;
    assert.ok(world.getVoxel(x + 1, y, z) !== BLOCKS.CACTUS && world.getVoxel(x, y, z + 1) !== BLOCKS.CACTUS, `${x},${y},${z}`);
  }
  assert.ok(found > 10, `${found} found`);
});
