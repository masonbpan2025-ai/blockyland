// frames with the cinematic renderer on (the lens blur, as the Theater plays it): node film/scripts/on-bundle.mjs <bundle> <this> <page> <t1,t2,...> <outDir>
//   node film/scripts/on-bundle.mjs <bundle> src/cinema/broken-blocks/episode-4/clips/clip02/frames.mjs broken-blocks-ep4-clip02.html <t1,t2,...> <outDir>
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import { writeFileSync, mkdirSync } from 'node:fs';
const [page_, times = "1", outDir = "frames"] = process.argv.slice(2).filter(a => !a.startsWith('--'));
mkdirSync(outDir, { recursive: true });
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&physics=off`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 1200000 });
  const out = await page.evaluate(() => { const { stage, F } = window.pilot.debug, w = stage.world, rows = {};
    for (let z = 10; z <= 47; z += 2) { const row = []; for (let x = -150; x <= -40; x += 2) { const wx = x - 2480, wz = z + 32; let h = null; for (let y = Math.floor(F) + 9; y >= Math.floor(F) - 4; y--) { if (w.getVoxel(wx, y, wz)) { h = y + 1 - F; break; } } row.push(h === 0 || h === null ? '.' : h > 9 ? '#' : h); } rows[z] = row.join(''); }
    return rows; });
  writeFileSync(`${outDir}/ground.json`, JSON.stringify(out, null, 1)); console.log(JSON.stringify(out, null, 1));
} finally { await browser.close(); await server.close(); }
