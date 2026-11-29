// Flickering clothing and armour, measured in pixels (film/guides/CHARACTER.md, "Layers that do not flicker"):
// node film/scripts/check-film-flicker.mjs <page> [--times=2,6,12] [--no-orbit] [--min=10] [--size=1920x1080] [--depth='[{"factor":0,"units":1},{"factor":0.25,"units":2}]']
// The film exposes window.pilot.flicker (src/cinema/cineFlicker.js): at each time it draws the figures in id colours
// from the film's camera and from close views round them at grazing angles, moves figures and camera together by a few
// millimetres, and lists the pairs of pieces whose pixels change hands (z-fighting). check-film-outfits.mjs finds flush
// faces from geometry and trusts the depth steps; this one sees flicker that changes as the view moves. It is blind to
// stripes that stay put (the shift cancels in three.js's double-precision matrices: it missed the skill test's crown),
// so look at close-ups of every costume at a grazing angle too.
// --depth tries another depth step (outfitLayers.js DEPTH_STEP) without changing the code: compare settings with it.
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import { clipQuery } from './clipQuery.mjs'; // --clip: set up only the stretch this check sweeps (film/BUILDER_CRITIC.md, speed-up 1)
const [page_, ...rest] = process.argv.slice(2);
if (!page_) { console.error('usage: node film/scripts/check-film-flicker.mjs <page.html> [--times=..] [--no-orbit] [--min=10] [--depth=json]'); process.exit(2); }
const arg = k => rest.find(a => a.startsWith(`--${k}=`))?.slice(k.length + 3);
const times = arg('times')?.split(',').map(Number), minPixels = +(arg('min') ?? 10), orbit = !rest.includes('--no-orbit');
const size = arg('size')?.split('x').map(Number);
const depths = arg('depth') ? [].concat(JSON.parse(arg('depth'))) : [null];
const server = await createServer({ configFile: false, root: process.cwd(), cacheDir: 'node_modules/.vite-cinema-probe', optimizeDeps: { entries: [page_], include: ['three'], noDiscovery: true }, logLevel: 'warn', server: { port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
let exit = 0;
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 640 } });
  page.on('pageerror', e => console.log('PAGEERROR', e.message));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?${clipQuery()}export&cine=off`, { waitUntil: 'commit', timeout: 300000 });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 600000 });
  if (!(await page.evaluate(() => typeof window.pilot.flicker === 'function'))) { console.log('this film does not expose pilot.flicker (src/cinema/cineFlicker.js)'); process.exit(2); }
  for (const depth of depths) {
    const found = await page.evaluate(o => window.pilot.flicker(o), { times, orbit, minPixels, size, depth: depth ?? undefined });
    if (depth) console.log(`depth step ${JSON.stringify(depth)}:`);
    const byPair = new Map();
    for (const f of found) { const k = `${f.a}  /  ${f.b}`; const p = byPair.get(k); if (!p || p.pixels < f.pixels) byPair.set(k, { ...f, n: (p?.n ?? 0) + 1 }); else p.n++; }
    for (const [k, f] of [...byPair].sort((a, b) => b[1].pixels - a[1].pixels)) console.log(`  ${k}: up to ${f.pixels} px (at ${f.t} s, ${f.view}; ${f.n} view(s))`);
    console.log(found.length ? `${byPair.size} flickering pair(s)` : 'clean');
    if (found.length) exit = 1;
  }
} finally { await browser.close(); await server.close(); }
process.exitCode = exit;
