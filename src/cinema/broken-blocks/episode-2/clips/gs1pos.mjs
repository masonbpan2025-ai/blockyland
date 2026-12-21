// G-1 (2026-12-16, the grip sweep's INTO and SUNK findings in clips 12 and 18): where a figure's joints, fists and held things are, and what a named scene object's box is, at given times, on the built bundle.
//   node film/scripts/on-bundle.mjs <bundle> src/cinema/broken-blocks/episode-2/clips/gs1pos.mjs <page.html> <t1,t2,..> --who=a,b [--obj=helmet,...] [--render] [--tree=helmet]
// per figure and time: hips, chest, head, shoulders, elbows, hands (world x, y, z), the held things' boxes (min..max); per --obj (a key of pilot.debug): its box and, with --tree=<key>, each mesh's box.
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const argv = process.argv.slice(2), flag = k => argv.find(a => a.startsWith(`--${k}=`))?.split('=')[1], has = k => argv.includes(`--${k}`);
const [page_, spec = '9.7'] = argv.filter(a => !a.startsWith('--'));
const times = spec.includes(':') ? (([a, b, s]) => { const r = []; for (let t = +a; t <= +b + 1e-6; t += +s) r.push(+t.toFixed(4)); return r; })(spec.split(':')) : spec.split(',').map(Number);
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
  page.on('pageerror', e => console.log('PAGEERROR', e.message));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 1800000 });
  const out = await page.evaluate(async o => {
    const P = window.pilot, d = P.debug, cast = (Array.isArray(P.cast) ? P.cast : Object.values(P.cast ?? {})).filter(a => a?.isObject3D);
    const who = o.who ? o.who.split(',') : cast.map(a => a.name), objs = o.obj ? o.obj.split(',') : [];
    const f2 = x => (+x).toFixed(2), pt = v => `(${f2(v.x)},${f2(v.y)},${f2(v.z)})`;
    const V = P.camera.position.constructor;
    const lines = [];
    for (const t of o.times) {
      if (o.render) P.renderFrame(t); else if (d.poseAt) d.poseAt(t); else P.renderFrame(t);
      for (const f of cast.filter(a => who.includes(a.name))) {
        f.updateMatrixWorld(true); const w = n => { const v = new V(); f[n]?.getWorldPosition(v); return v; };
        const row = [`t=${t.toFixed(2)} ${f.name} yaw ${f2(f.rotation.y)} at ${pt(f.getWorldPosition(new V()))}`];
        for (const n of ['hips', 'chest', 'head', 'armL', 'foreL', 'handL', 'armR', 'foreR', 'handR', 'shinL', 'shinR']) if (f[n]) row.push(`${n} ${pt(w(n))}`);
        for (const k of ['R', 'L']) for (const prop of f['hand' + k]?.children ?? []) {
          prop.updateMatrixWorld(true); const lo = new V(1e9, 1e9, 1e9), hi = new V(-1e9, -1e9, -1e9), c = new V();
          prop.traverse(m => { if (!m.isMesh || !m.geometry) return; if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox; if (!isFinite(bb.min.x)) return;
            for (const x of [bb.min.x, bb.max.x]) for (const y of [bb.min.y, bb.max.y]) for (const z of [bb.min.z, bb.max.z]) { c.set(x, y, z).applyMatrix4(m.matrixWorld); lo.min(c); hi.max(c); } });
          row.push(`held ${k} ${prop.name || prop.userData?.item || '?'} box ${pt(lo)}..${pt(hi)}`);
        }
        lines.push(row.join('  '));
      }
      for (const k of objs) { const ob = d[k]; if (!ob) { lines.push(`t=${t.toFixed(2)} obj ${k}: not in debug`); continue; } ob.updateMatrixWorld(true);
        const lo = new V(1e9, 1e9, 1e9), hi = new V(-1e9, -1e9, -1e9), c = new V(); const rows = [];
        ob.traverse(m => { if (!m.isMesh || !m.geometry) return; if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox; if (!isFinite(bb.min.x)) return; const l2 = new V(1e9, 1e9, 1e9), h2 = new V(-1e9, -1e9, -1e9);
          for (const x of [bb.min.x, bb.max.x]) for (const y of [bb.min.y, bb.max.y]) for (const z of [bb.min.z, bb.max.z]) { c.set(x, y, z).applyMatrix4(m.matrixWorld); lo.min(c); hi.max(c); l2.min(c); h2.max(c); }
          if (o.tree === k) rows.push(`   mesh ${m.name || m.geometry.type} ${pt(l2)}..${pt(h2)}`); });
        lines.push(`t=${t.toFixed(2)} obj ${k} pos ${pt(ob.getWorldPosition(new V()))} box ${pt(lo)}..${pt(hi)}`, ...rows);
      }
    }
    return lines;
  }, { times, who: flag('who'), obj: flag('obj'), render: has('render'), tree: flag('tree') });
  console.log(out.join('\n'));
} finally { await browser.close(); await server.close(); }
