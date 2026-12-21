// The Age of Broken Blocks, episode 1: a clip's Theater bundle opened as the user opens it, to show that adding the
// soundtrack changed no picture and that the sound plays with it (ANNOTATED_COMMON.md §10).
//   node film/scripts/heavy.mjs node src/cinema/broken-blocks/episode-1/clips/bundleSound.mjs <bundleDir> <outDir> --tag=before|after
//        [--times=0.5,12.4,...] [--play=20.8,27.2]
// 1. Frames: each time drawn at the bundle's own quality and left to finish its still (the badge's `still · 16 renders`),
//    saved as <outDir>/frames-<tag>/t<ms>.png; compare two tags with --compare=before,after (no browser).
// 2. Play (when the bundle has its soundtrack.mp3): from the first time to the second in real time, every animation
//    frame recording the sound's clock (<audio>.currentTime), the picture's position and the subtitle on screen, into
//    <outDir>/play-<tag>.json, and when each subtitle came up against the sound's clock.
import { chromium } from '@playwright/test';
import { spawn, execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2), opt = (k, d) => args.find(a => a.startsWith(`--${k}=`))?.slice(k.length + 3) ?? d;
const [bundle, outDir] = args.filter(a => !a.startsWith('--'));
const out = path.resolve((opt('compare') ? bundle : outDir) ?? '.'); mkdirSync(out, { recursive: true }); // --compare takes the folder alone
const stamp = () => new Date().toTimeString().slice(0, 8);

