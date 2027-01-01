// The chicken jockey and the spider jockey as choices in the Mob Inspector (src/jockeyScenarios.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import { DEBUG_JOCKEYS, jockeyKind, jockeyName, spawnJockey } from '../src/jockeyScenarios.js';
import { createMobDebugSession } from '../src/mobDebugSession.js';
import { keepsSeat, mountOf, spiderRider, waterDepth, CHICKEN_RIDERS, SPIDER_RIDERS } from '../src/jockeys.js';
import { BLOCKS } from '../src/blocks.js';
import { World } from '../src/world.js';
import { serializeWorld, deserializeWorld } from '../src/mapManager.js';
import { DespawnManager } from '../src/spawning/despawnManager.js';
import { runShowcase } from './helpers/showcaseRunner.js';

for (const kind of DEBUG_JOCKEYS) {
  for (const seed of kind === jockeyKind(kind) ? [1, 2] : [1]) for (const r of runShowcase(kind, { seed })) test(`${kind}, dice ${seed}: ${r.label}`, () => assert.equal(r.status, 'observed', r.detail));
  test(`${kind}: chosen again and again, there is one pair, already seated`, () => {
    const s = createMobDebugSession(new THREE.Scene());
    for (let i = 0; i < 3; i++) s.reset(kind);
    assert.equal(s.manager.mobs.length, 2);
    assert.ok(keepsSeat(s.mob) && s.mob.leftLeg.rotation.x < -1.3);
    assert.equal(mountOf(s.mob).type, jockeyKind(kind).split('_')[0]);
    s.reset('pig'); assert.equal(s.manager.mobs.length, 1);
  });
}

test('the list of the Mob Inspector holds them', () => assert.match(fs.readFileSync('src/mobDebug.js', 'utf8'), /\[\.\.\.DEBUG_MOBS, \.\.\.DEBUG_JOCKEYS\]/));

test('each with its own name in the list', () => {
  assert.equal(DEBUG_JOCKEYS.length, 10);
  assert.deepEqual([jockeyName('chicken_jockey'), jockeyName('husk_chicken_jockey'), jockeyName('wither_skeleton_spider_jockey'), jockeyName('pig')], ['chicken jockey', 'chicken jockey (baby husk)', 'spider jockey (wither skeleton)', null]);
});

const dice = (...rolls) => () => (rolls.length > 1 ? rolls.shift() : rolls[0]);
test('by themselves: every kind of zombie comes as a baby on a chicken, every kind of skeleton on a spider', () => {
  const s = createMobDebugSession(new THREE.Scene()), real = Math.random;
  for (const type of CHICKEN_RIDERS) {
    s.reset('pig'); s.manager.random = () => 0.01; Math.random = () => 0.01;
    try { assert.ok(s.manager.spawnMob(type, 5, 0, 5, { natural: true })); } finally { Math.random = real; }
    const mob = s.manager.mobs.find((m) => m.type === type);
    assert.ok(mob.isBaby && mountOf(mob)?.type === 'chicken' && keepsSeat(mob), type);
  }
  assert.deepEqual([spiderRider(dice(0.2)), ...[0, 0.3, 0.6, 0.99].map((r) => spiderRider(dice(0.9, r)))], SPIDER_RIDERS);
  for (const rider of SPIDER_RIDERS) { s.reset('pig'); const spider = s.manager.spawnMob('spider', 5, 0, 5, { isJockey: true, rider }); assert.ok(spider.rider.type === rider && keepsSeat(spider.rider), rider); }
});

test('how deep water is: whole blocks, from wherever in it one is; a thin stream is none', () => {
  const level = (d, flow = 0) => ({ getVoxel: (x, y) => (y < 0 ? BLOCKS.STONE : y < d ? BLOCKS.WATER : BLOCKS.AIR), getWaterLevel: () => flow });
  for (const [d, y, want] of [[1, 0, 1], [1, 0.9, 1], [2, 0, 2], [2, 1.8, 2], [3, 1.2, 3], [0, 0, 0], [2, 3.5, 0]]) assert.equal(waterDepth(level(d), { x: 0.5, y, z: 0.5 }), want, `${d} deep, at ${y}`);
  assert.equal(waterDepth(level(1, 5), { x: 0.5, y: 0, z: 0.5 }), 0);
});

test('a saved map keeps them together, the babies small', () => {
  const game = (s) => ({ ...s.manager.game, mechanisms: undefined, world: new World(7, 'plains'), player: Object.assign(s.player, { pitch: 0, hunger: 20, update() {} }), mobs: s.manager, scene: new THREE.Scene(), inventory: { hotbar: [], storage: [], armor: {} } });
  for (const kind of DEBUG_JOCKEYS) {
    const s = createMobDebugSession(new THREE.Scene()); s.reset('pig'); s.manager.clearMobs();
    const rider = spawnJockey(s.manager, kind), size = rider.mesh.scale.y, map = JSON.parse(JSON.stringify(serializeWorld(game(s), 'x', { chunks: false })));
    const t = createMobDebugSession(new THREE.Scene()); t.reset('pig'); t.manager.clearMobs();
    deserializeWorld(game(t), map);
    assert.equal(t.manager.mobs.length, 2, kind);
    const back = t.manager.mobs.find((m) => m.type === rider.type);
    assert.ok(keepsSeat(back) && back.mesh.scale.y === size, `${kind}: ${back.mesh.scale.y}`);
  }
});

test('far from every player the spider and its rider go together, and one that is kept keeps the other', () => {
  for (const kept of [false, true]) {
    const s = createMobDebugSession(new THREE.Scene()); s.reset('spider_jockey'); s.mob.persistent = kept;
    const d = new DespawnManager({ mobSpawnManager: { world: s.world, mobs: [...s.manager.mobs], difficulty: 'normal', random: { nextInt: () => 0, next: () => 0.5 }, removeMob: (m, why) => s.manager.removeMob(m, why), shouldSurvivePeaceful: () => false, despawnDistanceFor: () => 128, softDespawnDistanceFor: () => 32 } });
    d.tick([{ x: 500, y: 0, z: 0, position: new THREE.Vector3(500, 0, 0), gamemode: 'survival' }]);
    assert.equal(s.manager.mobs.length, kept ? 2 : 0, `kept: ${kept}`);
  }
});

test('a drowned on land walks up to the player and hits; not one in Creative', () => {
  for (const mode of ['survival', 'creative']) {
    const s = createMobDebugSession(new THREE.Scene()); s.reset('drowned'); s.player.gamemode = mode; s.player.position.set(0, 0, 7); s.manager.game.worldTime = 18000;
    for (let i = 0; i < 240; i++) s.tick(1 / 30);
    assert.equal(s.mob.mesh.position.z > 4, mode === 'survival', mode);
    if (mode === 'survival') assert.ok(s.player.damageEvents > 0);
  }
});
