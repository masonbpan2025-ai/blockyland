// what is under a screen point at a time: node on-bundle.mjs <bundle> clip19/probe2.mjs broken-blocks-1-clip19.html <t> <ndcx> <ndcy>
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const [t = 4.1, nx = .77, ny = .21] = process.argv.slice(2).filter(a => !isNaN(Number(a))).map(Number);
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn' }); await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
  await page.goto(`${server.resolvedUrls.local[0]}broken-blocks-1-clip19.html?export`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 360000 });
  console.log(await page.evaluate(async ([t, nx, ny]) => { window.pilot.renderFrame(t); const D = window.pilot.debug, st = D.stage, T = await import('/@on-bundle/three.js'), rc = new T.Raycaster();
    st.camera.updateMatrixWorld(true); rc.setFromCamera(new T.Vector2(nx, ny), st.camera); rc.camera = st.camera;
    const hits = []; const chain = o => { const a = []; let p = o; while (p) { a.push(p.name || p.type); p = p.parent; } return a.join(" < "); }; st.scene.traverse(o => { if (!o.isMesh || !o.geometry) return; let p = o; while (p) { if (p.visible === false) return; p = p.parent; } const h = rc.intersectObject(o, false)[0]; if (h) hits.push({ d: h.distance, o, p: h.point }); });
    hits.sort((a, b) => a.d - b.d);
    return 'cam ' + st.camera.position.toArray().map(v => v.toFixed(1)).join(',') + '\n' + hits.slice(0, 6).map(h => [h.d.toFixed(1), h.o.type, h.o.name, h.o.parent?.name || h.o.parent?.type, h.p.toArray().map(v => v.toFixed(1)).join(','), h.o.geometry.attributes.position.count, h.o.material?.color?.getHexString?.()].join(' ')).join('\n'); }, [t, nx, ny]));
} finally { await browser.close(); await server.close(); }
