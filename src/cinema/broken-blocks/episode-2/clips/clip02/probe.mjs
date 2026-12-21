// reach probe for clip 2: how far short each arm's contact is, and where the hands and things are, at times.
//   node film/scripts/on-bundle.mjs <bundle> src/cinema/broken-blocks/episode-2/clips/clip02/probe.mjs broken-blocks-ep2-clip02.html 7.5,29.3,30.1,30.8,31.3
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const [page_, times = '7.5'] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  page.on('pageerror', e => console.log('PAGEERROR', e.message));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 300000 });
  for (const t of times.split(',').map(Number)) {
    const out = await page.evaluate(t => {
      window.pilot.renderFrame(t);
      const d = window.pilot.debug, r = v => [+v.x.toFixed(2), +v.y.toFixed(2), +v.z.toFixed(2)], org = d.sets.at(0, 0, 0), rel = p => [+(p.x - org[0]).toFixed(2), +(p.y - org[1]).toFixed(2), +(p.z - org[2]).toFixed(2)];
      const sh = P => ({ R: P.last.R?.short ?? null, L: P.last.L?.short ?? null });
      return { florin: { short: sh(d.pF), R: rel(d.handOf(d.florin, 'R')), L: rel(d.handOf(d.florin, 'L')) }, clerk: { short: sh(d.pC), R: rel(d.handOf(d.clerk, 'R')) },
        porters: d.porters.map((p, i) => ({ at: rel(p.position), short: sh(d.pP[i]), R: rel(d.handOf(p, 'R')) })), leaf: d.sets.leaf.rotation.y.toFixed(2), crown: rel(d.crown.position), vis: d.crown.visible };
    }, t);
    console.log('t=' + t, JSON.stringify(out));
  }
} finally { await browser.close(); await server.close(); }
