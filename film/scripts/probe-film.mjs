// Quick look at a film page: load it in headless Edge, print page errors, time pilot.poster(t) per frame, save stills.
// node film/scripts/probe-film.mjs <page.html> [query] [t1,t2,...] [outDir]   e.g. test-reel.html "export&samples=16" 1.2,7.6 out/
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import { writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
const [page_, query = 'export', times = '1.2,5.1,7.6,9.6,13.4', outDir] = process.argv.slice(2);
if (outDir) mkdirSync(outDir, { recursive: true });
const server = await createServer({ configFile: false, root: process.cwd(), cacheDir: 'node_modules/.vite-cinema-probe', optimizeDeps: { entries: [page_], include: ['three'], noDiscovery: true }, logLevel: 'warn', server: { host: '127.0.0.1', port: 3017, hmr: false, watch: { ignored: ['**/outputs/**'] } } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 1360, height: 960 } });
  page.on('pageerror', e => console.log('PAGEERROR', e.message));
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning' || / baked in /.test(m.text())) console.log(m.type(), m.text().slice(0, 300)); });
  const t0 = Date.now();
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?${query}`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 360000 });
  console.log('ready in', Date.now() - t0, 'ms');
  for (const t of times.split(',').map(Number)) {
    const s = Date.now(); const png = await page.evaluate(t => window.pilot.poster(t), t);
    console.log(`t=${t} ${Date.now() - s} ms`);
    if (outDir) writeFileSync(path.join(outDir, `t${String(t).replace('.', '_')}.png`), Buffer.from(png, 'base64'));
  }
} finally { await browser.close(); await server.close(); }
