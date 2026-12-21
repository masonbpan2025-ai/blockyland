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
  const out = await page.evaluate(t => { const d = window.pilot.debug; d.poseAt(t); const sh = d.host.army.shown, c = sh[0] ?? null;
    return { hostShown: sh.length, first: c && [c.x, c.y, c.z], last: sh.length && [sh.at(-1).x, sh.at(-1).z], parts: Object.keys(d.host.army.armies?.[0]?.parts ?? {}).length, counts: d.host.army.armies?.map(a => Object.values(a.parts ?? {}).map(m => m.count).slice(0, 3)), dust: d.dust.mesh.count,
      corin: d.corin.position.toArray().map(v => +v.toFixed(1)), sword: d.sword.getWorldPosition(new window.pilot.THREE.Vector3()).toArray().map(v => +v.toFixed(2)), rot: [d.sword.rotation.x, d.sword.rotation.y, d.sword.rotation.z].map(v => +v.toFixed(2)) }; }, Number(t));
  console.log(JSON.stringify(out));
} finally { await browser.close(); await server.close(); }
