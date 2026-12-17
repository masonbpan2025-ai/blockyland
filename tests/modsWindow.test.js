// The Mods window, driven through UIManager's own methods over a small fake DOM: what a player sees when it opens
// (a tile per mod: its picture, its name under it), what a click on a tile does, the search box, and the cases
// where the list cannot be had. The tile logic itself is in tests/modsGallery.test.js.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { UIManager } from '../src/ui.js';
import { discoverMods } from '../src/mods/loader.js';
import { CURATED_DESIGNED_WORLDS } from '../src/mapManager.js';

/** Just enough of an element for the Mods window. */
class FakeElement {
  constructor(tag = 'div', id = '') {
    this.tagName = tag.toUpperCase();
    this.id = id;
    this.children = [];
    this.parent = null;
    this.className = '';
    this.dataset = {};
    this.attributes = {};
    this.style = {};
    this.hidden = false;
    this.disabled = false;
    this.value = '';
    this.ownText = '';
    this.html = '';
  }
  get classList() {
    const names = () => this.className.split(/\s+/).filter(Boolean);
    return {
      add: (...c) => { this.className = [...new Set([...names(), ...c])].join(' '); },
      remove: (...c) => { this.className = names().filter(n => !c.includes(n)).join(' '); },
      contains: c => names().includes(c),
    };
  }
  append(...nodes) { for (const n of nodes) this.appendChild(n); }
  appendChild(node) { node.remove(); node.parent = this; this.children.push(node); return node; }
  remove() { if (this.parent) { this.parent.children = this.parent.children.filter(c => c !== this); this.parent = null; } }
  setAttribute(k, v) { this.attributes[k] = String(v); }
  set innerHTML(html) { for (const c of this.children) c.parent = null; this.children = []; this.ownText = ''; this.html = String(html); }
  get innerHTML() { return this.html; }
  set textContent(text) { for (const c of this.children) c.parent = null; this.children = []; this.html = ''; this.ownText = String(text); }
  get textContent() { return this.ownText + this.html.replace(/<[^>]*>/g, ' ') + this.children.map(c => c.textContent).join(''); }
  /** Every descendant, depth first. */
  *walk() { for (const c of this.children) { yield c; yield* c.walk(); } }
  find(test) { for (const el of this.walk()) if (test(el)) return el; return null; }
  byClass(name) { return [...this.walk()].filter(el => el.classList.contains(name)); }
}

const { mods } = discoverMods();
const SERVER_WORLDS = [
  { name: 'Blocky Snake', filename: 'Blocky_Snake.json', modId: 'blocky_snake', mechanism: 'blocky_snake', description: 'Snake in a walled grass arena.' },
  { name: 'Mining Simulator', filename: 'Mining_Simulator.json', modId: 'mining_simulator', mechanism: 'mining_simulator', description: 'Dig ores and sell them for coins.' },
  { name: 'SkyWars', filename: 'SkyWars.json', modId: 'skywars', mechanism: 'skywars', description: 'Islands floating in the void.' },
  { name: 'Bed Wars', filename: 'BedWars.json', modId: 'bedwars', mechanism: 'bedwars', description: 'Protect your bed.' },
];

