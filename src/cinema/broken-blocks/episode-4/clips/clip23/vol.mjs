// positions of every figure (and the right fist and head) at the given times, after posing the frame: node on-bundle.mjs <bundle> this <page> <t1,t2> <outDir>; prints one line per figure (world metres), written to <outDir>/dump.txt too
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import { writeFileSync, mkdirSync } from 'node:fs';
const [page_, times = '1', outDir = 'frames'] = process.argv.slice(2).filter(a => !a.startsWith('--'));
mkdirSync(outDir, { recursive: true });
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } }); page.on('console', m => { if (['error'].includes(m.type())) console.log('[console]', m.text().slice(0, 300)); }); page.on('pageerror', e => console.log('[pageerror]', String(e).slice(0, 300)));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&physics=off`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 100000 });
  let out = '';
  for (const t of times.split(',').map(Number)) {
    await page.evaluate(t => window.pilot.poster(t), t);
    const rows=await page.evaluate(()=>{const v=window.pilot.debug.volley;return ['rel '+v.releases.map(x=>x.toFixed(2)).join(' '),'hit '+v.hits.map(x=>x.toFixed(2)).join(' ')];});
    out += `t=${t}\n` + rows.join('\n') + '\n';
  }
  console.log(out); writeFileSync(`${outDir}/dump.txt`, out);
} finally { await browser.close(); await server.close(); }
