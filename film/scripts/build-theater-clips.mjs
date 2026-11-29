// Break a film into Theater Mode clips of half a minute to a minute, in story order, and build each one
// (film/guides/THEATER_MODE.md, "A film as clips"). A clip loads and plays far faster than the whole film: a film that
// reads its window (window.__THEATER_CONFIG__.from/to; brokenFilmGemini4.js is the first) builds only what the clip
// shows. So the cuts are chosen to keep each clip light: on a shot boundary, never inside a spoken line, every clip
// 30-60 s, and, among the cuts that allow, those that put the fewest scenes in each clip (each scene is a place, its
// cast and its armies to build). The cold open, which flashes later moments, may stand alone as the first clip.
//
//   node film/scripts/heavy.mjs node film/scripts/build-theater-clips.mjs broken-blocks-gemini4.html \
//     --out="outputs/broken-blocks/episode 1 - Ashes of the Oath/theater_mode_clips" \
//     --audio="outputs/broken-blocks/episode 1 - Ashes of the Oath/broken-blocks-gemini4/soundtrack.wav"
//
// Flags: --min=30 --max=60 --target=45 (seconds), --quality=cinema, --audio=<wav> (each clip gets its stretch),
// --replan (read the film again: its timing changed), --plan-only, --only=3,5 (rebuild those clips from the saved
// plan, no browser), --check (check-theater on each clip after it is built; heavy).
// Writes <out>/theater1, theater2, ... and <out>/clips.json (the plan) and <out>/README.md (the table), and in every
// clip's folder story_brief.md: what the clip tells (the narrator's words), its scenes, its shots and its lines, from the
// film's own story (the user, 2026-11-28: "for each theater mode clip, there should be a story_brief.md summarizing the
// content of the clip"). --briefs writes the briefs only (the film is read once if the plan has no lines yet).
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const page_ = process.argv[2];
if (!page_ || page_.startsWith('--')) throw new Error('usage: node film/scripts/build-theater-clips.mjs <page.html> --out=<dir> [--audio=<wav>] [--min=30 --max=60 --target=45] [--replan] [--plan-only] [--only=1,2] [--check]');
const arg = (name, d) => { const a = process.argv.find(x => x.startsWith(`--${name}=`)); return a ? a.slice(name.length + 3) : d; };
const has = name => process.argv.includes(`--${name}`);
const out = path.resolve(arg('out') ?? (() => { throw new Error('--out=<dir> is required'); })());
const MIN = +arg('min', 30), MAX = +arg('max', 60), TARGET = +arg('target', 45), quality = arg('quality', 'cinema'), audio = arg('audio');
const only = arg('only')?.split(',').map(Number) ?? null;
mkdirSync(out, { recursive: true });
const planFile = path.join(out, 'clips.json');
const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

