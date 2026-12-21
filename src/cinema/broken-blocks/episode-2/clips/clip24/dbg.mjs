// where Haldor's hands and head are at given times (the built clip's own debug): node film/scripts/on-bundle.mjs <bundle> src/cinema/broken-blocks/episode-2/clips/clip24/dbg.mjs broken-blocks-ep2-clip24.html <t1,t2,...>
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
    r.t = ts.map(t => { d.poseAt(t); const out = { t }; for (const k of ['sentry', 'aaron', 'chief', 'raider']) { const f = d[k]; f.updateMatrixWorld(true); const hd = f.head.getWorldPosition(f.position.clone().set(0, 0, 0)); out[k] = { vis: f.visible, pos: loc(f.position), head: loc(hd), hR: loc(f.handR.getWorldPosition(f.position.clone().set(0, 0, 0))) }; }
      out.axes = ['chief', 'raider', 'sentry'].map(k => { const f = d[k], ax = f.props?.axe ?? f.props?.bow; if (!ax) return k + ':none'; ax.updateMatrixWorld(true); let lo = 1e9, hi = -1e9; ax.traverse(o => { if (o.isMesh) { o.geometry.computeBoundingBox(); const bb = o.geometry.boundingBox; for (const x of [bb.min.x, bb.max.x]) for (const y of [bb.min.y, bb.max.y]) for (const z of [bb.min.z, bb.max.z]) { const w = o.localToWorld(f.position.clone().set(x, y, z)); lo = Math.min(lo, w.y); hi = Math.max(hi, w.y); } } }); return k + ':' + JSON.stringify([ax.userData.hold, +lo.toFixed(2), +hi.toFixed(2), +f.position.y.toFixed(2), Object.keys(f.props).join('/')]); });
      out.spec = d.sentry.spec ? Object.keys(d.sentry.spec).join(',') : null; out.ud = Object.keys(d.sentry.userData).join(','); return out; });
    return r; }, times.split(',').map(Number));
  console.log(JSON.stringify(out));
} finally { await browser.close(); await server.close(); }
