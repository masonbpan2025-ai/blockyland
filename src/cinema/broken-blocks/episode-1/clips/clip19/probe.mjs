// lists the small visible objects high above the ground at a time (the floating gold bar): node on-bundle.mjs <bundle> clip19/probe.mjs broken-blocks-1-clip19.html [t]
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const t = Number(process.argv.slice(2).find(a => !isNaN(Number(a))) ?? 4.1);
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn' }); await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
  await page.goto(`${server.resolvedUrls.local[0]}broken-blocks-1-clip19.html?export`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 360000 });
  console.log(await page.evaluate(async t => { window.pilot.renderFrame(t); const D = window.pilot.debug, out = [], v = new D.stage.camera.position.constructor();
    D.stage.scene.traverse(o => { if (!(o.isMesh || o.isSprite || o.isPoints || o.isLine) || !o.visible) return; let p = o; while (p) { if (p.visible === false) return; p = p.parent; } o.getWorldPosition(v); const n = o.geometry?.attributes?.position?.count ?? 0; if (!o.isSprite && n < 3000 && v.y > 8) out.push([o.type + ' ' + (o.name || ''), o.parent?.name || o.parent?.type, o.material?.map ? 'map' : '', v.x.toFixed(1), v.y.toFixed(1), v.z.toFixed(1), n, o.material?.color?.getHexString?.()].join(' ')); });
    return out.slice(0, 60).join('\n'); }, t));
} finally { await browser.close(); await server.close(); }
