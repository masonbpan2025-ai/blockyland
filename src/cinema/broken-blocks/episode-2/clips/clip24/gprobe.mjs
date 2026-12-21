// where Haldor's hands and head are at given times (the built clip's own debug): node film/scripts/on-bundle.mjs <bundle> src/cinema/broken-blocks/episode-2/clips/clip24/dbg.mjs broken-blocks-ep2-clip24.html <t1,t2,...>
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const [page_, times = '26'] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  page.on('pageerror', e => console.log('PAGEERROR', e.message.slice(0, 400)));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 300000 });
  const out = await page.evaluate(() => { const d = window.pilot.debug, r = {}; for (const z of [-56, -48, -40, -30, -20, -10, 0, 10, 20, 35, 50]) r['z' + z] = [55, 65, 75, 85, 96, 107, 118, 130, 140].map(x => d.groundY(x, z)).join(','); return r; }, times.split(',').map(Number));
  console.log(JSON.stringify(out));
} finally { await browser.close(); await server.close(); }
