// Clip 4's frames and layout probe (positions only), on the bundle: node film/scripts/on-bundle.mjs <bundle> clip04/probe.mjs <page> <t1,t2,...> <outDir>
// Writes t<time>.png for each time (the film's poster(t)) and prints the page's own lines (clip04 lens, errors) and, at each time: the copies drawn and
// walking, the gaps between the heads of the full figures in view (and to the nearest copy), the captain's fist to the straggler's back, the drummers' marks.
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
  page.on('console', m => { const s = m.text(); if (/clip04|rror|warn|fail/i.test(s) && !/DevTools|GPU stall|\[vite\]/.test(s)) console.log('[page]', s.slice(0, 300)); });
  page.on('pageerror', e => console.log('[pageerror]', String(e).slice(0, 400)));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 1200000 });
  for (const t of times.split(',').map(Number)) {
    const png = await page.evaluate(t => window.pilot.poster(t), t); writeFileSync(`${outDir}/t${t.toFixed(2)}.png`, Buffer.from(png, 'base64'));
    const info = await page.evaluate(t => {
      const D = window.pilot.debug, r = v => +v.toFixed(2), O = [3200, 3200];
      const figs = [D.sorin, D.milo, D.zoltan, D.bearer, D.captain, D.straggler, ...D.HEAD, ...D.DRUMMER].filter(f => f.visible);
      const heads = figs.map(f => [f.name, D.headOf(f)]), pairs = [];
      for (let i = 0; i < heads.length; i++) for (let j = i + 1; j < heads.length; j++) { const d = heads[i][1].distanceTo(heads[j][1]); if (d < 1.2) pairs.push(`${heads[i][0]}-${heads[j][0]} ${r(d)}`); }
      const at = Object.fromEntries(figs.filter(f => /chu|captain|straggler|drum/.test(f.name)).map(f => { f.updateMatrixWorld(true); return [f.name, [r(f.position.x - O[0]), r(f.position.y), r(f.position.z - O[1])]]; }));
      return { rw: r(D.rwOf(t)), copies: D.counts(), heads: pairs, at, shove: D.straggler.visible ? D.shoveGap() : null, cam: D.stage.camera.position.toArray().map((v, i) => r(v - (i === 1 ? 0 : 3200))) };
    }, t);
    console.log(t, JSON.stringify(info));
  }
  console.log('frames', times);
} finally { await browser.close(); await server.close(); }
