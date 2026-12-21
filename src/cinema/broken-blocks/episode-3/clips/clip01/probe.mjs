// A pose probe (no frames drawn): the lens, the fists, the heads and the bricks at given times, in the chambers' own coordinates (origin 4528, -1600).
//   node film/scripts/on-bundle.mjs <bundle> src/cinema/broken-blocks/episode-3/clips/clip01/probe.mjs broken-blocks-ep3-clip01.html 1.5,16.45,29.7
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const [page_, times = '1.5'] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  page.on('pageerror', e => console.log('PAGEERROR', e.message));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 300000 });
  for (const t of times.split(',').map(Number)) {
    const out = await page.evaluate(t => {
      window.pilot.renderFrame(t);
      const d = window.pilot.debug, rel = p => [+(p.x - 4528).toFixed(2), +p.y.toFixed(2), +(p.z + 1600).toFixed(2)];
      const w = (o, x = 0, y = 0, z = 0) => { o.updateMatrixWorld(true); return o.localToWorld(o.position.clone().set(x, y, z)); };
      const cam = d.stage.camera, fig = f => ({ at: rel(w(f)), head: rel(w(f.head, 0, .12, 0)), handL: rel(w(f.handL, 0, -.12, .05)), handR: rel(w(f.handR, 0, -.12, .05)), shL: rel(w(f.armL)) });
      return { cam: rel(cam.position), fov: +cam.fov.toFixed(1), haldor: fig(d.haldor), door: rel(d.DOOR_HIT), buckle: rel(d.buckle.position), men: d.MEN.map(m => ({ id: m.id, ...fig(m.fig), brick: rel(m.brick.position) })) };
    }, t);
    console.log('t=' + t, JSON.stringify(out));
  }
} finally { await browser.close(); await server.close(); }
