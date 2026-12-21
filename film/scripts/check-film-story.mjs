// Does the picture show what the words say? (film/guides/STORY_CONSISTENCY.md)
//   node film/scripts/check-film-story.mjs iron-door.html               the film's claims (window.pilot.checkStory), every
//        subtitle inside the frame (WIDE), every sentence of a line told over one scene (SPLIT), every line that states
//        an action carrying a claim (UNCLAIMED), every arrow shot in story order at a real speed (ARROW), every horse
//        the game's horse (HORSE)
//   node film/scripts/check-film-story.mjs iron-door.html --still[=3]   also: the lines told over a still picture (no one on
//        screen moving more than breathing and glances for that many seconds or more; default 3)
//   --from=<s> --to=<s>   only the lines that start in that stretch (the run is recorded for that stretch only)
//   node film/scripts/check-film-story.mjs iron-door.html --sheets[=id,id] [--out=dir]
//        also one sheet per line (stills at its start, middle and end, with its words), to read text against picture
// A render needs a clean run with --still over the stretch it renders (film/scripts/checkStamps.mjs).
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { outputDir } from '../../scripts/outputDirs.mjs';
import { recordCheck } from './checkStamps.mjs';
import { clipQuery } from './clipQuery.mjs'; // --clip: set up only the stretch this check sweeps (film/BUILDER_CRITIC.md, speed-up 1)

