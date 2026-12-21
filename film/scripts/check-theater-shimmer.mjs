// Shimmer in Theater Mode, measured as the viewer meets it (film/guides/THEATER_MODE.md, "Shimmer"; CINEMA_GUIDELINES.md,
// "Render quality", step 7): a Theater bundle (or a film page with ?theater) drawn 31 frames in a row over a stretch of
// every shot, in the Fast and the Cinema presets. Shimmer is the mean of |f0 - 2 f1 + f2| over three consecutive frames
// (luma, 0-255): smooth motion cancels, texels and cut-outs that crawl or flicker do not. It cancels only while the
// picture moves under a pixel a step: at 30 fps a lens drifting 6 m/s over a city moves its textures several pixels a
// frame and the number is all motion (12-15 levels, 60 % of the frame, before and after any fix). So the steps are an
// eighth of a frame (--fps=240, 31 steps = 0.125 s; the judged one) and, for the record, 30 fps (--fps=240,30: the
// first is judged). A lens that turns faster than --turn (6 deg/s) moves the picture over a pixel even then (an orbit at
// 28 deg/s: 2 px an eighth of a frame), so its judged step is made finer until the turn is under that (1/1200 s for it).
// Each shot gets a number, the share of the frame that is "hot" (a pixel whose mean is over 10
// levels), and a heat map (<outDir>/<quality>[-<fps>fps]/<shot>-heat.png over a dark copy of the frame: red to yellow to
// white = 2 to 16+ levels).
//   node film/scripts/heavy.mjs node film/scripts/check-theater-shimmer.mjs <bundle folder | page.html> <outDir>
//        [--shots=a|b] [--fps=240,30] [--quality=fast,cinema] [--at=shot:seconds-in|...]
//        [--regions=name@shot:x,y,w,h|...] [--exp=<experiments.mjs>] [--timing] [--limit=<mean>] [--hotLimit=<%>]
//   --shots    only those shots (else every shot); --at: where a shot's stretch starts (else the middle of the shot)
//   --regions  boxes in the 1280 x 720 frame, measured alone and written out 4x as the frames they are in plus their heat
//   --exp      a module whose default export is [{ name, apply(ctx), revert(ctx) }]: each is measured after the plain page,
//              one at a time, in the same page load (ctx = { P: window.pilot, stage, T, th, saved: {} }; the functions
//              are sent to the page as source: no closures)
//   --timing   ms a frame, the plain page and every experiment turn about (5 turns of 12 frames each, a pixel read back
//              after every frame), per preset
// A shot fails when its mean is over --limit (default 2.3) or its hot share over --hotLimit (default 3 %), at the judged step, in a preset
// whose camera moves; the limits are set from the stripes of The Age of Broken Blocks ep. 1 clip 1 before and after the
// engine's fix of 2026-12-03 (outputs/broken-blocks/episode 1 - Ashes of the Oath/build-critic/round-02/STRIPES.md).
// Figures that move add their own second differences: LOOK at the heat map of a failing shot before believing it.
// Prints `clean` when no shot fails. Writes <outDir>/shimmer.txt and shimmer.json.

import { chromium } from '@playwright/test';
import { createServer as createVite } from 'vite';
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync, existsSync, statSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import os from 'node:os';
import path from 'node:path';

