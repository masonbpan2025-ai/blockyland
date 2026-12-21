// the Luvale column's slots at 13.1 s: the slot each template draws (slot i goes to template i % 6), the nearest pair of different templates, and what the entries carry:
//   node film/scripts/on-bundle.mjs <bundle> src/cinema/broken-blocks/episode-2/clips/clip07/column.mjs broken-blocks-ep2-clip07.html
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const [page_] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  page.on('pageerror', e => console.log('PAGEERROR', e.message));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready && window.pilot?.debug, null, { timeout: 600000 });
  const out = await page.evaluate(() => {
    const L = window.pilot.debug.column(13.1), k = 6, r = { n: L.length, keys: Object.keys(L[0] ?? {}), minAny: 9, minOther: 9, pair: null, same: 0 };
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const d = Math.hypot(L[i].x - L[j].x, L[i].z - L[j].z); if (d < r.minAny) { r.minAny = +d.toFixed(2); r.pair = [i, j, i % k, j % k]; } if (i % k !== j % k && d < r.minOther) r.minOther = +d.toFixed(2); if (d < .5) r.same++; }
    return r;
  });
  console.log(JSON.stringify(out));
} finally { await browser.close(); await server.close(); }
