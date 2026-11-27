// What every shot of a film costs to draw in Theater Mode, and which shots are over the budget
// (film/guides/THEATER_MODE.md, "Keeping the frame rate"; src/cinema/cineCompact.js).
//   node film/scripts/heavy.mjs node film/scripts/check-theater-draws.mjs <page.html | bundle folder> [--frame=700] [--figure=60] [--quality=cinema] [--query=a=1&b=2] [--json=out.json]
// A page is served by the dev server with ?theater; a bundle folder (the one with serve.mjs) by its own server.
// For every shot, at a quarter, the middle and three quarters of it, the frame is drawn and counted at the WebGL
// calls themselves (so it holds for any film, whatever it draws with):
//   draws        draw calls of the whole frame: the picture, every shadow map, the lens, bloom. A frame that draws its
//                scene N times (a smear) is shown as NxD and judged by D, the draws of one render
//   uniforms     uniform uploads: what a draw with a material of its own costs (each one refreshes its material)
//   programs     switches of shader program
//   figures      figures of the cast in the shot, and the most draws any one of them takes in the picture
//                (a figure of the cast kit is 170-300 as built, 30-55 after compactFigure)
//   ms           a frame, median of 5 one after another with the GPU waited for (a pixel read back)
// A shot is OVER when its frame takes more than --frame draws (700) or a figure in it more than --figure (60): the
// budget of src/cinema/cineCompact.js (DRAW_BUDGET), from measurements on an Iris Xe laptop: a Cinema frame with nothing
// in it is about 24 ms of GPU, a draw with a material of its own about 18 microseconds, and 33 ms is 30 frames a second.
// Prints `clean` when no shot is over. The page needs window.pilot.theater; figures are counted when it has
// window.pilot.cast (the director gives it) and the camera (pilot.camera).
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import { spawn } from 'node:child_process';
import { existsSync, statSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DRAW_BUDGET } from '../../src/cinema/cineCompact.js';

