// The Mods window shows every mod as a tile: its picture, its name under it. A mod's picture is the logo its
// mod.json names; one without a logo gets a picture drawn from its name.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { discoverMods } from '../src/mods/loader.js';
import { normaliseManifest } from '../src/mods/registry.js';
import { CURATED_DESIGNED_WORLDS } from '../src/mapManager.js';
import { galleryTiles, fallbackLogo, initialsOf, tileMatches, modForWorld } from '../src/modsGallery.js';

const { mods } = discoverMods();

// The mods that were given a picture. A new mod may come without one (it gets a drawn tile), so this is a list.
const WITH_LOGOS = ['bedwars', 'blocky_breaker', 'blocky_snake', 'dragonball_tournament', 'mining_simulator', 'rescue_adventure', 'skywars', 'voxel_dash'];

test('the built-in mods have a logo picture each, of their own, small enough to load with the window', () => {
  for (const id of WITH_LOGOS) assert.ok(mods.some(m => m.id === id), `${id} is not in the catalog`);
  const seen = new Set();
  for (const mod of mods.filter(m => WITH_LOGOS.includes(m.id) || m.logo)) {
    assert.ok(mod.logo, `${mod.id} names no logo in its mod.json`);
    assert.ok(mod.logoUrl, `${mod.id} has no logoUrl in the catalog (run npm run mods:generate)`);
    const file = fileURLToPath(mod.logoUrl);
    assert.ok(file.replace(/\\/g, '/').endsWith(`${mod.directory.replace(/^src\//, '')}/${mod.logo}`), `${mod.id}: ${file}`);
    const bytes = statSync(file).size;
    assert.ok(bytes > 1000 && bytes < 400 * 1024, `${mod.id}'s logo is ${bytes} bytes`);
    const svg = readFileSync(file, 'utf8');
    assert.match(svg, /^<svg [^>]*viewBox="0 0 200 200"/, `${mod.id}'s logo is a square SVG`);
    assert.ok(!seen.has(svg), `${mod.id}'s logo is a copy of another mod's`);
    seen.add(svg);
  }
});

test('a mod.json logo must be a picture inside the mod', () => {
  const base = { id: 'parkour', name: 'Parkour' };
  assert.equal(normaliseManifest({ ...base, logo: 'logo.svg' }).manifest.logo, 'logo.svg');
  assert.equal(normaliseManifest({ ...base, logo: './art/logo.png' }).ok, true);
  assert.equal(normaliseManifest(base).manifest.logo, null);
  for (const logo of ['../other/logo.svg', 'logo.exe', 'https://example.com/logo.svg', 42]) {
    assert.equal(normaliseManifest({ ...base, logo }).ok, false, `accepted ${logo}`);
  }
});

test('each world the server lists gets its mod\'s name and logo, the first tile drawn big', () => {
  const worlds = [
    { name: 'Blocky Snake', filename: 'Blocky_Snake.json', modId: 'blocky_snake', mechanism: 'blocky_snake' },
    { name: 'Bed Wars', filename: 'BedWars.json', modId: 'bedwars', mechanism: 'bedwars' },
  ];
  const tiles = galleryTiles(worlds, mods);
  assert.deepEqual(tiles.map(t => t.name), ['Blocky Snake', 'Bed Wars']);
  assert.deepEqual(tiles.map(t => t.big), [true, false]);
  assert.equal(tiles[0].logoUrl, mods.find(m => m.id === 'blocky_snake').logoUrl);
  assert.equal(tiles[1].logoUrl, mods.find(m => m.id === 'bedwars').logoUrl);
  assert.ok(tiles.every(t => t.hasLogo));
});

test('the static fallback list (no server) finds every mod\'s logo by its map', () => {
  const tiles = galleryTiles(CURATED_DESIGNED_WORLDS, mods);
  assert.equal(tiles.length, CURATED_DESIGNED_WORLDS.length);
  CURATED_DESIGNED_WORLDS.forEach((world, i) => {
    const mod = modForWorld(world, mods);
    assert.equal(tiles[i].hasLogo, Boolean(mod?.logoUrl), `${tiles[i].name}`);
    if (WITH_LOGOS.includes(mod?.id)) assert.equal(tiles[i].logoUrl, mod.logoUrl, `${tiles[i].name} shows another picture`);
    assert.ok(tiles[i].name.trim(), 'a tile has no name');
  });
  assert.equal(new Set(tiles.map(t => t.logoUrl)).size, tiles.length, 'two tiles share a picture');
  // one tile in nine is big: in a long list they are spread out, not side by side
  const many = galleryTiles(Array.from({ length: 20 }, (_, i) => ({ name: `World ${i}`, filename: `w${i}.json` })), mods);
  assert.deepEqual(many.flatMap((t, i) => (t.big ? [i] : [])), [0, 9, 18]);
});

test('a world no mod claims still gets a tile, with a picture drawn from its name', () => {
  const [tile] = galleryTiles([{ name: 'Lava Parkour', filename: 'Lava_Parkour.json', mechanism: 'nobody' }], mods);
  assert.equal(modForWorld({ filename: 'Lava_Parkour.json', mechanism: 'nobody' }, mods), null);
  assert.equal(tile.hasLogo, false);
  assert.match(tile.logoUrl, /^data:image\/svg\+xml/);
  assert.ok(decodeURIComponent(tile.logoUrl).includes('>LP<'), 'the drawn picture carries the initials');
  assert.equal(fallbackLogo('Lava Parkour'), tile.logoUrl, 'the same name always draws the same picture');
  assert.notEqual(fallbackLogo('Lava Parkour'), fallbackLogo('Ice Parkour'));
  assert.equal(initialsOf('Voxel Dash • Eleven Biomes'), 'VD');
  assert.equal(initialsOf('<b>&'), 'B');
  assert.ok(!decodeURIComponent(fallbackLogo('<script>')).includes('<script>'), 'a name is escaped in the picture');
  // a world with only a file name is named after it
  assert.equal(galleryTiles([{ filename: 'Sky_Race.json' }], mods)[0].name, 'Sky_Race');
});

test('the search box matches every typed word in a tile\'s name or description', () => {
  const tile = { name: 'Mining Simulator', description: 'Dig ores and sell them for coins.' };
  assert.equal(tileMatches(tile, ''), true);
  assert.equal(tileMatches(tile, '  '), true);
  assert.equal(tileMatches(tile, 'mining'), true);
  assert.equal(tileMatches(tile, 'SIM coins'), true);
  assert.equal(tileMatches(tile, 'mining bedwars'), false);
});
