// Render a film's key frames for review (stills only, never a video): loads the film page, takes the list in
// window.pilot.keyframes ([{ id, t, title }]), saves outputs/<theme>/civ-<set>-keyframes/<id>.png and frames.json, which
// story-review.html?set=<set> shows beside the storyline.
//   node film/scripts/film-keyframes.mjs iron-door.html irondoor [--samples=8] [id ...]
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import path from 'node:path';
import { outputDir } from '../../scripts/outputDirs.mjs';

const args = process.argv.slice(2), [page_, set] = args.filter(a => !a.startsWith('--')), only = args.filter(a => !a.startsWith('--')).slice(2);
const samples = args.find(a => a.startsWith('--samples='))?.slice(10) ?? '8';
if (!page_ || !set) throw new Error('usage: node film/scripts/film-keyframes.mjs <page.html> <set> [--samples=N] [id ...]');
const output = outputDir(`civ-${set}-keyframes`); await mkdir(output, { recursive: true });
const server = await createServer({ configFile: false, root: path.resolve('.'), cacheDir: 'node_modules/.vite-film-keyframes', optimizeDeps: { entries: [page_], include: ['three'], noDiscovery: true }, logLevel: 'warn', server: { host: '127.0.0.1', port: 3019, hmr: false, watch: { ignored: ['**/outputs/**'] } } });
let browser;
try {
  await server.listen();
  browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1360, height: 960 } });
  const errors = []; page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&samples=${samples}`, { waitUntil: 'commit', timeout: 300000 });
  await page.waitForFunction(() => window.pilot?.keyframes, null, { timeout: 600000 }).catch(e => { console.error(errors.join('\n')); throw e; });
  const frames = await page.evaluate(() => window.pilot.keyframes);
  for (const f of frames.filter(f => !only.length || only.includes(f.id))) {
    const t0 = Date.now(), png = await page.evaluate(t => window.pilot.poster(t), f.t);
    await writeFile(path.join(output, `${f.id}.png`), Buffer.from(png, 'base64'));
    console.log(`${f.id}  t=${f.t}  ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  }
  // keep the frames of a partial run listed
  const listFile = path.join(output, 'frames.json');
  await writeFile(listFile, JSON.stringify(frames.map(f => ({ id: f.id, title: f.title, time: `${Math.floor(f.t / 60)}:${String(Math.floor(f.t % 60)).padStart(2, '0')}` })), null, 1));
  if (errors.length) { console.error(errors.slice(0, 20).join('\n')); process.exitCode = 1; }
} finally { await browser?.close(); await server.close(); }
