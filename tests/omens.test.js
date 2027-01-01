// Bad Omen into Raid Omen (omens.js) and Trial Omen, ominous trials (trialSpawner.js, ominousTrial.js), and how trial
// spawners and vaults look (trialLooks.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { BLOCKS, ITEMS, BLOCK_DEFS } from '../src/blocks.js';
import { omenInVillage, omenExpired, omenAtTrial } from '../src/omens.js';
import { TrialSpawners, Vaults, trialValues, TRIAL_COOLDOWN } from '../src/trialSpawner.js';
import { OminousDrops, gearDamageTaken, gearMeleeBonus, launchDown, placeAbove, rollDrops, rollGear } from '../src/ominousTrial.js';
import { dressed, lookOf, pictureOn, setTrialState, lookAt } from '../src/trialLooks.js';
import { isLingeringPotion } from '../src/lingeringPotion.js';
import { existsSync } from 'node:fs';

const seeded = (seed = 3) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function person(effects = {}, position = new THREE.Vector3(3, 10, 0.5)) {
  const statusEffects = new Map(Object.entries(effects).map(([id, [duration, level]]) => [id, { duration, level }]));
  return { position, gamemode: 'survival', statusEffects, hasStatusEffect: (id) => statusEffects.has(id), clearStatusEffect: (id) => statusEffects.delete(id), applyStatusEffect: (id, duration, level) => statusEffects.set(id, { duration, level }) };
}
const villager = (x) => ({ type: 'villager', health: 20, mesh: { position: new THREE.Vector3(x, 10, 0) } });
const raids = () => ({ isRaidActive: false, calls: [], startRaid(...a) { this.calls.push(a); } });

test('in a village Bad Omen becomes 30 seconds of Raid Omen of its level; elsewhere, on Peaceful or for a spectator it does not', () => {
  const p = person({ bad_omen: [6000, 2] });
  assert.equal(omenInVillage(p, [villager(60)]), false, 'no villager within 32 blocks');
  assert.equal(omenInVillage(p, [villager(9)], { difficulty: 'peaceful' }), false);
  assert.equal(omenInVillage({ ...p, gamemode: 'spectator' }, [villager(9)]), false);
  assert.equal(omenInVillage(p, [villager(9)]), true);
  assert.deepEqual([...p.statusEffects.keys()], ['raid_omen']);
  assert.deepEqual([p.statusEffects.get('raid_omen').duration, p.statusEffects.get('raid_omen').level], [30, 2]);
});

test('when Raid Omen runs out the raid begins at the village it was got in, however far the player has gone', () => {
  const p = person({ bad_omen: [6000, 2] }), r = raids();
  omenInVillage(p, [villager(9)]);
  const omen = p.statusEffects.get('raid_omen');
  p.position.set(500, 10, 500);
  assert.equal(omenExpired('speed', omen, { player: p, mobs: [], raids: r }), false);
  assert.equal(omenExpired('raid_omen', omen, { player: p, mobs: [], raids: r }), true);
  const [[, where, { level }]] = r.calls;
  assert.deepEqual([where.x, where.y, where.z, level], [9, 10, 0, 2]);
  assert.equal(omenExpired('raid_omen', { duration: 0, level: 1 }, { player: p, mobs: [], raids: r }), false, 'one from a command, with no village about');
});

test('Trial Omen lasts 15 minutes a level, or what was left if longer', () => {
  const p = person({ bad_omen: [6000, 3] });
  omenAtTrial(p);
  assert.equal(p.statusEffects.get('trial_omen').duration, 2700);
  p.applyStatusEffect('bad_omen', 100, 1);
  omenAtTrial(p);
  assert.equal(p.statusEffects.get('trial_omen').duration, 2700);
  assert.equal(p.hasStatusEffect('bad_omen'), false);
});

