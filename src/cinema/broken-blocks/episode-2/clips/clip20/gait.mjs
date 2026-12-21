// B-36b: Corin's step back (9.4-10.7): position, yaw and the gait the motion check reads (userData.gait.back). node film/scripts/on-bundle.mjs <bundle> .../gait.mjs broken-blocks-ep2-clip20.html [who]
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const [page_, who = 'corin'] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off`, { waitUntil: 'commit', timeout: 300000 });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 1500000 });
  const rows = await page.evaluate(n => { const f = window.pilot.debug[n], out = []; const P = new window.pilot.THREE.Vector3();
    for (let t = 9.2; t <= 10.9; t += .1) { window.pilot.renderFrame(+t.toFixed(2)); f.getWorldPosition(P); const q = f.userData.gait ?? {}; out.push({ t: +t.toFixed(2), x: +P.x.toFixed(2), z: +P.z.toFixed(2), yaw: +f.rotation.y.toFixed(2), back: q.back, stride: q.stride, phase: q.phase != null ? +q.phase.toFixed(2) : null, keys: Object.keys(q).join(',') }); } return out; }, who);
  for (const r of rows) console.log(JSON.stringify(r));
} finally { await browser.close(); await server.close(); }
