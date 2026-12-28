// `npm run play <mod>` (server/playMod.js): the name typed finds the mod, a build is used again until a file it was
// made from changes, and the server answers as the dev server does.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { build, preview } from 'vite';
import { PAGES, buildGame, findMods, modPath, readBuild, serveGame, staleReason } from '../server/playMod.js';
import { loadModTable } from '../src/mods/manifestFile.js';

const { mods } = loadModTable();
const ids = (query) => findMods(mods, query).map((mod) => mod.id);

test('a mod is found by the words a person types', () => {
  for (const name of ['tournament', 'world tournament', 'World Tournament', 'dragonball-tournament', 'dragonball_tournament']) {
    assert.deepEqual(ids(name), ['dragonball_tournament'], name);
  }
  assert.deepEqual(ids('skywars'), ids('sky wars'));
  assert.equal(ids('skywars').length, 1);
  assert.deepEqual(ids('no such mod'), []);
  assert.deepEqual(ids(''), []);
  assert.ok(ids('blocky').length > 1, 'several mods: the command lists them');
  assert.equal(modPath(findMods(mods, 'tournament')[0]), '/?mod=World_Martial_Arts_Tournament.json');
});

test('every page the Inspector buttons and links open is built', () => {
  const pages = ['src/main.js', 'inspector.html'].flatMap((file) =>
    [...fs.readFileSync(file, 'utf8').matchAll(/['"`]\/([a-z-]+(?:-inspector|-debug)\.html)/g)].map((match) => match[1]));
  assert.equal(new Set(pages).size, 7, 'the seven Inspectors');
  for (const page of new Set(pages)) assert.ok(PAGES.includes(page), `${page} would open the title screen instead`);
});

test('the Movies button and the films\' 3D previews open built pages', () => {
  assert.match(fs.readFileSync('index.html', 'utf8'), /id="start-movies" href="\.\/movies\.html"/);
  assert.ok(PAGES.includes('movies.html'));
  const previews = [...fs.readFileSync('src/cinema/movieCatalog.js', 'utf8').matchAll(/preview: `\$\{base\}([\w-]+\.html)`/g)].map((match) => match[1]);
  assert.ok(previews.length >= 3);
  for (const page of previews) assert.ok(PAGES.includes(page), page);
});

/** A small project shaped like the game: its pages, a script, a worker, a mod and a public file. */
function project(t) {
  const root = fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()), 'play-mod-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true, maxRetries: 5 }));
  const write = (file, text) => { fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true }); fs.writeFileSync(path.join(root, file), text); };
  for (const page of PAGES) write(page, `<!DOCTYPE html><title>${page}</title>`);
  write('index.html', '<!DOCTYPE html><title>game</title><script type="module" src="/src/main.js"></script>');
  write('mod.html', '<!DOCTYPE html><title>mods page</title>');
  write('src/main.js', "import { a } from './a.js'; console.log(a); new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });");
  write('src/a.js', "export const a = 'first';");
  write('src/worker.js', "import { w } from './onlyInWorker.js'; postMessage(w);");
  write('src/onlyInWorker.js', 'export const w = 1;');
  write('src/unused.js', 'export const u = 1;');
  write('src/mods/one/mod.json', '{}');
  write('public/assets/stone.json', '{"stone":true}');
  return { root, write, cache: path.join(root, 'node_modules', '.cache', 'play-mod') };
}

test('a build is used again until something it was made from changes', async (t) => {
  const { root, write, cache } = project(t);
  const reason = () => staleReason(root, readBuild(cache));
  assert.equal(reason(), 'first run');
  await buildGame({ root, cache, build });
  assert.equal(reason(), null);

  write('src/unused.js', 'export const u = 2;');
  assert.equal(reason(), null, 'a file the game does not use');
  write('src/a.js', "export const a = 'first';");
  fs.utimesSync(path.join(root, 'src/a.js'), new Date(), new Date(Date.now() + 5000));
  assert.equal(reason(), null, 'saved again with the same content');
  write('src/onlyInWorker.js', 'export const w = 2;');
  assert.equal(reason(), 'src/onlyInWorker.js changed', 'a file only the worker uses');
  write('src/onlyInWorker.js', 'export const w = 1;');
  write('src/mods/two/mod.json', '{}');
  assert.equal(reason(), 'src/mods/two/mod.json is new');
  fs.rmSync(path.join(root, 'src/mods/two'), { recursive: true });

  write('src/a.js', "export const a = ;");
  const before = readBuild(cache).dir;
  await assert.rejects(buildGame({ root, cache, build }));
  assert.equal(readBuild(cache).dir, before, 'a build that fails leaves the last one in place');
  assert.equal(reason(), 'src/a.js changed');
});

test('the server gives the bundle, the public files and the dev server\'s own answers', async (t) => {
  const { root, cache } = project(t);
  const { dir } = await buildGame({ root, cache, build });
  const api = { name: 'api', configureServer(server) { server.middlewares.use('/api/hello', (req, res) => res.end('hello')); } };
  const watcher = { name: 'project-watcher', configureServer() { throw new Error('follows edits: not for this server'); } };
  const server = await serveGame({ root, dir, preview, plugins: [watcher, api], port: 4390, host: '127.0.0.1' });
  t.after(() => new Promise((resolve) => { server.httpServer.close(resolve); server.httpServer.closeAllConnections(); }));
  const get = (url, headers) => fetch(`http://127.0.0.1:${server.httpServer.address().port}${url}`, { headers });
  const game = await (await get('/?mod=One.json')).text();
  const script = game.match(/src="(\/_play\/[^"]+\.js)"/)?.[1];
  assert.ok(script, game);
  assert.match(await (await get(script)).text(), /first/);
  assert.match(await (await get('/mod')).text(), /mods page/);
  assert.match(await (await get('/mob-debug.html?mob=villager')).text(), /<title>mob-debug\.html/, 'an Inspector, not the title screen');
  assert.equal(await (await get('/api/hello')).text(), 'hello');
  const stone = await get('/assets/stone.json');
  assert.deepEqual(await stone.json(), { stone: true });
  assert.equal((await get('/assets/stone.json', { 'if-none-match': stone.headers.get('etag') })).status, 304);
});
