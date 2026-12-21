// voxel columns of the keep's hall and the realm spots, from the built bundle
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn' }); await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
  await page.goto(`${server.resolvedUrls.local[0]}broken-blocks-1-clip20.html?export`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 360000 });
  console.log(await page.evaluate(() => { const D = window.pilot.debug, w = D.stage.world, out = [];
    const col = (label, wx, wz) => { let s = label + ' (' + wx.toFixed(1) + ',' + wz.toFixed(1) + '): '; for (let y = 0; y < 40; y++) { const v = w.getVoxel(Math.floor(wx), y, Math.floor(wz)); s += v ? y + ':' + v + ' ' : ''; } out.push(s); };
    for (const [x, z] of [[68, -36.5], [66, -36.5], [68, -34.5], [68, -33.5], [68, -32.5], [68, -31], [67, -30.5], [70, -37], [64.5, -36.5], [72.5, -36.5], [68, -39.5], [60, -30]]) { const p = D.at.keep(x, 0, z); col('keep ' + x + ',' + z, p[0], p[2]); }
    for (const [pl, x, z] of [['chu', -76.75, 44.05], ['chu', -73.4, 49.6], ['qi', 100.6, 34.2], ['yan', 96.5, -61.35], ['jin', 8.9, -76.4], ['jin', 10.6, -77.6], ['jin', 10.6, -71], ['qin', -84, 5.2], ['qin', -92.8, 3.8]]) { const p = D.at[pl](x, 0, z); col(pl + ' ' + x + ',' + z, p[0], p[2]); }
    return out.join('\n'); }));
} finally { await browser.close(); await server.close(); }
