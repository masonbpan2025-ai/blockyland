// positions (hall coordinates) of the cast and the hips' and head's heights at the given times: node film/scripts/on-bundle.mjs <bundle> src/cinema/broken-blocks/episode-2/clips/clip09/pos.mjs broken-blocks-ep2-clip09.html 4,30,45
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const [page_, ts] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  page.on('pageerror', e => console.log('PAGEERROR', e.message));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready && window.pilot?.debug, null, { timeout: 600000 });
  const out = await page.evaluate(times => {
    const d = window.pilot.debug, V3 = d.galen.position.constructor, v = new V3(), r = {}, o = new V3(); d.at(0, 0, 0).forEach((x, i) => o.setComponent(i, x));
    for (const t of times) { d.poseAt(t); r[t] = {}; for (const n of ['haldor', 'bors', 'galen', 'chef']) { d[n].getWorldPosition(v); const h = d[n].head.getWorldPosition(new V3()); r[t][n] = [+(v.x - o.x).toFixed(2), +(v.y).toFixed(2), +(v.z - o.z).toFixed(2), 'head', +h.y.toFixed(2)]; } }
    r.kpose = d.KPOSE; return r;
  }, ts.split(',').map(Number));
  for (const [t, o] of Object.entries(out)) console.log(t, JSON.stringify(o).slice(0, 1500));
} finally { await browser.close(); await server.close(); }
