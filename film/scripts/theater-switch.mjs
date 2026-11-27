// Any run-time switch of a film page or a Theater bundle measured BOTH WAYS in one page load, turn about (one run differs
// from the next by up to a factor of two on a shared machine): the posing (CPU, from a frame's start to the stage's first
// render call), the whole frame with the GPU waited for (a pixel read back), each shot PLAYED by the Theater (frames
// drawn a second), and the middle frame of each shot both ways compared pixel by pixel.
//   node film/scripts/heavy.mjs node film/scripts/theater-switch.mjs <bundle | page.html> <out.md>
//        --a="<js run in the page for way A>" --b="<js for way B>" [--names=A,B] [--only=a|b] [--rounds=3] [--frames=8] [--plays=2] [--max=1.5]
// e.g. the fast layers watch of the skill tests (window.pilot.watch = { fresh, quick }; film/guides/THEATER_MODE.md):
//   --a="Object.assign(window.pilot.watch, { fresh: false, quick: false })" --b="Object.assign(window.pilot.watch, { fresh: true, quick: true })" --names=plain,quick
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import { spawn } from 'node:child_process';
import { writeFileSync, existsSync, statSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const args = process.argv.slice(2), flag = (k, d = null) => args.find(a => a.startsWith(`--${k}=`))?.slice(k.length + 3) ?? d;
const [target, out] = args.filter(a => !a.startsWith('--'));
const A = flag('a'), B = flag('b'), [NA, NB] = (flag('names', 'A,B')).split(','), ONLY = (flag('only', '') || '').split('|').filter(Boolean);
const ROUNDS = +flag('rounds', 3), FRAMES = +flag('frames', 8), PLAYS = +flag('plays', 2), MAX = +flag('max', 1.5);
if (!target || !out || !A || !B) { console.error('usage: node film/scripts/theater-switch.mjs <bundle | page> <out.md> --a=<js> --b=<js> [--names=A,B]'); process.exit(2); }
const isBundle = existsSync(target) && statSync(target).isDirectory();
const lines = [], say = s => { lines.push(s); console.log(s); }, save = () => writeFileSync(out, lines.join('\n') + '\n'), free = () => (os.freemem() / 2 ** 30).toFixed(1);
let close = () => {}, url, browser;
try {
  if (isBundle) {
    const root = path.resolve(target), srv = spawn(process.execPath, [path.join(root, 'serve.mjs'), '--no-open'], { cwd: root });
    const base = await new Promise((res, rej) => { srv.stdout.on('data', d => { const m = String(d).match(/http:\/\/127\.0\.0\.1:\d+\//); if (m) res(m[0]); }); setTimeout(() => rej(new Error('serve.mjs did not start')), 20000); });
    close = () => srv.kill(); url = `${base}?quality=cinema&refine=off`;
  } else {
    const server = await createServer({ configFile: false, root: path.resolve('.'), cacheDir: 'node_modules/.vite-film-keyframes', optimizeDeps: { entries: [target], include: ['three'], noDiscovery: true }, logLevel: 'error', server: { host: '127.0.0.1', port: 0, hmr: false } });
    await server.listen(); close = () => server.close(); url = `${server.resolvedUrls.local[0]}${target}?theater&quality=cinema&refine=off`;
  }
  browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });
  page.on('pageerror', e => say('PAGEERROR ' + e.message));
  await page.goto(url, { waitUntil: 'commit', timeout: 300000 });
  await page.waitForFunction(() => window.pilot?.theater && window.pilot?.debug?.stage, null, { timeout: 900000 });
  const head = await page.evaluate(([a, b]) => {
    const P = window.pilot, th = P.theater, R = P.debug.stage.renderer, gl = R.getContext(); th.setQuality('cinema'); th.pause?.();
    window.__way = { a: new Function(a), b: new Function(b) };
    const fb = gl.createFramebuffer(), tx = gl.createTexture(), px = new Uint8Array(4);
    { const keepT = gl.getParameter(gl.TEXTURE_BINDING_2D), keepF = gl.getParameter(gl.FRAMEBUFFER_BINDING);
      gl.bindTexture(gl.TEXTURE_2D, tx); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tx, 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, keepF); gl.bindTexture(gl.TEXTURE_2D, keepT); }
    const sync = () => { const keep = gl.getParameter(gl.READ_FRAMEBUFFER_BINDING); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, fb); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, keep); };
    let first = null; const r0 = R.render.bind(R); R.render = (s, c) => { if (first === null) first = performance.now(); return r0(s, c); };
    // one frame: [posing ms (start to the first render call), whole frame ms with the GPU waited for]
    window.__frame = t => { sync(); first = null; const s = performance.now(); th.renderFrame(t); sync(); const e = performance.now(); return [(first ?? e) - s, e - s]; };
    // the same frame both ways: how many pixels differ (by 1 level or more, and the largest difference)
    const W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, c2 = document.createElement('canvas'); c2.width = W; c2.height = H; const g2 = c2.getContext('2d', { willReadFrequently: true });
    const read = () => { g2.drawImage(R.domElement, 0, 0); return g2.getImageData(0, 0, W, H).data; };
    window.__same = t => { window.__way.a(); th.renderFrame(t); th.renderFrame(t); const A = read(); window.__way.b(); th.renderFrame(t); th.renderFrame(t); const B = read(); let n = 0, max = 0; for (let i = 0; i < A.length; i += 4) { const d = Math.max(Math.abs(A[i] - B[i]), Math.abs(A[i + 1] - B[i + 1]), Math.abs(A[i + 2] - B[i + 2])); if (d) n++; if (d > max) max = d; } return [n, max]; };
    return { shots: P.shots(), dur: P.story.duration };
  }, [A, B]);
  say(`# ${NA} against ${NB}: ${target}`); say('');
  say(`${new Date().toISOString()}; the cinema preset; headless Edge, 1600 x 900 window; ${free()} GB free at the start. Way ${NA}: \`${A}\`; way ${NB}: \`${B}\`. For each shot: ${ROUNDS} turns of ${FRAMES} frames each way across the shot (posing: from the frame's start to the stage's first render call, CPU; frame: the whole frame with the GPU waited for), medians; then the shot played by the Theater ${PLAYS} time(s) each way turn about (frames drawn a second, the median).`); say('');
  say(`| at | shot | posing ms: ${NA} | ${NB} | frame ms: ${NA} | ${NB} | played fps: ${NA} | ${NB} | the middle frame both ways: pixels that differ (largest) |`); say('| --- | --- | --- | --- | --- | --- | --- | --- | --- |');
  const med = a => { const s = [...a].sort((x, y) => x - y); return s.length ? +s[Math.floor((s.length - 1) / 2)].toFixed(1) : null; };
  const play = async (from, secs, way) => {
    await page.evaluate(([t, w]) => { const th = window.pilot.theater; th.pause?.(); window.__way[w](); th.seek(t); th.renderFrame(t); }, [from, way]); await page.waitForTimeout(120);
    const a = await page.evaluate(() => { const th = window.pilot.theater; th.play(); return [performance.now(), th.getMetrics().framesRendered]; });
    await page.waitForTimeout(Math.round(secs * 1000));
    const b = await page.evaluate(() => { const th = window.pilot.theater, m = th.getMetrics(); th.pause(); return [performance.now(), m.framesRendered]; });
    return (b[1] - a[1]) / ((b[0] - a[0]) / 1000);
  };
  const rows = [];
  for (const s of head.shots) {
    if (ONLY.length && !ONLY.some(n => String(s.name).includes(n))) continue;
    const end = s.end ?? head.dur, secs = Math.max(.4, Math.min(MAX, end - s.at - .1));
    const m = await page.evaluate(([a, b, R, F]) => {
      const out = { a: { pose: [], frame: [] }, b: { pose: [], frame: [] } }, ts = Array.from({ length: F }, (_, i) => a + (b - a) * (i + .5) / F);
      for (const w of ['a', 'b']) { window.__way[w](); window.__frame(ts[0]); }        // warm each way
      for (let r = 0; r < R; r++) for (const w of ['a', 'b']) { window.__way[w](); for (const t of ts) { const [p, f] = window.__frame(t); out[w].pose.push(p); out[w].frame.push(f); } }
      return out;
    }, [s.at, end, ROUNDS, FRAMES]);
    const same = await page.evaluate(t => window.__same(t), +((s.at + end) / 2).toFixed(3));
    const pa = [], pb = []; await play(s.at, .25, 'a'); await play(s.at, .25, 'b');
    for (let k = 0; k < PLAYS; k++) { pa.push(await play(s.at, secs, 'a')); pb.push(await play(s.at, secs, 'b')); }
    const row = { same, at: s.at, name: s.name, poseA: med(m.a.pose), poseB: med(m.b.pose), frameA: med(m.a.frame), frameB: med(m.b.frame), playA: med(pa), playB: med(pb) };
    rows.push(row);
    say(`| ${s.at.toFixed(2)} | ${s.name} | ${row.poseA} | ${row.poseB} | ${row.frameA} | ${row.frameB} | ${row.playA} (${pa.map(x => x.toFixed(1)).join(', ')}) | ${row.playB} (${pb.map(x => x.toFixed(1)).join(', ')}) | ${same[0]} (${same[1]}) |`); save();
  }
  await page.evaluate(() => window.__way.b());
  const sum = k => rows.reduce((n, r) => n + (r[k] ?? 0), 0) / Math.max(1, rows.length);
  say(''); say(`${rows.length} shots; mean over the shots: posing ${sum('poseA').toFixed(1)} -> ${sum('poseB').toFixed(1)} ms, frame ${sum('frameA').toFixed(1)} -> ${sum('frameB').toFixed(1)} ms, played ${sum('playA').toFixed(1)} -> ${sum('playB').toFixed(1)} fps; middle frames that differ between the ways: ${rows.filter(r => r.same[0]).length}; ${free()} GB free at the end.`);
  writeFileSync(out.replace(/\.md$/, '.json'), JSON.stringify(rows, null, 1));
} catch (e) { say('FAILED ' + (e.stack ?? e.message)); process.exitCode = 1; } finally { await browser?.close(); await close(); save(); }
