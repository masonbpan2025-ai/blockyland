// where the figures, the point and the hands are at given times (the built clip's own debug): node film/scripts/on-bundle.mjs <bundle> src/cinema/broken-blocks/episode-2/clips/clip19/dbg.mjs broken-blocks-ep2-clip19.html <t1,t2,...>
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const [page_, times = '19'] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  page.on('pageerror', e => console.log('PAGEERROR', e.message.slice(0, 400)));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 300000 });
  const out = await page.evaluate(ts => { const d = window.pilot.debug, r = {}; r.SOLVED = d.SOLVED;
    const loc = p => { const [ox, , oz] = d.at(0, 0, 0); return [+(p.x - ox).toFixed(2), +p.y.toFixed(2), +(p.z - oz).toFixed(2)]; };
    r.t = ts.map(t => { d.poseAt(t); d.haldor.updateMatrixWorld(true); d.corin.updateMatrixWorld(true); const W = o => o.getWorldPosition(d.haldor.position.clone().set(0, 0, 0)); const b = new d.haldor.position.constructor();
      const box = new (d.haldor.position.constructor === undefined ? Object : Object)(); const sk = d.skin.plane; const wp = o => { const v = d.haldor.position.clone().set(0, 0, 0); o.getWorldPosition(v); return v; };
      return { t, haldor: loc(d.haldor.position), hyaw: +d.haldor.rotation.y.toFixed(2), corin: loc(d.corin.position), cyaw: +d.corin.rotation.y.toFixed(2), skin: loc(wp(sk)), tip: loc(wp(d.swC.tip)), handR: loc(wp(d.corin.handR)), handL: loc(wp(d.corin.handL)), sheathed: d.swC.sheathed, hHandL: loc(wp(d.haldor.handL)), hHandR: loc(wp(d.haldor.handR)) }; });
    return r; }, times.split(',').map(Number));
  console.log(JSON.stringify(out));
} finally { await browser.close(); await server.close(); }
