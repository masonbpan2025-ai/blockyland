// The frames of a built clip's own picture (the Theater's canvas, as a viewer sees it, no subtitles or bars) at a run of film times, as numbered JPEGs, for clip 0's hooks:
//   node src/cinema/broken-blocks/episode-2/clips/clip00/seq.mjs <bundle folder> <from>:<to>[,<from>:<to>...] <outDir> [--fps=30] [--w=1280]
// (the Theater's own frame is drawn at each time: th.seek(t), th.renderFrame(t), then the WebGL canvas is read in the same task)
import { chromium } from '@playwright/test';
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
const args = process.argv.slice(2), opt = (k, d) => args.find(a => a.startsWith(`--${k}=`))?.slice(k.length + 3) ?? d, pos = args.filter(a => !a.startsWith('--'));
const [bundle, spec, outDir] = pos, FPS = +opt('fps', 30), W = +opt('w', 1280), H = Math.round(W * 9 / 16);
mkdirSync(outDir, { recursive: true });
const srv = spawn(process.execPath, [path.join(path.resolve(bundle), 'serve.mjs'), '--no-open'], { cwd: path.resolve(bundle) });
let browser;
try {
  const url = await new Promise((resolve, reject) => { const timer = setTimeout(() => reject(new Error('serve.mjs did not start')), 30000); srv.stdout.on('data', d => { const m = String(d).match(/http:\/\/127\.0\.0\.1:\d+\//); if (m) { clearTimeout(timer); resolve(m[0]); } }); });
  browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: W, height: H } });
  page.on('pageerror', e => console.log('PAGEERROR', e.message.slice(0, 300)));
  await page.goto(`${url}?quality=cinema&refine=off`, { timeout: 600000 });
  await page.waitForFunction(() => window.pilot?.theater && window.pilot?.shots, null, { timeout: 600000 });
  let n = 0;
  for (const run of spec.split(',')) {
    const [a, b] = run.split(':').map(Number), count = Math.max(1, Math.round((b - a) * FPS));
    for (let i = 0; i < count; i++) {
      const t = +(a + i / FPS).toFixed(4);
      const data = await page.evaluate(t => { const P = window.pilot, th = P.theater; th.seek(t); th.renderFrame(t); return P.renderer.domElement.toDataURL('image/jpeg', .92).split(',')[1]; }, t);
      writeFileSync(path.join(outDir, `${String(a).replace('.', '_')}-${String(i).padStart(3, '0')}.jpg`), Buffer.from(data, 'base64')); n++;
    }
  }
  console.log('frames', n);
} finally { await browser?.close(); srv.kill(); }
