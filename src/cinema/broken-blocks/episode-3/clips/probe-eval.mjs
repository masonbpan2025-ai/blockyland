// probe: evaluate an expression in the page (window.pilot.debug as `d`, the clip's poster(t) available): onb.ps1 <n> ../probe-eval.mjs "<expr using d, async ok>" <outSubdir>
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import { readFileSync } from 'node:fs';
let [page_, expr = '1', outDir = 'x'] = process.argv.slice(2).filter(a => !a.startsWith('--')); if (expr.startsWith('@')) expr = readFileSync(expr.slice(1), 'utf8');
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen(); const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 480, height: 270 } });
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 300000 });
  const out = await page.evaluate(async src => { const d = window.pilot.debug; const f = new Function('d', 'pilot', 'return (async () => (' + src + '))()'); return JSON.stringify(await f(d, window.pilot), (k, v) => (typeof v === 'number' ? +v.toFixed(3) : v)); }, expr);
  console.log(out);
} finally { await browser.close(); await server.close(); }
