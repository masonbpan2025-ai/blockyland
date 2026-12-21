// where Haldor's hands and head are at given times (the built clip's own debug): node film/scripts/on-bundle.mjs <bundle> src/cinema/broken-blocks/episode-2/clips/clip23/dbg.mjs broken-blocks-ep2-clip23.html <t1,t2,...>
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
    const [ox, , oz] = d.sets.at(0, 0, 0), loc = v => [+(v.x - ox).toFixed(2), +v.y.toFixed(2), +(v.z - oz).toFixed(2)];
    const rot = o => [o.rotation.x, o.rotation.y, o.rotation.z].map(v => +(v * 57.3).toFixed(0));
    r.t = ts.map(t => { d.poseAt(t); const h = d.haldor; h.updateMatrixWorld(true); const chain = []; for (let o = h.head; o && o !== h.parent; o = o.parent) chain.push((o.name || o.type) + ':' + rot(o).join('/'));
      const q = new h.quaternion.constructor(); h.head.getWorldQuaternion(q); const up = h.head.localToWorld(h.head.position.clone().set(0, 1, 0)).sub(h.head.localToWorld(h.head.position.clone().set(0, 0, 0)));
      return { t, chain: chain.join(' < '), headUpTilt: +(Math.acos(Math.min(1, up.y / up.length())) * 57.3).toFixed(0) }; });
    return r; }, times.split(',').map(Number));
  console.log(JSON.stringify(out));
} finally { await browser.close(); await server.close(); }
