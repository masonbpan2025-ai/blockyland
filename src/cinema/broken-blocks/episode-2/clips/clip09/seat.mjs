// Haldor's room on the throne (film/README.md guideline 2, "Every move made in a seat, too"; B-69): every vertex of his figure (skinned meshes by getVertexPosition) at every frame he sits (0 s to the leap) and
// for the leap's first frames, the least distance to the throne's back plate and its two arms (and the seat's top), and the headroom above his head (a ray up from the top of it to the first thing).
//   node film/scripts/on-bundle.mjs <bundle> src/cinema/broken-blocks/episode-2/clips/clip09/seat.mjs broken-blocks-ep2-clip09.html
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
  const res = await page.evaluate(() => {
    const P = window.pilot, d = P.debug, TH = P.THREE, V = TH.Vector3, Box3 = TH.Box3;
    const boxes = [], b = new Box3(), s = new V(); d.sets.seat.updateMatrixWorld(true);
    d.sets.seat.traverse(o => { if (!o.isMesh) return; b.setFromObject(o); b.getSize(s); boxes.push({ box: b.clone(), size: [s.x, s.y, s.z].map(x => +x.toFixed(2)) }); });
    const back = boxes.find(x => Math.abs(x.size[1] - 1.3) < .03), arms = boxes.filter(x => Math.abs(x.size[1] - .48) < .03 && x.size[2] < .3);
    const seatTop = boxes.filter(x => x.size[1] < .4 && x.size[0] > .5 && x.size[2] > .5);
    const T0 = P.times.LEAP, ts = []; for (let f = 0; f <= Math.round((T0 + .35) * 30); f++) { const t = f / 30; if ((t > P.times.TAP - .8 && t < P.times.TAP + 1.2) || (t > P.times.TW - .6 && t < P.times.TW + 1.1) || t > T0 - .8 || f % 5 === 0) ts.push(t); }
    const v = new V(), ray = new TH.Raycaster(), out = { back: { d: 9 }, arm: { d: 9 }, head: { y: -9 }, roof: { h: 99 } };
    for (const t of ts) {
      d.poseAt(t); d.haldor.visible = true; d.haldor.updateMatrixWorld(true);
      let top = { y: -9, x: 0, z: 0 };
      d.haldor.traverse(o => { if (!o.isMesh || !o.geometry?.attributes?.position) return; let vis = true; for (let x = o; x; x = x.parent) if (x.visible === false) vis = false; if (!vis) return;
        const pos = o.geometry.attributes.position; if (o.isSkinnedMesh) o.skeleton.update();
        for (let i = 0; i < pos.count; i++) { o.getVertexPosition ? o.getVertexPosition(i, v) : v.fromBufferAttribute(pos, i); v.applyMatrix4(o.matrixWorld);
          if (v.y > top.y) top = { y: v.y, x: v.x, z: v.z };
          if (t < T0 - .1) { const db = back.box.distanceToPoint(v); if (db < out.back.d) out.back = { d: +db.toFixed(3), t: +t.toFixed(2), part: o.name || o.parent?.name || '?', at: [v.x, v.y, v.z].map(x => +x.toFixed(2)) };
            for (const a of arms) { const da = a.box.distanceToPoint(v); if (da < out.arm.d && v.y > 8.6) out.arm = { d: +da.toFixed(3), t: +t.toFixed(2), part: o.name || o.parent?.name || '?', at: [v.x, v.y, v.z].map(x => +x.toFixed(2)) }; } } } });
      if (top.y > out.head.y) out.head = { y: +top.y.toFixed(2), t: +t.toFixed(2) };
      ray.set(new V(top.x, top.y + .01, top.z), new V(0, 1, 0)); ray.far = 20; const hit = ray.intersectObjects(d.stage.scene.children, true).find(h => !h.object.isLine && h.object.visible !== false && !(() => { for (let x = h.object; x; x = x.parent) if (x === d.haldor) return true; return false; })());
      const room = hit ? hit.distance : 99; if (room < out.roof.h) out.roof = { h: +room.toFixed(2), t: +t.toFixed(2), what: hit?.object.name || hit?.object.parent?.name || '?' };
    }
    return { back: back && back.size, arms: arms.length, seatTop: seatTop.length, frames: ts.length, ...out };
  });
  console.log('RESULT ' + JSON.stringify(res));
} finally { await browser.close(); await server.close(); }
