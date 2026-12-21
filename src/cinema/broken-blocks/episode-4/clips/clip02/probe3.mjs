// does the render path (poster) leave Sorin's arm up? Run: powershell -File onb.ps1 2 probe3.mjs 0 probe3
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
    const p = window.pilot, d = p.debug, F = d.F, so = p.cast.find(f => f.name === 'sorin'), res = [];
    const hy = () => { so.updateMatrixWorld(true); return +(so.handR.getWorldPosition(d.headOf(so).clone()).y - F).toFixed(2); };
    for (const t of [48.0, 50.0, 46.2, 48.0]) { await p.poster(t); res.push({ t, afterPoster: hy(), vis: so.visible }); d.pose('x', t); res.push({ t, afterPose: hy() }); }
    return res;
  });
  console.log(JSON.stringify(out));
} finally { await browser.close(); await server.close(); }
