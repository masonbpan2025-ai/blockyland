// probe: lowest world y of a figure's shield (and of the figure) over a time range: onb.ps1 <n> ../probe-shield.mjs <t0,t1,debugList:index> <outSubdir>
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const [page_, spec = '20.2,20.9,fireShields:3', outDir = 'x'] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const [t0, t1, who] = spec.split(','); const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen(); const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 480, height: 270 } });
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 300000 });
  const out = await page.evaluate(async ([a, b, who]) => { const rows = []; const [k, i] = who.split(':'); const f = window.pilot.debug[k][+i]; const Box3 = f.position.constructor === undefined ? null : null;
    for (let t = a; t <= b + 1e-6; t += 1 / 30) { await window.pilot.poster(t); f.updateMatrixWorld(true); const sh = f.props?.shield; const bb = o => { const THREE = window.pilot.THREE ?? null; let lo = 1e9, hi = -1e9; o.traverse(m => { if (m.isMesh && m.geometry) { m.geometry.computeBoundingBox(); const bx = m.geometry.boundingBox; for (const x of [bx.min.x, bx.max.x]) for (const y of [bx.min.y, bx.max.y]) for (const z of [bx.min.z, bx.max.z]) { const p = m.localToWorld(new m.position.constructor(x, y, z)); lo = Math.min(lo, p.y); hi = Math.max(hi, p.y); } } }); return [lo.toFixed(3), hi.toFixed(3)]; };
      rows.push(t.toFixed(2) + ' fig y ' + f.getWorldPosition(new f.position.constructor()).y.toFixed(3) + ' shield ' + (sh ? bb(sh).join('..') : 'none') + ' vis ' + f.visible); } return rows; }, [Number(t0), Number(t1), who]);
  console.log(out.join('\n'));
} finally { await browser.close(); await server.close(); }
