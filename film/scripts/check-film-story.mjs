// Does the picture show what the words say? (film/guides/STORY_CONSISTENCY.md)
//   node film/scripts/check-film-story.mjs iron-door.html               the film's claims (window.pilot.checkStory), every
//        subtitle inside the frame (WIDE), every sentence of a line told over one scene (SPLIT)
//   node film/scripts/check-film-story.mjs iron-door.html --still[=3]   also: the lines told over a still picture (no one on
//        screen moving more than breathing and glances for that many seconds or more; default 3)
//   node film/scripts/check-film-story.mjs iron-door.html --sheets[=id,id] [--out=dir]
//        also one sheet per line (stills at its start, middle and end, with its words), to read text against picture
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { outputDir } from '../../scripts/outputDirs.mjs';

const page_ = process.argv[2];
if (!page_) throw new Error('usage: node film/scripts/check-film-story.mjs <page.html> [--sheets[=ids]] [--out=dir]');
const arg = name => { const a = process.argv.find(a => a === `--${name}` || a.startsWith(`--${name}=`)); return a === undefined ? undefined : a.includes('=') ? a.split('=')[1] : true; };
const sheets = arg('sheets'), film = path.basename(page_, '.html');
const server = await createServer({ configFile: false, root: path.resolve('.'), cacheDir: 'node_modules/.vite-film-keyframes', optimizeDeps: { entries: [page_], include: ['three'], noDiscovery: true }, logLevel: 'warn', server: { host: '127.0.0.1', port: 3017, hmr: false, watch: { ignored: ['**/outputs/**'] } } });
let browser;
try {
  await server.listen();
  browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1360, height: 960 } });
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&samples=1`, { waitUntil: 'commit', timeout: 300000 });
  await page.waitForFunction(() => window.pilot?.checkStory, null, { timeout: 600000 }).catch(e => { console.error(errors.join('\n')); throw e; });
  const found = await page.evaluate(() => window.pilot.checkStory());
  const clock = s => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`;
  for (const f of found) console.log(`${f.ok ? 'ok     ' : 'MISSING'} ${f.id.padEnd(14)} ${clock(Math.max(0, f.from ?? 0))} ${f.label}${f.ok ? '' : ` (seen ${f.held} s)`}`);
  let missing = found.filter(f => !f.ok);
  // every subtitle fits the frame; every sentence of a line is told over one scene (always checked)
  const wide = await page.evaluate(() => window.pilot.checkSubtitles?.() ?? []);
  for (const w of wide) console.log(`WIDE    ${w.id.padEnd(14)} ${clock(w.start)} subtitle ${w.width} px > ${w.room}: split the line or give it parts  "${w.text.slice(0, 70)}"`);
  const drift = await page.evaluate(async () => (await import('/src/cinema/cineStory.js')).sentenceScenes({ lines: window.pilot.story.lines, shots: window.pilot.shots() }));
  for (const d of drift) console.log(`SPLIT   ${d.id.padEnd(14)} ${clock(d.from)} "${d.sentence.slice(0, 60)}" told over ${d.scenes.map(([s, n]) => `${s} ${n} s`).join(', ')}: one sentence, one picture`);
  missing = [...missing, ...wide, ...drift];
  const still = arg('still');
  if (still) {
    const limit = still === true ? 3 : Number(still), lines = await page.evaluate(() => window.pilot.stillness());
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