function trial(mob = 'zombie', seed = 3) {
  const world = { getVoxel: (x, y, z) => (x === 0 && y === 10 && z === 0 ? BLOCKS.TRIAL_SPAWNER : y < 9 ? BLOCKS.STONE : BLOCKS.AIR), trialSpawners: () => [{ x: 0, y: 10, z: 0, mob, kind: 'normal' }] };
  const mobs = { list: [], removed: 0, spawnMob(type, x, y, z) { const m = { type, health: 20, mesh: Object.assign(new THREE.Group(), {}) }; m.mesh.position.set(x, y, z); this.list.push(m); return m; }, removeMob() { this.removed++; } };
  const rewards = [], fell = [], random = seeded(seed);
  const drops = new OminousDrops({ launch: (item) => fell.push(item), random });
  const t = new TrialSpawners({ world, mobs, drop: (_, s) => rewards.push(s), drops, random });
  const run = (p, ticks) => { for (let i = 0; i < ticks; i++) { t.tick([{ id: 'p', position: p.position, gamemode: 'survival', body: p }]); drops.update(1 / 20); } };
  return { t, mobs, rewards, fell, run, world, state: () => [...t.state.values()][0] };
}

test('an ordinary trial turns ominous for Bad Omen: its mobs vanish, it starts over, the new ones are armed', () => {
  const f = trial(), plain = person();
  f.run(plain, 100);
  assert.equal(f.mobs.list.length, 3);
  assert.ok(f.mobs.list.every((m) => !m.trialGear));
  plain.applyStatusEffect('bad_omen', 6000, 1);
  f.run(plain, 100);
  assert.equal(f.mobs.removed, 3);
  assert.ok(f.state().ominous && plain.hasStatusEffect('trial_omen'));
  assert.ok(f.state().spawned.length === 3 && f.state().spawned.every((m) => /sword/.test(m.trialGear.weapon.id)));
  assert.equal(f.world.trialStates.get('0,10,0').ominous, true, 'and it looks it');
});

test('it even ends an ordinary cooldown, but not its own; then the spawner is ordinary again', () => {
  const f = trial(), p = person();
  f.run(p, 1);
  Object.assign(f.state(), { phase: 'cooldown', timer: TRIAL_COOLDOWN });
  p.applyStatusEffect('trial_omen', 900, 1);
  f.run(p, 1);
  assert.equal(f.state().phase, 'active');
  Object.assign(f.state(), { phase: 'cooldown', timer: 50 });
  f.run(p, 10);
  assert.equal(f.state().phase, 'cooldown');
  p.clearStatusEffect('trial_omen');
  f.run(p, 45);
  assert.equal(f.state().ominous, false);
});

test('every 8 seconds something falls, all of one potion and one other kind in a trial', () => {
  const f = trial(), p = person({ trial_omen: [900, 1] });
  f.run(p, 20 * 60);
  assert.ok(f.fell.length >= 6 && f.fell.length <= 7, `${f.fell.length} in a minute`);
  assert.ok(new Set(f.fell).size <= 2);
});

test('what can fall is in the game, and each goes the way of its kind', () => {
  const calls = [], note = (name) => (...a) => calls.push([name, ...a]);
  const launch = launchDown({ mobs: () => ({ spawnArrow: note('arrow'), spawnFireball: note('fire') }), clouds: () => ({ throw: note('cloud') }), windCharges: () => ({ launch: note('wind') }) });
  const random = seeded(9), kinds = new Set();
  for (let i = 0; i < 400; i++) for (const [item] of rollDrops(random)) kinds.add(item);
  assert.equal(kinds.size, 12);
  for (const item of kinds) {
    calls.length = 0;
    launch(item, { x: 0, y: 5, z: 0 });
    const want = item.startsWith('lingering') ? 'cloud' : item === 'wind_charge' ? 'wind' : item === 'fire_charge' ? 'fire' : 'arrow';
    assert.equal(calls[0]?.[0], want, item);
    if (want === 'cloud') assert.ok(ITEMS[item] && isLingeringPotion(item), item);
  }
  const open = (x, y) => y < 13;
  for (let i = 0; i < 20; i++) assert.ok(placeAbove(open, { x: 0.5, y: 10, z: 0.5 }, 1.8, random).y < 13, 'under the ceiling');
});

