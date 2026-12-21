// RP-14: where the `end` shot's five stand, whether they are hidden, and where the lens is (node film/scripts/on-bundle.mjs <bundle> src/cinema/broken-blocks/episode-2/clips/clip14/probeEnd.mjs broken-blocks-ep2-clip14.html)
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const [page_] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  page.on('pageerror', e => console.log('PAGEERROR', e.message));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready && window.pilot?.debug?.L_END, null, { timeout: 900000 });
  const out = await page.evaluate(() => {
    const d = window.pilot.debug, b = d.battle, r = [], f = x => +x.toFixed(2);
    r.push('SH.end ' + d.SH.end + ' LEN.end ' + d.LEN.end + ' btOf(end) ' + f(d.btOf('end')) + ' L_END ' + JSON.stringify(d.L_END) + ' KO.end ' + JSON.stringify([...(d.KO.end ?? [])]));
    for (const t of [d.SH.end + .05, d.SH.end + 1, d.SH.end + 2.2]) { const bt = d.btAt(t), cam = d.END_CAM(t);
      r.push(`t=${f(t)} bt=${f(bt)} cam pos ${[cam.pos.x, cam.pos.y, cam.pos.z].map(f)} look ${[cam.look.x, cam.look.y, cam.look.z].map(f)}`);
      for (const id of d.L_END) { const s = b.state(id, bt); r.push(`  ${id} x${f(s.x)} z${f(s.z)} yaw${f(s.yaw)} dead${f(s.dead || 0)} ko=${d.KO.end?.has(id)}`); } }
    const w = d.men.filter(m => m.unit === 'luW0').map(m => ({ id: m.id, s: b.state(m.idx, d.btOf('end')) })); r.push('luW0 count ' + w.length + ' alive ' + w.filter(o => !(o.s.dead > 0)).length + ' maxx ' + f(Math.max(...w.map(o => o.s.x))) + ' minx ' + f(Math.min(...w.map(o => o.s.x))));
    const units = {}; for (const m of d.men) units[m.unit] = (units[m.unit] ?? 0) + 1; r.push(JSON.stringify(units));
    return r;
  });
  console.log(out.join('\n'));
} finally { await browser.close(); await server.close(); }
