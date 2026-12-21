// B-59: the hall's clearances, measured on the built clip: for each figure that moves through or sits in the hall, over time: the headroom (the first solid block over its head, from its head top), the nearest solid block beside it (hips and head height), and the nearest set piece
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn' }); await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
  await page.goto(`${server.resolvedUrls.local[0]}broken-blocks-1-clip20.html?export`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 360000 });
  console.log(await page.evaluate(async () => { const T = await import('/@on-bundle/three.js'); const P = window.pilot, D = P.debug, w = D.stage.world, out = [];
    const solid = (x, y, z) => { const v = w.getVoxel(Math.floor(x), Math.floor(y), Math.floor(z)); return v > 0 && v !== 147; };
    const names = ['herald', 'ilian', 'scribe1', 'scribe2', 'msg1', 'msg2'], res = Object.fromEntries(names.map(n => [n, { head: 99, side: 99, at: "", headT: 0, widest: 0 }]));
    const pieces = [D.sets.throne, ...(D.sets.candles ?? []).map(c => c.stick)];
    const bbOf = (o, skip) => { const b = new T.Box3(); o.traverse(m => { if (m.isMesh && m.geometry && m.visible && !/^face/.test(m.name)) { m.geometry.computeBoundingBox(); b.union(m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld)); } }); return b; };
    for (let t = 0.1; t < 13.4; t += .1) { P.renderFrame(t);
      for (const n of names) { const f = P.cast.find(c => c.name === n); if (!f.visible) continue; f.updateMatrixWorld(true); const b = bbOf(f); if (b.isEmpty()) continue; const r = res[n];
        r.headT = Math.max(r.headT, b.max.y); r.widest = Math.max(r.widest, b.max.x - b.min.x);
        const cx = (b.min.x + b.max.x) / 2, cz = (b.min.z + b.max.z) / 2; let up = 99; for (let y = b.max.y; y < b.max.y + 6; y += .25) { if ([[cx, cz], [b.min.x, b.min.z], [b.max.x, b.max.z], [b.min.x, b.max.z], [b.max.x, b.min.z]].some(([x, z]) => solid(x, y, z))) { up = y - b.max.y; break; } } r.head = Math.min(r.head, up);
        for (const dy of [.5, 1.2, b.max.y - b.min.y - .2]) { const y = b.min.y + dy; for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x0 = dx > 0 ? b.max.x : dx < 0 ? b.min.x : cx, z0 = dz > 0 ? b.max.z : dz < 0 ? b.min.z : cz; for (let d = 0; d < 3; d += .1) if (solid(x0 + dx * d, y, z0 + dz * d)) { if (d < r.side) r.at = "t" + t.toFixed(1) + " y+" + (y - 4).toFixed(1) + " at " + (x0 + dx * d).toFixed(1) + "," + (z0 + dz * d).toFixed(1) + " id " + w.getVoxel(Math.floor(x0 + dx * d), Math.floor(y), Math.floor(z0 + dz * d)); r.side = Math.min(r.side, d); break; } } } } }
    for (const n of names) { const r = res[n]; out.push(n.padEnd(8) + ' top ' + (r.headT - 4).toFixed(2) + ' m over the floor | headroom (min over time, head top to the roof/lintel) ' + (r.head > 90 ? 'free' : r.head.toFixed(2) + ' m') + ' | beside (nearest block, min over time) ' + (r.side > 90 ? '> 3 m' : r.side.toFixed(2) + ' m') + ' [' + r.at + ']' + ' | widest ' + r.widest.toFixed(2) + ' m'); }
    return out.join('\n'); }));
} finally { await browser.close(); await server.close(); }
