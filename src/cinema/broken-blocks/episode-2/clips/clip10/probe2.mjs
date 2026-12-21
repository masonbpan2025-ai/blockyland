// the helmet's parts: name, visible, world box (min/max y, size x z), at t=0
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
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 300000 });
  const out = await page.evaluate(async () => { const d = window.pilot.debug; d.poseAt(0); d.haldor.updateMatrixWorld(true); const h = d.helmet; const rows = []; const B = h.constructor;
    const T3 = h.position.constructor; const bx = o => { const b = { min: new T3(1e9, 1e9, 1e9), max: new T3(-1e9, -1e9, -1e9) }; o.traverse(m => { if (m.geometry) { m.geometry.computeBoundingBox?.(); const g = m.geometry.boundingBox; if (g) for (const x of [g.min.x, g.max.x]) for (const y of [g.min.y, g.max.y]) for (const z of [g.min.z, g.max.z]) { const p = new T3(x, y, z).applyMatrix4(m.matrixWorld); b.min.min(p); b.max.max(p); } } }); return b; };
    const f = v => v.toArray().map(x => +x.toFixed(2)).join(','); const hb = bx(h);
    rows.push('helmet origin ' + f(h.getWorldPosition(new T3())) + ' box ' + f(hb.min) + ' .. ' + f(hb.max));
    for (const c of h.children) { const b = bx(c); rows.push(` child ${c.name || c.type} vis ${c.visible} n ${c.children.length} box ${f(b.min)} .. ${f(b.max)}`); }
    const hd = d.haldor.head; rows.push('head origin ' + f(hd.getWorldPosition(new T3())) + ' headbox ' + (() => { const b = bx(hd); return f(b.min) + ' .. ' + f(b.max); })());
    return rows; });
  console.log(out.join('\n'));
} finally { await browser.close(); await server.close(); }
