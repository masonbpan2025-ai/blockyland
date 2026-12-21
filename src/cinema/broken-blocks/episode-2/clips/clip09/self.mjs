// Haldor's own sword against his own head and right forearm, frame by frame (default 50.2-51.5 s): the blade's closest point to each (m; negative: inside the box) and where along the blade it is (0 grip, 1 tip)
//   node film/scripts/on-bundle.mjs <bundle> src/cinema/broken-blocks/episode-2/clips/clip09/self.mjs broken-blocks-ep2-clip09.html [from] [to]
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const [page_, from = '50.2', to = '51.5'] = process.argv.slice(2).filter(a => !a.startsWith('--')), Q = (process.argv.find(a => a.startsWith('--q=')) ?? '--q=').slice(4);
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  page.on('pageerror', e => console.log('PAGEERROR', e.message));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off${Q ? '&' + Q : ''}`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready && window.pilot?.debug, null, { timeout: 600000 });
  const rows = await page.evaluate(([f, t]) => {
    const d = window.pilot.debug, TH = window.pilot.THREE, B3 = TH.Box3, V3 = TH.Vector3, h = d.haldor, a = new V3(), b = new V3(), p = new V3(), out = [];
    const boxes = { head: h.head, foreR: h.foreR ?? h.forearmR, armR: h.armR ?? h.upperArmR, chest: h.chest }, bx = {};
    for (let s = Math.round(f * 30); s <= Math.round(t * 30); s++) { const time = s / 30; d.poseAt(time); h.updateMatrixWorld(true);
      h.props.sword.getWorldPosition(a); h.props.tip.getWorldPosition(b); const row = [+time.toFixed(2)];
      for (const [n, o] of Object.entries(boxes)) { if (!o) { row.push(n + '?'); continue; } bx[n] = new B3().setFromObject(o); let best = 9, at = 0; for (let i = 0; i <= 40; i++) { p.lerpVectors(a, b, i / 40); const dd = bx[n].containsPoint(p) ? -Math.min(...['x', 'y', 'z'].map(k => Math.min(p[k] - bx[n].min[k], bx[n].max[k] - p[k]))) : bx[n].distanceToPoint(p); if (dd < best) { best = dd; at = i / 40; } } row.push(n, +best.toFixed(3), +at.toFixed(2)); }
      { const e = (h.foreR ?? h.forearmR).getWorldPosition(new V3()), w = h.handR.getWorldPosition(new V3()), len = a.distanceTo(b); let best = 9, at = 0;
        for (let i = 0; i <= 40; i++) { const u = i / 40; if (u * len < .22) continue; p.lerpVectors(a, b, u); for (let j = 0; j <= 10; j++) { const q = new V3().lerpVectors(e, w, j / 10), dd = p.distanceTo(q); if (dd < best) { best = dd; at = u; } } } row.push('forearmLine', +best.toFixed(3), +at.toFixed(2), 'len', +len.toFixed(2)); }
      const dir = b.clone().sub(a).normalize(); row.push('dir', +dir.x.toFixed(2), +dir.y.toFixed(2), +dir.z.toFixed(2)); out.push(row); }
    return out;
  }, [Number(from), Number(to)]);
  rows.forEach(r => console.log(r.join(' ')));
} finally { await browser.close(); await server.close(); }
