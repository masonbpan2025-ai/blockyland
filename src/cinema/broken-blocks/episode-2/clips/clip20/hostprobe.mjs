// B-36: is Luvale's host drawn? Lists every InstancedMesh in the scene at the given times (count, visible, first instance's place).
//   node film/scripts/on-bundle.mjs <bundle> src/cinema/broken-blocks/episode-2/clips/clip20/hostprobe.mjs broken-blocks-ep2-clip20.html <t1,t2,...>
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const [page_, times = '1'] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  page.on('pageerror', e => console.log('PAGEERROR', e.message));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 1500000 });
  for (const t of times.split(',').map(Number)) {
    const r = await page.evaluate(t => { window.pilot.renderFrame(t); const d = window.pilot.debug, sc = d.stage.scene, out = [];
      sc.traverse(o => { if (!o.isInstancedMesh) return; let vis = true, p = o; while (p) { if (!p.visible) { vis = false; break; } p = p.parent; }
        const m = o.matrixWorld.clone(); o.getMatrixAt(0, m); const e = m.elements; out.push({ name: o.name || o.parent?.name || '?', count: o.count, visible: vis, cull: o.frustumCulled, first: [+e[12].toFixed(1), +e[13].toFixed(1), +e[14].toFixed(1)] }); });
      const cam = d.stage.camera; return { cam: cam.position.toArray().map(v => +v.toFixed(1)), meshes: out.filter(m => m.count > 0).slice(0, 14), n: out.length, drawn: out.filter(m => m.count > 0).length, units: d.HOST.units.length }; }, t);
    console.log('t', t, JSON.stringify(r));
  }
} finally { await browser.close(); await server.close(); }
