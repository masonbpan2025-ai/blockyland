// Clean stills of a Theater bundle at given film times, tiled in one sheet, to look at new shots.
//   node film/scripts/job-slots.mjs --run=page -- node film/scripts/stills.mjs <bundle folder> <sheet.jpg> <t1,t2,...> [--cols=4] [--width=480]
import { chromium } from '@playwright/test';
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import path from 'node:path';
const [dir0, out, times, ...rest] = process.argv.slice(2), opt = (k, d) => +(rest.find(a => a.startsWith(`--${k}=`))?.split('=')[1] ?? d);
if (!times) { console.error('usage: stills.mjs <bundle folder> <sheet.jpg> <t1,t2,...>'); process.exit(2); }
const dir = path.resolve(dir0), srv = spawn(process.execPath, [path.join(dir, 'serve.mjs'), '--no-open'], { cwd: dir }), browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const url = await new Promise((res, rej) => { srv.stdout.on('data', d => { const m = String(d).match(/http:\/\/127\.0\.0\.1:\d+\//); if (m) res(m[0]); }); setTimeout(() => rej(new Error('the bundle\'s server did not start')), 30000); });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } }), errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto(`${url}?quality=cinema&refine=off`, { timeout: 300000 }); await page.waitForFunction(() => window.pilot?.theater, null, { timeout: 300000 });
  const data = await page.evaluate(({ T, cols, w }) => { const h = Math.round(w * 9 / 16), c = document.createElement('canvas'); c.width = w * cols; c.height = h * Math.ceil(T.length / cols); const x = c.getContext('2d'), th = pilot.theater, gl = pilot.renderer.domElement, fx = document.querySelector('.th-fx');
    T.forEach((t, i) => { th.seek(t); th.renderFrame(t); th.renderFrame(t); const X = i % cols * w, Y = Math.floor(i / cols) * h; if (gl.style.filter) x.filter = gl.style.filter; x.drawImage(gl, X, Y, w, h); x.filter = 'none'; if (fx && fx.style.display !== 'none') x.drawImage(fx, X, Y, w, h); x.fillStyle = '#ff0'; x.font = '16px sans-serif'; x.fillText(t.toFixed(2), X + 6, Y + 18); });
    return c.toDataURL('image/jpeg', .88).split(',')[1]; }, { T: times.split(',').map(Number), cols: opt('cols', 4), w: opt('width', 480) });
  writeFileSync(out, Buffer.from(data, 'base64')); console.log(`${out}${errors.length ? '; PAGE ERRORS: ' + errors.join(' | ').slice(0, 400) : ''}`);
} finally { await browser.close(); srv.kill(); }
