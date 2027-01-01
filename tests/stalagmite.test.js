// Falling onto a stalagmite (src/stalagmite.js): N blocks cost 2N on one a block high, 3N on one two high.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { BLOCKS } from '../src/blocks.js';
import { playLive } from '../src/liveStage.js';
import { createMobDebugSession } from '../src/mobDebugSession.js';
import { stalagmiteHeight, stalagmiteDamage } from '../src/stalagmite.js';

const spike = (n) => Array.from({ length: n }, (_, y) => [0, y, 0, BLOCKS.POINTED_DRIPSTONE]);
/** What a fall of `fall` blocks onto the tip of a stalagmite `n` blocks high costs the player. */
const lost = (n, fall, live = {}) => 20 - playLive({ live: { start: [0.5, 0.5], hunger: 10, blocks: spike(n), height: n + fall, ...live } }, 3).player.health;

test('a player: 2N on one block, 3N on two, 4N on three', () => {
  for (const fall of [1, 2, 3, 4]) assert.deepEqual([lost(1, fall), lost(2, fall), lost(3, fall)], [2 * fall, 3 * fall, 4 * fall], `from ${fall}`);
  assert.equal(lost(1, 9), 18, 'the ordinary fall damage is not added');
  assert.equal(lost(2, 7), 20, 'and it kills');
  assert.equal(lost(1, 3, { start: [2.5, 0.5] }), 1, 'beside it, an ordinary fall of 4');
});

test('nothing without a fall from above the tip, in Creative or with Slow Falling', () => {
  assert.equal(lost(1, -1), 0, 'standing in it');
  assert.equal(lost(1, 0), 0, 'stepping down beside its tip');
  assert.equal(lost(2, 3, { mode: 'creative' }), 0);
  assert.equal(lost(2, 3, { effects: [['slow_falling', 1]] }), 0);
});

test('mobs too, each by its own way of falling; the ones no fall hurts are not hurt', () => {
  const cost = (type, n, fall, before = () => {}) => {
    const s = createMobDebugSession(new THREE.Scene());
    s.reset({ type });
    for (let x = -2; x <= 2; x++) for (let z = -2; z <= 2; z++) for (let y = 0; y < n; y++) s.world.setVoxel(x, y, z, BLOCKS.POINTED_DRIPSTONE);
    Object.assign(s.mob, { health: 100, maxHealth: 100, onGround: false });
    s.mob.mesh.position.y = n + fall; s.mob.velocity.y = 0;
    before(s.mob);
    for (let i = 0; i < 90; i++) s.tick(1 / 60);
    return 100 - s.mob.health;
  };
  for (const type of ['cow', 'zombie', 'horse', 'donkey', 'strider', 'fox']) assert.deepEqual([cost(type, 1, 3), cost(type, 2, 3)], [6, 9], type);
  assert.equal(cost('iron_golem', 1, 3), 0);
  assert.equal(cost('cow', 1, 3, (m) => m.applyStatusEffect('slow_falling', 30, 1)), 0);
});

test('what hangs from the ceiling is no stalagmite', () => {
  const world = { getVoxel: (x, y) => (y >= 0 && y < 3 ? BLOCKS.POINTED_DRIPSTONE : BLOCKS.AIR), structureOrientations: new Map([['0,2,0', { verticalDirection: 'down' }]]) };
  assert.equal(stalagmiteHeight(world, 0, 2, 0), 0);
  assert.equal(stalagmiteHeight(world, 0, 0, 0), 2, 'and a hanging one above does not make it higher');
  assert.equal(stalagmiteDamage(world, 0.5, 2, 0.5, 9), null);
});
