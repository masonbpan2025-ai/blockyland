// Clip 6's own look (the builder's probe, not a check): the page loaded (from the source, or a bundle through on-bundle.mjs), its console's clip06 lines
// and any page error printed, and frames drawn at the given times, with the lens blur (as the Theater plays it) unless --flat.
//   node src/cinema/broken-blocks/episode-4/clips/clip06/look.mjs <page> <t1,t2,...> <outDir> [--flat] [--eval=<js>]
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import { writeFileSync, mkdirSync, rmSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const args = process.argv.slice(2), flat = args.includes('--flat'), evf = args.find(a => a.startsWith('--evalfile='))?.slice(11), ev = evf ? readFileSync(evf, 'utf8') : args.find(a => a.startsWith('--eval='))?.slice(7);
const [page_, times = '1', outDir = 'frames'] = args.filter(a => !a.startsWith('--'));
mkdirSync(outDir, { recursive: true });
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  page.on('console', m => { const s = m.text(); if (/clip06|rror|warn/i.test(s)) console.log('[console]', s.slice(0, 600)); });
  page.on('pageerror', e => console.log('[pageerror]', String(e?.stack ?? e).slice(0, 900)));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&physics=off${flat ? '&cine=off' : ''}`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 1200000 });
  console.log('ready');
  if (ev) console.log('[eval]', JSON.stringify(await page.evaluate(ev)).slice(0, 4000));
  for (const t of times.split(',').filter(Boolean).map(Number)) { const png = await page.evaluate(t => window.pilot.poster(t), t); const f = `${outDir}/t${Math.round(t * 1000)}`; writeFileSync(f + '.png', Buffer.from(png, 'base64')); execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', f + '.png', '-q:v', '3', f + '.jpg']); rmSync(f + '.png'); }   // (t<ms>.jpg: beat-sheet.mjs reads them)
  console.log('frames', times);
} finally { await browser.close(); await server.close(); }
