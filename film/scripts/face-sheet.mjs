// A face sheet (film/guides/FACIAL_ACTING.md "Look at the face before filming it"): a figure's head, close, in every
// emotion of the catalogue and from the angles a film shoots it, under a warm key, a cool fill and a rim. It loads the
// cast only, not a film, so it is ready in seconds: use it while designing a face (do the brows clear the fringe when
// they rise, does the mouth read on a beard, does anything show through at a grazing angle) and before any close-up.
//   node film/scripts/heavy.mjs node film/scripts/face-sheet.mjs <module.js> <out.png> [--make=buildCast] [--who=a,b]
//        [--emotions=neutral,alarm,...] [--views=front,three,low,graze] [--cols=n] [--cell=300] [--strip="neutral>alarm"]
// <module.js> exports a function (default name buildCast) that returns a figure with an acting face, or { name: figure }.
// views: front, three, threeL, low, high, graze (74 degrees off the face), side, under, or "yaw:pitch" in degrees.
// --strip draws 16 frames at 24 fps through one change of expression (2 before the beat, 14 after) instead of the catalogue.
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import { writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';

const [module_, out] = process.argv.slice(2);
if (!module_ || !out || module_.startsWith('--')) throw new Error('usage: node film/scripts/face-sheet.mjs <module.js> <out.png> [--who= --emotions= --views= --cols= --cell= --strip=]');
const args = Object.fromEntries(process.argv.slice(4).map(a => a.replace(/^--/, '')).map(a => { const i = a.indexOf('='); return i < 0 ? [a, 'true'] : [a.slice(0, i), a.slice(i + 1)]; }));
const query = new URLSearchParams({ module: '/' + module_.replace(/\\/g, '/').replace(/^\.?\//, ''), ...args });
const server = await createServer({ configFile: false, root: path.resolve('.'), cacheDir: 'node_modules/.vite-face-sheet', optimizeDeps: { include: ['three'], noDiscovery: true }, logLevel: 'error', server: { host: '127.0.0.1', port: 0, hmr: false, watch: { ignored: ['**/outputs/**'] } } });
let browser;
try {
  await server.listen();
  browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = []; page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 300)); });
  await page.goto(`${server.resolvedUrls.local[0]}film/scripts/face-sheet.html?${query}`, { waitUntil: 'commit', timeout: 300000 }); // the first run bundles three.js
  await page.waitForFunction(() => window.sheet?.ready, null, { timeout: 300000 }).catch(e => { console.error(errors.join('\n')); throw e; });
  const info = await page.evaluate(() => ({ items: window.sheet.items, size: window.sheet.size }));
  mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  writeFileSync(out, Buffer.from(await page.evaluate(() => window.sheet.png()), 'base64'));
  if (errors.length) console.log('page errors:\n' + errors.slice(0, 5).join('\n'));
  console.log(`${info.items} faces, ${info.size.join(' x ')} px -> ${out}`);
} finally { await browser?.close(); await server.close(); }
