// Whom a wolf fights and how it looks (src/wolfCombat.js, src/wolfLook.js), on the game's own mobs.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { existsSync } from 'node:fs';
import { createMobDebugSession } from '../src/mobDebugSession.js';
import { animalScenarios } from '../src/mobAnimalScenarios.js';
import { applyWolfTamed } from '../src/wolfBehavior.js';
import { SHEEP_COLOR_HEX } from '../src/sheepBehavior.js';
import { WOLF_COLLAR, WOLF_SKINS, wolfTail } from '../src/wolfLook.js';

const fresh = () => { const s = createMobDebugSession(new THREE.Scene(), () => {}); s.reset('wolf'); return s; };
const run = (s, seconds, each) => { for (let i = 0; i < seconds * 30; i++) { s.tick(1 / 30); each?.(); } };
const person = (x, z) => ({ position: new THREE.Vector3(x, 0, z), gamemode: 'survival', hurt: 0, takeDamage(n) { this.hurt += n; } });
const tamed = (s, owner = s.player) => { applyWolfTamed(s.mob); s.mob.owner = owner; return s.mob; };
const face = (wolf) => wolf.coatMaterial.map.assetPath;
const box = (wolf, part) => { wolf.mesh.updateMatrixWorld(true); return new THREE.Box3().setFromObject(wolf.wolfParts[part]); };

for (const c of animalScenarios('wolf')) test(`Mob Inspector: ${c.label}`, () => {
  const s = fresh();
  c.setup(s);
  run(s, c.duration, () => c.update?.(s));
  assert.ok(c.check(s), s.checkDetail);
});

test('its three faces and the collar are there, and it shows the right one', () => {
  for (const path of [...Object.values(WOLF_SKINS), WOLF_COLLAR]) assert.ok(existsSync(new URL(`../public${path}`, import.meta.url)), path);
  const s = fresh(), wolf = s.mob;
  s.player.gamemode = 'survival'; s.player.position.set(0, 0, 3);
  s.tick(0.03);
  assert.equal(face(wolf), WOLF_SKINS.wild);
  s.manager.damageMob(wolf, 1, s.player.position, true, s.player);
  s.tick(0.03);
  assert.equal(face(wolf), WOLF_SKINS.angry);
  assert.ok(!wolf.collarMesh.visible);
  wolf.angerTimer = 0.01;
  run(s, 0.2);
  assert.equal(face(wolf), WOLF_SKINS.wild, 'and calm again');
  s.manager.damageMob(wolf, 1, s.player.position, true, s.player);
  tamed(s);
  run(s, 1); // and the red of the hit is gone
  assert.equal(face(wolf), WOLF_SKINS.tame);
  assert.ok(!wolf.isAngry && !(wolf.angerTimer > 0), 'taming ends its anger');
  assert.ok(wolf.collarMesh.visible);
  assert.equal(wolf.collarMesh.material.color.getHex(), SHEEP_COLOR_HEX.red);
  wolf.collarColor = 'blue';
  s.tick(0.03);
  assert.equal(wolf.collarMesh.material.color.getHex(), SHEEP_COLOR_HEX.blue);
  const mine = wolf.coatMaterial, other = s.manager.spawnMob('wolf', 3, 0, 3);
  s.tick(0.03);
  assert.notEqual(other.coatMaterial, mine);
  assert.equal(face(other), WOLF_SKINS.wild, 'each wolf has its own face');
});

test('the body joins mane and hind legs, the tail is out behind, and a sitting wolf is Java\'s', () => {
  const s = fresh(), wolf = s.mob;
  wolf.mesh.rotation.y = 0;
  const body = box(wolf, 'body'), mane = box(wolf, 'upperBody'), tail = box(wolf, 'tail'), px = 1 / 16;
  assert.ok(Math.abs(body.min.z + 9 * px) < 0.01 && Math.abs(body.max.z - mane.min.z) < 0.03, `body ${body.min.z}..${body.max.z}, mane from ${mane.min.z}`);
  assert.ok(tail.min.z < body.min.z - 0.1, 'the tail goes on from the rump');
  tamed(s); wolf.isSitting = true;
  run(s, 0.2);
  wolf.mesh.rotation.y = 0;
  const rump = box(wolf, 'body'), chest = box(wolf, 'upperBody');
  assert.ok(rump.min.y < 0.15 && chest.max.y > 0.6, `rump at ${rump.min.y}, chest up to ${chest.max.y}`);
  wolf.isSitting = false;
  s.tick(0.03);
  assert.ok(box(wolf, 'body').min.y > 0.4, 'it stands up again');
  const well = wolfTail(wolf); wolf.health = 5;
  assert.ok(wolfTail(wolf) < well, 'hurt, its tail hangs lower');
});

test('a tamed wolf told to sit gets up for the player who hit it, and its owner may be far from it', () => {
  const s = fresh(), owner = person(2, 0), stranger = person(0, 2);
  const wolf = tamed(s, owner);
  wolf.isSitting = true;
  s.manager.spawnMob('zombie', 0, 0, -4).frozen = true;
  run(s, 1);
  assert.ok(wolf.isSitting && !wolf.busy, 'sitting, it leaves the zombie');
  s.manager.damageMob(wolf, 2, stranger.position, false, stranger);
  run(s, 3);
  assert.ok(!wolf.isSitting && stranger.hurt > 0 && owner.hurt === 0);
});

test('it takes neither Creative players nor neutral mobs nor other pets, and sees no monster through a wall', () => {
  const s = fresh(), wolf = tamed(s), wall = 1;
  s.player.gamemode = 'survival'; s.player.position.set(0, 0, 2);
  const other = s.manager.spawnMob('enderman', 0, 0, -4), pet = s.manager.spawnMob('wolf', 2, 0, -2);
  applyWolfTamed(pet); pet.owner = person(3, -2);
  run(s, 1);
  assert.ok(!wolf.busy);
  other.frozen = true;
  const zombie = s.manager.spawnMob('zombie', 0, 0, -6);
  zombie.frozen = true;
  for (let x = -8; x <= 8; x++) for (let y = 0; y < 4; y++) s.world.setVoxel(x, y, -5, wall);
  wolf.mesh.position.set(0, 0, 0);
  wolf.lookIn = 0;
  s.tick(0.03);
  assert.ok(!wolf.monster);
  s.world.reset?.();
  wolf.lookIn = 0;
  s.tick(0.03);
  assert.equal(wolf.monster, zombie);
  const wild = fresh();
  wild.player.gamemode = 'creative';
  wild.manager.damageMob(wild.mob, 1, wild.player.position, true, wild.player);
  run(wild, 2);
  assert.equal(wild.player.damageEvents, 0);
});

test('the pack goes for the player alone; only the wolf that was hit goes for everyone', () => {
  const s = fresh(), friend = s.manager.spawnMob('wolf', 3, 0, 0);
  s.player.gamemode = 'survival'; s.player.position.set(0, 0, 2);
  s.manager.damageMob(s.mob, 1, s.player.position, true, s.player);
  assert.ok(friend.isAngry && !friend.rampage && s.mob.rampage);
  assert.equal(friend.angerTarget, s.player);
});
