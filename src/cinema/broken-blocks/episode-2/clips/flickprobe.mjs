// head roll and pitch of named figures at given times, on a built clip (its window.pilot.debug.poseAt and figures):
//   node film/scripts/on-bundle.mjs <bundle> src/cinema/broken-blocks/episode-2/clips/flickprobe.mjs <page> <times,> <names,>   -> one line a time: name roll/pitch (degrees; roll = ears' line off the horizontal)
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const [page_, times = '1', names = 'haldor'] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  page.on('pageerror', e => console.log('PAGEERROR', e.message.slice(0, 400)));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 300000 });
  const out = await page.evaluate(async ([ts, ns]) => { const { layerConflicts } = await import('/src/outfitLayers.js'), d = window.pilot.debug, res = [];
    const info = o => { const g = o.geometry; g.computeBoundingBox(); const b = g.boundingBox, w = o.getWorldPosition(o.position.clone().set(0, 0, 0)); let p = o, path = []; while (p && p !== d[ns[0]]) { path.push(p.name || p.type); p = p.parent; } return { path: path.join('<'), size: [b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z].map(v => +v.toFixed(3)), mat: o.material?.name || o.material?.color?.getHexString?.(), world: [w.x, w.y, w.z].map(v => +v.toFixed(2)) }; };
    for (const t of ts) { d.poseAt(t); window.pilot.renderFrame?.(t); for (const n of ns) { const f = d[n]; for (const k of layerConflicts(f)) res.push({ t, n, gap: +(k.gap * 1000).toFixed(1), area: Math.round(k.area * 1e4), a: info(k.a), b: info(k.b) }); } }
    return res; }, [times.split(',').map(Number), names.split(',')]);
for (const r of out) console.log(JSON.stringify(r));
} finally { await browser.close(); await server.close(); }
