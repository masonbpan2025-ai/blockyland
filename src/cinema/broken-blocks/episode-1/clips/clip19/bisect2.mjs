// is the gold bar the game sky's sun? list the stage's sky objects and hide each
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
    out.push('base ' + count()); out.push('stage keys: ' + Object.keys(st).join(' '));
    const seen = new Set();
    const tryHide = (label, o) => { if (!o || !('visible' in o) || seen.has(o)) return; seen.add(o); const v = o.visible; o.visible = false; const c = count(); o.visible = v; out.push(label + ' [' + (o.type ?? '?') + ' ' + (o.name ?? '') + '] hidden -> ' + c); };
    for (const k of Object.keys(st)) { const v = st[k]; if (v && typeof v === 'object') { if (v.isObject3D) tryHide(k, v); else for (const k2 of Object.keys(v)) if (v[k2]?.isObject3D) tryHide(k + '.' + k2, v[k2]); } }
    out.push('scene.background ' + (st.scene.background ? st.scene.background.constructor.name : 'none') + ' fog ' + (st.scene.fog ? 'yes' : 'no'));
    return out.join('\n'); }));
} finally { await browser.close(); await server.close(); }
