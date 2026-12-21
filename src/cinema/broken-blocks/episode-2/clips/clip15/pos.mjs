// the lurch finder: every frame from --a to --b, each named figure's world y, whether shown, and where it jumps over 0.3 m
//   node film/scripts/on-bundle.mjs <bundle> src/cinema/broken-blocks/episode-2/clips/clip15/pos.mjs broken-blocks-ep2-clip15.html a=47 b=66.5 names=luMan2,m7troop1
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const args = process.argv.slice(2), page_ = args.find(a => a.endsWith('.html')), kv = Object.fromEntries(args.filter(a => a.includes('=')).map(a => a.split('=')));
const kv_proj = !!kv.proj; const A = +(kv.a ?? 47), B = +(kv.b ?? 66.5), names = (kv.names ?? 'luMan2').split(','), all = !!kv.all || !!kv.times;
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  page.on('pageerror', e => console.log('PAGEERROR', e.message));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready && window.pilot?.debug, null, { timeout: 600000 });
  const out = await page.evaluate(async ({ A, B, names, all, kv_proj, times }) => {
    const d = window.pilot.debug; let root = d.lu[0]; while (root.parent) root = root.parent;
    const by = {}; root.traverse(o => { if (names.includes(o.name) && !by[o.name]) by[o.name] = o; });
    const shotsL = window.pilot.shotsList, shot = t => shotsL.findLast(s => t >= s.at - 1e-6).name;
    const CAMS = d.cams, shS = Object.fromEntries(shotsL.map(s => [s.name, s]));
    const proj = (o, t) => { const sh = shotsL.findLast(s => t >= s.at - 1e-6), c = CAMS[sh.name](t, Math.max(0, Math.min(1, (t - sh.at) / (sh.frames / 30))))
      if (!c) return 'nocam'; const p = c.pos, l = c.look, V = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nm = a => { const m = Math.hypot(...a); return a.map(x => x / m); };
      const w = o.getWorldPosition(o.position.clone()), P = [p.x, p.y, p.z], f = nm([l.x - p.x, l.y - p.y, l.z - p.z]), r = nm(cr(f, [0, 1, 0])), u = cr(r, f), q = V([w.x, w.y + .9, w.z], P), dd = dot(q, f), th = Math.tan(c.fov * Math.PI / 360);
      return 'cam ' + sh.name + ' scr x ' + (dot(q, r) / dd / (th * 16 / 9)).toFixed(2) + ' y ' + (dot(q, u) / dd / th).toFixed(2) + ' dist ' + dd.toFixed(1) + ' sizeFrac ' + (2 / (dd * 2 * th)).toFixed(2); };
    const shown = o => { for (; o; o = o.parent) if (o.visible === false) return false; return true; };
    const V = d.lu[0].position.clone(), rows = [], last = {};
    const TS = times ? times.split(',').map(Number) : Array.from({ length: Math.floor((B - A) * 30 + 1e-6) + 1 }, (_, i) => A + i / 30);
    for (const t of TS) { window.pilot.renderFrame(t); root.updateMatrixWorld(true);
      for (const n of names) { const o = by[n]; if (!o) continue; o.getWorldPosition(V); const on = shown(o), y = +V.y.toFixed(2), l = last[n];
        if (all || (l && Math.abs(y - l.y) > .25 && l.on && on)) rows.push(`${t.toFixed(3)} ${shot(t)} ${n} y ${l ? l.y : '-'} -> ${y} on=${on} x=${V.x.toFixed(1)} z=${V.z.toFixed(1)} ${kv_proj ? proj(o, t) : ''}`);
        last[n] = { y, on }; } }
    return { rows, found: Object.keys(by) };
  }, { A, B, names, all, kv_proj, times: kv.times });
  console.log(out.found.join(','), '\n' + out.rows.join('\n'));
} finally { await browser.close(); await server.close(); }
