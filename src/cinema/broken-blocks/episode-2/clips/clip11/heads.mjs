// what is drawn at a time: node film/scripts/on-bundle.mjs <bundle> src/cinema/broken-blocks/episode-2/clips/clip11/probe.mjs broken-blocks-ep2-clip11.html [t]
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const [page_, t = '2.5'] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  page.on('pageerror', e => console.log('PAGEERROR', e.message));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready && window.pilot?.debug, null, { timeout: 600000 });
  const out = await page.evaluate(t => { const d = window.pilot.debug, THREE = window.pilot.THREE; const V = () => new THREE.Vector3(); const r = {}; for (const tt of [30.2, 30.7, 31.2, 32.5]) { d.poseAt(tt); const f = {}; for (const [n, o] of [["lucianHead", d.lucian.head], ["lucianHandR", d.lucian.handR], ["lucianHandL", d.lucian.handL], ["corinHead", d.corin.head]]) f[n] = o.getWorldPosition(V()).toArray().map(v => +v.toFixed(2)); f.at = d.at(0, 0, 0); r[tt] = f; } return r; }, Number(t));
  console.log(JSON.stringify(out));
} finally { await browser.close(); await server.close(); }
