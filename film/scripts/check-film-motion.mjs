// Check that everyone in a film moves like a person (film/guides/CHARACTER.md): nobody slides over the ground
// without stepping, walks sideways to the way they face, jumps across a scene, or walks into someone else.
// The film's director provides the check as window.pilot.checkMotion() (claudeDirector.js).
//   node film/scripts/check-film-motion.mjs iron-door.html [--from=0] [--to=120] [--step=0.0417]
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import path from 'node:path';
import { recordCheck } from './checkStamps.mjs';
import { clipQuery } from './clipQuery.mjs'; // --clip: set up only the stretch this check sweeps (film/BUILDER_CRITIC.md, speed-up 1)

const page_ = process.argv[2];
if (!page_) throw new Error('usage: node film/scripts/check-film-motion.mjs <page.html> [--from=s] [--to=s] [--step=s]');
const arg = name => { const a = process.argv.find(a => a.startsWith(`--${name}=`)); return a ? Number(a.split('=')[1]) : undefined; };
const server = await createServer({ configFile: false, root: path.resolve('.'), cacheDir: 'node_modules/.vite-film-keyframes', optimizeDeps: { entries: [page_], include: ['three'], noDiscovery: true }, logLevel: 'warn', server: { host: '127.0.0.1', port: 3015, hmr: false, watch: { ignored: ['**/outputs/**'] } } });
let browser;
try {
  await server.listen();
  browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1360, height: 960 } });
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?${clipQuery()}export&cine=off&samples=1`, { waitUntil: 'commit', timeout: 300000 });
  await page.waitForFunction(() => window.pilot?.checkMotion, null, { timeout: +process.env.CHECK_LOAD_MS || 600000 }).catch(e => { console.error(errors.join('\n')); throw e; });
  const found = await page.evaluate(o => window.pilot.checkMotion(o), { from: arg('from'), to: arg('to'), step: arg('step') });
  const clock = s => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`;
  for (const f of found) console.log(`${clock(f.from).padStart(7)}-${clock(f.to).padEnd(7)} ${f.who} ${f.kind}: ${f.why}`);
  console.log(found.length ? `${found.length} problem(s)` : 'clean: everyone steps, faces where they go, and keeps out of each other');
  if (errors.length) console.error(errors.join('\n'));
  await recordCheck(page_, 'motion', { from: arg('from') ?? 0, to: arg('to') ?? Infinity, problems: found.length });
  process.exitCode = found.length ? 1 : 0;
} finally { await browser?.close(); await server.close(); }
