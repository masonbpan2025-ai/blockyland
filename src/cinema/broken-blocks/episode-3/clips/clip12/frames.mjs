// frames at given times (the film's own poster(t): the shot's lens, the lit picture) as a numbered sheet, to look at an arm move through its frames:
//   node film/scripts/on-bundle.mjs <bundle> src/cinema/broken-blocks/episode-3/clips/clip02/frames.mjs broken-blocks-ep3-clip02.html <t1,t2,...> <outDir>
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
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 300000 });
  for (const t of times.split(',').map(Number)) { const png = await page.evaluate(t => window.pilot.poster(t), t); writeFileSync(`${outDir}/t${t.toFixed(2)}.png`, Buffer.from(png, 'base64')); const info = await page.evaluate(() => { const d = window.pilot.debug, r = o => o.position.toArray().map(v => +v.toFixed(2)); return JSON.stringify({ haldor: r(d.haldor), vis: d.haldor.visible, galen: r(d.galen), elder: r(d.elder), m0: r(d.masons[0]), m1: r(d.masons[1]), m2: r(d.masons[2]), cam: r(d.stage.camera) }); }); console.log(t, info); }
  console.log('frames', times);
} finally { await browser.close(); await server.close(); }
