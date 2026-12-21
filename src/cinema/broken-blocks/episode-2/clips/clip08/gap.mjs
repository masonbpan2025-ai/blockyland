// the distance between the two horses' places over the gallop and the gate (the lanes are 2.4 m apart, Bors 2 m back): min over every frame of S.gallop..END
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const [page_] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  page.on('pageerror', e => console.log('PAGEERROR', e.message));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready && window.pilot?.debug, null, { timeout: 600000 });
  const out = await page.evaluate(() => { const d = window.pilot.debug, E = window.pilot.times, r = { min: 99, at: 0, world: !!d.stage?.world }; for (let t = 23.0; t < 29.6; t += 1 / 30) { const g = d.gapAt(t); if (g < r.min) { r.min = +g.toFixed(2); r.at = +t.toFixed(2); } } return r; });
  console.log(JSON.stringify(out));
} finally { await browser.close(); await server.close(); }
