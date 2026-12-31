// The crossbow (crossbow.js, crossbowRules.js; https://minecraft.wiki/w/Crossbow).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { CrossbowController, RELOAD_WAIT, ROCKET, rocketDamage, shotDirections } from '../src/crossbow.js';
import { crossbowPicture, isCrossbowAmmo, loadSeconds } from '../src/crossbowRules.js';
import { spawnArrow, updateArrows } from '../src/arrows.js';
import { Inventory } from '../src/inventory.js';
import { normaliseSlots } from '../src/saveSchema.js';
import { humanoidPose, armPoseFor } from '../src/playerPose.js';
import { BLOCKS } from '../src/blocks.js';

const stack = (id, count = 1, more = {}) => ({ id, isBlock: false, count, ...more });
function setup({ crossbow = {}, hotbar = [], offhand = null, gamemode = 'survival', wallAt = null, mobs = [] } = {}) {
  const bow = stack('crossbow', 1, crossbow), arrows = [], did = [];
  const inventory = { hotbar: [bow, ...hotbar], storage: [], offhand, activeSlot: 0, getActiveItem() { return this.hotbar[this.activeSlot]; }, consumeActiveItem() { this.hotbar[this.activeSlot] = null; } };
  const player = { position: new THREE.Vector3(), eyeHeight: 1.62, height: 1.8, gamemode, health: 20, takeDamage: (n) => did.push(['player', n]), applyStatusEffect: (id) => did.push(['effect', id]) };
  player.camera = { getWorldDirection: (v) => v.set(0, 0, -1) };
  const world = { dimension: 'overworld', set: [], getVoxel: (x, y, z) => (wallAt !== null && z <= wallAt ? BLOCKS.STONE : BLOCKS.AIR), setVoxel(...at) { this.set.push(at); } };
  const manager = {
    mobs, scene: new THREE.Group(), damageMob: (mob, n) => { mob.health -= n; did.push([mob.type, n]); }, getMobDimensions: () => ({ width: 0.6, height: 1.95 }),
    spawnArrow: (origin, direction, shooter, options) => { arrows.push({ direction, ...options }); return { mesh: new THREE.Group() }; },
    animalBehaviors: { throwEgg: (p, d, speed) => did.push(['egg', speed]) },
  };
  const game = { player, inventory, world, mobs: manager, scene: manager.scene, camera: player.camera, entities: { burstFirework: () => did.push(['burst']), spawnXpOrbs: () => did.push(['xp']) }, lingeringClouds: { throw: (at, id) => did.push(['cloud', id]) } };
  const c = new CrossbowController(game, { random: () => 0, canUse: () => true });
  const hold = (seconds) => { for (let t = 0; t < seconds - 1e-9; t += 0.05) c.update(0.05); };
  const load = () => { c.start(); hold(1.1); c.release(); };
  const shoot = () => { c.start(); c.release(); };
  const fly = (seconds) => { for (let t = 0; t < seconds; t += 0.05) c.updateShots(0.05); };
  return { c, game, bow, inventory, player, world, arrows, did, hold, load, shoot, fly };
}

test('it takes 1 second to load, uses one arrow, and shoots it only when used again', () => {
  const s = setup({ hotbar: [stack('arrow', 5)] }), arrow = s.inventory.hotbar[1];
  assert.equal(s.c.start(), true);
  s.hold(0.95);
  assert.deepEqual([s.bow.charged ?? null, arrow.count], [null, 5], 'not yet');
  assert.ok(s.player.crossbowDraw > 0.9);
  s.hold(0.05);
  assert.deepEqual([s.bow.charged.id, arrow.count, s.player.crossbowDraw], ['arrow', 4, 0]);
  s.hold(3);
  s.c.release();
  assert.equal(s.arrows.length, 0, 'neither holding on nor letting go shoots');
  s.shoot();
  assert.deepEqual([s.arrows.length, s.bow.charged, arrow.count, s.bow.durability], [1, null, 4, 464]);
  assert.deepEqual([s.arrows[0].damage, s.arrows[0].pickup], [7, true]);
});

