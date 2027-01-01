// Clip 0's hooks, baked from the clips' current Theater bundles (read only): the frames each hook shows and its sound.
//   node src/cinema/broken-blocks/episode-3/clips/clip00/hooks.mjs [--clips=13,15|all|none] [--par=3] [--q=.88]
// For each hook of clip00/timeline.js (HOOKS) whose source clip is asked for:
//   - its frames: the source bundle opened with its own serve.mjs (?quality=cinema&refine=off, its live reload cut off), the Theater's own frame drawn at
//     each film time from + i/30 (th.seek, th.renderFrame) and read in the same task: the WebGL picture with the Theater's grade, and the page's own overlay
//     over it (no subtitles, no HUD) -> EP/build-critic/clip00/hooks/<name>/NNN.jpg (as clip00/seq.mjs does);
// Then, always, for every hook:
//   - its sound: the source's stems EP/sound/clipNN/stems/{voice,story,amb}.wav over the same times (the hook's `stems`), laid at its clip-0 time, a 6 ms
//     ramp at each end against clicks -> hooks/hooks-voice.wav, hooks-story.wav, hooks-amb.wav (clip00.js adds them to its mix, stem by stem);
//   - hooks/index.json (what was baked, from which bundle build);
//   - hooks/ copied into the bundle theater0/hooks/ when theater0 exists (--install does only this).
import { chromium } from '@playwright/test';
import { spawn } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const args = process.argv.slice(2), opt = (k, d) => args.find(a => a.startsWith(`--${k}=`))?.slice(k.length + 3) ?? d;
const here = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1'));
const { HOOKS, FPS, S, END } = await import(pathToFileURL(path.join(here, 'timeline.js')).href);
const EP = path.resolve('outputs/broken-blocks/episode 3 - The First Hegemon');
const OUT = path.join(EP, 'build-critic', 'clip00', 'hooks'), BUNDLE0 = path.join(EP, 'theater_mode_clips', 'theater0');
const Q = +opt('q', .88), PAR = +opt('par', 3);
const want = opt('clips', args.includes('--install') ? 'none' : 'all');
const clips = want === 'all' ? [...new Set(HOOKS.map(h => h.clip))] : want === 'none' ? [] : want.split(',').map(Number);
const log = (...a) => console.log(`[${new Date().toTimeString().slice(0, 8)}]`, ...a);
mkdirSync(OUT, { recursive: true });
const stampOf = n => { try { return readFileSync(path.join(EP, 'theater_mode_clips', `theater${n}`, 'build-stamp.txt'), 'utf8').trim(); } catch { return null; } };

