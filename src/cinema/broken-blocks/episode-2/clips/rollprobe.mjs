// head roll and pitch of named figures at given times, on a built clip (its window.pilot.debug.poseAt and figures):
//   node film/scripts/on-bundle.mjs <bundle> src/cinema/broken-blocks/episode-2/clips/rollprobe.mjs <page> <times,> <names,>   -> one line a time: name roll/pitch (degrees; roll = ears' line off the horizontal)
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const [page_, times = '1', names = 'haldor'] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  page.on('pageerror', e => console.log('PAGEERROR', e.message.slice(0, 400)));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 300000 });
  const out = await page.evaluate(([ts, ns]) => { const d = window.pilot.debug;
    return ts.map(t => { d.poseAt(t); const o = { t }; for (const n of ns) { const f = d[n]; if (!f?.head) continue; f.updateMatrixWorld(true);
      const p0 = f.head.localToWorld(f.head.position.clone().set(0, 0, 0)), px = f.head.localToWorld(f.head.position.clone().set(1, 0, 0)).sub(p0), py = f.head.localToWorld(f.head.position.clone().set(0, 1, 0)).sub(p0), pz = f.head.localToWorld(f.head.position.clone().set(0, 0, 1)).sub(p0);
      o[n] = [Math.round(Math.asin(px.y / px.length()) * 57.3), Math.round(Math.acos(Math.min(1, py.y / py.length())) * 57.3), Math.round(Math.asin(pz.y / pz.length()) * 57.3)]; } return o; }); }, [times.split(',').map(Number), names.split(',')]);
  for (const r of out) console.log(JSON.stringify(r));
} finally { await browser.close(); await server.close(); }
