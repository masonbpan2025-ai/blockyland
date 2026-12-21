// B-36 (fix 4): what are the coplanar white meshes the scout calls FLICKER in the Jin flash (about 26.5, 5.2, -2526.9)? Lists every mesh whose world box is within 2 m of that point:
// ancestors' names, geometry, material, colour, texture, transparency, depth settings, render order, instancing.
//   node film/scripts/on-bundle.mjs <bundle> src/cinema/broken-blocks/episode-2/clips/clip20/flickprobe.mjs broken-blocks-ep2-clip20.html <t>
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const [page_, time = '45.9'] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  page.on('pageerror', e => console.log('PAGEERROR', e.message));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 1500000 });
  let r = [];
  for (let k = 0; k < 3 && !r.length; k++) {
  await page.evaluate(t => window.pilot.renderFrame(t), +time); await page.waitForTimeout(k ? 3000 : 500);
  r = await page.evaluate(t => {
    window.pilot.renderFrame(t); const d = window.pilot.debug, sc = d.stage.scene, out = [], C = [26.54, 5.23, -2526.88];
    const chain = o => { const a = []; for (let p = o; p; p = p.parent) a.push((p.name || p.type) + (p.visible ? '' : '(hidden)')); return a.slice(0, 7).join(' < '); };
    sc.updateMatrixWorld(true);
    const T3 = window.pilot.THREE;
    sc.traverse(o => { if (!o.isMesh) return; const g = o.geometry; const bb = new T3.Box3().setFromObject(o), cc = bb.getCenter(new T3.Vector3()), dd = bb.getSize(new T3.Vector3()); const c = [cc.x, cc.y, cc.z]; if (Math.hypot(c[0] - C[0], c[1] - C[1], c[2] - C[2]) > 3) return;
      const mat = Array.isArray(o.material) ? o.material[0] : o.material; let vis = true; for (let p = o; p; p = p.parent) if (!p.visible) vis = false;
      out.push({ chain: chain(o), vis, inst: o.isInstancedMesh ? o.count : 0, geo: g.type + ':' + (g.attributes.position?.count ?? 0), size: [dd.x, dd.y, dd.z].map(v => +v.toFixed(2)), at: c.map(v => +v.toFixed(2)),
        mat: mat.type, color: mat.color?.getHexString?.(), map: !!mat.map, mapName: mat.map?.name || mat.map?.image?.src?.slice?.(-40) || '', transparent: mat.transparent, opacity: mat.opacity, depthWrite: mat.depthWrite, depthTest: mat.depthTest,
        poly: mat.polygonOffset ? [mat.polygonOffsetFactor, mat.polygonOffsetUnits] : 0, side: mat.side, ro: o.renderOrder, ud: Object.keys(o.userData || {}).join(',') });
    });
    return out;
  }, +time);
  console.log('try', k, 'found', r.length);
  }
  console.log(JSON.stringify(r, null, 1));
} finally { await browser.close(); await server.close(); }
