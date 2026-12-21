// the meshes near x 2917 on Luvale's plain: node film/scripts/on-bundle.mjs <bundle> .../clip11/wheat.mjs broken-blocks-ep2-clip11.html
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const [page_] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready && window.pilot?.debug, null, { timeout: 600000 });
  const out = await page.evaluate(() => { const T = window.pilot.THREE, sc = window.pilot.debug.stage.scene ?? null, res = []; if (!sc) return 'no scene';
    sc.updateMatrixWorld(true); sc.traverse(o => { if (!o.isMesh) return; const b = new T.Box3().setFromObject(o), s = b.getSize(new T.Vector3()), c = b.getCenter(new T.Vector3()); if (Math.abs(c.x - 2917.3) < 3 && s.y < 1.5 && s.x > 8) res.push([o.type, o.isInstancedMesh, o.name, c.toArray().map(v => +v.toFixed(2)), s.toArray().map(v => +v.toFixed(2)), o.parent?.name]); }); return res; });
  console.log(JSON.stringify(out));
} finally { await browser.close(); await server.close(); }