test('let go too soon, or another slot: no arrow is lost', () => {
  const s = setup({ hotbar: [stack('arrow', 5)] });
  s.c.start(); s.hold(0.8); s.c.release(); s.hold(1);
  s.c.start(); s.hold(0.8); s.inventory.activeSlot = 1; s.hold(1);
  assert.deepEqual([s.bow.charged ?? null, s.inventory.hotbar[1].count], [null, 5]);
});

test('holding on after a shot loads the next arrow; a click does not', () => {
  const s = setup({ hotbar: [stack('arrow', 5)] });
  s.load(); s.shoot(); s.hold(2);
  assert.equal(s.bow.charged, null);
  s.load(); s.c.start(); s.hold(RELOAD_WAIT + 1.1);
  assert.deepEqual([s.arrows.length, s.bow.charged.id, s.inventory.hotbar[1].count], [2, 'arrow', 2]);
});

test('the last arrow leaves an empty slot; with none it does not load, but Creative does', () => {
  const s = setup({ hotbar: [stack('arrow', 1)] });
  s.load(); s.shoot(); s.load();
  assert.deepEqual([s.inventory.hotbar[1], s.bow.charged, s.arrows.length], [null, null, 1]);
  const creative = setup({ gamemode: 'creative' });
  creative.load(); creative.shoot();
  assert.deepEqual([creative.arrows.length, creative.arrows[0].pickup, creative.bow.durability], [1, false, undefined]);
});

test('it stays loaded in another slot and in a saved world, and shows what is in it', () => {
  const s = setup({ hotbar: [stack('arrow', 5)] });
  s.load();
  s.inventory.activeSlot = 1; s.hold(1); s.inventory.activeSlot = 0;
  const [saved] = normaliseSlots(JSON.parse(JSON.stringify([s.bow])), 1);
  assert.equal(saved.charged.id, 'arrow');
  assert.match(new Inventory().getItemMeta(saved).icon, /crossbow_arrow\.png$/);
  assert.match(new Inventory().getItemMeta(stack('crossbow')).icon, /crossbow\.png$/);
});

test('Quick Charge, Multishot and Piercing', () => {
  assert.deepEqual([0, 1, 2, 3].map(loadSeconds), [1, 0.75, 0.5, 0.25]);
  const s = setup({ crossbow: { enchantments: [{ id: 'multishot', level: 1 }] }, hotbar: [stack('arrow', 5)] });
  s.load(); s.shoot();
  assert.deepEqual([s.arrows.length, s.inventory.hotbar[1].count, s.bow.durability], [3, 4, 462], 'three shot, one used');
  assert.deepEqual(s.arrows.map((a) => a.pickup), [true, false, false]);
  for (const y of [-0.9, 0, 0.9]) {
    const look = new THREE.Vector3(0, y, -1).normalize(), [middle, left, right] = shotDirections(look, true);
    for (const side of [left, right]) assert.ok(Math.abs(middle.angleTo(side) * 180 / Math.PI - 10) < 1e-6);
    assert.ok(left.x * right.x < 0);
  }
  // Piercing I goes through one and stops in the second.
  const mob = (z) => ({ type: 'zombie', health: 20, mesh: { position: new THREE.Vector3(0, 0, z) } }), mobs = [mob(-2), mob(-4), mob(-6)];
  const manager = { arrows: [], mobs, scene: new THREE.Group(), world: { getVoxel: () => BLOCKS.AIR }, getMobDimensions: () => ({ width: 0.6, height: 1.95 }), damageMob: (m, n) => { m.health -= n; } };
  spawnArrow(manager, new THREE.Vector3(0, 1.2, 0), new THREE.Vector3(0, 0.05, -1), 'player', { damage: 7, speed: 31.5, pierce: 1 });
  for (let i = 0; i < 20; i++) updateArrows(manager, 0.02, { position: new THREE.Vector3(0, 0, 50) });
  assert.deepEqual(mobs.map((m) => m.health), [13, 13, 20]);
});

