// Render the real Three.js film on a fixed clock, then encode with local FFmpeg.
// No full Game startup, screen recording, cloud rendering, or API key required.
//
//   node scripts/render-film.mjs --movie=<film>                  render the film (resumes a render that stopped)
//   node scripts/render-film.mjs --movie=<film> --redo=95-130    after changing a scene: re-render only 95–130 s (m:ss
//                                                                works too, and lists: --redo=1:35-2:10,7:00-7:20); the
//                                                                rest of the film is kept from the last render
//   node scripts/render-film.mjs --movie=<film> --redo=none      after changing only narration or music: no frames are
//                                                                rendered, the soundtrack is remixed onto the kept video
//   node scripts/render-film.mjs --movie=<film> --from=90 --to=130   a clip for review (<film>-clip.mp4)
//   --fresh renders every frame again. The storyboard (outputs/<theme>/<film>/storyboard.jpg) names each shot's time.
// How --redo decides what to keep: film/guides/PARTIAL_RERENDER.md.
//   --bundle=<folder>   with --page: load the clip from its built Theater bundle (packed: seconds) instead of from hundreds of source files (minutes, and often past
//                       the 5-minute limit). The same code and the same drawing; a bundle older than its sources is refused (rebuild it first).
import { chromium } from '@playwright/test';
import { spawn, execFileSync } from 'node:child_process';
import { once } from 'node:events';
import { mkdir, writeFile, copyFile, readdir, readFile, rename, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { createServer } from 'vite';
import { parseRedo, segmentGrid, planSegments, adoptOldSegments } from './filmSegments.mjs';
import { outputDir } from './outputDirs.mjs';
import { CLAUDE_STORY, CLAUDE_REVIEW_TIMES } from '../src/cinema/claudeStory.js';
import { STUMP_STORY, STUMP_REVIEW_TIMES } from '../src/cinema/stumpStory.js';
import { VOLUME_STORY, VOLUME_REVIEW_TIMES } from '../src/cinema/volumeStory.js';
import { CIV_STORY, CIV_REVIEW_TIMES } from '../src/cinema/civStory.js';
import { WED_STORY, WED_REVIEW_TIMES } from '../src/cinema/wedStory.js';
import { ARENA_STORY, ARENA_REVIEW_TIMES } from '../src/cinema/arenaEdit.js';
import { DUEL_STORY, DUEL_REVIEW_TIMES, arenaTimeline } from '../src/cinema/arenaDuelEdit.js';
import { DS_LOW_VS_MAX_EDIT, DS_UNSEEN_EDIT, FFA5_DROPS_EDIT, FIVE_BOTS_EDIT, BEDWARS_FIVE_R2_EDIT, FIVE_BOTS_R2_EDIT } from '../src/cinema/arenaSeriesEdits.js';
import { REPLICATION_STORY, REPLICATION_REVIEW_TIMES } from '../src/cinema/replicationEdit.js';
import { REEL_STORY, REEL_REVIEW_TIMES } from '../src/cinema/reelStory.js';
import { ARCHERY_PIGLIN_STORY, ARCHERY_PIGLIN_REVIEW_TIMES } from '../src/cinema/skillTests/archeryPiglinStory.js';
import { IRON_STORY, IRON_REVIEW_TIMES } from '../src/cinema/ironStory.js';
import { WAR_STORY, WAR_REVIEW_TIMES } from '../src/cinema/warStory.js';
import { BROKEN_STORY, BROKEN_REVIEW_TIMES } from '../src/cinema/brokenStory.js';
import { BROKEN_STORY_G4 } from '../src/cinema/broken-blocks/episode-1/brokenStoryGemini4.js';
import { BROKEN_STORY_EP2 } from '../src/cinema/brokenStoryEp2.js';
import { REPLICATION_DRY8_STORY, REPLICATION_DRY8_REVIEW_TIMES } from '../src/cinema/replicationEditDry8.js';
import { REPLICATION_DRY10_HAIKU_STORY, REPLICATION_DRY10_HAIKU_REVIEW_TIMES } from '../src/cinema/replicationEditDry10Haiku.js';
import { REPLICATION_DRY10_SONNET_STORY, REPLICATION_DRY10_SONNET_REVIEW_TIMES } from '../src/cinema/replicationEditDry10Sonnet.js';
import { REPLICATION_DRY10_GEMINI_STORY, REPLICATION_DRY10_GEMINI_REVIEW_TIMES } from '../src/cinema/replicationEditDry10Gemini.js';
import { REPLICATION_HZ_GEMINI_STORY, REPLICATION_HZ_GEMINI_REVIEW_TIMES } from '../src/cinema/replicationEditHzGemini.js';
import { REPLICATION_HZ_DRY10_GEMINI_STORY, REPLICATION_HZ_DRY10_GEMINI_REVIEW_TIMES } from '../src/cinema/replicationEditHzDry10Gemini.js';

// --page=<page.html> renders a page the table below does not name: one clip of a film made as clips (episode 1 of The
// Age of Broken Blocks is clip pages, src/cinema/broken-blocks/episode-1/clips, one per clip). Its length, frame rate and
// poster time are read from the page's own story once it has loaded; --out=<dir> is where it goes; --audio=<wav> is the
// clip's finished mix, put under the picture as it is, with no loudness pass, so that clips joined end to end keep their
// levels against each other (film/scripts/render-clips.mjs renders a run of clips and joins them, normalising once).
const pageArg = process.argv.find(a => a.startsWith('--page='))?.slice(7), audioArg = process.argv.find(a => a.startsWith('--audio='))?.slice(8);
const movieId = pageArg ? path.basename(pageArg, '.html') : process.argv.find(a => a.startsWith('--movie='))?.slice(8);
// A scripted-arena series film (src/cinema/arenaSeriesEdits.js): its length and a review frame in the middle of each scene.
function seriesFilm(edit, page) {
  const tl = arenaTimeline(edit);
  return { story: { duration: tl.duration, fps: edit.fps, posterTime: tl.posterTime }, page, review: tl.scenes.map(s => +(s.start + s.dur / 2).toFixed(2)), out: `outputs/${edit.id}` };
}
const FILMS = {
  'test-reel': { story: REEL_STORY, page: 'test-reel.html', review: REEL_REVIEW_TIMES, out: 'outputs/test-reel' },
  // skill tests (film/guides/tests/<SKILL>): short films that exercise one skill; the finished mp4 is copied there
  'skilltest-archery-piglin': { story: ARCHERY_PIGLIN_STORY, page: 'skilltest-archery-piglin.html', review: ARCHERY_PIGLIN_REVIEW_TIMES, out: 'outputs/skilltest-archery-piglin' },
  'iron-door': { story: IRON_STORY, page: 'iron-door.html', review: IRON_REVIEW_TIMES, out: 'outputs/iron-door' },
  'warring-states-1': { story: WAR_STORY, page: 'warring-states-1.html', review: WAR_REVIEW_TIMES, out: 'outputs/warring-states-1' },
  'broken-blocks-gemini4': { story: BROKEN_STORY_G4, page: 'broken-blocks-gemini4.html', review: [60, 240, 445, 506, 520, 531], out: 'outputs/broken-blocks/broken-blocks-gemini4' },
  'broken-blocks-2': { story: BROKEN_STORY_EP2, page: 'broken-blocks-2.html', review: [60, 240, 330, 380], out: 'outputs/broken-blocks/broken-blocks-2' },
  'broken-blocks-1': { story: BROKEN_STORY, page: 'broken-blocks-1.html', review: BROKEN_REVIEW_TIMES, out: 'outputs/broken-blocks/broken-blocks-1' },
  'well-see-claude': { story: CLAUDE_STORY, page: 'well-see-claude.html', review: CLAUDE_REVIEW_TIMES, out: 'outputs/well-see-claude' },
  'stump-claude': { story: STUMP_STORY, page: 'stump-claude.html', review: STUMP_REVIEW_TIMES, out: 'outputs/stump-claude' },
  'volume-layers': { story: VOLUME_STORY, page: 'volume-layers.html', review: VOLUME_REVIEW_TIMES, out: 'outputs/volume-layers' },
  'civ-1500': { story: CIV_STORY, page: 'civ-1500.html', review: CIV_REVIEW_TIMES, out: 'outputs/civ-1500' },
  'civ-weddings': { story: WED_STORY, page: 'civ-weddings.html', review: WED_REVIEW_TIMES, out: 'outputs/civ-weddings' },
  'arena-5v5': { story: ARENA_STORY, page: 'arena-film.html', review: ARENA_REVIEW_TIMES, out: 'outputs/arena-5v5' },
  'arena-duel-sw3': { story: DUEL_STORY, page: 'arena-duel-film.html', review: DUEL_REVIEW_TIMES, out: 'outputs/arena-duel-sw3' },
  'arena-series-ds-low-vs-max': seriesFilm(DS_LOW_VS_MAX_EDIT, 'arena-series-ds-low-vs-max.html'),
  'arena-series-ds-unseen-5maps': seriesFilm(DS_UNSEEN_EDIT, 'arena-series-ds-unseen-5maps.html'),
  'arena-series-ffa5-drops': seriesFilm(FFA5_DROPS_EDIT, 'arena-series-ffa5-drops.html'),
  'arena-series-five-bots': seriesFilm(FIVE_BOTS_EDIT, 'arena-series-five-bots.html'),
  'arena-series-five-bots-r2': seriesFilm(FIVE_BOTS_R2_EDIT, 'arena-series-five-bots-r2.html'),
  'arena-series-bedwars-five-r2': seriesFilm(BEDWARS_FIVE_R2_EDIT, 'arena-series-bedwars-five-r2.html'),
  'agent-expedition': { story: REPLICATION_STORY, page: 'replication-film.html', review: REPLICATION_REVIEW_TIMES, out: 'outputs/agent-expedition' },
  'agent-expedition-dry8': { story: REPLICATION_DRY8_STORY, page: 'replication-film-dry8.html', review: REPLICATION_DRY8_REVIEW_TIMES, out: 'outputs/agent-expedition-dry8' },
  'agent-expedition-dry10-sonnet': { story: REPLICATION_DRY10_SONNET_STORY, page: 'replication-film-dry10-sonnet.html', review: REPLICATION_DRY10_SONNET_REVIEW_TIMES, out: 'outputs/agent-expedition-dry10-sonnet' },
  'agent-expedition-dry10-haiku': { story: REPLICATION_DRY10_HAIKU_STORY, page: 'replication-film-dry10-haiku.html', review: REPLICATION_DRY10_HAIKU_REVIEW_TIMES, out: 'outputs/agent-expedition-dry10-haiku' },
  'agent-expedition-dry10-gemini': { story: REPLICATION_DRY10_GEMINI_STORY, page: 'replication-film-dry10-gemini.html', review: REPLICATION_DRY10_GEMINI_REVIEW_TIMES, out: 'outputs/agent-expedition-dry10-gemini' },
  'agent-expedition-hz-gemini10': { story: REPLICATION_HZ_GEMINI_STORY, page: 'replication-film-hz-gemini10.html', review: REPLICATION_HZ_GEMINI_REVIEW_TIMES, out: 'outputs/agent-expedition-hz-gemini10' },
  'agent-expedition-horizon-gemini': { story: REPLICATION_HZ_DRY10_GEMINI_STORY, page: 'replication-film-hz-dry10-gemini.html', review: REPLICATION_HZ_DRY10_GEMINI_REVIEW_TIMES, out: 'outputs/agent-expedition-horizon-gemini' },
};
if (pageArg) {
  const outArg = process.argv.find(a => a.startsWith('--out='))?.slice(6);
  if (!outArg) throw new Error('--page needs --out=<dir>');
  FILMS[movieId] = { story: { duration: Infinity, fps: 30 }, page: pageArg, review: [], out: outArg, fromPage: true };
}
if (!FILMS[movieId]) throw new Error(`Choose a film with --movie=: ${Object.keys(FILMS).join(', ')}`);
const film = FILMS[movieId], previewPage = film.page; let PILOT = film.story;
film.out = film.fromPage ? path.resolve(film.out) : outputDir(path.basename(film.out)); // outputs/<theme>/<film> (scripts/outputDirs.mjs)
// --query=cine=off&samples=32 adds to the page's query (the cinematic renderer's switches, film/guides/CINEMA_RENDERING.md);
// such a render goes to its own folder, outputs/<theme>/<film>--<query>, and is never published.
const extraQuery = process.argv.find(a => a.startsWith('--query='))?.slice(8) ?? '';
if (extraQuery) { if (process.argv.includes('--publish')) throw new Error('A render with --query cannot be published.'); film.out += '--' + extraQuery.replace(/[^\w=.-]+/g, '_'); }
// An Agent Arena film must clear src/cinema/ARENA_FILM_GUIDELINES.md before it is rendered (scripts/check-arena-film.mjs):
// the commentary voiced, unbroken and with no long silence, every elimination and bed on screen, every draw explained.
// An arena film is any film whose page runs the arena film (arenaDuelFilm.js), whatever its name; its edit is the page's
// data-edit (a series edit), and one without a checkable edit is refused too.
const pageHtml = await readFile(previewPage, 'utf8').catch(() => '');
if (/arenaDuelFilm\.js/.test(pageHtml) && !process.argv.includes('--preview') && !process.argv.includes('--skip-check')) {
  const { checkArenaFilm } = await import('./check-arena-film.mjs');
  const editKey = /data-edit="([^"]+)"/.exec(pageHtml)?.[1];
  if (!editKey) throw new Error(`${previewPage} is an Agent Arena film with no series edit (data-edit) for scripts/check-arena-film.mjs: give it one (src/cinema/arenaSeriesEdits.js), or pass --skip-check to render anyway.`);
  const check = await checkArenaFilm(editKey);
  for (const w of check.warn) console.log(`warning: ${w}`);
  if (check.fail.length) {
    for (const f of check.fail) console.log(`FAIL: ${f}`);
    throw new Error(`${check.fail.length} arena film check(s) fail: fix them (src/cinema/ARENA_FILM_GUIDELINES.md), or pass --skip-check to render anyway.`);
  }
}
// --from=<s> --to=<s> renders a clip of the film (to <film>-clip.mp4) for quick review; a clip is never published
const arg = name => process.argv.find(a => a.startsWith(`--${name}=`))?.split('=')[1];
const from = Number(arg('from') ?? 0); let to = Math.min(PILOT.duration, Number(arg('to') ?? PILOT.duration)), clip = from > 0 || to < PILOT.duration;
if (clip && process.argv.includes('--publish')) throw new Error('A clip (--from/--to) cannot be published; render the whole film.');
// --redo=<from>-<to>[,...] re-renders only the part of the film that changed (see the segments below and scripts/filmSegments.mjs)
if (process.argv.includes('--redo')) throw new Error('--redo needs the part that changed: --redo=<from>-<to> (seconds, or m:ss), or --redo=none for the sound alone.');
const redo = parseRedo(arg('redo'));
// A film with the film checks (its page module sets window.pilot.checkSolids) renders only frames those checks have
// cleared on its current sources: motion, solids, bodies, shots and story --still, each clean over the whole stretch to
// be rendered (film/scripts/checkStamps.mjs). A failing check stops the render, whoever wrote the scene. --preview
// renders and --redo=none (the sound alone) need no frames cleared; --unchecked renders anyway, for a draft only.
let filmGate = false; // a film with the film checks: checked again below on the frames the render will really draw
{
  const mod = /<script[^>]+src="\/?([^"]+\.js)"/.exec(pageHtml)?.[1];
  const filmCode = mod ? await readFile(mod, 'utf8').catch(() => '') : '';
  const frames = redo ? redo : [[from, to]];
  filmGate = /pilot\.checkSolids/.test(filmCode) && !process.argv.includes('--preview') && !process.argv.includes('--unchecked');
  if (filmGate && frames.length) {
    const { checksFor } = await import('../film/scripts/checkStamps.mjs');
    const due = [];
    for (const [a, b] of frames) for (const d of await checksFor(previewPage, a, Math.min(b, PILOT.duration))) due.push(`${d.check} (${a}-${b} s): ${d.why}`);
    if (due.length) {
      for (const d of due) console.log(`NOT CLEARED: ${d}`);
      throw new Error(`${movieId}: the film checks have not cleared what this render would draw. Run them clean on the current sources (node film/scripts/check-film-<check>.mjs ${previewPage} --from=<s> --to=<s>; story with --still), then render. --unchecked renders anyway, for a draft only.`);
    }
    console.log(`Film checks: ${frames.map(([a, b]) => `${a}-${b} s`).join(', ')} cleared on the current sources.`);
  }
}
let reviewTimes = process.env.REVIEW_TIMES ? process.env.REVIEW_TIMES.split(',').map(Number) : film.review.filter(t => t >= from && t <= to);
const output = path.resolve(film.out); await mkdir(output, { recursive: true });
// a film still laid out from estimates (story.draft: its lines are not voiced) would render without its voices
if (PILOT.draft && !process.argv.includes('--preview') && !process.argv.includes('--draft')) {
  const missing = PILOT.lines.filter(l => !l.voiced).length;
  throw new Error(`${movieId}: ${missing} of ${PILOT.lines.length} lines are not voiced yet, so the film would be silent. Voice them first (node scripts/narrate-claude.mjs ${movieId} --tts=gemini, or --tts=openai), or pass --draft to render it anyway.`);
}
const previewOnly = process.argv.includes('--preview'), videoName = clip ? `${movieId}-clip.mp4` : movieId + '.mp4';
const errors = []; let browser, encoder, server;
try {
  let baseURL = process.env.PILOT_URL;
  const bundle = arg('bundle');
  // the final film is drawn by the plain browser; FILM_FAST_BROWSER=1 draws a test with the drawing jobs' fast one (film/DRAWING_SETUP.md)
  if (process.env.FILM_FAST_BROWSER === '1') (await import('../film/scripts/fast-browser.mjs')).install(chromium); else process.env.FILM_FAST_BROWSER = '0';
  if (!baseURL && bundle) {
    const { filmSources } = await import('../film/scripts/checkStamps.mjs'), { statSync } = await import('node:fs'), dir = path.resolve(bundle);
    const built = Date.parse((await readFile(path.join(dir, 'build-stamp.txt'), 'utf8')).trim()), newer = (await filmSources(previewPage)).filter(f => existsSync(f) && !(statSync(f).mtimeMs <= built + 1000));
    if (newer.length) throw new Error(`${bundle} is older than its sources (${newer.slice(0, 3).join(', ')}${newer.length > 3 ? `, ${newer.length - 3} more` : ''}): rebuild it, then render.`);
    process.env.ON_BUNDLE_CONFIG = JSON.stringify({ bundle: dir, keep: false });
    server = await (await import('../film/scripts/on-bundle.mjs?role=vite')).createServer(); await server.listen(); baseURL = server.resolvedUrls.local[0];
    console.log(`From the bundle ${bundle} (built ${new Date(built).toISOString()}).`);
  }
  if (!baseURL) {
    server = await createServer({ configFile: false, root: path.resolve('.'), cacheDir: 'node_modules/.vite-cinema-pilot', optimizeDeps: { entries: [previewPage], include: ['three'], noDiscovery: true }, logLevel: 'warn', server: { host: '127.0.0.1', port: 3012, hmr: false, watch: { ignored: ['**/outputs/**'] } } });
    await server.listen(); baseURL = server.resolvedUrls.local[0];
  }
  // A fresh browser per batch of frames: a long film's 2x supersampled export otherwise outgrows the page's memory, and
  // closing only the page leaves WebGL contexts behind in the browser's GPU process until it cannot create another one.
  async function openFilm(tries = 2) {
    await browser?.close();
    await (await import('../film/scripts/job-slots.mjs')).takeSlot('page', `render-film ${movieId ?? ''}`); // machine-wide job slots (2026-12-19)
    browser = await chromium.launch({ channel: 'msedge', headless: true, args: ['--autoplay-policy=no-user-gesture-required', '--disable-background-timer-throttling'] });
    try { return await loadFilm(); } catch (e) { if (tries <= 1) throw e; console.log(`The film page did not load (${e.message.split('\n')[0]}); retrying in a new browser.`); return openFilm(tries - 1); }
  }
  async function loadFilm() {
    const loadStart = Date.now();
    const page = await browser.newPage({ viewport: { width: 1360, height: 960 } });
    page.on('pageerror', e => { errors.push(e.message); console.error(e.message); });
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    // Other work in this shared repo must not hot-reload a film midway through export.
    await page.route('**/@vite/client', r => r.fulfill({ contentType: 'application/javascript', body: 'export const injectQuery=(u,q)=>u+(u.includes("?")?"&":"?")+q;export const createHotContext=()=>({accept(){},prune(){},dispose(){},on(){}});export const updateStyle=()=>{};export const removeStyle=()=>{};' }));
    await page.goto(`${baseURL.replace(/\/$/, '')}/${previewPage}?export${extraQuery ? '&' + extraQuery : ''}`, { waitUntil: 'commit', timeout: 120000 });
    await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 300000 });
    console.log(`Loaded in ${((Date.now() - loadStart) / 1000).toFixed(0)} s.`);
    return page;
  }
  console.log('Loading the film set and game textures.');
  let page = await openFilm();
  if (film.fromPage) { // a page's own length, frame rate and poster time (--page)
    PILOT = await page.evaluate(() => { const s = window.pilot.story; return { duration: s.duration, fps: s.fps ?? 30, posterTime: s.posterTime }; });
    to = Math.min(PILOT.duration, Number(arg('to') ?? PILOT.duration)); clip = from > 0 || to < PILOT.duration;
    if (!process.env.REVIEW_TIMES) reviewTimes = [.15, .4, .65, .9].map(k => +(from + (to - from) * k).toFixed(2));
    console.log(`${previewPage}: ${PILOT.duration} s at ${PILOT.fps} fps.`);
  }
  console.log(`Film ready. Reviewing ${reviewTimes.length} camera shots.`);
  const views = [];
  for (const t of reviewTimes) {
    const result = await page.evaluate(time => window.pilot.renderFrame(time), t); views.push(result);
    const png = await page.evaluate(time => window.pilot.poster(time), t);
    await writeFile(path.join(output, `frame-${String(t).replace('.', '-')}.png`), Buffer.from(png, 'base64'));
  }
  const contact = await page.evaluate(times => {
    const cols = times.length > 9 ? 4 : 3, width = 1280 / cols, height = width * 9 / 16, rowHeight = height + 30;
    const c = document.createElement('canvas'); c.width = 1280; c.height = rowHeight * Math.ceil(times.length / cols); const p = c.getContext('2d'); p.fillStyle = '#121916'; p.fillRect(0, 0, c.width, c.height);
    times.forEach((t, i) => {
      window.pilot.renderFrame(t); const x = i % cols * width, y = Math.floor(i / cols) * rowHeight;
      p.drawImage(document.querySelector('#stage canvas'), x, y, width, height); p.fillStyle = '#e9e3d0'; p.font = '12px Arial';
      p.fillText(`${t}s · ${window.pilot.renderFrame(t).shot}`, x + 8, y + height + 20, width - 16);
    }); return c.toDataURL('image/jpeg', .92).split(',')[1];
  }, reviewTimes);
  await writeFile(path.join(output, 'storyboard.jpg'), Buffer.from(contact, 'base64'));
  await writeFile(path.join(output, 'poster.png'), Buffer.from(await page.evaluate(t => window.pilot.poster(t), PILOT.posterTime ?? 2.5), 'base64'));
  if (errors.length) throw new Error(errors.join('\n'));
  // continuity check (films that provide pilot.check): actors inside blocks, a lens inside a block, a speaker hidden or turned away
  if (await page.evaluate(() => typeof window.pilot.check === 'function')) {
    const step = previewOnly ? 0 : .5, times = step ? Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => +(from + i * step).toFixed(2)) : reviewTimes, found = new Map();
    for (const t of times) for (const issue of (await page.evaluate(t => window.pilot.check(t), t)).issues) found.set(issue, [...found.get(issue) ?? [], t]);
    const report = [...found].map(([issue, ts]) => ({ issue, at: ts.reduce((r, t) => { const last = r.at(-1); if (last && t - last[1] <= (step || 0) + .01) last[1] = t; else r.push([t, t]); return r; }, []).map(([a, b]) => a === b ? `${a}s` : `${a}–${b}s`) }));
    await writeFile(path.join(output, 'check.json'), JSON.stringify(report, null, 2));
    console.log(report.length ? `Continuity check: ${report.length} problem(s), see check.json\n` + report.map(r => `  ${r.issue}: ${r.at.join(', ')}`).join('\n') : `Continuity check: clean (${times.length} frames sampled).`);
  }
  await writeFile(path.join(output, 'review.json'), JSON.stringify({ duration: PILOT.duration, size: [1920, 1080], fps: PILOT.fps, shots: views, errors }, null, 2));
  if (previewOnly) { console.log(`Previews written to ${output}`); }
  else {
    if (audioArg) await copyFile(path.resolve(audioArg), path.join(output, 'soundtrack.wav')); // the clip's finished mix (--audio)
    else {
      const wav = await page.evaluate(() => window.pilot.wavBase64());
      await writeFile(path.join(output, 'soundtrack.wav'), Buffer.from(wav, 'base64'));
      const voiceReport = await page.evaluate(() => window.pilot.audioReport);
      await writeFile(path.join(output, 'audio-review.json'), JSON.stringify(voiceReport, null, 2));
    }
    // Frames are encoded in short segments (FRAME_SEGMENT frames, 10 s by default), so a run that stops partway resumes
    // where it stopped, and a change to one part of the film re-renders only that part (--redo, scripts/filmSegments.mjs).
    // The browser is still restarted only every FRAME_BATCH frames (see openFilm).
    // Segments belong to one version of the film: a fingerprint of the sources that shape a frame (the film's modules,
    // the block table and mesher, the player model, the page) is kept in segments/manifest.json. When it changes, every
    // segment is rendered again, unless --redo=<from>-<to>[,...] (seconds, or m:ss) names the part that changed: then
    // only the segments those times touch are rendered and the rest are kept. --redo=none keeps every segment and
    // remixes only the soundtrack. Other game code is left out of the fingerprint: agents edit it all day, and it rarely
    // changes a film frame. After a change there that does, pass --fresh (or --redo naming the part) to render again.
    const first = Math.round(from * PILOT.fps), frames = Math.round(to * PILOT.fps) - first;
    const BATCH = Number(process.env.FRAME_BATCH ?? 1200), fresh = process.argv.includes('--fresh');
    // a page rendered with --page brings its own module, its folder's shared modules and its own folder of parts (a clip:
    // clipNN.js, clipNN/, and the clips' common files, not the other clips)
    const pageFiles = [];
    if (film.fromPage) {
      const mod = /<script[^>]+src="\/?([^"]+\.js)"/.exec(pageHtml)?.[1];
      if (mod) {
        const dir = path.dirname(mod), own = path.basename(mod, '.js');
        for (const f of (await readdir(dir)).sort()) if (f.endsWith('.js') && (!/^clip\d+[a-z]?\.js$/.test(f) || f === own + '.js')) pageFiles.push(`${dir}/${f}`);
        if (existsSync(`${dir}/${own}`)) for (const f of (await readdir(`${dir}/${own}`)).sort()) if (f.endsWith('.js')) pageFiles.push(`${dir}/${own}/${f}`);
      }
    }
    const fileList = [...(await readdir('src/cinema')).filter(f => f.endsWith('.js')).sort().map(f => `src/cinema/${f}`), ...pageFiles, 'src/blocks.js', 'src/mesher.js', 'src/playerModel.js', previewPage];
    const contents = await Promise.all(fileList.map(f => readFile(f)));
    const fingerprintOf = head => { const h = createHash('sha1'); if (head) h.update(head); fileList.forEach((f, i) => h.update(f).update(contents[i])); return h.digest('hex').slice(0, 12); };
    const fingerprint = fingerprintOf('');
    // a clip keeps its own segments, so reviewing a clip never costs the whole film's
    const segDir = path.join(output, clip ? 'clip-segments' : 'segments'), manifestFile = path.join(segDir, 'manifest.json');
    const key = JSON.stringify({ movieId, from, fps: PILOT.fps, ...(clip ? { to } : {}) });
    let manifest = null; try { manifest = JSON.parse(await readFile(manifestFile, 'utf8')); } catch {}
    if (!manifest && !clip && existsSync(path.join(output, movieId + '.mp4'))) {
      const ffprobe = (process.env.FFMPEG_PATH ?? 'ffmpeg').replace(/ffmpeg(.exe)?$/i, m => m.replace(/ffmpeg/i, 'ffprobe'));
      const framesIn = file => parseInt(execFileSync(ffprobe, ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=nb_frames', '-of', 'default=nw=1:nk=1', file], { encoding: 'utf8', windowsHide: true }), 10);
      // the fingerprint renders before the manifest gave their segment folder
      const oldFingerprint = size => fingerprintOf(JSON.stringify({ movieId, from, to, BATCH: size, fps: PILOT.fps }));
      manifest = await adoptOldSegments({ output, segDir, key, fingerprint, oldFingerprint, framesIn });
      if (manifest) console.log(`Kept the ${Object.keys(manifest.segments).length} segments of the earlier render (${manifest.size / PILOT.fps} s each)${manifest.sources === fingerprint ? '' : ', of an earlier cut: name what changed since with --redo to keep them'}.`);
    }
    for (const d of await readdir(output)) if (d.startsWith('segments-')) await rm(path.join(output, d), { recursive: true, force: true });
    await mkdir(segDir, { recursive: true });
    const defaultSize = Math.round(PILOT.fps * 10), SEGMENT = Number(process.env.FRAME_SEGMENT ?? (fresh ? defaultSize : manifest?.size ?? defaultSize));
    if (manifest?.key !== key || manifest?.size !== SEGMENT) manifest = null;
    if (manifest) for (const [name] of Object.entries(manifest.segments ?? {})) if (!existsSync(path.join(segDir, name))) delete manifest.segments[name];
    const segments = segmentGrid(first, frames, SEGMENT).map(s => ({ ...s, file: path.join(segDir, s.name) }));
    const plan = planSegments({ segments, manifest, sources: fingerprint, frames, fps: PILOT.fps, redo, fresh });
    if (plan.reason) console.log(plan.reason);
    // segments kept under a new number (the film's length changed by whole segments): move them aside, then into place
    const renames = plan.renames ?? new Map();
    for (const old of renames.values()) await rename(path.join(segDir, old), path.join(segDir, old + '.moving'));
    for (const f of await readdir(segDir)) if (f !== 'manifest.json' && !f.endsWith('.moving') && (!plan.keep.has(f) || renames.has(f))) await rm(path.join(segDir, f), { force: true });
    for (const [now, old] of renames) await rename(path.join(segDir, old + '.moving'), path.join(segDir, now));
    for (const f of await readdir(segDir)) if (f.endsWith('.moving')) await rm(path.join(segDir, f), { force: true });
    manifest = { key, size: SEGMENT, sources: fingerprint, frames, segments: Object.fromEntries(segments.filter(s => plan.keep.has(s.name)).map(s => [s.name, s.count])) };
    await writeFile(manifestFile, JSON.stringify(manifest, null, 2));
    const todo = segments.filter(s => !plan.keep.has(s.name)), done = segments.length - todo.length;
    // the gate again, on what will really be drawn: a change in the film's length (or --fresh) re-renders more than
    // --redo named, and every one of those frames must have been cleared too
    if (filmGate && todo.length) {
      const { checksFor } = await import('../film/scripts/checkStamps.mjs'), due = [];
      const secs = todo.reduce((r, s) => { const a = s.start / PILOT.fps, b = (s.start + s.count) / PILOT.fps, last = r.at(-1); if (last && Math.abs(last[1] - a) < 1e-6) last[1] = b; else r.push([a, b]); return r; }, []);
      for (const [a, b] of secs) for (const d of await checksFor(previewPage, a, Math.min(b, PILOT.duration))) due.push(`${d.check} (${a.toFixed(1)}-${b.toFixed(1)} s): ${d.why}`);
      if (due.length) {
        for (const d of due) console.log(`NOT CLEARED: ${d}`);
        throw new Error(`${movieId}: this render would draw frames the film checks have not cleared (${plan.reason ?? 'see above'}). Check them, or render a clip (--from= --to=) of what was checked.`);
      }
    }
    const spans = todo.reduce((r, s) => { const last = r.at(-1); if (last && last[1] === s.start) last[1] = s.start + s.count; else r.push([s.start, s.start + s.count]); return r; }, []).map(([a, b]) => `${(a / PILOT.fps).toFixed(1)}–${(b / PILOT.fps).toFixed(1)} s`);
    console.log(`Narration and original score mixed. ${todo.length ? `Rendering ${todo.reduce((n, s) => n + s.count, 0)} of ${frames} frames (${spans.join(', ')})` : `All ${frames} frames are already rendered`}${done ? `; ${done} of ${segments.length} segments are kept` : ''}.`);
    const run = (args, input) => { const p = spawn(process.env.FFMPEG_PATH ?? 'ffmpeg', ['-hide_banner', '-loglevel', 'warning', '-y', ...args], { stdio: [input ? 'pipe' : 'ignore', 'ignore', 'pipe'], windowsHide: true }); let stderr = ''; p.stderr.on('data', d => { stderr += d; }); p.done = new Promise((resolve, reject) => { p.on('error', reject); p.on('close', code => code === 0 ? resolve() : reject(new Error(`FFmpeg ${code}: ${stderr}`))); }); return p; };
    const total = todo.reduce((n, s) => n + s.count, 0);
    const drawStart = Date.now(); let rendered = 0, nextReport = Math.round(total / 10), sinceOpen = 0;   // (the page that drew the review pictures draws on: it used to be closed and the film loaded a second time)
    for (const seg of todo) {
      if (sinceOpen >= BATCH) { await page?.close().catch(() => {}); page = await openFilm(); sinceOpen = 0; }
      sinceOpen += seg.count;
      const tmp = seg.file.replace(/\.mp4$/, '.part.mp4');
      encoder = run(['-f', 'image2pipe', '-framerate', String(PILOT.fps), '-vcodec', 'mjpeg', '-i', 'pipe:0', '-an', '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-vf', 'scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p', '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', tmp], true);
      for (let i = 0; i < seg.count; i++) {
        const jpeg = await page.evaluate(time => window.pilot.capture(time), (seg.start + i) / PILOT.fps);
        if (!encoder.stdin.write(Buffer.from(jpeg, 'base64'))) await once(encoder.stdin, 'drain');
        if (++rendered >= nextReport) { console.log(`Rendered ${rendered}/${total} frames (${Math.round(rendered / total * 100)}%).`); nextReport += Math.round(total / 10); }
      }
      encoder.stdin.end(); await encoder.done; encoder = null;
      if (errors.length) throw new Error(errors.join('\n'));
      await rename(tmp, seg.file); // only a finished segment gets its final name
      manifest.segments[seg.name] = seg.count; await writeFile(manifestFile, JSON.stringify(manifest, null, 2));
    }
    if (total) console.log(`Drew ${total} frames in ${((Date.now() - drawStart) / 1000).toFixed(0)} s (${((Date.now() - drawStart) / 1000 / total).toFixed(2)} s a frame, loads between batches included).`);
    // join the segments without re-encoding, and add the soundtrack (cut to the clip, loudness-normalised)
    const list = path.join(segDir, 'segments.txt'); await writeFile(list, segments.map(s => `file '${s.file.replace(/\\/g, '/')}'`).join('\n'));
    await run(['-f', 'concat', '-safe', '0', '-i', list, '-ss', String(from), '-i', path.join(output, 'soundtrack.wav'), '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-ar', '48000', '-b:a', audioArg ? '192k' : '160k', ...(audioArg ? [] : ['-af', 'loudnorm=I=-18:TP=-1.5:LRA=11']), '-t', String(to - from), '-movflags', '+faststart', path.join(output, videoName)]).done;
    if (process.argv.includes('--publish')) {
      const publicDir = path.resolve('public/movies'); await mkdir(publicDir, { recursive: true });
      await copyFile(path.join(output, movieId + '.mp4'), path.join(publicDir, movieId + '.mp4'));
      execFileSync(process.env.FFMPEG_PATH ?? 'ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', path.join(output, 'poster.png'), '-frames:v', '1', '-q:v', '3', path.join(publicDir, movieId + '.jpg')], { windowsHide: true });
    }
    console.log(`Video written: ${path.join(output, videoName)}`);
  }
} finally { encoder?.stdin?.destroy(); await encoder?.done.catch(() => {}); await browser?.close(); await server?.close(); }
