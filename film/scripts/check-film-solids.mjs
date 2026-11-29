// Check that nothing in a film goes through something solid: actors' bodies and beams against the film's solid props
// and the world's blocks, at every moment of a stretch of the film. Something that goes through a prop or a wall
// without breaking it reads as a mistake (src/cinema/CINEMA_GUIDELINES.md; the fight-scene skill, "Solid things").
// The film page provides the check as window.pilot.checkSolids() (ironFilm.js has one).
//   node film/scripts/check-film-solids.mjs iron-door.html [--from=565] [--to=700] [--step=0.083]
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import path from 'node:path';
import { recordCheck } from './checkStamps.mjs';
import { clipQuery } from './clipQuery.mjs'; // --clip: set up only the stretch this check sweeps (film/BUILDER_CRITIC.md, speed-up 1)

const page_ = process.argv[2];
if (!page_) throw new Error('usage: node film/scripts/check-film-solids.mjs <page.html> [--from=s] [--to=s] [--step=s] [--comic]');
const arg = name => { const a = process.argv.find(a => a.startsWith(`--${name}=`)); return a ? Number(a.split('=')[1]) : undefined; };
const comic = process.argv.includes('--comic');
const server = await createServer({ configFile: false, root: path.resolve('.'), cacheDir: 'node_modules/.vite-film-keyframes', optimizeDeps: { entries: [page_], include: ['three'], noDiscovery: true }, logLevel: 'warn', server: { host: '127.0.0.1', port: 3014, hmr: false, watch: { ignored: ['**/outputs/**'] } } });
let browser;
try {
  await server.listen();
  browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1360, height: 960 } });
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?${clipQuery()}export&cine=off&samples=1`, { waitUntil: 'commit', timeout: 300000 });
  await page.waitForFunction(() => window.pilot?.checkSolids, null, { timeout: 600000 }).catch(e => { console.error(errors.join('\n')); throw e; });
  const found = await page.evaluate(o => {
    let times;
    if (o.comic && window.pilot?.story?.lines) {
      const lines = window.pilot.story.lines, shots = window.pilot.shots?.() ?? [];
      const ts = lines.map(l => +(l.start + (l.duration ?? l.est ?? 2) * .45).toFixed(2));
      for (const s of shots) if (!lines.some(l => l.start < s.end && l.start + (l.duration ?? l.est ?? 2) > s.at)) ts.push(+((s.at + s.end) / 2).toFixed(2));
      times = [...new Set(ts)].sort((a, b) => a - b);
    }
    return window.pilot.checkSolids({ from: o.from, to: o.to, step: o.step, times });
  }, { from: arg('from'), to: arg('to'), step: arg('step'), comic });
  for (const f of found) console.log(`${f.from.toFixed(2).padStart(8)}-${f.to.toFixed(2).padEnd(8)} ${f.what} goes through ${f.through}`);
  console.log(found.length ? `${found.length} problem(s)` : 'clean: nothing goes through anything solid');
  if (errors.length) console.error(errors.join('\n'));
  await recordCheck(page_, 'solids', { from: arg('from') ?? 0, to: arg('to') ?? Infinity, problems: found.length, comic });
  process.exitCode = found.length ? 1 : 0;
} finally { await browser?.close(); await server.close(); }
