// Sorin's raised arm and book as the hero lens sees them: screen coordinates (0..1) of foot, shoulder, hand, head top, book ends. Run: onb.ps1 2 probe4.mjs 0 probe4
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
    const p = window.pilot, d = p.debug, F = d.F, so = p.cast.find(f => f.name === 'sorin'), cam = d.stage.camera, res = {};
    await p.poster(52.5);
    cam.updateMatrixWorld(true); cam.updateProjectionMatrix(); so.updateMatrixWorld(true);
    const proj = v => { const q = v.clone().project(cam); return [+((q.x + 1) / 2).toFixed(3), +((1 - q.y) / 2).toFixed(3)]; };
    const w = o => o.getWorldPosition(d.headOf(so).clone());
    res.cam = [cam.position.x, cam.position.y - F, cam.position.z].map(v => +v.toFixed(2));
    res.pts = { foot: proj(w(so)), handR: proj(w(so.handR)), headC: proj(d.headOf(so)) };
    const bk = so.props.book; res.book = bk ? { vis: bk.visible, pos: proj(w(bk)), wy: +(w(bk).y - F).toFixed(2) } : null;
    if (bk) { const box = new (d.headOf(so).constructor)(); const e = []; bk.traverse(m => { if (m.isMesh) { m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox; for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) e.push(proj(m.localToWorld(box.clone().set(x, y, z)))); } }); res.bookCorners = e; res.bookEnds = [Math.min(...e.map(c => c[1])), Math.max(...e.map(c => c[1]))]; res.bookX = [Math.min(...e.map(c => c[0])), Math.max(...e.map(c => c[0]))]; }
    res.sorinPos = [so.position.x, so.position.y - F, so.position.z].map(v => +v.toFixed(2)); res.armVis = so.armR ? so.armR.visible : null; res.inScene = !!so.parent;
    return res;
  });
  console.log(JSON.stringify(out));
} finally { await browser.close(); await server.close(); }
