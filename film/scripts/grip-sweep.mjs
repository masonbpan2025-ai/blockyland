#!/usr/bin/env node
// GRIP, WORN, INTO, SUNK and FLOAT over a whole episode: every clip's Theater bundle posed (never drawn) every 0.1 s and
// at each shot's middle, and for every person in the picture (1) GRIP: every held thing that is not in its holder's fist
// (src/cinema/cineGrip.js gripGaps: no part of its drawn geometry within 3 cm of the hand's own box); (2) WORN: a thing
// worn on the body (a sheathed sword, a quiver) 3 cm or more inside a solid block or a seat (cineInto.js wornInSolid);
// (3) INTO: any part of one person inside another's body by more than 5 cm (src/cinema/cineInto.js bodiesInto); (4) SUNK
// and FLOAT: a resting body in what it rests on, or a lying one over it (bodiesSunk). INTO, SUNK and FLOAT are counted
// in view (IN_VIEW: one of them a fifth of the picture's height, for 0.3 s or more); the rest are listed as far or brief.
// One report, GRIP.md: when, which shot, who, what, how far. The scout finds the same on one frame a shot at every
// delivery (film/scripts/scout-shots.mjs GRIP, WORN, INTO, SUNK, FLOAT).
// And JITTER: the lens of every frame, posed (film/scripts/lensPass.mjs), judged by src/cinema/cineJitter.js lensJitter
// (a lens whose place or aim jerks, frame to frame, twice or more in a shot; the user on episode 2, clip 15's rout,
// 2026-12-16: "the camera shakes in an unnatural way here"; B-40), STOP (a lens that stops dead or starts hard: clip 15's
// `struck`) and FROZEN (a person in the picture whose whole pose stands still for a second; src/cinema/cineStill.js; the
// user on clip 24's `fin`, 2026-12-16: "a bunch of raiders on the ladder not moving"; B-42), in the same posed pass:
// <out>/<key>.lens.json a bundle, one report JITTER.md.
// --lens-only runs the lens alone (a minute or two a clip); --report judges the lens jsons again (a new limit applies).
// The user, 2026-12-15, on episode 2's clip 20: "there are multiple scenes where flags are floating instead of being held
// in hand. this kind of issue should never happen" (B-36); on clip 21: "Galen and Haldor's bodies are too close to each
// other and their arms got into the other person's body" (B-37); on clip 25: "the person's body fell into the floor" (B-38).
//
//   node film/scripts/grip-sweep.mjs --ep="<episode dir>" --out=<dir> --page=broken-blocks-ep2-clip{NN}.html [--clips=0-26]
//   node film/scripts/grip-sweep.mjs --skilltests=<menu-bundles dir> --out=<dir> [--clips=sword-fight,body-acting]
//        [--lanes=3] [--step=0.1] [--redo] [--report] [--lens-only]
//
// Start it detached (PowerShell Start-Process, its output to a log): it ends with "ALL DONE". Each clip's result is
// <out>/<key>.json and its log <out>/<key>.log; a clip whose json is newer than its bundle's build is not run again
// (--redo runs it). --report writes GRIP.md from the jsons there and runs nothing. With --ep the bundle is
// <ep>/theater_mode_clips/theater{N} and the page the template with {NN} (two digits) or {N}; with --skilltests each
// <dir>/skilltest-<name>-theater with its page skilltest-<name>.html.
// Its page role (run by on-bundle.mjs, one a bundle): grip-sweep.mjs <page> --page-job [--json=<file>] [--lens=<file>]
// [--lens-only] [--step=0.1].
// A look at a finding (on-bundle.mjs <bundle> film/scripts/grip-sweep.mjs <page> --look --at=t1,t2 --who=a[,b]
// [--fist=R|L] [--dist=2.6] [--alone] --out=<dir>; a time may name its own figures: --at=8:courier,13:galen+haldor): each time posed as the film poses it and drawn with the page's own
// renderer (no look, no lens) from three sides of the first figure (its front, its right, its left, --dist m off),
// looking at its chest or at its --fist; --alone hides everything but the named figures (and what they hold or ride
// on: --keep=name,...): <dir>/<who>-<t>-<side>.jpg, to see a fist and what it holds, or two bodies, close.
import { spawn } from 'node:child_process';
// a page load on a loaded machine is sometimes aborted (net::ERR_ABORTED: vite re-optimizing, the browser slow): three more tries
async function gotoPage(page, url) {
  for (let k = 0; ; k++) {
    try { return await page.goto(url, { waitUntil: 'commit', timeout: 300000 }); }
    catch (e) { if (k >= 3 || !/ERR_ABORTED|Timeout/i.test(e.message)) throw e; console.log(`[grip-sweep] the page load failed (${e.message.split('\n')[0]}): again in 20 s`); await new Promise(r => setTimeout(r, 20000)); }
  }
}
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { gripGaps, FIST_GAP } from '../../src/cinema/cineGrip.js';
import { bodiesInto, INTO_DEPTH, HOLD_DEPTH, bodiesSunk, SUNK_LIMITS, restBoxes, IN_VIEW, inView, wornInSolid, WORN_DEPTH } from '../../src/cinema/cineInto.js';
import { lensJitter, JITTER } from '../../src/cinema/cineJitter.js';
import { stillFound, FROZEN } from '../../src/cinema/cineStill.js';
import { lensTrackInPage } from './lensPass.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const opt = (k, d) => process.argv.find(a => a.startsWith(`--${k}=`))?.slice(k.length + 3) ?? d, flag = k => process.argv.includes(`--${k}`);
const STEP = +opt('step', .1);

