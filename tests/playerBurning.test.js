// The player on fire: fire, soul fire, magma and lava set the player alight; a fire burns ten seconds and costs three
// hearts in even steps, however long the player stays in it; water, rain, Fire Resistance and Creative put it out or
// keep it off; first person shows flames over the lower screen, third person flames round the body.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { BLOCKS } from '../src/blocks.js';
import {
  BURN_SECONDS, BURN_DAMAGE, BURN_STEP, LAVA_DAMAGE, LAVA_INTERVAL,
  stepBurning, burningContact, updatePlayerBurning, ignitePlayer,
} from '../src/playerBurning.js';
import { igniteActor } from '../src/heat.js';
import { fireView, FireOverlay, flameTransform, OVERLAY_FLAMES } from '../src/fireOverlay.js';
import { createFlames, FIRE_TEXTURE_URL } from '../src/burningFlames.js';

const survivor = (extra = {}) => ({ gamemode: 'survival', fireTicks: 0, isOnFire: false, ...extra });

/** Run the rule for `seconds` at `dt` a step; `contact(t)` says what is touched at time t. Returns every hit with its time. */
function run(player, seconds, { dt = 0.05, contact = () => null, wet = () => false, start = 0 } = {}) {
  const hits = [];
  const steps = Math.round(seconds / dt);
  for (let i = 1; i <= steps; i++) {
    const t = start + i * dt;
    for (const hit of stepBurning(player, dt, { contact: contact(t), wet: wet(t) })) hits.push({ ...hit, t });
  }
  return hits;
}
const total = (hits, type = null) => hits.filter(h => !type || h.type === type).reduce((s, h) => s + h.amount, 0);

test('a fire costs three hearts over ten seconds, one point every 1.67 s, then goes out', () => {
  assert.equal(BURN_SECONDS, 10);
  assert.equal(BURN_DAMAGE, 6);
  const p = survivor();
  const first = stepBurning(p, 0.05, { contact: 'fire' });
  assert.deepEqual(first, [], 'catching fire costs nothing at once');
  assert.equal(p.isOnFire, true);
  assert.equal(p.fireTicks, 10);
  const hits = run(p, 12, { start: 0.05 });
  assert.equal(hits.length, 6);
  assert.ok(hits.every(h => h.amount === 1 && h.type === 'on_fire'), JSON.stringify(hits));
  hits.forEach((h, k) => assert.ok(Math.abs(h.t - (k + 1) * BURN_STEP) <= 0.051, `hit ${k + 1} at ${h.t.toFixed(2)} s`));
  assert.equal(p.isOnFire, false);
  assert.equal(p.fireTicks, 0);
});

test('staying in the fire keeps the player burning but never costs more than the three hearts', () => {
  const p = survivor();
  const inFire = run(p, 60, { contact: () => 'fire' });
  assert.equal(total(inFire), 6, 'a minute in the fire: three hearts, no more');
  assert.equal(p.isOnFire, true);
  assert.equal(p.fireTicks, 10, 'every touch starts the ten seconds again');
  // Out of the fire: it burns on for ten seconds, with no more damage, and goes out.
  const after = run(p, 9.9, { start: 60 });
  assert.equal(total(after), 0);
  assert.equal(p.isOnFire, true, 'still burning 9.9 s after leaving the fire');
  run(p, 0.15, { start: 69.9 });
  assert.equal(p.isOnFire, false, 'out ten seconds after the last touch');
});

test('magma does the same: standing on it sets the player on fire, three hearts however long they stand', () => {
  const p = survivor();
  assert.equal(total(run(p, 30, { contact: () => 'magma' })), 6);
  assert.equal(p.isOnFire, true);
});

