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
  console.log(await page.evaluate(([place, x0, x1, z0, z1]) => { const D = window.pilot.debug, rows = [], at = D.at[place === 'eastPalace' ? 'keep' : place], G = D.ground[place === 'eastPalace' ? 'keep' : place];
    rows.push('world of local (0,0): ' + at(0, 0, 0).join(',') + '  (68,-34): ' + at(68, 0, -34).join(','));
    for (let z = z0; z <= z1; z++) { let r = String(z).padStart(5) + ' '; for (let x = x0; x <= x1; x++) { const h = Math.round(G(x + .5, z + .5)); r += (h - 4).toString(36).slice(-1); } rows.push(r); }
    return rows.join('\n'); }, [place, x0, x1, z0, z1]));
} finally { await browser.close(); await server.close(); }
