// The flicker check of a built Theater bundle, short enough to run after every build (the user, 2026-12-28, on two map flags of episode 3, clip 12b, in one plane: "I thought you have a general solution to prevent this?").
//   node film/scripts/job-slots.mjs --run=page -- node film/scripts/flicker-sweep.mjs <bundle folder> [--every=1] [--min=12] [--crowd-min=100] [--out=<folder for pictures>] [--from=s] [--to=s]
// What the other two do not see: the block mesher's test (tests/coplanarFaces.test.js) knows only the world's blocks, and the costumes' depth steps only what a figure wears. A clip's own props (flags, letters, banners, a thing
// moved until it lies in another) are neither. This one asks the picture: at every step of the clip, flickerPass.mjs draws the frame's nearest and second surface and counts the pixels where two of them lie in one plane.
// It looks at every shot (its start, its end, and each --every seconds between), so a thing that moves INTO another's plane inside a shot is found too. Exit 1 with findings (the times, the two meshes, the pixels), 0 when clean, 2 when it could not look.
import { chromium } from '@playwright/test';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { measureFlicker } from './flickerPass.mjs';
const [dir0, ...rest] = process.argv.slice(2), opt = (k, d) => rest.find(a => a.startsWith(`--${k}=`))?.slice(k.length + 3) ?? d;
if (!dir0) { console.error('usage: flicker-sweep.mjs <bundle folder> [--every=1] [--min=12] [--out=folder]'); process.exit(2); }
const dir = path.resolve(dir0), EVERY = +opt('every', 1), MIN = +opt('min', 12), CROWD = +opt('crowd-min', 100), OUT = opt('out', null), T0 = Date.now();
if (OUT) mkdirSync(OUT, { recursive: true });
const srv = spawn(process.execPath, [path.join(dir, 'serve.mjs'), '--no-open'], { cwd: dir }), browser = await chromium.launch({ channel: 'msedge', headless: true }); let code = 2;
try {
  const url = await new Promise((res, rej) => { srv.stdout.on('data', d => { const m = String(d).match(/http:\/\/127\.0\.0\.1:\d+\//); if (m) res(m[0]); }); setTimeout(() => rej(new Error('the bundle\'s server did not start')), 30000); });
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  await page.goto(url + (OUT ? '' : '?draw=off'), {   // (posed, not drawn: the pass draws what it needs)
    timeout: 300000 }); await page.waitForFunction(() => window.pilot?.theater, null, { timeout: 300000 });
  await page.evaluate(() => window.pilot.theater.setQuality('fast'));
  const { shots, end } = await page.evaluate(() => ({ shots: (window.pilot.shotsList ?? window.pilot.shots ?? []).map(s => ({ name: s.name, at: s.at ?? s.from })), end: window.pilot.theater.getMetrics().clipTo }));
  const from = +opt('from', 0), to = Math.min(end, +opt('to', end)), S = shots.filter(s => Number.isFinite(s.at)), times = new Set();
  S.forEach((s, i) => { times.add(+(s.at + .05).toFixed(2)); times.add(+((S[i + 1]?.at ?? end) - .08).toFixed(2)); }); for (let t = .5; t < end; t += EVERY) times.add(+t.toFixed(2));
  const found = new Map(); let n = 0, seen = 0, skipped = null;
  for (const t of [...times].filter(t => t >= from && t <= to).sort((a, b) => a - b)) {
    await page.evaluate(t => { const th = window.pilot.theater; th.seek(t); return th.renderFrame(t); }, t);
    const m = await page.evaluate(measureFlicker, { overlay: !!OUT }); if (m.skipped) { skipped = m.skipped; break; } n++; seen += m.seen;
    const inst = m.top.length && m.top.every(p => p.instanced); if (m.px < (inst ? CROWD : MIN)) continue;   // (a crowd's copies: some pixels on each of a hundred small soldiers, which nobody sees; a thing by itself counts from 12)
    const shot = [...S].reverse().find(s => s.at <= t)?.name ?? '?', pair = m.top[0], k = `${shot}|${[pair.a, pair.b].sort().join('|')}`, f = found.get(k) ?? { shot, a: pair.a, b: pair.b, px: 0, from: t, to: t };
    if (m.px > f.px && OUT) await page.screenshot({ type: 'jpeg', quality: 85, path: path.join(OUT, `${shot}-${t}.jpg`) });
    f.px = Math.max(f.px, m.px); f.to = t; found.set(k, f);
  }
  if (skipped || !n || !seen) console.log(`NOT CHECKED: ${skipped ?? 'the pass drew no surface'}`);
  else { const L = [...found.values()].sort((a, b) => b.px - a.px); for (const f of L) console.log(`FLICKER ${f.shot} ${f.from}-${f.to} s: ${f.px} px (of 960 x 540): ${f.a}  AND  ${f.b}`);
    console.log(L.length ? `${L.length} finding(s): two surfaces in one plane` : 'clean', `(${n} frames, ${Math.round((Date.now() - T0) / 1000)} s)`); code = L.length ? 1 : 0; }
} catch (e) { console.log('NOT CHECKED: ' + e.message.slice(0, 300)); } finally { await browser.close(); srv.kill(); }
process.exit(code);