/** A UIManager with only the Mods window wired, a fake document and a fake server. */
function setup(t, { worlds = SERVER_WORLDS, serverUp = true, load = async () => {} } = {}) {
  const previous = { document: globalThis.document, fetch: globalThis.fetch };
  globalThis.document = { createElement: tag => new FakeElement(tag), activeElement: null, exitPointerLock() {} };
  globalThis.fetch = async url => {
    if (!serverUp) throw new Error('offline');
    if (url === '/api/designed-worlds') return { ok: true, json: async () => ({ worlds }) };
    return { ok: false, json: async () => ({}) };
  };
  t.after(() => { globalThis.document = previous.document; globalThis.fetch = previous.fetch; });
  t.mock.timers.enable({ apis: ['setTimeout'] });

  const calls = { loads: [], closed: 0, pointerLock: 0, pops: 0 };
  const ui = Object.assign(Object.create(UIManager.prototype), {
    game: { worldGenerated: false },
    startOverlay: new FakeElement('div', 'start-overlay'),
    designedWorldsModal: new FakeElement('div', 'designed-worlds-modal'),
    mapDesignedList: new FakeElement('div', 'map-designed-list'),
    mapDesignedCount: new FakeElement('span', 'map-designed-count'),
    mapDesignedFeedback: new FakeElement('div', 'map-designed-feedback'),
    modsSearchInput: new FakeElement('input', 'mods-search'),
    btnCloseDesignedModal: new FakeElement('button', 'btn-close-designed-modal'),
    closeAllModals() { calls.closed++; },
    requestGamePointerLock() { calls.pointerLock++; },
    playPopSound() { calls.pops++; },
    async runWorldLoad(work, label) { calls.loads.push(label); return load(work); },
  });
  ui.designedWorldsModal.classList.add('hidden');
  return { ui, calls };
}

/** The tiles as a player reads them. */
function tilesOf(ui) {
  return ui.mapDesignedList.children.filter(el => el.classList.contains('mod-tile')).map(el => {
    const button = el.find(c => c.tagName === 'BUTTON');
    const img = el.find(c => c.tagName === 'IMG');
    const name = el.byClass('mod-tile-name')[0];
    return { el, button, img, name: name?.textContent, big: el.classList.contains('mod-tile-big'), shown: !el.hidden };
  });
}

test('opening the Mods window shows a tile per mod: its picture, and its name right below it', async t => {
  const { ui } = setup(t);
  ui.modsSearchInput.value = 'left over from last time';
  ui.openDesignedWorldsModal();
  assert.equal(ui.designedWorldsModal.classList.contains('hidden'), false, 'the window is open');
  assert.equal(ui.modsSearchInput.value, '', 'the search box starts empty');
  await ui.refreshDesignedWorldsList();

  const tiles = tilesOf(ui);
  assert.deepEqual(tiles.map(t => t.name), SERVER_WORLDS.map(w => w.name));
  assert.equal(ui.mapDesignedCount.textContent, '4 mods');
  for (const [i, tile] of tiles.entries()) {
    const mod = mods.find(m => m.id === SERVER_WORLDS[i].modId);
    // the picture comes first in the button, then the name: the name is below the logo
    const art = tile.button.children[0], label = tile.button.children[1];
    assert.ok(art.classList.contains('mod-tile-art') && label.classList.contains('mod-tile-name'), `${tile.name}: picture, then name`);
    assert.equal(tile.img.parent, art);
    assert.equal(tile.img.src, mod.logoUrl, `${tile.name} shows its own logo`);
    assert.equal(tile.img.alt, '', 'the picture is decoration: the name under it is the label');
    assert.equal(tile.button.title, SERVER_WORLDS[i].description, 'hovering shows what the mod is');
    assert.equal(tile.el.dataset.filename, SERVER_WORLDS[i].filename);
  }
  assert.deepEqual(tiles.map(t => t.big), [true, false, false, false], 'the first tile is the big one');
});

test('a click on a tile loads that mod, shows a spinner meanwhile, and goes into the game', async t => {
  let finish;
  const { ui, calls } = setup(t, { load: () => new Promise(resolve => { finish = resolve; }) });
  await ui.refreshDesignedWorldsList();
  const [snake, mining] = tilesOf(ui);

  const loading = mining.button.onclick();
  assert.deepEqual(calls.loads, ['Loading Mod']);
  assert.ok(mining.el.classList.contains('mod-tile-loading'));
  assert.equal(mining.button.disabled, true);
  assert.equal(mining.el.byClass('mod-tile-spinner').length, 1, 'a spinner over the picture');
  assert.ok(ui.mapDesignedList.classList.contains('mods-arcade-busy'));
  // a second click, on another tile, while the first loads does nothing
  await snake.button.onclick();
  assert.deepEqual(calls.loads, ['Loading Mod'], 'only one load at a time');

  finish();
  await loading;
  assert.equal(calls.closed, 1, 'the window closes');
  assert.equal(calls.pointerLock, 1, 'the game takes the mouse');
  assert.equal(calls.pops, 1);
  assert.equal(ui.startOverlay.style.display, 'none');
  assert.equal(mining.el.byClass('mod-tile-spinner').length, 0);
  assert.equal(mining.button.disabled, false);
  assert.equal(ui.mapDesignedList.classList.contains('mods-arcade-busy'), false);
  assert.match(ui.mapDesignedFeedback.textContent, /Mod "Mining Simulator" loaded!/);
});

