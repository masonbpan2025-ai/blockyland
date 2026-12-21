// the head's size and what sits on it: node on-bundle.mjs <bundle> clip19/headbox.mjs broken-blocks-1-clip19.html
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn' }); await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
  await page.goto(`${server.resolvedUrls.local[0]}broken-blocks-1-clip19.html?export`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 360000 });
  console.log(await page.evaluate(async () => { const T = await import('/@on-bundle/three.js'); window.pilot.renderFrame(1);
    const out = [];
    for (const f of window.pilot.cast) { const n = f.name; if (!['ilian', 'maren', 'mordrek'].includes(n)) continue; f.updateMatrixWorld(true);
      const inv = f.head.matrixWorld.clone().invert(), b = new T.Box3(); const sc = new T.Vector3(); f.head.getWorldScale(sc);
      f.head.traverse(o => { if (o.isMesh && o.geometry) { o.geometry.computeBoundingBox(); const bb = o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld).applyMatrix4(inv); out.push(n + ' mesh ' + (o.name || o.parent.name || o.type) + ' y ' + bb.min.y.toFixed(3) + '..' + bb.max.y.toFixed(3) + ' x ' + bb.min.x.toFixed(2) + '..' + bb.max.x.toFixed(2) + ' z ' + bb.min.z.toFixed(2) + '..' + bb.max.z.toFixed(2)); } });
      out.push(n + ' headScale ' + sc.toArray().map(v => v.toFixed(3)) + ' children ' + f.head.children.map(c => c.type + '@' + c.position.toArray().map(v => v.toFixed(3))).join(' | ') + ' props ' + Object.keys(f.props || {}).join(','));
    }
    return out.join('\n'); }));
} finally { await browser.close(); await server.close(); }