const page_ = process.argv[2];
if (!page_) throw new Error('usage: node film/scripts/check-film-story.mjs <page.html> [--still[=s]] [--from=s] [--to=s] [--sheets[=ids]] [--out=dir]');
const arg = name => { const a = process.argv.find(a => a === `--${name}` || a.startsWith(`--${name}=`)); return a === undefined ? undefined : a.includes('=') ? a.split('=')[1] : true; };
const sheets = arg('sheets'), film = path.basename(page_, '.html');
const from = arg('from') !== undefined ? Number(arg('from')) : 0, to = arg('to') !== undefined ? Number(arg('to')) : Infinity;
const server = await createServer({ configFile: false, root: path.resolve('.'), cacheDir: 'node_modules/.vite-film-keyframes', optimizeDeps: { entries: [page_], include: ['three'], noDiscovery: true }, logLevel: 'warn', server: { host: '127.0.0.1', port: 3017, hmr: false, watch: { ignored: ['**/outputs/**'] } } });
let browser;
try {
  await server.listen();
  browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1360, height: 960 } });
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?${clipQuery()}export&cine=off&samples=1`, { waitUntil: 'commit', timeout: 300000 });
  await page.waitForFunction(() => window.pilot?.checkStory, null, { timeout: +process.env.CHECK_LOAD_MS || 600000 }).catch(e => { console.error(errors.join('\n')); throw e; });
  const only = await page.evaluate(([a, b]) => window.pilot.story.lines.filter(l => l.start >= a && l.start < b).map(l => l.id), [from, Number.isFinite(to) ? to : 1e9]);
  const inRange = id => only.includes(id);
  const found = await page.evaluate(only => window.pilot.checkStory({ only }), only);
  const clock = s => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`;
  for (const f of found) console.log(`${f.ok ? 'ok     ' : 'MISSING'} ${f.id.padEnd(14)} ${clock(Math.max(0, f.from ?? 0))} ${f.label}${f.ok ? '' : ` (seen ${f.held} s)`}`);
  let missing = found.filter(f => !f.ok);
  // every subtitle fits the frame; every sentence of a line is told over one scene (always checked)
  const wide = (await page.evaluate(() => window.pilot.checkSubtitles?.() ?? [])).filter(w => inRange(w.id));
  for (const w of wide) console.log(`WIDE    ${w.id.padEnd(14)} ${clock(w.start)} subtitle ${w.width} px > ${w.room}: split the line or give it parts  "${w.text.slice(0, 70)}"`);
  const drift = (await page.evaluate(async () => (await import('/src/cinema/cineStory.js')).sentenceScenes({ lines: window.pilot.story.lines, shots: window.pilot.shots() }))).filter(d => inRange(d.id));
  for (const d of drift) console.log(`SPLIT   ${d.id.padEnd(14)} ${clock(d.from)} "${d.sentence.slice(0, 60)}" told over ${d.scenes.map(([s, n]) => `${s} ${n} s`).join(', ')}: one sentence, one picture`);
  // a line that states an action (a strike, a chase, a shot, a ride) is checked only if it carries a claim
  const loose = (await page.evaluate(async () => (await import('/src/cinema/cineStory.js')).unclaimedActions({ lines: window.pilot.story.lines, claims: window.pilot.claims?.() ?? {}, waived: window.pilot.unstaged?.() ?? {} }))).filter(u => inRange(u.id));
  for (const u of loose) console.log(`UNCLAIMED ${u.id.padEnd(12)} ${clock(u.start)} "${u.words}" is an action with no claim: declare what must be on screen (contact, running, the shot), or waive it with the reason it is not shown`);
  // every arrow: leaves the string at its release, after the setup line, with the target on screen; flies at a bow's speed;
  // lands on its cue; the archer at anchor when it goes (film/guides/ARCHERY.md)
  const arrows = (await page.evaluate(() => window.pilot.checkArchery?.() ?? [])).filter(a => a.release >= from && a.release < to);
  for (const a of arrows) for (const p of a.problems) console.log(`ARROW   ${a.label.padEnd(14)} ${clock(a.release)} ${p}`);
  const arrowProblems = arrows.flatMap(a => a.problems.map(p => ({ id: a.label, p })));
  for (const a of arrows) if (!a.problems.length) console.log(`ok      arrow ${a.label} released ${clock(a.release)}, ${a.flight.toFixed(2)} s for ${a.distance.toFixed(1)} m (${(a.distance / a.flight).toFixed(0)} m/s), hit ${clock(a.impact)} on its cue`);
  // every horse a viewer sees is the game's horse (src/horseModel.js through cineHorse.js), never a hand-built one
  const horses = await page.evaluate(() => window.pilot.checkHorses?.() ?? []);
  for (const h of horses) console.log(`HORSE   ${h.name.padEnd(14)} ${h.why}`);
  missing = [...missing, ...wide, ...drift, ...loose, ...arrowProblems, ...horses];
  const still = arg('still');
  if (still) {
    const limit = still === true ? 3 : Number(still), lines = (await page.evaluate(only => window.pilot.stillness({ only }), only)).filter(l => inRange(l.id));
    const bad = lines.filter(l => l.still >= limit);
    for (const l of bad) console.log(`STILL   ${l.id.padEnd(14)} ${clock(l.from)} ${l.still.toFixed(1)} s of ${(l.end - l.start).toFixed(1)} s still (${l.onScreen} on screen, motion ${l.motion}/s) ${l.zh.slice(0, 40)}`);
    console.log(bad.length ? `${bad.length} line(s) told over a still picture for ${limit} s or more` : `clean: no line has ${limit} s of stillness`);
    if (process.argv.includes('--json')) await writeFile(outputDir(path.join(film, 'stillness.json')), JSON.stringify(lines, null, 1));
    missing = [...missing, ...bad];
  }
  const unseen = found.filter(f => !f.ok).length;
  console.log(unseen ? `${unseen} claim(s) not on screen` : `all ${found.length} claims are on screen`);
  console.log(missing.length ? `${missing.length} problem(s)` : 'clean');
  if (wide.length) console.log(`${wide.length} subtitle(s) wider than the frame`);
  if (drift.length) console.log(`${drift.length} sentence(s) told over two scenes`);
  // only a run with --still clears a render: the still lines are the commonest gap between text and picture
  if (still) await recordCheck(page_, 'story', { from, to, problems: missing.length });
  if (sheets) {
    const out = arg('out') ?? outputDir(path.join(film, 'story-sheets'));
    await mkdir(out, { recursive: true });
    const ids = sheets === true ? undefined : sheets.split(',');
    const list = await page.evaluate(ids => window.pilot.storySheets({ ids }), ids);
    for (const s of list) await writeFile(path.join(out, `${String(Math.round(s.start)).padStart(4, '0')}-${s.id}.jpg`), Buffer.from(s.jpeg, 'base64'));
    console.log(`${list.length} line sheet(s) in ${out}`);
  }
  if (errors.length) console.error(errors.join('\n'));
  process.exitCode = missing.length ? 1 : 0;
} finally { await browser?.close(); await server.close(); }
