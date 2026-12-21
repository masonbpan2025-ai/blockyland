// the helmet's numbers at given times (the hands, the rim keys, the helmet, the head): node film/scripts/on-bundle.mjs <bundle> src/cinema/broken-blocks/episode-2/clips/clip10/probe.mjs broken-blocks-ep2-clip10.html <t1,t2,...>
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const [page_, times = '8'] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  page.on('pageerror', e => console.log('PAGEERROR', e.message));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 300000 });
  const out = await page.evaluate(ts => { const d = window.pilot.debug, r = d.rims, f = v => v.toArray().map(x => +x.toFixed(2)).join(','); return ts.map(t => { d.poseAt(t); d.haldor.updateMatrixWorld(true);
    const sh = ['R','L'].map(k => k + ' short ' + (r.pHa.last?.[k]?.short ?? 'na')).join(' '); const hd = d.haldor.head.localToWorld(new d.helmet.position.constructor(0, 0, 0)); return `t${t} handR ${f(d.hand(d.haldor, 'R'))} handL ${f(d.hand(d.haldor, 'L'))} rimUp+ ${f(r.rimUp(1)())} rimUp- ${f(r.rimUp(-1)())} helmet ${f(d.helmet.position)} (parent ${d.helmet.parent?.name || d.helmet.parent?.type}) headO ${f(hd)} ${sh} CEN ${r.CEN.toFixed(2)} HH ${r.HH.toFixed(2)} HB ${r.HBASE.toFixed(2)} RIM ${r.RIM.toFixed(2)}`; }); }, times.split(',').map(Number));
  console.log(out.join('\n'));
} finally { await browser.close(); await server.close(); }
