// binary search for the gold bar: keep the lights and half of the scene's children, count gold pixels, narrow down
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn' }); await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  await page.goto(`${server.resolvedUrls.local[0]}broken-blocks-1-clip19.html?export`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 360000 });
  console.log(await page.evaluate(() => { const D = window.pilot.debug, st = D.stage, T = 29.6, out = [];
    const cv = st.renderer.domElement, c2 = document.createElement('canvas'), x2 = c2.getContext('2d', { willReadFrequently: true });
    const count = () => { window.pilot.renderFrame(T); c2.width = cv.width; c2.height = cv.height; x2.drawImage(cv, 0, 0); const d = x2.getImageData(0, 0, c2.width, Math.floor(c2.height * .6)).data; let n = 0; for (let i = 0; i < d.length; i += 4) { const r = d[i], g = d[i + 1], b = d[i + 2]; if (r > 190 && g > 140 && b < 90 && r - b > 120 && g / r > .7) n++; } return n; };
    const kids = st.scene.children.filter(k => !k.isLight);
    out.push('meshes+groups ' + kids.length + ' (lights kept), base ' + count());
    let set = kids;
    const only = sub => { for (const k of kids) k.visible = sub.includes(k); };
    for (let it = 0; it < 14 && set.length > 1; it++) { const a = set.slice(0, Math.ceil(set.length / 2)), b = set.slice(a.length); only(a); const ca = count(); only(b); const cb = count(); out.push('iter ' + it + ': ' + set.length + ' -> first half ' + ca + ', second half ' + cb); set = ca >= cb ? a : b; if (ca < 20 && cb < 20) { out.push('both low: the bar needs two parts'); break; } }
    for (const k of set) out.push('LEFT: ' + k.type + ' "' + k.name + '" children ' + k.children.length + ' geom ' + (k.geometry?.type ?? '') + ' pos ' + k.position.toArray().map(n => n.toFixed(1)) + ' scale ' + k.scale.toArray().map(n => n.toFixed(1)) + ' mat ' + (k.material?.type ?? '') + ' color ' + (k.material?.color?.getHexString?.() ?? ''));
    kids.forEach(k => { k.visible = true; });
    return out.join('\n'); }));
} finally { await browser.close(); await server.close(); }
