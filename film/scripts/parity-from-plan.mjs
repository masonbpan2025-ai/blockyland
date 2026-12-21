#!/usr/bin/env node
// Parity sheets for every copied shot of a clip, straight from its plan (the user, 2026-12-15: "further improve skill
// usage"; the lead's weak point that day: copies made loosely and caught only when a person looked at frames). Nobody
// wrote parity-sheets.mjs's pairs.json by hand, so the tool went unused: this one writes it from the plan's marks.
//
//   node film/scripts/parity-from-plan.mjs <clip page.html> <bundle dir> <ANNOTATED_STORY.md> [--out=<dir>] [--shots=a,b]
//        [--fracs=.12,.5,.88] [--kinds=copy] [--verdicts=<file.json>] [--no-wait] [--wait=900] [--redraw] [--list]
// (--list: print the copied shots, their times and the test scene each is compared with; no page, no sheet)
//
// 1. Reads the plan's marks as film/scripts/skill-share.mjs does (the newest row for each shot; timeline.js beside the
//    plan gives the shot list) and keeps the shots marked `copy of <TEST> <S-id>` (--kinds=copy,lens adds the lens-only
//    ones) whose scene the scene menu finds (film/references/skill-tests/menu/menu.json, the tests' CUT ids). A shot that
//    names several scenes is compared with its most specific move (a CUT key before an id, a move before a lens).
// 2. Takes the same fractions of the shot and of the scene (start, middle, end: --fracs): the test's frames from
//    outputs/references/skill-tests/<TEST>/frames30/ (or the menu's three frames a shot when a test has none), the
//    film's from the bundle by ONE detached page load: `node film/scripts/on-bundle.mjs <bundle> <this script> <page>
//    --take-frames=<request.json>`, its log <out>/film/frames.log (AGENTS.md: a job is a detached process with a log).
//    The page job takes each shot's times from the bundle's own pilot.shots() (by name), so a bundle built before a
//    timeline change is still read right (a shot the bundle does not have yet gets no frames and no sheet); it holds
//    the page only while it draws. A frame on disk drawn from the same build (build-stamp.txt, kept in drawn.json) is not
//    drawn again; a rebuilt bundle's are, and --redraw draws all. --no-wait starts the job and exits; run the same
//    command again when frames.log says FRAMES DONE (job.pid: a second run while it draws waits for it).
//    A shot named as one of the named test's moves (`rank` under `copy: ARCHERY S3`) is compared with that move.
// 3. Writes <out>/pairs.json, calls film/scripts/parity-sheets.mjs on it (one sheet per copied shot: the film's row over
//    the test's), and rewrites <out>/PARITY.md with the shot's and the scene's times and a "Falls short" column: the
//    line a person writes after looking at the sheet (--verdicts=<json>: { "<shot>": "<one line>" }); the lens, the
//    timing, the pose, missing detail, or "as good".
// Default out: outputs/<the bundle's film folder>/build-critic/<clipNN>/parity/.
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, openSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { clipShots, loadMenu, resolvePlan, sceneSpan } from './skill-share.mjs';

const SELF = fileURLToPath(import.meta.url);
const ROOT = path.resolve(path.dirname(SELF), '..', '..');
const args = process.argv.slice(2), opt = (k, d) => args.find(a => a.startsWith(`--${k}=`))?.slice(k.length + 3) ?? d;
const ms6 = t => String(Math.max(0, Math.round(t * 1000))).padStart(6, '0');

// --------------------------------------------------------------------------------------------- the pure part
/** The scene a copied shot is compared with: a CUT key before an id, a move before a lens, the shortest span. */
export function primaryRef(shot) {
  const cands = shot.refs.map((r, k) => ({ r, s: shot.spans?.[k] })).filter(x => x.s);
  if (!cands.length) return null;
  const lensOnly = t => t === 'CAMERA_SHOTS' || t === 'CINEMATIC_LOOK';
  cands.sort((a, b) => (lensOnly(a.r.test) - lensOnly(b.r.test)) || (!!b.r.key - !!a.r.key) || ((a.s.to - a.s.from) - (b.s.to - b.s.from)));
  return cands[0];
}

