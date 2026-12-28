// A new village's villagers each have a random job they keep, trading moves them up to better offers and a save keeps
// that; and an iron golem the player hurts fights back.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { World } from '../src/world.js';
import { BLOCKS } from '../src/blocks.js';
import { MobManager } from '../src/mobs.js';
import { PROFESSIONS, executeTrade, updateVillagerWorkstation } from '../src/villagerEconomy.js';
import { serializeMobState, restoreMobState } from '../src/mobState.js';
import { tryBuildGolem } from '../src/golemBuilding.js';
import { GOLEM_PLAYER_DAMAGE } from '../src/ironGolemBehavior.js';

function scene({ gamemode = 'survival', difficulty = 'normal' } = {}) {
  const world = new World(77);
  world.reseed(77);
  const sounds = new Proxy({}, { get: () => () => {} });
  const mobs = new MobManager(new THREE.Scene(), world, null, null);
  mobs.sounds = sounds;
  for (let cx = -1; cx <= 0; cx++) for (let cz = -1; cz <= 0; cz++) world.getOrCreateChunk(cx, cz);
  mobs.mobs.length = 0;
  // A stone floor with open air over it.
  for (let x = -14; x <= 14; x++) for (let z = -14; z <= 14; z++) {
    world.setVoxel(x, 40, z, BLOCKS.STONE);
    for (let y = 41; y <= 46; y++) world.setVoxel(x, y, z, BLOCKS.AIR);
  }
  const player = {
    position: new THREE.Vector3(6.5, 41, 0.5), velocity: new THREE.Vector3(), gamemode, health: 100, keys: {}, onGround: true, hits: [],
    statusEffects: new Map(), inventory: { hotbar: [], storage: [], active: null, getActiveItem() { return null; } },
    hasStatusEffect: () => false, takeDamage(n, from, type) { this.hits.push({ n, type }); this.health -= n; },
  };
  const game = { player, mobs, world, worldTime: 6000, dayCount: 1, difficulty, controls: {}, weather: { weatherType: 'clear' } };
  mobs.game = game; world.game = game;
  const run = (seconds) => { for (let i = 0; i < seconds * 20; i++) mobs.update(0.05, player); };
  return { world, mobs, player, game, run };
}

function villagers(s, count) {
  for (let i = 0; i < count; i++) s.world.spawnStructureMob({ type: 'villager', x: (i % 12) - 5.5, y: 41, z: Math.floor(i / 12) - 5.5, options: { persistent: true } });
  return s.mobs.mobs.filter((m) => m.type === 'villager');
}

test('every villager of a new village has a job, the jobs vary, and the seed decides them', () => {
  const jobs = villagers(scene(), 60).map((v) => v.profession);
  assert.equal(jobs.length, 60);
  assert.ok(jobs.every((j) => PROFESSIONS[j]), 'none unemployed');
  assert.ok(new Set(jobs).size >= 9, `${new Set(jobs).size} different jobs among 60`);
  assert.deepEqual(villagers(scene(), 60).map((v) => v.profession), jobs, 'the same world has the same villagers');
});

test('a village villager keeps its job beside another job site, and restocks without its own', () => {
  const s = scene();
  const v = s.mobs.spawnMob('villager', 0.5, 41, 0.5, { profession: 'cleric' });
  s.world.setVoxel(2, 41, 0, BLOCKS.COMPOSTER);
  updateVillagerWorkstation(v, s.world, s.mobs.mobs, { day: 1 });
  assert.equal(v.profession, 'cleric');
  assert.equal(v.workstation, null, 'a composter is not a cleric\'s');
  v.trades[0].uses = v.trades[0].maxUses; v.trades[0].disabled = true;
  assert.equal(updateVillagerWorkstation(v, s.world, s.mobs.mobs, { day: 1 }), 'restocked');
  assert.equal(v.trades[0].uses, 0);
});

