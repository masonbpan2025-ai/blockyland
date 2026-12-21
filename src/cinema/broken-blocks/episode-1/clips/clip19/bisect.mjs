// hide the scene's children one at a time at a time of the clip and count gold-coloured pixels in the sky: which one is the gold bar?
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const nums = process.argv.slice(2).filter(a => !isNaN(Number(a))).map(Number), T = nums[0] ?? 29.6;
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn' }); await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  await page.goto(`${server.resolvedUrls.local[0]}broken-blocks-1-clip19.html?export`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 360000 });
  console.log(await page.evaluate(T => { const D = window.pilot.debug, st = D.stage, out = [];
    const cv = st.renderer.domElement, c2 = document.createElement('canvas'), x2 = c2.getContext('2d', { willReadFrequently: true });
    const count = () => { window.pilot.renderFrame(T); c2.width = cv.width; c2.height = cv.height; x2.drawImage(cv, 0, 0); const d = x2.getImageData(0, 0, c2.width, Math.floor(c2.height * .6)).data; let n = 0, sx = 0, sy = 0;
      for (let i = 0; i < d.length; i += 4) { const r = d[i], g = d[i + 1], b = d[i + 2]; if (r > 190 && g > 140 && b < 90 && r - b > 120 && g / r > .7) { n++; const p = i / 4; sx += p % c2.width; sy += Math.floor(p / c2.width); } } return n ? [n, Math.round(sx / n), Math.round(sy / n)] : [0, 0, 0]; };
    const base = count(); out.push('t=' + T + ' gold pixels (n, x, y of ' + cv.width + 'x' + cv.height + '): ' + base.join(','));
    const kids = st.scene.children; out.push(kids.length + ' top-level children');
    kids.forEach((k, i) => { if (!k.visible) return; k.visible = false; const c = count(); k.visible = true;
      if (c[0] < base[0] * .6) out.push('HIDING ' + i + ' ' + k.type + ' "' + k.name + '" children ' + k.children.length + ' (' + (k.geometry ? k.geometry.type : '') + ') -> ' + c.join(',')); });
    return out.join('\n'); }, T));
} finally { await browser.close(); await server.close(); }
