// probe.mjs <page> <t,...> <js expr evaluated in the page after poster(t), with t bound>: prints the expr's JSON per time. Run with on-bundle.mjs.
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const [page_, times = '1', expr = '1'] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
  page.on('console', m => { const s = m.text(); if (/error|probe/i.test(s)) console.log('[page]', s.slice(0, 300)); });
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 300000 });
  for (const t of times.split(',').map(Number)) { const r = await page.evaluate(async ({ t, expr }) => { await window.pilot.poster(t); return JSON.stringify(eval(expr)); }, { t, expr }); console.log('t', t, r); }
} finally { await browser.close(); await server.close(); }
