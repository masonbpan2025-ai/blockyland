// the duke's face state after each poster frame: powershell -File onb.ps1 12 probe.mjs 17.3,17.8 probe  (log: delivery/probe.log, UTF-16)
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const [page_, times = '17.3'] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&physics=off`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 1200000 });
  for (const t of times.split(',').map(Number)) {
    const out = await page.evaluate(async t => { await window.pilot.poster(t); const d = window.pilot.debug, f = d.duke;
      const p = d.face.track('duke')(t), pick = o => ({ lidU: o.lidU, lidL: o.lidL, browY: o.browY, mouthOpen: o.mouthOpen, smile: o.smile, mouthW: o.mouthW }), m0 = f.face.metrics(); d.applyFaces(t, 'duke'); const m1 = f.face.metrics(); return { t, af: window.__af, sets: window.__sets, pre: window.__pre, ev: JSON.stringify((window.__ev ?? []).slice(-14)), stk: window.__stk, shutter: +d.sets.shutter.rotation.y.toFixed(2), track: pick(p), faceAct: f.userData.faceAct, before: [m0.eyeOpen, m0.browHeight, m0.mouthOpen, m0.mouthCurve], after: [m1.eyeOpen, m1.browHeight, m1.mouthOpen, m1.mouthCurve] }; }, t);
    console.log(JSON.stringify(out));
  }
} finally { await browser.close(); await server.close(); }