test('a touch while still burning restarts the ten seconds and adds no damage', () => {
  const p = survivor();
  stepBurning(p, 0.05, { contact: 'fire' });
  const hits = run(p, 7, { start: 0.05 });
  assert.equal(total(hits), 4, 'four points in the first seven seconds');
  stepBurning(p, 0.05, { contact: 'fire' }); // touched again at 7.1 s
  const rest = run(p, 9.9, { start: 7.1 });
  assert.equal(p.isOnFire, true, 'still burning 9.9 s after the second touch');
  run(p, 0.15, { start: 17 });
  assert.equal(p.isOnFire, false);
  assert.equal(total(hits) + total(rest), 6, 'the second touch made the fire longer, not hotter');
});

test('a new fire after the last went out costs its own three hearts', () => {
  const p = survivor();
  stepBurning(p, 0.05, { contact: 'fire' });
  const first = run(p, 11);
  assert.equal(p.isOnFire, false);
  stepBurning(p, 0.05, { contact: 'fire' });
  const second = run(p, 11);
  assert.equal(total(first), 6);
  assert.equal(total(second), 6);
});

test('the burn is the same at any frame rate, and a long frame does not overshoot it', () => {
  for (const dt of [1 / 144, 1 / 60, 0.1, 0.25]) {
    const p = survivor();
    stepBurning(p, dt, { contact: 'fire' });
    assert.equal(total(run(p, 12, { dt })), 6, `dt ${dt}`);
  }
  const p = survivor();
  stepBurning(p, 0.05, { contact: 'fire' });
  assert.deepEqual(stepBurning(p, 30, {}), [{ amount: 6, type: 'on_fire' }], 'one 30 s frame: the whole burn and no more');
  assert.equal(p.isOnFire, false);
});

test('water puts the fire out, and a wet player does not catch fire', () => {
  const p = survivor();
  stepBurning(p, 0.05, { contact: 'fire' });
  const before = run(p, 3.5);
  assert.equal(total(before), 2);
  stepBurning(p, 0.05, { wet: true });
  assert.equal(p.isOnFire, false);
  assert.equal(p.fireTicks, 0);
  assert.equal(total(run(p, 10)), 0, 'no more damage once out');
  assert.equal(total(run(p, 5, { contact: () => 'fire', wet: () => true })), 0, 'fire cannot take hold of a wet player');
  assert.equal(p.isOnFire, false);
});

test('Fire Resistance, Creative and Spectator keep the player from burning', () => {
  const resistant = survivor({ hasStatusEffect: id => id === 'fire_resistance' });
  for (const p of [resistant, survivor({ gamemode: 'creative' }), survivor({ gamemode: 'spectator' })]) {
    assert.equal(total(run(p, 20, { contact: () => 'fire' })), 0, p.gamemode);
    assert.equal(p.isOnFire, false, p.gamemode);
  }
  assert.equal(ignitePlayer(survivor({ gamemode: 'creative' })), false);
  // Burning, then switched to Creative: the fire goes out.
  const p = survivor();
  stepBurning(p, 0.05, { contact: 'fire' });
  p.gamemode = 'creative';
  stepBurning(p, 0.05, {});
  assert.equal(p.isOnFire, false);
  assert.equal(p.fireTicks, 0);
});

test('lava bites for four every half second, sets the player on fire, and the fire burns on after', () => {
  assert.equal(LAVA_DAMAGE, 4);
  assert.equal(LAVA_INTERVAL, 0.5);
  const p = survivor();
  const inLava = run(p, 1, { contact: () => 'lava' });
  assert.deepEqual(inLava.filter(h => h.type === 'lava').map(h => +h.t.toFixed(2)), [0.05, 0.55], 'at once, then every half second');
  assert.equal(total(inLava, 'lava'), 8);
  assert.equal(p.isOnFire, true);
  const after = run(p, 11, { start: 1 });
  assert.equal(total(after, 'lava'), 0, 'out of the lava, no lava damage');
  assert.equal(total(inLava, 'on_fire') + total(after, 'on_fire'), 6, 'the fire it lit: three hearts');
  assert.equal(p.isOnFire, false);
});

