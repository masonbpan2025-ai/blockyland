// B-37: where the pointer and the helmet are (hall coordinates: x, height over the floor, z) and how far each fist is from its shoulder, on the built bundle:
//   node film/scripts/on-bundle.mjs <bundle> src/cinema/broken-blocks/episode-2/clips/clip21/ptr37.mjs broken-blocks-ep2-clip21.html <from:to:step | t1,t2,..>
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const argv = process.argv.slice(2).filter(a => !a.startsWith('--'));
const [page_, spec = '17:21:.5'] = argv;
const times = spec.includes(':') ? (([a, b, s]) => { const r = []; for (let t = +a; t <= +b + 1e-6; t += +s) r.push(+t.toFixed(4)); return r; })(spec.split(':')) : spec.split(',').map(Number);
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
  page.on('pageerror', e => console.log('PAGEERROR', e.message, String(e.stack || '').slice(0, 500)));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 1800000 });
  const out = await page.evaluate(ts => {
    const d = window.pilot.debug, V = d.haldor.position.constructor, lines = [];
    const [ox, oy, oz] = d.sets.at(0, 0, 0), hl = v => `(${(v.x - ox).toFixed(2)}, ${(v.y - oy).toFixed(2)}, ${(v.z - oz).toFixed(2)})`;
    d.poseAt(ts[0]);
    { const H = d.helmet; H.updateMatrixWorld(true); const lo = new V(1e9, 1e9, 1e9), hi = new V(-1e9, -1e9, -1e9), q = new V();
      H.traverse(m => { if (!m.isMesh || !m.geometry) return; if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox; for (const x of [bb.min.x, bb.max.x]) for (const y of [bb.min.y, bb.max.y]) for (const z of [bb.min.z, bb.max.z]) { q.set(x, y, z).applyMatrix4(m.matrixWorld); lo.min(q); hi.max(q); } });
      lines.push(`HELMET min ${hl(lo)} max ${hl(hi)}`); }
    const sg = d.sets.ptr;
    for (const t of ts) { d.poseAt(t); sg.updateMatrixWorld(true);
      const dd = new V(0, 0, 1).applyQuaternion(sg.quaternion), a = sg.position.clone().addScaledVector(dd, -.5), b = sg.position.clone().addScaledVector(dd, .5), row = [];
      for (const [f, k] of [[d.haldor, 'L'], [d.galen, 'R']]) { f.updateMatrixWorld(true); const sh = new V(), h = new V(); f['arm' + k].getWorldPosition(sh); f['hand' + k].getWorldPosition(h);
        const R = (f.armLen * f.armJoint + f.armGripDist) * (f.baseScale ?? 1); row.push(`${f.name}.${k} hand ${hl(h)} reach ${sh.distanceTo(h).toFixed(2)} = ${Math.round(100 * sh.distanceTo(h) / R)}% of ${R.toFixed(2)}, shoulder ${hl(sh)}`); }
      lines.push(`t=${t.toFixed(2)} PTR butt ${hl(a)} tip ${hl(b)} | ${row.join(' | ')}`); }
    return lines; }, times);
  for (const l of out) console.log(l);
} finally { await browser.close(); await server.close(); }
