// where Livia's and the duke's heads are, and where each face points, at the times given. Run: onb.ps1 7 probe.mjs 6,13,18 probe
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const [page_, times = '13'] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 1200000 });
  const out = await page.evaluate(ts => {
    const d = window.pilot.debug, res = [];
    for (const t of ts) {
      d.pose('chamber', t); d.applyFaces(t);
      const row = { t };
      for (const f of [d.livia, d.duke]) {
        f.updateMatrixWorld(true); const V = d.headOf(f).constructor, q = f.head.getWorldQuaternion(new (f.head.quaternion.constructor)()), fw = new V(0, 0, -1).applyQuaternion(q), p = f.head.getWorldPosition(new V()), b = new V(0, 0, -1).applyQuaternion(f.getWorldQuaternion(new (f.head.quaternion.constructor)()));
        row[f.name] = { head: p.toArray().map(v => +v.toFixed(2)), face: fw.toArray().map(v => +v.toFixed(2)), body: b.toArray().map(v => +v.toFixed(2)) };
      }
      res.push(row);
    }
    return res;
  }, times.split(',').map(Number));
  console.log(JSON.stringify(out));
} finally { await browser.close(); await server.close(); }
