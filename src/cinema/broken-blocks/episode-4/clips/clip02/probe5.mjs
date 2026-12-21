// the game's book: its local extents and what the lens sees of it at 49.0 s. Run: onb.ps1 2 probe5.mjs 0 probe5
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const [page_] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 1200000 });
  const out = await page.evaluate(async () => {
    const p = window.pilot, d = p.debug, so = p.cast.find(f => f.name === 'sorin'), bk = so.props.book, res = {};
    d.pose('x', 3); // before any raise
    so.updateMatrixWorld(true);
    const V = d.headOf(so).constructor, inv = bk.matrixWorld.clone().invert();
    let mn = new V(1e9, 1e9, 1e9), mx = new V(-1e9, -1e9, -1e9), n = 0;
    bk.traverse(m => { if (m.isMesh && m.geometry) { n++; m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox; for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) { const v = m.localToWorld(new V(x, y, z)).applyMatrix4(inv); mn.min(v); mx.max(v); } } });
    res.meshes = n; res.min = mn.toArray().map(v => +v.toFixed(3)); res.max = mx.toArray().map(v => +v.toFixed(3));
    res.scale = bk.getWorldScale(new V()).toArray().map(v => +v.toFixed(3)); res.type = bk.type; res.kids = bk.children.map(c => c.type + ':' + (c.geometry?.type ?? ''));
    return res;
  });
  console.log(JSON.stringify(out));
} finally { await browser.close(); await server.close(); }