test('a fire lit by a blaze, Fire Aspect or lightning (heat.js igniteActor) burns at the same rate, never more', () => {
  const p = survivor();
  igniteActor(p, 5);
  assert.equal(p.isOnFire, true);
  assert.equal(total(run(p, 6)), 3, 'five seconds of fire: three points');
  assert.equal(p.isOnFire, false);
  const q = survivor();
  igniteActor(q, 8);
  stepBurning(q, 0.05, { contact: 'fire' });
  assert.equal(total(run(q, 30)), 6);
});

test('respawn clearing fireTicks ends the burn and its count', () => {
  const p = survivor();
  stepBurning(p, 0.05, { contact: 'fire' });
  run(p, 4);
  p.fireTicks = 0; // deathAndRespawn.js
  stepBurning(p, 0.05, {});
  assert.equal(p.isOnFire, false);
  assert.equal(p.burnDealt, 0);
  stepBurning(p, 0.05, { contact: 'fire' });
  assert.equal(total(run(p, 12)), 6, 'the next fire is a whole new burn');
});

// ---- What the body touches, in a small world --------------------------------------------------------------------

function world(blocks = {}, { lavaLevel = 0 } = {}) {
  const cells = new Map(Object.entries(blocks));
  return {
    getVoxel: (x, y, z) => cells.get(`${x},${y},${z}`) ?? (y <= 0 ? BLOCKS.STONE : BLOCKS.AIR),
    getLavaLevel: () => lavaLevel,
  };
}
const standing = (x, y, z, extra = {}) => ({ position: new THREE.Vector3(x, y, z), width: 0.6, height: 1.8, onGround: true, ...extra });

test('fire anywhere in the body\'s box sets the player on fire, not only fire under the middle of the feet', () => {
  // The body is 0.6 wide: standing at x = 5.8 it reaches into the block at x = 6.
  assert.equal(burningContact(world({ '6,1,5': BLOCKS.FIRE }), standing(5.8, 1, 5.5)).contact, 'fire');
  assert.equal(burningContact(world({ '6,1,5': BLOCKS.FIRE }), standing(5.5, 1, 5.5)).contact, null, 'a block away: nothing');
  assert.equal(burningContact(world({ '5,2,5': BLOCKS.SOUL_FIRE }), standing(5.5, 1, 5.5)).contact, 'fire', 'soul fire at head height');
  assert.equal(burningContact(world({ '5,1,5': BLOCKS.FIRE }), standing(5.5, 1, 5.5)).contact, 'fire');
});

test('a magma block under either foot burns a player standing on it, not one sneaking or in the air', () => {
  const magma = world({ '6,0,5': BLOCKS.MAGMA_BLOCK });
  assert.equal(burningContact(magma, standing(5.8, 1, 5.5)).contact, 'magma');
  assert.equal(burningContact(magma, standing(5.8, 1, 5.5, { isSneaking: true })).contact, null, 'sneaking, as in Java');
  assert.equal(burningContact(magma, standing(5.8, 1.6, 5.5, { onGround: false })).contact, null, 'jumping over it');
  assert.equal(burningContact(magma, standing(4.5, 1, 5.5)).contact, null, 'beside it');
});

test('lava is touched below its surface, and water is seen anywhere in the body', () => {
  assert.equal(burningContact(world({ '5,1,5': BLOCKS.LAVA }), standing(5.5, 1, 5.5)).contact, 'lava');
  // Thin flowing lava (level 7: a ninth of a block deep) under a player standing on top of it.
  assert.equal(burningContact(world({ '5,1,5': BLOCKS.LAVA }, { lavaLevel: 7 }), standing(5.5, 1.2, 5.5)).contact, null);
  const wet = burningContact(world({ '5,2,5': BLOCKS.WATER, '5,1,5': BLOCKS.FIRE }), standing(5.5, 1, 5.5));
  assert.equal(wet.inWater, true);
});

