// The Player Inspector (player-inspector.html, src/playerInspector.js, src/playerShowcase.js): the seventh choice behind
// the start screen's Inspector button. Its showcase runs every behaviour of the player on the game's own Player and
// checks it against Minecraft Java; this file runs the same scenarios in Node, so a regression in how the player is
// drawn fails here as well as on the page.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { playerScenarios, runPlayerShowcase, showcasePlayer, stepView, inspectorView, handItem, PLAYER_ACTIONS, HAND_ITEMS, ARMOUR_SETS } from '../src/playerShowcase.js';
import { ITEMS, BLOCKS } from '../src/blocks.js';

const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

test('the page exists, is a build input, and is opened from the Inspector picker', () => {
  assert.ok(existsSync(new URL('../player-inspector.html', import.meta.url)));
  const html = read('player-inspector.html');
  assert.match(html, /<script type="module" src="\/src\/playerInspector\.js"><\/script>/);
  assert.match(html, /<a class="back" href="\/">/, 'a way back to the game');
  for (const id of ['showcase', 'showcase-stop', 'showcase-status', 'showcase-results', 'action-buttons', 'main-hand', 'off-hand', 'armour', 'trim', 'follow', 'pitch', 'summary', 'badge', 'view', 'status']) assert.match(html, new RegExp(`id="${id}"`), id);
  // Every element the page script looks up is on the page.
  const script = read('src/playerInspector.js');
  for (const [, id] of script.matchAll(/\$\('([a-z-]+)'\)/g)) assert.match(html, new RegExp(`id="${id}"`), `the page has #${id}`);
  const vite = read('vite.config.js');
  assert.match(vite, /playerInspector: path\.resolve\('player-inspector\.html'\)/);
  assert.match(vite, /'player-inspector\.html'[,\]]/, 'in the dependency scan');
  assert.match(read('index.html'), /id="btn-pick-inspector-player">Player</);
  const main = read('src/main.js');
  assert.match(main, /const btnPickInspectorPlayer = document\.getElementById\('btn-pick-inspector-player'\);\s*if \(btnPickInspectorPlayer\) \{\s*btnPickInspectorPlayer\.addEventListener\('click', \(e\) => \{ e\.stopPropagation\(\); this\.openInspector\('player'\); \}\);/);
  assert.match(main, /if \(kind === 'player'\) return this\.openPlayerInspector\(\);/);
  assert.match(main, /openPlayerInspector\(\) \{\s*const url = '\/player-inspector\.html';/);
});

test('every behaviour in the showcase matches Minecraft Java on the game\'s own player', () => {
  const results = runPlayerShowcase();
  assert.ok(results.length >= 19, `${results.length} scenarios`);
  for (const r of results) assert.ok(r.ok, `${r.id}: ${r.title}\n${r.detail}`);
});

test('the showcase covers moving, the hands, armour, fire and dying -- walking, running, a shield, armour among them', () => {
  const scenarios = playerScenarios();
  const ids = scenarios.map((s) => s.id);
  assert.equal(new Set(ids).size, ids.length, 'ids are unique (the page finds results by id)');
  assert.deepEqual([...new Set(scenarios.map((s) => s.group))], ['Moving', 'Hands', 'Armour', 'Fire and dying', 'Shield', 'First person', 'Effects', 'How the player works', 'Survival, Hardcore and Creative', 'Placing blocks', 'Pausing', 'Health and hunger bars', 'Saved maps']);
  // What the request named: walk, run, holding a shield, wearing armour.
  for (const id of ['walk', 'sprint', 'shield-carry', 'shield-block', 'armour-sets']) assert.ok(ids.includes(id), id);
  for (const s of scenarios) {
    assert.ok(s.rule.length > 30, `${s.id} gives its rule`);
    assert.equal(typeof s.view, 'object', `${s.id} has a view to show`);
    for (const hand of [s.view.main, s.view.off]) if (hand) assert.ok(ITEMS[hand] || Number.isInteger(hand), `${s.id}: ${hand} is a game item`);
  }
});

test('the page\'s choices: each action, item and armour can be shown, and an action that needs an item gets one', () => {
  assert.equal(new Set(PLAYER_ACTIONS.map((a) => a.id)).size, PLAYER_ACTIONS.length);
  for (const item of HAND_ITEMS.slice(1)) assert.ok(item.block ? Number.isInteger(handItem(item.value)) : ITEMS[item.value], `${item.label} is a game item`);
  assert.equal(handItem(String(BLOCKS.TORCH)), BLOCKS.TORCH, 'a block by its number');
  assert.equal(handItem(''), null);
  assert.deepEqual(inspectorView({ action: 'block' }).view.off, 'shield');
  assert.deepEqual(inspectorView({ action: 'block', off: 'shield' }).given, [], 'a left-hand shield is enough');
  assert.equal(inspectorView({ action: 'bow', main: 'iron_sword' }).view.main, 'bow');
  assert.equal(inspectorView({ action: 'eat', main: 'apple' }).view.main, 'apple', 'food already in hand is eaten');
  assert.equal(inspectorView({ action: 'eat' }).view.main, 'cooked_beef');
  assert.deepEqual(inspectorView({ action: 'walk', armour: 'iron', trim: true }).view.trim, { pattern: 'coast', material: 'gold' });
  // Every action with every hand item and armour, a few steps each, on one player as the page has it.
  const player = showcasePlayer();
  for (const action of PLAYER_ACTIONS) for (const item of HAND_ITEMS) {
    const { view } = inspectorView({ action: action.id, main: item.value, off: 'shield', armour: ARMOUR_SETS[item.label.length % ARMOUR_SETS.length] });
    for (let i = 0; i < 4; i++) stepView(player, view, i / 30, 1 / 30);
    const p = player.model.position;
    assert.ok([p.x, p.y, p.z].every(Number.isFinite), `${action.id} with ${item.label}: the body is somewhere`);
  }
});