test('a rocket is taken from the off hand before any arrow, bursts on what it hits, and wears 3', () => {
  const zombie = { type: 'zombie', health: 20, mesh: { position: new THREE.Vector3(0, 0, -10) } };
  const s = setup({ offhand: stack('firework_rocket', 2), hotbar: [stack('arrow', 5)], mobs: [zombie] });
  s.load();
  assert.deepEqual([s.bow.charged.id, s.inventory.offhand.count, s.inventory.hotbar[1].count], ['firework_rocket', 1, 5]);
  s.shoot(); s.fly(0.5);
  assert.deepEqual([s.did, s.bow.durability, s.c.shots.length], [[['burst'], ['zombie', ROCKET.damage]], 462, 0]);
  const open = setup({ offhand: stack('firework_rocket') });
  open.load(); open.shoot(); open.fly(0.9);
  assert.equal(open.did.length, 0);
  open.fly(1);
  assert.deepEqual(open.did, [['burst']], 'or by itself, far off');
  assert.deepEqual([rocketDamage(0), rocketDamage(5)], [6, 0]);
  const onlyInBag = setup({ hotbar: [stack('firework_rocket', 3)] });
  onlyInBag.load();
  assert.equal(onlyInBag.bow.charged ?? null, null, 'rockets are loaded from the off hand only');
});

test('a rocket does not hurt through a wall', () => {
  const s = setup({ wallAt: -6 });
  assert.equal(s.c.burstOn(new THREE.Vector3(0, 1, -4.5), new THREE.Vector3(0, 0, -7), 1.8), 0);
  assert.ok(s.c.burstOn(new THREE.Vector3(0, 1, -4.5), new THREE.Vector3(0, 0, -3), 1.8) > 0);
});

test('everything that can be thrown can be shot, one at a time, from the off hand', () => {
  const landed = { snowball: null, egg: null, ender_pearl: null, wind_charge: null, trident: null, fire_charge: (s) => s.world.set[0]?.[3] === BLOCKS.FIRE, experience_bottle: (s) => s.did[0]?.[0] === 'xp', splash_potion_of_swiftness: (s) => s.did.length === 0, lingering_potion_of_swiftness: (s) => s.did[0]?.[0] === 'cloud' };
  for (const [id, check] of Object.entries(landed)) {
    assert.ok(isCrossbowAmmo(id), id);
    const s = setup({ offhand: stack(id, 2), hotbar: [stack('arrow', 5)], wallAt: -12 });
    s.load(); s.shoot();
    assert.deepEqual([s.inventory.offhand.count, s.inventory.hotbar[1].count, s.bow.charged], [1, 5, null], id);
    const out = s.game.mobs.snowballs?.length ?? s.game.endItems?.pearls.length ?? s.game.windCharges?.charges.length ?? (s.arrows.length || s.c.shots.length || s.did.length);
    assert.equal(out, 1, `${id} flies`);
    s.fly(2);
    if (check) assert.ok(check(s), `${id} lands: ${JSON.stringify(s.did)}`);
  }
  // Close by, a splash potion reaches whoever shot it.
  const near = setup({ offhand: stack('splash_potion_of_swiftness'), wallAt: -2 });
  near.load(); near.shoot(); near.fly(1);
  assert.deepEqual(near.did, [['effect', 'speed']]);
  assert.equal(isCrossbowAmmo('stick'), false);
  // A trident comes back as itself.
  const s = setup({ offhand: stack('trident', 1, { durability: 100 }) });
  s.load(); s.shoot();
  assert.equal(s.arrows[0].arrowItem.durability, 100);
});

test('it looks loaded, and is held so', () => {
  assert.deepEqual([0, 0.3, 0.7, 1].map((d) => crossbowPicture(d)), ['crossbow', 'crossbow_pulling_0', 'crossbow_pulling_1', 'crossbow_pulling_2']);
  assert.deepEqual([crossbowPicture(0, 'arrow'), crossbowPicture(0, 'firework_rocket')], ['crossbow_arrow', 'crossbow_firework']);
  assert.deepEqual([armPoseFor({ id: 'crossbow' }), armPoseFor({ id: 'crossbow' }, { using: true }), armPoseFor({ id: 'crossbow', charged: { id: 'arrow' } })], ['item', 'crossbow_charge', 'crossbow_hold']);
  const from = humanoidPose({ rightArmPose: 'crossbow_charge', usingArm: 'right' }), to = humanoidPose({ rightArmPose: 'crossbow_charge', usingArm: 'right', crossbowDraw: 1 });
  assert.ok(to.leftArm.y > from.leftArm.y, 'the other arm draws the string');
});