test('rain puts a burning player out; under a roof it does not', () => {
  const p = { ...survivor(), ...standing(5.5, 1, 5.5), takeDamage: () => {} };
  ignitePlayer(p);
  const dry = world();
  dry.weather = { isRainingAt: () => false };
  updatePlayerBurning(dry, p, 0.05);
  assert.equal(p.isOnFire, true);
  const raining = world();
  raining.weather = { isRainingAt: () => true };
  updatePlayerBurning(raining, p, 0.05);
  assert.equal(p.isOnFire, false);
});

// ---- The real player: the damage path, the flames ---------------------------------------------------------------

async function realPlayer(blocks) {
  globalThis.window ??= { addEventListener() {}, removeEventListener() {} };
  const { Player } = await import('../src/player.js');
  const { Inventory } = await import('../src/inventory.js');
  const player = new Player(null, null, world(blocks), null);
  player.inventory = new Inventory();
  Object.assign(player, { gamemode: 'survival', health: 20, maxHealth: 20, onGround: true });
  player.position.set(5.5, 1, 5.5);
  return player;
}

/** The game's frame for these tests: the hurt window runs down (Player.update does this), then the fire. */
function frames(player, seconds, dt = 0.05) {
  for (let i = 0; i < Math.round(seconds / dt); i++) {
    player.invulnerableTimer = Math.max(0, (player.invulnerableTimer ?? 0) - dt);
    updatePlayerBurning(player.world, player, dt);
  }
}

test('the real player standing in fire loses three hearts through takeDamage, as on_fire, and lives', async () => {
  const player = await realPlayer({ '5,1,5': BLOCKS.FIRE });
  const types = [];
  const take = player.takeDamage.bind(player);
  player.takeDamage = (n, from, type) => { types.push(type); return take(n, from, type); };
  frames(player, 30);
  assert.equal(player.health, 14, 'thirty seconds in a fire: 20 -> 14');
  assert.deepEqual([...new Set(types)], ['on_fire']);
  assert.equal(player.isOnFire, true);
  assert.equal(player.isDead, false);
});

test('Fire Protection on the armour lessens the burn, which goes through the normal damage path', async () => {
  const player = await realPlayer({ '5,1,5': BLOCKS.MAGMA_BLOCK });
  player.position.set(5.5, 2, 5.5); // standing on the magma block
  for (const slot of ['head', 'chest', 'legs', 'feet']) {
    player.inventory.armor[slot] = { id: `leather_${{ head: 'helmet', chest: 'chestplate', legs: 'leggings', feet: 'boots' }[slot]}`, count: 1, enchantments: [{ id: 'fire_protection', level: 4 }] };
  }
  frames(player, 12);
  assert.ok(player.health > 14 && player.health < 20, `health ${player.health}`);
});

test('the player\'s own view: flames over the screen in first person, round the body in third, none when out', async () => {
  assert.equal(fireView({ isOnFire: false, fireTicks: 0, perspective: 0 }), 'none');
  assert.equal(fireView({ isOnFire: true, perspective: 0 }), 'screen');
  assert.equal(fireView({ fireTicks: 3, perspective: 1 }), 'body');
  assert.equal(fireView({ isOnFire: true, perspective: 2 }), 'body');
  assert.equal(fireView({ isOnFire: true, perspective: 0, isDungeonMode: true }), 'body', 'the dungeon camera looks at the body');
  assert.equal(fireView({ isOnFire: true, perspective: 0, isDead: true }), 'none');

  const doc = fakeDocument();
  const savedDocument = globalThis.document;
  globalThis.document = doc;
  try {
    const player = await realPlayer({ '5,1,5': BLOCKS.FIRE });
    player.updateFireView(0.05);
    assert.equal(doc.body.children.length, 0, 'nothing is built before the player first burns');
    updatePlayerBurning(player.world, player, 0.05);
    player.perspective = 0;
    assert.equal(player.updateFireView(0.05), 'screen');
    const overlay = doc.body.children[0];
    assert.equal(overlay.style.display, 'block');
    assert.equal(player.model.userData.flames?.visible ?? false, false, 'no body flames in first person');
    player.perspective = 1;
    assert.equal(player.updateFireView(0.05), 'body');
    assert.equal(overlay.style.display, 'none', 'the screen fire is first person only');
    assert.equal(player.model.userData.flames.visible, true);
    player.world = world();
    frames(player, 10.2);
    assert.equal(player.updateFireView(0.05), 'none');
    assert.equal(player.model.userData.flames.visible, false, 'the flames go out with the fire');
    player.perspective = 0;
    player.updateFireView(0.05);
    assert.equal(overlay.style.display, 'none');
  } finally {
    globalThis.document = savedDocument;
  }
});

