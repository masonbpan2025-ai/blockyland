// A sheet of clip 0's whole picture from its bundle, as a viewer sees it (the WebGL picture and the Theater's overlay over it: the hooks' frames, the title card; no subtitles):
//   node src/cinema/broken-blocks/episode-2/clips/clip00/sheet.mjs <bundle> <outDir> [t1,t2,...]
// Default times: three in the logo, the middle of every hook, the title card. Writes <outDir>/NN_<shot>_<t>.jpg and <outDir>/fin.jpg (4 across, each labelled).
import { chromium } from '@playwright/test';
import { spawn, spawnSync } from 'node:child_process';
import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
const [bundle, outDir, given] = process.argv.slice(2);
const here = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1'));
const { SHOTS } = await import(pathToFileURL(path.join(here, 'timeline.js')).href);
const times = given ? given.split(',').map(Number) : [.6, 1.9, 3.6, ...SHOTS.slice(1).map(s => +((s.at + s.end) / 2).toFixed(2))];
rmSync(outDir, { recursive: true, force: true }); mkdirSync(outDir, { recursive: true });
const srv = spawn(process.execPath, [path.join(path.resolve(bundle), 'serve.mjs'), '--no-open'], { cwd: path.resolve(bundle) });
let browser;
try {
  const url = await new Promise((resolve, reject) => { const timer = setTimeout(() => reject(new Error('serve.mjs did not start')), 30000); srv.stdout.on('data', d => { const m = String(d).match(/http:\/\/127\.0\.0\.1:\d+\//); if (m) { clearTimeout(timer); resolve(m[0]); } }); });
  browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('pageerror', e => console.log('PAGEERROR', e.message.slice(0, 300)));
  page.on('console', m => { if (/clip 0/.test(m.text())) console.log('CONSOLE', m.text().slice(0, 300)); });
  await page.route('**/__live', r => r.abort());
  await page.goto(`${url}?quality=cinema&refine=off`, { timeout: 600000 });
  await page.waitForFunction(() => window.pilot?.theater && window.pilot?.shots, null, { timeout: 600000, polling: 500 });
  const grab = t => { const P = window.pilot, th = P.theater; th.seek(t); th.renderFrame(t);
    const gl = P.renderer.domElement, fx = document.querySelector('.th-fx'), c = document.createElement('canvas'); c.width = 1280; c.height = 720; const x = c.getContext('2d');
    x.drawImage(gl, 0, 0, 1280, 720); if (fx && fx.style.display !== 'none') x.drawImage(fx, 0, 0, 1280, 720); return c.toDataURL('image/jpeg', .9).split(',')[1]; };
  await page.evaluate(grab, times[0]);
  for (const [i, t] of times.entries()) {
    const shot = SHOTS.findLast(s => t >= s.at - 1e-6)?.name ?? 'x';
    writeFileSync(path.join(outDir, `${String(i).padStart(2, '0')}_${shot}_${t.toFixed(2)}.jpg`), Buffer.from(await page.evaluate(grab, t), 'base64'));
  }
  console.log(`frames ${times.length}`);
} finally { await browser?.close(); srv.kill(); }
const py = `import sys,os
from PIL import Image, ImageDraw, ImageFont
d=sys.argv[1]; fs=sorted(f for f in os.listdir(d) if f.endswith('.jpg') and f!='fin.jpg'); W,H,C=480,270,4; R=(len(fs)+C-1)//C
sheet=Image.new('RGB',(W*C,(H+22)*R),(16,16,16)); dr=ImageDraw.Draw(sheet)
try: font=ImageFont.truetype('arial.ttf',16)
except Exception: font=ImageFont.load_default()
for i,f in enumerate(fs):
  x,y=(i%C)*W,(i//C)*(H+22); sheet.paste(Image.open(os.path.join(d,f)).resize((W,H)),(x,y+22)); p=f[:-4].split('_'); dr.text((x+6,y+3),p[1]+' · '+p[2]+' s',fill=(255,214,90),font=font)
sheet.save(os.path.join(d,'fin.jpg'),quality=88); print('fin.jpg', len(fs), 'frames')`;
const r = spawnSync('python3.10', ['-c', py, outDir], { encoding: 'utf8' }); console.log((r.stdout || '') + (r.stderr || '').slice(0, 400));
