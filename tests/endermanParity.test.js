// Enderman parity with https://minecraft.wiki/w/Enderman
//
// The audit recorded endermen at 60 HP against a reference of 40 and a hitbox differing
// from the reference. Both are pinned here. Two further defects were found while fixing
// them: the mob was named with a tournament alias rather than the species name, and it was
// flagged `isBoss`, which fed a boss-only knockback factor.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { MobManager } from '../src/mobs.js';
import { EntityManager } from '../src/entities.js';
import { BLOCKS } from '../src/blocks.js';
import { provoke, ENDERMAN_CHASE_SPEED } from '../src/endermanBehavior.js';
import { createMobDebugSession } from '../src/mobDebugSession.js';

function fixture() {
  const scene = new THREE.Scene();
  const sounds = new Proxy({}, { get: () => () => {} });
  const world = { getVoxel: (x, y, z) => (y < 1 ? BLOCKS.STONE : BLOCKS.AIR), getHeightAt: () => 0 };
  const entities = new EntityManager(scene, world, sounds);
  const manager = Object.assign(Object.create(MobManager.prototype), {
    world, scene, sounds, entities, mobs: [], arrows: [], customProjectiles: [],
    textures: { enderman: new THREE.Texture() },
    isBlockSolid: (x, y, z) => world.getVoxel(x, y, z) === BLOCKS.STONE
  });
  const player = { position: new THREE.Vector3(50, 1, 50), gamemode: 'survival', health: 20, keys: {}, takeDamage() {} };
  manager.game = { player, difficulty: 'normal', weather: { weatherType: 'clear' }, controls: {} };
  return { manager, entities, player };
}

test('endermen have the reference 40 HP, not the previously implemented 60', () => {
  const { manager } = fixture();
  const enderman = manager.spawnEnderman(0, 1, 0);
  assert.equal(enderman.maxHealth, 40, 'wiki: 40 HP (raised from 20 in Beta 1.9-pre3)');
  assert.equal(enderman.health, 40);
});

test('the enderman hitbox matches the wiki', () => {
  assert.deepEqual(manager_dims(), { width: 0.6, height: 2.9 }, 'wiki: 0.6 wide, 2.9 tall');
  const { manager } = fixture();
  const enderman = manager.spawnEnderman(0, 1, 0);
  assert.deepEqual([enderman.width, enderman.height], [0.6, 2.9], 'and the instance carries it');
});

function manager_dims() {
  const { manager } = fixture();
  return manager.getMobDimensions('enderman');
}

test('a wild enderman is named as the species, not with the tournament alias', () => {
  const { manager } = fixture();
  const enderman = manager.spawnEnderman(0, 1, 0);
  assert.equal(enderman.name, 'Enderman');
  assert.ok(!/Martial Arts/.test(enderman.name), 'the arena alias must not leak onto the species');
});

test('an enderman is neutral, not a boss', () => {
  const { manager } = fixture();
  const enderman = manager.spawnEnderman(0, 1, 0);
  // `isBoss` feeds a boss-only knockback factor in damageMob, which endermen never had.
  assert.equal(enderman.isBoss, false, 'wiki: endermen are neutral mobs');

  // A neutral mob takes full knockback: the boss factor would cut it to a quarter.
  manager.damageMob(enderman, 1, new THREE.Vector3(0, 1, 2));
  const knock = Math.hypot(enderman.knockback?.x || 0, enderman.knockback?.z || 0);
  assert.ok(knock > 2, `a neutral mob should take real knockback, got ${knock}`);
});

test('endermen always drop an ender pearl', () => {
  const { manager } = fixture();
  const enderman = manager.spawnEnderman(0, 1, 0);
  assert.deepEqual(manager.getMobDeathDrops(enderman, () => 0.99), [['ender_pearl', false, 1, 1]],
    'this game\'s own rule; the wiki has 0-1');
});

test('an enderman carrying a block always drops it, on top of its normal loot', () => {
  const { manager } = fixture();
  const carrying = manager.spawnEnderman(0, 1, 0, { carriedBlock: BLOCKS.GRASS_BLOCK });
  assert.equal(carrying.carriedBlock, BLOCKS.GRASS_BLOCK);
  const rows = manager.getMobDeathDrops(carrying, () => 0.99);
  assert.deepEqual(rows[0], ['ender_pearl', false, 1, 1], 'the pearl row is still there');
  assert.deepEqual(rows[rows.length - 1], [BLOCKS.GRASS_BLOCK, true, 1, 1],
    'wiki: 100% chance of dropping the block it is holding');

  // Without a carried block there is no extra row.
  const empty = manager.spawnEnderman(4, 1, 0);
  assert.equal(manager.getMobDeathDrops(empty, () => 0.99).length, 1);
});

test('unimplemented enderman behaviour is not falsely claimed', () => {
  // These are documented as adaptations, so pin the fact that they are absent rather than
  // leaving a future reader to assume they exist.
  const { manager, player } = fixture();
  const enderman = manager.spawnEnderman(0, 1, 0);
  enderman.mesh.position.set(0, 1, 0);
  player.position.set(0, 1, 0);
  const before = enderman.mesh.position.clone();
  for (let i = 0; i < 60; i++) manager.update(1 / 60, player);
  // It still runs its own pursuit/teleport hooks; the point is that no block-carry or
  // stare state machinery exists to observe.
  assert.equal(enderman.carriedBlock ?? null, null, 'no block is picked up by the AI yet');
  assert.ok(before, 'sanity: the mob had a position to compare');
});

