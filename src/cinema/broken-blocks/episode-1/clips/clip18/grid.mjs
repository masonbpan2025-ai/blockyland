// a map of the mountain around the climb: '.' clear air above the land, '#' a trunk or branch in the way (1.0-2.8 m above the land), 'o' leaves above; in the place's coordinates
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn' }); await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
  await page.goto(`${server.resolvedUrls.local[0]}broken-blocks-1-clip18.html?export`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 360000 });
  console.log(await page.evaluate(() => { const D = window.pilot.debug, G = D.ground, w = D.stage.world, at = D.at, rows = [];
    const X0 = -104, X1 = -48, Z0 = -112, Z1 = -60; rows.push('      ' + Array.from({ length: X1 - X0 + 1 }, (_, i) => (X0 + i) % 10 === 0 ? String(Math.abs(X0 + i) % 100 / 10 | 0) : ' ').join(''));
    for (let z = Z0; z <= Z1; z++) { let r = String(z).padStart(5) + ' '; for (let x = X0; x <= X1; x++) { const [wx, , wz] = at(x, 0, z), g = G(x, z); let c = '.'; for (let y = g; y < g + 3; y++) if (w.getVoxel(Math.floor(wx), y, Math.floor(wz))) { c = '#'; break; } if (c === '.') for (let y = g + 3; y < g + 8; y++) if (w.getVoxel(Math.floor(wx), y, Math.floor(wz))) { c = 'o'; break; } r += c; } rows.push(r); }
    return rows.join('\n'); }));
} finally { await browser.close(); await server.close(); }
