// what is drawn at a time: node film/scripts/on-bundle.mjs <bundle> src/cinema/broken-blocks/episode-2/clips/clip11/probe.mjs broken-blocks-ep2-clip11.html [t]
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const [page_, t = '2.5'] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  page.on('pageerror', e => console.log('PAGEERROR', e.message));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready && window.pilot?.debug, null, { timeout: 600000 });
  const out = await page.evaluate(t => { const d = window.pilot.debug, s = d.stage; const r = {}; for (const x of [60, 100, 150, 200, 260, 330]) { const [wx, , wz] = d.at(x, 0, -22); r["g" + x] = s.groundAt?.(wx, wz); } const cams = []; s.scene.traverse(o => { if (o.isCamera) cams.push(o.far); }); r.far = cams; r.fog = [s.scene.fog?.near, s.scene.fog?.far]; const b = new window.pilot.THREE.Box3(); if (s.land) { b.setFromObject(s.land.group ?? s.land); r.land = [b.min.toArray(), b.max.toArray()].map(a => a.map(Math.round)); } r.hostBox = (() => { const bb = new window.pilot.THREE.Box3().setFromObject(d.host.army.group ?? s.scene); return 0; })(); return r; }, Number(t));
  console.log(JSON.stringify(out));
} finally { await browser.close(); await server.close(); }