test('the screen fire is two pictures of the game\'s fire texture, under the HUD, flickering', () => {
  const doc = fakeDocument();
  const overlay = new FireOverlay(doc);
  overlay.update(0.05, false);
  assert.equal(doc.body.children.length, 0);
  overlay.update(0.05, true);
  const root = doc.body.children[0];
  assert.equal(root.style.display, 'block');
  assert.equal(root.style.pointerEvents, 'none');
  assert.ok(+root.style.zIndex > 5 && +root.style.zIndex < 10, 'over the water tint (5), under the crosshair (10) and HUD (20)');
  assert.equal(root.children.length, OVERLAY_FLAMES.length);
  assert.equal(OVERLAY_FLAMES.length, 2);
  for (const flame of root.children) {
    assert.ok(flame.style.backgroundImage.includes(FIRE_TEXTURE_URL));
    assert.equal(flame.style.imageRendering, 'pixelated');
    assert.equal(flame.style.bottom.startsWith('-'), true, 'standing up from below the bottom of the screen');
  }
  assert.equal(FIRE_TEXTURE_URL, '/assets/blocks/fire.png', 'the fire block\'s own picture');
  const first = root.children[0].style.transform;
  overlay.update(0.1, true);
  assert.notEqual(root.children[0].style.transform, first, 'it moves');
  // The mirror flips on a beat, so one still picture reads as live flames; the two lean in from opposite sides.
  const mirrors = new Set([0, 0.1, 0.2, 0.3].map(t => /scaleX\((-?1)\)/.exec(flameTransform(0, t))[1]));
  assert.deepEqual([...mirrors].sort(), ['-1', '1']);
  assert.match(flameTransform(0, 0), /rotateY\(18deg\)/);
  assert.match(flameTransform(1, 0), /rotateY\(-18deg\)/);
  overlay.update(0.05, false);
  assert.equal(root.style.display, 'none');
  overlay.update(0.05, true);
  assert.equal(doc.body.children.length, 1, 'built once, reused');
});

test('flames on a burning body are stacked sheets of the fire texture, a player two high, standing on the feet', () => {
  const flames = createFlames(0.6, 2.0);
  assert.equal(flames.children.length, 6, 'three crossed planes, two sheets up each');
  const tops = flames.children.map(s => s.position.y + s.geometry.parameters.height / 2);
  const bottoms = flames.children.map(s => s.position.y - s.geometry.parameters.height / 2);
  assert.ok(Math.max(...tops) >= 2.0, 'up over the head');
  assert.ok(Math.min(...bottoms) <= 0.02, 'from the feet');
});

/** Just enough of a document for the overlay: elements with style, children and attributes. */
function fakeDocument() {
  const element = () => ({
    style: {}, children: [], attributes: {}, className: '',
    appendChild(child) { this.children.push(child); child.parentNode = this; return child; },
    setAttribute(k, v) { this.attributes[k] = String(v); },
  });
  return { createElement: element, body: element(), getElementById: () => null };
}
