// which object is that? a poster at t with one group hidden each time: node film/scripts/on-bundle.mjs <bundle> .../hide.mjs broken-blocks-ep2-clip01.html <t> <outDir>
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import { writeFileSync, mkdirSync } from 'node:fs';
const [page_, t = '1.5', outDir = 'hide'] = process.argv.slice(2).filter(a => !a.startsWith('--'));
mkdirSync(outDir, { recursive: true });
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 300000 });
  for (const what of ['none', 'armload', 'wall', 'pile']) {
    const png = await page.evaluate(([t, what]) => { const s = window.pilot.debug.sets; s.pile.visible = what !== 'pile'; s.armload.traverse(o => { if (o.material) o.material.visible = what !== 'armload'; });
      const wall = s.scene.children.find(o => o.children.length === 5 && o.children.some(c => c.material?.color?.getHex?.() === 0x1a1410)); if (wall) wall.visible = what !== 'wall'; return window.pilot.poster(+t); }, [t, what]);
    writeFileSync(`${outDir}/${what}.png`, Buffer.from(png, 'base64')); console.log(what);
  }
} finally { await browser.close(); await server.close(); }
