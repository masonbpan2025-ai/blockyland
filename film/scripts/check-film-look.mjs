// The look of every shot, measured (film/guides/CINEMATIC_LOOK.md; src/cinema/cineLook.js, cineLookMetrics.js).
// Each shot is drawn with the cinematic renderer at two moments and its frame read back:
//   dark / washed   the frame's mean brightness outside 0.16-0.66 (the reference's frames: 0.21 night to 0.60 fire)
//   flat            less than 0.24 between the 5% and 95% brightness points (nothing but fog)
//   crushed / burnt more than 12% of the frame under 0.04, or more than 6% over 0.97
//   grey / one-note colourfulness under 0.12, or under 18% of the colour on the lesser side of warm and cool
//   narrow          the colour sits in fewer than 4 of the 12 hue bands (the reference: 4 to 8)
//   face-dark       the face that looks at the lens darker than 0.28 by day or 0.10 at night; face-black: part of it black
//   merges          the subject within 0.10 of the brightness of what is behind it AND within ΔE 18 of its colour
//                   (the face against the ring of background round the head; in a wide shot the figures against the
//                   band round them)
//   no-rim          the rim adds less than 0.15 (0.08 in a wide shot) on the subject's outline, or on under 8% of it:
//                   the frame is drawn a second time without the rim and the two compared (a shot the rig does not
//                   light adds 0). Not asked of a subject that stands 0.3 or more off what surrounds it (reference
//                   shots 17 and 24 have no rim)
//   rim-floods      of what the rim adds on the outline, over 40% is still there 15% of a head further in: it lights the
//                   plane, not the edge (the reference: a band 8-9% of the head wide; column `sprd`)
//   flat-face       the two cheeks of the face are within 1.1 of each other (the reference: 1.1-1.4 and 1.3-2.0); in a
//                   close shot the face's paint is divided out first with a third frame under flat light (a beard on one
//                   cheek); judged under every look but a night
//   face-hot        the lit cheek over 0.55 (140 of 255; the reference: 0.44-0.51 under three lights; column `lit`)
//   face-flash      under a backlit look the face is brighter than what is behind it: it is lit from the lens
//   skin-grey / face-blue   the face's saturation under 0.4 (every look but a night), or its colour between 170 and 265 degrees
//   night-bright    a night look whose frame median is over 0.17 (the reference: 0.155)
//   no-silhouette   a look that says its figures stand against a light, and they are brighter than its share of it
//                   (0.35 at night and in fog; the reference by this measure: 0.19 and 0.28)
//   figure-black    half of such a figure is under 0.04: a hole, not a dark shape (the reference: 0.07-0.10)
//   burnt-subject   more than 2% of the subject is burnt to white (a rim or key too hot for pale armour)
//   no-depth        a close shot whose subject is under 4.5 times as sharp as its background (the reference: 5.5, 9.3)
//   bg-rough        a close shot whose far background is rougher than 0.0045 at the scale of a few pixels (column
//                   `rough`; the reference's blurred background: 0.003): grain, a dither, a blur made of a few copies
//   shadow-teeth    the edge of the key's shadow on the face is ragged (column `teeth`: the pixels a majority filter
//                   flips for each pixel of the shadow's outline, over 0.25; a clean edge is under 0.1)
//   unmotivated-rim a rim of light on the outline under a look whose edge needs a source behind the subject (blueNight,
//                   backlitFire, duskSmoke; natural draws none without one), in a shot that declares no source to the side
//                   of the subject or behind it (look: { ..., sources: [lamp] }): a glow with nothing to give it
// The last two are the faults of a frame drawn with one render. An export's sixteen renders average them away, so they
// are looked for in the picture a viewer of a Theater bundle sees: --theater (or --theater=ultra) draws every shot as
// Theater Mode's Cinema (or Ultra) preset does, one render a frame, instead of as the export.
// The numbers of the limits are the reference's (outputs/references/pillager-invasion), in cineLookMetrics.js LOOK_LIMITS.
//   node film/scripts/heavy.mjs node film/scripts/check-film-look.mjs <page.html> [--from=s --to=s] [--samples=16] [--theater[=cinema|ultra]] [--json=out.json] [--stills=dir] [--query=a=b&c=d]
// --query adds to the page's query: --query=look=off draws a film built on cineLook.js without its looks (every shot
// lit by the film's own light()), which is how the check is shown to fail on flat light.
// The page provides window.pilot.lookProbe(t) (cineLook.js createLookProbe) and pilot.shotList() -> [{ name, at, end,
// look, lookCheck }]. A shot with lookCheck: false (a "before" example, a deliberate black-out) is measured and printed
// but not counted. Says `clean` when every counted shot holds up.
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import { writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { clipQuery } from './clipQuery.mjs'; // --clip: set up only the stretch this check sweeps (film/BUILDER_CRITIC.md, speed-up 1)

const args = Object.fromEntries(process.argv.slice(3).map(a => a.replace(/^--/, '')).map(a => { const i = a.indexOf('='); return i < 0 ? [a, true] : [a.slice(0, i), a.slice(i + 1)]; }));
const page_ = process.argv[2];
if (!page_ || page_.startsWith('--')) throw new Error('usage: node film/scripts/check-film-look.mjs <page.html> [--from=s --to=s] [--samples=16] [--json=file] [--stills=dir]');
const from = args.from !== undefined ? +args.from : 0, to = args.to !== undefined ? +args.to : Infinity, samples = +(args.samples ?? 16); // the export's samples: the picture that is shipped
const theater = args.theater ? (args.theater === true ? 'cinema' : args.theater) : null; // or the picture a Theater bundle plays (a paused frame is not refined while it is measured)
const server = await createServer({ configFile: false, root: path.resolve('.'), cacheDir: 'node_modules/.vite-cinema-probe', optimizeDeps: { entries: [page_], include: ['three'], noDiscovery: true }, logLevel: 'error', server: { host: '127.0.0.1', port: 0, hmr: false, watch: { ignored: ['**/outputs/**'] } } });
let browser, rows = [];
try {
  await server.listen();
  browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1360, height: 960 } });
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?${clipQuery()}${theater ? `theater&quality=${theater}&refine=off` : `export&samples=${samples}`}${args.query ? '&' + args.query : ''}`, { waitUntil: 'commit', timeout: 300000 });
  await page.waitForFunction(() => window.pilot?.ready && window.pilot?.renderFrame, null, { timeout: 600000 }).catch(e => { console.error(errors.join('\n')); throw e; });
  if (!(await page.evaluate(() => !!window.pilot.lookProbe))) throw new Error(`${page_} has no window.pilot.lookProbe(t): add createLookProbe from src/cinema/cineLook.js`);
  const shots = await page.evaluate(() => (window.pilot.shotList ? window.pilot.shotList() : window.pilot.shots()));
  if (args.stills) mkdirSync(args.stills, { recursive: true });
  for (const sh of shots) {
    const a = Math.max(from, sh.at), b = Math.min(to, sh.end); if (b <= a) continue;
    for (const k of [.35, .8]) {
      const t = +(a + (b - a) * k).toFixed(2);
      const m = await page.evaluate(t => window.pilot.lookProbe(t), t);
      rows.push({ shot: sh.name, at: sh.at, counted: sh.lookCheck !== false, ...m });
      if (args.stills) writeFileSync(path.join(args.stills, `t${String(t).replace('.', '_')}.png`), Buffer.from(await page.evaluate(t => window.pilot.poster ? window.pilot.poster(t) : (window.pilot.renderFrame(t), document.querySelector('canvas.th-webgl').toDataURL('image/png').split(',')[1]), t), 'base64'));
    }
  }
  if (errors.length) console.log('page errors:\n' + errors.slice(0, 5).join('\n'));
} finally { await browser?.close(); await server.close(); }

const f2 = v => v == null ? '  - ' : (+v).toFixed(2).padStart(5);
let problems = 0;
if (theater) console.log(`as Theater Mode's ${theater} preset plays it (one render a frame${theater === 'ultra' ? ', two in Ultra' : ''})`);
console.log('     t  shot                                   look            size    mean   p50 black  colr warm/cool hues   face  sat   lit cheeks behind  fig/bg  rim+ share  sprd focus  rough teeth');
for (const r of rows) {
  const sep = r.face?.n && r.behind?.n ? r.face.mean - r.behind.mean : r.subject?.n && r.around?.n ? r.subject.mean - r.around.mean : null;
  const focus = r.sharp?.background > 0 ? r.sharp.subject / r.sharp.background : null;
  console.log(`${r.t.toFixed(2).padStart(6)}  ${r.shot.slice(0, 38).padEnd(38)} ${(r.look ?? '(none)').padEnd(15)} ${r.size.padEnd(6)} ${f2(r.frame.mean)} ${f2(r.frame.p50)} ${f2(r.frame.black)} ${f2(r.frame.colourfulness)} ${f2(r.frame.warm)}/${f2(r.frame.cool).trim().padEnd(5)} ${String(r.frame.hues).padStart(3)}  ${f2(r.face?.n ? r.face.mean : null)} ${f2(r.face?.n ? r.face.saturation : null)} ${f2(r.cheeks?.lit)} ${f2(r.cheeks?.ratio)} ${f2(r.face?.n ? r.behind?.mean : r.around?.mean)} ${f2(r.subject?.n && r.around?.mean ? r.subject.mean / r.around.mean : null)} ${f2(r.rimLight?.gain)} ${f2(r.rimLight?.share)} ${f2(r.rimLight?.spread)} ${f2(focus)} ${r.rough == null ? '   -  ' : (+r.rough).toFixed(4)} ${f2(r.teeth?.outline >= 60 ? r.teeth.value : null)}`);
  for (const p of r.problems ?? []) {
    console.log(`        ${r.counted ? 'PROBLEM' : '(not counted: the shot says lookCheck: false)'} ${p.kind}: ${p.why} (${(+p.value).toFixed(2)} against ${p.limit})`);
    if (r.counted) problems++;
  }
}
if (args.json) writeFileSync(args.json, JSON.stringify(rows, null, 1));
console.log(problems ? `${problems} problem(s) in the look` : 'clean: every shot is exposed, coloured, separated, rimmed and focused within the reference’s range');
process.exit(problems ? 1 : 0);