// ================================================================== a look: close views of a figure at given times
if (flag('look')) {
  const { createServer } = await import('vite'), { chromium } = await import('@playwright/test');
  const page_ = process.argv[2], dir = opt('out', 'grip-look'), at = opt('at', '0').split(','), whoAll = opt('who', '').split(',').filter(Boolean), fistK = opt('fist'), dist = +opt('dist', 2.6), alone = flag('alone'), keepN = opt('keep', '').split(',').filter(Boolean);
  fs.mkdirSync(dir, { recursive: true });
  const server = await createServer({ configFile: false, root: ROOT, logLevel: 'warn', server: { host: '127.0.0.1', port: 0, hmr: false } });
  await server.listen();
  const browser = await chromium.launch({ channel: 'msedge', headless: true, timeout: 900000 });
  try {
    const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
    await gotoPage(page, `${server.resolvedUrls.local[0]}${page_}?draw=off&export&cine=off&physics=off&samples=1`);
    await page.waitForFunction(() => window.pilot?.renderFrame && window.pilot?.cast && window.pilot?.renderer && window.pilot?.THREE, null, { timeout: 1800000 });
    for (const a of at) { // (a time, or a time with its own figures: 13:galen+haldor)
      const [ts, wl] = a.split(':'), t = +ts, who = wl ? wl.split('+') : whoAll, w = who[0];
      const shots = await page.evaluate(({ t, who, fistK, dist, alone, keepN }) => {
        const P = window.pilot, T = P.THREE, R = P.renderer, scene = P.scene; P.renderFrame(t);
        const cast = (Array.isArray(P.cast) ? P.cast : Object.values(P.cast ?? {})), figs = who.map(w => cast.find(a => a?.name === w)), fig = figs[0]; if (figs.some(f => !f)) return { error: `not in the cast: ${who.filter((w, i) => !figs[i])}` };
        const hidden = [];
        if (alone) { // everything but the named figures (and what is named to keep) hidden for these views
          const keepObj = new Set([...figs, ...keepN.map(n => scene.getObjectByName(n)).filter(Boolean)]), path = new Set();
          for (const k of keepObj) for (let x = k; x; x = x.parent) path.add(x);
          const walk = o => { for (const c of o.children) { if (keepObj.has(c) || c.isLight) continue; if (path.has(c)) { walk(c); continue; } if (c.visible) { c.visible = false; hidden.push(c); } } };
          walk(scene);
        }
        fig.updateMatrixWorld(true); const c = (fistK ? fig['fist' + fistK] ?? fig['hand' + fistK] : fig.chest ?? fig).getWorldPosition(new T.Vector3()), q = fig.getWorldQuaternion(new T.Quaternion());
        const size = R.getSize(new T.Vector2()), cam = new T.PerspectiveCamera(32, size.x / size.y, .05, 400), out = [];
        for (const [name, dir] of [['front', [0, 0, -1]], ['right', [1, 0, 0]], ['left', [-1, 0, 0]]]) {
          const d = new T.Vector3(...dir).applyQuaternion(q); d.y = 0; d.normalize();
          cam.position.copy(c).addScaledVector(d, dist).add(new T.Vector3(0, dist * .13, 0)); cam.lookAt(c); cam.updateMatrixWorld();
          R.setRenderTarget(null); R.render(scene, cam); out.push({ name, url: R.domElement.toDataURL('image/jpeg', .85) });
        }
        for (const h of hidden) h.visible = true;
        return { out };
      }, { t, who, fistK, dist, alone, keepN });
      if (shots.error) { console.log(shots.error); continue; }
      for (const s of shots.out) fs.writeFileSync(path.join(dir, `${w}-${t.toFixed(2)}-${s.name}.jpg`), Buffer.from(s.url.split(',')[1], 'base64'));
      console.log(`${w} at ${t}: ${shots.out.length} views`);
    }
  } finally { await browser.close(); await server.close(); }
  process.exit(0);
}

