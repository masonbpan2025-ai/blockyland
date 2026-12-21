// what is visible near a spot at a time (B-48 round 3): node film/scripts/on-bundle.mjs <bundle> src/cinema/broken-blocks/episode-2/clips/clip09/probeVis.mjs broken-blocks-ep2-clip09.html 43.4 3.3,28.7
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const [page_, t, xz] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  page.on('pageerror', e => console.log('PAGEERROR', e.message));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready && window.pilot?.debug, null, { timeout: 600000 });
  const out = await page.evaluate(([t, xz]) => {
    const d = window.pilot.debug; window.pilot.poster(+t); const V3 = d.galen.position.constructor, o = new V3(); d.at(0, 0, 0).forEach((x, i) => o.setComponent(i, x));
    const [hx, hz] = xz.split(',').map(Number), c = new V3(o.x + hx, 6, o.z + hz), r = [], p = new V3();
    const vis = n => { for (let a = n; a; a = a.parent) if (!a.visible) return false; return true; };
    d.stage.scene.children.forEach(n => { if (!vis(n)) return; n.getWorldPosition(p); const dist = Math.hypot(p.x - c.x, p.z - c.z); if (dist < 3.5) r.push(`${n.type} "${n.name}" d=${dist.toFixed(2)} y=${p.y.toFixed(1)} kids=${n.children.length}`); });
    return r;
  }, [t, xz]);
  console.log(out.join('\n'));
} finally { await browser.close(); await server.close(); }
