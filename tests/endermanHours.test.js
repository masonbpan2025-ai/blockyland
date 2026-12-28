// Out in the Overworld's open endermen are about only from dusk to dawn; in dark places always (the user's rule, 2026-12-28).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { BLOCKS } from '../src/blocks.js';
import { JavaRandom } from '../src/spawning/spawnRandom.js';
import { MobManager } from '../src/mobs.js';
import { provoke } from '../src/endermanBehavior.js';
import { serializeMobState, restoreMobState } from '../src/mobState.js';
import { endermanMayBe } from '../src/spawning/spawnClock.js';
import { endermanPredicate } from '../src/spawning/mobSpawnPredicates.js';
import { MobSpawnManager } from '../src/spawning/mobSpawnManager.js';

const DAY = 6000, NIGHT = 18000, CAVE_X = 20;

/** Flat stone with the player on it, dark where `dark(x)` says and otherwise open to the sky; nothing spawns by itself, so only leaving is seen. */
function fixture(worldTime, { dimension = 'overworld', dark = (x) => x >= CAVE_X } = {}) {
  const world = { dimension, seed: 1, chunks: new Map(), getVoxel: (x, y) => (y < 1 ? BLOCKS.STONE : BLOCKS.AIR), getLightLevel: () => 0,
    getSkyLight: (x) => (dark(x) ? 0 : 15) };
  const puffs = [];
  const game = { world, worldTime, difficulty: 'normal', player: { position: new THREE.Vector3(0, 1, 0), gamemode: 'creative', takeDamage() {} },
    entities: { spawnEndermanParticles: (at) => puffs.push(at) } };
  game.mobs = new MobManager(new THREE.Scene(), world, null, game.entities);
  game.mobs.game = game;
  const manager = new MobSpawnManager({ game });
  manager.naturalSpawner.tick = () => {};
  manager.specialSpawners.tick = () => {};
  manager.despawnManager.removeWhenFarAway = () => false; // the ordinary despawning, which is not under test
  const run = (seconds) => { for (let i = 0; i < seconds * 20; i++) { game.mobs.update(1 / 20, game.player); manager.update(1 / 20); } };
  const natural = (x = 5) => manager.createMob('enderman', x, 1, 5);
  return { game, manager, run, natural, puffs, left: () => game.mobs.mobs.length };
}

test('in the open at dusk, by night and at dawn, and not by day; in the dark always', () => {
  for (const t of [12000, 13000, 18000, 23500, 23999, 24000 + 18000]) assert.equal(endermanMayBe(t, 15), true, `${t}`);
  for (const t of [0, 1000, 6000, 11999, 24000]) {
    assert.equal(endermanMayBe(t, 15), false, `${t}`);
    assert.equal(endermanMayBe(t, 0), true, `${t} in a cave`);
  }
  for (const d of ['nether', 'the_end']) assert.equal(endermanMayBe(DAY, 15, d), true, d);
});

test('by day they spawn in dark caves and never under the open sky, even in a thunderstorm', () => {
  const spawns = (worldTime, skyLight, more = {}) => {
    const random = new JavaRandom(1); let n = 0;
    for (let i = 0; i < 300; i++) n += endermanPredicate({ worldTime, skyLight, dimension: 'overworld', blockLight: 0, skyDarken: 0,
      random, blockBelow: BLOCKS.STONE, blockAt: BLOCKS.AIR, ...more });
    return n;
  };
  assert.equal(spawns(DAY, 0), 300);
  assert.equal(spawns(DAY, 15, { thunder: true }), 0);
  assert.equal(spawns(500, 15, { skyDarken: 9 }), 0, 'nor in the last gloom of dawn');
  assert.ok(spawns(NIGHT, 15, { skyDarken: 11 }) > 0);
  assert.equal(spawns(DAY, 0, { blockLight: 5 }), 0, 'a torch keeps them away');
});

test('those of the night teleport about in the morning, and are gone if there is no dark place', () => {
  const s = fixture(NIGHT, { dark: () => false });
  for (let x = 2; x < 8; x++) s.natural(x);
  s.run(30);
  assert.equal(s.left(), 6, 'they stay all night');
  const flashes = s.puffs.length;
  s.game.worldTime = DAY; s.run(15);
  assert.equal(s.left(), 6, 'they look for one first');
  assert.ok(s.puffs.length > flashes + 12);
  s.run(60);
  assert.equal(s.left(), 0);
});

test('in daylight it teleports until it lands in the dark, and stays there', () => {
  // About every other landing is in the dark here, so twenty seconds of tries all but always find it.
  let found = 0;
  for (let i = 0; i < 12; i++) { const s = fixture(DAY, { dark: (x) => Math.floor(x / 8) % 2 !== 0 }); s.natural(4); s.run(40); found += s.left(); }
  assert.ok(found >= 10, `${found} of 12`);
});

test('an angry one, a named one and one from a spawn egg stay; so do those of the End', () => {
  const s = fixture(DAY, { dark: () => false });
  provoke(s.natural(2), 'damage');
  s.game.mobs.mobs[0].anger = 1000;
  s.natural(3).persistent = true;
  s.game.mobs.spawnMob('enderman', 4, 1, 5);
  s.run(60);
  assert.equal(s.left(), 3);
  s.game.mobs.mobs[0].anger = 0.1; s.run(90);
  assert.equal(s.left(), 2, 'the angry one goes once it has calmed down');

  const end = fixture(DAY, { dimension: 'the_end' });
  end.natural(); end.run(60);
  assert.equal(end.left(), 1);
});

test('a save keeps which is which, and those of an older save leave too', () => {
  const reload = (mob, strip) => {
    const s = fixture(DAY, { dark: () => false }), state = JSON.parse(JSON.stringify(serializeMobState(mob)));
    if (strip) delete state.naturalSpawn;
    restoreMobState(s.game.mobs.spawnMob('enderman', 5, 1, 5), state);
    s.run(60);
    return s.left();
  };
  const s = fixture(NIGHT), natural = s.natural(), egg = s.game.mobs.spawnMob('enderman', 4, 1, 5);
  assert.equal(reload(natural), 0);
  assert.equal(reload(egg), 1);
  assert.equal(reload(natural, true), 0);
});
