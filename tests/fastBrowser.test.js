import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { ARGS, install, mine, takeFolder, tidy } from '../film/scripts/fast-browser.mjs';

const home = t => { const d = mkdtempSync(path.join(os.tmpdir(), 'fast-')); t.after(() => rmSync(d, { recursive: true, force: true })); return d; };
/** A chromium that notes what it was asked for. */
const fake = (fail = false) => { const seen = [], c = {
  launch: async o => { seen.push(['plain', o]); return { plain: true }; },
  launchPersistentContext: async (dir, o) => { seen.push(['kept', o, dir]); if (fail) throw new Error('profile is broken'); const on = {}; const browser = { newPage: async () => ({ addInitScript: async f => seen.push(['script', f]) }), once: (k, f) => { on[k] = f; }, close: async () => on.disconnected?.() }; return { browser: () => browser, close: async () => {} }; } };
return { c, seen }; };

test('two browsers never share a folder, a closed one gives it back, a dead job\'s folder is taken over', t => {
  const h = home(t), a = takeFolder(h), b = takeFolder(h); assert.notEqual(a.dir, b.dir);
  a.giveBack(); assert.equal(takeFolder(h).dir, a.dir);
  const h2 = home(t); mkdirSync(h2, { recursive: true }); writeFileSync(path.join(h2, '0.lock'), JSON.stringify({ pid: 999999999 })); assert.equal(path.basename(takeFolder(h2).dir), '0');
});

test('a hidden Edge gets Vulkan and a kept folder, whatever graphics flags the script had; other browsers are left alone', async t => {
  const h = home(t), { c, seen } = fake(); install(c, h);
  const b = await c.launch({ channel: 'msedge', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--autoplay-policy=no-user-gesture-required'] });
  assert.deepEqual(seen[0][1].args, ['--autoplay-policy=no-user-gesture-required', ...ARGS]); assert.ok(existsSync(path.join(h, '0.lock')));
  await b.newPage(); assert.deepEqual(seen.pop(), ['script', tidy]);
  await b.close(); assert.ok(!existsSync(path.join(h, '0.lock')));
  await c.launch({ channel: 'chrome', headless: true }); assert.equal(seen[1][0], 'plain'); assert.ok(!mine({ channel: 'msedge', headless: false }));
});

test('a folder that will not open is thrown away and the job still gets a browser', async t => {
  const h = home(t), { c, seen } = fake(true); mkdirSync(path.join(h, '0')); install(c, h);
  const b = await c.launch({ channel: 'msedge', headless: true }); assert.ok(b.plain); assert.deepEqual(seen.map(s => s[0]), ['kept', 'kept', 'plain']);
  assert.ok(!existsSync(path.join(h, '0'))); assert.ok(!existsSync(path.join(h, '0.lock')));
});

test('FILM_FAST_BROWSER=0 leaves the plain browser', t => {
  process.env.FILM_FAST_BROWSER = '0'; t.after(() => { delete process.env.FILM_FAST_BROWSER; });
  const { c } = fake(), before = c.launch; install(c, home(t)); assert.equal(c.launch, before);
});

test('a job that saves pictures into a film keeps the plain browser, started by itself or through on-bundle', t => {
  const was = process.argv; t.after(() => { process.argv = was; });
  const plain = argv => { process.argv = argv; const { c } = fake(), before = c.launch; install(c, home(t)); return c.launch === before; };
  const ON = 'C:\\x\\film\\scripts\\on-bundle.mjs';
  assert.ok(plain(['node', ON, 'a bundle', 'src/cinema/x/clip00/grabHooks.mjs', '--only=drum'])); assert.ok(plain(['node', 'C:\\x\\clip00\\capture.mjs'])); assert.ok(plain(['node', 'src/cinema/x/clip00/hooks.mjs', '--clips=7']));
  assert.ok(!plain(['node', ON, 'a bundle', 'film/scripts/theater-samples.mjs'])); assert.ok(!plain(['node', ON, 'outputs/capture/theater3', 'src/pictures.mjs'])); assert.ok(!plain(['node', ON, 'a bundle', 'src/webhooks.mjs']));
});
