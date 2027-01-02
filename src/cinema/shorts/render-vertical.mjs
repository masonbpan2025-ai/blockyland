#!/usr/bin/env node
// Render a vertical short from its Theater bundle: native 1080 x 1920 frames from window.pilot.short.frame(t), piped to ffmpeg.
//
//   node film/scripts/job-slots.mjs --run=page -- node src/cinema/shorts/render-vertical.mjs <bundle> <out-dir> [flags]
//     --audio=<wav>       the soundtrack (default <out-dir>/soundtrack.wav)
//     --samples=16        pictures averaged into a frame (motion blur, soft edges)
//     --stills=1,4.3,...  only these pictures, into <out-dir>/<--to=stills>/, no film      --size=540 smaller, for looking
//     --part=1/2          only these frames, into <out-dir>/frames/ (the parts meet at a shot's cut, each is its own job)      --range=5.7-7.9 only those seconds
//     --join              no page: the film from the frames and check.json that are there
//     --check             only checkSolids and the breaks' hanging pieces (--step=.25, --from, --to)
//     --lenses=<file>     with --stills: a JSON list of { t, name, lens: { pos, look, fov } } drawn as well, each through its own lens
// With none of these it draws, checks and joins all of it. Writes <name>.mp4, storyboard.jpg, report.json. Nothing is cropped or scaled: the page's renderer is 1080 x 1920 itself.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = path.resolve(import.meta.dirname, '..', '..', '..'), [bundleArg, outArg] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const flag = (k, d) => { const a = process.argv.find(x => x === `--${k}` || x.startsWith(`--${k}=`)); return a ? (a.includes('=') ? a.slice(k.length + 3) : true) : d; };
if (!bundleArg || !outArg) { console.error('usage: render-vertical.mjs <bundle> <out-dir> [--samples=16] [--stills=t,t] [--check] [--audio=wav]'); process.exit(2); }
const bundle = path.resolve(bundleArg), out = path.resolve(outArg), name = path.basename(out), say = m => console.log(`[${new Date().toTimeString().slice(0, 8)}] ${m}`);
if (!existsSync(path.join(bundle, 'index.html'))) { console.error(`no bundle at ${bundle}`); process.exit(2); }
mkdirSync(out, { recursive: true });
const stills = flag('stills') ? String(flag('stills')).split(',').map(Number) : null, checkOnly = !!flag('check', false), samples = Number(flag('samples', stills ? 6 : checkOnly ? 1 : 16)), size = flag('size');

const part = flag('part') ? String(flag('part')).split('/').map(Number) : null, range = flag('range') ? String(flag('range')).split('-').map(Number) : null, t0 = Date.now(), errors = [], framesDir = path.join(out, 'frames'), stamp = statSync(path.join(bundle, 'index.html')).mtime.toISOString();
const frameFile = i => path.join(framesDir, `${String(i).padStart(4, '0')}.jpg`);
if (flag('join', false)) { let c = 0; try { join(); say('JOB DONE, joined'); } catch (e) { c = 1; say(`FAILED ${e.stack ?? e}`); say('JOB FAILED'); } process.exit(c); }

