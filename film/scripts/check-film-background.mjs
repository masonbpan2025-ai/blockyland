// Every shot's background, judged by machine, on every shot: not a sweep of samples by eye (film/README.md, general guideline 15:
// "Every film renders through the game ... Before a render, check every shot's background, not samples of it"). The user,
// 2026-12-05: "Is there a generic fix for the 'Shots between samples' issue?" A 4-second sweep of clip 1 could miss a short
// shot that showed a grey skyline block; this check cannot, because its samples come from the film's OWN shot list.
//
// WHERE IT SAMPLES. Every shot of pilot.shots(), at its first frame, its middle and its last frame, plus every --step seconds
// (0.5 by default) inside it: no shot, however short, falls between samples. --from / --to limit the stretch.
//
// WHAT IT FINDS at each sample (the picture is read at 320 x 180 by --size, from the live scene, with the page's own lens):
//   invented   INVENTED BACKGROUND ON SCREEN. Every invented background thing is tagged where it is made (claudeStage.js:
//              addSkyAndHorizon's sky sphere, ground plane, painted ranges and box clouds, ringHills, groundAround;
//              userData.background = 'invented': a set marks any other far dressing the same way, additions only; the
//              page's stage.sky / groundPlane / mountains / clouds and the look rig's 'look-sky' count even untagged). A
//              mask pass draws the world's depth (without them) and then each tagged thing's depth alone, and counts the
//              pixels where a tagged thing is nearer than the world, or where a sky sphere covers the sky. A thing the page
//              does not draw (hidden: the shared gameLook hides the film's sky, ranges and clouds) is not counted. A share
//              of the picture over --max (percent, 0.2 by default) is a finding, with the shot, the time, the share and
//              the thing's name.
//   hole       A HOLE IN THE WORLD. Pixels whose view ray points below the horizon, would meet the ground (--ground, y 3)
//              nearer than the fog closes (0.9 of scene.fog.far), and hit nothing at all: no block, no invented ground: sky
//              shows where the ground should be, a hard edge where the world stops. Over --max percent is a finding.
//   plain      AN EMPTY PLAIN (a warning, not a failure). A wide shot (a quarter of its picture is more than 40 m away) whose
//              world, beyond 20 m, rises and falls less than --flat (1.5 m) over at least half the picture: ground with no
//              hills, trees or blocks to be seen.
// One line a finding (a run of samples of one shot and kind is one line, with its worst), then `clean` or a count; the exit code
// is 1 for a finding, 0 for clean or warnings only.
//
//   node film/scripts/check-film-background.mjs broken-blocks-1-clip06.html [--from=s --to=s] [--step=0.5] [--max=0.2]
//        [--size=320] [--ground=3] [--flat=1.5] [--nodraw] [--clip] [--showInvented] [--worldRadius=m] [--json=file]
//   --showInvented  draws the page as if the game look did not hide the film's own sky, ranges and clouds (it shows every tagged
//                   thing): the known-bad case that proves the check finds them, on a page that has the game look.
//   --worldRadius=m the other known-bad case, for the hole check: the world is drawn only within m metres of the lens (a world that stops short
//                   of the fog; a mesh counts as drawn if any of it is within m, so a world built as one mesh is drawn whole); -1 draws no world at all: the check must find the hole.
//   --nodraw / --clip   "Running the checks fast" (film/README.md): the frame is posed without drawing; the check does its own passes.
// The page provides pilot.renderFrame, pilot.shots() and pilot.debug.stage ({ scene, camera, renderer }), as every clip page does.
// It runs on the page, like check-film-scenery, so clips are checked from their source.
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import path from 'node:path';
import fs from 'node:fs';
import { recordCheck } from './checkStamps.mjs';
import { clipQuery } from './clipQuery.mjs';

