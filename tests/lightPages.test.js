// The light pages, typed by hand: /inspector (inspector.html: the start screen's Inspector picker as seven links) and
// /mod (mod.html with src/modPage.js: the Mods window as a page). Each must open at once, without the game: these
// tests hold their imports to a few small modules, check every link and tile against the game's own, and drive the
// Mods page over a small fake page.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { lightPageRedirect, LIGHT_PAGES } from '../server/lightPages.js';
import { showMods, playUrl, tileElement } from '../src/modPage.js';
import { CURATED_DESIGNED_WORLDS } from '../src/mods/designedWorldList.js';
import { CURATED_DESIGNED_WORLDS as FROM_MAP_MANAGER, fetchDesignedWorlds } from '../src/mapManager.js';

const root = process.cwd();
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');

/** Every module a script loads by its static imports (what a browser fetches before the script runs). */
function staticGraph(entry) {
  const seen = new Map();
  const packages = new Set();
  const visit = (file) => {
    if (seen.has(file)) return;
    const source = fs.readFileSync(file, 'utf8');
    seen.set(file, source.length);
    const code = source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    for (const [, spec] of code.matchAll(/(?:^|[;\n}])\s*(?:import|export)\s*(?:[\w*{}\s,$]*from\s*)?['"]([^'"]+)['"]/g)) {
      if (!spec.startsWith('.') && !spec.startsWith('/')) { packages.add(spec); continue; }
      visit(path.resolve(spec.startsWith('/') ? root : path.dirname(file), spec.startsWith('/') ? `.${spec}` : spec));
    }
  };
  visit(path.resolve(root, entry));
  return { files: [...seen.keys()].map((f) => path.relative(root, f).replace(/\\/g, '/')), bytes: [...seen.values()].reduce((a, b) => a + b, 0), packages: [...packages] };
}

test('the pages are where the address bar finds them, in the dev server and in the build', () => {
  for (const page of ['inspector.html', 'mod.html']) assert.ok(fs.existsSync(path.join(root, page)), page);
  const vite = read('vite.config.js');
  assert.match(vite, /inspector: path\.resolve\('inspector\.html'\)/);
  assert.match(vite, /mod: path\.resolve\('mod\.html'\)/);
  assert.match(vite, /lightPagesPlugin\(\),/);
  // A trailing slash or a plural would fall back to the whole game: they are sent to the page.
  assert.equal(lightPageRedirect('/mods'), '/mod');
  assert.equal(lightPageRedirect('/mod/'), '/mod');
  assert.equal(lightPageRedirect('/Inspector/'), '/inspector');
  assert.equal(lightPageRedirect('/inspectors?x=1'), '/inspector?x=1');
  for (const url of ['/inspector', '/mod', '/', '/index.html', '/modding', '/src/mods/x.js', '/api/designed-worlds']) assert.equal(lightPageRedirect(url), null, url);
  assert.deepEqual(Object.keys(LIGHT_PAGES), ['/inspector', '/mod']);
});

test('/inspector: eight links, the in-game picker\'s eight choices to the pages the game opens, and no script', () => {
  const html = read('inspector.html');
  assert.doesNotMatch(html, /<script/i, 'nothing to run: the page is its links');
  assert.doesNotMatch(html, /<link[^>]+stylesheet/i, 'its look is inline: one request');
  const links = [...html.matchAll(/<a class="mc-btn" id="inspector-(\w+)" href="([^"]+)">(\w+)<span class="note">([^<]+)<\/span><\/a>/g)]
    .map(([, id, href, name, note]) => ({ id, href, name, note }));
  const index = read('index.html');
  const picker = [...index.matchAll(/id="btn-pick-inspector-(\w+)">(\w+)<span class="inspector-picker-note">([^<]+)<\/span>/g)].map(([, id, name, note]) => ({ id, name, note }));
  assert.equal(picker.length, 8);
  assert.deepEqual(links.map(({ id, name, note }) => ({ id, name, note })), picker, 'the same choices, names and notes as the picker');
  // Each goes where the game's own opener goes (main.js openInspector), with nothing to carry over.
  const main = read('src/main.js');
  const opened = {
    structure: /`\/structure-inspector\.html\?\$\{query\}` : '\/structure-inspector\.html'/,
    item: /kind === 'block' \? '\/block-debug\.html' : '\/item-debug\.html'/,
    block: /kind === 'block' \? '\/block-debug\.html' : '\/item-debug\.html'/,
    mob: /: '\/mob-debug\.html';/,
    biome: /: '\/biome-inspector\.html';/,
    weather: /: '\/weather-inspector\.html';/,
    player: /const url = '\/player-inspector\.html';/,
    dash: /const url = '\/voxel-dash-inspector\.html';/,
  };
  for (const { id, href } of links) {
    assert.match(main, opened[id], `${id}: main.js opens ${href}`);
    assert.ok(main.includes(`'${href}'`) || main.includes(`\`${href}`), `${id}: ${href} is the opener's page`);
    assert.ok(fs.existsSync(path.join(root, href.slice(1))), `${href} exists`);
  }
  assert.match(html, /<a class="mc-btn back" href="\/">/, 'and a way back to the game');
});

