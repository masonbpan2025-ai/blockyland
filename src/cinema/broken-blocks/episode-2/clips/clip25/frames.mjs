// frames at given times (the film's own poster(t): the shot's lens, the lit picture) as a numbered sheet, to look at an arm move through its frames:
//   node film/scripts/on-bundle.mjs <bundle> src/cinema/broken-blocks/episode-2/clips/clip25/frames.mjs broken-blocks-ep2-clip25.html <t1,t2,...> <outDir>
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import { writeFileSync, mkdirSync } from 'node:fs';
const [page_, times = '1', outDir = 'frames'] = process.argv.slice(2).filter(a => !a.startsWith('--'));
mkdirSync(outDir, { recursive: true });
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  page.on('pageerror', e => console.log('PAGEERROR', e.message, String(e.stack || '').slice(0, 700)));
  page.on('console', m => { if (m.type() === 'error') console.log('CONSOLE', m.text().slice(0, 300)); else if (m.text().startsWith('[clip25]')) console.log(m.text().slice(0, 400)); });
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off${process.env.FRAMES_QS ?? ''}`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 300000 });
  for (const t of times.split(',').map(Number)) { const png = await page.evaluate(t => window.pilot.poster(t), t); writeFileSync(`${outDir}/t${t.toFixed(2)}.png`, Buffer.from(png, 'base64')); }
  console.log('frames', times);
} finally { await browser.close(); await server.close(); }
