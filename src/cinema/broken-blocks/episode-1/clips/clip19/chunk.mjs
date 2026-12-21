// what stands high in the chunk x -32..-16, z 80..96 (the gold bar's chunk)
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn' }); await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
  await page.goto(`${server.resolvedUrls.local[0]}broken-blocks-1-clip19.html?export`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 360000 });
  console.log(await page.evaluate(async () => { const { BLOCKS } = await import('/src/blocks.js'); const names = Object.fromEntries(Object.entries(BLOCKS).map(([n, v]) => [v, n])), w = window.pilot.debug.stage.world, out = [], m = new Map();
    for (let x = -32; x < -16; x++) for (let z = 80; z < 96; z++) for (let y = 8; y < 30; y++) { const v = w.getVoxel(x, y, z); if (v) { const k = names[v] ?? v; const e = m.get(k) ?? { n: 0, y0: 99, y1: 0, x: x, z: z }; e.n++; e.y0 = Math.min(e.y0, y); e.y1 = Math.max(e.y1, y); m.set(k, e); } }
    for (const [k, e] of m) out.push(k + ' x' + e.n + ' y ' + e.y0 + '-' + e.y1 + ' e.g. (' + e.x + ',' + e.z + ')'); return out.join('\n'); }));
} finally { await browser.close(); await server.close(); }