test('/mod and /inspector load a few small modules, never the game', () => {
  const mod = staticGraph('src/modPage.js');
  assert.deepEqual(mod.packages, [], 'no packages (no three.js)');
  assert.ok(mod.files.length <= 10, `${mod.files.length} modules: ${mod.files.join(', ')}`);
  assert.ok(mod.bytes < 80_000, `${mod.bytes} bytes`);
  for (const heavy of ['src/main.js', 'src/ui.js', 'src/mapManager.js', 'src/world.js']) assert.ok(!mod.files.includes(heavy), `not ${heavy}`);
  const game = staticGraph('src/main.js');
  assert.ok(game.files.length > 20 * mod.files.length, `the game is ${game.files.length} modules, the page ${mod.files.length}`);
  // Its only stylesheet is the tiles' own, not the game's.
  const html = read('mod.html');
  assert.deepEqual([...html.matchAll(/<link rel="stylesheet" href="([^"]+)">/g)].map((m) => m[1]), ['/src/modsArcade.css']);
  assert.deepEqual([...html.matchAll(/<script[^>]*src="([^"]+)"/g)].map((m) => m[1]), ['/src/modPage.js']);
});

test('the Mods window and the Mods page share one look and one list of mods', () => {
  // The tiles' rules moved out of style.css into modsArcade.css, linked right after it where they used to end it.
  const index = read('index.html');
  assert.match(index, /<link rel="stylesheet" href="\/src\/style\.css">\s*<link rel="stylesheet" href="\/src\/modsArcade\.css">/);
  const arcade = read('src/modsArcade.css');
  for (const rule of ['.mods-arcade-bar {', '.mod-tile-btn {', '.mod-tile-art {', '.mod-tile-name {', '#designed-worlds-modal.mods-arcade,\r\nbody.mods-arcade {']) assert.ok(arcade.includes(rule), rule);
  assert.ok(!read('src/style.css').includes('.mod-tile-btn'), 'only one copy');
  assert.equal(FROM_MAP_MANAGER, CURATED_DESIGNED_WORLDS, 'mapManager.js hands on the same list');
  assert.equal(typeof fetchDesignedWorlds, 'function');
  // Every id the page script looks up is on the page.
  const html = read('mod.html');
  for (const [, id] of read('src/modPage.js').matchAll(/getElementById\('([^']+)'\)/g)) assert.match(html, new RegExp(`id="${id}"`), id);
});

/** Just enough of a page for modPage.js. */
class El {
  constructor(tag) { this.tagName = tag.toUpperCase(); this.children = []; this.parent = null; this.className = ''; this.dataset = {}; this.hidden = false; this.text = ''; this.listeners = {}; this.value = ''; }
  append(...nodes) { for (const n of nodes) this.appendChild(n); }
  appendChild(n) { n.remove(); n.parent = this; this.children.push(n); return n; }
  replaceChildren(...nodes) { for (const c of this.children) c.parent = null; this.children = []; this.append(...nodes); }
  remove() { if (this.parent) { this.parent.children = this.parent.children.filter((c) => c !== this); this.parent = null; } }
  set textContent(t) { this.children = []; this.text = String(t); }
  get textContent() { return this.text + this.children.map((c) => c.textContent).join(''); }
  addEventListener(type, fn) { this.listeners[type] = fn; }
  *walk() { for (const c of this.children) { yield c; yield* c.walk(); } }
}
function fakePage() {
  const els = { 'mod-list': new El('div'), 'mod-count': new El('span'), 'mod-search': new El('input') };
  return { createElement: (tag) => new El(tag), getElementById: (id) => els[id] ?? null, els };
}
function withFetch(t, fetchImpl) {
  const previous = globalThis.fetch;
  globalThis.fetch = fetchImpl;
  t.after(() => { globalThis.fetch = previous; });
}
const tilesOn = (list) => list.children.filter((c) => c.className.startsWith('mod-tile'));

test('/mod shows a tile per mod -- its picture, its name under it -- each a link that opens the game on that mod', async (t) => {
  const worlds = [
    { name: 'Blocky Snake', filename: 'Blocky_Snake.json', modId: 'blocky_snake', description: 'Snake in a walled grass arena.' },
    { name: 'Bed Wars', filename: 'BedWars.json', modId: 'bedwars', description: 'Protect your bed.' },
    { name: 'My & Map', filename: 'My & Map.json' },
  ];
  withFetch(t, async (url) => (url === '/api/designed-worlds' ? { ok: true, json: async () => ({ worlds }) } : { ok: false }));
  const page = fakePage();
  const { tiles } = await showMods(page);
  assert.equal(tiles.length, 3);
  assert.equal(page.els['mod-count'].textContent, '3 mods');
  const shown = tilesOn(page.els['mod-list']);
  assert.deepEqual(shown.map((el) => [...el.walk()].find((c) => c.tagName === 'A').href), ['/?mod=Blocky_Snake.json', '/?mod=BedWars.json', '/?mod=My%20%26%20Map.json']);
  const [snake] = shown;
  const link = [...snake.walk()].find((c) => c.tagName === 'A');
  assert.equal(link.title, 'Snake in a walled grass arena.');
  assert.equal(link.children[0].className, 'mod-tile-art', 'the picture first');
  assert.match(link.children[0].children[0].src, /\.svg$|^data:image\/svg/, 'its logo');
  assert.equal(link.children[1].textContent, 'Blocky Snake', 'its name under it');
  assert.ok(snake.className.includes('mod-tile-big'), 'the first tile is drawn big, as in the window');
  // The search box keeps the tiles that match, and says when none does.
  const search = page.els['mod-search'];
  search.value = 'bed';
  search.listeners.input();
  assert.deepEqual(shown.map((el) => el.hidden), [true, false, true]);
  search.value = 'zebra';
  search.listeners.input();
  assert.match(page.els['mod-list'].textContent, /No mod matches "zebra"/);
  search.value = '';
  search.listeners.input();
  assert.ok(!page.els['mod-list'].textContent.includes('No mod matches'));
  assert.deepEqual(shown.map((el) => el.hidden), [false, false, false]);
});

test('/mod with no server shows the built-in mods; an empty list or a failure says so', async (t) => {
  withFetch(t, async () => { throw new Error('offline'); });
  const offline = fakePage();
  const { tiles } = await showMods(offline);
  assert.equal(tiles.length, CURATED_DESIGNED_WORLDS.length);
  assert.ok(tiles.length >= 4 && tiles.every((tile) => tile.hasLogo), 'the built-in mods, each with its picture');
  const real = CURATED_DESIGNED_WORLDS.splice(0);
  t.after(() => CURATED_DESIGNED_WORLDS.push(...real));
  const empty = fakePage();
  await showMods(empty);
  assert.match(empty.els['mod-list'].textContent, /No mods available/);
  assert.equal(empty.els['mod-count'].textContent, '0 mods');
  assert.equal(playUrl({ filename: 'a b.json' }), '/?mod=a%20b.json');
  assert.equal(tileElement(fakePage(), { filename: 'x.json', name: 'X', logoUrl: 'x.svg', big: false }).className, 'mod-tile');
});
