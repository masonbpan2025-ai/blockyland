// RP-14: the same frame with and without lensCull (node film/scripts/on-bundle.mjs <bundle> .../clip14/probeCull.mjs broken-blocks-ep2-clip14.html <t> <outDir>)
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import { writeFileSync, mkdirSync } from 'node:fs';
const [page_, t0 = '39.7', outDir = 'cull'] = process.argv.slice(2).filter(a => !a.startsWith('--'));
mkdirSync(outDir, { recursive: true });
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  page.on('pageerror', e => console.log('PAGEERROR', e.message));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready && window.pilot?.debug?.CULL, null, { timeout: 900000 });
  const a = await page.evaluate(t => window.pilot.poster(+t), t0); writeFileSync(`${outDir}/with.png`, Buffer.from(a, 'base64'));
  await page.evaluate(() => window.pilot.debug.CULL.remove());
  const b = await page.evaluate(t => window.pilot.poster(+t), t0); writeFileSync(`${outDir}/without.png`, Buffer.from(b, 'base64'));
  console.log('done');
} finally { await browser.close(); await server.close(); }