test('the numbers of an ominous trial, and its reward: an ominous key 3 times in 10, never an ordinary one', () => {
  assert.equal(trialValues('breeze', 'normal', true).total, 4);
  assert.equal(trialValues('spider', 'normal', true).total, 12);
  assert.equal(trialValues('husk', 'normal', true).total, 6);
  const count = (ominous) => { const f = trial('zombie', 11), st = { players: new Set(['p']), ominous }; for (let i = 0; i < 1000; i++) f.t.reward({ y: 10 }, st, { x: 0, z: 0 }); return f.rewards; };
  const good = count(true), plain = count(false), keys = (list, id) => list.filter((s) => s.id === id).length;
  assert.equal(good.length, 1000);
  assert.ok(Math.abs(keys(good, 'ominous_trial_key') - 300) < 50 && keys(good, 'trial_key') === 0);
  assert.ok(Math.abs(keys(plain, 'trial_key') - 500) < 60 && keys(plain, 'ominous_trial_key') === 0, 'the ordinary key is half, not more');
});

test('gear: only for those who can wear it; armour and Protection take off damage, a sword adds some', () => {
  const random = seeded(5);
  assert.equal(rollGear('spider', random), null);
  assert.equal(rollGear('stray', random).weapon.id, 'bow');
  const mob = { trialGear: { head: 'iron_helmet', chest: 'iron_chestplate', weapon: { id: 'iron_sword', sharpness: 1 } } };
  assert.ok(Math.abs(gearDamageTaken(mob) - (1 - 8 * 0.04) * 0.68) < 1e-9);
  assert.equal(gearDamageTaken({}), 1);
  assert.equal(gearMeleeBonus(mob), 6);
  assert.equal(gearMeleeBonus({}), 0);
});

test('a baby zombie spawner makes babies', () => {
  const f = trial('baby_zombie');
  f.run(person(), 60);
  assert.ok(f.mobs.list.length === 2 && f.mobs.list.every((m) => m.type === 'zombie' && m.isBaby));
});

test('every look has its pictures, the front of a vault is where it faces, and a change redraws the chunk', () => {
  for (const id of [BLOCKS.TRIAL_SPAWNER, BLOCKS.VAULT]) for (const phase of [null, 'waiting', 'active', 'ejecting', 'giving', 'cooldown']) for (const ominous of [false, true]) {
    const look = lookOf(id, { phase, ominous });
    for (const face of ['top', 'bottom', 'side', 'front']) if (look[face]) {
      assert.ok(existsSync(new URL(`../public/assets/blocks/${look[face]}`, import.meta.url)), look[face]);
      assert.ok(BLOCK_DEFS[id].stateTextures.includes(look[face]) || Object.values(BLOCK_DEFS[id].textures).includes(look[face]), `${look[face]} is in the atlas`);
    }
  }
  const chunk = { dirty: false }, world = { getChunk: () => chunk, structureOrientations: new Map([['1,2,3', { facing: 'east', vault: { ominous: true } }]]) };
  const look = lookAt(world, BLOCKS.VAULT, 1, 2, 3);
  assert.equal(pictureOn(look, [1, 0, 0]), 'vault_front_off_ominous.png');
  assert.equal(pictureOn(look, [0, 0, 1]), 'vault_side_off_ominous.png');
  setTrialState(world, 1, 2, 3, 'active', true);
  assert.equal(chunk.dirty, true);
  chunk.dirty = false;
  setTrialState(world, 1, 2, 3, 'active', true);
  assert.equal(chunk.dirty, false, 'only when it changes');
  assert.equal(lookAt(world, BLOCKS.VAULT, 1, 2, 3).light, 12);
});

test('a vault wakes for who has not opened it', () => {
  const world = { vaults: () => [{ x: 0, y: 0, z: 0, ominous: false }], trialStates: new Map() }, v = new Vaults();
  const at = (x) => [{ id: 'a', gamemode: 'survival', position: { x: x + 0.5, y: 0.5, z: 0.5 } }], phase = () => world.trialStates.get('0,0,0').phase;
  v.tick(world, at(6)); assert.equal(phase(), null);
  v.tick(world, at(2)); assert.equal(phase(), 'active');
  v.use(0, 0, 0, 'a');
  v.tick(world, at(2)); assert.equal(phase(), 'giving');
  for (let i = 0; i < 70; i++) v.tick(world, at(2));
  assert.equal(phase(), null);
});

