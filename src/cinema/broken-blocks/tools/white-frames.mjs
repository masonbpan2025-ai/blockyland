// Every frame of a Theater bundle drawn as the player draws it, and the ones that come out nearly all white or black named (a NaN or an infinite pixel spread by the bloom:
// the user on episode 3, clip 17, 2026-12-28, "why I can't see anything"). Give the size the picture has on the user's screen: such a pixel can depend on it.
//   node film/scripts/job-slots.mjs --run=page -- node src/cinema/broken-blocks/tools/white-frames.mjs <bundle> [--from=0 --to=] [--step=1 frame] [--size=1492x840] [--quality=fast] [--play] [--out=<dir for pictures of the bad frames>]
// --play: the player's own Play from --from, sampled as it runs, in place of one frame after another
import { chromium } from '@playwright/test'; import { spawn } from 'node:child_process'; import path from 'node:path'; import fs from 'node:fs';
const opt = (k, d) => process.argv.find(a => a.startsWith(`--${k}=`))?.slice(k.length + 3) ?? d, dir = path.resolve(process.argv[2]), [W, H] = opt('size', '1492x840').split('x').map(Number), out = opt('out');
const srv = spawn(process.execPath, [path.join(dir, 'serve.mjs'), '--no-open'], { cwd: dir }), b = await chromium.launch({ channel: 'msedge', headless: true, args: ['--autoplay-policy=no-user-gesture-required'] }); let code = 0;
try { const url = await new Promise(r => srv.stdout.on('data', d => { const m = String(d).match(/http:\/\/127\.0\.0\.1:\d+\//); if (m) r(m[0]); }));
  const p = await b.newPage({ viewport: { width: W, height: H } }); p.on('pageerror', e => console.log('PAGEERROR', e.message));
  await p.goto(url); await p.waitForFunction(() => window.pilot?.theater, null, { timeout: 300000 }); await p.addStyleTag({ content: '.th-splash{display:none!important}' });
  const res = await p.evaluate(async ({ from, to, step, q, play, budget }) => {
    const th = window.pilot.theater, fps = window.pilot.fps ?? 30; th.setQuality(q); const cv = [...document.querySelectorAll('canvas')].sort((a, b) => b.width * b.height - a.width * a.height)[0];
    const c = document.createElement('canvas'); c.width = 48; c.height = 27; const g = c.getContext('2d', { willReadFrequently: true }), end = Math.min(to, window.pilot.story.duration), bad = [], t0 = performance.now(); let n = 0, last = from;
    const look = (t, shot) => { g.drawImage(cv, 0, 0, 48, 27); const d = g.getImageData(0, 0, 48, 27).data; let hi = 0, lo = 0; for (let i = 0; i < d.length; i += 4) { const y = (d[i] + d[i + 1] + d[i + 2]) / 3; hi += y > 235; lo += y < 6; } n++; last = t; const k = 48 * 27; if (hi > .5 * k || lo > .95 * k) bad.push({ t: +t.toFixed(3), shot, white: +(hi / k).toFixed(2), black: +(lo / k).toFixed(2) }); };
    if (play) { th.seek(from); th.play?.(); await new Promise(res => { const f = () => { const t = th.time ?? th.t ?? window.pilot.time ?? 0; look(typeof t === 'function' ? t() : t, ''); if (performance.now() - t0 > budget || t >= end - .1) res(); else requestAnimationFrame(f); }; requestAnimationFrame(f); }); }
    else for (let t = from; t < end; t += step / fps) { th.seek(t); const r = th.renderFrame(t); look(t, r?.shot?.name ?? r?.shot); if (n % 10 === 0) await new Promise(r => setTimeout(r)); if (performance.now() - t0 > budget) break; }
    return { n, last, bad, size: [cv.width, cv.height], api: Object.keys(th) };
  }, { from: +opt('from', 0), to: +opt('to', 1e9), step: +opt('step', 1), q: opt('quality', 'fast'), play: process.argv.includes('--play'), budget: +opt('budget', 70) * 1000 });
  console.log(`${res.n} frames to ${res.last.toFixed(2)} s, canvas ${res.size.join('x')}`); if (process.argv.includes('--api')) console.log(res.api.join(' '));
  for (const x of res.bad.slice(0, 40)) console.log(`${x.t} s ${x.shot ?? ''}: ${Math.round(x.white * 100)}% white, ${Math.round(x.black * 100)}% black`); console.log(res.bad.length ? `${res.bad.length} bad frames` : 'clean'); code = res.bad.length ? 1 : 0;
  if (out) { fs.mkdirSync(out, { recursive: true }); for (const x of res.bad.slice(0, 6)) { await p.evaluate(t => { const th = window.pilot.theater; th.seek(t); th.renderFrame(t); }, x.t); await p.screenshot({ path: `${out}/t${x.t.toFixed(3)}.png` }); } }
} finally { await b.close(); srv.kill(); } process.exit(code);