/** The frame file nearest a time among t<ms>.jpg names: { file, t }. */
export function nearestFrame(dir, t, list = null) {
  const names = list ?? (existsSync(dir) ? readdirSync(dir).filter(f => /^t\d+\.jpg$/.test(f)) : []);
  let best = null;
  for (const f of names) { const x = +f.slice(1, -4) / 1000; if (!best || Math.abs(x - t) < Math.abs(best.t - t)) best = { file: path.join(dir, f), t: x }; }
  return best;
}

/** A mark with a scene id and no move ("copy: ARCHERY S3") on a shot named as one of that test's moves (`rank`, inside
 *  S3): the move is the scene to compare with ({ ...ref, key, own: true }); any other ref is returned as it is. */
export function sharpen(shotName, ref, menu) {
  if (ref.key) return ref;
  const cut = menu?.tests?.[ref.test]?.cut ?? [];
  const c = cut.find(x => x.id === shotName);
  if (!c) return ref;
  const span = ref.ids.length ? sceneSpan(ref, menu) : null;
  if (span && (c.at < span.from - .05 || c.at > span.to + .05)) return ref;
  return { ...ref, key: c.id, own: true };
}

/** The shots to compare and their times: [{ shot, at, end, ref, span, film: [t], test: [t], others }]. */
export function pairsFor(planShots, { kinds = ['copy'], only = null, fracs = [.12, .5, .88] } = {}) {
  const out = [];
  for (const s of planShots) {
    if (!kinds.includes(s.kind) || (only && !only.includes(s.name)) || s.at == null || s.end == null) continue;
    const p = primaryRef(s);
    if (!p) continue;
    const film = fracs.map(f => +(s.at + f * (s.end - s.at)).toFixed(3));
    const test = fracs.map(f => +(p.s.from + f * (p.s.to - p.s.from)).toFixed(3));
    out.push({ shot: s.name, at: s.at, end: s.end, ref: p.r, span: p.s, film, test, fracs, beat: s.beat, others: s.refs.filter(r => r !== p.r) });
  }
  return out;
}

const refName = r => [r.test, r.ids.join('/'), r.key ? `\`${r.key}\`${r.own ? ' (the shot\'s own name)' : ''}` : ''].filter(Boolean).join(' ');

// ------------------------------------------------------------------------------------------------ the page job
/** Run under film/scripts/on-bundle.mjs: one page load, the frames of request.json, then exit. */
async function takeFrames(page, reqFile) {
  const req = JSON.parse(readFileSync(reqFile, 'utf8'));
  const { createServer } = await import('vite');
  const { chromium } = await import('@playwright/test');
  const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
  await server.listen();
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const t0 = Date.now(), secs = () => Math.round((Date.now() - t0) / 1000);
  try {
    const p = await browser.newPage({ viewport: { width: req.width ?? 960, height: req.height ?? 540 } });
    p.on('pageerror', e => console.log(`PAGEERROR ${e.message}`));
    await p.goto(`${server.resolvedUrls.local[0]}${page}?export&cine=off&physics=off`, { waitUntil: 'commit' });
    await p.waitForFunction(() => window.pilot?.ready, null, { timeout: 600000 });
    const shots = await p.evaluate(() => (window.pilot.shots?.() ?? []).map(s => ({ name: s.name, at: +s.at, end: +s.end })));
    writeFileSync(path.join(req.dir, 'bundle-shots.json'), JSON.stringify({ build: req.build, shots }, null, 1));
    console.log(`[frames] page ready in ${secs()} s, ${shots.length} shots in the bundle`);
    for (const x of req.frames) {
      const b = shots.find(s => s.name === x.shot);
      // a shot the plan has and the bundle has not (built before it): not drawn, its time would show another shot
      if (shots.length && !b) { x.inBundle = false; continue; }
      const t = b && x.frac != null ? b.at + x.frac * (b.end - b.at) : x.t;
      const png = await p.evaluate(tt => window.pilot.poster(tt), t);
      writeFileSync(x.file.replace(/\.jpg$/, '.png'), Buffer.from(png, 'base64'));
      x.taken = +t.toFixed(3); x.inBundle = !!b;
    }
    writeFileSync(path.join(req.dir, 'taken.json'), JSON.stringify(req.frames, null, 1));
    const drawnFile = path.join(req.dir, 'drawn.json');
    const drawn = existsSync(drawnFile) ? JSON.parse(readFileSync(drawnFile, 'utf8')) : {};
    for (const x of req.frames) if (x.taken != null) drawn[path.basename(path.dirname(x.file)) + '/' + path.basename(x.file)] = req.build;
    writeFileSync(drawnFile, JSON.stringify(drawn, null, 1));
    console.log(`[frames] ${req.frames.length} frames in ${secs()} s`);
    console.log('FRAMES DONE');
  } catch (e) { console.log(`FRAMES FAILED ${e.message}`); process.exitCode = 1; } finally { await browser.close(); await server.close(); }
}

