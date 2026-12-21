// where a figure's hands are at given times, from the built bundle: node on-bundle.mjs <bundle> clip20/arm.mjs broken-blocks-1-clip20.html <name> <t,t,...>
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const a = process.argv.slice(2).filter(x => !x.endsWith('.html') && !x.endsWith('.mjs')), name = a[0], times = a[1].split(',').map(Number);
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn' }); await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
  await page.goto(`${server.resolvedUrls.local[0]}broken-blocks-1-clip20.html?export`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 360000 });
  console.log(await page.evaluate(([name, times]) => { const out = [], f = window.pilot.cast.find(c => c.name === name);
    for (const t of times) { for (let u = t - .6; u < t; u += .05) window.pilot.renderFrame(u); window.pilot.renderFrame(t); f.updateMatrixWorld(true); const w = o => { const v = o.getWorldPosition(new f.position.constructor()); return [v.x - f.position.x, v.y - f.position.y, v.z - f.position.z].map(n => n.toFixed(2)).join(','); };
      out.push('t=' + t + ' pos ' + [f.position.x, f.position.y, f.position.z].map(n => n.toFixed(2)) + ' yaw ' + f.rotation.y.toFixed(2) + ' handL ' + w(f.handL) + ' handR ' + w(f.handR) + ' shoulderL ' + (() => { const s = f.armL.getWorldPosition(new f.position.constructor()); return [s.x - f.position.x, s.y - f.position.y, s.z - f.position.z].map(n => n.toFixed(2)).join(','); })() + ' armL.rot ' + [f.armL?.rotation.x, f.armL?.rotation.y, f.armL?.rotation.z].map(n => n?.toFixed(2)) + ' armR.rot ' + [f.armR?.rotation.x, f.armR?.rotation.y, f.armR?.rotation.z].map(n => n?.toFixed(2))); }
    return out.join('\n'); }, [name, times]));
} finally { await browser.close(); await server.close(); }
