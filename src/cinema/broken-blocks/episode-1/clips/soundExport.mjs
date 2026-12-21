// The Age of Broken Blocks, episode 1: a clip's soundtrack rendered from its page, whole and stem by stem, with the
// mix's own report (every cue as scheduled, with its real start and end), for the measurements (clips/soundMeasure.mjs)
// and for the Theater bundle (`build-theater.mjs --in-place --audio=<dir>/mix.wav`). ANNOTATED_COMMON.md §10.
//   node film/scripts/heavy.mjs node src/cinema/broken-blocks/episode-1/clips/soundExport.mjs broken-blocks-1-clip01.html "<EP>/sound/clip01"
// Writes <dir>/mix.wav (the soundtrack: the same mix as the page's pilot.buildAudio()), <dir>/stems/<stem>.wav (voice,
// story, amb, music: each alone, at its level in the mix; noopen: the mix without the movie's opening fade) and
// <dir>/mix-report.json.
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

// --music=<name>: the music trial (clips/musicTrial.js): the same mix with a music model's piece for the orchestra
const argv = process.argv.slice(2), [page_, dir] = argv.filter(a => !a.startsWith('--')), MUSIC = argv.find(a => a.startsWith('--music='))?.slice(8);
if (!page_ || !dir) { console.error('usage: soundExport.mjs <page.html> <outDir> [--music=<name>]'); process.exit(2); }
mkdirSync(path.join(dir, 'stems'), { recursive: true });
const stamp = () => new Date().toTimeString().slice(0, 8);
const server = await createServer({ configFile: false, root: path.resolve('.'), cacheDir: 'node_modules/.vite-film-keyframes', optimizeDeps: { entries: [page_], include: ['three'], noDiscovery: true }, logLevel: 'warn', server: { host: '127.0.0.1', port: 3041, hmr: false, watch: { ignored: ['**/outputs/**'] } } });
let browser;
try {
  await server.listen();
  browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  // Ready, or a failure said at once, as the scout does (film/scripts/scout-shots.mjs): the clip's own "failed to start",
  // the page's alert, or an uncaught error with no player 20 s later. Clip 15 (2026-12-08) failed to start on two lines
  // that ran into each other, and this export waited out its whole 10 minutes before saying so.
  const errors = [];
  page.on('pageerror', e => { errors.push(e.message); console.error('pageerror', e.message); });
  page.on('console', m => { if (m.type() === 'error' && /failed to start/i.test(m.text())) errors.push(m.text()); });
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off`, { waitUntil: 'commit', timeout: 300000 });
  for (let t0 = Date.now(), errorAt = 0; ;) {
    const s = await page.evaluate(() => window.pilot?.ready && window.pilot?.mixSoundtrack ? 'ready'
      : document.querySelector('[role=alert]')?.textContent?.trim() || null).catch(() => null);
    if (s === 'ready') break;
    const said = errors.find(e => /failed to start/i.test(e));
    if (said || s) throw new Error(`the clip did not start: ${(said || s).slice(0, 600)}`);
    if (errors.length && !errorAt) errorAt = Date.now();
    if (errorAt && Date.now() - errorAt > 20000) throw new Error(`the clip did not start; its errors:\n${errors.join('\n')}`);
    if (Date.now() - t0 > 600000) throw new Error('the clip did not start in 10 minutes');
    await page.waitForTimeout(500);
  }
  console.log(`[${stamp()}] page ready`);
  // the picture the sound is measured against: its shots, its lines, its length
  const picture = await page.evaluate(() => { const p = window.pilot, sh = p.shotsList ?? p.shots?.() ?? []; return { shots: sh.map(s => ({ id: s.id ?? s.name, at: s.at })), end: sh.end ?? p.story?.duration, fps: p.fps ?? p.story?.fps, times: p.times ?? null, lines: (p.story?.lines ?? []).map(l => ({ id: l.id, start: l.start, en: l.en })) }; });
  // `noopen`: the same mix without the movie's opening fade, the start a clip has in the middle of the movie (the seam test)
  for (const [name, opts] of [['mix', {}], ['voice', { only: ['voice'] }], ['story', { only: ['story'] }], ['amb', { only: ['amb'] }], ['music', { only: ['music'] }], ['noopen', { open: 0 }]]) {
    const t0 = Date.now();
    const info = await page.evaluate(async opts => {
      const { buffer: b, report } = await window.pilot.mixSoundtrack(opts);
      const n = b.length, L = b.getChannelData(0), R = b.getChannelData(Math.min(1, b.numberOfChannels - 1));
      const pcm = new Int16Array(n * 2); let peak = 0, over = 0;
      for (let i = 0; i < n; i++) { for (const [k, v] of [[0, L[i]], [1, R[i]]]) { const a = Math.abs(v); if (a > peak) peak = a; if (a > 1) over++; pcm[2 * i + k] = Math.round(Math.max(-1, Math.min(1, v)) * 32767); } }
      window.__pcm = new Uint8Array(pcm.buffer);
      return { rate: b.sampleRate, frames: n, bytes: window.__pcm.length, peak, over, report };
    }, MUSIC ? { ...opts, music: MUSIC } : opts);
    const CH = 6 * 1024 * 1024, parts = [];
    for (let off = 0; off < info.bytes; off += CH) {
      const b64 = await page.evaluate(([o, c]) => { const s = window.__pcm.subarray(o, o + c); let bin = ''; for (let i = 0; i < s.length; i += 32768) bin += String.fromCharCode.apply(null, s.subarray(i, i + 32768)); return btoa(bin); }, [off, CH]);
      parts.push(Buffer.from(b64, 'base64'));
    }
    const data = Buffer.concat(parts), hdr = Buffer.alloc(44);
    hdr.write('RIFF', 0); hdr.writeUInt32LE(36 + data.length, 4); hdr.write('WAVE', 8); hdr.write('fmt ', 12);
    hdr.writeUInt32LE(16, 16); hdr.writeUInt16LE(1, 20); hdr.writeUInt16LE(2, 22); hdr.writeUInt32LE(info.rate, 24);
    hdr.writeUInt32LE(info.rate * 4, 28); hdr.writeUInt16LE(4, 32); hdr.writeUInt16LE(16, 34); hdr.write('data', 36); hdr.writeUInt32LE(data.length, 40);
    const file = name === 'mix' ? path.join(dir, 'mix.wav') : path.join(dir, 'stems', `${name}.wav`);
    writeFileSync(file, Buffer.concat([hdr, data]));
    if (name === 'mix') writeFileSync(path.join(dir, 'mix-report.json'), JSON.stringify({ made: new Date().toISOString(), page: page_, music: MUSIC ?? 'epicSound', picture, rate: info.rate, frames: info.frames, seconds: info.frames / info.rate, peak: info.peak, samplesOver: info.over, ...info.report }, null, 1));
    console.log(`[${stamp()}] ${name}: ${info.frames} samples (${(info.frames / info.rate).toFixed(4)} s), peak ${(20 * Math.log10(info.peak || 1e-9)).toFixed(2)} dBFS, ${info.over} over full scale, ${((Date.now() - t0) / 1000).toFixed(1)} s -> ${file}`);
  }
} finally { await browser?.close(); await server.close(); }
