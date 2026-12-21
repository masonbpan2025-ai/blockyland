// node film/scripts/on-bundle.mjs <bundle> src/cinema/broken-blocks/episode-4/clips/clip22/probe-sizes.mjs broken-blocks-ep4-clip22.html: the page's console (the charge's lanes, stops and times) and where the cast stands at a few times
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
  page.on('console', m => { if (/clip22|error/i.test(m.text())) console.log('[page]', m.text().slice(0, 1500)); }); page.on('pageerror', e => console.log('[pageerror]', String(e).slice(0, 400)));
  await page.goto(`${server.resolvedUrls.local[0]}broken-blocks-ep4-clip22.html`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 240000 });
  const out = await page.evaluate(() => { const d = window.pilot.debug, [ox, oz] = [d.stage.world ? 0 : 0, 0]; const rows = [];
    for (const t of [12.6, 14.0, 15.5]) { window.pilot.seek?.(t); const at = {}; for (const f of d.cast) if (/raider[6-9]|captain|rider/.test(f.name)) { const p = f.position; at[f.name] = [+p.x.toFixed(1), +p.z.toFixed(1)]; } rows.push([t, at]); }
    return { sizes: d.CH.sizes, rows }; });
  console.log(JSON.stringify(out));
} finally { await browser.close(); await server.close(); }
