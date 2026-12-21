// evaluates a JS expression in the clip's page with d = window.pilot.debug and prints it: node on-bundle.mjs <bundle> probe.mjs <page> "<expr>" <outDir (unused)>
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import { readFileSync } from 'node:fs';
let [page_, expr = '1'] = process.argv.slice(2).filter(a => !a.startsWith('--')); if (expr.startsWith('@')) expr = readFileSync(expr.slice(1), 'utf8');
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  page.on('console', m => { if (['error','warning'].includes(m.type()) || /clip26/.test(m.text())) console.log('[page]', m.type(), m.text().slice(0, 500)); }); page.on('pageerror', e => console.log('[pageerror]', String(e.stack ?? e).slice(0, 900)));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 150000 });
  console.log(await page.evaluate(async e => { const p = window.pilot, d = p.debug, AF = Object.getPrototypeOf(async function () {}).constructor; return JSON.stringify(await new AF('d', 'p', 'return (' + e + ')')(d, p)); }, expr));
} finally { await browser.close(); await server.close(); }
