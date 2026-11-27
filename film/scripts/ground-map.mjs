// The ground height over a rectangle of a film's world, as a text map (one character a block): where people can stand,
// where a step or a wall is. Place a walk from the map, not blind (a feast's lane crossed a one-metre step unseen).
//   node film/scripts/ground-map.mjs <page> <x0> <z0> <x1> <z1> [scene]
// The film exposes window.pilot.groundAt(x, z, scene) (episode 2 does). Each cell prints the height above the lowest
// cell in the map, rounded (0-9, + for more), with the x and z ruled every 5 blocks.
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const [page_, ...nums] = process.argv.slice(2);
const [x0, z0, x1, z1] = nums.slice(0, 4).map(Number), scene = nums[4];
if (!page_ || [x0, z0, x1, z1].some(Number.isNaN)) { console.error('usage: node film/scripts/ground-map.mjs <page> <x0> <z0> <x1> <z1> [scene]'); process.exit(2); }
const server = await createServer({ configFile: false, root: process.cwd(), cacheDir: 'node_modules/.vite-cinema-probe', optimizeDeps: { entries: [page_], include: ['three'], noDiscovery: true }, logLevel: 'warn', server: { port: 0, hmr: false, watch: { ignored: ['**/outputs/**'] } } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 320, height: 200 } });
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off`, { waitUntil: 'commit', timeout: 300000 });
  await page.waitForFunction(() => window.pilot?.ready && window.pilot?.groundAt, null, { timeout: 900000 });
  const rows = await page.evaluate(({ x0, z0, x1, z1, scene }) => {
    const out = [];
    for (let z = z0; z <= z1; z++) { const r = []; for (let x = x0; x <= x1; x++) r.push(window.pilot.groundAt(x + .5, z + .5, scene)); out.push(r); }
    return out;
  }, { x0, z0, x1, z1, scene });
  const lo = Math.min(...rows.flat());
  console.log(`ground above y ${lo.toFixed(2)}: x ${x0}..${x1} across, z ${z0}..${z1} down`);
  console.log('      ' + Array.from({ length: x1 - x0 + 1 }, (_, i) => ((x0 + i) % 5 === 0 ? '|' : ' ')).join(''));
  rows.forEach((r, k) => console.log(String(z0 + k).padStart(5) + ' ' + r.map(h => { const d = Math.round(h - lo); return d > 9 ? '+' : String(d); }).join('')));
} finally { await browser.close(); await server.close(); }
