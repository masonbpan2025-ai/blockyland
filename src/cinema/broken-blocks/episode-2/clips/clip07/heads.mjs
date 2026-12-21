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
    const d = window.pilot.debug, V = d.galen.position.constructor, a = new V(), b = new V(), r = { min: 9, at: 0, series: [] };
    for (let t = 11; t <= 16; t += 1 / 30) { d.poseAt(t); d.galen.updateMatrixWorld(true); d.luArcher.updateMatrixWorld(true);
      d.galen.head.getWorldPosition(a); d.luArcher.head.getWorldPosition(b); const c = Math.hypot(a.x - b.x, a.z - b.z, (a.y - b.y)); if (c < r.min) { r.min = +c.toFixed(3); r.at = +t.toFixed(2); } if (Math.abs(t * 2 - Math.round(t * 2)) < .02) r.series.push([+t.toFixed(1), +c.toFixed(2)]); }
    return r;
  });
  console.log(JSON.stringify(out));
} finally { await browser.close(); await server.close(); }
