// the fourth's near miss: node film/scripts/on-bundle.mjs <bundle> <this> broken-blocks-ep4-clip08.html <t1,t2,...> <out>   (prints the blade-to-face distance of the engine's cut, clear of the head's cube)
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const [page_, times = '14.5'] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 1200000 });
  const out = await page.evaluate(ts => ts.map(t => window.pilot.debug.missAt(t)), times.split(',').map(Number));
  console.log('TC', await page.evaluate(() => window.pilot.debug.TC)); for (const o of out) console.log(JSON.stringify(o));
  console.log('probe done');
} finally { await browser.close(); await server.close(); }
