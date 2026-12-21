// probe: a hoglin's meshes: onb.ps1 15 ../probe-hog.mjs <t> <sub>
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const [page_, spec = '5', outDir = 'x'] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen(); const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 480, height: 270 } });
  page.on('pageerror', e => console.log('[pageerror]', String(e.stack || e).slice(0, 600)));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 1200000 });
  const out = await page.evaluate(async t => { const d = window.pilot.debug, rows = []; await window.pilot.poster(t); const h = d.HG1; h.updateMatrixWorld(true);
    const V = h.position.constructor, box = o => { const b = new (window.__B3 ?? Object)(); return null; };
    rows.push('HG1 visible ' + h.visible + ' parent ' + (h.parent?.name || h.parent?.type) + ' children ' + h.children.length);
    h.traverse(o => { if (!o.isMesh && !o.isGroup && !o.isObject3D) return; const p = o.getWorldPosition(new V()); let vis = true; for (let q = o; q; q = q.parent) if (q.visible === false) { vis = false; break; }
      if (o.isMesh || o.children.length === 0 || /leg|foot|body/i.test(o.name)) rows.push(`${o.type} ${o.name || '-'} vis ${vis} world ${p.x.toFixed(2)},${p.y.toFixed(2)},${p.z.toFixed(2)} ${o.isMesh ? 'mesh' : ''}`); });
    return rows.slice(0, 80); }, Number(spec));
  console.log(out.join('\n'));
} finally { await browser.close(); await server.close(); }
