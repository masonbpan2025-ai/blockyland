// what the template's meshes are (for the scout's FLICKER pairs), and where Haldor lies:
//   node film/scripts/on-bundle.mjs <bundle> src/cinema/broken-blocks/episode-2/clips/clip07/probe.mjs broken-blocks-ep2-clip07.html
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const [page_] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  page.on('pageerror', e => console.log('PAGEERROR', e.message));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready && window.pilot?.debug, null, { timeout: 600000 });
  const out = await page.evaluate(() => {
    const d = window.pilot.debug, lines = [], f = d.feet[0], T = d.haldor.position.constructor;
    f.updateMatrixWorld(true);
    f.traverse(o => { if (!o.isMesh || o.parent?.name === 'actingFace') return; o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox, s = b.getSize(new T()), m = Array.isArray(o.material) ? o.material[0] : o.material; lines.push(`${o.name || '-'} < ${o.parent?.name || '-'} size ${s.x.toFixed(2)} ${s.y.toFixed(2)} ${s.z.toFixed(2)} mat ${m.color?.getHexString?.()} map ${!!m.map} vis ${o.visible}`); });
    const t0 = d.REST_S + .5; d.haldorAt(t0); d.haldor.updateMatrixWorld(true);
    const p = x => { const v = x.getWorldPosition(new T()); return [v.x, v.y, v.z].map(n => +n.toFixed(2)); };
    return { meshes: lines.slice(0, 40), lying: { head: p(d.haldor.head), hips: p(d.haldor.hips), shinL: p(d.haldor.shinL), spot: d.lyingAt.map(n => +n.toFixed(2)) }, times: { HIT_S: d.HIT_S, REST_S: d.REST_S, tStopped: d.tStopped, T_RUN: d.T_RUN, T_BARR: d.T_BARR, hit: d.TM.hit, release: d.TM.release, filmOfScene0: d.TM.hit + 3 / 30 - d.HIT_S } };
  });
  console.log(JSON.stringify(out, null, 1));
} finally { await browser.close(); await server.close(); }
