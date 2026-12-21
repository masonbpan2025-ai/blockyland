// stills at given times from a built bundle: node on-bundle.mjs <bundle> clip20/stills.mjs broken-blocks-1-clip20.html <outdir> <t> <t> ...   (page name picks the clip)
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import fs from 'node:fs';
const args = process.argv.slice(2).filter(a => !a.endsWith('.html')), outDir = args[0], times = args.slice(1).map(Number).filter(n => !isNaN(n)), pageName = process.argv.slice(2).find(a => a.endsWith('.html'));
fs.mkdirSync(outDir, { recursive: true });
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn' }); await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 1100, height: 900 } });
  page.on('console', m => console.log('[page]', m.text().slice(0, 200))); page.on('pageerror', e => console.log('[pageerror]', String(e).slice(0, 300)));
  await page.goto(`${server.resolvedUrls.local[0]}${pageName}?export`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 360000 });
  for (const t of times) { await page.evaluate(t => window.pilot.renderFrame(t), t); await page.screenshot({ path: `${outDir}/t${t.toFixed(2)}.png` }); }
  console.log('wrote', times.length, 'stills to', outDir);
} finally { await browser.close(); await server.close(); }
