// B-41: where the lens and the riders are at given times (Luvale-local x, z for Chariot Hill: world less 2800, 3200):
//   node film/scripts/on-bundle.mjs <bundle> src/cinema/broken-blocks/episode-2/clips/clip17/probe41.mjs broken-blocks-ep2-clip17.html <t1,t2,...>
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const [page_, times = '1'] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  page.on('pageerror', e => console.log('PAGEERROR', e.message, String(e.stack || '').slice(0, 700)));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 1200000 });
  const out = await page.evaluate(ts => { const d = window.pilot.debug, cam = d.stage.camera, res = [];
    const loc = (v, hill) => hill ? [v.x - 2800, v.y, v.z - 3200].map(x => +x.toFixed(2)) : [v.x, v.y, v.z].map(x => +x.toFixed(2));
    const wp = o => { const v = new d.haldor.position.constructor(); o.getWorldPosition(v); return v; };
    for (const t of ts) { window.pilot.renderFrame(t); const hill = Math.abs(cam.position.x - 2800) < 400; const dir = new d.haldor.position.constructor(); cam.getWorldDirection(dir);
      res.push({ t, cam: loc(cam.position, hill), dir: [dir.x, dir.y, dir.z].map(x => +x.toFixed(2)), fov: +cam.fov.toFixed(1), haldor: loc(wp(d.haldor), hill), hunter: loc(wp(d.hunter), hill), hunterVis: d.hunter.visible, lub0: loc(wp(d.luRiders[0]), hill), lub1: loc(wp(d.luRiders[1]), hill) }); }
    return res; }, times.split(',').map(Number));
  for (const r of out) console.log(JSON.stringify(r));
} finally { await browser.close(); await server.close(); }
