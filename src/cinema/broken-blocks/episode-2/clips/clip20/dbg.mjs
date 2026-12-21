// where Haldor's hands and head are at given times (the built clip's own debug): node film/scripts/on-bundle.mjs <bundle> src/cinema/broken-blocks/episode-2/clips/clip20/dbg.mjs broken-blocks-ep2-clip20.html <t1,t2,...>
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
  const out = await page.evaluate(ts => { const d = window.pilot.debug, r = {};
    const [ox, , oz] = d.sets.atK(0, 0, 0), loc = v => [+(v.x - ox).toFixed(2), +v.y.toFixed(2), +(v.z - oz).toFixed(2)];
    r.t = ts.map(t => { d.poseAt(t); const h = d.haldor; h.updateMatrixWorld(true); const wp = o => o.getWorldPosition(h.position.clone().set(0, 0, 0));
      return { t, pos: loc(h.position), yaw: +h.rotation.y.toFixed(2), head: loc(wp(h.head)), handL: loc(wp(h.handL)), handR: loc(wp(h.handR)), deeds: loc(d.deeds.position), sheathed: d.swH.sheathed }; });
    return r; }, times.split(',').map(Number));
  console.log(JSON.stringify(out));
} finally { await browser.close(); await server.close(); }
