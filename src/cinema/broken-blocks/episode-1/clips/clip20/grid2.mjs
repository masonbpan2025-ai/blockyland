// the land's top (metres) around a point of a place, from the built bundle: node on-bundle.mjs <bundle> clip20/grid.mjs broken-blocks-1-clip20.html <place> <x0> <x1> <z0> <z1>
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const place = process.argv.slice(2).find(a => isNaN(Number(a)) && !a.endsWith('.html') && !a.endsWith('.mjs')) ?? 'eastPalace', nums = process.argv.slice(2).filter(a => !isNaN(Number(a))).map(Number), [x0 = 58, x1 = 78, z0 = -44, z1 = -28] = nums;
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn' }); await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
  await page.goto(`${server.resolvedUrls.local[0]}broken-blocks-1-clip20.html?export`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 360000 });
  console.log(await page.evaluate(() => { const D = window.pilot.debug, out = [];
    for (const [place, x0, x1, z0, z1] of [['chu', -86, -66, 38, 56], ['qi', 92, 108, 26, 42], ['yan', 88, 106, -68, -54], ['jin', 2, 22, -84, -68], ['qin', -98, -74, -6, 12]]) {
      out.push('== ' + place + ' x ' + x0 + '..' + x1 + ' (digits: metres above 4, base 36), z down');
      for (let z = z0; z <= z1; z++) { let r = String(z).padStart(5) + ' '; for (let x = x0; x <= x1; x++) { const h = Math.round(D.ground[place](x + .5, z + .5)); r += (h - 4 < 0 ? '-' : (h - 4).toString(36).slice(-1)); } out.push(r); } }
    return out.join('\n'); }));
} finally { await browser.close(); await server.close(); }
