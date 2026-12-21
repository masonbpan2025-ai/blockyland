// the frog's snap: where the scroll and the tongue are, per time
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn' }); await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
  await page.goto(`${server.resolvedUrls.local[0]}broken-blocks-1-clip20.html?export`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 360000 });
  console.log(await page.evaluate(async () => { const T = await import('/@on-bundle/three.js'); const P = window.pilot, D = P.debug, out = [], f2 = v => v.toFixed(2);
    out.push('release ' + D.mV.release.toFixed(3) + ' catch ' + D.catchPt().toArray().map(f2) + ' mouth ' + D.frogMouth().toArray().map(f2) + ' frog ' + D.frog.position.toArray().map(f2) + ' yaw ' + D.frog.rotation.y.toFixed(2));
    for (const t of [16.9, 17.1, 17.2, 17.3, 17.4, 17.5, 17.6, 17.7]) { P.renderFrame(t); const tb = new T.Box3().setFromObject(D.frog.parts.tongue), sp = D.scVira.position;
      out.push('t ' + t + ' yaw ' + D.frog.rotation.y.toFixed(2) + ' scroll ' + (D.scVira.visible ? [sp.x, sp.y, sp.z].map(f2) : 'hidden') + ' tongue ' + (D.frog.parts.tongue.visible ? 'min ' + tb.min.toArray().map(f2) + ' max ' + tb.max.toArray().map(f2) : 'hidden')); }
    return out.join('\n'); }));
} finally { await browser.close(); await server.close(); }