test('in the game they are drawn with their state\'s pictures and light: a vault at rest and awake, a spawner idle and at work', async () => {
  const { World, Chunk } = await import('../src/world.js');
  const { ChunkMesher } = await import('../src/mesher.js');
  const asked = [], textures = { getFaceUVs: (id) => { asked.push(id); return { u0: 0, u1: 1, v0: 0, v1: 1 }; }, lightMaterial: new THREE.MeshLambertMaterial(), opaqueMaterial: new THREE.MeshLambertMaterial() };
  const world = new World(), chunk = new Chunk(0, 0), mesher = new ChunkMesher(textures);
  world.chunks.set('0,0', chunk);
  const draw = () => { asked.length = 0; const made = mesher.meshChunk(chunk, world); return { level: made.lightGeo?.userData.sources[0]?.level ?? 0, pictures: [...new Set(asked)].sort() }; };
  world.setVoxel(4, 4, 4, BLOCKS.TRIAL_SPAWNER);
  assert.deepEqual(draw(), { level: 0, pictures: ['trial_spawner_bottom.png', 'trial_spawner_side_inactive.png', 'trial_spawner_top_inactive.png'] });
  setTrialState(world, 4, 4, 4, 'active', true);
  assert.deepEqual(draw(), { level: 8, pictures: ['trial_spawner_bottom.png', 'trial_spawner_side_active_ominous.png', 'trial_spawner_top_active_ominous.png'] });
  world.setVoxel(4, 4, 4, BLOCKS.VAULT);
  world.trialStates.clear();
  assert.deepEqual(draw(), { level: 6, pictures: ['vault_bottom.png', 'vault_front_off.png', 'vault_side_off.png', 'vault_top.png'] });
  setTrialState(world, 4, 4, 4, 'active', false);
  assert.deepEqual(draw(), { level: 12, pictures: ['vault_bottom.png', 'vault_front_on.png', 'vault_side_on.png', 'vault_top.png'] });
});

test('a vault\'s front is on the side it faces, in the drawn block and in the chambers, where it faces the room', async () => {
  const { createBlockGeometry } = await import('../src/blockGeometry.js');
  const { buildTrialChambers } = await import('../src/worldgen/generators/trialChambers.js');
  // The front's picture is told by its u: 1 for the front, 0 for the rest.
  const textures = { getFaceUVs: (name) => (/front/.test(name) ? { u0: 1, u1: 1, v0: 0, v1: 1 } : { u0: 0, u1: 0, v0: 0, v1: 1 }) };
  for (const [facing, want] of [['north', [0, 0, -1]], ['south', [0, 0, 1]], ['east', [1, 0, 0]], ['west', [-1, 0, 0]]]) {
    const look = lookAt({ structureOrientations: new Map([['0,0,0', { facing, vault: {} }]]) }, BLOCKS.VAULT, 0, 0, 0);
    const { normal, uv } = createBlockGeometry(BLOCKS.VAULT, dressed(textures, look), {}).attributes, fronts = new Set();
    for (let i = 0; i < uv.count; i++) if (uv.getX(i) === 1) fronts.add([normal.getX(i), normal.getY(i), normal.getZ(i)].map((v) => Math.round(v) + 0).join());
    assert.deepEqual([...fronts], [want.join()], facing);
  }
  for (let seed = 1; seed <= 10; seed++) {
    const cells = [...buildTrialChambers({ seed, x: 0, y: 3, z: 0 }).canvas.cells.values()], at = new Map(cells.map((c) => [`${c.x},${c.y},${c.z}`, c.name]));
    for (const c of cells.filter((v) => v.name === 'vault')) {
      const { facing: [dx, dz] } = lookAt({ structureOrientations: new Map([['0,0,0', { facing: (c.props ?? c.properties ?? c.state?.properties).facing }]]) }, BLOCKS.VAULT, 0, 0, 0);
      assert.equal(at.get(`${c.x + dx},${c.y},${c.z + dz}`), 'air', `seed ${seed}: the vault at ${c.x},${c.y},${c.z}`);
    }
  }
});

