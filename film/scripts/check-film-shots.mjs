// Check every shot of a film against the camera rules of CINEMA_GUIDELINES.md §5: nothing within reach of the lens
// covering the picture, no lens inside a block, and the actor who is speaking in the picture and not hidden. The film
// page provides the check as window.pilot.checkShots() (ironFilm.js has one).
//   node film/scripts/check-film-shots.mjs iron-door.html
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import path from 'node:path';
import { recordCheck } from './checkStamps.mjs';
import { clipQuery } from './clipQuery.mjs'; // --clip: set up only the stretch this check sweeps (film/BUILDER_CRITIC.md, speed-up 1)

const page_ = process.argv[2];
if (!page_) throw new Error('usage: node film/scripts/check-film-shots.mjs <page.html> [--comic]');
const comic = process.argv.includes('--comic');
const server = await createServer({ configFile: false, root: path.resolve('.'), cacheDir: 'node_modules/.vite-film-keyframes', optimizeDeps: { entries: [page_], include: ['three'], noDiscovery: true }, logLevel: 'warn', server: { host: '127.0.0.1', port: 3022, hmr: false, watch: { ignored: ['**/outputs/**'] } } });
let browser;
try {
  await server.listen();
  browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1360, height: 960 } });
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?${clipQuery()}samples=1`, { waitUntil: 'commit', timeout: 300000 });
  await page.waitForFunction(() => window.pilot?.checkShots, null, { timeout: +process.env.CHECK_LOAD_MS || 600000 }).catch(e => { console.error(errors.join('\n')); throw e; });
  const problems = await page.evaluate(isComic => {
    let times;
    if (isComic && window.pilot?.story?.lines) {
      const lines = window.pilot.story.lines, shots = window.pilot.shots?.() ?? [];
      const ts = lines.map(l => +(l.start + (l.duration ?? l.est ?? 2) * .45).toFixed(2));
      for (const s of shots) if (!lines.some(l => l.start < s.end && l.start + (l.duration ?? l.est ?? 2) > s.at)) ts.push(+((s.at + s.end) / 2).toFixed(2));
      times = [...new Set(ts)].sort((a, b) => a - b);
    }
    return window.pilot.checkShots({ times });
  }, comic);
  for (const p of problems) console.log(`${p.shot.padEnd(24)} ${String(p.t).padStart(7)} s  ${p.problem}`);
  console.log(problems.length ? `${problems.length} problem(s)` : 'clean');
  if (errors.length) console.error(errors.join('\n'));
  await recordCheck(page_, 'shots', { problems: problems.length, comic });
  process.exitCode = problems.length ? 1 : 0;
} finally { await browser?.close(); await server.close(); }