// ================================================================== the page role: one bundle, posed every STEP
if (flag('page-job')) {
  const { createServer } = await import('vite'), { chromium } = await import('@playwright/test');
  const page_ = process.argv[2], json = opt('json'), lensFile = opt('lens'), lensOnly = flag('lens-only');
  const server = await createServer({ configFile: false, root: ROOT, logLevel: 'warn', server: { host: '127.0.0.1', port: 0, hmr: false } });
  await server.listen();
  const browser = await chromium.launch({ channel: 'msedge', headless: true, timeout: 900000 });
  let code = 0;
  try {
    const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
    const errors = []; page.on('pageerror', e => errors.push(e.message));
    await gotoPage(page, `${server.resolvedUrls.local[0]}${page_}?draw=off&export&cine=off&physics=off&samples=1`);
    await page.waitForFunction(only => window.pilot?.renderFrame && window.pilot?.shots && (only || window.pilot?.cast), lensOnly, { timeout: 1800000 }).catch(e => { console.error(errors.join('\n')); throw e; });
    const built = process.env.ON_BUNDLE_CONFIG ? (() => { try { return fs.readFileSync(path.join(JSON.parse(process.env.ON_BUNDLE_CONFIG).bundle, 'build-stamp.txt'), 'utf8').trim(); } catch { return null; } })() : null;
    // ---- the lens of every frame (JITTER), first: posed with the renderer's draw a no-op
    if (lensFile || lensOnly) {
      const tl = Date.now(), track = await page.evaluate(lensTrackInPage, {});
      if (track.skipped) console.log(`lens: not read (${track.skipped})`);
      else {
        const r = lensJitter(track);
        if (lensFile) fs.writeFileSync(lensFile, JSON.stringify({ page: page_, built, seconds: Math.round((Date.now() - tl) / 1000), ...track }));
        const fz = stillFound(track), names = l => l.length ? ' (' + l.map(x => x.name).join(', ') + ')' : '';
        console.log(`lens: ${track.t.length} frames in ${Math.round((Date.now() - tl) / 1000)} s: ${r.found.length} JITTER shot(s)${names(r.found)}, ${r.stopped.length} STOP${names(r.stopped)}, ${fz.found.length} FROZEN${names(fz.found)}, ${r.shots.reduce((n, x) => n + x.jolt.length, 0)} jolt(s), ${r.shots.reduce((n, x) => n + x.shake.length, 0)} shake(s) of impactCam`);
      }
    }
    if (lensOnly) throw { done: true };
    const t0 = Date.now();
    const { BLOCK_DEFS } = await import('../../src/blocks.js');
    const res = await page.evaluate(async ({ step, fnGrip, fnInto, fnSunk, fnWorn, fist, into, solid, sunkLim, wornDepth }) => {
      const P = window.pilot, gripGaps = (0, eval)('(' + fnGrip + ')'), bodiesInto = (0, eval)('(' + fnInto + ')'), bodiesSunk = (0, eval)('(' + fnSunk + ')'), wornInSolid = (0, eval)('(' + fnWorn + ')');
      const st = P.debug?.stage ?? P.stage ?? {}, world = st.world ?? P.world ?? null;
      const cast = (Array.isArray(P.cast) ? P.cast : Object.values(P.cast ?? {})).filter(a => a?.isObject3D), scene = P.scene ?? P.debug?.stage?.scene ?? null;
      const shots = P.shots(), dur = P.story.duration, times = new Set(), mids = new Set();
      for (let t = 0; t <= dur + 1e-6; t += step) times.add(+t.toFixed(3));
      for (const s of shots) { const m = +((s.at + s.end) / 2).toFixed(3); times.add(m); mids.add(m); }
      const shown = o => { for (let x = o; x; x = x.parent) if (x.visible === false) return false; return true; };
      const out = [];
      for (const [i, t] of [...times].sort((a, b) => a - b).entries()) {
        P.renderFrame(t);
        const cam = P.camera; cam.updateMatrixWorld(); const V = cam.position.constructor;
        const inPic = p => { const c = p.clone().applyMatrix4(cam.matrixWorldInverse); if (c.z > -cam.near) return false; const v = p.clone().project(cam); return Math.abs(v.x) <= 1 && Math.abs(v.y) <= 1; };
        const names = [], size = {};
        for (const a of cast) { if (!shown(a) || !a.hips || !a.head) continue; a.updateMatrixWorld(true);
          const hs = a.spec?.head?.size?.[1] ?? .5, pts = [a.hips.getWorldPosition(new V()), (a.chest ?? a.hips).getWorldPosition(new V()), a.head.localToWorld(new V(0, hs / 2, 0))];
          if (!pts.some(inPic)) continue;
          names.push(a.name);
          // (its height in the picture, a share of the frame's: head top, hips and feet projected, the longest span between them)
          const fp = [pts[2], pts[0], a.getWorldPosition(new V())].filter(p => p.clone().applyMatrix4(cam.matrixWorldInverse).z < -cam.near).map(p => p.clone().project(cam));
          let sz = 0; for (const p of fp) for (const q of fp) sz = Math.max(sz, Math.hypot((p.x - q.x) * cam.aspect, p.y - q.y) / 2);
          size[a.name] = +sz.toFixed(3); }
        const shot = shots.findLast(s => t >= s.at - 1e-6)?.name ?? null, rec = { t, shot, grip: [], into: [], notes: [], sunk: [], worn: [], hands: [] };
        if (names.length) {
          const g = gripGaps(cast, { scene, notes: mids.has(t) });
          rec.grip = g.things.filter(x => names.includes(x.who) && !x.exempt && x.gap !== null && x.gap > fist).map(x => ({ who: x.who, hand: x.hand, name: x.name, item: x.item, how: x.how, gap: x.gap }));
          rec.notes = g.notes.filter(x => names.includes(x.who));
          const hn = []; rec.into = bodiesInto(cast, { names, copies: P.copies?.() ?? [], allow: P.solidsAllow ?? [], impacts: P.impacts?.() ?? [], t, tol: into, notes: hn }).map(x => ({ ...x, size: Math.max(size[x.a] ?? 0, size[x.b] ?? 0) }));
          rec.hands = hn.filter(x => !rec.into.some(y => (y.a === x.a && y.b === x.b) || (y.a === x.b && y.b === x.a))).map(x => ({ ...x, size: Math.max(size[x.a] ?? 0, size[x.b] ?? 0) }));   // (B-39: notes)
          rec.sunk = bodiesSunk(cast, { world, solid, scene, THREE: P.THREE ?? null, t, allow: P.sunkAllow ?? [], tol: sunkLim.sunk, floatTol: sunkLim.float, rideTol: sunkLim.ride, names, repose: x => P.renderFrame(x) }).map(x => ({ ...x, size: size[x.who] ?? 0 }));
          rec.worn = wornInSolid(cast, { world, solid, scene, THREE: P.THREE ?? null, names, depth: wornDepth, t, allow: P.sunkAllow ?? [] }).map(x => ({ ...x, size: size[x.who] ?? 0 }));
        }
        if (rec.grip.length || rec.into.length || rec.notes.length || rec.sunk.length || rec.worn.length || rec.hands.length) out.push(rec);
        if (i % 20 === 0) await new Promise(r => setTimeout(r, 0));
      }
      return { samples: out, n: times.size, shots: shots.map(s => ({ at: s.at, end: s.end, name: s.name })), duration: dur };
    }, { step: STEP, fnGrip: gripGaps.toString(), fnInto: bodiesInto.toString(), fnSunk: bodiesSunk.toString(), fnWorn: wornInSolid.toString(), wornDepth: WORN_DEPTH, fist: FIST_GAP, into: INTO_DEPTH, solid: restBoxes(BLOCK_DEFS), sunkLim: SUNK_LIMITS });
    // ---- stretches: one thing (or one pair) on samples that follow one another
    const join = (key, recs) => {
      const out = [];
      for (const r of recs) { const k = key(r); const o = out.findLast(x => x.key === k);
        if (o && r.t - o.to <= STEP * 1.6 + 1e-6) { o.to = r.t; o.n++; if (r.shot && !o.shots.includes(r.shot)) o.shots.push(r.shot); if (r.worst > o.worst) Object.assign(o, { worst: r.worst, at: r.t, what: r.what }); if ((r.size ?? 0) > (o.size ?? 0)) o.size = r.size; }
        else out.push({ key: k, from: r.t, to: r.t, at: r.t, n: 1, shots: r.shot ? [r.shot] : [], worst: r.worst, what: r.what, ...(r.size !== undefined ? { size: r.size } : {}), ...r.base }); }
      return out;
    };
    const G = res.samples.flatMap(s => s.grip.map(x => ({ t: s.t, shot: s.shot, worst: x.gap, what: x.how, base: { who: x.who, hand: x.hand, prop: x.name, item: x.item } })));
    const I = res.samples.flatMap(s => s.into.map(x => ({ t: s.t, shot: s.shot, worst: x.depth, size: x.size, what: `${x.a}'s ${x.part} into ${x.b}'s ${x.into}`, base: { a: [x.a, x.b].sort()[0], b: [x.a, x.b].sort()[1] } })));
    const S = res.samples.flatMap(s => s.sunk.map(x => ({ t: s.t, shot: s.shot, worst: x.depth ?? x.gap, size: x.size, what: x.kind === 'sunk' ? `${x.how}: ${x.part} under the top of ${x.on}` : `lying over ${x.on}`, base: { who: x.who, kind: x.kind } })));
    const W = res.samples.flatMap(s => (s.worn ?? []).map(x => ({ t: s.t, shot: s.shot, worst: x.depth ?? WORN_DEPTH, size: x.size, what: `${x.name} (worn on the ${x.on}) in ${x.kind === 'block' ? `block ${x.block}` : x.mesh}`, base: { who: x.who, thing: x.name } })));
    const H = res.samples.flatMap(s => (s.hands ?? []).map(x => ({ t: s.t, shot: s.shot, worst: x.depth, size: x.size, what: `${x.a}'s ${x.part} in ${x.b}'s ${x.into} (${x.hand})`, base: { a: [x.a, x.b].sort()[0], b: [x.a, x.b].sort()[1] } })));
    const N = res.samples.flatMap(s => s.notes.map(x => ({ t: s.t, shot: s.shot, worst: x.gap, what: '', base: { who: x.who, hand: x.hand, prop: x.name } })));
    const result = { page: page_, built, step: STEP, samples: res.n, duration: res.duration, seconds: Math.round((Date.now() - t0) / 1000),
      grip: join(r => `${r.base.who}/${r.base.prop}/${r.base.hand}`, G), into: join(r => `${r.base.a}+${r.base.b}`, I), sunk: join(r => `${r.base.who}/${r.base.kind}`, S), worn: join(r => `${r.base.who}/${r.base.thing}`, W), hands: join(r => `${r.base.a}+${r.base.b}`, H), notes: join(r => `${r.base.who}/${r.base.prop}/${r.base.hand}`, N) };
    if (json) fs.writeFileSync(json, JSON.stringify(result, null, 1));
    const iv = x => inView(x, STEP);
    console.log(`${res.n} samples in ${result.seconds} s: ${result.grip.length} GRIP, ${result.worn.length} WORN, ${result.into.filter(iv).length} INTO, ${result.sunk.filter(x => x.kind === 'sunk' && iv(x)).length} SUNK, ${result.sunk.filter(x => x.kind === 'float' && iv(x)).length} FLOAT in view (${result.into.length + result.sunk.length - result.into.filter(iv).length - result.sunk.filter(iv).length} far or brief), ${result.notes.length} note(s)`);
    if (errors.length) console.log(`page errors: ${errors.slice(0, 3).join(' | ')}`);
  } catch (e) { if (!e?.done) { console.log(`FAILED: ${e.stack ?? e.message}`); code = 2; } }
  finally { await browser.close(); await server.close(); }
  process.exit(code);
}

