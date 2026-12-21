// where Haldor's hands and head are at given times (the built clip's own debug): node film/scripts/on-bundle.mjs <bundle> src/cinema/broken-blocks/episode-2/clips/clip25/dbg.mjs broken-blocks-ep2-clip25.html <t1,t2,...>
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const [page_, times = '26'] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  page.on('pageerror', e => console.log('PAGEERROR', e.message.slice(0, 400)));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 300000 });
  const out = await page.evaluate(ts => { const d = window.pilot.debug, r = {};
    const [ox, , oz] = d.sets.at(0, 0, 0), loc = v => [+(v.x - ox).toFixed(2), +v.y.toFixed(2), +(v.z - oz).toFixed(2)];
    const xs = [-2.4, -1.6, -.8, 0, .8, 1.6, 2.4, 3.3, 4.0]; r.sweep = xs.map(x => { window.__armx = x; d.poseAt(6.0); const m = d.msg; m.updateMatrixWorld(true); const H = d.hand(m, 'R'); return [x, +H.y.toFixed(2), +(H.x - ox).toFixed(2), +(H.z - oz).toFixed(2)]; }); window.__armx = undefined;
    r.vox = []; for (const y of [4, 5, 6, 7]) for (const x of [4525, 4526, 4527]) for (const z of [6, 7, 8]) r.vox.push([x, y, z, d.stage.world.getVoxel(x, y, z)]);
    d.poseAt(6.0); d.msg.updateMatrixWorld(true); const low = []; const bx = new d.msg.position.constructor(); d.msg.traverse(o => { if (o.isMesh && o.visible) { const b = new (d.msg.position.constructor === undefined ? Object : d.msg.position.constructor)(); } });
    r.lowFn = (() => { const T3 = window.pilot.debug.msg.position.constructor; const fn = () => { let mn = 99, who = '', lowO = null; d.msg.traverse(o => { if (o.isMesh && o.visible && o.geometry) { o.geometry.computeBoundingBox(); const bb = o.geometry.boundingBox; for (const x of [bb.min.x, bb.max.x]) for (const y of [bb.min.y, bb.max.y]) for (const z of [bb.min.z, bb.max.z]) { const v = new T3(x, y, z).applyMatrix4(o.matrixWorld); if (v.y < mn) { mn = v.y; lowO = o; let p = o, ch = []; while (p && p !== d.msg) { ch.push(p.name || p.type); p = p.parent; } who = ch.join('<'); } } } }); const wp = new T3(); lowO.getWorldPosition(wp); return [+mn.toFixed(2), who.slice(0, 20), [+(wp.x - ox).toFixed(2), +wp.y.toFixed(2), +(wp.z - oz).toFixed(2)], JSON.stringify(lowO.geometry.parameters), lowO.material?.color?.getHexString?.()]; };
      const res = []; for (const x of [undefined, 0, 4.0]) { window.__armx = x; d.poseAt(6.0); d.msg.updateMatrixWorld(true); res.push([x, ...fn()]); } window.__armx = undefined; return res; })();
    r.low = (() => { const T3 = window.pilot.debug.msg.position.constructor, out = []; d.msg.traverse(o => { if (o.isMesh && o.visible && o.geometry) { o.geometry.computeBoundingBox(); const bb = o.geometry.boundingBox; let mn = 99; for (const x of [bb.min.x, bb.max.x]) for (const y of [bb.min.y, bb.max.y]) for (const z of [bb.min.z, bb.max.z]) { const v = new T3(x, y, z).applyMatrix4(o.matrixWorld); mn = Math.min(mn, v.y); } out.push([+mn.toFixed(2), o.name || o.parent?.name || o.geometry.type]); } }); return out.sort((a, b) => a[0] - b[0]).slice(0, 8); })();
    r.t = ts.map(t => { d.poseAt(t); const m = d.msg; m.updateMatrixWorld(true); const W = o => o.getWorldPosition(m.position.clone()); const H = d.hand(m, 'R'), sc = d.sets.scroll.getWorldPosition(m.position.clone()), hh = d.hand(d.haldor, 'R');
      return { t, head: loc(W(m.head)), chest: loc(W(m.chest)), handR: loc(H), scroll: loc(sc), legL: loc(W(m.legL)), haldorHandR: loc(hh), haldorHead: loc(W(d.haldor.head)) }; });
    return r; }, times.split(',').map(Number));
  console.log(JSON.stringify(out));
} finally { await browser.close(); await server.close(); }
