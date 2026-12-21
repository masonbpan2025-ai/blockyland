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
  const out = await page.evaluate(() => {
    const d = window.pilot.debug, res = {}; d.pose('garden', 10.9); res.on = d.applyFaces(10.9, 'garden'); res.mAfter = JSON.stringify(d.caspian.face.metrics()).slice(0,200); res.userFace = JSON.stringify(d.caspian.userData.faceAct ?? null);
    const c = d.caspian, m0 = JSON.stringify(c.face.metrics()).slice(0, 300); const tr = d.face.track('caspian')(10.9);
    res.m0 = m0; res.tr = JSON.stringify(tr).slice(0, 400);
    d.caspianLaugh(10.9); res.m2 = JSON.stringify(c.face.metrics()).slice(0, 300); res.p = JSON.stringify(d.emotionPose('laughOpen', 1)).slice(0, 300); c.face.pose({ ...tr, mouthOpen: 1, browY: 1, smile: 1 }); res.m1 = JSON.stringify(c.face.metrics()).slice(0, 300);
    res.fz = [c.face.acting.group.visible, c.face.group === c.face.acting.group, c.face.group.parent === c.head];
    return res;
  });
  console.log(JSON.stringify(out));
} finally { await browser.close(); await server.close(); }
