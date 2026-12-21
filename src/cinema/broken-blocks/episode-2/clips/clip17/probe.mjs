// frames at given times (the film's own poster(t): the shot's lens, the lit picture) as a numbered sheet, to look at an arm move through its frames:
//   node film/scripts/on-bundle.mjs <bundle> src/cinema/broken-blocks/episode-2/clips/clip17/probe.mjs broken-blocks-ep2-clip17.html <t1,t2,...> <outDir>
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import { writeFileSync, mkdirSync } from 'node:fs';
const [page_, times = '1', outDir = 'frames'] = process.argv.slice(2).filter(a => !a.startsWith('--'));
mkdirSync(outDir, { recursive: true });
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  page.on('pageerror', e => console.log('PAGEERROR', e.message, String(e.stack || '').slice(0, 700)));
  page.on('console', m => { if (m.type() === 'error') console.log('CONSOLE', m.text().slice(0, 300)); });
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off${process.env.FRAMES_QS ?? ''}`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 300000 });
    const out = await page.evaluate(ts => { const d = window.pilot.debug, res = []; const wp = o => { const v = new d.haldor.position.constructor(); o.getWorldPosition(v); return [v.x, v.y, v.z].map(x => +x.toFixed(2)); };
    for (const [t, n] of ts) { d.bodiesAt(t, n); res.push({ t, n, haldor: wp(d.haldor), horse: wp(d.hHa), lub0: wp(d.luRiders[0]), cam: window.pilot.cameraAt ? 1 : 0 }); } return res; }, times.split(',').map(s => { const [t, n] = s.split(':'); return [+t, n]; }));
  for (const r of out) console.log(JSON.stringify(r));
  console.log('frames', times);
} finally { await browser.close(); await server.close(); }

