// A film as a comic: one full-quality still for every line (and one for every shot that has no line), with the
// speaker, the Chinese and English text, the shot check's problems, and the film's own soundtrack, so the whole film
// can be reviewed (and played as an animatic, each picture held for its line) without rendering a video.
// Stills only, never a video. Writes a folder that opens by double-click, no server needed:
//   outputs/<theme>/<set>-comic/index.html, img/*.jpg, soundtrack.mp3 (irondoor: outputs/iron-door/irondoor-comic)
//   node film/scripts/film-comic.mjs iron-door.html irondoor [--samples=8] [--no-check] [--only=<line id>,...]
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import { mkdir, writeFile, readFile, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { outputDir } from '../../scripts/outputDirs.mjs';

const args = process.argv.slice(2), [page_, set] = args.filter(a => !a.startsWith('--'));
const opt = name => args.find(a => a.startsWith(`--${name}=`))?.split('=')[1];
if (!page_ || !set) throw new Error('usage: node film/scripts/film-comic.mjs <page.html> <set> [--samples=N] [--no-check] [--only=id,...]');
const samples = opt('samples') ?? '8', only = opt('only')?.split(',') ?? [], check = !args.includes('--no-check');
// who speaks, by name, for the films that have a cast table
const VOICE_TABLES = { irondoor: '../../src/cinema/ironStory.js', 'warring-states-1': '../../src/cinema/warStory.js', 'broken-blocks-1': '../../src/cinema/brokenStory.js', 'broken-blocks-gemini4': '../../src/cinema/broken-blocks/episode-1/brokenStoryGemini4.js', 'broken-blocks-2': '../../src/cinema/brokenStoryEp2.js', 'broken-blocks-3': '../../src/cinema/brokenStoryEp3.js' };
const voices = VOICE_TABLES[set] ? (await import(VOICE_TABLES[set])).VOICES : {};
const speaker = who => (voices[who]?.persona ?? who).split(':')[0].trim();

const out = outputDir(`${set}-comic`); await mkdir(path.join(out, 'img'), { recursive: true });
const dataFile = path.join(out, 'comic.json'), old = existsSync(dataFile) ? JSON.parse(await readFile(dataFile, 'utf8')) : null;
const server = await createServer({ configFile: false, root: path.resolve('.'), cacheDir: 'node_modules/.vite-film-keyframes', optimizeDeps: { entries: [page_], include: ['three'], noDiscovery: true }, logLevel: 'warn', server: { host: '127.0.0.1', port: 3024, hmr: false, watch: { ignored: ['**/outputs/**'] } } });
let browser;
const open = async query => {
  const page = await browser.newPage({ viewport: { width: 1360, height: 960 } });
  const errors = []; page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (m.type() === 'error' && !/status of 404/.test(m.text())) errors.push(m.text()); });
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?${query}`, { waitUntil: 'commit', timeout: 300000 });
  await page.waitForFunction(() => window.pilot?.ready && window.pilot.shots, null, { timeout: 900000 }).catch(e => { console.error(errors.join('\n')); throw e; });
  return { page, errors };
};
try {
  await server.listen();
  browser = await chromium.launch({ channel: 'msedge', headless: true });

  // 1. the panel checks, at preview quality (only on exact frames that appear in the comic)
  let problems = Array.isArray(old?.problemList) ? old.problemList : [];
  if (check) {
    const { page } = await open('samples=1');
    const res = await page.evaluate(async () => {
      const lines = window.pilot.story?.lines ?? [], shots = window.pilot.shots?.() ?? [];
      const ts = lines.map(l => +(l.start + (l.duration ?? l.est ?? 2) * .45).toFixed(2));
      for (const s of shots) if (!lines.some(l => l.start < s.end && l.start + (l.duration ?? l.est ?? 2) > s.at)) ts.push(+((s.at + s.end) / 2).toFixed(2));
      const times = [...new Set(ts)].sort((a, b) => a - b);
      const shotProblems = (await window.pilot.checkShots?.({ times })) ?? [];
      const solidProblems = (await window.pilot.checkSolids?.({ times })) ?? [];
      const bodyProblems = (await window.pilot.checkBodies?.({ times })) ?? [];
      return { shotProblems, solidProblems, bodyProblems, shots };
    });
    const atShot = t => res.shots.findLast(s => s.at <= t)?.name ?? '';
    const mapSolid = f => ({ shot: atShot(f.from), t: f.from, problem: `${f.what} goes through ${f.through}` });
    const mapBody = f => ({ shot: atShot(f.from), t: f.from, problem: `${f.who}: ${f.part} floats ${f.gap} m` });
    problems = [...res.shotProblems, ...res.solidProblems.map(mapSolid), ...res.bodyProblems.map(mapBody)];
    console.log(`panel check (${problems.length ? problems.length + ' problem(s)' : 'clean'}): shots=${res.shotProblems.length}, solids=${res.solidProblems.length}, bodies=${res.bodyProblems.length}`);
    for (const q of problems) console.log('  issue:', q.shot || '-', q.t, q.problem);
    await page.close();
  }

  // 2. the panels, at export quality
  const { page, errors } = await open(`export&samples=${samples}`);
  const film = await page.evaluate(() => {
    const s = window.pilot.story; s.hideSubtitles = true;
    return { title: s.title, englishTitle: s.englishTitle, english: !!s.english, duration: s.duration, labels: s.labels ?? [], shots: window.pilot.shots(),
      lines: s.lines.map(l => ({ id: l.id, scene: l.scene, who: l.who, face: l.face ?? null, zh: l.zh, en: l.en, start: l.start, duration: l.duration ?? l.est })) };
  });
  const shotAt = t => film.shots.findLast(s => s.at <= t) ?? film.shots[0];
  const panels = [];
  for (const l of film.lines) { const t = +(l.start + l.duration * .45).toFixed(2); panels.push({ key: l.id, t, from: l.start, line: { ...l, speaker: speaker(l.who) } }); }
  // a shot with no line in it is action: give it a panel of its own
  for (const s of film.shots) if (!film.lines.some(l => l.start < s.end && l.start + l.duration > s.at)) panels.push({ key: 'shot-' + s.name.replace(/[^\w]+/g, '-').toLowerCase() + '-' + Math.round(s.at), t: +((s.at + s.end) / 2).toFixed(2), from: s.at, line: null });
  panels.sort((a, b) => a.from - b.from);
  for (const p of panels) {
    const s = shotAt(p.t); Object.assign(p, { shot: s.name, scene: s.scene, img: `img/${p.key}.jpg` });
    p.chapter = film.labels.findLast(c => c.from + 1.2 <= p.from + .01)?.text ?? null;
    p.problems = problems.filter(q => q.shot === s.name && q.t >= Math.max(s.at, p.from - .5) && q.t <= (panels[panels.indexOf(p) + 1]?.from ?? film.duration) + .5).map(q => q.problem);
  }
  const todo = only.length ? panels.filter(p => only.includes(p.key) || only.includes(p.line?.id)) : panels;
  const t0 = Date.now();
  for (const [i, p] of todo.entries()) {
    const jpg = await page.evaluate(t => window.pilot.capture(t), p.t);
    await writeFile(path.join(out, p.img), Buffer.from(jpg, 'base64'));
    const each = (Date.now() - t0) / 1000 / (i + 1);
    console.log(`${String(i + 1).padStart(3)}/${todo.length}  ${p.key.padEnd(26)} t=${String(p.t).padStart(7)}  ~${Math.round(each * (todo.length - i - 1) / 60)} min left`);
  }

  // 3. the soundtrack, mixed as the film mixes it
  const soundtrack = path.join(out, 'soundtrack.mp3');
  if (!only.length || !existsSync(soundtrack)) {
    console.log('mixing the soundtrackâ€¦');
    const wav = path.join(out, 'soundtrack.wav');
    await writeFile(wav, Buffer.from(await page.evaluate(() => window.pilot.wavBase64()), 'base64'));
    const report = await page.evaluate(() => window.pilot.audioReport ?? null);
    if (report) console.log(`soundtrack: ${report.voiced}/${report.of} voiced, sweeps=${Array.isArray(report.sweeps) ? report.sweeps.length : '?'}`);
    if (Array.isArray(report?.sweeps) && report.sweeps.length) {
      console.error('VIDEO-GAME SOUNDS DETECTED:', report.sweeps.slice(0, 10));
      process.exitCode = 1;
    }
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', wav, '-ac', '2', '-b:a', '128k', soundtrack]);
    await rm(wav);
  }

  // 4. the page: the data goes inside it, so it opens from the disk
  const data = { title: film.title, englishTitle: film.englishTitle, english: film.english, duration: film.duration, made: new Date().toISOString().slice(0, 16).replace('T', ' '), samples: +samples, problems: problems.length, problemList: problems, panels };
  await writeFile(dataFile, JSON.stringify(data, null, 1));
  const html = (await readFile(path.resolve('film/scripts/film-comic.html'), 'utf8')).replace('/*DATA*/null', () => JSON.stringify(data).replace(/</g, '\\u003c'));
  await writeFile(path.join(out, 'index.html'), html);
  console.log(`${panels.length} panels â†’ ${path.join(out, 'index.html')}`);
  if (errors.length) { console.error(errors.slice(0, 20).join('\n')); process.exitCode = 1; }
} finally { await browser?.close(); await server.close(); }