// The film's own frames come from the plain browser, as render-film.mjs has it: the fast one can leave black specks round a glowing thing (the emerald).
if (!stills && !checkOnly) process.env.FILM_FAST_BROWSER ??= '0';
process.env.ON_BUNDLE_CONFIG = JSON.stringify({ bundle, keep: false }); // the bundle served as its source page, and public/ behind it
const { createServer } = await import(`${pathToFileURL(path.join(ROOT, 'film', 'scripts', 'on-bundle.mjs')).href}?role=vite`), { chromium } = await import('@playwright/test');
const server = await (await createServer()).listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
let code = 0;
try {
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  page.setDefaultTimeout(0);
  page.on('pageerror', e => { errors.push(String(e)); say(`PAGE ERROR ${e}`); });
  page.on('response', r => { if (r.status() >= 400) say(`${r.status()} ${new URL(r.url()).pathname}`); });
  page.on('console', m => { const s = m.text(); if (m.type() === 'error') { const from = new URL(m.location().url || 'http://x/').pathname; if (from === '/favicon.ico') return; errors.push(`${s} ${from}`); say(`console error: ${s.slice(0, 400)} ${from}`); } else if (/^\[short\]|\[compact\]|THREE/.test(s)) say(s.slice(0, 300)); });
  await page.goto(`${server.resolvedUrls.local[0]}${name}.html?export&samples=${samples}${size ? `&size=${size}` : ''}`);
  await page.waitForFunction(() => window.pilot?.ready && window.pilot.short, null, { timeout: 900000, polling: 500 });
  const info = await page.evaluate(() => ({ drawn: window.pilot.short.drawn, shots: window.pilot.short.shots, duration: window.pilot.story.duration, fps: window.pilot.story.fps }));
  say(`page ready in ${Math.round((Date.now() - t0) / 1000)} s; ${info.drawn.width} x ${info.drawn.height}, ${samples} samples`);
  const frame = async (t, q) => Buffer.from(await page.evaluate(([t, q]) => window.pilot.short.frame(t, q), [t, q]), 'base64');
  const check = async (from, to, step) => ({ step, findings: await page.evaluate(o => window.pilot.checkSolids(o), { from, to, step }), hanging: await page.evaluate(() => window.pilot.short.hanging()) });

  for (const s of flag('seeds') ? String(flag('seeds')).split(',').map(x => Object.fromEntries([x.split(':')].map(([k, v]) => [k, Number(v)]))) : []) // --seeds=balcony:24,west:17: other craters, judged in this browser
    say(`seeds ${JSON.stringify(s)}: ${await page.evaluate(s => window.pilot.short.tryBreaks(s), s)}`);
  if (checkOnly) {
    const r = await check(Number(flag('from', 0)), Number(flag('to', info.duration)), Number(flag('step', .25)));
    for (const f of r.findings) say(`SOLIDS ${f.what} through ${f.through}, ${f.from.toFixed(2)}-${f.to.toFixed(2)} s`);
    say(`checkSolids: ${r.findings.length} finding(s); hanging ${JSON.stringify(r.hanging)}`); r.falls = await page.evaluate(() => window.pilot.short.falls()); keepCheck(r);
  } else if (stills) {
    const dir = path.join(out, String(flag('to', 'stills'))); mkdirSync(dir, { recursive: true });
    for (const t of stills) { const a = Date.now(); writeFileSync(path.join(dir, `${t.toFixed(2).padStart(5, '0')}.jpg`), await frame(t, .92)); say(`still ${t.toFixed(2)} (${Date.now() - a} ms)`); }
    for (const { t, name, lens } of flag('lenses') ? JSON.parse(readFileSync(String(flag('lenses')), 'utf8')) : []) { await page.evaluate(l => { window.__lens = l; }, lens); writeFileSync(path.join(dir, `${name}.jpg`), await frame(t, .92)); say(`lens ${name}`); }
  } else {
    const fps = info.fps, N = Math.round(info.duration * fps), [A, B] = range ? range.map(t => Math.round(t * fps)) : [0, N], [from, to] = part ? halves(info.shots.map(s => Math.round(s.at * fps)).filter(c => c > A && c < B), A, B, part[1])[part[0] - 1] : [A, B];
    if (!await page.evaluate(() => window.pilot.short.pinned)) throw new Error('this page runs other falls than the film\'s');
    if (info.drawn.width !== 1080 || info.drawn.height !== 1920) throw new Error(`the page draws ${info.drawn.width} x ${info.drawn.height}`);
    if (!part && !range) { rmSync(framesDir, { recursive: true, force: true }); say('checking solids'); const r = await check(0, info.duration, .25); say(`checkSolids: ${r.findings.length} finding(s); hanging ${JSON.stringify(r.hanging)}`); keepCheck(r); }
    mkdirSync(framesDir, { recursive: true }); const a = Date.now(); say(`frames ${from} to ${to - 1} of ${N}`);
    for (let i = from; i < to; i++) { writeFileSync(frameFile(i), await frame(i / fps, .97)); const n = i - from + 1, s = (Date.now() - a) / 1000; if (n % 30 === 0) say(`frame ${n}/${to - from}, ${(s / n).toFixed(2)} s a frame, about ${Math.round((to - i - 1) * s / n / 60)} min left`); }
    writeFileSync(path.join(framesDir, `drawn-${String(from).padStart(4, '0')}-${String(to).padStart(4, '0')}.json`), JSON.stringify({ from, to, N, fps, samples, bundle: stamp, falls: await page.evaluate(() => window.pilot.short.falls()), shots: info.shots, pageErrors: errors, seconds: Math.round((Date.now() - t0) / 1000), at: new Date().toISOString() }));
    if (!part && !range) join();
  }
} catch (e) { code = 1; say(`FAILED ${e.stack ?? e}`); } finally { await browser.close().catch(() => {}); await server.close().catch(() => {}); }
say(code ? 'JOB FAILED' : `JOB DONE in ${Math.round((Date.now() - t0) / 1000)} s, ${errors.length} page error(s)`); process.exit(code);

