// Check the camera work of a film's fights against film/guides/CAMERA_SHOTS.md:
//   - pace: inside each battle window the shots average 1.5-2.5 s, none longer than 2.5 s (3.5 s for a declared hold),
//     none shorter than 0.4 s;
//   - impact: every heavy blow the camera sees shakes the lens and punches it in; every landed medium blow shakes it;
//   - hit-stop: the two bodies of a heavy blow hold the contact pose for at least 3 frames, of a medium one for 2, a parry 1;
//   - knockback: a body thrown by a blow stays in the picture for most of its flight;
//   - the shot grammar (section 16 of the guide; the film provides window.pilot.checkCamera, which is
//     cineCamera.js auditCamera over its shots and its plan): every frame of every shot is drawn and the lens read
//     from the camera itself. A locked camera (the picture moves under 2% of its height a second), a move eased to
//     rest, a subject's face or the top of its head outside the visible picture (the letterbox counted), less than a
//     third of a weapon in the picture where the shot shows it, a head hidden behind a body, a face turned away from
//     the lens (the back of a head; more than 72 degrees off in a close-up, a two-shot or a hero), a figure a shot shows
//     whole running past the frame, a shot outside its kind's size, lens height or Dutch tilt, a whip-in that is not
//     smeared or does not settle, and over the film: the pace (median 0.8-1.4 s, holds at most a quarter of the
//     shots, nothing over 4 s), too few low shots (40%) and too few tilted ones (15%). Each limit is the reference
//     trailer's number (CAMERA_LIMITS, SHOT_KINDS, TRAILER_PACE in src/cinema/cineShots.js).
// A window that says pace: 'fight' is a sword fight seen close (CAMERA_SHOTS.md, the note of 2026-11-27): its shots are paced by FIGHT_PACE
// (cineShots.js: 0.3-0.8 s, none under 8 frames), and its blows by fightTier (cineCamera.js): a blow met by a blade, a board or the air
// (res parry/block/bind/dodge/miss, or on blade/board/air) has no hit-stop and is not a landed blow, and the finisher (finisher: true) is
// played in slow motion, never a hit-stop. (Before 2026-12-01 the check held every window to a battle's pace and a landed blow's stop:
// the closed sword-fight test and the army-rush-battle's close fights were reported for following the guide.)
// The film page provides window.pilot.impacts() -> [{ t, weight, res?, by?, to?, at?: [x, y, z], felt?, hero? }]
// and may provide window.pilot.combat() -> [{ from, to, name?, holds?: [shot names] }] (else the windows come from
// the impacts). The bodies are found by name in pilot.cast, the lens is pilot.camera.
//   node film/scripts/check-film-camera.mjs broken-blocks-gemini4.html [--from=s --to=s] [--pace-only] [--json] [--query=camera=v2]
//   --grammar-only: the shot grammar alone; --no-grammar: the fights alone; --table: each shot's numbers
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import path from 'node:path';
import { recordCheck } from './checkStamps.mjs';
import { cutPace, combatWindows } from '../../src/cinema/cineCamera.js';
import { FIGHT_PACE } from '../../src/cinema/cineShots.js';
import { clipQuery } from './clipQuery.mjs'; // --clip: set up only the stretch this check sweeps (film/BUILDER_CRITIC.md, speed-up 1)

