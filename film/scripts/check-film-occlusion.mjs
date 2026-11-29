// A shot whose lens sits right behind something (src/cinema/cineOcclusion.js): for the start, middle and end of every
// shot, the share of the frame's middle band covered by anything within 1.4 m of the camera; a shot over 20% is listed.
//   node film/scripts/check-film-occlusion.mjs <page> [--from=s] [--to=s] [--near=1.4] [--max=.2]
// The film exposes window.pilot.nearCover(t) (episode 2 does). Look at each listed shot: a hand or a sword swinging
// through the foreground for a moment can be fine; a back, a post or a wall across the frame is not.
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import { clipQuery } from './clipQuery.mjs'; // --clip: set up only the stretch this check sweeps (film/BUILDER_CRITIC.md, speed-up 1)
const [page_, ...rest] = process.argv.slice(2);
if (!page_) { console.error('usage: node film/scripts/check-film-occlusion.mjs <page.html> [--from=s] [--to=s] [--near=1.4] [--max=.2]'); process.exit(2); }
const arg = (k, d) => rest.find(a => a.startsWith(`--${k}=`))?.slice(k.length + 3) ?? d;
const from = +arg('from', 0), to = arg('to') === undefined ? null : +arg('to'), near = +arg('near', 1.4), max = +arg('max', .2);
const server = await createServer({ configFile: false, root: process.cwd(), cacheDir: 'node_modules/.vite-cinema-probe', optimizeDeps: { entries: [page_], include: ['three'], noDiscovery: true }, logLevel: 'warn', server: { port: 0, hmr: false, watch: { ignored: ['**/outputs/**'] } } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
let found = [];
try {
  const page = await browser.newPage({ viewport: { width: 640, height: 400 } });
  page.on('pageerror', e => console.log('PAGEERROR', e.message));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?${clipQuery()}export&cine=off`, { waitUntil: 'commit', timeout: 300000 });
  await page.waitForFunction(() => window.pilot?.ready && window.pilot?.renderFrame, null, { timeout: 900000 });
  if (!(await page.evaluate(() => typeof window.pilot.nearCover === 'function'))) { console.log('this film does not expose pilot.nearCover (src/cinema/cineOcclusion.js)'); process.exit(2); }
  found = await page.evaluate(({ from, to, near, max }) => {
    const P = window.pilot, list = P.shotList ? P.shotList() : P.shots(), out = [];
    for (const sh of list) {
      const end = sh.end ?? sh.at; if (end < from || sh.at > (to ?? Infinity) || end - sh.at < .1) continue;
      const covers = [.15, .5, .85].map(u => P.nearCover(sh.at + (end - sh.at) * u, { near }));
      const worst = Math.max(...covers);
      if (worst > max) out.push({ at: sh.at, end, name: sh.name, scene: sh.scene, covers });
    }
    return out;
  }, { from, to, near, max });
} finally { await browser.close(); await server.close(); }
const mmss = s => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`;
for (const f of found) console.log(`  ${mmss(f.at)}-${mmss(f.end)}  ${f.scene.padEnd(10)} "${f.name}": ${f.covers.map(c => Math.round(c * 100) + '%').join(' / ')} of the frame within ${near} m`);
console.log(found.length ? `${found.length} shot(s) with something in front of the lens` : 'clean');
process.exitCode = found.length ? 1 : 0;