const compare = opt('compare');
if (compare) {
  // pixel for pixel: ffmpeg's difference of two PNGs, the largest channel difference and how many pixels differ
  const [a, b] = compare.split(','), A = path.join(out, `frames-${a}`), B = path.join(out, `frames-${b}`), rows = [];
  for (const f of readdirSync(A).filter(f => f.endsWith('.png'))) {
    if (!existsSync(path.join(B, f))) { rows.push({ frame: f, missing: true }); continue; }
    const raw = n => execFileSync('ffmpeg', ['-v', 'error', '-i', n, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { maxBuffer: 64 * 1024 * 1024 });
    const x = raw(path.join(A, f)), y = raw(path.join(B, f)); let max = 0, px = 0, maxP = 0, pxP = 0;
    // the whole screen, and the picture alone: the Theater's badge (its measured fps and ms, top right) and its bar
    // (the controls) are drawn over the picture and change from run to run; PIC is the rows between them
    const Wd = 1280, [y0, y1] = (opt('rows', '90,640')).split(',').map(Number);
    for (let i = 0; i < Math.min(x.length, y.length); i += 3) { const d = Math.max(Math.abs(x[i] - y[i]), Math.abs(x[i + 1] - y[i + 1]), Math.abs(x[i + 2] - y[i + 2])); if (d) px++; if (d > max) max = d; const r = Math.floor(i / 3 / Wd); if (r >= y0 && r < y1) { if (d) pxP++; if (d > maxP) maxP = d; } }
    rows.push({ frame: f, bytes: [x.length, y.length], pixelsDiffering: px, maxDifference: max, pictureRows: [y0, y1], picturePixelsDiffering: pxP, pictureMaxDifference: maxP, identical: px === 0 && x.length === y.length, pictureIdentical: pxP === 0 && x.length === y.length });
  }
  writeFileSync(path.join(out, `compare-${a}-${b}.json`), JSON.stringify(rows, null, 1));
  for (const r of rows) console.log(r.frame, r.missing ? 'MISSING' : r.identical ? 'identical' : `${r.pixelsDiffering} pixels differ, by up to ${r.maxDifference}; in the picture (rows ${r.pictureRows.join('-')}): ${r.pictureIdentical ? 'identical' : `${r.picturePixelsDiffering} pixels, by up to ${r.pictureMaxDifference}`}`);
  process.exit(rows.every(r => r.pictureIdentical) ? 0 : 1);
}

if (!bundle) { console.error('usage: bundleSound.mjs <bundleDir> <outDir> --tag=<tag> | <outDir> --compare=a,b'); process.exit(2); }
const TAG = opt('tag', 'now'), TIMES = opt('times', '0.5,6.2,12.4,15.9,17.8,19.0,22.6,25.75,26.38,28.8').split(',').map(Number);
const PLAY = opt('play', '20.8,27.4').split(',').map(Number);
const dir = path.resolve(bundle), frames = path.join(out, `frames-${TAG}`); mkdirSync(frames, { recursive: true });
const srv = spawn(process.execPath, [path.join(dir, 'serve.mjs'), '--no-open'], { cwd: dir });
const url = await new Promise((res, rej) => { srv.stdout.on('data', d => { const m = String(d).match(/http:\/\/127\.0\.0\.1:\d+\//); if (m) res(m[0]); }); setTimeout(() => rej(new Error('serve.mjs did not start')), 30000); });
const browser = await chromium.launch({ channel: 'msedge', headless: true, args: ['--autoplay-policy=no-user-gesture-required'] });
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('pageerror', e => console.log('PAGEERROR', e.message));
  await page.addInitScript(() => { const play = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { window.__media = this; return play.call(this); }; });
  await page.goto(url, { timeout: 600000 });
  await page.waitForFunction(() => window.pilot?.theater, null, { timeout: 600000 });
  await page.addStyleTag({ content: '.th-splash{display:none!important}' });
  const m0 = await page.evaluate(() => window.pilot.theater.getMetrics());
  console.log(`[${stamp()}] ${TAG}: ${url} ready, quality ${m0.quality}, sound ${m0.audioMode}`);
  for (const t of TIMES) {
    await page.evaluate(t => { const th = window.pilot.theater; th.seek(t); th.renderFrame(t); }, t);
    // the paused frame is refined to its still; wait for it, so both runs photograph the same finished picture
    await page.waitForFunction(() => { const s = window.pilot.theater.getMetrics().still; return !s || s.done; }, null, { timeout: 20000 }).catch(() => console.log(`still not done at ${t}`));
    await page.waitForTimeout(60);
    writeFileSync(path.join(frames, `t${String(Math.round(t * 1000)).padStart(6, '0')}.png`), await page.screenshot({ type: 'png' }));
  }
  console.log(`[${stamp()}] ${TAG}: ${TIMES.length} frames -> ${frames}`);
  if (m0.audioMode === 'stream') {
    const rec = await page.evaluate(async ([from, to]) => {
      const th = window.pilot.theater; th.seek(from); await th.play();
      const rows = [], sub = () => { const e = document.querySelector('.th-subs'); return { text: document.querySelector('.th-sub-pri')?.textContent ?? '', alpha: +(getComputedStyle(e).opacity) }; };
      await new Promise(done => { const step = () => { const a = window.__media, m = th.getMetrics(); rows.push({ wall: performance.now() / 1000, sound: a ? a.currentTime : null, picture: m.position, paused: a ? a.paused : null, ...sub() }); if ((a?.currentTime ?? 0) < to && rows.length < 4000) requestAnimationFrame(step); else done(); }; requestAnimationFrame(step); });
      th.pause(); return { rows, src: window.__media?.currentSrc ?? null };
    }, PLAY);
    const ups = []; let last = '';
    for (const r of rec.rows) { const s = r.alpha > .5 ? r.text : ''; if (s && s !== last) ups.push({ sound: r.sound, picture: r.picture, text: s }); last = s; }
    const rows = rec.rows.filter(r => r.sound != null && !r.paused), gap = rows.map(r => Math.abs(r.picture - r.sound));
    const res = { tag: TAG, src: rec.src, from: PLAY[0], to: PLAY[1], samples: rows.length, soundAdvanced: rows.length > 1 ? +(rows.at(-1).sound - rows[0].sound).toFixed(3) : 0,
      wallElapsed: rows.length > 1 ? +(rows.at(-1).wall - rows[0].wall).toFixed(3) : 0, pictureMinusSoundMaxS: gap.length ? +Math.max(...gap).toFixed(3) : null, subtitlesUp: ups };
    writeFileSync(path.join(out, `play-${TAG}.json`), JSON.stringify({ ...res, rows: rec.rows }, null, 1));
    console.log(`[${stamp()}] ${TAG}: played ${res.soundAdvanced} s of sound in ${res.wallElapsed} s; picture - sound at most ${res.pictureMinusSoundMaxS} s; subtitles up:`, JSON.stringify(ups));
  }
} finally { await browser.close(); srv.kill(); }
