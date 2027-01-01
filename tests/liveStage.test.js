// The Player Inspector's live stage, view key and effect buttons (src/liveStage.js, playerEffectScenarios.js). The cases built on
// them are run by tests/playerShowcase.test.js.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LiveStage, MEASURES, nextPerspective, playLive, plainOf } from '../src/liveStage.js';
import { effectDemo } from '../src/effectDemos.js';
import { PLAYER_EFFECTS, EFFECT_NOTES } from '../src/playerEffectScenarios.js';
import { playerScenarios } from '../src/playerShowcase.js';
import { EFFECTS } from '../src/statusEffects.js';
import { canShulkerShoot } from '../src/shulkerShell.js';

test('P goes from the free camera to the first person, behind, in front and round again', () => {
  assert.deepEqual([null, 0, 1, 2].map(nextPerspective), [0, 1, 2, 0]);
  const page = readFileSync(new URL('../src/playerInspector.js', import.meta.url), 'utf8');
  assert.match(page, /e\.code !== 'KeyP'/);
  assert.doesNotMatch(page, /e\.code !== 'F5'/, 'F5 is the browser\'s own');
});

test('every effect button works on the player, with a plain note on what it does', () => {
  for (const id of Object.keys(EFFECT_NOTES)) assert.ok(EFFECTS[id], id);
  assert.ok(PLAYER_EFFECTS.length > 30);
  for (const { id, note } of PLAYER_EFFECTS) {
    assert.ok(note.length > 5, id);
    assert.ok(playLive({ live: { effects: [[id, 1]] } }, 0.1).player.hasStatusEffect(id), `${id} is on`);
  }
});

test('a player killed on the stage gets up again, and a new view leaves nothing of the last one', () => {
  const stage = playLive({ live: { effects: [['wither', 4]], health: 2 } }, 3);
  let died = stage.player.isDead;
  for (let i = 0; i < 400; i++) { stage.tick(1 / 60); died ||= stage.player.isDead; }
  assert.ok(died, 'Wither can kill');
  stage.begin({});
  assert.equal(stage.player.health, 20);
  assert.equal(stage.player.statusEffects.size, 0);
  assert.equal(stage.arrows.arrows.length, 0);
});

test('the cases asked for are there', () => {
  const ids = new Set(playerScenarios().map((s) => s.id));
  for (const id of ['shield-crouch-first', 'shield-crouch-behind', 'shield-crouch-front', 'shield-other-player', 'shield-arrows-blocked', 'shield-arrows-lowered', 'shield-arrows-disabled', 'first-walk', 'first-views', 'first-hands-off']) assert.ok(ids.has(id), id);
  assert.ok(new LiveStage().player.controlsDisabled, 'nobody plays it');
});

test('every effect button has a demonstration that ends, with a comparison or an example that can be read', () => {
  for (const { id } of PLAYER_EFFECTS) {
    const { steps } = effectDemo(id, 1);
    assert.ok(steps.length, id);
    for (const { title, view, example } of steps) {
      assert.ok(title && view.live.loop > 0, `${id}: ${title} ends`);
      const stages = [playLive(view, 0.3), ...(view.compare ? [playLive(plainOf(view), 0.3)] : [])];
      for (const what of view.measure ?? []) for (const stage of stages) assert.ok(MEASURES[what] && !/NaN|undefined/.test(stage.measure(what)), `${id}: ${what}`);
      if (example) for (const row of example.rows) assert.ok(row.length === example.head.length && row.every((cell) => typeof cell === 'string' && !/NaN|undefined/.test(cell)), `${id}: ${row}`);
      if (!view.measure && !example) assert.ok(view.live.apply?.length || view.live.raid, `${id}: ${title} shows a change`);
    }
  }
  assert.deepEqual(effectDemo('conduit_power').steps.map((s) => s.title[0]), ['1', '2', '3'], 'Conduit Power: all it does, in order');
});

test('with `once` a stage plays through one time and stands still', () => {
  const stage = new LiveStage();
  stage.once = true;
  stage.begin({ live: { loop: 1, keys: () => ({ KeyW: true }) } });
  for (let i = 0; i < 90; i++) stage.tick(1 / 60);
  const z = stage.player.position.z;
  assert.ok(stage.done && z < -2);
  for (let i = 0; i < 60; i++) stage.tick(1 / 60);
  assert.equal(stage.player.position.z, z);
  assert.equal(stage.begin({}).done, false, 'and can be played again');
});

test('the page plays once, has a Replay button, and can be dragged in every view', () => {
  const page = readFileSync(new URL('../src/playerInspector.js', import.meta.url), 'utf8');
  assert.match(page, /live\.once = true/);
  assert.match(page, /\$\('replay'\)\.onclick = \(\) => restart\(\)/);
  assert.match(page, /look\.yaw -= /);
});

test('a shulker shoots only with its lid all the way up', () => {
  assert.equal(canShulkerShoot({ type: 'shulker', shellOpen: true, shellLift: 0.5 }), false, 'still opening');
  assert.equal(canShulkerShoot({ type: 'shulker', shellOpen: false, shellLift: 1 }), false, 'shutting');
  assert.equal(canShulkerShoot({ type: 'shulker', shellOpen: true, shellLift: 1 }), true);
  assert.equal(canShulkerShoot({ type: 'ghast' }), true);
});

