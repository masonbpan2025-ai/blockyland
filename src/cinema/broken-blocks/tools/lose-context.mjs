// The browser taking the graphics card away from a Theater page (WEBGL_lose_context), as it does when the card's memory runs out: what the viewer sees, and whether the page comes back.
//   node src/cinema/broken-blocks/tools/lose-context.mjs <bundle> <outDir> [t]
import { chromium } from '@playwright/test'; import { spawn } from 'node:child_process'; import path from 'node:path'; import fs from 'node:fs'; import sharp from 'sharp';
const [B, out, T = '10.5'] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const srv = spawn(process.execPath, [path.join(path.resolve(B), 'serve.mjs'), '--no-open'], { cwd: path.resolve(B) }), url = await new Promise(r => srv.stdout.on('data', d => { const m = String(d).match(/http:\/\/127\.0\.0\.1:\d+\//); if (m) r(m[0]); }));
const b = await chromium.launch({ channel: 'msedge', headless: true }), t0 = Date.now(); let ok = false;
try { const p = await b.newPage({ viewport: { width: 1492, height: 840 } }), ready = () => p.waitForFunction(() => window.pilot?.theater, null, { timeout: 90000 });
  const look = async tag => { const png = await p.screenshot(), s = await sharp(png).extract({ left: 400, top: 200, width: 700, height: 300 }).stats(); fs.writeFileSync(`${out}/${tag}.png`, png); console.log(((Date.now() - t0) / 1000).toFixed(0) + ' s', tag, 'mean', s.channels.slice(0, 3).map(c => Math.round(c.mean)).join(' ')); return s.channels[0].mean; };
  await p.goto(url + '?quality=fast'); await ready(); await p.addStyleTag({ content: '.th-splash{display:none!important}' }); await p.evaluate(t => { window.pilot.theater.seek(t); window.__old = 1; }, +T); await p.waitForTimeout(500); const before = await look('before');
  await p.evaluate(() => { const cv = [...document.querySelectorAll('canvas')].find(c => c.getContext('webgl2')); cv.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext(); }); await p.waitForTimeout(700); await look('lost');
  await p.waitForFunction(() => !window.__old && window.pilot?.theater, null, { timeout: +(process.env.WAIT ?? 60000) }).then(async () => { await p.waitForTimeout(1500); await look('back'); ok = true; console.log('came back at', await p.evaluate(() => document.body.innerText.match(/\d:\d\d \/ \d:\d\d/)?.[0])); }, () => console.log('did not come back'));
} finally { await b.close(); srv.kill(); } process.exit(ok ? 0 : 1);
