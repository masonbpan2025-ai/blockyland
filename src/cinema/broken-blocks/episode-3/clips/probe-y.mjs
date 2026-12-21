// probe: world y / x / z of debug figures over a time range: onb.ps1 <n> ../probe-y.mjs <t0,t1,names> <outSubdir>   (prints to the .log)
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const [page_, spec = '24.2,24.7,shamans', outDir = 'x'] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const [t0, t1, who] = spec.split(','); const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen(); const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 480, height: 270 } });
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 300000 });
  const out = await page.evaluate(async ([a, b, who]) => { const rows = []; const d = window.pilot.debug; const list = who.split("+").flatMap(w => Array.isArray(d[w]) ? d[w] : [d[w]]);
    for (let t = a; t <= b + 1e-6; t += 1 / 30) { await window.pilot.poster(t); rows.push(t.toFixed(2) + ' ' + list.map(f => { const p = f.getWorldPosition(new f.position.constructor()); return `${p.x.toFixed(2)},${p.y.toFixed(2)},${p.z.toFixed(2)}`; }).join(' | ')); } return rows; }, [Number(t0), Number(t1), who]);
  console.log(out.join('\n'));
} finally { await browser.close(); await server.close(); }
