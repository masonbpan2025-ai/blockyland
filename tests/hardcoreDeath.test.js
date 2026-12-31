// Hardcore: its hearts (statusBars.js), the death screen's two buttons (deathScreen.js), and that a saved world stays one.
import test from 'node:test';
import assert from 'node:assert/strict';
import { StatusBars, HARDCORE_ROW } from '../src/statusBars.js';
import { dressDeathScreen, deleteWorldPlayed } from '../src/deathScreen.js';
import { applySessionState, captureSessionState } from '../src/saveSchema.js';

test('every heart in Hardcore is the one with dark eyes, whatever the effect; elsewhere none is', () => {
  for (const hardcore of [true, false]) for (const effect of [null, 'poison', 'wither']) {
    const player = { health: 13, maxHealth: 20, hunger: 20, absorption: 4, game: { settings: { hardcore } }, hasStatusEffect: (id) => id === effect };
    const { hearts, food } = new StatusBars().look(player);
    assert.ok(hearts.every((h) => h.layers.every(([, v]) => v === (hardcore ? HARDCORE_ROW : 0))), `${hardcore} ${effect}`);
    assert.ok(food.every((f) => f.layers.every(([, v]) => v === 27)), 'the hunger bar is the same');
  }
});

test('the death screen: Delete World and Spectate Game in Hardcore, Respawn and Title Screen elsewhere', () => {
  const buttons = Object.fromEntries(['btn-death-respawn', 'btn-death-title'].map((id) => [id, { textContent: '', classList: { toggle() {} } }]));
  const names = () => Object.values(buttons).map((b) => b.textContent), doc = { getElementById: (id) => buttons[id] };
  dressDeathScreen(true, doc);
  assert.deepEqual(names(), ['Spectate Game', 'Delete World']);
  dressDeathScreen(false, doc);
  assert.deepEqual(names(), ['Respawn', 'Title Screen']);
});

test('Delete World asks, leaves without saving, waits for a save under way, then deletes that map only', async () => {
  const did = [], map = { name: 'My World', key: 'My World' };
  let saved;
  const game = { savedMaps: { map, busy: new Promise((resolve) => { saved = resolve; }).then(() => did.push('save over')) } };
  const how = (yes) => ({ confirm: (q) => { assert.match(q, /My World/); return yes; }, leave: () => did.push(`left, map ${game.savedMaps.map}`), remove: async (file) => { did.push(`deleted ${file}`); } });
  assert.equal(await deleteWorldPlayed(game, how(false)), false);
  assert.deepEqual([did, game.savedMaps.map], [[], map], 'No: nothing happens');
  const going = deleteWorldPlayed(game, how(true));
  saved();
  assert.equal(await going, true);
  assert.deepEqual(did, ['left, map null', 'save over', 'deleted My World.json']);
});

test('a world never saved is only left', async () => {
  let left = 0;
  await deleteWorldPlayed({ savedMaps: { map: null } }, { confirm: () => true, leave: () => left++, remove: () => assert.fail('nothing to delete') });
  assert.equal(left, 1);
});

test('a saved Hardcore world is still Hardcore when loaded, and another is not made one', () => {
  const kept = captureSessionState({ settings: { gameMode: 'survival', hardcore: true } });
  assert.equal(kept.settings.hardcore, true);
  const game = { settings: {} };
  applySessionState(game, kept);
  assert.equal(game.settings.hardcore, true);
  applySessionState(game, { settings: { gameMode: 'survival' } });
  assert.equal(game.settings.hardcore, false);
});
