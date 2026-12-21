// meshes a figure costs, by the part that holds them: on-bundle.mjs <bundle> <this> broken-blocks-ep2-clip26.html <t> <figure>
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const [page_, t = '3', who = 'haldor'] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 300000 });
  const out = await page.evaluate(([t, who]) => { window.pilot.renderFrame(+t); const f = window.pilot.debug[who], by = {};
    const vis = o => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
    f.traverse(o => { if (!o.isMesh || !vis(o)) return; let p = o; const chain = []; while (p && p !== f) { chain.push(p.name || p.type); p = p.parent; } const k = chain.slice(-3).reverse().map(n => n.replace(/\d+/g, '#')).join('>') || 'root'; by[k] = (by[k] || 0) + (Array.isArray(o.material) ? o.material.length : 1); });
    return Object.fromEntries(Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 14)); }, [t, who]);
  console.log(JSON.stringify(out));
} finally { await browser.close(); await server.close(); }
