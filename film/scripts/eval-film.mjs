// Run a script inside a film page and print what it returns: for probing a film's state (where the actors are, what a
// material's colour is, what a check returns over a few seconds) without writing a one-off tool each time.
//   node film/scripts/eval-film.mjs <page.html> <file.js> [query]
// The file's body runs as an async function in the page, with window.pilot ready (pilot.renderFrame(t),
// pilot.debug.stage, pilot.debug.cast ...); its return value is printed (JSON unless it is a string).
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import path from 'node:path';
import fs from 'node:fs';

const [page_, file, query = 'export&cine=off&samples=1'] = process.argv.slice(2);
if (!page_ || !file) throw new Error('usage: node film/scripts/eval-film.mjs <page.html> <file.js> [query]');
const server = await createServer({ configFile: false, root: path.resolve('.'), cacheDir: 'node_modules/.vite-film-keyframes', optimizeDeps: { entries: [page_], include: ['three'], noDiscovery: true }, logLevel: 'warn', server: { host: '127.0.0.1', port: 3026, hmr: false, watch: { ignored: ['**/outputs/**'] } } });
let browser;
try {
  await server.listen();
  browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?${query}`, { waitUntil: 'commit', timeout: 300000 });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 600000 });
  const r = await page.evaluate(`(async () => { ${fs.readFileSync(file, 'utf8')} })()`);
  // { images: { name: base64 png } } in the result are written next to the script file as <name>.png
  if (r?.images) { for (const [name, b64] of Object.entries(r.images)) fs.writeFileSync(path.join(path.dirname(file), `${name}.png`), Buffer.from(b64, 'base64')); r.images = Object.keys(r.images); }
  console.log(typeof r === 'string' ? r : JSON.stringify(r, null, 1));
  if (errors.length) console.error(errors.join('\n'));
} finally { await browser?.close(); await server.close(); }
