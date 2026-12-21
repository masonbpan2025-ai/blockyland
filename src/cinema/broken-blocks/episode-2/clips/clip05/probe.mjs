// room on the dais (film/README.md guideline 2): the least gap between every two bodies (their boxes in plan, swords and crown included) over the clip, and each body's gap to the throne's boxes:
//   node film/scripts/on-bundle.mjs <bundle> src/cinema/broken-blocks/episode-2/clips/clip05/probe.mjs broken-blocks-ep2-clip05.html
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
  await page.waitForFunction(() => window.pilot?.ready && window.pilot?.debug, null, { timeout: 600000 });
  const out = await page.evaluate(() => {
    const d = window.pilot.debug, org = d.sets.at(0, 0, 0), THREE = d.stage.camera.constructor ? null : null;
    const figs = { xander: d.xander, wylan: d.wylan, cap0: d.cap0, cap1: d.cap1, ...Object.fromEntries(d.nobles.map((n, i) => ['noble' + i, n])), g0: d.guards[0], g1: d.guards[1] };
    const Box = d.stage.camera.position.constructor; // Vector3 class
    // a body is five points (head, hips, both shins, the sword hand), each .25 m thick; a gap is the nearest two points less that
    const pts = f => { f.updateMatrixWorld(true); return [f.head, f.hips, f.shinL, f.shinR, f.handR].filter(Boolean).map(o => { const v = o.getWorldPosition(new Box()); return [v.x - org[0], v.y - org[1], v.z - org[2]]; }); };
    const boxOf = f => ({ pts: pts(f) });
    const gap = (a, b) => { let m = 9; for (const p of a.pts) for (const q of b.pts) { if (Math.abs(p[1] - q[1]) > 1.2) continue; m = Math.min(m, Math.hypot(p[0] - q[0], p[2] - q[2]) - .5); } return Math.max(0, m); };
    const gapBox = (a, bx) => { let m = 9; for (const p of a.pts) { const dx = Math.max(bx.lo[0] - p[0], p[0] - bx.hi[0], 0), dz = Math.max(bx.lo[2] - p[2], p[2] - bx.hi[2], 0); if (p[1] > bx.hi[1] + .6) continue; m = Math.min(m, Math.hypot(dx, dz) - .25); } return Math.max(0, m); };
    const rel = (x, z) => [+(x - org[0]).toFixed(2), +(z - org[2]).toFixed(2)];
    // the throne's boxes (hall coordinates): seat x 15.02..16.9 z 30.9..33.1 (y 8..8.54), back x 16.6..16.9+, arms z 30.9..31.1 and 32.9..33.1 up to y 8.86
    const throne = [{ n: 'seat', lo: [15.02, 8, 30.88], hi: [16.95, 8.54, 33.12] }, { n: 'back', lo: [16.7, 8, 30.8], hi: [17.2, 9.7, 33.2] }, { n: 'armN', lo: [15.02, 8, 30.8], hi: [16.95, 8.9, 31.1] }, { n: 'armS', lo: [15.02, 8, 32.9], hi: [16.95, 8.9, 33.2] }];
    const res = {}, worst = {}, tw = {};
    for (let t = 0; t <= 25.2; t += .1) {
      d.bodies(t); d.things(t);
      const bx = Object.fromEntries(Object.entries(figs).map(([k, f]) => [k, boxOf(f)]));
      const ks = Object.keys(bx);
      for (let i = 0; i < ks.length; i++) {
        for (let j = i + 1; j < ks.length; j++) { const g = gap(bx[ks[i]], bx[ks[j]]), key = ks[i] + '/' + ks[j]; if (!(key in worst) || g < worst[key].g) worst[key] = { g: +g.toFixed(2), t: +t.toFixed(1) }; }
        for (const th of throne) { const g = gapBox(bx[ks[i]], th); const key = ks[i] + '|' + th.n; if (!(key in tw) || g < tw[key].g) tw[key] = { g: +g.toFixed(2), t: +t.toFixed(1) }; }
      }
    }
    return { worst: Object.entries(worst).filter(([, v]) => v.g < .5).map(([k, v]) => `${k} ${v.g} m at ${v.t}s`), throne: Object.entries(tw).filter(([, v]) => v.g < .3).map(([k, v]) => `${k} ${v.g} m at ${v.t}s`) };
  });
  console.log('BODIES CLOSER THAN 0.5 m:'); console.log(out.worst.join('\n') || 'none');
  console.log('BODIES WITHIN 0.3 m OF THE THRONE:'); console.log(out.throne.join('\n') || 'none');
} finally { await browser.close(); await server.close(); }
