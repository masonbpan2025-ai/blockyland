// the scene's lights, fog and exposure at given times: onb.ps1 <n> ../probe-lights.mjs <t1,t2> <outSubdir>
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const [page_, times = '1'] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen(); const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 480, height: 270 } });
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 300000 });
  for (const t of times.split(',').map(Number)) {
    const out = await page.evaluate(async t => { await window.pilot.poster(t); const { scene, renderer } = window.pilot; const L = [];
      scene.traverse(o => { if (o.isLight) L.push(`${o.type} int=${o.intensity?.toFixed(2)} col=${o.color?.getHexString()} pos=${o.position.toArray().map(v => v.toFixed(0))} vis=${o.visible} shadow=${o.castShadow}${o.shadow?.camera ? ' cam=' + o.shadow.camera.right : ''}${o.target ? ' tgt=' + o.target.position.toArray().map(v => v.toFixed(0)) : ''}`); });
      return `exposure=${renderer.toneMappingExposure} tm=${renderer.toneMapping} fog=${scene.fog ? scene.fog.color.getHexString() + ' ' + scene.fog.near + '-' + scene.fog.far : 'none'}\n` + L.join('\n'); }, t);
    console.log('t=' + t + '\n' + out);
  }
} finally { await browser.close(); await server.close(); }
