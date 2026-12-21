// How deep one person goes into another at given times, with no contact allowed (the page's solidsAllow ignored), to measure a hand resting on a sleeve:
//   node film/scripts/on-bundle.mjs <bundle> src/cinema/broken-blocks/episode-2/clips/clip19/grab-depth.mjs broken-blocks-ep2-clip19.html <t1,t2,...> <a> <b> [<out.json>]
// (B-35b: clip 20's scout found Corin's fist 8 cm inside Haldor's forearm in its copy of the grab; at most about 2 cm is a hand resting on cloth)
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import { writeFileSync } from 'node:fs';
import { bodiesInto } from '../../../../cineInto.js';
const [page_, times = '41.5', a = 'corin', b = 'haldor', out = ''] = process.argv.slice(2).filter(x => !x.startsWith('--'));
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 480, height: 270 } });
  page.on('pageerror', e => console.log('PAGEERROR', e.message));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?draw=off&export&cine=off&physics=off&samples=1`, { waitUntil: 'commit', timeout: 300000 });
  await page.waitForFunction(() => window.pilot?.renderFrame && window.pilot?.cast, null, { timeout: 1200000 });
  const res = await page.evaluate(({ ts, a, b, fn }) => {
    const P = window.pilot, into = (0, eval)('(' + fn + ')'), cast = (Array.isArray(P.cast) ? P.cast : Object.values(P.cast ?? {})).filter(o => o?.isObject3D);
    return ts.map(t => { P.renderFrame(t); const r = into(cast, { names: [a, b], allow: [], t, tol: 0, step: .02 }); const pa = cast.find(o => o.name === a)?.position, pb = cast.find(o => o.name === b)?.position; return { t, apart: pa && pb ? +Math.hypot(pa.x - pb.x, pa.z - pb.z).toFixed(3) : null, d: pa && pb ? [+(pb.x - pa.x).toFixed(3), +(pb.z - pa.z).toFixed(3)] : null, hits: r.filter(x => [x.a, x.b].includes(a) && [x.a, x.b].includes(b)) }; });
  }, { ts: times.split(',').map(Number), a, b, fn: bodiesInto.toString() });
  for (const r of res) console.log(r.t.toFixed(2), 'apart', r.apart, JSON.stringify(r.d), r.hits.length ? r.hits.map(h => JSON.stringify(h).slice(0, 220)).join(' | ') : 'clear');
  if (out) writeFileSync(out, JSON.stringify(res, null, 1));
} finally { await browser.close(); await server.close(); }