/** The frames A to B in n runs of about the same length, each from a shot's first frame. */
function halves(cuts, A, B, n) { const at = [A]; for (let k = 1; k < n; k++) { const w = A + (B - A) * k / n; at.push(cuts.reduce((m, c) => (Math.abs(c - w) < Math.abs(m - w) ? c : m))); } return at.map((a, i) => [a, at[i + 1] ?? B]); }
function keepCheck(r) { writeFileSync(path.join(out, 'check.json'), JSON.stringify({ ...r, bundle: stamp }, null, 1)); }

/** The film from its frames: loudness, x264, the storyboard, the report. */
function join() {
  const all = readdirSync(framesDir).filter(f => /^drawn-.*json$/.test(f)).map(f => JSON.parse(readFileSync(path.join(framesDir, f), 'utf8'))).sort((a, b) => a.at.localeCompare(b.at)), last = all.at(-1), { N, fps, shots } = last, duration = N / fps, owner = Array.from({ length: N }, (_, i) => all.findLast(p => i >= p.from && i < p.to)), parts = all.filter(p => owner.includes(p)); // (a stretch drawn again belongs to its last drawing)
  const missing = Array.from({ length: N }, (_, i) => i).filter(i => !existsSync(frameFile(i)) || !owner[i]); if (missing.length) throw new Error(`${missing.length} frames are not drawn, the first is ${missing[0]}`);
  if (new Set(parts.map(p => p.falls)).size > 1) throw new Error(`the parts ran different falls: ${parts.map(p => p.falls).join(' | ')}`);
  const solids = JSON.parse(readFileSync(path.join(out, 'check.json'), 'utf8')), audio = path.resolve(String(flag('audio', path.join(out, 'soundtrack.wav')))), mp4 = path.join(out, `${name}.mp4`), L = 'loudnorm=I=-14:TP=-1.5:LRA=11';
  if (solids.falls && solids.falls !== last.falls) throw new Error(`check.json is of other falls: ${solids.falls}`);
  if (solids.bundle !== last.bundle) say(`NOTE: check.json is of the bundle of ${solids.bundle}, the last frames of ${last.bundle}`);
  // Loudness: the film's gain and a limiter first, so that loudnorm finds its target met and its second pass is one even gain (its other way pumps the quiet end up).
  const probe = pre => { const o = spawnText('ffmpeg', ['-hide_banner', '-nostats', '-i', audio, '-af', `${pre}${L}:print_format=json`, '-f', 'null', '-']); return JSON.parse(o.slice(o.lastIndexOf('{'), o.lastIndexOf('}') + 1)); };
  const raw = probe(''), pre = `volume=${(-14 - raw.input_i + .3).toFixed(2)}dB,alimiter=limit=0.76:attack=2:release=60:level=false,`, m = probe(pre), af = `${pre}${L}:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true`;
  say(`soundtrack: ${raw.input_i} LUFS, peak ${raw.input_tp} dB; limited: ${m.input_i} LUFS, peak ${m.input_tp} dB`);
  execFileSync('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'warning', '-framerate', String(fps), '-i', path.join(framesDir, '%04d.jpg'), '-i', audio, '-map', '0:v', '-map', '1:a', '-vf', 'scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p', '-af', af, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'medium', '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-t', String(duration), mp4], { stdio: 'inherit' }); say('encoded');
  // the storyboard: each shot at its telling moment
  const TELL = { 1: 2.3, 2: 4.7, 3: 6.5, 4: 8.84, 5: 11.1, 6: 12.86, 7: 15.75, 8: 17.7, 10: 20.2, 11: 22.2, 14: 24.5, 15: 25.8, 16: 28.0 }, cells = shots.map(s => frameFile(Math.round((TELL[s.n] ?? (s.at + s.end) / 2) * fps))), cols = 7, W = 360, H = 640;
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...cells.flatMap(f => ['-i', f]), '-filter_complex', `${cells.map((_, i) => `[${i}:v]scale=${W}:${H},setsar=1[c${i}]`).join(';')};${cells.map((_, i) => `[c${i}]`).join('')}xstack=inputs=${cells.length}:layout=${cells.map((_, i) => `${(i % cols) * (W + 8)}_${Math.floor(i / cols) * (H + 8)}`).join('|')}:fill=0x101214[v]`, '-map', '[v]', '-frames:v', '1', '-q:v', '2', path.join(out, 'storyboard.jpg')]); say(`storyboard: ${cells.length} pictures`);
  const p = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-count_packets', '-of', 'json', mp4], { encoding: 'utf8' })), V = p.streams.find(s => s.codec_type === 'video'), A = p.streams.find(s => s.codec_type === 'audio'), done = spawnText('ffmpeg', ['-hide_banner', '-nostats', '-i', mp4, '-map', '0:a', '-af', `${L}:print_format=json`, '-f', 'null', '-']), F = JSON.parse(done.slice(done.lastIndexOf('{'), done.lastIndexOf('}') + 1));
  const pageErrors = parts.flatMap(p => p.pageErrors);
  writeFileSync(path.join(out, 'report.json'), JSON.stringify({ file: path.relative(ROOT, mp4).split(path.sep).join('/'), bytes: statSync(mp4).size, duration: Number(p.format.duration), videoDuration: Number(V.duration), resolution: `${V.width}x${V.height}`, fps: V.r_frame_rate, frames: Number(V.nb_read_packets), video: `${V.codec_name} ${V.pix_fmt}`, audio: `${A.codec_name} ${A.sample_rate} Hz, ${A.channels} channels`, samplesPerFrame: last.samples, loudness: { I: Number(F.input_i), TP: Number(F.input_tp), LRA: Number(F.input_lra) }, errors: pageErrors, checkSolids: solids.findings, checkSolidsStep: solids.step, hanging: solids.hanging, falls: last.falls, drawn: parts.map(p => ({ frames: owner.filter(o => o === p).length, from: p.from, to: p.to, seconds: p.seconds, bundle: p.bundle, at: p.at })), renderedAt: new Date().toISOString() }, null, 2));
  say(`${mp4}: ${(statSync(mp4).size / 1e6).toFixed(1)} MB, ${Number(F.input_i)} LUFS, peak ${Number(F.input_tp)} dB`);
}

function spawnText(cmd, args) { try { return execFileSync(process.platform === 'win32' ? 'cmd' : 'sh', process.platform === 'win32' ? ['/d', '/s', '/c', `"${[cmd, ...args].map(a => (/[\s:]/.test(a) ? `"${a}"` : a)).join(' ')} 2>&1"`] : ['-c', `${cmd} ${args.map(a => `'${a}'`).join(' ')} 2>&1`], { encoding: 'utf8', windowsVerbatimArguments: true, maxBuffer: 1 << 26 }); } catch (e) { return String(e.stdout ?? '') + String(e.stderr ?? ''); } }
