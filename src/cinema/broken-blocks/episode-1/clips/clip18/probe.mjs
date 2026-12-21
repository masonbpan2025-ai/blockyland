// node film/scripts/on-bundle.mjs <bundle> <this file> broken-blocks-1-clip18.html --t=1.7,4.7   (prints the lens and each shown figure at each time)
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const arg = process.argv.find(a => a.startsWith('--t=')); const times = (arg ? arg.slice(4) : '1.7').split(',').map(Number);
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn' }); await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  page.on('pageerror', e => console.log('PAGEERROR', e.message));
  await page.goto(`${server.resolvedUrls.local[0]}broken-blocks-1-clip18.html?export`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 360000 });
  for (const t of times) {
    const r = await page.evaluate(t => { window.pilot.renderFrame(t); const f = n => +n.toFixed(2), c = window.pilot.camera, o = { t, shot: window.pilot.shots().findLast(s => t >= s.at)?.name, cam: [c.position.x, c.position.y, c.position.z].map(f), fov: f(c.fov), figs: {} };
      const P = window.pilot.THREE ?? null; c.updateMatrixWorld(true); for (const a of window.pilot.cast) if (a.visible) { const v = a.position.clone(); v.y += 1; v.project(c); o.figs[a.name] = [a.position.x, a.position.y, a.position.z].map(f).concat(['ndc', f(v.x), f(v.y)]); } const cr = window.pilot.debug?.CROWN; if (cr) { const v = cr.rest.clone(); v.project(c); o.crown = [cr.rest.x, cr.rest.y, cr.rest.z, cr.land, 'ndc', v.x, v.y].map(x => typeof x === 'number' ? f(x) : x); const cm = window.pilot.debug.crownMesh; if (cm) o.crownMesh = [cm.visible, ...cm.position.toArray().map(f)]; } return o; }, t);
    console.log(JSON.stringify(r));
  }
} finally { await browser.close(); await server.close(); }
