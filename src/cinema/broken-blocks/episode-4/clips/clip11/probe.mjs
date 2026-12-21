// layout probe (no picture): Hugh's and Caspian's heads, the horse, the peek mark. Run: onb.ps1 11 probe.mjs 0 probe
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const [page_] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 1200000 });
  const out = await page.evaluate(() => {
    const d = window.pilot.debug, r = v => [+v.x.toFixed(2), +(v.y - d.F).toFixed(2), +v.z.toFixed(2)], res = { peekAt: d.PEEKAT, hugh0: d.HUGH0, TC: d.TC };
    res.rows = [14.0, 15.0, 16.0, 16.6, 17.5, 18.6, 21.5, 24.5, 28].map(t => { d.poseAll(t); d.applyFaces(t); return { t, hugh: r(d.headOf(d.hugh)), casp: r(d.headOf(d.caspian)), hA: d.HORSES.horses[0].h.position.toArray().map(x => +x.toFixed(2)), hAy: +d.HORSES.horses[0].h.rotation.y.toFixed(2) }; });
    res.cam = ['peek','duck'].map(n => { const t = n==='peek'?18.6:15.5; d.poseAll(t); d.applyFaces(t); const c = d.CAMS[n](t, 0); return { n, c: { pos: [c.pos.x,c.pos.y-d.F,c.pos.z].map(x=>+x.toFixed(2)), look: [c.look.x,c.look.y-d.F,c.look.z].map(x=>+x.toFixed(2)), fov: c.fov } }; });
    return res;
  });
  console.log(JSON.stringify(out));
} finally { await browser.close(); await server.close(); }
