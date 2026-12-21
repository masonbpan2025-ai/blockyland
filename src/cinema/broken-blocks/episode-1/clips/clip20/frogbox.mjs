// the frog's tongue and mouth at yaw 0 (facing -z), in metres from its origin
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn' }); await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
  await page.goto(`${server.resolvedUrls.local[0]}broken-blocks-1-clip20.html?export`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 360000 });
  console.log(await page.evaluate(async () => { const T = await import('/@on-bundle/three.js'); const P = window.pilot, D = P.debug, out = []; P.renderFrame(17);
    const frog = D.frog, f2 = v => v.toFixed(3); const p0 = frog.position.clone(), r0 = frog.rotation.y; frog.position.set(0, 0, 0); frog.rotation.y = 0;
    const bb = m => { frog.updateMatrixWorld(true); const b = new T.Box3().setFromObject(m); return 'y ' + f2(b.min.y) + '..' + f2(b.max.y) + ' z ' + f2(b.min.z) + '..' + f2(b.max.z) + ' x ' + f2(b.min.x) + '..' + f2(b.max.x); };
    const tg = frog.vanillaParts.tongue, tm = frog.parts.tongue; tm.visible = true;
    out.push('tongue meshes ' + Object.keys(frog.parts).filter(k => /tongue/.test(k)).join(','));
    for (const k of [1, 2, 3]) { tg.scale.z = k; out.push('scale.z ' + k + ' tongue ' + bb(tg)); }
    tg.scale.z = 1; out.push('group pos ' + tg.position.toArray().map(f2) + ' rot ' + tg.rotation.toArray().slice(0, 3).map(f2));
    // head front (mouth) with the front nodded 0 and -.31 (jaw open)
    const head = frog.vanillaParts.head, hs = Object.entries(frog.parts).filter(([k]) => k.startsWith('head')).map(([k, m]) => k + ' ' + bb(m)); out.push(hs.join(' | '));
    out.push('front rot ' + head.rotation.x); head.rotation.x = -.31; out.push('open: ' + Object.entries(frog.parts).filter(([k]) => k.startsWith('head')).map(([k, m]) => k + ' ' + bb(m)).join(' | '));
    frog.position.copy(p0); frog.rotation.y = r0; return out.join('\n'); }));
} finally { await browser.close(); await server.close(); }
