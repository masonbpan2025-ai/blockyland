// the layout probe (no picture): every frame of clip 1 is posed and measured. Run: powershell -File onb.ps1 1 clip01/probe.mjs 0 probe   (log: delivery/probe.log)
//   - the smallest distance between any two head centres (must be >= 0.45 m)
//   - no body part (a mesh's box) below the fence top (F + 0.98) inside the fence cell z 9..10 (shrunk by .08)
//   - the hands' miss of the targets at the grab / drop / put-down / take / give moments
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const [page_, , outDir] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 1200000 });
  const out = await page.evaluate(async () => {
    const p = window.pilot, d = p.debug, F = d.F, N = p.fps, names = ['caspian', 'farmer', 'hugh'], figs = [d.caspian, d.farmer, d.hugh];
    d.fitNow(); const z0 = 2400, res = { minHead: 9, minAt: 0, pair: '', fence: {}, heads: {} }, v = d.headOf(d.caspian).clone();
    const box = (m, out) => { const g = m.geometry; if (!g.boundingBox) g.computeBoundingBox(); const b = g.boundingBox; let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
      for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) { const w = v.set(x, y, z).applyMatrix4(m.matrixWorld); lo = [Math.min(lo[0], w.x), Math.min(lo[1], w.y), Math.min(lo[2], w.z)]; hi = [Math.max(hi[0], w.x), Math.max(hi[1], w.y), Math.max(hi[2], w.z)]; } return [lo, hi]; };
    for (let i = 0; i < Math.round(p.times.TITLE * N); i += 12) {
      const t = i / N; d.pose('x', t); d.applyFaces(t);
      const hs = figs.map(f => d.headOf(f).clone());
      for (let a = 0; a < 3; a++) for (let b = a + 1; b < 3; b++) { const dist = hs[a].distanceTo(hs[b]); if (dist < res.minHead) { res.minHead = +dist.toFixed(3); res.minAt = +t.toFixed(2); res.pair = names[a] + '-' + names[b]; } }
      figs.forEach((f, k) => { f.updateMatrixWorld(true); f.traverse(m => { if (!m.isMesh || !m.geometry || !m.visible) return; const [lo, hi] = box(m);
        if (hi[1] > F + .05 && lo[1] < F + .98 && hi[2] > z0 + 9.08 && lo[2] < z0 + 9.92) { const key = names[k] + ':' + (m.name || m.parent?.name || '?'); (res.fence[key + ' y' + lo[1].toFixed(2) + '-' + hi[1].toFixed(2) + ' z' + (lo[2] - z0).toFixed(2) + '-' + (hi[2] - z0).toFixed(2)] ??= []).push(+t.toFixed(2)); } }); });
    }
    const m = d.marks(), at = (f, s) => d.handOf(f, s);
    d.pose('x', m.grabF); const f1 = at(d.farmer, 'L').distanceTo(m.b0);
    d.pose('x', m.down); const c1 = at(d.caspian, 'R').distanceTo(m.rest);
    d.pose('x', .5); res.capHeadY = +(d.headOf(d.caspian).y - F).toFixed(2); res.farHeadY = +(d.headOf(d.farmer).y - F).toFixed(2); res.hughHeadY = +(d.headOf(d.hugh).y - F).toFixed(2);
    const bq = d.baseC(.5), bh = d.baseH(19.5); res.kneelKeys = { caspian: JSON.stringify(bq).slice(0, 700), hugh: JSON.stringify(bh).slice(0, 400) };
    d.pose('x', 12.6); res.capStandY = +(d.headOf(d.caspian).y - F).toFixed(2); d.pose('x', 19.6); res.hughKneelY = +(d.headOf(d.hugh).y - F).toFixed(2);
    res.block = [18.6, 19.2, 19.8, 20.4, 21, 22, 23, 24, 25.5, 26.5].map(t => { d.pose('x', t); const b = d.sets.block.position, h = d.handOf(d.hugh, 'R'), g = d.headOf(d.hugh); return [t, 'block', +b.x.toFixed(2), +(b.y - F).toFixed(2), +(b.z - z0).toFixed(2), 'hugh hand y', +(h.y - F).toFixed(2), 'head', +(g.y - F).toFixed(2)].join(' '); });
    res.cams = []; for (const t of [0.5]) { await p.poster(t); const c = d.stage.camera, dir = c.getWorldDirection(v.clone()); res.cams.push([t, 'cam', +c.position.x.toFixed(2), +(c.position.y - F).toFixed(2), +(c.position.z - z0).toFixed(2), 'dir', +dir.x.toFixed(2), +dir.y.toFixed(2), +dir.z.toFixed(2), 'fov', +c.fov.toFixed(1), 'asp', +c.aspect.toFixed(2), 'block', d.sets.block.visible, +d.sets.block.position.y.toFixed(2), 'hugh hand', +(d.handOf(d.hugh, 'R').y - F).toFixed(2), 'near', c.near, 'ndc block', ...d.sets.block.position.clone().project(c).toArray().map(x => +x.toFixed(2)), 'ndc head', ...d.headOf(d.hugh).clone().project(c).toArray().map(x => +x.toFixed(2)), 'ndc hand', ...d.handOf(d.hugh, 'R').clone().project(c).toArray().map(x => +x.toFixed(2)), 'bs', d.sets.block.scale.x, d.sets.block.parent?.type].join(' ')); }
    res.roll = [9.6, 12.5, 13.4, 15, 16.4, 17.4].map(t => { d.pose('x', t); d.applyFaces(t); const h = d.caspian.head, q = h.getWorldQuaternion(new h.quaternion.constructor()), r = v.clone().set(1, 0, 0).applyQuaternion(q), up = v.clone().set(0, 1, 0).applyQuaternion(q); const deg = x => +(x * 180 / Math.PI).toFixed(0); return [t, 'eyeRoll', deg(Math.asin(r.y)), 'upLean', deg(Math.asin(up.x)), deg(Math.asin(up.z)), 'rot', h.rotation.x.toFixed(2), h.rotation.y.toFixed(2), h.rotation.z.toFixed(2), 'torso', d.caspian.userData?.torso ? 'y' : 'n'].join(' '); });
    res.miss = { farmerGrabsBlock: +f1.toFixed(2), caspianPutsBowl: +c1.toFixed(2) };
    res.fence = Object.fromEntries(Object.entries(res.fence).map(([k, a]) => [k, a.length + ' frames, ' + a[0] + '..' + a.at(-1)]));
    return res;
  });
  console.log(JSON.stringify(out, null, 1));
} finally { await browser.close(); await server.close(); }