test('the Inspector can spawn the enderman and reports the reference health', () => {
  const s = createMobDebugSession(new THREE.Scene(), () => {});
  const enderman = s.reset('enderman');
  assert.equal(enderman.type, 'enderman');
  assert.equal(s.snapshot().health, 40, 'Inspector telemetry shows 40 HP');
  assert.equal(s.snapshot().maxHealth, 40);
  assert.equal(s.snapshot().carriedBlock, null, 'and reports no carried block');
  s.tick(1 / 60);
  assert.equal(s.snapshot().health, 40);
});

test('other enderman teleport and pursuit behaviour still works', () => {
  const { manager, player } = fixture();
  player.position.set(50, 1, 50);
  const enderman = manager.spawnEnderman(40, 1, 40);
  manager.teleportEnderman(enderman);
  const distFromSpawn = Math.max(Math.abs(enderman.mesh.position.x - 40), Math.abs(enderman.mesh.position.z - 40));
  assert.ok(distFromSpawn > 0 && distFromSpawn <= 33, 'teleports, within 32 blocks each way');
  assert.ok(enderman.mesh.position.distanceTo(new THREE.Vector3(0, 24.5, 0)) > 20,
    'and never snaps to the tournament arena');

  enderman.mesh.position.set(45, 1, 50);

  // NEUTRAL first.
  //
  // This used to assert that an untouched enderman "pursues the player", which is the tournament arena rule
  // applied to the species: it teleported toward the player within five seconds of the world loading and
  // chased them unprovoked. A wild enderman ignores you until you provoke it, so the assertion is inverted
  // rather than deleted -- and the next block is the positive control that keeps this from passing merely
  // because all pursuit was disabled.
  manager.update(0.1, player);
  // Wiki: neutral mobs wander, so an unprovoked enderman is not motionless -- what it must not do is move at
  // it. Two earlier versions of this assertion were wrong: "velocity is exactly zero" contradicted the
  // wiki's wandering neutrals, and "the heading does not point at the player" was a coin toss, because a
  // wander goal can happen to lie in the player's direction. The chase has its own speed, so comparing the
  // speed against it is what actually distinguishes wandering from pursuit.
  assert.equal(enderman.state, 'idle');
  const wanderSpeed = Math.hypot(enderman.velocity.x, enderman.velocity.z);
  assert.ok(wanderSpeed < ENDERMAN_CHASE_SPEED / 2,
    `an unprovoked enderman does not pursue (speed ${wanderSpeed.toFixed(2)}, chase ${ENDERMAN_CHASE_SPEED})`);

  // POSITIVE CONTROL: provoked, it does pursue.
  provoke(enderman, 'damage');
  manager.update(0.1, player);
  assert.ok(enderman.velocity.x > 0, 'a provoked enderman pursues the player');
  assert.equal(enderman.state, 'provoked');
});

// --- Teleporting, in a world of blocks ---

/** A cavern of the given height everywhere, between stone; y 1 is its floor's top. */
function cavern(height, extra = () => null) {
  const f = fixture();
  f.manager.world.getVoxel = (x, y, z) => extra(x, y, z) ?? (y < 1 || y >= 1 + height ? BLOCKS.STONE : BLOCKS.AIR);
  f.manager.isBlockSolid = MobManager.prototype.isBlockSolid;
  return f;
}

test('an enderman teleports to a space three blocks tall or more, and never to one of two or one', () => {
  for (const height of [1, 2, 3, 4, 30]) {
    const { manager } = cavern(height);
    const enderman = manager.spawnEnderman(0.5, 1, 0.5);
    let went = 0;
    for (let i = 0; i < 40; i++) {
      enderman.mesh.position.set(0.5, 1, 0.5);
      if (!manager.teleportEnderman(enderman)) continue;
      went++;
      assert.equal(enderman.mesh.position.y, 1, 'it stands on the floor');
      assert.equal(manager.checkMobCollision(enderman, enderman.mesh.position), false, 'and in no block');
    }
    if (height < 3) assert.equal(went, 0, `${height} tall: never`);
    else assert.ok(went >= 35, `${height} tall: ${went} of 40`);
  }
});

test('it finds the tall spots among low ones, and keeps out of water and lava', () => {
  // Four strips along x: two blocks tall, water, lava, and room to stand.
  const strip = (x) => ((Math.floor(x) % 4) + 4) % 4;
  const { manager } = cavern(10, (x, y) => (strip(x) === 0 && y === 3 ? BLOCKS.STONE
    : y === 0 && strip(x) === 1 ? BLOCKS.WATER : y === 0 && strip(x) === 2 ? BLOCKS.LAVA : null));
  const enderman = manager.spawnEnderman(3.5, 1, 0.5);
  let low = 0;
  for (let i = 0; i < 60; i++) {
    enderman.mesh.position.set(3.5, 1, 0.5);
    if (!manager.teleportEnderman(enderman)) continue;
    const p = enderman.mesh.position;
    if (p.y === 1) { low++; assert.equal(strip(p.x), 3); } else assert.deepEqual([strip(p.x), p.y], [0, 4], 'on top of the low roof');
  }
  assert.ok(low > 5);
});

