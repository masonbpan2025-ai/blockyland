// layers of the keep's hall (world voxels), from the built bundle
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn' }); await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
  await page.goto(`${server.resolvedUrls.local[0]}broken-blocks-1-clip20.html?export`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 360000 });
  console.log(await page.evaluate(() => { const D = window.pilot.debug, w = D.stage.world, out = [], ids = new Map();
    const ch = v => { if (!v) return '.'; if (!ids.has(v)) ids.set(v, 'abcdefghijklmnopqrstuvwxyz'[ids.size % 26]); return ids.get(v); };
    const o = D.at.keep(0, 0, 0);
    for (const y of [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]) { out.push('y=' + y + ' (columns local x 58..78 ->, rows local z -44..-28 down)'); for (let z = -44; z <= -28; z++) { let r = String(z).padStart(4) + ' '; for (let x = 58; x <= 78; x++) { const p = D.at.keep(x + .5, 0, z + .5); r += ch(w.getVoxel(Math.floor(p[0]), y, Math.floor(p[2]))); } out.push(r); } }
    out.push([...ids].map(([v, c]) => c + '=' + v).join(' '));
    return out.join('\n'); }));
} finally { await browser.close(); await server.close(); }