// ------------------------------------------------------------------------------------------------------- the run
async function main() {
  const pos = args.filter(a => !a.startsWith('--'));
  const [page, bundleArg, planArg] = pos;
  if (!page || !bundleArg || !planArg) {
    console.error('usage: parity-from-plan.mjs <clip page.html> <bundle dir> <ANNOTATED_STORY.md> [--out=<dir>] [--shots=a,b] [--fracs=.12,.5,.88] [--kinds=copy] [--verdicts=<json>] [--no-wait] [--wait=900] [--redraw]');
    process.exit(2);
  }
  const bundle = path.resolve(bundleArg), plan = path.resolve(planArg), clipDir = path.dirname(plan), clip = path.basename(clipDir);
  if (!existsSync(path.join(bundle, 'index.html'))) { console.error(`${bundle} is not a Theater bundle (no index.html)`); process.exit(2); }
  const film = path.resolve(bundle, '..', '..');
  const out = path.resolve(opt('out', path.join(film, 'build-critic', clip, 'parity')));
  const fdir = path.join(out, 'film');
  mkdirSync(fdir, { recursive: true });

  const menu = await loadMenu();
  const shots = await clipShots(clipDir);
  const marks = resolvePlan(readFileSync(plan, 'utf8'), shots, menu.cutKeys).shots;
  for (const s of marks) { s.refs = s.refs.map(r => sharpen(s.name, r, menu)); s.spans = s.refs.map(r => sceneSpan(r, menu)); }
  const fracs = opt('fracs', '.12,.5,.88').split(',').map(Number);
  const pairs = pairsFor(marks, { kinds: opt('kinds', 'copy').split(','), only: opt('shots') ? opt('shots').split(',') : null, fracs });
  const skipped = marks.filter(s => s.kind === 'copy' && !pairs.some(p => p.shot === s.name));
  console.log(`${clip}: ${pairs.length} copied shots with a scene the menu finds; ${skipped.length} copies without (${skipped.map(s => s.name).join(', ') || 'none'})`);
  if (args.includes('--list')) {
    for (const p of pairs) console.log(`  ${p.shot.padEnd(10)} ${p.at.toFixed(2)}-${p.end.toFixed(2)}  ${refName(p.ref)} ${p.span.from.toFixed(2)}-${p.span.to.toFixed(2)} (${p.span.how})${p.others.length ? `  also ${p.others.map(refName).join(', ')}` : ''}`);
    return;
  }

  // the film's frames: one detached page load for all that are missing. The bundle's build (build-stamp.txt) is kept
  // with each frame (drawn.json): a frame from an earlier build is drawn again. The shot list the page read from this
  // build says which of the plan's shots the bundle lacks (built before the plan changed): those get no frames.
  const stampFile = path.join(bundle, 'build-stamp.txt');
  const build = existsSync(stampFile) ? readFileSync(stampFile, 'utf8').trim() : String(statSync(path.join(bundle, 'index.html')).mtimeMs);
  const drawnFile = path.join(fdir, 'drawn.json'), bsFile = path.join(fdir, 'bundle-shots.json');
  const readJson = (f, d) => (existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : d);
  if (args.includes('--redraw')) rmSync(drawnFile, { force: true });
  const bs = readJson(bsFile, null);
  const known = bs && !Array.isArray(bs) && bs.build === build ? bs.shots : null;
  const notInBundle = known ? pairs.filter(p => !known.some(b => b.name === p.shot)).map(p => p.shot) : [];
  if (notInBundle.length) console.log(`not in the bundle (built before the plan's change): ${notInBundle.join(', ')}`);
  const want = pairs.filter(p => !notInBundle.includes(p.shot)).flatMap(p => p.film.map((t, k) => ({ shot: p.shot, k, frac: fracs[k], t, file: path.join(fdir, p.shot, `t${ms6(t)}.jpg`) })));
  const missingNow = () => { convertPng(want); const drawn = readJson(drawnFile, {}); return want.filter(w => !existsSync(w.file) || drawn[`${w.shot}/${path.basename(w.file)}`] !== build); };
  let missing = missingNow();
  if (missing.length) {
    console.log(`${missing.length} of ${want.length} frames to draw (new, or drawn from an earlier build of the bundle)`);
    const log = path.join(fdir, 'frames.log'), pidFile = path.join(fdir, 'job.pid');
    const alive = pid => { try { process.kill(pid, 0); return true; } catch { return false; } };
    const logText = existsSync(log) ? readFileSync(log, 'utf8') : '';
    const running = existsSync(pidFile) && alive(+readFileSync(pidFile, 'utf8')) && !/FRAMES DONE|FRAMES FAILED/.test(logText);
    if (!running) {
      for (const w of missing) mkdirSync(path.dirname(w.file), { recursive: true });
      const reqFile = path.join(fdir, 'request.json');
      writeFileSync(reqFile, JSON.stringify({ dir: fdir, build, frames: missing }, null, 1));
      const jobArgs = [path.join(ROOT, 'film', 'scripts', 'on-bundle.mjs'), bundle, SELF, page, `--take-frames=${reqFile}`];
      const fd = openSync(log, 'w');
      const child = spawn(process.execPath, jobArgs, { cwd: ROOT, detached: true, stdio: ['ignore', fd, fd], windowsHide: true });
      child.unref();
      writeFileSync(pidFile, String(child.pid));
      console.log(`page job started (pid ${child.pid}): ${missing.length} frames, log ${path.relative(ROOT, log)}`);
      console.log(`  ${[process.execPath, ...jobArgs].map(a => (/\s/.test(a) ? `"${a}"` : a)).join(' ')}`);
    } else console.log(`a page job is already drawing (pid ${readFileSync(pidFile, 'utf8')}, log ${path.relative(ROOT, log)})`);
    if (args.includes('--no-wait')) { console.log('--no-wait: run this command again when the log says FRAMES DONE'); return; }
    const until = Date.now() + +opt('wait', 900) * 1000;
    for (;;) {
      await new Promise(r => setTimeout(r, 5000));
      const text = existsSync(log) ? readFileSync(log, 'utf8') : '';
      if (/FRAMES DONE/.test(text)) break;
      if (/FRAMES FAILED|exit code [1-9]/.test(text)) { console.error(`the page job failed:\n${text.split(/\r?\n/).slice(-12).join('\n')}`); process.exit(1); }
      if (Date.now() > until) { console.error(`no FRAMES DONE after ${opt('wait', 900)} s; run again later (log ${log})`); process.exit(3); }
    }
    missing = missingNow();
    if (missing.length) console.log(`${missing.length} frames still missing (shots the bundle lacks): no sheet for them`);
  }

  // the bundle's own times, when the page job read them
  const taken = existsSync(path.join(fdir, 'taken.json')) ? JSON.parse(readFileSync(path.join(fdir, 'taken.json'), 'utf8')) : [];
  const bsNow = readJson(bsFile, null);
  const bshots = (Array.isArray(bsNow) ? bsNow : bsNow?.shots) ?? [];
  const verdicts = opt('verdicts') && existsSync(opt('verdicts')) ? JSON.parse(readFileSync(opt('verdicts'), 'utf8')) : {};
  const rows = [], list = [];
  for (const p of pairs) {
    const filmFiles = p.film.map(t => path.join(fdir, p.shot, `t${ms6(t)}.jpg`)).filter(f => existsSync(f));
    const tdir = path.join(ROOT, 'outputs', 'references', 'skill-tests', p.ref.test, 'frames30');
    const mdir = path.join(ROOT, 'outputs', 'references', 'skill-tests', 'menu', p.ref.test, 'frames');
    const src = existsSync(tdir) ? tdir : mdir;
    const refFiles = p.test.map(t => nearestFrame(src, t)).filter(Boolean);
    const b = bshots.find(s => s.name === p.shot);
    // the sheet's label is short (it is burnt over a 640-pixel frame); PARITY.md says where the key came from
    const model = `${refName({ ...p.ref, own: false })} (${p.span.from.toFixed(2)}-${p.span.to.toFixed(2)} s)`;
    list.push({ shot: p.shot, model, film: filmFiles.map(f => path.relative(ROOT, f)), ref: refFiles.map(r => path.relative(ROOT, r.file)), note: String(p.beat ?? '').slice(0, 120) });
    rows.push({ p, b, model: `${refName(p.ref)} (${p.span.from.toFixed(2)}-${p.span.to.toFixed(2)} s)`, coarse: src === mdir, filmTimes: (taken.filter(x => x.shot === p.shot).map(x => x.taken)).join(', ') || p.film.join(', '), refTimes: refFiles.map(r => r.t.toFixed(2)).join(', ') });
  }
  const pairsFile = path.join(out, 'pairs.json');
  writeFileSync(pairsFile, JSON.stringify(list, null, 1));
  const r = spawnSync(process.execPath, [path.join(ROOT, 'film', 'scripts', 'parity-sheets.mjs'), path.relative(ROOT, pairsFile), `--out=${path.relative(ROOT, out)}`, `--title=${clip}`], { cwd: ROOT, encoding: 'utf8' });
  if (r.status !== 0) { console.error(r.stderr || r.stdout); process.exit(1); }
  const sheetOf = (p, i) => `${String(i + 1).padStart(2, '0')}-${String(p.shot).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40)}.jpg`;
  // a sheet left by an earlier run whose number or shot has changed (a shot added before it) would be read as current
  const current = new Set(rows.map((x, k) => sheetOf(x.p, k)));
  for (const f of readdirSync(out)) if (/^\d\d-.*\.jpg$/.test(f) && !current.has(f)) rmSync(path.join(out, f), { force: true });
  const L = [`# ${clip}: each copied shot beside the test scene it copies`, '',
    `Made by \`node film/scripts/parity-from-plan.mjs ${page} ${path.relative(ROOT, bundle).replace(/\\/g, '/')} ${path.relative(ROOT, plan).replace(/\\/g, '/')}\` ` +
    `on ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC. Each sheet: the film's frames on top (the shot at ${fracs.join(', ')} of its length, from the bundle built ${build}), ` +
    'the test scene\'s frames below at the same fractions of the scene (`outputs/references/skill-tests/<TEST>/frames30/`). The scene is the one the plan\'s mark names ' +
    '(`film/guides/SKILL_CALLS.md` rule 0); a shot naming several is compared with its most specific move. "Falls short" is a person\'s line after looking at the sheet.', '',
    `${skipped.length ? `Copies with no sheet (no scene the menu finds): ${skipped.map(s => `\`${s.name}\``).join(', ')}.` : 'Every copied shot has a sheet.'}`, '',
    '| # | Shot | Film s | Copy of (test s) | Sheet | Falls short |', '| --- | --- | --- | --- | --- | --- |'];
  rows.forEach((x, i) => {
    const sheet = sheetOf(x.p, i);
    const has = existsSync(path.join(out, sheet));
    L.push(`| ${i + 1} | \`${x.p.shot}\` | ${x.p.at.toFixed(2)}-${x.p.end.toFixed(2)}${x.b && Math.abs(x.b.at - x.p.at) > .05 ? ` (bundle ${x.b.at.toFixed(2)})` : ''}${x.b ? '' : (bshots.length ? ' (not in the bundle)' : '')} | ${x.model}${x.coarse ? ' (menu frames only)' : ''}${x.p.others.length ? `; also ${x.p.others.map(refName).join(', ')}` : ''} | ${has ? `[${sheet}](${sheet})` : 'not made'} | ${verdicts[x.p.shot] ?? '(to look at: the lens, the timing, the pose, missing detail, or as good)'} |`);
  });
  writeFileSync(path.join(out, 'PARITY.md'), `${L.join('\n')}\n`);
  console.log(`${rows.length} sheets -> ${path.relative(ROOT, path.join(out, 'PARITY.md'))}`);
}

/** The page job writes PNG; the sheets read JPG (and its t<ms> name for the label). */
function convertPng(want) {
  for (const w of want) {
    const png = w.file.replace(/\.jpg$/, '.png');
    if (existsSync(png) && (!existsSync(w.file) || statSync(png).mtimeMs > statSync(w.file).mtimeMs)) {
      // the poster is the film's full size (1920 x 1080, 2 MB): a sheet's row needs 960
      const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', png, '-vf', 'scale=960:-2', '-q:v', '3', w.file]);
      if (r.status !== 0) console.error(`ffmpeg failed on ${png}`);
      else rmSync(png, { force: true });
    }
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === SELF) {
  const req = opt('take-frames');
  if (req) await takeFrames(args.find(a => !a.startsWith('--')), req);
  else await main();
}
