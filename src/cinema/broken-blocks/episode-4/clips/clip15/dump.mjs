// positions of every figure (and the right fist and head) at the given times, after posing the frame: node on-bundle.mjs <bundle> this <page> <t1,t2> <outDir>; prints one line per figure (world metres), written to <outDir>/dump.txt too
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import { writeFileSync, mkdirSync } from 'node:fs';
const [page_, times = '1', outDir = 'frames'] = process.argv.slice(2).filter(a => !a.startsWith('--'));
mkdirSync(outDir, { recursive: true });
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } }); page.on('console', m => { if (['error'].includes(m.type())) console.log('[console]', m.text().slice(0, 300)); }); page.on('pageerror', e => console.log('[pageerror]', String(e).slice(0, 300)));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&physics=off`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 100000 });
  let out = '';
  for (const t of times.split(',').map(Number)) {
    await page.evaluate(t => window.pilot.poster(t), t);
    const rows = await page.evaluate(() => window.pilot.cast.map(f => { const p = f.position, h = f.handR?.getWorldPosition(new f.position.constructor()), hd = f.head?.getWorldPosition(new f.position.constructor()); const r = v => v ? [v.x, v.y, v.z].map(n => +n.toFixed(2)).join(',') : '-'; const bb = new (f.position.constructor.prototype.constructor === undefined ? Object : Object)(); const box = (o) => { const T3 = f.position.constructor; const mn = new T3(1e9, 1e9, 1e9), mx = new T3(-1e9, -1e9, -1e9); o.updateWorldMatrix(true, true); o.traverse(m => { if (m.isMesh && m.visible && m.geometry) { m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox; for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) { const p = new T3(x, y, z).applyMatrix4(m.matrixWorld); mn.min(p); mx.max(p); } } }); return [mn, mx].map(v => [v.x, v.y, v.z].map(n => +n.toFixed(2)).join(',')).join(' .. '); };
    const sw = f.props?.sword ? box(f.props.sword) : '-';
    return `box ${box(f)} sword ${sw} ${f.name ?? '?'}  foot ${r(p)}  fist ${r(h)}  head ${r(hd)}  yaw ${f.rotation.y.toFixed(2)}`; }));
    out += `t=${t}\n` + rows.join('\n') + '\n';
  }
  console.log(out); writeFileSync(`${outDir}/dump.txt`, out);
} finally { await browser.close(); await server.close(); }
