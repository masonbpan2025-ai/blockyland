// where Xander's right leg is at times (the seated kick), and where the scroll is: node film/scripts/on-bundle.mjs <bundle> .../clip03/probe.mjs broken-blocks-ep2-clip03.html 2.8,3.0,3.1
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const [page_, times = '3.0'] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  page.on('pageerror', e => console.log('PAGEERROR', e.message));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready && window.pilot?.debug, null, { timeout: 600000 });
  console.log('sole at contact by legR', JSON.stringify(await page.evaluate(() => [1.2, 1.0, .9, .8, .7, .6].map(l => [l, window.pilot.debug.tryOut(l, .06)]))));
  for (const t of times.split(',').map(Number)) {
    const out = await page.evaluate(t => {
      window.pilot.renderFrame(t);
      const d = window.pilot.debug, x = d.xander, org = d.sets.at(0, 0, 0), rel = p => [+(p.x - org[0]).toFixed(2), +(p.y - org[1]).toFixed(2), +(p.z - org[2]).toFixed(2)];
      const names = ['legR', 'shinR', 'kneeR', 'legL', 'shinL'].map(n => n + ':' + (x[n] ? x[n].rotation.x.toFixed(2) : '-'));
      return { names, sole: rel(window.pilot.THREE && x.shinR ? x.shinR.localToWorld(new d.AIM.constructor(0, -x.legLen * (1 - x.legJoint), 0)) : d.AIM), scroll: rel(d.sets.scroll.position), hand: rel(d.handOf(x, 'R')) };
    }, t);
    console.log('t=' + t, JSON.stringify(out));
  }
} finally { await browser.close(); await server.close(); }