// ------------------------------------------------------------------ the frames
async function capture(clip) {
  const hooks = HOOKS.filter(h => h.clip === clip), bundle = path.join(EP, 'theater_mode_clips', `theater${clip}`);
  if (!existsSync(path.join(bundle, 'serve.mjs'))) throw new Error(`no bundle ${bundle}`);
  const srv = spawn(process.execPath, [path.join(bundle, 'serve.mjs'), '--no-open'], { cwd: bundle });
  let browser;
  try {
    const url = await new Promise((resolve, reject) => { const timer = setTimeout(() => reject(new Error(`clip ${clip}: serve.mjs did not start`)), 30000);
      srv.stdout.on('data', d => { const m = String(d).match(/http:\/\/127\.0\.0\.1:\d+\//); if (m) { clearTimeout(timer); resolve(m[0]); } }); });
    browser = await chromium.launch({ channel: 'msedge', headless: true });
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    page.on('pageerror', e => log(`clip ${clip} PAGEERROR`, e.message.slice(0, 200)));
    await page.route('**/__live', r => r.abort());       // (a rebuild of the source bundle while it is read must not reload the page)
    const t0 = Date.now();
    await page.goto(`${url}?quality=cinema&refine=off`, { timeout: 900000 });
    await page.waitForFunction(() => window.pilot?.theater && window.pilot?.shots, null, { timeout: 900000, polling: 1000 });
    log(`clip ${clip}: loaded in ${((Date.now() - t0) / 1000).toFixed(0)} s (bundle built ${stampOf(clip)})`);
    const grab = ([t, q]) => {
      const P = window.pilot, th = P.theater; th.seek(t); th.renderFrame(t);
      const gl = P.renderer.domElement, fx = document.querySelector('.th-fx'), c = document.createElement('canvas'); c.width = 1280; c.height = 720;
      const x = c.getContext('2d'); if (gl.style.filter) x.filter = gl.style.filter; x.drawImage(gl, 0, 0, 1280, 720); x.filter = 'none';
      if (fx && fx.style.display !== 'none') x.drawImage(fx, 0, 0, 1280, 720);
      return c.toDataURL('image/jpeg', q).split(',')[1];
    };
    let walked = 0; // the clip is stepped through on the way to each hook, as a viewer plays it: jumped to, clip 7 never showed Galen's bow again after hiding it in its first scene, and he drew an arrow on nothing (2026-12-24)
    for (const h of [...hooks].sort((a, b) => a.from - b.from)) {
      for (; walked < h.from; walked += .5) await page.evaluate(t => { const th = window.pilot.theater; th.seek(t); th.renderFrame(t); }, walked);
      const dir = path.join(OUT, h.name), t1 = Date.now(); rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
      await page.evaluate(grab, [h.from, Q]);                // (one frame drawn and dropped: the shot's first draw compiles and uploads)
      for (let i = 0; i < h.frames; i++) {
        const data = await page.evaluate(grab, [+(h.from + i / FPS).toFixed(4), Q]);
        writeFileSync(path.join(dir, `${String(i).padStart(3, '0')}.jpg`), Buffer.from(data, 'base64'));
      }
      log(`clip ${clip}: ${h.name} ${h.frames} frames from ${h.from.toFixed(3)} s in ${((Date.now() - t1) / 1000).toFixed(0)} s`);
    }
  } finally { await browser?.close(); srv.kill(); }
}
const queue = [...clips], failed = [];
await Promise.all(Array.from({ length: Math.min(PAR, queue.length) }, async () => {
  for (let c; (c = queue.shift()) != null;) { try { await capture(c); } catch (e) { failed.push(c); log(`clip ${c}: FAILED ${e.message.slice(0, 300)}`); } }
}));

// ------------------------------------------------------------------ the sound
function readWav(file) {
  const b = readFileSync(file); let p = 12, fmt = null, data = null;
  while (p + 8 <= b.length) { const id = b.toString('ascii', p, p + 4), n = b.readUInt32LE(p + 4);
    if (id === 'fmt ') fmt = { ch: b.readUInt16LE(p + 10), rate: b.readUInt32LE(p + 12), bits: b.readUInt16LE(p + 22) };
    if (id === 'data') data = b.subarray(p + 8, p + 8 + n); p += 8 + n + (n & 1); }
  if (!fmt || fmt.bits !== 16 || fmt.ch !== 2) throw new Error(`${file}: not 16-bit stereo`);
  return { rate: fmt.rate, pcm: new Int16Array(data.buffer.slice(data.byteOffset, data.byteOffset + data.length)) };
}
function writeWav(file, f32, rate) {
  const pcm = Buffer.alloc(f32.length * 2); for (let i = 0; i < f32.length; i++) pcm.writeInt16LE(Math.round(Math.max(-1, Math.min(1, f32[i])) * 32767), 2 * i);
  const h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVE', 8); h.write('fmt ', 12); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22);
  h.writeUInt32LE(rate, 24); h.writeUInt32LE(rate * 4, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40); writeFileSync(file, Buffer.concat([h, pcm]));
}
const stems = new Map(), stemOf = (clip, k) => { const key = `${clip}/${k}`; if (!stems.has(key)) stems.set(key, readWav(path.join(EP, 'sound', `clip${String(clip).padStart(2, '0')}`, 'stems', `${k}.wav`))); return stems.get(key); };
const RATE = stemOf(HOOKS[0].clip, 'story').rate, RAMP = Math.round(.006 * RATE);
for (const k of ['voice', 'story', 'amb']) {
  const out = new Float32Array(Math.round(END * RATE) * 2);
  for (const h of HOOKS) {
    if (!h.stems.includes(k)) continue;
    const s = stemOf(h.clip, k); if (s.rate !== RATE) throw new Error(`clip ${h.clip} ${k}: ${s.rate} Hz, not ${RATE}`);
    const a = Math.round(h.from * RATE), n = Math.round(h.frames / FPS * RATE), o = Math.round(S[h.name] * RATE);
    for (let i = 0; i < n; i++) { const g = Math.min(1, i / RAMP, (n - 1 - i) / RAMP), src = 2 * (a + i), dst = 2 * (o + i);
      if (dst + 1 >= out.length || src + 1 >= s.pcm.length) break; out[dst] += g * s.pcm[src] / 32768; out[dst + 1] += g * s.pcm[src + 1] / 32768; }
  }
  writeWav(path.join(OUT, `hooks-${k}.wav`), out, RATE);
}
const mt = f => { try { return statSync(f).mtime.toISOString(); } catch { return null; } };
writeFileSync(path.join(OUT, 'index.json'), JSON.stringify({ made: new Date().toISOString(), fps: FPS, rate: RATE, hooks: HOOKS.map(h => ({ ...h, at: S[h.name],
  bundle: stampOf(h.clip), framesBaked: mt(path.join(OUT, h.name, '000.jpg')), stems: h.stems, stemsMade: mt(path.join(EP, 'sound', `clip${String(h.clip).padStart(2, '0')}`, 'stems', 'story.wav')) })) }, null, 1));
log(`sound: hooks-voice/story/amb.wav (${END.toFixed(2)} s at ${RATE} Hz)`);
if (existsSync(BUNDLE0)) { cpSync(OUT, path.join(BUNDLE0, 'hooks'), { recursive: true, force: true }); log(`installed in ${BUNDLE0}${path.sep}hooks`); }
if (failed.length) { log(`FAILED clips: ${failed.join(',')}`); process.exit(1); }
