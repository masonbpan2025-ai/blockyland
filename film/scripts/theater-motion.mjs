// Compact figures checked IN MOTION (film/guides/THEATER_MODE.md, "Keeping the frame rate"): every frame of a film (or a
// stretch) drawn as the Theater plays it, one after another: a run of frames with the figures' own pieces, then the same
// run compact (src/cinema/cineCompact.js; the frame before the run is drawn first and not compared, so every compared
// compact frame follows a compact frame, as in playback). A piece missing or wrong for a frame, a prop that vanishes as it
// leaves a hand, a depth step taken a frame late shows as a frame far from its neighbours: a SPIKE (by 33 levels over 4x
// the shot's median and over 400 pixels), written out as spike-t<ms>.png (own | compact | difference x 16, half size).
//   node film/scripts/heavy.mjs node film/scripts/theater-motion.mjs <bundle folder | page.html> <outDir> [--from=s] [--to=s] [--stride=1] [--chunk=12] [--keep=N] [--control]
//   --control   the second run is the own pieces again: a film whose posing keeps state from frame to frame (a cut, a
//               face that remembers) shows its own spikes there, and those are not compact's
//   --keep=N    every frame over N pixels by 33 written out (for a stretch)
// The page must hand over window.pilot.theater, pilot.debug.stage and pilot.compact (cineCompact.compactPilot()). LOOK at
// every spike picture: the counts do not say what differs.
import { chromium } from '@playwright/test';
import { createServer as createVite } from 'vite';
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync, existsSync, statSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const args = process.argv.slice(2), flag = (k, d = null) => args.find(a => a.startsWith(`--${k}=`))?.slice(k.length + 3) ?? d;
const [target, outDir] = args.filter(a => !a.startsWith('--'));
if (!target || !outDir) { console.error('usage: node film/scripts/theater-motion.mjs <bundle | page> <outDir> [--from=s] [--to=s] [--stride=1] [--chunk=12]'); process.exit(2); }
const FROM = +flag('from', 0), TO = flag('to'), STRIDE = +flag('stride', 1), CHUNK = +flag('chunk', 12), CONTROL = args.includes('--control'), KEEP = +flag('keep', 0);
// --control: the second run of each pair is the figures' own pieces again (a film whose posing keeps state from frame to frame
// shows its own differences between the two runs: they are not compact's). --keep=N: every frame over N pixels by 33 is written out.
mkdirSync(outDir, { recursive: true });
const lines = [], say = s => { lines.push(s); console.log(s); }, save = () => writeFileSync(path.join(outDir, 'motion.txt'), lines.join('\n') + '\n');
const free = () => (os.freemem() / 2 ** 30).toFixed(2);
const isBundle = existsSync(target) && statSync(target).isDirectory();
let server, base, browser;
try {
  if (isBundle) {
    const root = path.resolve(target), srv = spawn(process.execPath, [path.join(root, 'serve.mjs'), '--no-open'], { cwd: root });
    const url = await new Promise((res, rej) => { srv.stdout.on('data', d => { const m = String(d).match(/http:\/\/127\.0\.0\.1:\d+\//); if (m) res(m[0]); }); setTimeout(() => rej(new Error('serve.mjs did not start')), 20000); });
    server = { close: () => srv.kill() }; base = `${url}?quality=cinema&refine=off`; // (a paused frame is not refined between the runs: it would only cost time)
  } else {
    server = await createVite({ configFile: false, root: path.resolve('.'), cacheDir: 'node_modules/.vite-film-keyframes', optimizeDeps: { entries: [target], include: ['three'], noDiscovery: true }, logLevel: 'error', server: { host: '127.0.0.1', port: 0, hmr: false } });
    await server.listen(); base = `${server.resolvedUrls.local[0]}${target}?theater&quality=cinema&refine=off`;
  }
  browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });
  page.on('pageerror', e => say('PAGEERROR ' + e.message));
  page.on('console', m => { if (m.type() === 'error' || /\[compact\]/.test(m.text())) say(`[page ${m.type()}] ${m.text().slice(0, 300)}`); });
  await page.goto(base, { waitUntil: 'commit', timeout: 300000 });
  await page.waitForFunction(() => window.pilot?.theater && window.pilot?.debug?.stage && window.pilot?.compact, null, { timeout: 900000 });
  const info = await page.evaluate(() => {
    const P = window.pilot, th = P.theater, R = P.debug.stage.renderer, gl = R.getContext(), W = gl.drawingBufferWidth, H = gl.drawingBufferHeight;
    th.setQuality('cinema'); th.pause?.();
    const c2 = document.createElement('canvas'); c2.width = W; c2.height = H; const g2 = c2.getContext('2d', { willReadFrequently: true });
    const read = () => { g2.drawImage(R.domElement, 0, 0); return g2.getImageData(0, 0, W, H).data; };
    const png = (a, b) => { // own | compact | difference x 16, at half size
      const c = document.createElement('canvas'); c.width = W * 3 / 2 + 8; c.height = H / 2; const g = c.getContext('2d'); g.fillStyle = '#202020'; g.fillRect(0, 0, c.width, c.height);
      const im = d => { const t = document.createElement('canvas'); t.width = W; t.height = H; t.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(d), W, H), 0, 0); return t; };
      const h = new Uint8ClampedArray(a.length); for (let i = 0; i < a.length; i += 4) { const d = Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])); h[i] = h[i + 1] = h[i + 2] = Math.min(255, d * 16); h[i + 3] = 255; }
      [im(a), im(b), im(h)].forEach((t, j) => g.drawImage(t, j * (W / 2 + 4), 0, W / 2, H / 2));
      return c.toDataURL('image/png').split(',')[1];
    };
    window.__mo = (ts, dt) => {
      const own = [], out = [];
      P.compact.set(false); th.renderFrame(Math.max(0, ts[0] - dt));
      for (const t of ts) { th.renderFrame(t); own.push(read()); }
      P.compact.set(!window.__control); th.renderFrame(Math.max(0, ts[0] - dt));
      let worst = null;
      ts.forEach((t, k) => {
        th.renderFrame(t); const b = read(), a = own[k]; let n9 = 0, n33 = 0, max = 0;
        for (let i = 0; i < a.length; i += 4) { const d = Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])); if (d >= 9) n9++; if (d >= 33) n33++; if (d > max) max = d; }
        out.push({ t, n9, n33, max });
        if (window.__keepOver && n33 > window.__keepOver) { window.__keep = window.__keep ?? {}; window.__keep[t] = [a, b]; }
        else if (n33 > 400 && (!worst || n33 > worst.n33)) worst = { t, n33, pair: [a, b] }; // only the run's worst frame is kept (memory)
      });
      if (worst) { window.__keep = window.__keep ?? {}; window.__keep[worst.t] = worst.pair; }
      return out;
    };
    window.__png = t => { const k = window.__keep?.[t]; return k ? png(k[0], k[1]) : null; };
    window.__drop = () => { window.__keep = {}; };
    return { shots: P.shots(), dur: P.story.duration, fps: P.story.fps ?? 30, size: [W, H] };
  });
  await page.evaluate(([c, k]) => { window.__control = c; window.__keepOver = k; }, [CONTROL, KEEP]);
  const fps = info.fps || 30, dt = STRIDE / fps, end = TO == null ? info.dur : +TO;
  say(`${isBundle ? 'bundle' : 'page'} ${target}; ${new Date().toISOString()}; free memory ${free()} GB; ${info.size.join(' x ')}; frames ${FROM}-${end.toFixed(2)} s every ${STRIDE} frame(s) at ${fps} a second, own then ${CONTROL ? 'OWN AGAIN (control)' : 'compact'} one after another, in runs of ${CHUNK}`);
  say('pixels (of 921,600) that differ by 9 / by 33 levels or more, own against compact, frame by frame. A spike: by 33 over 4x the shot\'s median and over 400.');
  say('  at     | shot                                         | frames | by 9: median, most | by 33: median, most (at) | spikes');
  const shots = info.shots.map((s, i) => ({ ...s, end: s.end ?? info.shots[i + 1]?.at ?? info.dur }));
  let total = 0, spikes = 0;
  for (const s of shots) {
    const a = Math.max(s.at, FROM), b = Math.min(s.end, end); if (b <= a) continue;
    const ts = []; for (let t = a; t < b - 1e-6; t += dt) ts.push(+t.toFixed(4));
    const rows = [];
    for (let i = 0; i < ts.length; i += CHUNK) { rows.push(...await page.evaluate(([x, d]) => window.__mo(x, d), [ts.slice(i, i + CHUNK), dt])); }
    const med = k => { const v = rows.map(r => r[k]).sort((x, y) => x - y); return v[Math.floor(v.length / 2)]; };
    const m33 = med('n33'), worst = rows.reduce((w, r) => (r.n33 > w.n33 ? r : w), rows[0]);
    const sp = rows.filter(r => r.n33 > 400 && r.n33 > 4 * m33);
    for (const r of (KEEP ? rows.filter(r => r.n33 > KEEP) : sp).slice(0, KEEP ? 40 : 4)) { const p = await page.evaluate(t => window.__png(t), r.t); if (p) writeFileSync(path.join(outDir, `spike-t${String(Math.round(r.t * 1000)).padStart(6, '0')}.png`), Buffer.from(p, 'base64')); }
    await page.evaluate(() => window.__drop());
    total += rows.length; spikes += sp.length;
    say(`  ${s.at.toFixed(2).padStart(6)} | ${String(s.name).slice(0, 44).padEnd(44)} | ${String(rows.length).padStart(6)} | ${String(med('n9')).padStart(6)}, ${String(Math.max(...rows.map(r => r.n9))).padStart(6)} | ${String(m33).padStart(5)}, ${String(worst.n33).padStart(5)} (${worst.t.toFixed(2)}) | ${sp.length ? sp.map(r => `${r.t.toFixed(3)} s: ${r.n33}`).join(', ') : '-'}`);
    save();
  }
  say(`\n${total} frames compared; ${spikes} spike(s); done ${new Date().toISOString()}; free memory ${free()} GB`);
} catch (e) { say('FAILED ' + (e.stack ?? e.message)); process.exitCode = 1; } finally { await browser?.close(); await (server?.close?.()); save(); }
