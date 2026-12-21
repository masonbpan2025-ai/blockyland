// frames with the cinematic renderer on (the lens blur, as the Theater plays it): node film/scripts/on-bundle.mjs <bundle> <this> <page> <t1,t2,...> <outDir>
//   node film/scripts/on-bundle.mjs <bundle> src/cinema/broken-blocks/episode-4/clips/clip02/frames.mjs broken-blocks-ep4-clip02.html <t1,t2,...> <outDir>
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import { writeFileSync, mkdirSync } from 'node:fs';
const [page_, times = '1', outDir = 'frames'] = process.argv.slice(2).filter(a => !a.startsWith('--'));
mkdirSync(outDir, { recursive: true });
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } }); page.on('console', m => { if (['error', 'warning'].includes(m.type())) console.log('[console]', m.type(), m.text().slice(0, 400)); }); page.on('pageerror', e => console.log('[pageerror]', String(e.stack ?? e).slice(0, 900)));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&physics=off&chrome=off&subs=off`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 100000 });
  for (const t of times.split(',').map(Number)) { const png = await page.evaluate(t => window.pilot.poster(t), t); writeFileSync(`${outDir}/t${t.toFixed(2)}.png`, Buffer.from(png, 'base64')); const info = ""; console.log(t, info); }
  console.log('frames', times);
} finally { await browser.close(); await server.close(); }