test('the player turns red at every loss of health, armour and all, for half a second', () => {
  const red = (s) => s.player.model.baseMaterial.emissive.r > 0.2;
  for (const [name, live] of Object.entries({ arrow: { arrows: { at: [0.1], damage: 5 } }, fall: { height: 8 }, poison: { effects: [['poison', 1]] }, fire: { fire: true }, starving: { hunger: 0, saturation: 0 }, golden: { effects: [['absorption', 1]], arrows: { at: [0.1], damage: 3 } } })) {
    let had = null, hits = 0;
    playLive({ live }, 3, (s) => {
      const now = s.player.health + s.player.absorption;
      if (had !== null && now < had - 1e-6) hits++;
      if (s.player.hurtTime > 0 && s.player.hurtTime < 0.45) assert.ok(red(s), name);
      if (!s.player.hurtTime && !s.player.isDead) assert.ok(!red(s), `${name}: its own colours again`);
      had = now;
    });
    assert.ok(hits > 0, `${name} hurts`);
  }
  const iron = playLive({ armour: 'iron', live: {} }, 0.1), mesh = () => { let found; iron.player.model.getArmorPiece('chest').torso.traverse((o) => { found ??= o.isMesh ? o : undefined; }); return found; };
  const own = mesh().material;
  iron.player.takeDamage(4);
  iron.step(0.1);
  assert.notEqual(mesh().material, own);
  iron.step(0.5);
  iron.step(0.1);
  assert.equal(mesh().material, own);
  // Creative takes no damage and does not redden.
  const creative = playLive({ live: { mode: 'creative' } }, 0.1);
  creative.player.takeDamage(4);
  creative.step(0.1);
  assert.equal(red(creative), false);
});

test('dying is only that: no arrow; and swimming on without air is drowning', () => {
  const dead = playLive({ live: { die: 1, loop: 6 } }, 1.5);
  assert.deepEqual([dead.player.isDead, dead.hits, dead.arrows.arrows.length, dead.said], [true, 0, 0, 'No health left: the player dies']);
  const said = new Set();
  const swim = playLive({ live: { water: 3, height: 1, hunger: 17, circle: true, keys: () => ({ KeyW: true, ControlLeft: true }) } }, 20, (s) => said.add(s.said));
  assert.equal(swim.player.breath, 0);
  assert.ok(swim.player.health < 20 && !swim.player.isDead);
  assert.ok(said.has('Out of air: it starts to drown') && [...said].some((s) => /^Drowning: 2 damage/.test(s)), [...said].join(' | '));
});

test('every "Doing" button ends: none goes on for ever, and a bow is shot once', () => {
  const page = readFileSync(new URL('../src/playerInspector.js', import.meta.url), 'utf8');
  const doing = page.slice(page.indexOf('const DOING = {'), page.indexOf('let ownSource'));
  for (const line of doing.split('\n').filter((l) => /^  \w+: \{/.test(l))) assert.match(line, /loop: /, line.slice(0, 40));
  assert.doesNotMatch(page, /endless/);
  let arrows = 0;
  playLive({ main: 'bow', bow: true, live: { shoot: true, shots: 1, target: 'zombie', targetAt: -7, loop: 9 } }, 8, (s) => { arrows = Math.max(arrows, s.hits); });
  assert.equal(arrows, 1);
});

test('a demonstration has its own effect and no other; nothing of the one before is left', () => {
  const ids = (s) => [...s.player.statusEffects.keys()], ran = (stage, view, seconds) => { stage.begin(view); for (let i = 0; i < seconds * 60; i++) stage.tick(1 / 60); return stage; };
  const [race] = effectDemo('jump_boost').steps;
  assert.deepEqual(ids(playLive(race.view, 0.1)), ['jump_boost']);
  assert.deepEqual(ids(playLive(plainOf(race.view), 0.1)), [], 'the player beside has none');
  const now = ({ player: p }) => [[...p.statusEffects.keys()], p.health, p.maxHealth, p.absorption, p.hunger, p.breath, ...p.position.toArray().map((v) => v.toFixed(4))];
  const stage = playLive(race.view, 0.1), next = effectDemo('speed').steps[0].view, fresh = now(playLive(next, 1));
  for (const { id } of PLAYER_EFFECTS) {
    if (id === 'speed') continue;
    ran(stage, effectDemo(id, 2).steps[0].view, 2.5);
    assert.deepEqual(now(ran(stage, next, 1)), fresh, `Speed after ${id}`);
  }
});

test('in the game a player holds three effects: a fourth puts out the top one', () => {
  const ids = (s) => [...s.player.statusEffects.keys()];
  const four = playLive({ live: { effects: [['speed', 2], ['strength', 1], ['haste', 1]], apply: [[0.5, 'blindness', 1]], keys: () => ({ KeyW: true }) } }, 0.4), speed = () => Math.hypot(four.player.velocity.x, four.player.velocity.z);
  const fast = speed();
  for (let i = 0; i < 15; i++) four.tick(1 / 60);
  for (let i = 0; i < 15; i++) four.tick(1 / 60);
  assert.deepEqual(ids(four), ['strength', 'haste', 'blindness'], 'each moved up one, the top one is gone');
  assert.ok(speed() < fast, 'and it no longer works');
});
