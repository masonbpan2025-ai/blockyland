// the helmet's parts in its own frame (the debug of the built clip): node film/scripts/on-bundle.mjs <bundle> clip21/probe.mjs broken-blocks-ep2-clip21.html
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const [page_] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 300000 });
  const out = await page.evaluate(() => { const h = window.pilot.debug.helmet, r = [];
    r.push(['scale', h.scale.x.toFixed(3), 'rot', h.rotation.x.toFixed(2), h.rotation.y.toFixed(2), h.rotation.z.toFixed(2)]);
    h.children.forEach(o => { const g = o.geometry; g?.computeBoundingBox?.(); const bb = g?.boundingBox; r.push([o.name, o.position.x.toFixed(3), o.position.y.toFixed(3), o.position.z.toFixed(3), bb ? [(bb.max.x - bb.min.x).toFixed(3), (bb.max.y - bb.min.y).toFixed(3), (bb.max.z - bb.min.z).toFixed(3)].join('x') : o.children.length + ' kids']); });
    return r; });
  for (const l of out) console.log(l.join(' '));
} finally { await browser.close(); await server.close(); }
