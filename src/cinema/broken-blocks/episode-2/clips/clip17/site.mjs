// what the scenery check's siteOf says about the hall's camera and blocks:  node film/scripts/on-bundle.mjs <bundle> src/cinema/broken-blocks/episode-2/clips/clip17/site.mjs broken-blocks-ep2-clip17.html
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const page_ = process.argv.slice(2).filter(a => !a.startsWith('--'))[0];
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
  page.on('pageerror', e => console.log('PAGEERROR', e.message));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off&samples=1`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 300000 });
  const out = await page.evaluate(() => { const S = window.__scenery, r = { layout: typeof S?.layout === 'string' ? S.layout : JSON.stringify(S?.layout)?.slice(0, 60), hasSiteOf: !!S?.siteOf, placeOfShot: S?.placeOfShot?.({ name: 'door', scene: 'hall' }) ?? null };
    r.pts = Object.fromEntries([[4511, 32], [4523, 30], [4528, 32], [4540, 32], [4521, 28], [4360, 32], [4450, 32]].map(([x, z]) => [`${x},${z}`, S?.siteOf?.(x, z)]));
    const P = window.pilot; r.shots = P.shotList?.().map(s => `${s.name}:${s.scene}`).join(' '); return r; });
  console.log(JSON.stringify(out, null, 1));
} finally { await browser.close(); await server.close(); }
