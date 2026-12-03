// BUILD_TRIALS: open an arm's Theater bundle once, fail fast on a load error, and keep what the harness reports
// (window.__trialReport: runtime errors of every shot module, the copies each shot leaves out, the mounts assigned), the
// draw calls of one frame a shot, and the console's errors. Run inside the cycle's heavy hold (cycle.sh), before the frames.
//   node film/guides/tests/BUILD_TRIALS/tools/load-check.mjs <bundleDir> <out.json>
// Exit 0: the reel loaded and no shot module threw; 3: it loaded but a shot module threw (the frames are still drawn);
// 1: it did not load.
import { chromium } from '@playwright/test';
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import path from 'node:path';

const [bundle, outFile] = process.argv.slice(2);
if (!bundle || !outFile) { console.error('usage: load-check.mjs <bundleDir> <out.json>'); process.exit(2); }
const dir = path.resolve(bundle), report = { bundle, ok: false, readyS: null, pageErrors: [], consoleErrors: [], trial: null, cost: [] };
const srv = spawn(process.execPath, [path.join(dir, 'serve.mjs'), '--no-open'], { cwd: dir });
const browser = await chromium.launch({ channel: 'msedge', headless: true });
let code = 1;
try {
  const url = await new Promise((res, rej) => { srv.stdout.on('data', d => { const m = String(d).match(/http:\/\/127\.0\.0\.1:\d+\//); if (m) res(m[0]); }); setTimeout(() => rej(new Error('serve.mjs did not start')), 30000); });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('pageerror', e => report.pageErrors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') report.consoleErrors.push(m.text().slice(0, 500)); });
  const t0 = Date.now();
  await page.goto(url, { timeout: 600000 });
  await Promise.race([
    page.waitForFunction(() => window.pilot?.theater, null, { timeout: 600000 }),
    new Promise((_, rej) => page.on('pageerror', e => rej(new Error('page error before ready: ' + e.message)))),
  ]);
  report.readyS = +((Date.now() - t0) / 1000).toFixed(1);
  report.trial = await page.evaluate(() => JSON.parse(JSON.stringify(window.__trialReport ?? null)));
  report.cost = await page.evaluate(() => (window.pilot.debug?.shots ?? []).map(s => { const t = s.at + s.len / 2; let c = null; try { c = window.pilot.frameCost(t); } catch (e) { c = { error: e.message }; } return { id: s.id, t: +t.toFixed(3), ...c }; }));
  report.ok = true;
  // --focus=<file>: the focus count (CAMERA_SHOTS 21): per shot the most people readable on one frame and the softest of its few
  const focusOut = process.argv.find(a => a.startsWith('--focus='))?.slice(8);
  if (focusOut) { const tf = Date.now(); try { const focus = await page.evaluate(() => window.pilot.focusReport({ step: 3 })); writeFileSync(focusOut, JSON.stringify(focus, null, 1)); console.log(`focus: ${focus.length} shots in ${((Date.now() - tf) / 1000).toFixed(0)} s`); for (const r of focus) console.log(`  ${r.id}${r.big ? ' (big)' : ''}: most readable ${r.most.all} (figures ${r.most.figures}, copies ${r.most.copies}) at f${r.most.f}; softest of the few ${r.softest ? `${r.softest.name} ${(+r.softest.blur || 0).toFixed?.(1) ?? r.softest.blur} px, share ${(+r.softest.share).toFixed(3)} at f${r.softest.f}` : '-'}; copies left out ${r.kept}`); } catch (e) { console.log('focus FAILED: ' + e.message); } }
  code = report.trial?.errors?.length ? 3 : 0;
} catch (e) { report.fatal = e.message; }
finally { await browser.close(); srv.kill(); }
writeFileSync(outFile, JSON.stringify(report, null, 2));
console.log(`load-check: ${report.ok ? `ready in ${report.readyS} s` : `FAILED: ${report.fatal}`}; ${report.trial?.errors?.length ?? 0} shot error(s); ${report.pageErrors.length} page error(s)`);
for (const e of [...(report.trial?.errors ?? []), ...report.pageErrors]) console.log('  ' + e);
for (const c of report.cost) console.log(`  ${c.id}: ${c.calls ?? '?'} draw calls at ${c.t} s`);
process.exit(code);
