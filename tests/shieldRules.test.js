// The shield: raised by crouching with it in the left hand; what it stops, and an axe knocking it out (shieldRules.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { Player } from '../src/player.js';
import { usesShield, shieldStops, mobWeapon } from '../src/shieldRules.js';
import { shieldScenarios } from '../src/shieldScenarios.js';

for (const s of shieldScenarios()) test(`Player Inspector: ${s.title}`, () => { const r = s.run(); assert.ok(r.ok, r.detail); });

const holder = (over = {}) => ({ isSneaking: true, isBlocking: true, shieldDisabledTimer: 0, yaw: 0, position: new THREE.Vector3(),
  inventory: { getOffhandItem: () => ({ id: 'shield' }) }, ...over });

test('in use only while crouching on foot with it in the left hand', () => {
  assert.equal(usesShield(holder()), true);
  for (const over of [{ isSneaking: false }, { isFlying: true }, { isSwimming: true }, { shieldDisabledTimer: 1 }, { bowDraw: 0.1 }, { crossbowDraw: 0.1 }, { inventory: { getOffhandItem: () => null } }])
    assert.equal(usesShield(holder(over)), false, JSON.stringify(over));
});

test('stops the front of the upper body only', () => {
  const at = (x, z, hitY = 1.2, type = 'arrow') => shieldStops(holder(), { from: { x, y: 1, z }, type, hitY });
  assert.equal(at(0, -5), true);
  assert.equal(at(4, -1), true, 'from the front corner');
  assert.equal(at(0, 5), false, 'from behind');
  assert.equal(at(0, -5, 0.3), false, 'at the legs');
  assert.equal(at(0, -5, 1.2, 'magic'), false);
  assert.equal(shieldStops(holder(), { from: null, type: 'arrow' }), false);
});

test("a warden's blow is stopped and knocks the shield out, as an axe does", () => {
  const p = new Player(new THREE.PerspectiveCamera(), {}, { getVoxel: () => 0 }, new Proxy({}, { get: () => () => {} }));
  Object.assign(p, { gamemode: 'survival', isBlocking: true, yaw: 0 });
  p.position.set(0, 1, 0);
  p.inventory = { armor: {}, getOffhandItem: () => ({ id: 'shield' }), getActiveItem: () => null };
  p.takeDamage(25, null, 'warden', null, { from: new THREE.Vector3(0, 1, -2), disablesShield: true });
  assert.equal(p.health, 20);
  assert.equal(p.shieldDisabledTimer, 5);
});

test('the mobs that strike with axes', () => {
  assert.equal(mobWeapon({ type: 'vindicator' }), 'iron_axe');
  assert.equal(mobWeapon({ type: 'piglin_brute' }), 'golden_axe');
  assert.equal(mobWeapon({ type: 'cow' }), null);
});

test('every kind of projectile is stopped, and none with Piercing', () => {
  for (const type of ['arrow', 'projectile', 'trident', 'wither_skull', 'ghast_fireball', 'blaze_fireball', 'wind_charge', 'llama', 'player']) {
    const shot = { from: { x: 0, y: 1, z: -5 }, type, hitY: 1.2 };
    assert.equal(shieldStops(holder(), shot), true, type);
    assert.equal(shieldStops(holder(), { ...shot, piercing: true }), false, type);
    assert.equal(shieldStops(holder({ bowDraw: 0.01 }), shot), false, `${type}, in the instant a bow is drawn`);
  }
});

test('in a shared world Piercing goes along with the hit', async () => {
  const { sanitizeAttack } = await import('../src/multiplayer/shareProtocol.js');
  assert.equal(sanitizeAttack({ target: 'b', damage: 6, projectile: 'arrow', piercing: true }).piercing, true);
  assert.equal('piercing' in sanitizeAttack({ target: 'b', damage: 6, projectile: 'arrow', piercing: 'yes' }), false);
  assert.equal('piercing' in sanitizeAttack({ target: 'b', damage: 6, piercing: true }), false, 'a blow does not pierce');
  // The host passes it on to the one who is hit.
  const { HOST_ID } = await import('../src/multiplayer/shareProtocol.js');
  const source = await import('../src/multiplayer/shareSession.js'), Session = Object.values(source).find((c) => c?.prototype?.deliverAttack);
  const at = { x: 0, y: 1, z: 0 }, got = [];
  const host = { peers: new Map([['host', {}], ['a', {}]]), positions: new Map([['host', at], ['a', { x: 3, y: 1, z: 0 }]]), settings: { pvp: true }, guests: new Map([['host', { link: 1 }], ['a', { link: 2 }]]),
    emit: (type, hit) => type === 'hurt' && got.push(hit), send: async (link, hit) => hit.t === 'hurt' && got.push(hit) };
  assert.equal(Session.prototype.deliverAttack.call(host, 'a', 'A', { target: HOST_ID ?? 'host', damage: 6, projectile: 'arrow', piercing: true }), null);
  assert.equal(got[0].piercing, true);
});
