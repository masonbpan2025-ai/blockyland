// Is every body in one piece, and does nothing held pass through it? (film/guides/CHARACTER.md, "Bodies in one piece",
// "Holding things") At the middle of every shot and
// every few seconds, every shown actor and every instance of the film's instanced crowds is checked for a part that
// touches no other part: a head floating over its body, an arm or a hat left behind. window.pilot.checkBodies
// (claudeDirector.js; crowds come from mount({ crowds })).
//   node film/scripts/check-film-bodies.mjs broken-blocks-gemini4.html [--step=2] [--tol=0.04]
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import path from 'node:path';
import { recordCheck } from './checkStamps.mjs';
import { clipQuery } from './clipQuery.mjs'; // --clip: set up only the stretch this check sweeps (film/BUILDER_CRITIC.md, speed-up 1)

const page_ = process.argv[2];
if (!page_) throw new Error('usage: node film/scripts/check-film-bodies.mjs <page.html> [--step=s] [--tol=m] [--comic] [--at=t1,t2,...]');
const arg = name => { const a = process.argv.find(a => a.startsWith(`--${name}=`)); return a ? Number(a.split('=')[1]) : undefined; };
const comic = process.argv.includes('--comic');
const server = await createServer({ configFile: false, root: path.resolve('.'), cacheDir: 'node_modules/.vite-film-keyframes', optimizeDeps: { entries: [page_], include: ['three'], noDiscovery: true }, logLevel: 'warn', server: { host: '127.0.0.1', port: 3016, strictPort: false, hmr: false, watch: { ignored: ['**/outputs/**'] } } });
let browser;
try {
  await server.listen();
  browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1360, height: 960 } });
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?${clipQuery()}export&cine=off&samples=1`, { waitUntil: 'commit', timeout: 300000 });
  await page.waitForFunction(() => window.pilot?.checkBodies, null, { timeout: +process.env.CHECK_LOAD_MS || 600000 }).catch(e => { console.error(errors.join('\n')); throw e; });
  const found = await page.evaluate(o => {
    let times = o.at;
    if (o.comic && window.pilot?.story?.lines) {
      const lines = window.pilot.story.lines, shots = window.pilot.shots?.() ?? [];
      const ts = lines.map(l => +(l.start + (l.duration ?? l.est ?? 2) * .45).toFixed(2));
      for (const s of shots) if (!lines.some(l => l.start < s.end && l.start + (l.duration ?? l.est ?? 2) > s.at)) ts.push(+((s.at + s.end) / 2).toFixed(2));
      times = [...new Set(ts)].sort((a, b) => a - b);
    }
    return window.pilot.checkBodies({ step: o.step, tol: o.tol, times });
  }, { step: arg('step'), tol: arg('tol'), comic, at: process.argv.find(a => a.startsWith('--at='))?.slice(5).split(',').map(Number) });
  const clock = s => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`;
  for (const f of found) console.log(f.kind === 'through'
    ? `${clock(f.from).padStart(7)}-${clock(f.to).padEnd(7)} ${f.who}: ${f.part}, ${f.gap} m deep (at ${f.at.map(clock).join(' ')})`
    : `${clock(f.from).padStart(7)}-${clock(f.to).padEnd(7)} ${f.who}: ${f.part} floats ${f.gap} m from the rest of the body (${f.n} sample(s))`);
  console.log(found.length ? `${found.length} problem(s)` : 'clean: every body is in one piece, and nothing held passes through it');
  if (errors.length) console.error(errors.join('\n'));
  await recordCheck(page_, 'bodies', { problems: found.length, comic });
  process.exitCode = found.length ? 1 : 0;
} finally { await browser?.close(); await server.close(); }
