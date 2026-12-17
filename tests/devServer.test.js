// The dev server (`npm run dev`) starts at once and keeps up with edits: one recursive watch over the project
// (server/projectWatcher.js) in place of Vite's per-file watcher, which on Windows held the server up for minutes over
// the films' 155,000 Theater-bundle files. These tests drive a real Vite server, in a folder of its own, with the plugin.
import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createServer } from 'vite';
import { projectWatcherPlugin, isUnwatched } from '../server/projectWatcher.js';

test('the watcher leaves alone Theater bundles, tools\' dot-folders, the build and run output -- and nothing else', () => {
  for (const ignored of [
    'film/guides/tests/ARCHERY/skilltest-archery-theater/assets/items/apple.png',
    'film/guides/tests/BUILD_TRIALS/D4v2-theater',
    '.chrome-profile-panda/Default/Cache/f_000001',
    '.git/index', '.cache/atlas-filtering-baseline/a.png',
    'dist/assets/index.js', 'node_modules/three/build/three.module.js', 'src/node_modules/x.js',
    'outputs/films/frame0001.png', 'film/outputs/x.png', 'agentArena/runs/r1/log.txt', 'agentArena/workspace/a.js',
    'replication/runs/1/x.json', 'recordings/a.webm', 'test-results/x.txt',
  ]) assert.equal(isUnwatched(ignored), true, ignored);
  for (const watched of [
    'src/main.js', 'src\\main.js', 'index.html', 'mod.html', 'vite.config.js', '.env', '.env.local',
    'public/assets/blocks/stone.png', 'public/cinema-arena-duel/voice.mp3', 'server/projectWatcher.js',
    'film/guides/tests/ARCHERY/ANNOTATED_STORY.md', 'src/cinema/theater.js', 'agentArena/bots/bot.js', 'replication/STATUS.md',
    'src/distance.js',
  ]) assert.equal(isUnwatched(watched), false, watched);
});

const settle = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function until(check, what, ms = 5000) {
  const end = Date.now() + ms;
  for (;;) {
    const value = await check();
    if (value) return value;
    if (Date.now() > end) assert.fail(`timed out waiting for ${what}`);
    await settle(40);
  }
}

test('a real Vite server with the plugin: an edit reaches the page, a new public file is served, bundles stay quiet', async (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'dev-watch-'));
  fs.mkdirSync(path.join(root, 'public'));
  fs.mkdirSync(path.join(root, 'clip-theater'));
  fs.writeFileSync(path.join(root, 'a.js'), 'export const answer = 1;\n');
  fs.writeFileSync(path.join(root, 'clip-theater', 'b.js'), 'export const b = 1;\n');
  const server = await createServer({
    root, configFile: false, logLevel: 'silent', appType: 'custom', cacheDir: path.join(root, '.vite'),
    server: { watch: null, middlewareMode: true, hmr: false },
    optimizeDeps: { noDiscovery: true, include: [] },
    plugins: [projectWatcherPlugin({ root, settleMs: 20 })],
  });
  const web = http.createServer(server.middlewares);
  await new Promise((resolve) => web.listen(0, '127.0.0.1', resolve));
  const url = `http://127.0.0.1:${web.address().port}`;
  t.after(async () => {
    await new Promise((resolve) => web.close(resolve));
    await server.close();
    fs.rmSync(root, { recursive: true, force: true });
  });
  const events = [];
  for (const type of ['add', 'change', 'unlink']) server.watcher.on(type, (file) => events.push([type, path.relative(root, file)]));

  assert.match((await server.transformRequest('/a.js')).code, /answer = 1/);
  fs.writeFileSync(path.join(root, 'a.js'), 'export const answer = 2;\n');
  await until(async () => /answer = 2/.test((await server.transformRequest('/a.js')).code), 'the edit to be served');

  // A file added to public/ after the start is served (Vite serves only the public files it knows of).
  fs.writeFileSync(path.join(root, 'public', 'new.txt'), 'hello');
  await until(async () => { const res = await fetch(`${url}/new.txt`); return res.status === 200 && (await res.text()) === 'hello'; }, 'the new public file');

  // A folder copied in: each file in it is announced.
  fs.mkdirSync(path.join(root, 'public', 'more'));
  fs.writeFileSync(path.join(root, 'public', 'more', 'c.txt'), 'c');
  await until(async () => (await fetch(`${url}/more/c.txt`)).status === 200, 'a file in a new folder');

  // Deleted: announced; and nothing in a Theater bundle is ever reported.
  fs.writeFileSync(path.join(root, 'clip-theater', 'b.js'), 'export const b = 2;\n');
  fs.rmSync(path.join(root, 'a.js'));
  await until(() => events.some(([type, file]) => type === 'unlink' && file === 'a.js'), 'the deletion');
  await settle(150);
  assert.deepEqual(events.filter(([, file]) => file.includes('theater')), []);
  assert.ok(events.some(([type, file]) => type === 'change' && file === 'a.js'), 'the edit was reported as a change');
});

