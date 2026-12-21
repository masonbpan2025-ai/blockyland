// node src/cinema/broken-blocks/episode-4/clips/clip22/probe-place.mjs <outDir>: East-Hollow's blocks, own x 0..130, z -110..30, as a map of the top block over the ground (G0) and a legend
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import { writeFileSync, mkdirSync } from 'node:fs';
const [, outDir = 'probe'] = process.argv.slice(2).filter(a => !a.startsWith('--')); mkdirSync(outDir, { recursive: true });
const server = await createServer({ configFile: false, root: process.cwd(), cacheDir: 'node_modules/.vite-film-keyframes', optimizeDeps: { entries: [], include: ['three'], noDiscovery: true }, logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
  page.on('console', m => console.log('[page]', m.type(), m.text().slice(0, 300))); page.on('pageerror', e => console.log('[pageerror]', String(e).slice(0, 400)));
  await page.goto(`${server.resolvedUrls.local[0]}broken-blocks-ep4-clip22.html`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 240000 });
  const out = await page.evaluate(() => { const { stage, G0, NAME, at } = window.pilot.debug, w = stage.world, legend = {}, rows = [], hrows = []; let next = 0; const CH = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789#@$%&*+=';
    for (let z = -110; z <= 30; z++) { let row = '', hr = ''; for (let x = 0; x <= 130; x++) { const [wx, wz] = at(x + .5, z + .5).map(Math.floor); let top = null, id = 0;
        for (let y = G0 + 24; y >= G0 - 6; y--) { const v = w.getVoxel(wx, y, wz); if (v) { top = y; id = v; break; } }
        const h = top === null ? -99 : top + 1 - G0; const nm = NAME[id] ?? String(id);
        if (h === 0 && /GRASS|DIRT/.test(nm)) { row += '.'; hr += '.'; continue; }
        if (h < 0) { row += h === -1 && /WATER/.test(nm) ? '~' : '_'; hr += '_'; continue; }
        if (!(nm in legend)) legend[nm] = CH[next++ % CH.length]; row += legend[nm]; hr += h > 9 ? '9' : String(h); }
      rows.push(String(z).padStart(4) + ' ' + row); hrows.push(String(z).padStart(4) + ' ' + hr); }
    return { legend, rows, hrows }; });
  writeFileSync(`${outDir}/place.txt`, 'legend ' + JSON.stringify(out.legend) + '\n   x 0..130\n' + out.rows.join('\n') + '\n\nheights\n' + out.hrows.join('\n') + '\n');
  console.log('probe: done', JSON.stringify(out.legend));
} finally { await browser.close(); await server.close(); }
