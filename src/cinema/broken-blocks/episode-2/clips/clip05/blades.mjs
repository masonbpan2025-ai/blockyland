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
    const d = window.pilot.debug, org = d.sets.at(0, 0, 0), Vec = d.stage.camera.position.constructor;
    const figs = { xander: d.xander, wylan: d.wylan, cap0: d.cap0, cap1: d.cap1, ...Object.fromEntries(d.nobles.map((n, i) => ['noble' + i, n])), g0: d.guards[0], g1: d.guards[1] };
    const w = o => o.getWorldPosition(new Vec());
    // a blade is the segment from the sword's grip to its tip; a body is the chain head, hips, both shins (radius .15; lying or standing)
    const segDist = (p1, q1, p2, q2) => { const u = q1.clone().sub(p1), v = q2.clone().sub(p2), r = p1.clone().sub(p2), a = u.dot(u), e = v.dot(v), f = v.dot(r); let s, t; const c = u.dot(r), b = u.dot(v), den = a * e - b * b;
      s = den > 1e-9 ? Math.min(1, Math.max(0, (b * f - c * e) / den)) : 0; t = (b * s + f) / e; if (t < 0) { t = 0; s = Math.min(1, Math.max(0, -c / a)); } else if (t > 1) { t = 1; s = Math.min(1, Math.max(0, (b - c) / a)); }
      return p1.clone().addScaledVector(u, s).distanceTo(p2.clone().addScaledVector(v, t)); };
    const worst = {};
    for (let t = 15; t <= 25.2; t += .05) {
      d.bodies(t); d.things(t);
      for (const [kb, fb] of Object.entries(figs)) { const sw = fb.props?.sword; if (!sw?.visible || !fb.props.tip) continue; fb.updateMatrixWorld(true);
        const g = w(sw), tip = w(fb.props.tip);
        for (const [ko, fo] of Object.entries(figs)) { if (ko === kb) continue; fo.updateMatrixWorld(true);
          const ch = [fo.head, fo.hips, fo.shinL, fo.shinR].filter(Boolean).map(w); let m = 9;
          for (let i = 0; i + 1 < ch.length; i++) m = Math.min(m, segDist(g, tip, ch[i], ch[i + 1]) - .15);
          const key = kb + ' blade / ' + ko; if (!(key in worst) || m < worst[key].g) worst[key] = { g: +m.toFixed(2), t: +t.toFixed(2) }; } }
    }
    return Object.entries(worst).filter(([, v]) => v.g < .1).map(([k, v]) => `${k} ${v.g} m at ${v.t}s`);
  });
  console.log('BLADES WITHIN 0.1 m OF A BODY:'); console.log(out.join(String.fromCharCode(10)) || 'none');
} finally { await browser.close(); await server.close(); }