const args = process.argv.slice(2), flag = (k, d = null) => args.find(a => a.startsWith(`--${k}=`))?.slice(k.length + 3) ?? d;
const target = args.find(a => !a.startsWith('--'));
if (!target) { console.error('usage: node film/scripts/check-theater-draws.mjs <page.html | bundle folder> [--frame=700] [--figure=60]'); process.exit(2); }
const FRAME = +flag('frame', DRAW_BUDGET.frame), FIGURE = +flag('figure', DRAW_BUDGET.figure), quality = flag('quality', 'cinema'), query = flag('query', ''), json = flag('json');
const isBundle = existsSync(target) && statSync(target).isDirectory();
let close = () => {}, url, browser, over = 0;
try {
  if (isBundle) {
    const root = path.resolve(target), srv = spawn(process.execPath, [path.join(root, 'serve.mjs'), '--no-open'], { cwd: root });
    const base = await new Promise((res, rej) => { srv.stdout.on('data', d => { const m = String(d).match(/http:\/\/127\.0\.0\.1:\d+\//); if (m) res(m[0]); }); setTimeout(() => rej(new Error('serve.mjs did not start')), 20000); });
    close = () => srv.kill(); url = `${base}?quality=${quality}${query ? '&' + query : ''}`;
  } else {
    const server = await createServer({ configFile: false, root: path.resolve('.'), cacheDir: 'node_modules/.vite-film-keyframes', optimizeDeps: { entries: [target], include: ['three'], noDiscovery: true }, logLevel: 'error', server: { host: '127.0.0.1', port: 0, hmr: false } });
    await server.listen(); close = () => server.close(); url = `${server.resolvedUrls.local[0]}${target}?theater&quality=${quality}${query ? '&' + query : ''}`;
  }
  browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });
  page.on('pageerror', e => console.log('PAGEERROR ' + e.message));
  // count at the WebGL calls, before the page makes its context
  await page.addInitScript(() => {
    const C = { draws: 0, uniforms: 0, programs: 0 }, P = WebGL2RenderingContext.prototype;
    for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced', 'drawRangeElements']) { const f = P[k]; P[k] = function (...a) { C.draws++; return f.apply(this, a); }; }
    for (const k of Object.getOwnPropertyNames(P)) if (/^uniform(?!Block)/.test(k) && typeof P[k] === 'function') { const f = P[k]; P[k] = function (...a) { C.uniforms++; return f.apply(this, a); }; }
    const use = P.useProgram; P.useProgram = function (p) { C.programs++; return use.call(this, p); };
    window.__glCount = C;
  });
  await page.goto(url, { waitUntil: 'commit', timeout: 300000 });
  await page.waitForFunction(() => window.pilot?.theater, null, { timeout: 900000 });
  const head = await page.evaluate(q => {
    const P = window.pilot; P.theater.setQuality(q);
    const cv = [...document.querySelectorAll('canvas')].find(c => { try { return !!c.getContext('webgl2'); } catch { return false; } }), gl = cv?.getContext('webgl2');
    const fb = gl.createFramebuffer(), tx = gl.createTexture(), px = new Uint8Array(4), keepT = gl.getParameter(gl.TEXTURE_BINDING_2D), keepF = gl.getParameter(gl.FRAMEBUFFER_BINDING);
    gl.bindTexture(gl.TEXTURE_2D, tx); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tx, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, keepF); gl.bindTexture(gl.TEXTURE_2D, keepT);
    const sync = () => { const keep = gl.getParameter(gl.READ_FRAMEBUFFER_BINDING); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, fb); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, keep); };
    const shownIn = o => { for (; o; o = o.parent) if (o.visible === false) return false; return true; };
    // how many times the scene itself is drawn in a frame (a smear draws it up to eight times): counted when the page hands its stage over
    const st = P.debug?.stage ?? null; let renders = 0;
    if (st?.renderer && st.scene) { const r0 = st.renderer.render.bind(st.renderer); st.renderer.render = (sc, cam) => { if (sc === st.scene) renders++; return r0(sc, cam); }; }
    const drawsOf = o => (Array.isArray(o.material) ? (o.geometry.groups?.length ? o.geometry.groups.filter(g => o.material[g.materialIndex]?.visible !== false).length : 1) : 1);
    window.__draws = t => {
      const C = window.__glCount, th = P.theater; th.renderFrame(t); sync();
      const ms = []; for (let i = 0; i < 5; i++) { const s = performance.now(); th.renderFrame(t); sync(); ms.push(performance.now() - s); } ms.sort((a, b) => a - b);
      C.draws = C.uniforms = C.programs = 0; renders = 0; th.renderFrame(t); const out = { renders: Math.max(1, renders), draws: C.draws, uniforms: C.uniforms, programs: C.programs, ms: +ms[2].toFixed(1), figures: [] };
      const cast = P.cast ?? P.debug?.cast ?? [], cam = P.camera ?? P.debug?.stage?.camera;
      for (const a of cast) {
        if (!a?.traverse || !shownIn(a)) continue;
        let draws = 0, compact = false; const mats = new Set();
        a.traverse(o => { if (!o.isMesh || !shownIn(o) || (cam && !o.layers.test(cam.layers))) return; if (o.userData?.compactMesh) compact = true; draws += o.isInstancedMesh ? 1 : drawsOf(o); for (const m of [].concat(o.material)) if (m) mats.add(m.uuid); });
        out.figures.push({ name: a.name, draws, materials: mats.size, compact });
      }
      return out;
    };
    const d = gl.getExtension('WEBGL_debug_renderer_info');
    return { shots: P.shots?.() ?? [], dur: P.story?.duration ?? 0, gpu: d ? gl.getParameter(d.UNMASKED_RENDERER_WEBGL) : 'unknown', size: [gl.drawingBufferWidth, gl.drawingBufferHeight], cast: (P.cast ?? P.debug?.cast ?? []).length, compact: P.compact?.report?.()?.length ?? null };
  }, quality);
  console.log(`${isBundle ? 'bundle' : 'page'} ${target}, the ${quality} preset; ${head.size.join(' x ')}; ${head.gpu}; free memory ${(os.freemem() / 2 ** 30).toFixed(1)} GB`);
  console.log(`cast of ${head.cast}${head.compact === null ? ' (the film does not call compactFigure, or has no pilot.compact)' : `, ${head.compact} compact`}; budget: ${FRAME} draws a frame, ${FIGURE} a figure`);
  console.log('    at | shot                                         | figures | draws | uniforms | programs | most a figure (who)        | ms    |');
  const rows = [], smears = [];
  for (const s of head.shots) {
    const end = s.end ?? head.dur, ts = [.25, .5, .75].map(k => +(s.at + (end - s.at) * k).toFixed(3));
    let worst = null;
    for (const t of ts) { const r = await page.evaluate(t => window.__draws(t), t); r.t = t; r.each = Math.round(r.draws / r.renders); if (!worst || r.each > worst.each || (r.each === worst.each && r.renders > worst.renders)) worst = r; }
    const top = [...worst.figures].sort((a, b) => b.draws - a.draws)[0] ?? null, heavy = worst.figures.filter(f => f.draws > FIGURE);
    const why = [worst.each > FRAME ? `${worst.each} draws a render of the frame (${FRAME})` : null, heavy.length ? `${heavy.length} figure(s) over ${FIGURE} draws: ${heavy.slice(0, 3).map(f => `${f.name} ${f.draws}${f.compact ? '' : ' (not compact)'}`).join(', ')}` : null].filter(Boolean);
    if (why.length) over++;
    if (worst.renders > 1) smears.push(`${s.name} at ${worst.t} s: ${worst.renders} renders, ${worst.draws} draws`);
    rows.push({ at: s.at, name: s.name, t: worst.t, figures: worst.figures.length, renders: worst.renders, draws: worst.draws, uniforms: worst.uniforms, programs: worst.programs, ms: worst.ms, top, over: why });
    console.log(`${s.at.toFixed(2).padStart(6)} | ${String(s.name).slice(0, 44).padEnd(44)} | ${String(worst.figures.length).padStart(7)} | ${String(worst.renders > 1 ? `${worst.renders}x${worst.each}` : worst.draws).padStart(5)} | ${String(worst.uniforms).padStart(8)} | ${String(worst.programs).padStart(8)} | ${(top ? `${top.draws} (${top.name})` : '-').padEnd(26)} | ${String(worst.ms).padStart(5)} | ${why.length ? 'OVER: ' + why.join('; ') : ''}`);
  }
  if (json) writeFileSync(json, JSON.stringify({ target, quality, budget: { frame: FRAME, figure: FIGURE }, gpu: head.gpu, rows }, null, 1));
  const slow = rows.filter(r => r.ms > 33.3);
  console.log(`${rows.length} shots; ${over} over the budget; ${slow.length} took more than 33.3 ms a frame here (${slow.slice(0, 6).map(r => `${r.at.toFixed(1)} s ${r.ms} ms`).join(', ')}${slow.length > 6 ? ', ...' : ''}): a time is this machine at this moment, the draws are the film`);
  if (smears.length) console.log(`frames that draw the scene more than once (a smear; such a frame costs that many frames, and is judged by one render's draws): ${smears.join('; ')}`);
  console.log(over ? `${over} shot(s) over the draw budget` : 'clean');
} catch (e) { console.error('FAILED ' + (e.stack ?? e.message)); over = over || 1; } finally { await browser?.close(); await close(); }
process.exitCode = over ? 1 : 0;