test('an armed zombie holds one sword in its own right fist, pointing on from it, and wears sleeves', async () => {
  const { MobManager } = await import('../src/mobs.js');
  const { ItemVisuals } = await import('../src/itemVisuals.js');
  const { wearGear } = await import('../src/ominousTrial.js');
  const world = { getVoxel: (x, y) => (y < 0 ? BLOCKS.STONE : BLOCKS.AIR), getHeightAt: () => 0, getBiome: () => 'plains' };
  const mobs = new MobManager(new THREE.Scene(), world, new Proxy({}, { get: () => () => {} }), null);
  for (const kind of ['zombie', 'husk']) {
    const mob = mobs.spawnMob(kind, 0, 0, 0);
    mob.mesh.rotation.y = 0; // it looks along +Z, so its right is -X
    wearGear(mob, { head: null, chest: 'iron_chestplate', weapon: { id: 'iron_sword' } }, new ItemVisuals());
    mob.mesh.updateMatrixWorld(true);
    const [arm, other] = mob.gearArms, hand = arm.getObjectByName('hand_slot'), pictures = [];
    hand.traverse((o) => { if (o.isMesh) pictures.push(o); });
    assert.equal(pictures.length, 1, 'one picture, not a dropped item\'s two crossed ones');
    assert.ok(arm.getWorldPosition(new THREE.Vector3()).x < 0, 'the right arm');
    const at = pictures[0].getWorldPosition(new THREE.Vector3()), fist = arm.localToWorld(new THREE.Vector3(0, -0.375, 0));
    assert.ok(Math.abs(at.x - fist.x) < 0.15 && at.distanceTo(fist) < 0.5, `${kind}: by the fist (${at.toArray()} and ${fist.toArray()})`);
    // The picture's handle is its lower left corner, its point the upper right one.
    const corner = (s) => pictures[0].localToWorld(new THREE.Vector3(s * 0.5, s * 0.5, 0)), handle = corner(-1), point = corner(1);
    assert.ok(handle.distanceTo(fist) < 0.35, `the handle is in the fist: ${handle.distanceTo(fist)}`);
    assert.ok(point.z > handle.z + 0.2 && point.y > handle.y, `it points on and up: ${handle.toArray()} to ${point.toArray()}`);
    for (const a of [arm, other]) {
      const sleeve = a.getObjectByName('armor_chestplate_leftArm') ?? a.getObjectByName('armor_chestplate_rightArm');
      const box = new THREE.Box3().setFromObject(sleeve);
      assert.ok(box.min.z < 0 && box.max.z < 0.45, 'the sleeve covers the shoulder end of the arm');
    }
  }
});

test('a trial\'s mob never appears inside a player or another mob', () => {
  for (let seed = 1; seed < 25; seed++) {
    const f = trial('zombie', seed), p = person();
    f.run(p, 700);
    const places = [p.position, ...f.state().spawned.map((m) => m.mesh.position)];
    places.forEach((a, i) => places.slice(i + 1).forEach((b) => assert.ok(Math.abs(a.x - b.x) >= 0.7 || Math.abs(a.z - b.z) >= 0.7 || Math.abs(a.y - b.y) >= 2, `seed ${seed}`)));
  }
});

test('a fire charge that falls from above flies, hits and is gone, in the game\'s own mob update', async () => {
  const { LiveStage } = await import('../src/liveStage.js');
  const stage = new LiveStage().begin({ live: { hunger: 10 } }), mobs = stage.mobs();
  launchDown({ mobs: () => mobs })('fire_charge', { x: 0, y: 4, z: 0 });
  assert.equal(mobs.customProjectiles.length, 1);
  for (let i = 0; i < 180; i++) mobs.update(1 / 60, stage.player);
  assert.equal(mobs.customProjectiles.length, 0);
  assert.ok(stage.player.health < 20, `the player under it is hurt: ${stage.player.health}`);
});
