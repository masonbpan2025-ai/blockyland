// A skill test's Theater bundle drawn at a fixed frame rate (30 by default) into a folder of frames, a contact sheet
// for each chapter and an index (NOTES.md): the library builders and critics hold a film against, so a skill is used
// as its own test uses it (the user, 2026-11-28: "create 30fps sample for all skills in film\guides\tests\ ... and ask
// critic to look at them carefully and judge whether the movie actually used those skills as much as possible").
//   node film/scripts/heavy.mjs node film/scripts/theater-samples.mjs <bundleDir> <outDir> --name=ARCHERY
//        [--fps=30] [--width=1280] [--jpeg=80] [--quality=cinema] [--redraw] [--from=s] [--to=s]
// --from and --to draw one stretch of the film only (an act that was added or changed); the sheets of the chapters
// that stretch does not cover whole are left as they are.
// Frames are <outDir>/frames30/t<milliseconds>.jpg (the Theater's own picture: labels, subtitles and controls as the
// user sees them), sheets <outDir>/sheets/<nn>-<chapter>.jpg (12 frames spread over each chapter), and
// <outDir>/NOTES.md (NOTES.generated.md where NOTES.md is a pointer to notes moved into git), and <outDir>/shots.json (the shot each drawn frame belongs to, for film/scripts/shot-sheets.mjs).
// It resumes: a frame already on disk is not drawn again. --redraw draws every frame again over the one on disk: use
// it after the test's bundle is rebuilt (nothing has to be deleted first). It prints a line every 100 frames.
import { chromium } from '@playwright/test';
import { spawn, spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync, existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { takeSlot } from "./job-slots.mjs"; // machine-wide job slots (the user, 2026-12-19: queue jobs so the machine is not overloaded)

const args = process.argv.slice(2);
const [bundle, outDir] = args.filter(a => !a.startsWith('--'));
const opt = (k, d) => args.find(a => a.startsWith(`--${k}=`))?.slice(k.length + 3) ?? d;
if (!bundle || !outDir) { console.error('usage: theater-samples.mjs <bundleDir> <outDir> --name=<NAME> [--fps=30]'); process.exit(2); }
const NAME = opt('name', path.basename(path.dirname(path.resolve(bundle))));
const FPS = +opt('fps', 30), W = +opt('width', 1280), H = Math.round(W * 9 / 16), JPEG = +opt('jpeg', 80);
const QUALITY = opt('quality', 'cinema'), REDRAW = args.includes('--redraw');
const dir = path.resolve(bundle), out = path.resolve(outDir), frames = path.join(out, `frames${FPS}`), sheets = path.join(out, 'sheets');
mkdirSync(frames, { recursive: true }); mkdirSync(sheets, { recursive: true });
const stamp = () => new Date().toTimeString().slice(0, 8);
const fileOf = t => path.join(frames, `t${String(Math.round(t * 1000)).padStart(6, '0')}.jpg`);

await takeSlot('page', `theater-samples ${NAME} ${FPS} fps ${path.relative(process.cwd(), out)}`);
const srv = spawn(process.execPath, [path.join(dir, 'serve.mjs'), '--no-open'], { cwd: dir });
const url = await new Promise((res, rej) => {
  srv.stdout.on('data', d => { const m = String(d).match(/http:\/\/127\.0\.0\.1:\d+\//); if (m) res(m[0]); });
  setTimeout(() => rej(new Error('serve.mjs did not start')), 30000);
});
const browser = await chromium.launch({ channel: 'msedge', headless: true });
let info;
try {
  let page;
  // (2026-12-20: a page that lost `window.pilot` mid-run ("reading 'theater'", clip 21 at 51.2 s: the page reloaded or crashed, not the clip) is opened again and the frame drawn again, up to three times, instead of ending the drawing)
  const openPage = async () => { page = await browser.newPage({ viewport: { width: W, height: H } }); page.on('pageerror', e => console.log('PAGEERROR', e.message));
    await page.goto(url, { timeout: 600000 }); await page.waitForFunction(() => window.pilot?.theater, null, { timeout: 600000 }); };
  await openPage();
  info = await page.evaluate(q => {
    const th = window.pilot.theater; th.setQuality(q);
    return { m: th.getMetrics(), chapters: (th.chapters ?? []).map(c => ({ t: c.t, title: c.title })) };
  }, QUALITY);
  await page.addStyleTag({ content: '.th-splash{display:none!important}' });
  const from0 = info.m.clipFrom ?? 0, to0 = info.m.clipTo ?? info.chapters.at(-1)?.t ?? 0;
  const from = Math.max(from0, +opt('from', from0)), to = Math.min(to0, +opt('to', to0));
  const n = Math.floor((to - from) * FPS) + 1;
  console.log(`[${stamp()}] ${NAME}: ${url} ready; ${from}-${to} s, ${n} frames at ${FPS} fps, ${W}x${H}, ${info.chapters.length} chapters`);
  let drawn = 0;
  const t0 = Date.now();
  // The shot each frame belongs to (renderFrame says which), kept in <outDir>/shots.json for per-shot contact sheets.
  const shotsFile = path.join(out, 'shots.json');
  const shotOf = existsSync(shotsFile) ? JSON.parse(readFileSync(shotsFile, 'utf8')) : {};
  for (let i = 0; i < n; i++) {
    const t = +(from + i / FPS).toFixed(4);
    if (!REDRAW && existsSync(fileOf(t))) continue;
    let r;
    for (let tries = 0; ; tries++) {
      try { r = await page.evaluate(t => { const th = window.pilot.theater; th.seek(t); return th.renderFrame(t); }, t); break; }
      catch (e) { if (tries >= 3) throw e; console.log(`[${stamp()}] ${NAME}: ${String(e.message).slice(0, 90)} at ${t} s; opening the page again (try ${tries + 1})`);
        try { await page.close(); } catch { /* gone already */ } await openPage(); await page.evaluate(q => window.pilot.theater.setQuality(q), QUALITY); await page.addStyleTag({ content: '.th-splash{display:none!important}' }); }
    }
    if (r?.shot != null) shotOf[path.basename(fileOf(t))] = { t, shot: r.shot, scene: r.scene ?? null };
    await page.waitForTimeout(40);
    writeFileSync(fileOf(t), await page.screenshot({ type: 'jpeg', quality: JPEG }));
    if (++drawn % 100 === 0) console.log(`[${stamp()}] ${NAME}: ${i + 1}/${n} (${((Date.now() - t0) / drawn).toFixed(0)} ms a frame)`);
  }
  writeFileSync(shotsFile, JSON.stringify(shotOf));
  info.from = from; info.to = to; info.n = n;
  console.log(`[${stamp()}] ${NAME}: frames done (${drawn} drawn now, ${n} in all) in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
} finally { await browser.close(); srv.kill(); }

// One sheet a chapter: 12 frames spread over it, 4 by 3, each labelled with its time.
const chapters = info.chapters.length ? info.chapters : [{ t: info.from, title: NAME }];
const rows = [];
chapters.forEach((c, k) => {
  const a = c.t, b = k + 1 < chapters.length ? chapters[k + 1].t : info.to;
  const picks = Array.from({ length: 12 }, (_, j) => +(a + (b - a) * (j + 0.5) / 12).toFixed(4))
    .map(t => +(Math.round(t * FPS) / FPS).toFixed(4)).filter(t => existsSync(fileOf(t)));
  const slug = `${String(k + 1).padStart(2, '0')}-${String(c.title).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40)}`;
  if (picks.length === 12) {
    const inputs = picks.flatMap(t => ['-i', fileOf(t)]);
    const scaled = picks.map((t, j) => `[${j}:v]scale=480:-1,drawtext=text='${t.toFixed(2)} s':x=6:y=6:fontsize=22:fontcolor=yellow:box=1:boxcolor=black@0.6[v${j}]`).join(';');
    const layout = Array.from({ length: 12 }, (_, j) => `${(j % 4) * 480}_${Math.floor(j / 4) * 270}`).join('|');
    const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'fatal', ...inputs, '-filter_complex',
      `${scaled};${picks.map((_, j) => `[v${j}]`).join('')}xstack=inputs=12:layout=${layout}`, '-q:v', '4', path.join(sheets, `${slug}.jpg`)]);
    if (r.status !== 0) console.log(`sheet ${slug} failed: ${String(r.stderr).slice(0, 200)}`);
  }
  rows.push(`| ${a.toFixed(2)}-${b.toFixed(2)} | ${c.title} | \`sheets/${slug}.jpg\` |`);
});

const camel = NAME.toLowerCase().replace(/_([a-z])/g, (_, c) => c.toUpperCase());
// A skill test's hand-written notes live in git, film/references/skill-tests/<NAME>/NOTES.md (film/README.md, "Where
// files live"); the NOTES.md left here points to them. A redraw then writes its chapter index beside it, never over it.
const kept = existsSync(path.join(out, 'NOTES.md')) && /^# Moved\b/.test(readFileSync(path.join(out, 'NOTES.md'), 'utf8'));
const notesFile = kept ? 'NOTES.generated.md' : 'NOTES.md';
writeFileSync(path.join(out, notesFile), `# ${NAME}: the skill test at ${FPS} frames a second

The closed skill's own test, as the user reviewed it, drawn from its Theater bundle (\`${path.relative(process.cwd(), dir).split(path.sep).join('/')}\`)
on ${new Date().toISOString().slice(0, 10)}: ${info.n} frames at ${FPS} fps, ${W}x${H}, \`${QUALITY}\` quality, the Theater's own picture with its
act labels. **It is the standard of what this skill looks like used well** (\`film/guides/SKILL_BUILDER_CRITIC.md\`
section 7, \`film/BUILDER_CRITIC.md\` section 1): a builder uses every act below that its film has a place for, the
way the test's code calls it; a critic holds the film's frames beside these.

- Frames: \`frames${FPS}/t<milliseconds>.jpg\` (t001000.jpg is 1.000 s). For a moving moment, read every frame.
- The guide: \`film/guides/${NAME}.md\` ("Known limits" first). The test's code, where each act's calls are:
  \`src/cinema/skillTests/${camel}Story.js\` (the acts, their labels and times), \`${camel}Film.js\`, \`${camel}Moves.js\` (where it exists).
- Redrawn whenever the test's bundle is rebuilt: \`node film/scripts/theater-samples.mjs <bundle> <this folder> --name=${NAME} --redraw\` (a detached job).

## The chapters (Theater times, seconds)

| Time | Chapter | Sheet (12 frames across it) |
| --- | --- | --- |
${rows.join('\n')}
`);
console.log(`[${stamp()}] ${NAME}: sheets and ${notesFile} written to ${out}${kept ? ' (the hand-written notes are in film/references/; update their chapter times from it)' : ''}`);
