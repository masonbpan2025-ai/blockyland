// Galen's bow, string and arrow against the rock (the brief: 0.1 m clear in every frame of the draw, from the walk onto the ledge to the end of the shot):
//   node film/scripts/on-bundle.mjs <bundle> src/cinema/broken-blocks/episode-2/clips/clip07/borsrun.mjs broken-blocks-ep2-clip07.html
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
    const d = window.pilot.debug, o = d.off, r = [];
    for (let t = o.free; t < o.free + 6; t += .5) { const p = o.track(t); r.push([+t.toFixed(2), +p.x.toFixed(2), +p.z.toFixed(2)]); }
    return { lyingAt: d.lyingAt, spot: o.spot, land: o.land, free: o.free, tStopped: d.tStopped, T_BARR: d.T_BARR, track: r };
  });
  console.log(JSON.stringify(out));
} finally { await browser.close(); await server.close(); }