const args = Object.fromEntries(process.argv.slice(3).map(a => a.replace(/^--/, '')).map(a => { const i = a.indexOf('='); return i < 0 ? [a, true] : [a.slice(0, i), a.slice(i + 1)]; }));
const page_ = process.argv[2];
if (!page_ || page_.startsWith('--')) throw new Error('usage: node film/scripts/check-film-camera.mjs <page.html> [--from=s --to=s] [--pace-only] [--json]');
let FPS = 24; // the film's own rate when it says it (pilot.fps or pilot.story.fps): a stop of 3 frames at 30 fps is 2.4 frames of a 24 fps grid
const server = await createServer({ configFile: false, root: path.resolve('.'), cacheDir: 'node_modules/.vite-film-keyframes', optimizeDeps: { entries: [page_], include: ['three'], noDiscovery: true }, logLevel: 'warn', server: { host: '127.0.0.1', port: 3023, hmr: false, watch: { ignored: ['**/outputs/**'] } } });
let browser;
try {
  await server.listen();
  browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1360, height: 960 } });
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?${clipQuery()}samples=1${typeof args.query === 'string' ? '&' + args.query : ''}`, { waitUntil: 'commit', timeout: 300000 });
  await page.waitForFunction(() => window.pilot?.ready && window.pilot?.renderFrame, null, { timeout: 600000 }).catch(e => { console.error(errors.join('\n')); throw e; });
  const film = await page.evaluate(() => ({
    shots: window.pilot.shots(),
    impacts: window.pilot.impacts?.() ?? null,
    combat: window.pilot.combat?.() ?? null,
    hasCamera: !!window.pilot.camera,
    hasGrammar: typeof window.pilot.checkCamera === 'function',
    fps: window.pilot.fps ?? window.pilot.story?.fps ?? null,
  }));
  if (film.fps > 0) FPS = film.fps;
  if (!film.impacts && film.hasGrammar) film.impacts = [];
  if (!film.impacts) throw new Error(`${page_} declares no window.pilot.impacts(): the check needs the film's blows (CAMERA_SHOTS.md, "Checks")`);
  if (!film.hasCamera) throw new Error('pilot.camera is missing: the page must be built on claudeDirector.js mount()');
  const from = args.from !== undefined ? +args.from : -Infinity, to = args.to !== undefined ? +args.to : Infinity;
  let windows = film.combat ?? combatWindows(film.impacts);
  if (args.from !== undefined || args.to !== undefined) windows = windows.map(w => ({ ...w, from: Math.max(w.from, from), to: Math.min(w.to, to) })).filter(w => w.to - w.from > 1);
  const problems = [], notes = [];

  const fights = !args['grammar-only'];
  // 1. Pace
  const isFight = w => w.pace === 'fight';
  const pace = fights ? windows.map(w => ({ ...cutPace(film.shots, [w], isFight(w) ? { max: FIGHT_PACE.max, min: FIGHT_PACE.min, hold: FIGHT_PACE.max, target: FIGHT_PACE.median } : {})[0], fight: isFight(w) })) : [];
  for (const w of pace) {
    const tag = `pace ${w.name}`, [lo, hi] = w.fight ? [FIGHT_PACE.median[0] - .05, FIGHT_PACE.median[1] + .05] : [1.2, 2.5];
    if (w.mean > hi || w.mean < lo) problems.push({ kind: 'pace', t: w.from, what: `${tag}: ${w.shots.length} shots average ${w.mean} s (want ${w.fight ? `${FIGHT_PACE.median[0]}-${FIGHT_PACE.median[1]} s, a sword fight seen close (FIGHT_PACE)` : '1.5-2.5 s'})` });
    for (const s of w.long) problems.push({ kind: 'pace', t: s.at, what: `shot "${s.name}" runs ${s.len} s in a ${w.fight ? 'sword fight' : 'battle'} (max ${w.fight ? FIGHT_PACE.max : 2.5} s${w.fight ? '' : '; 3.5 s if declared a hold'})` });
    for (const s of w.short) problems.push({ kind: 'pace', t: s.at, what: `shot "${s.name}" runs ${s.len} s (under ${w.fight ? `${Math.round(FIGHT_PACE.min * 30 + .01)} frames` : '0.4 s'} reads as a glitch, not a cut)` });
  }

  // 2-4. Impacts, measured frame by frame
  let measured = [];
  if (!args['pace-only'] && fights) {
    const blows = film.impacts.filter(i => i.t >= from && i.t <= to && windows.some(w => i.t >= w.from && i.t <= w.to))
      .filter(i => (i.weight ?? 2) >= 3 || ((i.weight ?? 2) >= 2 && !['block', 'dodge', 'miss'].includes(i.res)) || i.res === 'launch');
    console.log(`measuring ${blows.length} blows in ${windows.length} battle window(s)...`);
    measured = await page.evaluate(async ({ blows, FPS }) => {
      const P = window.pilot, cam = P.camera, V = cam.position.constructor;
      const byName = n => n && P.cast?.find(a => a.name === n);
      const sig = a => { if (!a || !a.visible) return null; const out = []; a.updateMatrixWorld(true); a.traverse(o => { if (o.isMesh && out.length < 48) { const p = o.getWorldPosition(new V()); out.push(p.x, p.y, p.z); } }); return out; };
      const same = (a, b) => a && b && a.length === b.length && a.every((x, i) => Math.abs(x - b[i]) < .002);
      const shotAt = t => P.shots().findLast(s => t >= s.at)?.name;
      const sample = (t, i) => {
        P.renderFrame(t); cam.updateMatrixWorld(); cam.updateProjectionMatrix?.();
        const anchor = i.at ? new V(...i.at) : cam.getWorldDirection(new V()).multiplyScalar(8).add(cam.position);
        const n = anchor.clone().project(cam);
        return { t, shot: shotAt(t), fov: cam.fov, ndc: [n.x, n.y], seen: n.z < 1 && Math.abs(n.x) <= 1 && Math.abs(n.y) <= 1, by: sig(byName(i.by)), to: sig(byName(i.to)) };
      };
      const out = [];
      for (const i of blows) {
        const f0 = Math.ceil(i.t * FPS - 1e-6);
        const pre = sample((f0 - 1) / FPS, i);
        const post = []; for (let k = 0; k < 8; k++) post.push(sample((f0 + k) / FPS, i));
        // the shake: the longest run of frames in one shot among the first 8, its anchor against a straight line
        const groups = []; for (const s of post) { const g = groups.at(-1); if (g && g[0].shot === s.shot) g.push(s); else groups.push([s]); }
        const g = groups.reduce((a, b) => (b.length > a.length ? b : a));
        let residual = null;
        if (g.length >= 4) {
          const n = g.length, xs = g.map((_, k) => k), mx = (n - 1) / 2;
          residual = 0;
          for (const c of [0, 1]) {
            const ys = g.map(s => s.ndc[c]), my = ys.reduce((a, b) => a + b, 0) / n;
            const sl = xs.reduce((a, x, k) => a + (x - mx) * (ys[k] - my), 0) / xs.reduce((a, x) => a + (x - mx) ** 2, 0);
            for (let k = 0; k < n; k++) residual = Math.max(residual, Math.abs(ys[k] - (my + sl * (k - mx))));
          }
        }
        const base = Math.max(...g.map(s => s.fov), pre.shot === g[0].shot ? pre.fov : 0);
        const punch = 1 - Math.min(...g.map(s => s.fov)) / base;
        // the hit-stop: frames from the first one after the contact that keep its pose (both bodies)
        let held = null;
        if (post[0].by || post[0].to) { held = 1; while (held < post.length && (!post[0].by || same(post[held].by, post[0].by)) && (!post[0].to || same(post[held].to, post[0].to))) held++; }
        // the knockback: is the one thrown in the picture through the flight?
        let flight = null;
        if (i.res === 'launch' && byName(i.to)) {
          let seen = 0, n = 0;
          for (let d = .1; d <= .9; d += .1) { P.renderFrame(i.t + d); cam.updateMatrixWorld(); const a = byName(i.to); if (!a.visible) continue; const p = a.getWorldPosition(new V()); p.y += 1; const q = p.project(cam); n++; if (q.z < 1 && Math.abs(q.x) <= 1 && Math.abs(q.y) <= 1) seen++; }
          flight = n ? seen / n : null;
        }
        out.push({ t: +i.t.toFixed(2), weight: i.weight ?? 2, res: i.res, on: i.on, finisher: !!i.finisher, fight: !!i.fight, by: i.by, to: i.to, felt: !!i.felt, shot: g[0].shot, frames: g.length, seen: post[0].seen || g[0].seen, residual: residual === null ? null : +residual.toFixed(4), punch: +punch.toFixed(3), held, flight: flight === null ? null : +flight.toFixed(2) });
        await new Promise(r => setTimeout(r, 0));
      }
      return out;
    }, { blows: blows.map(i => ({ ...i, fight: windows.some(w => isFight(w) && i.t >= w.from && i.t <= w.to) })), FPS });
    for (const m of measured) {
      const who = `${m.by ?? '?'}->${m.to ?? '?'} ${m.res ?? ''} (w${m.weight})`.trim();
      // (in a sword fight, fightTier: a blow on a blade, a board or the air is not landed and stops nothing; the finisher is slow motion)
      const steel = ['parry', 'block', 'bind', 'dodge', 'miss'].includes(m.res) || ['blade', 'board', 'air'].includes(m.on);
      const heavy = m.weight >= 3, landed = m.fight ? !steel : !['block', 'dodge', 'miss'].includes(m.res);
      if (!m.seen && !m.felt) { if (heavy) notes.push({ t: m.t, what: `heavy blow ${who} lands out of the picture (shot "${m.shot}")` }); }
      else if (m.residual === null) notes.push({ t: m.t, what: `blow ${who}: cut within 4 frames, shake not measured` });
      else {
        const shook = m.residual >= (heavy ? .01 : .004) || m.punch >= .03;
        if (!shook && (heavy || landed)) problems.push({ kind: 'shake', t: m.t, what: `${heavy ? 'heavy' : 'medium'} blow ${who} in "${m.shot}": the lens does not shake (jitter ${m.residual} of the frame, punch ${(m.punch * 100).toFixed(1)}%)` });
        if (heavy && m.seen && m.punch < .03) problems.push({ kind: 'punch', t: m.t, what: `heavy blow ${who} in "${m.shot}": no punch-in (${(m.punch * 100).toFixed(1)}%, want 5-8%)` });
      }
      if (m.fight && m.finisher) notes.push({ t: m.t, what: `blow ${who}: the finisher of a sword fight, played in slow motion, not stopped (fightTier)` });
      else if (m.held !== null && landed && m.res !== 'ram') {
        const need = heavy ? 3 : m.res === 'parry' ? 1 : 2;
        if (m.held < need) problems.push({ kind: 'hit-stop', t: m.t, what: `${heavy ? 'heavy' : m.res === 'parry' ? 'parry' : 'medium'} blow ${who}: the bodies hold the contact ${m.held} frame(s) (want ${need}${heavy ? '-4' : m.res === 'parry' ? '' : '-3'})` });
      } else if (m.held === null && (m.by || m.to) && landed) notes.push({ t: m.t, what: `blow ${who}: bodies not in pilot.cast, hit-stop not measured` });
      if (m.flight !== null && m.flight < .5) problems.push({ kind: 'knockback', t: m.t, what: `${m.to} thrown by ${m.by} is in the picture for ${Math.round(m.flight * 100)}% of the flight (want most of it)` });
    }
  }

  // 5. Uncommanded camera/ground jitter outside impactCam windows (CAMERA_SHOTS.md §4 Tracking stability)
  if (!args['pace-only'] && fights) {
    const quietJitter = await page.evaluate(async ({ impacts, FPS, from, to }) => {
      const P = window.pilot, cam = P.camera, out = [];
      const calm = t => !impacts.some(i => t >= i.t - .02 && t <= i.t + .70);
      for (const sh of P.shots()) {
        const a = Math.max(sh.at + .12, from), b = Math.min(sh.end - .12, to);
        if (b - a < .4) continue;
        // Sample middle 0.7 s segment if calm to catch un-damped gait bounce / near-ground start shake
        const mid0 = Math.max(a, (a + b) / 2 - .35), mid1 = Math.min(b, mid0 + .70);
        const ys = [];
        let ok = true;
        for (let t = mid0; t <= mid1 + 1e-6; t += 1 / FPS) {
          if (!calm(t)) { ok = false; break; }
          P.renderFrame(t); cam.updateMatrixWorld();
          ys.push(cam.position.y);
        }
        if (!ok || ys.length < 6) continue;
        const d2 = [];
        for (let i = 1; i < ys.length - 1; i++) d2.push(ys[i + 1] - 2 * ys[i] + ys[i - 1]);
        let flips = 0, peak = 0;
        for (let i = 1; i < d2.length; i++) {
          // a reversal counts when both of its sides are a real step (0.02 m/f²): an oscillation has three of those in
          // a row; one commanded move (a crane down in 4 frames: one big reversal) beside the handheld drift's tiny ones
          // is not jitter (the camera-shots test's whip out to a ground-level wide was reported as "3 reversals")
          const step = Math.min(Math.abs(d2[i]), Math.abs(d2[i - 1]));
          if (Math.sign(d2[i]) && Math.sign(d2[i]) === -Math.sign(d2[i - 1]) && step >= .02) {
            flips++;
            peak = Math.max(peak, step);
          }
        }
        if (flips >= 3 && peak >= .02) {
          out.push({ shot: sh.name, t: +mid0.toFixed(2), flips, peak: +peak.toFixed(3) });
        }
      }
      return out;
    }, { impacts: film.impacts, FPS, from: Number.isFinite(from) ? from : 0, to: Number.isFinite(to) ? to : 1e6 });
    for (const j of quietJitter) {
      problems.push({ kind: 'jitter', t: j.t, what: `shot "${j.shot}": uncommanded vertical camera jitter (${j.flips} reversals, ${j.peak} m/f²)` });
    }
  }

  // 6. The shot grammar: sizes, heights, tilts, moves, what is in the picture, the pace of the whole film
  let grammar = null;
  if (!args['pace-only'] && !args['no-grammar']) {
    if (!film.hasGrammar) notes.push({ t: 0, what: 'the film has no window.pilot.checkCamera: its shots are not measured against the shot grammar (CAMERA_SHOTS.md section 16)' });
    else {
      console.log('measuring every frame of every shot...');
      grammar = await page.evaluate(async o => { const r = await window.pilot.checkCamera(o); return { problems: r.problems, shots: r.shots.map(s => ({ name: s.name, at: s.at, end: s.end, kind: s.kind, summary: s.summary })) }; }, { ...(args.from !== undefined ? { from } : {}), ...(args.to !== undefined ? { to } : {}) });
      for (const p of grammar.problems) problems.push({ kind: p.kind, t: p.t, what: `"${p.shot}": ${p.what}` });
      if (args.table) {
        const n = (x, d = 2) => (Number.isFinite(x) ? x.toFixed(d) : '-').padStart(6);
        console.log('');
        console.log('shot                                             len    kind        flow%/s  m/s   tilt  peak  lens   size   peak  facing weapon-out face-out hidden box-out');
        for (const s of grammar.shots) { const m = s.summary; console.log(`${s.name.slice(0, 46).padEnd(46)} ${n(s.end - s.at)}  ${s.kind.padEnd(10)} ${n(m.flow * 100, 1)} ${n(m.speed)} ${n(m.tilt, 1)} ${n(m.peakTilt, 1)} ${n(m.lens)} ${n(m.size)} ${n(m.peak)} ${n(m.facing)} ${String(m.weaponOut.n).padStart(6)}  ${String(m.faceOut.n).padStart(6)} ${String(m.hidden.n).padStart(6)} ${String(m.boxOut.n).padStart(6)}`); }
        const L = grammar.shots.map(s => s.end - s.at).sort((a, b) => a - b), med = L.length % 2 ? L[L.length >> 1] : (L[L.length / 2 - 1] + L[L.length / 2]) / 2;
        console.log(`${grammar.shots.length} shots, median ${med.toFixed(2)} s; low (lens under half the subject's height): ${grammar.shots.filter(s => s.summary.lens < .5).length}; tilted 8 degrees or more: ${grammar.shots.filter(s => s.summary.tilt >= 8).length}`);
      }
    }
  }

  problems.sort((a, b) => a.t - b.t);
  if (args.json) console.log(JSON.stringify({ pace, measured, grammar, problems, notes }, null, 1));
  console.log('\nbattle windows:');
  for (const w of pace) console.log(`  ${String(w.name).padEnd(16)} ${w.from.toFixed(1)}-${w.to.toFixed(1)} s  ${w.shots.length} shots, mean ${w.mean} s, ${w.long.length} too long, ${w.short.length} too short`);
  if (measured.length) {
    const n = k => measured.filter(k).length;
    console.log(`blows measured: ${measured.length}; seen ${n(m => m.seen)}; shaken ${n(m => m.residual >= .004 || m.punch >= .03)}; hit-stop measured ${n(m => m.held !== null)}`);
  }
  if (notes.length) { console.log(`\nnotes (${notes.length}):`); for (const x of notes.slice(0, 40)) console.log(`  ${String(x.t).padStart(7)} s  ${x.what}`); if (notes.length > 40) console.log(`  ... ${notes.length - 40} more`); }
  console.log('');
  for (const p of problems) console.log(`${p.kind.padEnd(10)} ${String(p.t).padStart(7)} s  ${p.what}`);
  console.log(problems.length ? `${problems.length} problem(s)` : 'clean');
  if (errors.length) console.error(errors.join('\n'));
  await recordCheck(page_, 'camera', { problems: problems.length, from: Number.isFinite(from) ? from : 0, to });
  process.exitCode = problems.length ? 1 : 0;
} finally { await browser?.close(); await server.close(); }
