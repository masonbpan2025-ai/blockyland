#!/usr/bin/env node
// The scene menu's contact sheets (film/guides/SCENE_MENU.md): one labelled frame per shot of a skill test, drawn from its
// Theater bundle, so a builder, a critic and the user SEE every reusable scene the tests already make (the user,
// 2026-12-14: "use the scenes in the skill tests as much as possible").
//
// Two phases. The page phase is a page job (start it detached, with a log: AGENTS.md):
//   node film/scripts/scene-menu.mjs <bundle-dir> <out-dir> --name=ARCHERY [--frac=.25,.5,.75] [--times=12.3,14.5]
//        [--width=960] [--quality=cinema] [--redraw]
//   It opens the bundle as the scout does (its own serve.mjs, Theater Mode, the page's alert or errors said at once),
//   clears the test's long act labels and the Theater's chrome, reads the shot list (pilot.shots(); the chapters when
//   the page has one shot or none) into <out-dir>/shots.json, and draws each shot at the fractions of its length given by
//   --frac (and any --times) into <out-dir>/frames/t<ms>.jpg, which film/scripts/beat-sheet.mjs reads. A frame on disk
//   is not drawn again unless --redraw.
// The compose phase needs no browser (ffmpeg only), so it is run as often as a pick or a caption changes:
//   node film/scripts/scene-menu.mjs --compose <out-dir> --name=ARCHERY [--sheet=<file.jpg>]
//   It reads the test's entry in film/references/skill-tests/menu/menu.json: { title, story, scenes: [[S, from, to]],
//   cap: { key: caption }, pick: { key: fraction or "t=<s>" }, skip: [key] }, where a key is the shot's CUT id (the
//   story module's CUT, matched by its start) or "#<n>" (its number, from 1). Each tile is labelled
//   "<NAME> <S> · <act> <id>" with the shot's start, and a 3-6 word caption (cap[key], else the shot's name, cut short).
//   The sheet goes to film/references/skill-tests/menu/<NAME>.jpg, 4 tiles a row, under 2 MB.
import { chromium } from '@playwright/test';
import { spawn, spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const MENU = path.join(ROOT, 'film', 'references', 'skill-tests', 'menu');
const args = process.argv.slice(2), opt = (k, d) => args.find(a => a.startsWith(`--${k}=`))?.slice(k.length + 3) ?? d;
const pos = args.filter(a => !a.startsWith('--'));
const NAME = opt('name');
const stamp = () => new Date().toTimeString().slice(0, 8);
const fileOf = (dir, t) => path.join(dir, `t${String(Math.round(t * 1000)).padStart(6, '0')}.jpg`);
if (!NAME) { console.error('usage: scene-menu.mjs <bundle> <out> --name=<NAME> | --compose <out> --name=<NAME>'); process.exit(2); }

if (args.includes('--compose')) await compose(path.resolve(pos[0]));
else await draw(path.resolve(pos[0]), path.resolve(pos[1]));

// ---- the page phase
async function draw(bundle, out) {
  if (!existsSync(path.join(bundle, 'serve.mjs'))) { console.error(`${bundle} has no serve.mjs`); process.exit(2); }
  const W = +opt('width', 960), H = Math.round(W * 9 / 16), Q = opt('quality', 'cinema'), REDRAW = args.includes('--redraw');
  const FRAC = opt('frac', '.25,.5,.75').split(',').map(Number), EXTRA = opt('times', '').split(',').filter(Boolean).map(Number);
  const frames = path.join(out, 'frames'); mkdirSync(frames, { recursive: true });
  const t0 = Date.now(), secs = () => ((Date.now() - t0) / 1000).toFixed(0);
  const srv = spawn(process.execPath, [path.join(bundle, 'serve.mjs'), '--no-open'], { cwd: bundle });
  let browser, code = 2;
  try {
    const url = await new Promise((res, rej) => {
      const timer = setTimeout(() => rej(new Error('serve.mjs did not start')), 30000);
      srv.stdout.on('data', d => { const m = String(d).match(/http:\/\/127\.0\.0\.1:\d+\//); if (m) { clearTimeout(timer); res(m[0]); } });
    });
    browser = await chromium.launch({ channel: 'msedge', headless: true });
    const page = await browser.newPage({ viewport: { width: W, height: H } });
    const errors = []; page.on('pageerror', e => errors.push(e.message));
    // a load the browser aborts (net::ERR_ABORTED, seen once on the horse-archery test) is tried twice more
    for (let k = 0; ; k++) {
      try { await page.goto(`${url}?quality=${Q}&refine=off`, { timeout: 600000 }); break; }
      catch (e) { if (k >= 2 || !/ERR_ABORTED/.test(e.message)) throw e; console.log(`[${stamp()}] ${NAME}: load aborted, again`); await page.waitForTimeout(3000); }
    }
    for (let errorAt = 0; ;) {                                   // ready, or the failure said at once (as scout-shots.mjs)
      const s = await page.evaluate(() => window.pilot?.theater && window.pilot?.shots ? 'ready'
        : document.querySelector('[role=alert]')?.textContent?.trim() || null).catch(() => null);
      if (s === 'ready') break;
      if (s) throw new Error(`the test did not start; the page says: ${s.slice(0, 400)}`);
      if (errors.length && !errorAt) errorAt = Date.now();
      if (errorAt && Date.now() - errorAt > 20000) throw new Error(`the test did not start; its errors:\n${errors.join('\n')}`);
      if (Date.now() - t0 > 600000) throw new Error('the test did not start in 10 minutes');
      await page.waitForTimeout(500);
    }
    const loaded = secs();
    const info = await page.evaluate(q => {
      const P = window.pilot, th = P.theater; th.setQuality(q); const m = th.getMetrics();
      if (P.story) P.story.labels = [];                          // the test's act labels: long text over the action
      return { shots: P.shots(), chapters: (th.chapters ?? []).map(c => ({ t: c.t, title: c.title })), duration: P.story?.duration,
        fps: P.fps ?? P.story?.fps ?? 30, from: m.clipFrom ?? 0, to: m.clipTo ?? P.story?.duration };
    }, Q);
    await page.addStyleTag({ content: '.th-splash,.th-big-play,.th-hud,.th-subs,.th-fps,.th-skill-hud,.th-orbit-pill,.th-chapter,.th-brand,.th-ep{display:none!important}' });
    let shots = info.shots.map((s, i) => ({ n: i + 1, at: s.at, end: s.end ?? info.shots[i + 1]?.at ?? info.to, name: s.name ?? '', scene: s.scene ?? null }));
    if (shots.length < 2 && info.chapters.length > 1) shots = info.chapters.map((c, i) => ({ n: i + 1, at: c.t, end: info.chapters[i + 1]?.t ?? info.to, name: c.title, scene: 'chapter' }));
    shots = shots.filter(s => s.end > info.from && s.at < info.to);
    const F = 1 / info.fps, snap = t => +(Math.round(t * info.fps) / info.fps).toFixed(4);
    for (const s of shots) s.times = FRAC.map(f => snap(Math.min(Math.max(s.at + f * (s.end - s.at), s.at + F), s.end - F)));
    writeFileSync(path.join(out, 'shots.json'), JSON.stringify({ bundle: path.relative(ROOT, bundle).split(path.sep).join('/'), stamp: existsSync(path.join(bundle, 'build-stamp.txt')) ? readFileSync(path.join(bundle, 'build-stamp.txt'), 'utf8').trim() : null, fps: info.fps, from: info.from, to: info.to, shots }, null, 1));
    console.log(`[${stamp()}] ${NAME}: ready after ${loaded} s; ${shots.length} shots, ${info.from}-${info.to} s, ${Q}, ${W}x${H}`);
    const todo = [...shots.flatMap(s => s.times), ...EXTRA.map(snap)];
    let drawn = 0; const t1 = Date.now();
    for (const [k, t] of todo.entries()) {
      const f = fileOf(frames, t);
      if (!REDRAW && existsSync(f)) continue;
      await page.evaluate(t => { const th = window.pilot.theater; th.seek(t); th.renderFrame(t); }, t);
      await page.waitForTimeout(30);
      writeFileSync(f, await page.screenshot({ type: 'jpeg', quality: 84 }));
      if (++drawn % 25 === 0) console.log(`[${stamp()}] ${NAME}: ${k + 1}/${todo.length} (${((Date.now() - t1) / drawn).toFixed(0)} ms a frame)`);
    }
    console.log(`[${stamp()}] ${NAME}: frames done: ${drawn} drawn (${todo.length} in all) in ${((Date.now() - t1) / 1000).toFixed(0)} s; load ${loaded} s; job ${secs()} s${errors.length ? `; page errors: ${errors.slice(0, 3).join(' | ').slice(0, 300)}` : ''}`);
    code = 0;
  } catch (e) { console.log(`[${stamp()}] ${NAME}: FAILED ${String(e.message ?? e).slice(0, 800)}`); }
  finally { srv.kill(); await Promise.race([browser?.close().catch(() => {}), new Promise(r => setTimeout(r, 5000))]); }
  process.exit(code);
}

// ---- the compose phase (ffmpeg)
async function compose(out) {
  const menu = JSON.parse(readFileSync(path.join(MENU, 'menu.json'), 'utf8')), e = menu[NAME];
  if (!e) { console.error(`menu.json has no ${NAME}`); process.exit(2); }
  const S = JSON.parse(readFileSync(path.join(out, 'shots.json'), 'utf8')), frames = path.join(out, 'frames');
  let cut = [];
  if (e.story) { const m = await import(pathToFileURL(path.join(ROOT, 'src', 'cinema', 'skillTests', `${e.story}Story.js`)).href); cut = m.CUT ?? []; }
  const have = readdirSync(frames).filter(f => /^t\d+\.jpg$/.test(f)).map(f => +f.slice(1, -4) / 1000);
  const near = t => have.reduce((b, x) => Math.abs(x - t) < Math.abs(b - t) ? x : b, Infinity);
  const words = s => String(s).replace(/^[IVX]+[a-z]?\s*·\s*/, '').replace(/\s+/g, ' ').trim();
  const shorten = s => { const w = words(s); const head = w.split(/[:;,(—]/)[0].trim(); const pick = head.split(' ').length >= 2 ? head : w; const ws = pick.split(' '); return ws.length > 7 ? `${ws.slice(0, 6).join(' ')}…` : pick; };
  const tiles = [];
  for (const s of S.shots) {
    const c = cut.find(x => Math.abs(x.at - s.at) < .02), key = c?.id ?? `#${s.n}`;
    if ((e.skip ?? []).includes(key) || (e.only && !e.only.includes(key))) continue;
    // pick: a fraction of the shot, "t=<s>", or a list of them (a long one-shot shown in its parts; cap then a list too)
    const P = e.pick?.[key], list = Array.isArray(P) ? P : [P], caps = Array.isArray(e.cap?.[key]) ? e.cap[key] : [e.cap?.[key]];
    const actOf = (String(s.name).match(/^([IVX]+[a-z]?)\s*[:·]/) ?? [])[1];
    const what = c ? [c.act !== c.id && c.act, c.id ?? c.scene].filter(Boolean).join(' ') : [actOf, `shot ${s.n}`].filter(Boolean).join(' ');
    list.forEach((p, j) => {
      const t = typeof p === 'string' && p.startsWith('t=') ? +p.slice(2) : s.at + (p ?? .5) * (s.end - s.at);
      const when = list.length > 1 ? t : (s.at + s.end) / 2, sc = (e.scenes ?? []).find(([, a, b]) => when >= a - 1e-6 && when < b + 1e-6)?.[0];
      const id = [NAME, sc, '·', what].filter(Boolean).join(' ');
      tiles.push({ id, cap: caps[j] ?? caps[0] ?? shorten(c?.name ?? s.name), at: list.length > 1 ? t : s.at, file: fileOf(frames, near(t)) });
    });
  }
  const work = path.join(out, 'tiles'); rmSync(work, { recursive: true, force: true }); mkdirSync(work, { recursive: true });
  for (const f of ['arial.ttf', 'arialbd.ttf']) copyFileSync(path.join(process.env.WINDIR ?? 'C:/Windows', 'Fonts', f), path.join(work, f));
  const TW = 480, TH = 270, LH = 58, COLS = 4, rows = Math.ceil(tiles.length / COLS);
  const ff = (a, cwd = work) => { const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', ...a], { cwd }); if (r.status !== 0) throw new Error(String(r.stderr).slice(0, 400)); };
  const txt = (s, n) => s.replace(/'/g, '’').slice(0, n);
  // one ffmpeg call: each frame scaled and labelled, the tiles stacked 4 a row, the title above
  const chains = tiles.map((x, i) => {
    const k = String(i).padStart(3, '0');
    writeFileSync(path.join(work, `id${k}.txt`), txt(x.id, 44)); writeFileSync(path.join(work, `cap${k}.txt`), txt(x.cap, 52));
    writeFileSync(path.join(work, `at${k}.txt`), `${x.at.toFixed(2)} s`);
    return `[${i}:v]scale=${TW}:${TH},pad=${TW}:${TH + LH}:0:0:color=0x15171c,` +
      `drawtext=fontfile=arialbd.ttf:textfile=id${k}.txt:expansion=none:x=8:y=${TH + 6}:fontsize=19:fontcolor=0xffe45c,` +
      `drawtext=fontfile=arial.ttf:textfile=at${k}.txt:expansion=none:x=w-tw-8:y=${TH + 8}:fontsize=16:fontcolor=0xb0b8c8,` +
      `drawtext=fontfile=arial.ttf:textfile=cap${k}.txt:expansion=none:x=8:y=${TH + 32}:fontsize=19:fontcolor=white[v${i}]`;
  });
  const layout = tiles.map((_, i) => `${(i % COLS) * (TW + 4)}_${Math.floor(i / COLS) * (TH + LH + 4)}`).join('|');
  writeFileSync(path.join(work, 'title.txt'), txt(e.title ?? NAME, 160));
  const graph = `${chains.join(';')};${tiles.map((_, i) => `[v${i}]`).join('')}xstack=inputs=${tiles.length}:layout=${layout}:fill=0x0b0c0f,` +
    `pad=${COLS * (TW + 4) - 4}:${rows * (TH + LH + 4) - 4 + 46}:0:46:color=0x0b0c0f,drawtext=fontfile=arialbd.ttf:textfile=title.txt:expansion=none:x=10:y=12:fontsize=24:fontcolor=white`;
  writeFileSync(path.join(work, 'graph.txt'), graph);
  const sheet = path.resolve(opt('sheet', path.join(MENU, `${NAME}.jpg`)));
  for (const q of [4, 6, 9, 13]) {
    ff([...tiles.flatMap(x => ['-i', x.file]), '-/filter_complex', 'graph.txt', '-frames:v', '1', '-q:v', String(q), sheet]);
    if (statSync(sheet).size < 1.9e6) break;
  }
  console.log(`[${stamp()}] ${NAME}: ${tiles.length} tiles -> ${path.relative(ROOT, sheet)} (${(statSync(sheet).size / 1e6).toFixed(2)} MB)`);
}