test('each tile loads its own map file', async t => {
  const seen = [];
  const { ui } = setup(t, { load: async work => { seen.push(work); } });
  await ui.refreshDesignedWorldsList();
  // the work handed to the loader is the mod's own map: run it against a loader that records the file asked for
  const asked = [];
  globalThis.fetch = async url => { asked.push(url); return { ok: false, json: async () => ({}) }; };
  for (const tile of tilesOf(ui)) await tile.button.onclick();
  for (const work of seen) await work(() => {}).catch(() => {});
  assert.deepEqual(asked.filter(u => u.startsWith('/api/designed-worlds/')),
    SERVER_WORLDS.map(w => `/api/designed-worlds/${encodeURIComponent(w.filename)}`));
});

test('a mod that fails to load says so, and its tile can be clicked again', async t => {
  const { ui, calls } = setup(t, { load: async () => { throw new Error('map is broken'); } });
  await ui.refreshDesignedWorldsList();
  const [, , sky] = tilesOf(ui);
  await sky.button.onclick();
  assert.equal(calls.closed, 0, 'the window stays open');
  assert.equal(calls.pointerLock, 0);
  assert.match(ui.mapDesignedFeedback.textContent, /Load failed: map is broken/);
  assert.ok(ui.mapDesignedFeedback.classList.contains('error'));
  assert.equal(ui.mapDesignedFeedback.classList.contains('hidden'), false);
  assert.equal(sky.button.disabled, false);
  assert.equal(sky.el.classList.contains('mod-tile-loading'), false);
  assert.equal(sky.el.byClass('mod-tile-spinner').length, 0);
  await sky.button.onclick();
  assert.equal(calls.loads.length, 2, 'a second try is allowed');
  t.mock.timers.tick(5600);
  assert.ok(ui.mapDesignedFeedback.classList.contains('hidden'), 'the message goes away by itself');
});

test('the search box keeps the tiles that match and says when none does', async t => {
  const { ui } = setup(t);
  await ui.refreshDesignedWorldsList();
  const shown = () => tilesOf(ui).filter(t => t.shown).map(t => t.name);

  ui.modsSearchInput.value = 'sky';
  ui.filterDesignedWorldTiles();
  assert.deepEqual(shown(), ['SkyWars']);

  ui.modsSearchInput.value = 'COINS';
  ui.filterDesignedWorldTiles();
  assert.deepEqual(shown(), ['Mining Simulator'], 'the description counts, in any case');

  ui.modsSearchInput.value = 'zzz';
  ui.filterDesignedWorldTiles();
  assert.deepEqual(shown(), []);
  assert.match(ui.mapDesignedList.textContent, /No mod matches "zzz"/);
  ui.filterDesignedWorldTiles();
  assert.equal(ui.mapDesignedList.byClass('mods-arcade-empty').length, 1, 'one message, not one per keystroke');

  ui.modsSearchInput.value = '';
  ui.filterDesignedWorldTiles();
  assert.equal(shown().length, SERVER_WORLDS.length);
  assert.doesNotMatch(ui.mapDesignedList.textContent, /No mod matches/);
});

