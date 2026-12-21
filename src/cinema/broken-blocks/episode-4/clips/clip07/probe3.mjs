import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const [page_] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 1200000 });
  const out = await page.evaluate(() => {
    const d = window.pilot.debug, res = {};
    for (const n of ['caspian', 'hugh', 'xavier', 'jorah', 'duke']) { const f = d[n]; res[n] = { name: f.name, face: f.face ? Object.keys(f.face).slice(0, 14).join(',') : null, hasPose: typeof f.face?.pose, ud: Object.keys(f.userData).join(',').slice(0, 200), visible: f.visible }; }
    return res;
  });
  console.log(JSON.stringify(out, null, 1));
} finally { await browser.close(); await server.close(); }
