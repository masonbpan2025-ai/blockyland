// the war-room map's picture (the canvas on the table's top) written to a file: node film/scripts/on-bundle.mjs <bundle> src/cinema/broken-blocks/episode-2/clips/clip10/map.mjs broken-blocks-ep2-clip10.html <out.png>
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import { writeFileSync } from 'node:fs';
const [page_, out = 'map.png'] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  page.on('pageerror', e => console.log('PAGEERROR', e.message));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready && window.pilot?.debug, null, { timeout: 600000 });
  const url = await page.evaluate(() => window.pilot.debug.sets.face.material.map.image.toDataURL('image/png'));
  writeFileSync(out, Buffer.from(url.split(',')[1], 'base64')); console.log('wrote', out);
} finally { await browser.close(); await server.close(); }
