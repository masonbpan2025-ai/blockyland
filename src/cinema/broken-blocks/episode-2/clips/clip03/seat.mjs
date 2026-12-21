// Xander's room on the throne (film/README.md guideline 2, "Every move made in a seat, too"): every vertex of his figure (skinned meshes by getVertexPosition; his crown, mantle, the melon
// in his hand) at every frame he sits, and the least distance to the throne's back plate and its two arms.
//   node film/scripts/on-bundle.mjs <bundle> src/cinema/broken-blocks/episode-2/clips/clip03/seat.mjs broken-blocks-ep2-clip03.html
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
    const P = window.pilot, d = P.debug, T = d.xander.position.constructor === undefined ? null : null;
    const V = d.AIM.constructor, B3 = d.sets.seat.constructor === undefined ? null : null;
    const Box3 = P.THREE?.Box3;
    const boxes = []; const b = new Box3(), s = new V(); d.sets.seat.updateMatrixWorld(true);
    d.sets.seat.traverse(o => { if (!o.isMesh) return; b.setFromObject(o); b.getSize(s); boxes.push({ box: b.clone(), size: [s.x, s.y, s.z].map(x => +x.toFixed(2)) }); });
    const back = boxes.find(x => Math.abs(x.size[1] - 1.3) < .03), arms = boxes.filter(x => Math.abs(x.size[1] - .48) < .03 && x.size[2] < .3);
    const ts = []; for (let f = 0; f <= Math.round(P.times.RELEASE * 30 + 90); f++) { const t = f / 30; if ((t > 2.7 && t < 4.2) || (t > 31.5 && t < 34.6) || f % 6 === 0) ts.push(t); }
    const v = new V(); let worstBack = { d: 9 }, worstArm = { d: 9 }, reachX = { x: -1e9 };
    for (const t of ts) {
      P.renderFrame(t); d.xander.visible = true; d.xander.updateMatrixWorld(true);
      for (const root of [d.xander, d.sets.rotten]) root.traverse(o => { if (!o.isMesh || !o.geometry?.attributes?.position) return; let vis = true; for (let x = o; x && x && x !== root.parent; x = x.parent) if (x.visible === false) vis = false; if (!vis) return;
        const pos = o.geometry.attributes.position; if (o.isSkinnedMesh) o.skeleton.update();
        for (let i = 0; i < pos.count; i += 1) { o.getVertexPosition ? o.getVertexPosition(i, v) : v.fromBufferAttribute(pos, i); v.applyMatrix4(o.matrixWorld);
          if (v.y > 8.6 && v.x > reachX.x) reachX = { x: +v.x.toFixed(3), t: +t.toFixed(2), part: o.name || o.parent?.name || '?', y: +v.y.toFixed(2), z: +v.z.toFixed(2) }; const db = back.box.distanceToPoint(v); if (db < worstBack.d) worstBack = { d: +db.toFixed(3), t: +t.toFixed(2), part: o.name || o.parent?.name || '?', at: [v.x, v.y, v.z].map(x => +x.toFixed(2)) };
          for (const a of arms) { const da = a.box.distanceToPoint(v); if (da < worstArm.d && v.y > 8.6) worstArm = { d: +da.toFixed(3), t: +t.toFixed(2), part: o.name || o.parent?.name || '?', at: [v.x, v.y, v.z].map(x => +x.toFixed(2)) }; } } });
    }
    return { back: back && back.size, backMin: back && [back.box.min.x, back.box.max.x].map(x => +x.toFixed(2)), arms: arms.length, frames: ts.length, reachX, worstBack, worstArm };
  });
  console.log('RESULT ' + JSON.stringify(res));
} finally { await browser.close(); await server.close(); }