const args = process.argv.slice(2), flag = (k, d = null) => args.find(a => a.startsWith(`--${k}=`))?.slice(k.length + 3) ?? d, has = k => args.includes(`--${k}`);
const [target, outDir] = args.filter(a => !a.startsWith('--'));
if (!target || !outDir) { console.error('usage: node film/scripts/check-theater-shimmer.mjs <bundle folder | page.html> <outDir> [--shots=a|b] [--secs=1] [--quality=fast,cinema] [--regions=name@shot:x,y,w,h|..] [--exp=file.mjs] [--timing]'); process.exit(2); }
const QUALITIES = flag('quality', 'fast,cinema').split(',').filter(Boolean), STEPS = flag('fps', '240').split(',').map(Number).filter(Boolean), FPS = STEPS[0], N = 31;
// A mean over the whole frame hides stripes on a small bright patch (snow, a marble road: the user saw them where the
// check said clean, 2026-12-03): the heat is also averaged in tiles of --tile px, and a shot fails when more than
// --tilesMax tiles are over --tileLimit levels (the hot tiles are outlined in cyan on the heat map).
const TILE = +flag('tile', 32), TILE_LIMIT = +flag('tileLimit', 6), TILES_MAX = +flag('tilesMax', 0);
// Stripes that slide (moire: a fine pattern of steps, rows of blocks or texels sampled once a pixel beats into bands) are
// smooth from one 240th to the next and the second difference misses them. So the first frame of every stretch is also
// drawn as a reference, --ref times the resolution (its MSAA too) and averaged down, in Fast (the preset that draws
// straight to the canvas); both are blurred over 5 x 5 px (what is left is bands, not sharpness) and their difference
// ("alias", luma levels) is averaged in the same tiles: a shot fails when more than --aliasMax tiles are over
// --aliasLimit. --ref=0 turns it off.
const REF = +flag('ref', 3), ALIAS_LIMIT = +flag('aliasLimit', 10), ALIAS_MAX = +flag('aliasMax', 0);
const ONLY = (flag('shots') ?? '').split('|').filter(Boolean), LIMIT = +flag('limit', 2.3), HOT_LIMIT = +flag('hotLimit', 3), HOT = 10;
const AT = Object.fromEntries((flag('at') ?? '').split('|').filter(Boolean).map(s => { const [k, v] = s.split(':'); return [k, +v]; }));
const REGIONS = (flag('regions') ?? '').split('|').filter(Boolean).map(s => { const [nameShot, box] = s.split(':'); const [name, shot] = nameShot.split('@'); const [x, y, w, h] = box.split(',').map(Number); return { name, shot, x, y, w, h }; });
const EXPS = flag('exp') ? (await import(pathToFileURL(path.resolve(flag('exp'))).href)).default.map(e => ({ name: e.name, apply: String(e.apply), revert: String(e.revert ?? '() => {}') })) : [];
const TIMING = has('timing'), QUERY = flag('query', ''), TURN = +flag('turn', 6);
mkdirSync(outDir, { recursive: true });
const lines = [], say = s => { lines.push(s); console.log(s); }, save = () => writeFileSync(path.join(outDir, 'shimmer.txt'), lines.join('\n') + '\n');
const stamp = () => new Date().toTimeString().slice(0, 8), free = () => (os.freemem() / 2 ** 30).toFixed(2);
const isBundle = existsSync(target) && statSync(target).isDirectory();
const png = (file, dataUrl) => writeFileSync(file, Buffer.from(dataUrl.split(',')[1], 'base64'));

