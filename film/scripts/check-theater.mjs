// Check a built Theater Mode bundle the way a viewer meets it (film/guides/THEATER_MODE.md, "Speed"): serve it, open it
// headless, and report every file that fails to load (a missing texture pack turns every block into a flat colour),
// the seconds to the first playable frame, and the cost of a frame.
//   node film/scripts/check-theater.mjs <bundleDir> [--t=<seconds to draw>]
// Prints 'clean' when nothing is missing (a soundtrack.mp3 404 is expected when the bundle has no soundtrack).
import { chromium } from '@playwright/test';
import { spawn } from 'node:child_process';
import path from 'node:path';

const dir = path.resolve(process.argv[2] ?? '');
const tArg = process.argv.find(a => a.startsWith('--t='));
const srv = spawn(process.execPath, [path.join(dir, 'serve.mjs'), '--no-open'], { cwd: dir });
const url = await new Promise((res, rej) => {
  srv.stdout.on('data', d => { const m = String(d).match(/http:\/\/127\.0\.0\.1:\d+\//); if (m) res(m[0]); });
  setTimeout(() => rej(new Error('serve.mjs did not start')), 20000);
});
const browser = await chromium.launch({ channel: 'msedge', headless: true });
const T0 = Date.now(), secs = () => ((Date.now() - T0) / 1000).toFixed(1);
let problems = 0;
try {
  const page = await browser.newPage({ viewport: { width: 1360, height: 900 } });
  const bad = new Map();
  let bytes = 0, reqs = 0;
  page.on('response', r => { reqs++; bytes += +(r.headers()['content-length'] ?? 0); if (r.status() >= 400) bad.set(new URL(r.url()).pathname, r.status()); });
  page.on('requestfailed', r => bad.set(new URL(r.url()).pathname, 'failed'));
  page.on('console', m => { if (/baked|ms\b/.test(m.text())) console.log(`${secs().padStart(6)} s  ${m.text().slice(0, 120)}`); });
  await page.goto(url, { timeout: 120000 });
  await page.waitForFunction(() => window.pilot?.theater, null, { timeout: 600000 });
  console.log(`${secs().padStart(6)} s  ready to play: ${reqs} requests, ${(bytes / 1e6).toFixed(1)} MB`);
  const t = tArg ? Number(tArg.slice(4)) : null;
  const frame = await page.evaluate(at => {
    const th = window.pilot.theater, ch = th.chapters ?? [], t0 = at ?? (ch[Math.floor(ch.length / 2)]?.t ?? 30);
    const a = performance.now(); th.renderFrame(t0); const first = performance.now() - a;
    const b = performance.now(); th.renderFrame(t0 + 1 / 24); const second = performance.now() - b;
    return { t: t0, first, second, metrics: th.getMetrics?.() };
  }, t);
  console.log(`         frame at ${frame.t.toFixed(1)} s: first ${frame.first.toFixed(0)} ms (shaders), next ${frame.second.toFixed(0)} ms; quality ${frame.metrics?.quality}, sound ${frame.metrics?.audioMode}`);
  const missing = [...bad].filter(([u]) => !u.endsWith('/soundtrack.mp3'));
  const dirs = {};
  for (const [u, s] of missing) { const d = u.split('/').slice(0, -1).join('/') || '/'; (dirs[d] ??= []).push(`${u.split('/').pop()} ${s}`); }
  for (const [d, files] of Object.entries(dirs)) console.log(`missing  ${d}: ${files.length} file(s), e.g. ${files.slice(0, 4).join(', ')}`);
  problems = missing.length;
  console.log(problems ? `${problems} missing file(s)` : 'clean');
} finally { await browser.close(); srv.kill(); }
process.exitCode = problems ? 1 : 0;
