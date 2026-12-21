// the armies' visible meshes at times, by army and size: node film/scripts/on-bundle.mjs <bundle> <this> broken-blocks-ep2-clip26.html <t1,t2,...>
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const [page_, times = '6.4'] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  page.on('pageerror', e => console.log('PAGEERROR', e.message.slice(0, 400)));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 300000 });
  const out = await page.evaluate(ts => { const d = window.pilot.debug, r = [];
    for (const t of ts) { window.pilot.renderFrame(t); const o = { t };
      for (const k of ['swords', 'archers', 'cav']) { const ms = d[k].meshes.filter(m => m.visible), rad = m => (m.geometry.boundingSphere ?? (m.geometry.computeBoundingSphere(), m.geometry.boundingSphere)).radius;
        o[k] = { vis: ms.length, of: d[k].meshes.length, small: ms.filter(m => rad(m) < .3).length, planes: ms.filter(m => m.geometry.type === 'PlaneGeometry').length, shadow: ms.filter(m => m.castShadow).length, mats: new Set(ms.map(m => m.material.uuid)).size }; }
      r.push(o); }
    return r; }, times.split(',').map(Number));
  for (const o of out) console.log(JSON.stringify(o));
} finally { await browser.close(); await server.close(); }
