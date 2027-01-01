// What a mob drops, shown in the Mob Inspector (src/mobDropView.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import * as THREE from 'three';
import { createMobDebugSession, DEBUG_MOBS } from '../src/mobDebugSession.js';
import { MobShowcase } from '../src/mobShowcase.js';
import { FallenItems, dropsText, sumDrops } from '../src/mobDropView.js';
import { ItemVisuals } from '../src/itemVisuals.js';
import { BLOCKS } from '../src/blocks.js';

const death = (type) => {
  const s = createMobDebugSession(new THREE.Scene(), () => {}), show = new MobShowcase(s);
  show.start(type, 'death');
  for (let i = 0; i < 60 * 8 && show.running; i++) show.tick(1 / 30);
  return { s, show };
};

test('the same item is counted once, with its name and picture', () => {
  const [beef, wool] = sumDrops([{ id: 'beef', count: 1 }, { id: BLOCKS.WHITE_WOOL, isBlock: true, count: 1 }, { id: 'beef', count: 2 }]);
  assert.equal(beef.count, 3);
  assert.ok(beef.name && wool.name === 'White Wool');
  for (const d of [beef, wool]) assert.ok(existsSync(new URL(`../public${d.icon}`, import.meta.url)), d.icon);
  assert.equal(dropsText([], 0), 'nothing this time');
  assert.match(dropsText([{ id: 'beef', count: 2 }], 3), /^2 × .*, 3 experience$/);
});

test('a cow killed in the death case: what fell is named and stays to be seen', () => {
  const { s, show } = death('cow');
  assert.equal(show.results[0].status, 'observed');
  assert.match(show.results[0].detail, /^dropped \d × .*experience; may drop /);
  assert.ok(s.fallen.died && s.entities.drops.some((d) => d.id === 'beef'));
  show.start('cow', 'death');
  assert.ok(s.entities.drops.length > 0 || s.mob.health <= 0);
  s.reset('cow');
  assert.ok(!s.fallen.died && s.entities.drops.length === 0, 'and the next mob starts clean');
});

test('the items lie on the floor, and go again', () => {
  const scene = new THREE.Scene(), floor = new FallenItems(scene, new ItemVisuals());
  floor.show([{ id: 'beef', count: 2 }, { id: 'leather', count: 1 }], new THREE.Vector3(1, 0, 2));
  assert.equal(scene.children.length, 2);
  assert.ok(scene.children.every((o) => o.position.y > 0 && Math.hypot(o.position.x - 1, o.position.z - 2) < 1));
  floor.show([{ id: 'beef', count: 2 }, { id: 'leather', count: 1 }], new THREE.Vector3());
  assert.equal(scene.children.length, 2, 'not twice');
  floor.clear();
  assert.equal(scene.children.length, 0);
});

test('every mob dies in its death case, and everything it drops has a name and a picture', () => {
  const missing = [];
  for (const type of DEBUG_MOBS) {
    const { s, show } = death(type);
    if (show.results[0]?.status !== 'observed') missing.push(`${type}: ${show.results[0]?.status} ${show.results[0]?.detail}`);
    for (const d of sumDrops(s.entities.drops)) if (!d.icon || !existsSync(new URL(`../public${d.icon}`, import.meta.url))) missing.push(`${type}: ${d.id} ${d.icon}`);
  }
  assert.deepEqual(missing, []);
});

test('the page has the panel the Inspector fills', () => assert.match(readFileSync(new URL('../mob-debug.html', import.meta.url), 'utf8'), /id="drops"/));

test('a zombie that can break doors keeps working on Hard', () => {
  const s = createMobDebugSession(new THREE.Scene(), () => {});
  s.reset('husk');
  Object.assign(s.mob, { canBreakDoors: true });
  s.manager.game.difficulty = 'hard'; s.player.gamemode = 'survival'; s.player.position.set(0, 0, 5);
  for (let i = 0; i < 30; i++) s.tick(1 / 30);
  assert.ok(!s.manager.brokenMobs.has(s.mob));
});
