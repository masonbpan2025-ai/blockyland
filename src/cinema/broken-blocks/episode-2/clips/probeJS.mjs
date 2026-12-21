// evaluate a JS expression on a built clip at times (d = window.pilot.debug, P = window.pilot, W(o) = an object's world position): 
//   node film/scripts/on-bundle.mjs <bundle> src/cinema/broken-blocks/episode-2/clips/probeJS.mjs <page.html> <t1,t2,..> "<expression>"
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const [page_, times = '1', expr = '1'] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  page.on('pageerror', e => console.log('PAGEERROR', e.message.slice(0, 400)));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 300000 });
  const out = await page.evaluate(([ts, expr]) => { const P = window.pilot, d = P.debug, r = []; const f = new Function('d', 'P', 't', 'W', 'return (' + expr + ')');
    const R = x => typeof x === 'number' ? +x.toFixed(2) : Array.isArray(x) ? x.map(R) : x?.isVector3 ? [x.x, x.y, x.z].map(R) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, R(v)])) : x;
    for (const t of ts) { P.renderFrame(t); r.push({ t, v: R(f(d, P, t, o => o.getWorldPosition(new P.camera.position.constructor()))) }); } return r; }, [times.split(',').map(Number), expr]);
  for (const o of out) console.log(JSON.stringify(o));
} finally { await browser.close(); await server.close(); }
