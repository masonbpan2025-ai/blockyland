// B-37: frames at given times as t<ms>.jpg (what film/scripts/beat-sheet.mjs reads), the film's own poster(t): the shot's lens, the lit picture
//   node film/scripts/on-bundle.mjs <bundle> src/cinema/broken-blocks/episode-2/clips/clip21/frames37.mjs broken-blocks-ep2-clip21.html <t1,t2,...> <outDir>
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import { mkdirSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';
const [page_, times = '1', outDir = 'frames'] = process.argv.slice(2).filter(a => !a.startsWith('--'));
mkdirSync(outDir, { recursive: true });
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  page.on('pageerror', e => console.log('PAGEERROR', e.message, String(e.stack || '').slice(0, 700)));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off${process.env.FRAMES_QS ?? ''}`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 1800000 });
  for (const t of times.split(',').map(Number)) {
    const png = await page.evaluate(t => window.pilot.poster(t), t);
    const jpg = await sharp(Buffer.from(png, 'base64')).jpeg({ quality: 88 }).toBuffer();
    writeFileSync(`${outDir}/t${String(Math.round(t * 1000)).padStart(5, '0')}.jpg`, jpg);
  }
  console.log('frames', times);
} finally { await browser.close(); await server.close(); }
