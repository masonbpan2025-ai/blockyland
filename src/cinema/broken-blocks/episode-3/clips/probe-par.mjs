// probe: parent, local and world places of some figures: onb.ps1 15 ../probe-par.mjs <t,t> <sub>
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const [page_, spec = '8', outDir = 'x'] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const SEQ = spec.split(',').map(Number);
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen(); const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 480, height: 270 } });
  page.on('console', m => { if (m.type() === 'error') console.log('[page]', m.text().slice(0, 400)); }); page.on('pageerror', e => console.log('[pageerror]', String(e.stack || e).slice(0, 600)));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 600000 });
  const out = await page.evaluate(async SEQ => { const d = window.pilot.debug, rows = []; const f3 = v => [v.x, v.y, v.z].map(n => n.toFixed(1)).join(',');
    const find = n => d.cast.find(f => f.name === n);
    for (const t of SEQ) { await window.pilot.poster(t); rows.push('t ' + t);
      for (const n of ['TUSK', 'GEORGE', 'C6', 'CL1', 'Q1', 'PG1']) { const f = find(n); if (!f) { rows.push(n + ' none'); continue; } const w = f.getWorldPosition(new f.position.constructor()); rows.push(`${n} parent ${f.parent?.name || f.parent?.type} local ${f3(f.position)} world ${f3(w)} vis ${f.visible}`); } }
    return rows; }, SEQ);
  console.log(out.join('\n'));
} finally { await browser.close(); await server.close(); }