test('closing the server closes the watch, and the plugin stays out of the way when Vite\'s own watcher is on', async () => {
  let closed = 0, watched = 0;
  const fakeWatch = () => { watched++; return { close: () => { closed++; }, on() {} }; };
  const listening = { config: { server: { watch: null }, logger: console }, watcher: { emit() {}, close: async () => {} } };
  projectWatcherPlugin({ root: '.', watch: fakeWatch }).configureServer(listening);
  await listening.watcher.close();
  assert.deepEqual([watched, closed], [1, 1]);
  const own = { config: { server: { watch: {} }, logger: console }, watcher: { emit() {}, close: async () => {} } };
  projectWatcherPlugin({ root: '.', watch: fakeWatch }).configureServer(own);
  assert.equal(watched, 1, 'no second watch beside Vite\'s');
});

test('vite.config.js uses it on Windows and macOS, and keeps Vite\'s watcher off the same folders elsewhere', () => {
  const source = fs.readFileSync(new URL('../vite.config.js', import.meta.url), 'utf8');
  assert.match(source, /const recursiveWatch = process\.platform === 'win32' \|\| process\.platform === 'darwin';/);
  assert.match(source, /watch: recursiveWatch \? null : \{ ignored: \[unwatchedFile, /);
  assert.match(source, /plugins: \[\s*projectWatcherPlugin\(\{ root: projectRoot \}\),/);
});

test('modules are served without source maps, line for line as written; VITE_DEV_SOURCEMAPS=1 keeps them', async (t) => {
  const { devSourcemapsPlugin, isServedScript } = await import('../server/devSourcemaps.js');
  for (const id of ['/p/src/main.js', 'C:\\p\\src\\a.mjs', '/p/src/a.js?v=12', '/p/src/w.js?worker_file&type=module', '/p/node_modules/.vite/deps/three.module.js?v=1']) assert.ok(isServedScript(id), id);
  for (const id of ['/p/src/style.css', '/p/src/a.js?raw', '/p/src/a.js?url', '/p/src/a.js?inline', '/p/index.html', '/p/data.json']) assert.ok(!isServedScript(id), id);

  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'dev-maps-'));
  const source = '// a comment\nimport { data } from "./data.js";\n\nexport function twice() {\n  return data * 2;\n}\n';
  fs.writeFileSync(path.join(root, 'a.js'), source);
  fs.writeFileSync(path.join(root, 'data.js'), 'export const data = 21;\n'.repeat(1));
  const serve = async (keep) => {
    const server = await createServer({
      root, configFile: false, logLevel: 'silent', appType: 'custom', cacheDir: path.join(root, `.vite-${keep}`),
      server: { watch: null, middlewareMode: true, hmr: false }, optimizeDeps: { noDiscovery: true, include: [] },
      plugins: [devSourcemapsPlugin({ keep })],
    });
    const web = http.createServer(server.middlewares);
    await new Promise((resolve) => web.listen(0, '127.0.0.1', resolve));
    const get = async (file) => (await fetch(`http://127.0.0.1:${web.address().port}/${file}`)).text();
    const served = { a: await get('a.js'), data: await get('data.js') };
    await new Promise((resolve) => web.close(resolve));
    await server.close();
    return served;
  };
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));

  const light = await serve(false);
  assert.ok(!light.a.includes('sourceMappingURL'), 'a module with imports: no map');
  assert.ok(!light.data.includes('sourceMappingURL'), 'a module no plugin changes (a data file): no map either');
  // Line for line: an error's line number in the served file is the source's.
  const lines = (text) => text.replace(/\r/g, '').split('\n');
  const served = lines(light.a);
  lines(source).forEach((line, i) => {
    if (!line.includes('import')) assert.equal(served[i], line, `line ${i + 1}`);
  });
  assert.match(served[1], /import \{ data \} from "\/data\.js"/, 'only the import path is rewritten');
  const kept = await serve(true);
  assert.match(kept.a, /sourceMappingURL=data:application\/json;base64,/, 'kept on request');
  assert.ok(light.a.length * 2 < kept.a.length, `the map is most of a module (${light.a.length} -> ${kept.a.length} bytes)`);
});

test('the dev server warms the start page and wires the plugins in', () => {
  const source = fs.readFileSync(new URL('../vite.config.js', import.meta.url), 'utf8');
  assert.match(source, /warmup: \{ clientFiles: \['\.\/src\/main\.js'\] \}/);
  assert.match(source, /projectWatcherPlugin\(\{ root: projectRoot \}\),\s*devSourcemapsPlugin\(\),\s*lightPagesPlugin\(\),/);
});

// The config as Vite reads it, not its text: a second `server:` key later in the object (there was one until
// 2026-12-17) replaces the first whole, and the watch, the warmup and the port would be lost without an error.
test('Vite reads one server: port 3000, the warmup, and the watch this platform uses', async () => {
  const { default: config } = await import('../vite.config.js');
  assert.equal(config.server.port, 3000);
  assert.deepEqual(config.server.warmup, { clientFiles: ['./src/main.js'] });
  if (process.platform === 'win32' || process.platform === 'darwin') assert.equal(config.server.watch, null);
  else assert.equal(typeof config.server.watch.ignored[0], 'function');
  assert.deepEqual(config.plugins.slice(0, 3).map((plugin) => plugin.name), ['project-watcher', 'no-dev-sourcemaps', 'light-pages']);
});
