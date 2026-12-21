// a map of the ruined city's ground (what a figure stands on): the top of the ruined blocks above 4 m, in metres above 4, '.' = 4 (the plain); in the place's coordinates (x across, z down)
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const nums = process.argv.slice(2).filter(a => !isNaN(Number(a))).map(Number), [x0 = 4, x1 = 100, z0 = -36, z1 = 92, dz = 2] = nums;
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn' }); await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
  await page.goto(`${server.resolvedUrls.local[0]}broken-blocks-1-clip19.html?export`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 360000 });
  console.log(await page.evaluate(([x0, x1, z0, z1, dz]) => { const G = window.pilot.debug.ground, rows = [];
    rows.push('      ' + Array.from({ length: x1 - x0 + 1 }, (_, i) => (x0 + i) % 10 === 0 ? String((x0 + i) / 10 % 10) : ' ').join(''));
    for (let z = z0; z <= z1; z += dz) { let r = String(z).padStart(5) + ' '; for (let x = x0; x <= x1; x++) { const h = Math.round(G(x + .5, z + .5) - 4); r += h <= 0 ? '.' : h > 9 ? '#' : String(h); } rows.push(r); }
    return rows.join('\n'); }, [x0, x1, z0, z1, dz]));
} finally { await browser.close(); await server.close(); }