// ================================================================== the sweep: one page job a bundle, then GRIP.md
const EP = opt('ep'), SK = opt('skilltests'), OUT = opt('out'), PAGE = opt('page');
if (!OUT || !(EP || SK) || (EP && !PAGE && !flag('report'))) { console.error('usage: grip-sweep.mjs (--ep=<episode dir> --page=<page with {NN}> | --skilltests=<menu-bundles dir>) --out=<dir> [--clips=] [--lanes=3] [--redo] [--report]'); process.exit(2); }
const NN = n => String(n).padStart(2, '0');
const range = s => s.split(',').flatMap(p => { const [a, b] = p.split('-').map(Number); return b === undefined ? [a] : Array.from({ length: b - a + 1 }, (_, i) => a + i); });
let JOBS;
if (EP) {
  const all = fs.readdirSync(path.join(EP, 'theater_mode_clips')).map(d => d.match(/^theater(\d+)$/)?.[1]).filter(Boolean).map(Number).sort((a, b) => a - b);
  const pick = opt('clips') ? range(opt('clips')).filter(n => all.includes(n)) : all;
  JOBS = pick.map(n => ({ key: `clip${NN(n)}`, title: `Clip ${NN(n)}`, bundle: path.join(EP, 'theater_mode_clips', `theater${n}`), page: (PAGE ?? '').replace('{NN}', NN(n)).replace('{N}', String(n)) }));
} else {
  const all = fs.readdirSync(SK).map(d => d.match(/^skilltest-(.+)-theater$/)?.[1]).filter(Boolean).sort(), want = opt('clips')?.split(',');
  JOBS = all.filter(n => !want || want.includes(n)).map(n => ({ key: n, title: n, bundle: path.join(SK, `skilltest-${n}-theater`), page: `skilltest-${n}.html` }));
}
const LANES = Math.max(1, +opt('lanes', 3)), LENS_ONLY = flag('lens-only');
fs.mkdirSync(OUT, { recursive: true });
const stamp = j => { try { return fs.readFileSync(path.join(j.bundle, 'build-stamp.txt'), 'utf8').trim().split(/\s+/)[0]; } catch { return null; } };
const say = m => console.log(`[${new Date().toISOString().slice(11, 19)}] ${m}`);
async function runOne(j) { // (once more when the browser or the page timed out on a busy machine)
  const code = await runOnce(j);
  if (code !== 0 && /TimeoutError|Timeout \d+ms exceeded|ERR_ABORTED/.test(fs.readFileSync(path.join(OUT, LENS_ONLY ? `${j.key}.lens.log` : `${j.key}.log`), 'utf8'))) { say(`${j.key}: timed out; once more`); return runOnce(j, true); }
  return code;
}
function runOnce(j, again = false) {
  return new Promise(resolve => {
    const json = path.join(OUT, `${j.key}.json`), lens = path.join(OUT, `${j.key}.lens.json`), log = path.join(OUT, LENS_ONLY ? `${j.key}.lens.log` : `${j.key}.log`), built = stamp(j);
    const fresh = f => fs.existsSync(f) && built && fs.statSync(f).mtimeMs > Date.parse(built);
    if (!again && !flag('redo') && fresh(lens) && (LENS_ONLY || fresh(json))) { say(`${j.key}: kept (its json is newer than the bundle, ${built})`); return resolve(0); }
    const t0 = Date.now(), fd = fs.openSync(log, 'w');
    const p = spawn(process.execPath, [path.join(ROOT, 'film/scripts/on-bundle.mjs'), j.bundle, path.join(ROOT, 'film/scripts/grip-sweep.mjs'), j.page, '--page-job', `--step=${STEP}`, ...(LENS_ONLY ? ['--lens-only'] : [`--json=${path.resolve(json)}`]), `--lens=${path.resolve(lens)}`],
      { cwd: ROOT, stdio: ['ignore', fd, fd], windowsHide: true });
    say(`${j.key}: start (pid ${p.pid}, bundle built ${built ?? '?'})`);
    p.on('exit', code => { fs.closeSync(fd); const last = fs.readFileSync(log, 'utf8').split('\n').filter(l => /samples in|FAILED|^lens:/.test(l)).slice(-2).join(' / '); say(`${j.key}: done (exit ${code}) in ${((Date.now() - t0) / 1000).toFixed(0)} s: ${last.trim()}`); resolve(code); });
  });
}
const clock = s => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`;
function report() {
  const rows = [], lines = [];
  for (const j of JOBS) {
    const file = path.join(OUT, `${j.key}.json`);
    if (!fs.existsSync(file)) { rows.push(`| ${j.title} | not run | | | | | | |`); continue; }
    const r = JSON.parse(fs.readFileSync(file, 'utf8'));
    const iv = x => inView(x, r.step ?? STEP), IN = r.into.filter(iv), SU = (r.sunk ?? []).filter(x => x.kind === 'sunk' && iv(x)), FL = (r.sunk ?? []).filter(x => x.kind === 'float' && iv(x));
    const far = [...r.into, ...(r.sunk ?? [])].filter(x => !iv(x));
    rows.push(`| ${j.title} | ${r.grip.length} | ${(r.worn ?? []).length} | ${IN.length} | ${SU.length} | ${FL.length} | ${far.length} | ${r.notes.length} |`);
    lines.push(`\n## ${j.title} (bundle built ${r.built?.split(/\s+/)[0] ?? stamp(j) ?? '?'}; ${r.samples} samples)\n`);
    if (!r.grip.length && !(r.worn ?? []).length && !IN.length && !r.notes.length && !(r.hands ?? []).length && !SU.length && !FL.length && !far.length) { lines.push('clean: every held thing in its fist, no body in another, none sunk or floating'); continue; }
    if (r.grip.length) { lines.push('GRIP (a held thing not in its holder\'s fist):', '', '| When | Shot | Who | What (hand) | From the fist, at its worst | Samples |', '| --- | --- | --- | --- | --- | --- |');
      for (const f of r.grip) lines.push(`| ${clock(f.from)}-${clock(f.to)} | ${f.shots.join(' / ')} | ${f.who} | ${f.prop}${f.item && f.item !== f.prop ? ` (${f.item})` : ''}, ${f.hand === 'L' ? 'left' : 'right'}${f.what === 'declared' ? ' (declared held)' : ''} | ${(f.worst * 100).toFixed(0)} cm at ${clock(f.at)} | ${f.n} |`); lines.push(''); }
    if ((r.worn ?? []).length) { lines.push('WORN (a thing worn on a body inside a solid block or a seat, 3 cm deep or more):', '', '| When | Shot | Who | What | Deepest | Samples |', '| --- | --- | --- | --- | --- | --- |');
      for (const f of r.worn) lines.push(`| ${clock(f.from)}-${clock(f.to)} | ${f.shots.join(' / ')} | ${f.who} | ${f.what} | ${(f.worst * 100).toFixed(0)} cm | ${f.n} |`); lines.push(''); }
    const pct = f => f.size === undefined ? '' : ` (${Math.round(f.size * 100)}% of the picture)`;
    if (IN.length) { lines.push('INTO (one person\'s body inside another\'s):', '', '| When | Shot | Who | Deepest | Depth, at its worst | Samples |', '| --- | --- | --- | --- | --- | --- |');
      for (const f of IN) lines.push(`| ${clock(f.from)}-${clock(f.to)} | ${f.shots.join(' / ')} | ${f.a} and ${f.b}${pct(f)} | ${f.what} | ${(f.worst * 100).toFixed(0)} cm at ${clock(f.at)} | ${f.n} |`); lines.push(''); }
    if (SU.length || FL.length) { lines.push('SUNK (a resting body under the top of what it rests on) and FLOAT (a lying body over it):', '', '| When | Shot | Who | Kind | What | At its worst | Samples |', '| --- | --- | --- | --- | --- | --- | --- |');
      for (const f of [...SU, ...FL]) lines.push(`| ${clock(f.from)}-${clock(f.to)} | ${f.shots.join(' / ')} | ${f.who}${pct(f)} | ${f.kind.toUpperCase()} | ${f.what} | ${(f.worst * 100).toFixed(0)} cm at ${clock(f.at)} | ${f.n} |`); lines.push(''); }
    if (far.length) lines.push(`Far or brief (under ${IN_VIEW.size * 100}% of the picture's height or under ${IN_VIEW.last} s; not findings): ${far.map(f => `${f.kind ? f.kind.toUpperCase() : 'INTO'} ${clock(f.from)}${f.to > f.from ? '-' + clock(f.to) : ''} ${f.a ? f.a + '/' + f.b : f.who} ${(f.worst * 100).toFixed(0)} cm${pct(f)}`).join('; ')}`, '');
    if ((r.hands ?? []).length) lines.push(`Hands (B-39: a hand on a hand, a fist 10 cm or less in an arm it holds; notes, not findings): ${r.hands.map(f => `${clock(f.from)}${f.to > f.from ? '-' + clock(f.to) : ''} ${f.shots[0] ?? ''}: ${f.what} ${(f.worst * 100).toFixed(0)} cm`).join('; ')}`, '');
    if (r.notes.length) { const by = new Map(); for (const x of r.notes) { const k = x.prop; if (!by.has(k)) by.set(k, { who: new Set(), shots: new Set() }); by.get(k).who.add(`${x.who} ${x.hand}`); x.shots.forEach(q => by.get(k).shots.add(q)); }
      lines.push(`Notes (things of the world in a fist that declare no holder, userData.heldBy: not checked as held): ${[...by].map(([k, v]) => `${k} (${[...v.who].join(', ')}; ${[...v.shots].join(' / ')})`).join('; ')}`); }
  }
  const md = [`# GRIP, WORN, INTO, SUNK and FLOAT sweep`, '', `${path.relative(ROOT, EP ?? SK).split(path.sep).join('/')}, every bundle, written ${new Date().toISOString()} by film/scripts/grip-sweep.mjs: each bundle posed (not drawn) every ${STEP} s and at each shot's middle; only people in the picture.`,
    `GRIP: no part of a held thing's drawn geometry within ${FIST_GAP * 100} cm of the hand's own box (src/cinema/cineGrip.js). INTO: a part of one person more than ${INTO_DEPTH * 100} cm inside another's (src/cinema/cineInto.js; pilot.solidsAllow honoured); a hand on a hand and a fist's hold of ${HOLD_DEPTH * 100} cm or less in an arm are notes (B-39). A stretch is samples that follow one another.`,
    `WORN: a thing worn on a body that hangs from it (a sheathed sword, a quiver, a shield on the back; not a helmet or a cape) inside a solid block or a seat, ${WORN_DEPTH * 100} cm deep or more, 8 cm for a body lying down (src/cinema/cineInto.js wornInSolid).`,
    `SUNK: a body lying (or fallen), sitting, kneeling or riding (its pelvis) more than ${SUNK_LIMITS.sunk * 100} cm under the top of what it rests on; FLOAT: a lying body more than ${SUNK_LIMITS.float * 100} cm over it (src/cinema/cineInto.js bodiesSunk; pilot.sunkAllow honoured).`,
    `INTO, SUNK and FLOAT are counted in view: one of the people at least ${IN_VIEW.size * 100}% of the picture's height, for ${IN_VIEW.last} s or more (IN_VIEW); the rest are listed as far or brief.`,
    '', '| Clip | GRIP | WORN | INTO | SUNK | FLOAT | Far or brief | Notes |', '| --- | --- | --- | --- | --- | --- | --- | --- |', ...rows, ...lines, ''].join('\n');
  fs.writeFileSync(path.join(OUT, 'GRIP.md'), md); say(`wrote ${path.join(OUT, 'GRIP.md')}`);
}
// ---- JITTER.md: each bundle's lens judged again from its <key>.lens.json
function jitterReport() {
  const rows = [], lines = [], c2 = x => x.toFixed(2);
  for (const j of JOBS) {
    const file = path.join(OUT, `${j.key}.lens.json`);
    if (!fs.existsSync(file)) { rows.push(`| ${j.title} | not run | | | | | | |`); continue; }
    const tr = JSON.parse(fs.readFileSync(file, 'utf8')), r = lensJitter(tr), fz = tr.still ? stillFound(tr) : null;
    const jolts = r.shots.flatMap(x => x.jolt.map(e => ({ ...e, shot: x.name }))), jumps = r.shots.flatMap(x => x.jumps.map(e => ({ ...e, shot: x.name }))), shakes = r.shots.reduce((n, x) => n + x.shake.length, 0);
    const who = f => f.who === 'copies' ? `${f.men} crowd cop${f.men > 1 ? 'ies' : 'y'}` : f.who;
    rows.push(`| ${j.title} | ${r.found.length} | ${r.found.map(x => `${x.name} (${x.events.length} jerks, ${x.screen}%)`).join(', ')} | ${r.stopped.map(x => `${x.name} ${x.stops.map(e => `${c2(e.t)} ${e.kind}`).join(', ')}`).join('; ')} | ${fz ? fz.found.map(x => `${x.name} (${x.frozen.map(f => `${who(f)} ${f.seconds} s`).join(', ')})`).join('; ') : 'not read'} | ${jolts.length} | ${jumps.length} | ${shakes}${tr.impacts?.length ? ` (+ ${tr.impacts.length} declared)` : ''} |`);
    lines.push(`\n## ${j.title} (bundle built ${tr.built?.split(/\s+/)[0] ?? stamp(j) ?? '?'}; ${tr.t.length} frames)\n`);
    if (r.stopped.length) lines.push(`STOP (the lens stops dead or starts hard within ${JITTER.stopIn} frames): ${r.stopped.flatMap(x => x.stops.map(e => `${x.name} ${c2(e.t)} s ${e.kind} (${e.speeds.join(', ')} m/s; the picture's motion ${e.from}% -> ${e.to}% a frame)`)).join('; ')}`, '');
    if (fz?.found.length) { lines.push('FROZEN (a person in the picture whose whole pose stands still):', '', '| Shot | Who | When | For | Size | Where |', '| --- | --- | --- | --- | --- | --- |');
      for (const x of fz.found) for (const f of x.frozen) lines.push(`| ${x.name} | ${who(f)} | ${c2(f.from)}-${c2(f.to)} s | ${f.seconds} s | ${Math.round(f.size * 100)}% | ${(f.places ?? [f.at]).slice(0, 8).map(a => a.join(' ')).join('; ')} |`); lines.push(''); }
    const horses = fz ? fz.shots.filter(x => x.horses.length) : [];
    if (horses.length) lines.push(`Still horses (crowd copies, no person; notes): ${horses.map(x => `${x.name} ${x.horses.length} (up to ${Math.max(...x.horses.map(h => h.seconds))} s)`).join('; ')}`, '');
    if (!r.found.length && !jolts.length && !jumps.length) { lines.push(`clean: no jerk outside impactCam's shakes (${shakes} recognised)`); continue; }
    if (r.found.length) { lines.push('JITTER (a lens that jerks twice or more in a shot):', '', '| Shot | When | Jerks | At its worst | Depth | Jerk times | Between them |', '| --- | --- | --- | --- | --- | --- | --- |');
      for (const x of r.found) lines.push(`| ${x.name} | ${clock(x.at)}-${clock(x.end)} | ${x.events.length} | ${x.screen}% of the picture (place ${x.place} cm/frame^2, aim ${x.aim}%, zoom ${x.fov} deg) | ${x.depth} m | ${x.events.map(e => c2(e.from) + (e.to > e.from ? '-' + c2(e.to) : '')).join(', ')} | ${x.smooth.place} mm/frame^2 |`); lines.push(''); }
    if (jolts.length) lines.push(`Jolts (one jerk in a shot; notes): ${jolts.map(e => `${e.shot} ${c2(e.from)} s ${e.screen}% (place ${e.place} cm, aim ${e.aim}%, zoom ${e.fov} deg)`).join('; ')}`, '');
    if (jumps.length) lines.push(`Jumps (the lens jumps inside a shot: a cut the shot list does not name; notes): ${jumps.map(e => `${e.shot} ${c2(e.t)} s ${e.move} m / ${e.turn} deg`).join('; ')}`, '');
  }
  const md = ['# JITTER, STOP and FROZEN sweep', '', `${path.relative(ROOT, EP ?? SK).split(path.sep).join('/')}, every bundle, written ${new Date().toISOString()} by film/scripts/grip-sweep.mjs: the lens of every frame posed (never drawn; film/scripts/lensPass.mjs) and judged by src/cinema/cineJitter.js lensJitter.`,
    `A spike: the lens's acceleration (its place's across the view, over the picture's depth: the median, shot by shot, of the distance to the nearest person in the picture; its aim's) turns round from one frame to the next by ${JITTER.screen}% of the picture's height or more, or its zoom by ${JITTER.fov} degrees; spikes within ${JITTER.gap} frames are one jerk; a shot with ${JITTER.events} jerks or more is a finding. Not judged: ${JITTER.pad} frames each side of a cut or a lens jump; impactCam's shakes (declared blows, pilot.impacts(), to ${JITTER.shakeAfter} s after; else a jerk that begins with its punch-in, fits its kick, or rings after one); pilot.lensAllow.`,
    `STOP: a lens that has travelled steadily for ${JITTER.stopHold} frames and stops dead within ${JITTER.stopIn} (to ${JITTER.stopTo * 100}% of its speed, staying stopped ${JITTER.stopRest} frames), or starts as hard; the picture's motion changing by ${JITTER.stopScreen}% of its height a frame or more. FROZEN: a person ${FROZEN.size * 100}% of the picture's height or more whose every joint and place stands still for ${FROZEN.last} s or more of a shot (src/cinema/cineStill.js); not a body lying, not pilot.stillAllow.`,
    '', '| Clip | JITTER shots | Which (jerks, worst) | STOP | FROZEN | Jolts | Jumps | impactCam shakes |', '| --- | --- | --- | --- | --- | --- | --- | --- |', ...rows, ...lines, ''].join('\n');
  fs.writeFileSync(path.join(OUT, 'JITTER.md'), md); say(`wrote ${path.join(OUT, 'JITTER.md')}`);
}
if (!flag('report')) {
  say(`grip sweep: ${JOBS.length} bundle(s), ${LANES} at a time`);
  const queue = [...JOBS];
  await Promise.all(Array.from({ length: LANES }, async () => { while (queue.length) await runOne(queue.shift()); }));
}
if (!LENS_ONLY) report();
if (JOBS.some(j => fs.existsSync(path.join(OUT, `${j.key}.lens.json`)))) jitterReport();
say('ALL DONE');