// ------------------------------------------------------------------ the film's timing, read once from the page
async function readFilm() {
  const server = await createServer({ configFile: false, root: process.cwd(), cacheDir: 'node_modules/.vite-film-clips', optimizeDeps: { entries: [page_], include: ['three'], noDiscovery: true }, logLevel: 'warn', server: { host: '127.0.0.1', port: 3023, strictPort: false, hmr: false, watch: { ignored: ['**/outputs/**'] } } });
  await server.listen();
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    const errors = []; page.on('pageerror', e => errors.push(e.message));
    await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&samples=1`, { waitUntil: 'commit', timeout: 300000 });
    await page.waitForFunction(() => window.pilot?.shotList && window.pilot?.story, null, { timeout: 600000 }).catch(e => { console.error(errors.join('\n')); throw e; });
    return await page.evaluate(() => {
      const st = window.pilot.story;
      return {
        title: [st.title, st.englishTitle].filter(Boolean).join(' · '), duration: st.duration,
        coldOpen: st.coldOpen ? { length: st.coldOpen.length, clips: st.coldOpen.clips.map(c => ({ at: c.at, from: c.from, to: c.to })) } : null,
        shots: window.pilot.shotList(),
        lines: st.lines.filter(l => l.voiced !== false && l.start != null).map(l => ({ id: l.id, start: l.start, end: l.start + (l.duration ?? l.est ?? 0), who: l.who ?? null, en: l.en ?? '', zh: l.zh ?? '', scene: l.scene ?? null })),
      };
    });
  } finally { await browser.close(); await server.close(); }
}

// ------------------------------------------------------------------ the cuts
/** The stretches of the film proper a part [a, b) shows: the cold open's seconds show the moments it flashes. */
function windowsOf(film, a, b) {
  const co = film.coldOpen, w = [];
  if (co && a < co.length) co.clips.forEach((c, i) => { const end = co.clips[i + 1]?.at ?? co.length, x = Math.max(a, c.at), y = Math.min(b, end); if (y > x) w.push([c.from + (x - c.at), c.from + (y - c.at)]); });
  if (b > (co?.length ?? 0)) w.push([Math.max(a, co?.length ?? 0), b]);
  return w;
}
function scenesOf(film, a, b) {
  const w = windowsOf(film, a, b), s = new Set();
  for (const sh of film.shots) if (w.some(([x, y]) => sh.at < y && sh.end > x)) s.add(sh.scene);
  return [...s];
}
function plan(film) {
  const end = film.duration, co = film.coldOpen?.length ?? 0;
  const inLine = c => film.lines.some(l => l.start + .05 < c && c < l.end - .05);
  const cuts = [...new Set([0, ...(co ? [co] : []), ...film.shots.map(s => +s.at.toFixed(3)).filter(t => t > 0 && t < end), end])]
    .sort((x, y) => x - y).filter(c => c === 0 || c === end || c === co || !inLine(c));
  // dp[j]: the lightest way to cut the film up to cuts[j]; a part costs (its scenes)^2, so no part is made heavy to
  // keep another light, plus a little for its distance from the target length
  const dp = cuts.map(() => ({ cost: Infinity, from: -1 })); dp[0].cost = 0;
  for (let j = 1; j < cuts.length; j++) for (let i = j - 1; i >= 0; i--) {
    const a = cuts[i], b = cuts[j], L = b - a;
    if (L > MAX + 1e-6) break;
    const ok = (L >= MIN - 1e-6) || (a === 0 && b === co && co > 0) || (b === end && L >= MIN / 2);
    if (!ok || dp[i].cost === Infinity) continue;
    const n = scenesOf(film, a, b).length, c = dp[i].cost + n * n + .02 * Math.abs(L - TARGET);
    if (c < dp[j].cost) dp[j] = { cost: c, from: i };
  }
  if (dp.at(-1).cost === Infinity) throw new Error(`no cut of the film into ${MIN}-${MAX} s parts avoids every spoken line; widen --min/--max`);
  const parts = []; for (let j = cuts.length - 1; j > 0; j = dp[j].from) parts.unshift([cuts[dp[j].from], cuts[j]]);
  return parts.map(([a, b], i) => {
    const shots = film.shots.filter(s => s.at < b && s.end > a), sc = scenesOf(film, a, b);
    const name = a < co ? 'Cold open' : (shots.find(s => s.at >= a - .01) ?? shots[0])?.name ?? '';
    return { n: i + 1, from: +a.toFixed(3), to: +b.toFixed(3), length: +(b - a).toFixed(1), scenes: sc, first: name, last: shots.at(-1)?.name ?? '', folder: `theater${i + 1}` };
  });
}

// ------------------------------------------------------------------ build
let saved = existsSync(planFile) ? JSON.parse(readFileSync(planFile, 'utf8')) : null;
if (!saved || has('replan')) {
  console.log(`reading ${page_} (shots, spoken lines, cold open)...`);
  const film = await readFilm();
  saved = { page: page_, title: film.title, duration: film.duration, made: new Date().toISOString(), min: MIN, max: MAX, target: TARGET, clips: plan(film), film: { coldOpen: film.coldOpen, shots: film.shots, lines: film.lines } };
  writeFileSync(planFile, JSON.stringify(saved, null, 1));
}
for (const c of saved.clips) console.log(`theater${c.n}: ${clock(c.from)}-${clock(c.to)} (${c.length} s) ${c.scenes.length} scene(s) [${c.scenes.join(', ')}]  "${c.first}" ... "${c.last}"`);
const readme = ['# ' + saved.title + ': Theater Mode clips', '', `Made by \`film/scripts/build-theater-clips.mjs\` from \`${saved.page}\` (${new Date(saved.made).toLocaleString('sv-SE').slice(0, 16)}). Open a clip with its \`watch-theater.cmd\`. Each clip builds only what it shows.`, '',
  '| Clip | Time | Length | Scenes | From | To |', '| --- | --- | --- | --- | --- | --- |',
  ...saved.clips.map(c => `| \`${c.folder}\` | ${clock(c.from)}-${clock(c.to)} | ${c.length} s | ${c.scenes.join(', ')} | ${c.first} | ${c.last} |`), ''].join('\n');
writeFileSync(path.join(out, 'README.md'), readme);
if (has('plan-only')) process.exit(0);

