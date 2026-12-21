// Every ruler of places.js REALMS through realmHost's three flash lenses (pockets/rulers.js): a sheet (a row a ruler, a
// column a lens) and what each holds, which way up, and whether it covers his face. A detached job:
//   node src/cinema/broken-blocks/episode-2/pockets/rulers.mjs <outDir>     -> <outDir>/rulers.jpg, rulers.json; "JOB DONE"
// The page is built once (Vite's build, a minute) and served as plain files (the bundle, then public/): Vite's dev server
// took over 35 minutes to load it on a busy machine, 2026-12-15, as it did for clip pages (film/README.md: run checks on a bundle).
import { chromium } from '@playwright/test';
import { build } from 'vite';
import http from 'node:http';
import path from 'node:path';
import { writeFileSync, mkdirSync, readFileSync, existsSync, statSync, renameSync } from 'node:fs';
const outDir = path.resolve(process.argv[2] ?? 'rulers'), bundle = path.join(outDir, 'bundle'); mkdirSync(outDir, { recursive: true });
const page_ = 'src/cinema/broken-blocks/episode-2/pockets/rulers.html';
const say = s => console.log(`[${new Date().toISOString().slice(11, 19)}] ${s}`);
say('building');
await build({ configFile: false, root: process.cwd(), base: '/', publicDir: false, logLevel: 'warn', build: { outDir: bundle, emptyOutDir: true, target: 'esnext', minify: false, reportCompressedSize: false, chunkSizeWarningLimit: 1e5, rollupOptions: { input: page_ } } });
renameSync(path.join(bundle, page_), path.join(bundle, 'index.html'));
say('built');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => {
  const u = decodeURIComponent(new URL(req.url, 'http://x').pathname), rel = u === '/' ? 'index.html' : u.slice(1);
  for (const root of [bundle, path.resolve('public')]) { const f = path.join(root, rel); if (f.startsWith(root) && existsSync(f) && statSync(f).isFile()) { res.writeHead(200, { 'content-type': TYPES[path.extname(f)] ?? 'application/octet-stream' }); res.end(readFileSync(f)); return; } }
  res.writeHead(404); res.end();
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 700, height: 420 } });
  page.on('console', m => { const t = m.text(); if (/pocket/.test(t) || m.type() === 'error') say(`page ${m.type()}: ${t.slice(0, 2000)}`); });
  page.on('pageerror', e => say(`page error: ${e.message}`));
  page.on('requestfailed', r => say(`page request failed: ${r.url()}`));
  page.on('response', r => { if (r.status() >= 400) say(`page ${r.status()}: ${r.url()}`); });
  say('loading');
  await page.goto(`http://127.0.0.1:${server.address().port}/`, { waitUntil: 'commit', timeout: 300000 });
  await page.waitForFunction(() => window.__rulers, null, { timeout: 2400000, polling: 2000 });
  const r = await page.evaluate(() => window.__rulers);
  if (r.error) throw new Error(r.error);
  writeFileSync(path.join(outDir, 'rulers.jpg'), Buffer.from(r.sheet, 'base64')); delete r.sheet;
  writeFileSync(path.join(outDir, 'rulers.json'), JSON.stringify(r, null, 1));
  for (const x of r.rulers) for (const l of x.lenses) say(`${x.realm} ${x.ruler} ${l.kind}: side ${l.side}, held or hands over his face ${l.over}/${l.of}; ${l.held.map(h => `${h.name} (${h.hand}, ${h.kind ?? '?'}, ${h.hold ?? '-'})${h.upY != null ? ` up ${h.upY.toFixed(2)}` : ''}`).join(', ') || 'holds nothing'}`);
  say(`sheet ${path.join(outDir, 'rulers.jpg')}`);
  say('JOB DONE');
} catch (e) { say(`FAILED ${e.stack ?? e}`); process.exitCode = 1; } finally { await browser.close().catch(() => {}); server.close(); }
process.exit(process.exitCode ?? 0);