test('reopening the window rebuilds the tiles once, without the old search', async t => {
  const { ui } = setup(t);
  await ui.refreshDesignedWorldsList();
  ui.modsSearchInput.value = 'zzz';
  ui.filterDesignedWorldTiles();
  ui.openDesignedWorldsModal();
  await ui.refreshDesignedWorldsList();
  assert.equal(tilesOf(ui).length, SERVER_WORLDS.length);
  assert.ok(tilesOf(ui).every(t => t.shown));
  assert.doesNotMatch(ui.mapDesignedList.textContent, /No mod matches/);
});

test('with no server, the built-in mods are still shown, each with its picture', async t => {
  const { ui } = setup(t, { serverUp: false });
  await ui.refreshDesignedWorldsList();
  const tiles = tilesOf(ui);
  assert.equal(tiles.length, CURATED_DESIGNED_WORLDS.length);
  for (const tile of tiles) assert.ok(tile.img.src && tile.name.trim(), `${tile.name} has a picture and a name`);
  assert.equal(new Set(tiles.map(t => t.img.src)).size, tiles.length, 'no two tiles share a picture');
});

test('an empty mods folder says so instead of showing an empty page', async t => {
  // the server answers with no worlds: the static list is the fallback, so make both empty
  const { ui } = setup(t, { worlds: [] });
  const real = CURATED_DESIGNED_WORLDS.splice(0);
  t.after(() => CURATED_DESIGNED_WORLDS.push(...real));
  await ui.refreshDesignedWorldsList();
  assert.equal(tilesOf(ui).length, 0);
  assert.match(ui.mapDesignedList.textContent, /No mods available/);
});

test('the window has the pieces the code looks up, and a mod tile is a button that holds its name', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const start = html.indexOf('id="designed-worlds-modal"');
  const section = html.slice(start, html.indexOf('id="map-modal"'));
  for (const id of ['map-designed-list', 'map-designed-count', 'map-designed-feedback', 'mods-search', 'btn-close-designed-modal']) {
    assert.ok(section.includes(`id="${id}"`), `the Mods window has #${id}`);
  }
  assert.match(section, /class="game-modal mods-arcade hidden"/, 'the window starts closed');
});

test('a link from the Mods page (/?mod=<map file>) loads that mod as soon as the game is ready', async t => {
  const seen = [];
  const { ui, calls } = setup(t, { load: async work => { seen.push(work); } });
  assert.equal(await ui.playModFromLink('Mining_Simulator.json'), true);
  assert.deepEqual(calls.loads, ['Loading Mod']);
  const asked = [];
  globalThis.fetch = async url => { asked.push(url); return { ok: false, json: async () => ({}) }; };
  await seen[0](() => {}).catch(() => {});
  assert.equal(asked[0], '/api/designed-worlds/Mining_Simulator.json', 'its own map file');
  assert.equal(calls.closed, 1);
  assert.equal(calls.pointerLock, 1, 'the game takes the mouse');
  assert.equal(ui.startOverlay.style.display, 'none', 'into the game, past the start screen');
  // main.js hands the link over after binding its events, beside a shared-world link (?join=).
  const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
  assert.match(main, /const modFromLink = typeof window !== 'undefined' \? new URLSearchParams\(window\.location\.search\)\.get\('mod'\) : null;\s*if \(modFromLink\) this\.ui\?\.playModFromLink\?\.\(modFromLink\);/);
  assert.ok(main.indexOf('this.bindEvents();') < main.indexOf('const modFromLink'), 'after the events are bound');
});

test('a link to a mod that cannot be loaded opens the Mods window and says why', async t => {
  const { ui, calls } = setup(t, { load: async () => { throw new Error('Designed world not found'); } });
  assert.equal(await ui.playModFromLink('Nope.json'), false);
  assert.equal(ui.designedWorldsModal.classList.contains('hidden'), false, 'the Mods window opens, to pick another');
  assert.match(ui.mapDesignedFeedback.textContent, /Could not load the mod "Nope\.json": Designed world not found/);
  assert.ok(ui.mapDesignedFeedback.classList.contains('error'));
  assert.equal(calls.pointerLock, 0);
  assert.equal(await ui.playModFromLink(''), false, 'an empty ?mod= does nothing');
  assert.equal(calls.loads.length, 1);
});
