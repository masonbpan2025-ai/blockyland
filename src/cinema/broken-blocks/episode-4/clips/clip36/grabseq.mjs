// consecutive frames of another clip's bundle, clean (chrome and subs off), each run primed one frame before so the previous-frame blend is the natural one:
//   node film/scripts/on-bundle.mjs <bundle> <this> <page> <t0[:n],t0[:n],...> <outDir>     frames land in <outDir>/g<k>_<i>.png (k the group, i the frame)
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import { writeFileSync, mkdirSync } from 'node:fs';
const [page_, groups = '1:9', outDir = 'frames'] = process.argv.slice(2).filter(a => !a.startsWith('--'));
mkdirSync(outDir, { recursive: true });
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } }); page.on('pageerror', e => console.log('[pageerror]', String(e).slice(0, 300)));
  await page.addInitScript(() => { const n = () => {}; CanvasRenderingContext2D.prototype.fillText = n; CanvasRenderingContext2D.prototype.strokeText = n; });   // no captions of the other clip on the frames
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&physics=off&chrome=off&subs=off`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 100000 });
  let k = 0;
  for (const g of groups.split(',')) {
    const [t0, n = 9] = g.split(':').map(Number);
    await page.evaluate(t => window.pilot.poster(t), Math.max(0, t0 - 1 / 30));
    for (let i = 0; i < n; i++) { const png = await page.evaluate(t => window.pilot.poster(t), t0 + i / 30); writeFileSync(`${outDir}/g${k}_${i}.png`, Buffer.from(png, 'base64')); }
    console.log('group', k, t0, n); k++;
  }
} finally { await browser.close(); await server.close(); }
