// Caspian's figure: its meshes, parents, materials (powershell -File onb.ps1 12 probe2.mjs 0 probe2)
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const [page_] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&physics=off`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 1200000 });
  const out = await page.evaluate(() => { const f = window.pilot.debug.caspian, res = [];
    f.traverse(o => { if (!o.isMesh) return; const chain = []; for (let p = o; p && p !== f; p = p.parent) chain.push(p.name || p.type); const ms = [].concat(o.material ?? []);
      res.push(chain.slice(0, 3).join('<') + ' | ' + ms.map(m => (m.map ? 'map' : '') + (m.color ? '#' + m.color.getHexString() : '')).join(',') + ' | ' + (o.geometry.boundingBox ? '' : (o.geometry.computeBoundingBox(), '')) + [o.geometry.boundingBox.max.x - o.geometry.boundingBox.min.x, o.geometry.boundingBox.max.y - o.geometry.boundingBox.min.y, o.geometry.boundingBox.max.z - o.geometry.boundingBox.min.z].map(v => v.toFixed(2)).join('x')); });
    return { skin: f.spec?.skin ?? f.userData?.skin, keys: Object.keys(f).filter(k => /arm|torso|fore|leg|cloak|robe|body|skirt/i.test(k)), res }; });
  console.log(JSON.stringify(out.skin), out.keys.join(','));
  for (const r of out.res) console.log(r);
} finally { await browser.close(); await server.close(); }
