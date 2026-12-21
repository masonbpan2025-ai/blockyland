// B-36b: what voxel is the solids check's "block" at the Jin lords' feet? node film/scripts/on-bundle.mjs <bundle> .../vox.mjs broken-blocks-ep2-clip20.html
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const [page_] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off`, { waitUntil: 'commit', timeout: 300000 });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 1500000 });
  const out = await page.evaluate(() => {
    const D = window.pilot.debug, w = D.stage.world, res = { proto: Object.getOwnPropertyNames(Object.getPrototypeOf(w)).join(' ').slice(0, 300), cells: [] };
    window.pilot.renderFrame(45.9); window.pilot.scene.updateMatrixWorld(true);
    for (const n of ['tusker', 'george']) { const f = window.pilot.cast.find(c => c.name === n); if (f) res[n] = [f.position.x, f.position.y, f.position.z].map(v => +v.toFixed(2)); }
    for (const [x, z] of [[28, -2540], [26, -2539], [26, -2538], [28, -2539]]) for (const y of [3, 4, 5, 6]) res.cells.push([x, y, z, w.getVoxel(x, y, z)]);
    return res;
  });
  console.log(JSON.stringify(out));
} finally { await browser.close(); await server.close(); }
