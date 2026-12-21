// the declared faces of the garden at times. Run: onb.ps1 7 probe2.mjs 10.9 probe2
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const [page_, times = '10.9'] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 1200000 });
  const out = await page.evaluate(ts => {
    const d = window.pilot.debug, res = [];
    for (const t of ts) { for (const f of window.pilot.cast) f.visible = true; d.pose('garden', t); d.applyFaces(t); for (const n of ['caspian', 'hugh', 'xavier']) { const f = d[n], tr = d.face.track(n)(t); res.push({ t, n, act: JSON.stringify(f.userData.faceAct).slice(0, 200), pose: JSON.stringify(Object.fromEntries(['lidU','lidL','browY','browTilt','mouthOpen','mouthW','smile','teeth'].map(k => [k, +(tr[k] ?? 0).toFixed(2)]))) }); } }
    res.push({ beats: d.face.beatsOf('caspian').map(b => `${b.t.toFixed(2)}:${typeof b.emotion === 'string' ? b.emotion : 'obj'}:${b.amount}`).join(' ') });
    return res;
  }, times.split(',').map(Number));
  console.log(JSON.stringify(out, null, 1));
} finally { await browser.close(); await server.close(); }
