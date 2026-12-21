// Galen's bow, string and arrow against the rock (the brief: 0.1 m clear in every frame of the draw, from the walk onto the ledge to the end of the shot):
//   node film/scripts/on-bundle.mjs <bundle> src/cinema/broken-blocks/episode-2/clips/clip07/ledge.mjs broken-blocks-ep2-clip07.html
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const [page_] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  page.on('pageerror', e => console.log('PAGEERROR', e.message));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready && window.pilot?.debug, null, { timeout: 600000 });
  const out = await page.evaluate(() => {
    const d = window.pilot.debug, world = d.stage.world, T = d.haldor.position.constructor, S = window.pilot.times, shots = window.pilot.shotsList;
    const t0 = shots.find(s => s.name === 'draw').at - 1.2, t1 = shots.find(s => s.name === 'stop').at, v = new T();
    const sample = () => { const pts = [];
      for (const root of [d.bow, d.arrow]) { root.updateMatrixWorld(true); root.traverse(o => { const g = o.geometry; if (!g || !(o.isMesh || o.isLine || o.isLineSegments) || !o.visible) return; const pa = g.attributes.position; if (!pa) return;
        for (let i = 0; i < pa.count; i += Math.max(1, Math.floor(pa.count / 300))) pts.push(v.fromBufferAttribute(pa, i).applyMatrix4(o.matrixWorld).clone()); }); }
      return pts; };
    const solid = (x, y, z) => world.getVoxel(Math.floor(x), Math.floor(y), Math.floor(z)) !== 0;
    let worst = 9, at = 0, where = null, n = 0;
    for (let t = t0; t <= t1; t += 1 / 30) {
      d.poseAt(t); const bowVis = d.bow.visible;
      for (const p of sample()) { n++;
        // the nearest solid block within .1 m: the point's own cell and the cells .1 m round it
        for (const [dx, dy, dz] of [[0, 0, 0], [.1, 0, 0], [-.1, 0, 0], [0, .1, 0], [0, -.1, 0], [0, 0, .1], [0, 0, -.1]]) if (solid(p.x + dx, p.y + dy, p.z + dz)) { const g = Math.hypot(dx, dy, dz); if (g < worst) { worst = g; at = t; where = [p.x, p.y, p.z].map(n => +n.toFixed(2)); } }
      }
    }
    return { from: t0, to: t1, points: n, nearestSolidWithin01: worst === 9 ? 'none: every bow, string and arrow point is at least 0.1 m clear of every block' : { gap: worst, at, where } };
  });
  console.log(JSON.stringify(out));
} finally { await browser.close(); await server.close(); }
