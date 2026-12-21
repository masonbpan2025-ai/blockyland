// what stands at the lens: node film/scripts/on-bundle.mjs <bundle> <this> broken-blocks-ep4-clip08.html <t1,t2,...> <out>
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const [page_, times = '40'] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 1200000 });
  const out = await page.evaluate(ts => ts.map(t => {
    const d = window.pilot.debug, name = window.pilot.shotsList.reduce((a, s) => (t >= s.at ? s : a), window.pilot.shotsList[0]).name;
    d.world(t); const c = d.CAMS[name](t, 0), p = c.pos, scene = d.sets.scene, near = [];
    scene.updateMatrixWorld(true);
    scene.traverse(o => { if (!o.isMesh || !o.visible || !o.geometry) return; if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld), dist = b.distanceToPoint(p); if (dist < 1.2 && b.getSize(new p.constructor()).length() < 60) near.push([+dist.toFixed(2), o.name || o.parent?.name || o.type, o.material?.map?.name || o.material?.name || '', o.parent?.name || '']); });
    near.sort((a, b) => a[0] - b[0]);
    const hp = d.hugh.getWorldPosition(new p.constructor()); return { t, name, pos: p.toArray().map(n => +n.toFixed(2)), hugh: hp.toArray().map(n => +n.toFixed(2)), look: c.look?.toArray?.().map(n => +n.toFixed(2)), near: near.slice(0, 2) };
  }), times.split(',').map(Number));
  for (const o of out) console.log(JSON.stringify(o));
  console.log('probe done');
} finally { await browser.close(); await server.close(); }
