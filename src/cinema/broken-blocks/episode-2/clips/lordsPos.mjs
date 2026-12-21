// where Haldor, Bors and their horses stand at the given times (the 12/13/14 one-place check): node film/scripts/on-bundle.mjs <bundle> src/cinema/broken-blocks/episode-2/clips/lordsPos.mjs <page> t1,t2,...
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const [page_, ts = '0'] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
  page.on('pageerror', e => console.log('PAGEERROR', e.message));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready && window.pilot?.debug, null, { timeout: 600000 });
  const out = await page.evaluate(async list => { const d = window.pilot.debug, r = [];
    for (const t of list) { await window.pilot.poster(t); const p = o => { const v = o.getWorldPosition(new (window.pilot.THREE.Vector3)()); return [+v.x.toFixed(2), +v.y.toFixed(2), +v.z.toFixed(2)]; }; r.push({ t, haldor: p(d.haldor), bors: p(d.bors), hHa: p(d.hHa), hBo: p(d.hBo) }); }
    return r; }, ts.split(',').map(Number));
  for (const o of out) console.log(JSON.stringify(o));
} finally { await browser.close(); await server.close(); }