test('trading levels a village villager all the way to master, with new offers at each level, and a save keeps it', () => {
  const s = scene();
  for (const profession of Object.keys(PROFESSIONS)) {
    const v = s.mobs.spawnMob('villager', 0.5, 41, 0.5, { profession });
    const inventory = { hotbar: [], storage: [], addItem: () => true };
    let day = 1;
    while (v.level < 5 && day < 200) {
      const held = v.trades.length, level = v.level;
      const trade = v.trades.find((t) => !t.disabled);
      if (!trade) { updateVillagerWorkstation(v, s.world, [], { day: day++ }); continue; }
      const result = executeTrade(trade, v, inventory, null, { isCreative: true });
      assert.ok(result.success);
      if (v.level > level) assert.ok(v.trades.length > held && v.trades.some((t) => t.level === v.level), `${profession} level ${v.level} sells more`);
    }
    assert.equal(v.level, 5, `${profession} reached master`);

    const saved = JSON.parse(JSON.stringify(serializeMobState(v, s.game)));
    const loaded = restoreMobState(s.mobs.spawnMob('villager', 0.5, 41, 0.5), saved, { player: s.player });
    assert.deepEqual(loaded.trades, v.trades);
    for (const f of ['profession', 'level', 'xp', 'jobAssigned', 'gossip']) assert.deepEqual(loaded[f], v[f], f);
  }
});

test('an iron golem leaves the player alone until they hurt it, then chases and hits them', () => {
  const s = scene();
  const golem = s.mobs.spawnMob('iron_golem', 0.5, 41, 0.5);
  s.run(3);
  assert.equal(s.player.hits.length, 0, 'unprovoked');
  golem.mesh.position.set(0.5, 41, 0.5);
  s.mobs.damageMob(golem, 2, s.player.position, false, s.player);
  s.run(6);
  assert.ok(s.player.hits.length >= 1, `it reached the player: at ${golem.mesh.position.toArray().map((n) => n.toFixed(1))}`);
  const [min, max] = GOLEM_PLAYER_DAMAGE.normal;
  assert.ok(s.player.hits.every((h) => h.type === 'iron_golem' && h.n >= min && h.n <= max));
  assert.ok(s.player.velocity.y > 5, 'thrown into the air');
});

test('its anger runs out, ends when the player dies, and never starts for a mob\'s hit, in Creative or on Peaceful', () => {
  const s = scene();
  const golem = s.mobs.spawnMob('iron_golem', 0.5, 41, 0.5);
  s.mobs.damageMob(golem, 2, s.player.position, false, { type: 'zombie' });
  assert.ok(!golem.playerAngerTime, 'a zombie\'s hit');
  golem.hitCooldown = 0;
  s.mobs.damageMob(golem, 2, s.player.position, false, s.player);
  assert.ok(golem.playerAngerTime >= 20 && golem.playerAngerTime <= 39);
  s.player.isDead = true;
  s.run(0.1);
  assert.equal(golem.playerAngerTime, 0, 'forgiven at death');
  for (const options of [{ gamemode: 'creative' }, { difficulty: 'peaceful' }]) {
    const t = scene(options), g = t.mobs.spawnMob('iron_golem', 0.5, 41, 0.5);
    t.mobs.damageMob(g, 2, t.player.position, false, t.player);
    assert.ok(!g.playerAngerTime, JSON.stringify(options));
  }
});

test('a golem the player built never fights them, after a save and load too', () => {
  const s = scene();
  for (const [x, y] of [[0, 41], [0, 42], [-1, 42], [1, 42]]) s.world.setVoxel(x, y, 0, BLOCKS.IRON_BLOCK);
  s.world.setVoxel(0, 43, 0, BLOCKS.CARVED_PUMPKIN);
  const built = tryBuildGolem(s.game, 0, 43, 0);
  assert.equal(built?.type, 'iron_golem');
  const saved = JSON.parse(JSON.stringify(serializeMobState(built, s.game)));
  const loaded = restoreMobState(s.mobs.spawnMob('iron_golem', 3.5, 41, 3.5), saved, { player: s.player });
  for (const golem of [built, loaded]) {
    s.mobs.damageMob(golem, 2, s.player.position, false, s.player);
    assert.equal(golem.health, 98);
    assert.ok(!golem.playerAngerTime);
  }
  s.run(4);
  assert.equal(s.player.hits.length, 0);
});
