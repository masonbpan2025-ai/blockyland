// RP-14: do the armies draw in `end`? (node film/scripts/on-bundle.mjs <bundle> src/cinema/broken-blocks/episode-2/clips/clip14/probeArmy.mjs broken-blocks-ep2-clip14.html [t])
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const [page_, t0 = '39.7'] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  page.on('pageerror', e => console.log('PAGEERROR', e.message));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready && window.pilot?.debug?.ARMIES, null, { timeout: 900000 });
  const out = await page.evaluate(t => {
    const d = window.pilot.debug, r = []; window.pilot.poster(+t);
    const f = x => +x.toFixed(1);
    for (const k of ['wallA', 'footB']) { const a = d.ARMIES[k]; const ms = a.meshes.filter(m => m.count > 0);
      r.push(`${k}: with count ${ms.length} visible ${ms.filter(m => m.visible).length} of ${a.meshes.length}`);
      for (const m of ms.slice(0, 3)) { const e = m.instanceMatrix.array; let chain = '', p = m; while (p) { chain += (p.visible === false ? 'H' : 'v'); p = p.parent; } r.push(`  mesh ${m.name || m.type} count ${m.count} first at ${f(e[12])},${f(e[13])},${f(e[14])} chain ${chain} layers ${m.layers.mask} frustumCulled ${m.frustumCulled}`); } }
    r.push('SPEC.end.armies ' + JSON.stringify(d.SPEC.end.armies));
    return r;
  }, t0);
  console.log(out.join('\n'));
} finally { await browser.close(); await server.close(); }