const args = Object.fromEntries(process.argv.slice(3).map(a => a.replace(/^--/, '')).map(a => { const i = a.indexOf('='); return i < 0 ? [a, true] : [a.slice(0, i), a.slice(i + 1)]; }));
const page_ = process.argv[2];
if (!page_ || page_.startsWith('--')) throw new Error('usage: node film/scripts/check-film-background.mjs <page.html> [--from=s --to=s] [--step=0.5] [--max=0.2] [--showInvented]');
const opt = { from: args.from !== undefined ? +args.from : 0, to: args.to !== undefined ? +args.to : Infinity, step: +(args.step ?? .5), max: +(args.max ?? .2), size: +(args.size ?? 320), ground: +(args.ground ?? 3), flat: +(args.flat ?? 1.5), show: !!args.showInvented, worldRadius: args.worldRadius !== undefined ? +args.worldRadius : null };
const t0 = Date.now();
const server = await createServer({ configFile: false, root: path.resolve('.'), cacheDir: 'node_modules/.vite-film-keyframes', optimizeDeps: { entries: [page_], include: ['three'], noDiscovery: true }, logLevel: 'error', server: { host: '127.0.0.1', port: 0, hmr: false, watch: { ignored: ['**/outputs/**'] } } }); // (hmr off and outputs/ not watched, as check-film-scenery: the file watcher over the repository's outputs/ made the page load take 15-25 minutes and 4 GB of the checker; 2026-12-05)
let browser, result;
try {
  await server.listen();
  browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?${clipQuery()}samples=1&export&cine=off`, { waitUntil: 'commit', timeout: 300000 });
  await page.waitForFunction(() => window.pilot?.ready && window.pilot?.renderFrame && (window.pilot.debug?.stage ?? window.pilot.stage), null, { timeout: 1500000 }).catch(e => { console.error(errors.join('\n')); throw e; });
  console.log(`[background] page ready after ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  const tCheck = Date.now();
  result = await page.evaluate(async o => {
    const T = await import('/film/scripts/background-three.js');
    const P = window.pilot, st = P.debug?.stage ?? P.stage, { scene, camera, renderer } = st, W = o.size, H = Math.round(o.size * 9 / 16);
    const shots = (P.shotList ? P.shotList() : P.shots()).filter(s => s.end > o.from && s.at < o.to);
    // ---- the sample times: each shot's first frame, middle and last frame, and every step inside it
    const FRAME = 1 / 30, samples = [];
    for (const sh of shots) {
      const a = Math.max(sh.at, o.from), b = Math.min(sh.end - FRAME, o.to), ts = new Set([a, (a + b) / 2, b]);
      for (let t = Math.ceil(a / o.step) * o.step; t <= b + 1e-9; t += o.step) ts.add(+t.toFixed(3));
      for (const t of ts) if (t >= a - 1e-9 && t <= Math.max(a, b) + 1e-9) samples.push({ t: +t.toFixed(3), shot: sh.name ?? sh.id });
    }
    samples.sort((x, y) => x.t - y.t);
    // ---- the tagged things, and the page's own untagged ones
    const isRoot = new Map(); // object -> label
    const addRoot = (obj, label) => { if (obj && !isRoot.has(obj)) isRoot.set(obj, label); };
    const findRoots = () => {
      scene.traverse(x => { if (x.userData?.background === 'invented') addRoot(x, x.name || x.type); });
      addRoot(st.sky, 'the sky sphere'); addRoot(st.groundPlane, 'the ground plane'); addRoot(st.mountains, 'the painted ranges'); addRoot(st.clouds, 'the box clouds');
      addRoot(scene.getObjectByName('look-sky'), 'the look rig sky');
    };
    const isDome = x => x.isMesh && x.geometry?.type === 'SphereGeometry' && (x.geometry.parameters?.radius ?? 0) >= 400; // a sky sphere (the game's and the film's)
    const shown = x => { for (let p = x; p; p = p.parent) if (p.visible === false) return false; return true; };
    const inside = (x, root) => { for (let p = x; p; p = p.parent) if (p === root) return true; return false; };
    // ---- the render target and the passes
    const rt = new T.WebGLRenderTarget(W, H, { type: T.UnsignedByteType, format: T.RGBAFormat, depthBuffer: true, colorSpace: T.LinearSRGBColorSpace });
    const depthMat = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }); depthMat.side = T.DoubleSide;
    const buf = new Uint8Array(W * H * 4);
    const near = camera.near, far = camera.far;
    const depthAt = i => { const a = buf[i + 3] / 255, b = buf[i + 2] / 255, g = buf[i + 1] / 255, r = buf[i] / 255; return (255 / 256) * (a + b / 256 + g / 65536 + r / 16777216); }; // (three's unpackRGBAToDepth)
    const pass = draws => { // the depth of the scene with only the objects `draws(obj)` says drawn (an object under a hidden parent is not drawn by three either)
      const out = new Float32Array(W * H);
      const keep = new Map(); scene.traverse(x => keep.set(x, x.visible));
      for (const [x, v] of keep) x.visible = v && draws(x);
      const bg = scene.background, om = scene.overrideMaterial, ob = scene.onBeforeRender, cc = renderer.getClearColor(new T.Color()), ca = renderer.getClearAlpha(), prev = renderer.getRenderTarget(), sm = renderer.shadowMap.autoUpdate;
      scene.background = null; scene.overrideMaterial = depthMat; scene.onBeforeRender = () => {}; renderer.shadowMap.autoUpdate = false;
      renderer.setRenderTarget(rt); renderer.setClearColor(0xffffff, 1); renderer.clear(); renderer.render(scene, camera);
      renderer.readRenderTargetPixels(rt, 0, 0, W, H, buf);
      renderer.setRenderTarget(prev); renderer.setClearColor(cc, ca); renderer.shadowMap.autoUpdate = sm; scene.background = bg; scene.overrideMaterial = om; scene.onBeforeRender = ob;
      for (const [x, v] of keep) x.visible = v;
      for (let p = 0; p < W * H; p++) out[p] = depthAt(p * 4);
      return out;
    };
    const NOTHING = .9999;
    const viewDist = d => { const nz = 2 * d - 1; return 2 * near * far / (far + near - nz * (far - near)); };
    const dirs = new T.Vector3(), cam = new T.Vector3(), pt = new T.Vector3(), inv = new T.Matrix4();
    const findings = [], plains = [], roster = new Map();
    const saved = new Map(); let beforeHook = scene.onBeforeRender;
    for (const sm of samples) {
      await P.renderFrame(sm.t);
      findRoots();
      if (o.show) { scene.onBeforeRender = null; for (const [r] of isRoot) for (let p = r; p; p = p.parent) p.visible = true; }
      else scene.onBeforeRender?.(renderer, scene, camera); // (what the page's game look does at the start of every render: hides the film's own sky, ranges, clouds)
      camera.updateMatrixWorld(); inv.copy(camera.projectionMatrix).invert(); camera.getWorldPosition(cam);
      const roots = [...isRoot].filter(([r]) => shown(r));
      for (const [r, label] of isRoot) { const rec = roster.get(label) ?? { shown: 0, hidden: 0 }; shown(r) ? rec.shown++ : rec.hidden++; roster.set(label, rec); }
      // the world: everything but the tagged things and the sky spheres
      const rootSet = [...isRoot.keys()];
      const bs = new T.Sphere(), within = x => { if (o.worldRadius === null || !x.isMesh) return true; if (o.worldRadius < 0) return false; /* -1: no world at all */ if (!x.geometry.boundingSphere) x.geometry.computeBoundingSphere(); bs.copy(x.geometry.boundingSphere).applyMatrix4(x.matrixWorld); return Math.hypot(bs.center.x - cam.x, bs.center.z - cam.z) - bs.radius < o.worldRadius; };
      const wd = pass(x => !isDome(x) && !rootSet.some(r => inside(x, r)) && within(x));
      const N = W * H, share = {}; let skyFill = null, over = new Float32Array(N).fill(1), who = new Int16Array(N).fill(-1);
      roots.forEach(([r, label], ri) => {
        const dome = isDome(r);
        if (dome) { skyFill = skyFill ?? []; skyFill.push([ri, label]); return; }
        const nested = rootSet.filter(q => q !== r && inside(q, r));
        const rd = pass(x => inside(r, x) || (inside(x, r) && !isDome(x) && !nested.some(q => inside(x, q))));
        for (let p = 0; p < N; p++) if (rd[p] < NOTHING && rd[p] < wd[p] && rd[p] < over[p]) { over[p] = rd[p]; who[p] = ri; }
      });
      const counts = new Array(roots.length).fill(0); let sky = 0, hole = 0, holeAt = null; // (holeAt: the first pixels of a hole and the metres to the ground they should meet, for the findings)
      const horizonOk = cam.y > o.ground + .2, F = (scene.fog?.far ?? 256) * .9;
      const hits = [];
      for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
        const p = j * W + i;
        if (who[p] >= 0) { counts[who[p]]++; continue; }
        if (wd[p] < NOTHING) { hits.push(p); continue; }
        // nothing drawn here by the world or a tagged thing: a sky sphere covers it, or sky shows
        if (skyFill) { sky++; }
        dirs.set((i + .5) / W * 2 - 1, (j + .5) / H * 2 - 1, 1).applyMatrix4(inv).transformDirection(camera.matrixWorld);
        if (horizonOk && dirs.y < -1e-4) { const horiz = Math.hypot(dirs.x, dirs.z), tan = -dirs.y / Math.max(1e-6, horiz); if ((cam.y - o.ground) / tan < F) { hole++; (holeAt ??= []).length < 12 && holeAt.push([i, j, Math.round((cam.y - o.ground) / tan)]); } }
      }
      roots.forEach(([r, label], ri) => { if (counts[ri]) share[label] = (share[label] ?? 0) + counts[ri]; });
      if (skyFill) share[skyFill[0][1]] = (share[skyFill[0][1]] ?? 0) + sky; // (two sky spheres cover the same pixels: counted once, under the first)
      for (const [label, n] of Object.entries(share)) { const pc = n / N * 100; if (pc > o.max) findings.push({ kind: 'invented', t: sm.t, shot: sm.shot, what: label, pct: pc }); }
      if (hole / N * 100 > o.max) findings.push({ kind: 'hole', t: sm.t, shot: sm.shot, what: 'sky where the ground should be', pct: hole / N * 100, at: holeAt });
      // the plain: the world's heights beyond 20 m
      let far40 = 0, yMin = 1e9, yMax = -1e9, beyond = 0;
      for (const p of hits) {
        const i = p % W, j = (p / W) | 0, d = wd[p], vz = viewDist(d);
        pt.set((i + .5) / W * 2 - 1, (j + .5) / H * 2 - 1, d * 2 - 1).applyMatrix4(inv).applyMatrix4(camera.matrixWorld);
        const dist = pt.distanceTo(cam); if (dist > 40) far40++;
        if (dist > 20 && dist < F) { beyond++; if (pt.y < yMin) yMin = pt.y; if (pt.y > yMax) yMax = pt.y; }
      }
      if (far40 / N > .25 && beyond / N > .3 && yMax - yMin <= o.flat) plains.push({ kind: 'plain', t: sm.t, shot: sm.shot, what: `ground ${(yMax - yMin).toFixed(1)} m high over ${(beyond / N * 100).toFixed(0)}% of the picture, nothing standing on it`, pct: beyond / N * 100 });
    }
    scene.onBeforeRender = beforeHook;
    rt.dispose(); depthMat.dispose();
    return { findings, plains, samples: samples.length, shots: shots.length, roster: [...roster] };
  }, opt);
  const merge = list => {
    const out = [];
    for (const f of list.sort((a, b) => a.t - b.t)) {
      const last = out.findLast(o => o.kind === f.kind && o.shot === f.shot && o.what === f.what);
      if (last && f.t - last.to <= opt.step * 1.01 + 1 / 15) { last.to = f.t; last.n++; if (f.pct > last.pct) { last.pct = f.pct; last.worst = f.t; } }
      else out.push({ ...f, from: f.t, to: f.t, n: 1, worst: f.t });
    }
    return out;
  };
  const clk = s => `${Math.floor(s / 60)}:${(s % 60).toFixed(2).padStart(5, '0')}`;
  const lines = merge(result.findings), warns = merge(result.plains);
  console.log(`[background] ${result.shots} shot(s), ${result.samples} samples (first, middle, last of each shot and every ${opt.step} s); tagged: ${result.roster.map(([k, v]) => `${k} (${v.shown} shown, ${v.hidden} hidden)`).join('; ') || 'none'}`);
  for (const f of lines) console.log(`${clk(f.from).padStart(7)}-${clk(f.to).padEnd(7)} ${f.shot}: ${f.kind === 'invented' ? 'INVENTED BACKGROUND' : 'HOLE IN THE WORLD'}: ${f.what}, ${f.pct.toFixed(2)}% of the picture at its worst (${clk(f.worst)}; ${f.n} sample(s))`);
  for (const f of warns) console.log(`${clk(f.from).padStart(7)}-${clk(f.to).padEnd(7)} ${f.shot}: warning, empty plain: ${f.what} (${f.n} sample(s))`);
  console.log(lines.length ? `${lines.length} finding(s)${warns.length ? `, ${warns.length} warning(s)` : ''}` : `clean: no invented background, no hole in the world${warns.length ? `; ${warns.length} empty-plain warning(s)` : ''}`);
  console.log(`[background] the passes took ${((Date.now() - tCheck) / 1000).toFixed(1)} s for ${result.samples} samples (${((Date.now() - tCheck) / result.samples).toFixed(0)} ms a sample); ${((Date.now() - t0) / 1000).toFixed(0)} s in all with the page's load`);
  if (errors.length) console.error(errors.join('\n'));
  if (args.json) fs.writeFileSync(args.json, JSON.stringify({ findings: lines, warnings: warns, samples: result.samples, shots: result.shots }, null, 1));
  await recordCheck(page_, 'background', { from: opt.from, to: opt.to, problems: lines.length, warnings: warns.length }).catch(() => {});
  process.exitCode = lines.length ? 1 : 0;
} finally { await browser?.close(); await server.close(); }
