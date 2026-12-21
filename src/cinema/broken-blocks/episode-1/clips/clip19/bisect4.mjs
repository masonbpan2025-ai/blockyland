// which object lies on the gold bar's pixel? project every mesh's box onto the frame at 29.6 s and list those covering (124, 420) of 1920 x 1080
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn' }); await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  await page.goto(`${server.resolvedUrls.local[0]}broken-blocks-1-clip19.html?export`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 360000 });
  const THREE = await page.evaluate(() => 0);
  console.log(await page.evaluate(async () => { const T = await import('/@on-bundle/three.js'); const D = window.pilot.debug, st = D.stage, out = []; window.pilot.renderFrame(29.6);
    const cam = st.camera; cam.updateMatrixWorld(true); const px = [124 / 1920, 420 / 1080], box = new T.Box3(), v = new T.Vector3(), hits = [];
    st.scene.traverse(o => { if (!(o.isMesh || o.isSprite || o.isPoints || o.isLine) || !o.visible) return; let p = o.parent, vis = true; while (p) { if (!p.visible) vis = false; p = p.parent; } if (!vis) return;
      let ok = false; if (o.geometry) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); box.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld); } else { box.setFromCenterAndSize(o.getWorldPosition(v), new T.Vector3(1, 1, 1)); }
      const xs = [], ys = []; let behind = false;
      for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) for (const z of [box.min.z, box.max.z]) { v.set(x, y, z).project(cam); if (v.z > 1) behind = true; xs.push((v.x + 1) / 2); ys.push((1 - v.y) / 2); }
      if (behind) return; const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
      if (px[0] >= x0 && px[0] <= x1 && px[1] >= y0 && px[1] <= y1) hits.push({ o, area: (x1 - x0) * (y1 - y0), dist: box.getCenter(new T.Vector3()).distanceTo(cam.position) }); });
    hits.sort((a, b) => a.area - b.area);
    const cv = st.renderer.domElement, c2 = document.createElement('canvas'), x2 = c2.getContext('2d', { willReadFrequently: true });
    const count = () => { window.pilot.renderFrame(29.6); c2.width = cv.width; c2.height = cv.height; x2.drawImage(cv, 0, 0); const d = x2.getImageData(0, 0, c2.width, Math.floor(c2.height * .6)).data; let n = 0; for (let i = 0; i < d.length; i += 4) { const r = d[i], g = d[i + 1], b = d[i + 2]; if (r > 190 && g > 140 && b < 90 && r - b > 120 && g / r > .7) n++; } return n; };
    out.push('gold before ' + count()); for (const h of hits) { h.o.visible = false; out.push('hiding the mesh: gold ' + count() + '; its vertices ' + h.o.geometry.attributes.position.count + ', parent children ' + h.o.parent.children.length + ', grandparent ' + h.o.parent.parent?.type); h.o.visible = true; const g = h.o.geometry; g.computeBoundingBox(); const b = g.boundingBox; out.push('bbox ' + b.min.toArray().map(n => n.toFixed(1)) + ' .. ' + b.max.toArray().map(n => n.toFixed(1)) + ' index ' + [...h.o.parent.children].indexOf(h.o) + ' parent keys ' + Object.keys(h.o.parent.userData).join(',') + ' name ' + h.o.parent.name + ' ud ' + JSON.stringify(h.o.userData).slice(0, 120)); const c = g.attributes.color; if (c) { const n = c.count, avg = [0, 0, 0]; for (let i = 0; i < n; i++) { avg[0] += c.getX(i); avg[1] += c.getY(i); avg[2] += c.getZ(i); } out.push('mean vertex colour ' + avg.map(a => (a / n).toFixed(2))); } }
    out.push(hits.length + ' objects cover the pixel; the smallest:');
    for (const h of hits.slice(0, 8)) { const o = h.o; out.push(o.type + ' "' + o.name + '" parent ' + (o.parent?.type) + ' "' + (o.parent?.name ?? '') + '" geom ' + (o.geometry?.type ?? '') + ' mat ' + (o.material?.type ?? '') + ' color ' + (o.material?.color?.getHexString?.() ?? '') + ' area ' + h.area.toFixed(4) + ' dist ' + h.dist.toFixed(0) + ' pos ' + o.getWorldPosition(new T.Vector3()).toArray().map(n => n.toFixed(0))); }
    return out.join('\n'); }));
} finally { await browser.close(); await server.close(); }