// ------------------------------------------------------------------ story_brief.md in every clip's folder
if (!saved.film?.lines?.[0]?.en && saved.film?.lines?.[0]?.en !== '') { // a plan made before the briefs: read the film's lines once
  console.log('reading the film for the briefs (its lines and shots)...');
  const film = await readFilm(); saved.film = { coldOpen: film.coldOpen, shots: film.shots, lines: film.lines }; writeFileSync(planFile, JSON.stringify(saved, null, 1));
}
const fullClock = t => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`;
function brief(c) {
  const F = saved.film, w = windowsOf({ coldOpen: F.coldOpen }, c.from, c.to), inW = (a, b) => w.some(([x, y]) => a < y && b > x);
  const lines = F.lines.filter(l => inW(l.start, l.end)).sort((a, b) => a.start - b.start);
  const shots = F.shots.filter(sh => inW(sh.at, sh.end)).sort((a, b) => a.at - b.at);
  const told = lines.filter(l => l.who === 'narrator').map(l => l.en).filter(Boolean);
  const spoken = lines.filter(l => l.who && l.who !== 'narrator');
  const who = [...new Set(spoken.map(l => l.who))];
  return [`# Clip ${c.n} of ${saved.clips.length}: ${c.first} … ${c.last}`, '',
    `${saved.title} · ${clock(c.from)}-${clock(c.to)} (${c.length} s) · scenes: ${c.scenes.join(', ')}${c.from < (F.coldOpen?.length ?? 0) ? ' · the cold open: it flashes moments from later in the film' : ''}`, '',
    '## What happens', '',
    told.length ? told.join(' ') : '(No narration in this clip: it is told by its characters, below.)', '',
    ...(who.length ? [`**Who speaks**: ${who.map(k => `${k} (${spoken.filter(l => l.who === k).length})`).join(', ')}`, ''] : []),
    '## Lines', '', '| At | Who | Line | 中文 |', '| --- | --- | --- | --- |',
    ...lines.map(l => `| ${fullClock(l.start)} | ${l.who ?? ''} | ${(l.en ?? '').replace(/\|/g, '/')} | ${(l.zh ?? '').replace(/\|/g, '/')} |`), '',
    '## Shots', '', '| At | Shot | Scene |', '| --- | --- | --- |',
    ...shots.map(sh => `| ${fullClock(sh.at)} | ${sh.name ?? ''} | ${sh.scene ?? ''} |`), '',
    `Written by \`film/scripts/build-theater-clips.mjs\` from \`${saved.page}\`'s own story and shot list (times are the film's).`, ''].join('\n');
}
for (const c of saved.clips) {
  if (only && !only.includes(c.n)) continue;
  const dir = path.join(out, c.folder); mkdirSync(dir, { recursive: true });
  writeFileSync(path.join(dir, 'story_brief.md'), brief(c));
}
console.log(`story_brief.md written in ${only ? only.length : saved.clips.length} clip folder(s)`);
if (has('briefs')) process.exit(0);

for (const c of saved.clips) {
  if (only && !only.includes(c.n)) continue;
  const label = `Part ${c.n} of ${saved.clips.length} · ${clock(c.from)}–${clock(c.to)} · ${c.first}`;
  const args = ['film/scripts/build-theater.mjs', saved.page, '--in-place', `--from=${c.from}`, `--to=${c.to}`, `--quality=${quality}`, `--label=${label}`, `--out=${path.join(out, c.folder)}`, ...(audio ? [`--audio=${audio}`] : [])];
  const t0 = Date.now(), r = spawnSync(process.execPath, args, { encoding: 'utf8', maxBuffer: 1 << 26 });
  const built = /Built Interactive Theater Movie/.test(r.stdout);
  console.log(`theater${c.n}: ${built ? 'built' : 'FAILED'} in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  if (!built) { console.log(r.stdout.slice(-1500), r.stderr.slice(-1500)); process.exitCode = 1; continue; }
  if (has('check')) {
    const k = spawnSync(process.execPath, ['film/scripts/check-theater.mjs', path.join(out, c.folder)], { encoding: 'utf8', maxBuffer: 1 << 26 });
    const ready = k.stdout.match(/([\d.]+) s\s+ready to play/)?.[1], clipLine = k.stdout.match(/clip [^\n]*/)?.[0];
    c.check = { clean: /\bclean\b/.test(k.stdout), ready: ready ? +ready : null, clip: clipLine ?? null };
    console.log(`theater${c.n}: check ${c.check.clean ? 'clean' : 'NOT clean'}, ready in ${ready ?? '?'} s${clipLine ? ' · ' + clipLine : ''}`);
    writeFileSync(planFile, JSON.stringify(saved, null, 1));
  }
}