test('an angry enderman keeps teleporting, to near the player', () => {
  const { manager, player } = fixture();
  const enderman = manager.spawnEnderman(0, 1, 0);
  const teleports = [], original = manager.teleportEnderman;
  manager.teleportEnderman = function (...args) {
    const done = original.apply(this, args);
    if (done) teleports.push(Math.max(Math.abs(enderman.mesh.position.x - 50), Math.abs(enderman.mesh.position.z - 50)));
    return done;
  };
  for (let t = 0; t < 5; t += .1) manager.update(.1, player);
  assert.equal(teleports.length, 0, 'not while it is calm');
  provoke(enderman, 'damage');
  for (let t = 0; t < 19; t += .1) manager.update(.1, player);
  assert.ok(teleports.length >= 2, `${teleports.length} teleports in 19 s`);
  assert.ok(teleports.every((d) => d <= 9), `${teleports}`);
});

// --- Melee reach in three dimensions ---
// Java (Mob.isWithinMeleeAttackRange): the attacker's box grown sideways must touch the target's box, so height counts,
// and a hit never passes through blocks. The enderman used horizontal distance alone: in the replication run sonnet30b
// one in a cave struck a player standing on the surface ten blocks above it, twice.

/** A provoked enderman and a player who records hits, in a world of stone at the given cells (plus the floor). */
function reachFixture(stone = []) {
  const { manager, player } = fixture();
  const solid = new Set(stone.map(([x, y, z]) => `${x},${y},${z}`));
  manager.world.getVoxel = (x, y, z) => (y < 1 || solid.has(`${Math.floor(x)},${Math.floor(y)},${Math.floor(z)}`) ? BLOCKS.STONE : BLOCKS.AIR);
  manager.isBlockSolid = (x, y, z) => manager.world.getVoxel(x, y, z) === BLOCKS.STONE;
  const hits = [];
  player.takeDamage = (amount) => hits.push(amount);
  return { manager, player, hits };
}
function fight(manager, player, enderman, seconds = 3) {
  for (let t = 0; t < seconds; t += .1) {
    enderman.teleportCooldown = 99; // stays where the test put it
    manager.update(.1, player);
  }
}

test('a provoked enderman next to the player on the same floor hits them (positive control)', () => {
  const { manager, player, hits } = reachFixture();
  player.position.set(50.5, 1, 50.5);
  const enderman = manager.spawnEnderman(51.5, 1, 50.5);
  provoke(enderman, 'damage');
  fight(manager, player, enderman);
  assert.ok(hits.length >= 1, `it lands its blows (${hits.length})`);
});

test('an enderman in a cave cannot hit a player standing on the ground ten blocks above it', () => {
  // A cave three blocks high (an enderman is 2.9 tall: a lower one would push it up through the roof), under solid
  // stone from y 4 to y 10; the player stands on top at y 11, ten blocks above the enderman's feet.
  const rock = []; for (let y = 4; y <= 10; y++) for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) rock.push([50 + dx, y, 50 + dz]);
  const { manager, player, hits } = reachFixture(rock);
  player.position.set(50.5, 11, 50.5);
  const enderman = manager.spawnEnderman(50.9, 1, 50.6);
  provoke(enderman, 'damage');
  fight(manager, player, enderman);
  assert.equal(hits.length, 0, 'no hit through ten blocks of rock');
});

test('an enderman cannot hit through a wall, even within reach', () => {
  // One stone pillar, two blocks high, between them.
  const { manager, player, hits } = reachFixture([[51, 1, 50], [51, 2, 50], [51, 3, 50]]);
  player.position.set(50.5, 1, 50.5);
  const enderman = manager.spawnEnderman(52.2, 1, 50.5);
  provoke(enderman, 'damage');
  // Holds it in place behind the wall (it would otherwise walk around), as if it had not found the way.
  for (let t = 0; t < 3; t += .1) { enderman.teleportCooldown = 99; enderman.mesh.position.set(52.2, 1, 50.5); manager.update(.1, player); }
  assert.equal(hits.length, 0, 'no hit through the pillar');
});

test('a tall enderman still reaches a player standing one block up beside it', () => {
  // 2.9 blocks tall, its reach box covers a player whose feet are a block above its own.
  const { manager, player, hits } = reachFixture([[50, 1, 50]]);
  player.position.set(50.5, 2, 50.5); // standing on the stone block
  const enderman = manager.spawnEnderman(51.6, 1, 50.5);
  provoke(enderman, 'damage');
  for (let t = 0; t < 3; t += .1) { enderman.teleportCooldown = 99; enderman.mesh.position.set(51.6, 1, 50.5); manager.update(.1, player); }
  assert.ok(hits.length >= 1, `it reaches up one block (${hits.length})`);
});
