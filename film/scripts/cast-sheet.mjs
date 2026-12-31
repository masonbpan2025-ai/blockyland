// Every person of a cast page side by side, from the front, for one look at how different they are:  node film/scripts/cast-sheet.mjs <cast.html> <out.jpg> [id,id,…] [--head]
import { chromium } from '@playwright/test'; import path from 'node:path'; import { pathToFileURL } from 'node:url'; import sharp from 'sharp';
const args = process.argv.slice(2), head = args.includes('--head'), [page_, out, want] = args.filter(a => !a.startsWith('--')), browser = await chromium.launch({ channel: 'msedge', headless: true });
try { const p = await browser.newPage({ viewport: { width: 1200, height: 900 } }); await p.goto(pathToFileURL(path.resolve(page_)).href); await p.waitForFunction(() => window.__inspectorReady, null, { timeout: 90000 });
  await p.addStyleTag({ content: '#view > *:not(canvas), section > *:not(canvas) { display: none !important }' });
  const ids = want ? want.split(',') : await p.evaluate(() => window.inspector.ids), W = 230, H = head ? 230 : 330, C = 8, tiles = [];
  for (const [i, id] of ids.entries()) { await p.evaluate(async i => { await window.inspector.show(i); const v = window.inspector.view(), t = v.controls.target; v.camera.position.sub(t).multiplyScalar(1.22).add(t); t.y += .12; v.controls.update(); }, id); await p.evaluate(() => 0); await p.waitForTimeout(350);
    const box = await p.locator('canvas').first().boundingBox(), shot = await p.screenshot({ type: 'png', clip: head ? { x: box.x + box.width * .3, y: box.y + box.height * .06, width: box.width * .4, height: box.width * .4 } : { x: box.x + box.width / 2 - box.height * .35, y: box.y, width: box.height * .7, height: box.height } });
    tiles.push({ input: await sharp(shot).resize(W, H, { fit: 'contain', background: '#222' }).toBuffer(), left: (i % C) * W, top: Math.floor(i / C) * H }); }
  await sharp({ create: { width: C * W, height: Math.ceil(ids.length / C) * H, channels: 3, background: '#222' } }).composite(tiles).jpeg({ quality: 88 }).toFile(out); console.log(ids.join(' '));
} finally { await browser.close(); }
