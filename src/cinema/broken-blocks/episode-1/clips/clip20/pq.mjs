// what a gesture hands the rig at a time, from the built bundle
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn' }); await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
  await page.goto(`${server.resolvedUrls.local[0]}broken-blocks-1-clip20.html?export`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 360000 });
  console.log(await page.evaluate(() => { const D = window.pilot.debug, out = [], d = D.DOOR();
    out.push('DOOR ' + [d.x, d.y, d.z].map(n => n.toFixed(2)) + ' mark ' + JSON.stringify(D.IL_STAND));
    for (const t of [10.5, 10.9, 11.2]) { const q = D.pI.pose(t, D.IL_STAND, {}); out.push('t=' + t + ' ' + JSON.stringify(q, (k, v) => typeof v === 'number' ? +v.toFixed(2) : v).slice(0, 700)); }
    return out.join('\n'); }));
} finally { await browser.close(); await server.close(); }
