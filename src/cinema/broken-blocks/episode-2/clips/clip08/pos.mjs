// the gap between Galen's head and the Luvale archer's (Box3 of each head) from 11 s to 16 s, every frame: the brief asks for at least 0.1 m
//   node film/scripts/on-bundle.mjs <bundle> src/cinema/broken-blocks/episode-2/clips/clip07/heads.mjs broken-blocks-ep2-clip07.html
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
    const d = window.pilot.debug, r = { haldor: [], bors: [], info: { T_STAND: d.T_STAND - d.S0, T_BRUN: d.T_BRUN - d.S0, onBfrom: d.onB.from - d.S0, onHfrom: d.onH.from - d.S0, onHseated: d.onH.seated - d.S0 } }, V3 = d.galen.position.constructor, v = new V3();
    for (const [lo, hi, who] of [[19.1, 19.45, 'haldor'], [20.1, 20.5, 'bors']]) for (let t = lo; t <= hi; t += 1 / 30) { d.poseAt(t); d[who].getWorldPosition(v); r[who].push([+t.toFixed(2), +v.x.toFixed(2), +v.y.toFixed(2), +v.z.toFixed(2)]); }
    return r;
  });
  console.log(JSON.stringify(out));
} finally { await browser.close(); await server.close(); }
