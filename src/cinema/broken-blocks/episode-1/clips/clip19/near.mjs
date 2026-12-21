// what stands near the lens in every shot (B-58: a dark board filled the picture): a 9 x 5 grid of rays from the camera at three moments of every shot; the nearest hit and how many rays hit within 2.5 m
// node on-bundle.mjs <bundle> clip20/near.mjs broken-blocks-1-clip19.html
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const pageName = process.argv.slice(2).find(a => a.endsWith('.html'));
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn' }); await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
  await page.goto(`${server.resolvedUrls.local[0]}${pageName}?export`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 360000 });
  console.log(await page.evaluate(async () => { const T = await import('/@on-bundle/three.js'); const P = window.pilot, st = P.debug.stage, out = [], rc = new T.Raycaster(); rc.far = 12;
    const shots = P.shotsList, f1 = v => v.toFixed(1);
    for (let i = 0; i < shots.length; i++) { const s = shots[i], end = shots[i + 1]?.at ?? P.duration ?? s.at + 3, ts = [s.at + .3, (s.at + end) / 2, end - .3];
      for (const t of ts) { P.renderFrame(t); st.camera.updateMatrixWorld(true); const hits = [], meshes = [];
        st.scene.traverse(o => { if (!o.isMesh || !o.geometry) return; let p = o; while (p) { if (p.visible === false) return; p = p.parent; } if (o.geometry.attributes.position.count > 400000) return; meshes.push(o); });
        let near = 0, nearest = null;
        for (let a = 0; a < 9; a++) for (let b = 0; b < 5; b++) { rc.setFromCamera(new T.Vector2(-.9 + a * .225, -.8 + b * .4), st.camera); rc.camera = st.camera; let best = null;
          for (const m of meshes) { const h = rc.intersectObject(m, false)[0]; if (h && (!best || h.distance < best.distance)) best = { distance: h.distance, o: m }; }
          if (best && best.distance < 2.5) near++; if (best && (!nearest || best.distance < nearest.distance)) nearest = best; }
        const nm = nearest ? (nearest.o.name || nearest.o.parent?.name || nearest.o.type) + ' <' + (nearest.o.parent?.parent?.name || '') : '-';
        out.push(s.name.padEnd(9) + 't ' + f1(t) + ' near(<2.5m) ' + near + '/45 nearest ' + (nearest ? nearest.distance.toFixed(2) + ' m ' + nm : 'none')); } }
    return out.join('\n'); }));
} finally { await browser.close(); await server.close(); }
