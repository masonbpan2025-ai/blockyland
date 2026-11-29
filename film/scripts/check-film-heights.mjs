// Check that no body in a film rises or drops suddenly (film/guides/CHARACTER.md, HORSE_RIDING.md): a person, a
// horse or a mob lifted a block high by something on the ground (a low rise, a crate, a plant the ground height counts)
// shows as a body that jumps up in one frame. Uses the director's motion check (window.pilot.checkMotion, the 'lurches'
// rule: more than --lurch metres, 0.3 by default, in one frame, unless thrown, flying or mounting).
//   node film/scripts/check-film-heights.mjs broken-blocks-2.html [--from=s] [--to=s] [--lurch=0.3]
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import path from 'node:path';
import { clipQuery } from './clipQuery.mjs'; // --clip: set up only the stretch this check sweeps (film/BUILDER_CRITIC.md, speed-up 1)

const page_ = process.argv[2];
if (!page_) throw new Error('usage: node film/scripts/check-film-heights.mjs <page.html> [--from=s] [--to=s] [--lurch=m]');
const arg = name => { const a = process.argv.find(a => a.startsWith(`--${name}=`)); return a ? Number(a.split('=')[1]) : undefined; };
const server = await createServer({ configFile: false, root: path.resolve('.'), cacheDir: 'node_modules/.vite-film-keyframes', optimizeDeps: { entries: [page_], include: ['three'], noDiscovery: true }, logLevel: 'warn', server: { host: '127.0.0.1', port: 3016, hmr: false, watch: { ignored: ['**/outputs/**'] } } });
let browser;
try {
  await server.listen();
  browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1360, height: 960 } });
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?${clipQuery()}export&cine=off&samples=1`, { waitUntil: 'commit', timeout: 300000 });
  await page.waitForFunction(() => window.pilot?.checkMotion, null, { timeout: 600000 }).catch(e => { console.error(errors.join('\n')); throw e; });
  const found = (await page.evaluate(o => window.pilot.checkMotion(o), { from: arg('from'), to: arg('to'), lurch: arg('lurch') }))
    .filter(f => f.kind === 'lurches');
  const clock = s => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`;
  for (const f of found) console.log(`${clock(f.from).padStart(7)}-${clock(f.to).padEnd(7)} ${f.who} ${f.why}`);
  console.log(found.length ? `${found.length} sudden height change(s)` : 'clean: no body rises or drops suddenly');
  if (errors.length) console.error(errors.join('\n'));
  process.exitCode = found.length ? 1 : 0;
} finally { await browser?.close(); await server.close(); }
