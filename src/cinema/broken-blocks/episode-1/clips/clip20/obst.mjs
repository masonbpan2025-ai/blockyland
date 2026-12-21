// what stands at given heights around the realm spots (place-local x right, z down), from the built bundle
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn' }); await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
  await page.goto(`${server.resolvedUrls.local[0]}broken-blocks-1-clip20.html?export`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 360000 });
  console.log(await page.evaluate(() => { const D = window.pilot.debug, w = D.stage.world, out = [];
    const SITES = { chu: ['chu', -86, -66, 38, 54, [5, 6, 7, 8]], qi: ['qi', 92, 108, 28, 42, [3, 4, 5, 6]], yan: ['yan', 90, 104, -66, -56, [11, 12, 13, 14]], jin: ['jin', 2, 20, -82, -68, [3, 4, 5, 6, 7]], qin: ['qin', -98, -76, -4, 12, [3, 4, 5, 6]] };
    for (const [name, [pl, x0, x1, z0, z1, ys]] of Object.entries(SITES)) for (const y of ys) {
      out.push('== ' + name + ' y=' + y + ' (x ' + x0 + '..' + x1 + ' right, z ' + z0 + '..' + z1 + ' down)'); const ids = new Map();
      for (let z = z0; z <= z1; z++) { let r = String(z).padStart(4) + ' '; for (let x = x0; x <= x1; x++) { const p = D.at[pl](x + .5, 0, z + .5), v = w.getVoxel(Math.floor(p[0]), y, Math.floor(p[2])); r += v ? 'abcdefghijklmnopqrstuvwxyz'[(ids.get(v) ?? (ids.set(v, ids.size), ids.size - 1)) % 26] : '.'; } out.push(r); }
      out.push('   ' + [...ids].map(([v, i]) => 'abcdefghijklmnopqrstuvwxyz'[i % 26] + '=' + v).join(' ')); }
    return out.join('\n'); }));
} finally { await browser.close(); await server.close(); }
