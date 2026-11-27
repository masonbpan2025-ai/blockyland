// A review copy of a film for a critic who watches video (outputs/broken-blocks/CRITIC.md): the film as the viewer sees
// it (picture, letterbox, subtitles, labels: pilot.capture) in segments of a fixed length, each a small mp4 with its
// slice of the soundtrack, plus stills at 2 fps named by time, a shot sheet per segment, and the shot list.
//   node film/scripts/review-video.mjs <page.html> <outDir> [--fps=12] [--seg=120] [--only=0,3] [--audio=<wav>] [--width=960]
// --only re-renders those segments (after a change), keeping the others. The page is loaded once with hot reload off,
// so editing the code while it renders does not change the render.
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import { spawn, execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync, existsSync, readdirSync, renameSync, rmSync } from 'node:fs';
import path from 'node:path';
const [page_, outDir, ...rest] = process.argv.slice(2);
if (!page_ || !outDir) { console.error('usage: node film/scripts/review-video.mjs <page.html> <outDir> [--fps=12] [--seg=120] [--only=0,3] [--audio=wav] [--width=960]'); process.exit(2); }
const arg = (k, d) => rest.find(a => a.startsWith(`--${k}=`))?.slice(k.length + 3) ?? d;
const fps = +arg('fps', 12), seg = +arg('seg', 120), width = +arg('width', 960), audio = arg('audio'), only = arg('only')?.split(',').map(Number);
mkdirSync(path.join(outDir, 'stills'), { recursive: true });
const server = await createServer({ configFile: false, root: process.cwd(), cacheDir: 'node_modules/.vite-cinema-probe',
  optimizeDeps: { entries: [page_], include: ['three'], noDiscovery: true }, logLevel: 'warn', server: { port: 0, hmr: false, watch: { ignored: ['**/*'] } } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
const t0 = Date.now();
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  page.on('pageerror', e => console.log('PAGEERROR', e.message));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off`, { waitUntil: 'commit', timeout: 600000 });
  await page.waitForFunction(() => window.pilot?.ready && window.pilot?.capture, null, { timeout: 900000 });
  const { duration, shots } = await page.evaluate(() => ({ duration: window.pilot.story.duration, shots: window.pilot.shots() }));
  writeFileSync(path.join(outDir, 'shots.json'), JSON.stringify(shots, null, 1));
  const n = Math.ceil(duration / seg);
  console.log(`loaded in ${Math.round((Date.now() - t0) / 1000)} s: ${duration} s, ${shots.length} shots, ${n} segments of ${seg} s`);
  for (let s = 0; s < n; s++) {
    if (only && !only.includes(s)) continue;
    const a = s * seg, b = Math.min(duration, a + seg), name = `seg${String(s).padStart(2, '0')}`;
    const tmp = path.join(outDir, `${name}.tmp.mp4`), stillDir = path.join(outDir, 'stills', name);
    rmSync(stillDir, { recursive: true, force: true }); mkdirSync(stillDir, { recursive: true });
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
      '-vf', `scale=${width}:-2`, '-c:v', 'libx264', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-crf', '24', tmp], { stdio: ['pipe', 'inherit', 'inherit'] });
    const done = new Promise((res, rej) => ff.on('close', c => (c ? rej(new Error(`ffmpeg ${c}`)) : res())));
    const frames = Math.round((b - a) * fps), ts = Date.now();
    for (let i = 0; i < frames; i++) {
      const jpg = await page.evaluate(t => window.pilot.capture(t), a + i / fps);
      if (!ff.stdin.write(Buffer.from(jpg, 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
      if (i % (fps * 20) === 0) console.log(`${name}: ${(a + i / fps).toFixed(1)} s (${Math.round((Date.now() - ts) / Math.max(1, i))} ms a frame)`);
    }
    ff.stdin.end(); await done;
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', tmp, '-vf', 'fps=2', '-q:v', '4', path.join(stillDir, 'f%04d.jpg')]);
    // stills named by their time in the film
    for (const f of readdirSync(stillDir)) { const k = +f.slice(1, 5) - 1; renameSync(path.join(stillDir, f), path.join(stillDir, `t${(a + k / 2).toFixed(1).padStart(6, '0')}.jpg`)); }
    const out = path.join(outDir, `${name}.mp4`);
    if (audio && existsSync(audio)) execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', tmp, '-ss', String(a), '-t', String(b - a), '-i', audio, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '128k', '-shortest', out]);
    else renameSync(tmp, out);
    rmSync(tmp, { force: true });
    // a sheet of every shot in the segment: its middle frame
    const mids = shots.filter(sh => { const m = (sh.at + (sh.end ?? sh.at)) / 2; return m >= a && m < b; });
    writeFileSync(path.join(outDir, `${name}-shots.txt`), mids.map(sh => `${sh.at.toFixed(1)}-${(sh.end ?? sh.at).toFixed(1)}  ${sh.scene}  ${sh.name}`).join('\n'));
    console.log(`${name} done: ${a}-${b} s in ${Math.round((Date.now() - ts) / 1000)} s`);
  }
} finally { await browser.close(); await server.close(); }
console.log(`all done in ${Math.round((Date.now() - t0) / 60000)} min`);