let server, base, browser, exit = 0;
try {
  if (isBundle) {
    const root = path.resolve(target), srv = spawn(process.execPath, [path.join(root, 'serve.mjs'), '--no-open'], { cwd: root });
    const url = await new Promise((res, rej) => { srv.stdout.on('data', d => { const m = String(d).match(/http:\/\/127\.0\.0\.1:\d+\//); if (m) res(m[0]); }); setTimeout(() => rej(new Error('serve.mjs did not start')), 30000); });
    server = { close: () => srv.kill() }; base = `${url}?refine=off${QUERY ? '&' + QUERY : ''}`;
  } else {
    server = await createVite({ configFile: false, root: path.resolve('.'), cacheDir: 'node_modules/.vite-film-keyframes', optimizeDeps: { entries: [target], include: ['three'], noDiscovery: true }, logLevel: 'error', server: { host: '127.0.0.1', port: 0, hmr: false, watch: { ignored: ['**/outputs/**'] } } });
    await server.listen(); base = `${server.resolvedUrls.local[0]}${target}?theater&refine=off${QUERY ? '&' + QUERY : ''}`;
  }
  browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });
  page.on('pageerror', e => say('PAGEERROR ' + e.message));
  page.on('console', m => { if (m.type() === 'error') say(`[page error] ${m.text().slice(0, 300)}`); else if (m.text().startsWith('SHIM ')) say(m.text().slice(5)); }); // (an experiment's notes: console.log('SHIM ...'))
  say(`${stamp()} loading ${target} (free memory ${free()} GB)`);
  await page.goto(base, { waitUntil: 'commit', timeout: 300000 });
  await page.waitForFunction(() => window.pilot?.theater, null, { timeout: 900000 });
  const info = await page.evaluate(() => {
    const P = window.pilot, R = P.debug?.stage?.renderer, gl = R ? R.getContext() : document.querySelector('canvas').getContext('webgl2');
    const d = gl.getExtension('WEBGL_debug_renderer_info');
    return { shots: P.shots(), dur: P.story.duration, size: [gl.drawingBufferWidth, gl.drawingBufferHeight], gpu: d ? gl.getParameter(d.UNMASKED_RENDERER_WEBGL) : 'unknown', stage: !!P.debug?.stage };
  });
  say(`${stamp()} shots: ${info.shots.map(s => `${s.name} ${(+s.at).toFixed(2)}`).join(', ')}`);
  say(`${stamp()} ready: ${info.shots.length} shots, ${info.dur.toFixed(1)} s; drawing buffer ${info.size.join(' x ')}; GPU ${info.gpu}`);
  if (EXPS.length && !info.stage) throw new Error('--exp needs window.pilot.debug.stage');
  const shots = info.shots.map((s, i) => ({ ...s, end: s.end ?? info.shots[i + 1]?.at ?? info.dur })).filter(s => !ONLY.length || ONLY.includes(s.name));
  const stretch = (s, fps = FPS) => { const len = s.end - s.at, n = Math.max(3, Math.min(N, Math.floor((len - .02) * fps)));
    const a = AT[s.name] !== undefined ? s.at + AT[s.name] : s.at + Math.max(.02, (len - (n - 1) / fps) / 2); return { a, n }; };

  // one stretch of one shot: frames read back, the second difference, the heat map, the camera's motion
  const measure = (o) => page.evaluate(async ({ a, n, fps, regions, hot, pictures, tile, tileLimit, ref, aliasLimit }) => {
    const P = window.pilot, th = P.theater, R = P.debug?.stage?.renderer, gl = R ? R.getContext() : document.querySelector('canvas').getContext('webgl2');
    const cam = P.debug?.stage?.camera ?? P.camera, W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, N = W * H;
    const buf = new Uint8Array(N * 4), Ls = [0, 1, 2].map(() => new Float32Array(N)), heat = new Float32Array(N);
    const keep = pictures ? [0, 1, 2].map(() => new Uint8ClampedArray(N * 4)) : null; // the first three frames, top row first
    const regSum = regions.map(() => 0), perTriple = []; let pos0 = null, q0 = null, moved = 0, turned = 0;
    for (let i = 0; i < n; i++) {
      th.renderFrame(a + i / fps);
      if (R) R.setRenderTarget(null);
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, null); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, buf);
      const L = Ls[i % 3];
      for (let y = 0; y < H; y++) { const row = (H - 1 - y) * W; for (let x = 0; x < W; x++) { const k = (row + x) * 4; L[y * W + x] = .2126 * buf[k] + .7152 * buf[k + 1] + .0722 * buf[k + 2]; } }
      if (keep && i < 3) for (let y = 0; y < H; y++) keep[i].set(buf.subarray((H - 1 - y) * W * 4, (H - y) * W * 4), y * W * 4);
      if (cam) { cam.updateMatrixWorld(); const p = cam.getWorldPosition(new cam.position.constructor()), q = cam.getWorldQuaternion(new cam.quaternion.constructor());
        if (pos0) { moved = Math.max(moved, p.distanceTo(pos0)); turned = Math.max(turned, 2 * Math.acos(Math.min(1, Math.abs(q.dot(q0)))) * 180 / Math.PI); } else { pos0 = p; q0 = q; } }
      if (i < 2) continue;
      const f0 = Ls[(i - 2) % 3], f1 = Ls[(i - 1) % 3], f2 = L; let s = 0;
      for (let k = 0; k < N; k++) { const d = Math.abs(f0[k] - 2 * f1[k] + f2[k]); heat[k] += d; s += d; }
      perTriple.push(s / N);
      regions.forEach((r, j) => { let rs = 0; for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) { const k = y * W + x; rs += Math.abs(f0[k] - 2 * f1[k] + f2[k]); } regSum[j] += rs / (r.w * r.h); });
      if (i % 8 === 0) await new Promise(r => setTimeout(r, 0));
    }
    // the reference (see REF above): the first frame again at ref x the resolution, averaged down; both blurred 5 x 5
    let alias = null;
    if (ref > 1 && R) {
      const pr = R.getPixelRatio(); R.setPixelRatio(pr * ref); th.renderFrame(a); R.setRenderTarget(null);
      const RW = gl.drawingBufferWidth, RH = gl.drawingBufferHeight, rb = new Uint8Array(RW * RH * 4);
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, null); gl.readPixels(0, 0, RW, RH, gl.RGBA, gl.UNSIGNED_BYTE, rb);
      R.setPixelRatio(pr); th.renderFrame(a); R.setRenderTarget(null);
      const f = RW / W, Lr = new Float32Array(N);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let v = 0, c = 0;
        for (let yy = Math.floor(y * f); yy < Math.floor((y + 1) * f); yy++) for (let xx = Math.floor(x * f); xx < Math.floor((x + 1) * f); xx++) { const k = ((RH - 1 - yy) * RW + xx) * 4; v += .2126 * rb[k] + .7152 * rb[k + 1] + .0722 * rb[k + 2]; c++; }
        Lr[y * W + x] = v / Math.max(1, c); }
      const blur = L => { const o = new Float32Array(N), tmp = new Float32Array(N), r = 2;
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let v = 0, c = 0; for (let d = -r; d <= r; d++) { const X = x + d; if (X >= 0 && X < W) { v += L[y * W + X]; c++; } } tmp[y * W + x] = v / c; }
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let v = 0, c = 0; for (let d = -r; d <= r; d++) { const Y = y + d; if (Y >= 0 && Y < H) { v += tmp[Y * W + x]; c++; } } o[y * W + x] = v / c; }
        return o; };
      const Lf = new Float32Array(N); // the stretch's first frame (keep[0], top row first)
      for (let k = 0; k < N; k++) { const y = Math.floor(k / W), x = k % W, q = (y * W + x) * 4; Lf[k] = .2126 * keep[0][q] + .7152 * keep[0][q + 1] + .0722 * keep[0][q + 2]; }
      const B1 = blur(Lf), B2 = blur(Lr); alias = new Float32Array(N); let as = 0; for (let k = 0; k < N; k++) { alias[k] = Math.abs(B1[k] - B2[k]); as += alias[k]; }
      const at = []; for (let ty = 0; ty < H; ty += tile) for (let tx = 0; tx < W; tx += tile) { let ts = 0, tn = 0;
        for (let y = ty; y < Math.min(H, ty + tile); y++) for (let x = tx; x < Math.min(W, tx + tile); x++) { ts += alias[y * W + x]; tn++; } at.push({ x: tx, y: ty, v: ts / tn }); }
      at.sort((p, q) => q.v - p.v);
      alias = { map: alias, mean: as / N, worst: at[0], hotTiles: at.filter(t => t.v > aliasLimit), top: at.slice(0, 6), counts: Object.fromEntries([4, 6, 8, 10, 12, 16].map(k => [k, at.filter(t => t.v > k).length])), Lr };
      alias.regions = regions.map(r => { let v = 0; for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) v += alias.map[y * W + x]; return v / (r.w * r.h); });
    }
    const T3 = Math.max(1, n - 2); let hotN = 0;
    for (let k = 0; k < N; k++) { heat[k] /= T3; if (heat[k] > hot) hotN++; }
    // the heat in tiles: each tile's mean; the hot ones (over tileLimit), worst first
    const tiles = []; for (let ty = 0; ty < H; ty += tile) for (let tx = 0; tx < W; tx += tile) { let ts = 0, tn = 0;
      for (let y = ty; y < Math.min(H, ty + tile); y++) for (let x = tx; x < Math.min(W, tx + tile); x++) { ts += heat[y * W + x]; tn++; }
      tiles.push({ x: tx, y: ty, v: ts / tn }); }
    tiles.sort((p, q) => q.v - p.v); const hotTiles = tiles.filter(t => t.v > tileLimit);
    const out = { tileWorst: tiles[0], hotTiles: hotTiles.length, tileCounts: Object.fromEntries([4, 6, 8, 10, 12, 16].map(k => [k, tiles.filter(t => t.v > k).length])), topTiles: tiles.slice(0, 6), mean: perTriple.reduce((x, y) => x + y, 0) / T3, hot: 100 * hotN / N, perTriple, regions: regSum.map(s => s / T3), moved, turned };
    if (alias) Object.assign(out, { aliasMean: alias.mean, aliasWorst: alias.worst, aliasHot: alias.hotTiles.length, aliasTop: alias.top, aliasRegions: alias.regions, aliasCounts: alias.counts });
    if (!pictures) return out;
    // the heat map over a dark copy of the first frame; the first frame itself
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'), img = g.createImageData(W, H);
    for (let k = 0; k < N; k++) { const v = Math.min(1, Math.max(0, (heat[k] - 2) / 14)), base = Ls[0][k] * .28;
      img.data[k * 4] = Math.min(255, base + 255 * Math.min(1, v * 2.2)); img.data[k * 4 + 1] = Math.min(255, base + 255 * Math.max(0, Math.min(1, v * 2.2 - .9))); img.data[k * 4 + 2] = Math.min(255, base + 255 * Math.max(0, v * 2.2 - 1.6) / .6); img.data[k * 4 + 3] = 255; }
    g.putImageData(img, 0, 0); g.strokeStyle = '#3ff'; g.lineWidth = 1; for (const t of hotTiles) g.strokeRect(t.x + .5, t.y + .5, tile - 1, tile - 1);
    out.heatPng = cv.toDataURL('image/png');
    if (alias) { // the alias map over a dark copy of the frame (red to white = 2 to 16+ levels), the hot tiles in cyan; the reference itself
      const am = g.createImageData(W, H);
      for (let k = 0; k < N; k++) { const v = Math.min(1, Math.max(0, (alias.map[k] - 2) / 14)), base = Ls[0][k] * .28;
        am.data[k * 4] = Math.min(255, base + 255 * Math.min(1, v * 2.2)); am.data[k * 4 + 1] = Math.min(255, base + 255 * Math.max(0, Math.min(1, v * 2.2 - .9))); am.data[k * 4 + 2] = Math.min(255, base + 255 * Math.max(0, v * 2.2 - 1.6) / .6); am.data[k * 4 + 3] = 255; }
      g.putImageData(am, 0, 0); g.strokeStyle = '#3ff'; for (const t of alias.hotTiles) g.strokeRect(t.x + .5, t.y + .5, tile - 1, tile - 1); out.aliasPng = cv.toDataURL('image/png');
      const rimg = g.createImageData(W, H); for (let k = 0; k < N; k++) { const v = alias.Lr[k]; rimg.data[k * 4] = rimg.data[k * 4 + 1] = rimg.data[k * 4 + 2] = v; rimg.data[k * 4 + 3] = 255; } g.putImageData(rimg, 0, 0); out.refPng = cv.toDataURL('image/png');
    }
    const fimg = g.createImageData(W, H); fimg.data.set(keep[0]); g.putImageData(fimg, 0, 0); out.framePng = cv.toDataURL('image/png');
    // each region at 4x: frames 0, 1, 2 and the heat, side by side
    out.regionPngs = regions.map(r => {
      const s = 4, c2 = document.createElement('canvas'); c2.width = r.w * s * 4 + 30; c2.height = r.h * s; const g2 = c2.getContext('2d'); g2.imageSmoothingEnabled = false;
      g2.fillStyle = '#000'; g2.fillRect(0, 0, c2.width, c2.height);
      const tmp = document.createElement('canvas'); tmp.width = W; tmp.height = H; const gt = tmp.getContext('2d');
      [...keep.map(d => { const im = gt.createImageData(W, H); im.data.set(d); return im; }), img].forEach((im, j) => { gt.putImageData(im, 0, 0); g2.drawImage(tmp, r.x, r.y, r.w, r.h, j * (r.w * s + 10), 0, r.w * s, r.h * s); });
      return c2.toDataURL('image/png');
    });
    return out;
  }, o);

  const results = [];
  const runAll = async (label) => {
    for (const q of QUALITIES) {
      await page.evaluate(qq => window.pilot.theater.setQuality(qq), q);
      for (const fps of STEPS) {
        const dir = path.join(outDir, (label === 'plain' ? q : `${label}-${q}`) + (fps === FPS ? '' : `-${fps}fps`)); mkdirSync(dir, { recursive: true });
        for (const s of shots) {
          const regions = REGIONS.filter(r => r.shot === s.name);
          let { a, n } = stretch(s, fps), r = await measure({ a, n, fps, regions, hot: HOT, pictures: true, tile: TILE, tileLimit: TILE_LIMIT, ref: q === 'fast' ? REF : 0, aliasLimit: ALIAS_LIMIT }), step = fps;
          // a lens that turns fast moves the picture over a pixel even in an eighth of a frame (an orbit at 28 deg/s: 2 px a
          // step, and the number is the motion): the judged step is made finer until the turn is under TURN deg/s a 240th
          const dps = r.turned * fps / Math.max(1, n - 1);
          if (fps === FPS && dps > TURN) { step = fps * Math.ceil(dps / TURN); ({ a, n } = stretch(s, step)); r = await measure({ a, n, fps: step, regions, hot: HOT, pictures: true, tile: TILE, tileLimit: TILE_LIMIT, ref: q === 'fast' ? REF : 0, aliasLimit: ALIAS_LIMIT }); }
          png(path.join(dir, `${s.name}-heat.png`), r.heatPng); if (r.aliasPng) { png(path.join(dir, `${s.name}-alias.png`), r.aliasPng); png(path.join(dir, `${s.name}-ref.png`), r.refPng); } png(path.join(dir, `${s.name}-frame.png`), r.framePng);
          r.regionPngs.forEach((d, j) => png(path.join(dir, `${s.name}-${regions[j].name}-x4.png`), d));
          // (the camera's motion over the stretch, scaled to a second, so the two steps read alike)
          const k = step / Math.max(1, n - 1), moving = r.moved * k > .05 || r.turned * k > .1, row = { label, quality: q, fps: step, shot: s.name, at: +a.toFixed(3), frames: n, mean: +r.mean.toFixed(3), hot: +r.hot.toFixed(2), mps: +(r.moved * k).toFixed(2), degps: +(r.turned * k).toFixed(2), moving,
            regions: Object.fromEntries(regions.map((g, j) => [g.name, +r.regions[j].toFixed(3)])),
            ...(r.aliasWorst ? { aliasMean: +r.aliasMean.toFixed(3), aliasWorst: +r.aliasWorst.v.toFixed(2), aliasAt: [r.aliasWorst.x, r.aliasWorst.y], aliasHot: r.aliasHot, aliasCounts: r.aliasCounts, aliasTop: r.aliasTop.map(t => [t.x, t.y, +t.v.toFixed(2)]), aliasRegions: Object.fromEntries(regions.map((g, j) => [g.name, +r.aliasRegions[j].toFixed(2)])) } : {}),
            tileWorst: +r.tileWorst.v.toFixed(2), tileAt: [r.tileWorst.x, r.tileWorst.y], hotTiles: r.hotTiles, tileCounts: r.tileCounts, topTiles: r.topTiles.map(t => [t.x, t.y, +t.v.toFixed(2)]) };
          row.fails = label === 'plain' && fps === FPS && moving && (row.mean > LIMIT || row.hot > HOT_LIMIT || row.hotTiles > TILES_MAX || (row.aliasHot ?? 0) > ALIAS_MAX);
          results.push(row);
          say(`${stamp()} ${label.padEnd(12)} ${q.padEnd(7)} ${String(step).padStart(4)} fps ${s.name.padEnd(16)} ${a.toFixed(2).padStart(6)} s +${n}f  shimmer ${row.mean.toFixed(2).padStart(5)}  hot ${row.hot.toFixed(2).padStart(5)} %  camera ${row.mps.toFixed(1)} m/s ${row.degps.toFixed(1)} deg/s${regions.length ? '  ' + regions.map(g => `${g.name} ${row.regions[g.name].toFixed(2)}`).join('  ') : ''}  tiles: worst ${row.tileWorst.toFixed(1)} at ${row.tileAt.join(',')}, ${row.hotTiles} over ${TILE_LIMIT}${row.aliasWorst !== undefined ? `  alias ${row.aliasMean.toFixed(2)}, worst tile ${row.aliasWorst.toFixed(1)} at ${row.aliasAt.join(',')}, ${row.aliasHot} over ${ALIAS_LIMIT}${regions.length ? ' (' + regions.map(g => `${g.name} ${row.aliasRegions[g.name]}`).join(', ') + ')' : ''}` : ''}${row.fails ? '  FAIL' : ''}`);
          save();
        }
      }
    }
  };
  await runAll('plain');
  for (const e of EXPS) {
    await page.evaluate(src => { const P = window.pilot; window.__shimCtx ??= { P, stage: P.debug.stage, T: P.THREE, th: P.theater, saved: {} }; (0, eval)('(' + src + ')')(window.__shimCtx); }, e.apply);
    await runAll(e.name);
    await page.evaluate(src => { (0, eval)('(' + src + ')')(window.__shimCtx); }, e.revert);
  }

  if (TIMING) {
    say(`\nMS A FRAME, the plain page${EXPS.length ? ' and each experiment' : ''} turn about: 5 turns of 12 frames, a pixel read back after every frame (median; then each turn's median)`);
    for (const q of QUALITIES) {
      await page.evaluate(qq => window.pilot.theater.setQuality(qq), q);
      for (const s of shots) {
        const { a } = stretch(s, 30);
        const r = await page.evaluate(async ({ a, exps, fps }) => {
          const P = window.pilot, th = P.theater, R = P.debug?.stage?.renderer, gl = R ? R.getContext() : document.querySelector('canvas').getContext('webgl2'), px = new Uint8Array(4);
          window.__shimCtx ??= { P, stage: P.debug?.stage, T: P.THREE, th, saved: {} };
          const sync = () => { if (R) R.setRenderTarget(null); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); };
          const configs = [{ name: 'plain', apply: '() => {}', revert: '() => {}' }, ...exps], times = configs.map(() => []), turns = configs.map(() => []);
          const med = v => { const s = [...v].sort((x, y) => x - y); return s[Math.floor(s.length / 2)] ?? 0; };
          for (let i = 0; i < 3; i++) { th.renderFrame(a + i / fps); sync(); }
          for (let turn = 0; turn < 5; turn++) for (let c = 0; c < configs.length; c++) {
            (0, eval)('(' + configs[c].apply + ')')(window.__shimCtx); th.renderFrame(a); sync();
            const mine = [];
            for (let i = 0; i < 12; i++) { const t0 = performance.now(); th.renderFrame(a + (i + 1) / fps); sync(); mine.push(performance.now() - t0); }
            (0, eval)('(' + configs[c].revert + ')')(window.__shimCtx);
            times[c].push(...mine); turns[c].push(med(mine));
            await new Promise(r => setTimeout(r, 0));
          }
          return configs.map((c, i) => ({ name: c.name, ms: med(times[i]), turns: turns[i] }));
        }, { a, exps: EXPS, fps: 30 });
        for (const x of r) { say(`  ${q.padEnd(7)} ${s.name.padEnd(16)} ${x.name.padEnd(18)} ${x.ms.toFixed(2).padStart(6)} ms  (${x.turns.map(v => v.toFixed(1)).join(' ')})`); results.push({ timing: true, quality: q, shot: s.name, label: x.name, ms: +x.ms.toFixed(2), turns: x.turns.map(v => +v.toFixed(2)) }); }
        save();
      }
    }
  }

  const fails = results.filter(r => r.fails);
  say(`\nlimits (steps of 1/${FPS} s): shimmer ${LIMIT} levels, hot ${HOT_LIMIT} % of the frame (a pixel over ${HOT} levels), at most ${TILES_MAX} tiles of ${TILE} px over ${TILE_LIMIT} levels, at most ${ALIAS_MAX} tiles over ${ALIAS_LIMIT} levels of alias against a reference at ${REF}x (Fast), in shots whose camera moves`);
  for (const f of fails) say(`  ${f.quality} ${f.shot}: shimmer ${f.mean} hot ${f.hot} %  ${f.hotTiles} hot tiles (worst ${f.tileWorst} at ${f.tileAt.join(',')})  -> look at ${path.join(outDir, f.quality, f.shot + '-heat.png')}`);
  say(fails.length ? `${fails.length} shot(s) shimmer` : 'clean');
  if (fails.length) exit = 1;
  writeFileSync(path.join(outDir, 'shimmer.json'), JSON.stringify({ target, limit: LIMIT, hotLimit: HOT_LIMIT, tile: TILE, tileLimit: TILE_LIMIT, tilesMax: TILES_MAX, gpu: info.gpu, results }, null, 1));
} catch (e) { say('ERROR ' + (e.stack ?? e)); exit = 2; }
finally { save(); await browser?.close(); server?.close(); }
process.exit(exit);
