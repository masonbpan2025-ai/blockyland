// A film page or a Theater bundle drawn BOTH WAYS in one page load: its figures' own pieces ("own") and compact
// ("compact": src/cinema/cineCompact.js), turn about, so the two can be compared on a machine where one run differs from
// the next by up to a factor of two (film/guides/THEATER_MODE.md, "Keeping the frame rate").
//   node film/scripts/heavy.mjs node film/scripts/theater-both-ways.mjs <page.html | bundle folder> <outDir> [--all] [--shots=a|b] [--shotsTop=2]
//        [--crops=a|b] [--cropsEvery=3] [--stills=2] [--who=<figure>] [--framesDir=<dir>] [--play=2] [--rounds=3] [--frames=8] [--query=..]
// A page is served by the dev server (?theater&quality=cinema); a bundle folder (the one with serve.mjs) by its own server.
// The page must hand over window.pilot.theater, pilot.debug.{stage, cast} and pilot.compact (cineCompact.compactPilot()).
//   --all        every shot (else the named ones): ms a frame both ways turn about (`rounds` turns of `frames` frames, the
//                GPU waited for after every frame by reading a pixel back: gl.finish() does not wait in Edge), draw calls
//   --shots, --shotsTop   those shots, or the N slowest: the frame split by pass both ways, and what is drawn
//   --crops, --cropsEvery those shots, or every Kth: the middle frame drawn own, own again, compact: PNGs, the count of
//                pixels that differ by 1, 3, 9 and 33 levels, and for the largest figure (or --who) a sheet of four places
//                enlarged 4x (face, hand on its weapon, an armour edge, its shadow): own | compact | the difference x 16
//   --stills=N   for the first N of those: the PAUSED frame as the Theater refines it, both ways, compared the same way
//   --framesDir  a screenshot of the middle of every shot as the Theater shows it (compact)
//   --play=N     every shot PLAYED by the Theater N times each way turn about: frames drawn a second (what a viewer gets)
// Writes <outDir>/ab.txt, ab-table.json, played.json and the pictures. LOOK at the crops: the counts do not see a picture.
import { chromium } from '@playwright/test';
import { createServer as createVite } from 'vite';
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync, existsSync, statSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const args = process.argv.slice(2), flag = k => args.find(a => a.startsWith(`--${k}=`))?.slice(k.length + 3) ?? null, has = k => args.includes(`--${k}`);
const [target, outDir] = args.filter(a => !a.startsWith('--'));
if (!target || !outDir) { console.error('usage: node film/scripts/theater-both-ways.mjs <page.html | bundle folder> <outDir> [--all] [--shotsTop=2] [--cropsEvery=3] [--stills=2] [--framesDir=<dir>] [--play=2]'); process.exit(2); }
const FRAMES_DIR = flag('framesDir'), PLAY = +(flag('play') ?? 0), PLAY_MAX = +(flag('playMax') ?? 1.5), STILLS = +(flag('stills') ?? 0), EVERY = +(flag('cropsEvery') ?? 0), TOP = +(flag('shotsTop') ?? 0), WHO = flag('who'), SHOTS = (flag('shots') ?? '').split('|').filter(Boolean), CROPS = (flag('crops') ?? '').split('|').filter(Boolean), ROUNDS = +(flag('rounds') ?? 5), FRAMES = +(flag('frames') ?? 10), query = flag('query') ?? '';
mkdirSync(outDir, { recursive: true });
const lines = [], say = s => { lines.push(s); console.log(s); }, save = () => writeFileSync(path.join(outDir, 'ab.txt'), lines.join('\n') + '\n');
const free = () => (os.freemem() / 2 ** 30).toFixed(2);
const isBundle = existsSync(target) && statSync(target).isDirectory();
let server, base, browser;
try {
  if (isBundle) {
    const root = path.resolve(target), srv = spawn(process.execPath, [path.join(root, 'serve.mjs'), '--no-open'], { cwd: root });
    const url = await new Promise((res, rej) => { srv.stdout.on('data', d => { const m = String(d).match(/http:\/\/127\.0\.0\.1:\d+\//); if (m) res(m[0]); }); setTimeout(() => rej(new Error('serve.mjs did not start')), 20000); });
    server = { close: () => srv.kill() }; base = `${url}?quality=cinema${query ? '&' + query : ''}`;
  } else {
    server = await createVite({ configFile: false, root: path.resolve('.'), cacheDir: 'node_modules/.vite-film-keyframes', optimizeDeps: { entries: [target], include: ['three'], noDiscovery: true }, logLevel: 'error', server: { host: '127.0.0.1', port: 0, hmr: false } });
    await server.listen(); base = `${server.resolvedUrls.local[0]}${target}?theater&quality=cinema${query ? '&' + query : ''}`;
  }
  browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });
  page.on('pageerror', e => say('PAGEERROR ' + e.message));
  page.on('console', m => { if (m.type() === 'error' || /compact/i.test(m.text())) say(`[page ${m.type()}] ${m.text().slice(0, 300)}`); });
  await page.goto(base, { waitUntil: 'commit', timeout: 300000 });
  await page.waitForFunction(() => window.pilot?.theater && window.pilot?.debug?.stage, null, { timeout: 900000 });
  await page.evaluate(() => { window.pilot.theater.setQuality('cinema'); });
  await page.evaluate(() => {
    const P = window.pilot, { stage, cast } = P.debug, R = stage.renderer, gl = R.getContext(), th = P.theater, now = () => performance.now();
    const shownIn = o => { for (; o; o = o.parent) if (o.visible === false) return false; return true; };
    const med = a => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : 0; };
    // wait for the GPU: read one pixel back from a framebuffer of our own (three.js's own bindings are put back)
    const fb = gl.createFramebuffer(), tx = gl.createTexture(), px = new Uint8Array(4);
    { const keepT = gl.getParameter(gl.TEXTURE_BINDING_2D), keepF = gl.getParameter(gl.FRAMEBUFFER_BINDING);
      gl.bindTexture(gl.TEXTURE_2D, tx); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tx, 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, keepF); gl.bindTexture(gl.TEXTURE_2D, keepT); }
    const sync = () => { const keep = gl.getParameter(gl.READ_FRAMEBUFFER_BINDING); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, fb); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, keep); };
    const passName = o => {
      if (o === stage.scene) return 'scene';
      const m = o.material ?? o.children?.[0]?.material, u = m?.uniforms ? Object.keys(m.uniforms) : [], has = k => u.includes(k);
      if (has('tDof')) return 'lens: mix into the frame'; if (has('tHalf')) return 'lens: blur (half size)'; if (has('tShaft') && has('tColor')) return 'lens: prepare (half size)';
      if (has('tShadow')) return 'lit air (shafts)'; if (has('tAcc')) return 'finish (tone map, grade, grain)';
      if (has('luminosityThreshold')) return 'bloom: bright pass'; if (has('direction') && has('colorTexture')) return 'bloom: blur'; if (has('bloomStrength')) return 'bloom: sum';
      if (has('tAO') && has('tColor')) return 'accumulate (fill blur)'; if (has('tDiffuse')) return 'bloom: onto the frame';
      return 'other: ' + (m?.type ?? o.type) + ' ' + u.slice(0, 3).join(',');
    };
    let rec = null;
    const render0 = R.render.bind(R), shadow0 = R.shadowMap.render.bind(R.shadowMap);
    R.render = (scene, camera) => {
      if (!rec) return render0(scene, camera);
      sync(); const name = passName(scene), t0 = now(), sh = rec.shadow, shC = rec.shadowCalls;
      render0(scene, camera); sync();
      const ms = now() - t0, calls = R.info.render.calls;
      if (name === 'scene') { const dsh = rec.shadow - sh, dc = rec.shadowCalls - shC; rec.add('picture (the scene, 4x MSAA)', ms - dsh, calls - dc); rec.add('shadow maps', dsh, dc); }
      else rec.add(name, ms, calls);
    };
    R.shadowMap.render = (lights, scene, camera) => {
      if (!rec) return shadow0(lights, scene, camera);
      sync(); const t0 = now(), c0 = R.info.render.calls; shadow0(lights, scene, camera); sync();
      rec.shadow += now() - t0; rec.shadowCalls += R.info.render.calls - c0;
    };
    const times = (a, b, n) => Array.from({ length: n }, (_, i) => n > 1 ? a + (b - a) * i / (n - 1) : (a + b) / 2);
    const plain = (a, b, n) => { const ms = []; for (const t of times(a, b, n)) { const s = now(); th.renderFrame(t); sync(); ms.push(now() - s); } return ms; };
    const split = (a, b, n) => {
      th.renderFrame(a); sync(); const frames = [];
      for (const t of times(a, b, n)) {
        const f = { passes: new Map(), shadow: 0, shadowCalls: 0, add(name, ms, calls) { const p = f.passes.get(name) ?? { ms: 0, calls: 0, n: 0 }; p.ms += ms; p.calls += calls; p.n++; f.passes.set(name, p); } };
        rec = f; const s = now(); th.renderFrame(t); sync(); f.total = now() - s; rec = null; frames.push(f);
      }
      const names = [...new Set(frames.flatMap(f => [...f.passes.keys()]))], outp = {};
      for (const k of names) outp[k] = { ms: +med(frames.map(f => f.passes.get(k)?.ms ?? 0)).toFixed(2), calls: Math.round(med(frames.map(f => f.passes.get(k)?.calls ?? 0))), n: Math.round(med(frames.map(f => f.passes.get(k)?.n ?? 0))) };
      const total = med(frames.map(f => f.total)), inPasses = med(frames.map(f => [...f.passes.values()].reduce((x, p) => x + p.ms, 0)));
      return { passes: outp, total: +total.toFixed(1), js: +(total - inPasses).toFixed(1) };
    };
    const drawsOf = o => Array.isArray(o.material) ? (o.geometry.groups?.length ? o.geometry.groups.filter(g => o.material[g.materialIndex]?.visible !== false).length : 1) : 1;
    const census = () => {
      const cam = stage.camera, figs = [], kinds = {}, matsAll = new Set();
      for (const a of cast) {
        if (!shownIn(a)) continue;
        const props = new Set(Object.values(a.props ?? {}).filter(p => p?.isObject3D)), faceRoot = a.face?.group ?? null, plane = a.face?.plane ?? null;
        const f = { name: a.name, meshes: 0, draws: 0, shadowDraws: 0, mats: new Set(), kinds: {} };
        a.traverse(o => {
          if (!o.isMesh || !shownIn(o) || !o.layers.test(cam.layers)) return;
          let kind = o.userData.compactMesh ? (o.castShadow ? 'compact shadow' : 'compact') : o.isSkinnedMesh ? 'skinned limb' : 'piece';
          for (let p = o; p && p !== a; p = p.parent) { if (props.has(p)) { kind = 'held or worn prop'; break; } if (p === faceRoot || p === plane || /^face:/.test(p.name ?? '')) { kind = 'face'; break; } }
          const d = drawsOf(o); f.meshes++; f.draws += d; if (o.castShadow) f.shadowDraws += d;
          const k = f.kinds[kind] ??= { meshes: 0, draws: 0 }; k.meshes++; k.draws += d;
          for (const m of [].concat(o.material)) if (m) { f.mats.add(m.uuid); matsAll.add(m.uuid); }
        });
        for (const [k, v] of Object.entries(f.kinds)) { const K = kinds[k] ??= { meshes: 0, draws: 0 }; K.meshes += v.meshes; K.draws += v.draws; }
        figs.push({ name: f.name, meshes: f.meshes, draws: f.draws, shadowDraws: f.shadowDraws, materials: f.mats.size, kinds: f.kinds });
      }
      let restDraws = 0, objects = 0; const inCast = o => { for (; o; o = o.parent) if (cast.includes(o)) return true; return false; };
      stage.scene.traverse(o => { objects++; if (!o.isMesh && !o.isPoints && !o.isLine && !o.isSprite) return; if (inCast(o) || !shownIn(o) || !o.layers.test(cam.layers)) return; restDraws += o.isMesh ? drawsOf(o) : 1; });
      return { figures: figs, kinds, materials: matsAll.size, rest: restDraws, objects, programs: R.info.programs?.length ?? 0, memory: { ...R.info.memory } };
    };
    const calls = t => { const auto = R.info.autoReset; R.info.autoReset = false; R.info.reset(); th.renderFrame(t); const c = R.info.render.calls, tr = R.info.render.triangles; R.info.autoReset = auto; return [c, tr]; };
    // ---- pictures
    const W = gl.drawingBufferWidth, H = gl.drawingBufferHeight;
    const grab = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(R.domElement, 0, 0); return c; };
    const diff = (A, B) => {
      const a = A.getContext('2d').getImageData(0, 0, W, H).data, b = B.getContext('2d').getImageData(0, 0, W, H).data, heat = document.createElement('canvas'); heat.width = W; heat.height = H;
      const hc = heat.getContext('2d'), hd = hc.createImageData(W, H); let n1 = 0, n3 = 0, n9 = 0, n33 = 0, max = 0, sum = 0;
      for (let i = 0; i < a.length; i += 4) { const d = Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])); if (d >= 1) n1++; if (d >= 3) n3++; if (d >= 9) n9++; if (d >= 33) n33++; if (d > max) max = d; sum += d; const v = Math.min(255, d * 16); hd.data[i] = v; hd.data[i + 1] = v; hd.data[i + 2] = v; hd.data[i + 3] = 255; }
      hc.putImageData(hd, 0, 0);
      return { stats: { pixels: W * H, differ: n1, by3: n3, by9: n9, by33: n33, max, mean: +(sum / (W * H)).toFixed(4) }, heat };
    };
    const V = new (P.THREE.Vector3)();
    const toScreen = p => { V.copy(p).project(stage.camera); return V.z < 1 && Math.abs(V.x) < 1 && Math.abs(V.y) < 1 ? [(V.x * .5 + .5) * W, (1 - (V.y * .5 + .5)) * H] : null; };
    /** four places on the largest figure in the frame: its face, a hand, an armour or cloth edge, its shadow on the ground */
    const places = (who = null) => {
      const T3 = P.THREE; let best = null, size = 0;
      for (const a of cast) { if (!shownIn(a) || !a.head) continue; const hh = a.spec?.head?.size?.[1] ?? .5, h = toScreen(a.head.localToWorld(new T3.Vector3(0, hh * .5, 0))), top = a.head.localToWorld(new T3.Vector3(0, hh, 0)).project(stage.camera), bot = a.head.localToWorld(new T3.Vector3(0, 0, 0)).project(stage.camera); if (!h) continue; const sz = who ? (a.name === who ? 1e9 : 0) : Math.abs(top.y - bot.y); if (sz > size) { size = sz; best = a; } }
      if (!best) return { fig: null, at: [] };
      const at = [], add = (label, p) => { const s = p && toScreen(p); if (s) at.push({ label, x: s[0], y: s[1] }); };
      add('face', best.head.localToWorld(new T3.Vector3(0, (best.spec?.head?.size?.[1] ?? .5) * .5, -(best.spec?.head?.size?.[2] ?? .5) * .5)));
      const held = best.props?.weapon ?? best.props?.sword ?? best.props?.bow ?? best.props?.spear ?? null;
      add(held ? 'hand on its weapon' : 'hand', (held?.parent ?? best.handR ?? best.handL)?.getWorldPosition(new T3.Vector3()));
      let piece = null; best.traverse(o => { if (!piece && o.isMesh && o.userData.surface?.piece && shownIn(o)) piece = o; });
      add('armour edge', piece ? piece.localToWorld(new T3.Vector3((piece.geometry.userData.box?.[0] ?? .2) / 2, (piece.geometry.userData.box?.[1] ?? .2) / 2, 0)) : best.chest?.getWorldPosition(new T3.Vector3()));
      const sun = stage.sun, foot = best.getWorldPosition(new T3.Vector3()), dir = sun ? new T3.Vector3().subVectors(sun.target.position, sun.position).normalize() : new T3.Vector3(.5, -1, .5).normalize();
      const reach = dir.y < -.05 ? Math.min(2.5, .9 / -dir.y) : 1.2; add('shadow', foot.clone().add(new T3.Vector3(dir.x * reach, .02, dir.z * reach)));
      return { fig: best.name, at };
    };
    const sheet = (A, B, heatC, at, half = 80, k = 4) => {
      const c = document.createElement('canvas'); c.width = 3 * half * 2 * k + 16; c.height = at.length * (half * 2 * k + 8); const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.fillStyle = '#202020'; g.fillRect(0, 0, c.width, c.height);
      at.forEach((p, i) => { const sx = Math.max(0, Math.min(W - 2 * half, Math.round(p.x - half))), sy = Math.max(0, Math.min(H - 2 * half, Math.round(p.y - half))), y = i * (half * 2 * k + 8);
        [A, B, heatC].forEach((im, j) => g.drawImage(im, sx, sy, 2 * half, 2 * half, j * (half * 2 * k + 8), y, half * 2 * k, half * 2 * k));
        g.fillStyle = '#ffffff'; g.font = '20px sans-serif'; g.fillText(`${p.label}: own | compact | difference x 16`, 8, y + 24); });
      return c.toDataURL('image/png').split(',')[1];
    };
    window.__ab = { plain, split, census, calls, sync, grab, diff, places, sheet, png: c => c.toDataURL('image/png').split(',')[1], shown: () => cast.filter(a => shownIn(a)).length,
      set: on => { P.compact.set(on); }, has: !!P.compact, syncCost: () => { const x = []; for (let i = 0; i < 30; i++) { sync(); const t = now(); sync(); x.push(now() - t); } return +med(x).toFixed(2); }, report: () => P.compact?.report?.() ?? null,
      gpu: (() => { const d = gl.getExtension('WEBGL_debug_renderer_info'); return d ? gl.getParameter(d.UNMASKED_RENDERER_WEBGL) : 'unknown'; })(), size: [W, H] };
  });
  const info = await page.evaluate(() => ({ gpu: window.__ab.gpu, size: window.__ab.size, has: window.__ab.has, report: window.__ab.report(), shots: window.pilot.shots(), dur: window.pilot.story.duration, n: window.pilot.debug.cast.length }));
  say(`${isBundle ? 'bundle ' + target : 'page ' + base.split('/').pop()}; ${new Date().toISOString()}; free memory ${free()} GB`);
  say(`GPU: ${info.gpu}; drawing buffer ${info.size.join(' x ')}; cast of ${info.n}; ${info.shots.length} shots; compact switch on the page: ${info.has}`);
  if (info.report) say(`compact figures: ${JSON.stringify(info.report)}`);
  say(`reading a pixel back with nothing to wait for takes ${await page.evaluate(() => window.__ab.syncCost())} ms: each pass's time by pass includes one such read, the frame's time one`);
  if (!info.has) throw new Error('the page has no pilot.compact');
  const med = a => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
  const list = info.shots.map(s => ({ ...s, a: s.at + .05, b: Math.max(s.at + .05, (s.end ?? info.dur) - .05) }));
  const named = (names) => list.filter(s => names.some(n => String(s.name).includes(n)));
  // ---- both ways, turn about
  const timed = has('all') ? list : named([...SHOTS, ...CROPS]);
  say(`\nMS A FRAME, both ways turn about: ${ROUNDS} turns of ${FRAMES} frames each way, a pixel read back after every frame (median of all frames; then each turn's median)`);
  say('  at     | shot                                         | figs | own: ms  fps  calls | compact: ms  fps  calls | own turns            | compact turns        | free GB');
  const table = [];
  for (const s of timed) {
    const r = await page.evaluate(([a, b, rounds, n]) => {
      const F = window.__ab, med = x => { const q = [...x].sort((u, v) => u - v); return q[Math.floor(q.length / 2)]; }, out = { own: [], compact: [], ownT: [], compactT: [] };
      F.set(false); F.plain(a, b, 3); F.set(true); F.plain(a, b, 3);                   // warm both
      for (let k = 0; k < rounds; k++) { F.set(false); const x = F.plain(a, b, n); out.own.push(...x); out.ownT.push(+med(x).toFixed(1)); F.set(true); const y = F.plain(a, b, n); out.compact.push(...y); out.compactT.push(+med(y).toFixed(1)); }
      F.set(false); out.ownCalls = F.calls((a + b) / 2)[0]; F.set(true); out.compactCalls = F.calls((a + b) / 2)[0]; out.figures = F.shown();
      return { own: +med(out.own).toFixed(1), compact: +med(out.compact).toFixed(1), ownT: out.ownT, compactT: out.compactT, ownCalls: out.ownCalls, compactCalls: out.compactCalls, figures: out.figures };
    }, [s.a, s.b, ROUNDS, FRAMES]);
    table.push({ ...s, ...r });
    say(`  ${s.at.toFixed(2).padStart(6)} | ${String(s.name).slice(0, 44).padEnd(44)} | ${String(r.figures).padStart(4)} | ${String(r.own).padStart(7)} ${(1000 / r.own).toFixed(1).padStart(5)} ${String(r.ownCalls).padStart(5)} | ${String(r.compact).padStart(10)} ${(1000 / r.compact).toFixed(1).padStart(5)} ${String(r.compactCalls).padStart(5)} | ${r.ownT.join(' ').padEnd(20)} | ${r.compactT.join(' ').padEnd(20)} | ${free()}`);
    save();
  }
  writeFileSync(path.join(outDir, 'ab-table.json'), JSON.stringify(table, null, 1));
  // ---- by pass, both ways
  const splitList = [...new Set([...named(SHOTS), ...(TOP ? [...table].sort((a, b) => b.own - a.own).slice(0, TOP).map(r => list.find(q => q.at === r.at)) : [])])];
  for (const s of splitList) {
    const r = await page.evaluate(([a, b, n]) => { const F = window.__ab, out = {}; for (const [k, on] of [['own', false], ['compact', true]]) { F.set(on); F.plain(a, b, 2); out[k] = F.split(a, b, n); window.pilot.theater.renderFrame((a + b) / 2); out[k + 'Census'] = F.census(); } return out; }, [s.a, s.b, 12]);
    const nf = r.ownCensus.figures.length || 1;
    say(`\n=== ${s.name} (${s.at.toFixed(2)} s): ${r.ownCensus.figures.length} figures; by pass, a pixel read back after every pass (12 frames, medians); free memory ${free()} GB`);
    say('  pass                               | times | own: ms   calls | compact: ms   calls | saved: ms   calls | a figure, own -> compact: calls');
    const names = [...new Set([...Object.keys(r.own.passes), ...Object.keys(r.compact.passes)])];
    for (const k of names) { const A = r.own.passes[k] ?? { ms: 0, calls: 0, n: 0 }, B = r.compact.passes[k] ?? { ms: 0, calls: 0, n: 0 };
      say(`  ${k.padEnd(34)} | ${String(A.n).padStart(5)} | ${A.ms.toFixed(2).padStart(8)} ${String(A.calls).padStart(6)} | ${B.ms.toFixed(2).padStart(11)} ${String(B.calls).padStart(6)} | ${(A.ms - B.ms).toFixed(2).padStart(9)} ${String(A.calls - B.calls).padStart(6)} |`); }
    say(`  ${'posing and all outside render'.padEnd(34)} |       | ${r.own.js.toFixed(2).padStart(8)}        | ${r.compact.js.toFixed(2).padStart(11)}        |`);
    say(`  ${'the frame, timed this way'.padEnd(34)} |       | ${r.own.total.toFixed(2).padStart(8)}        | ${r.compact.total.toFixed(2).padStart(11)}        | ${(r.own.total - r.compact.total).toFixed(2).padStart(9)}`);
    for (const [k, c] of [['own', r.ownCensus], ['compact', r.compactCensus]]) {
      say(`  ${k}: ${c.materials} materials on the figures; ${c.programs} programs; ${c.memory.geometries} geometries and ${c.memory.textures} textures in memory; ${c.objects} objects; not figures: ${c.rest} draws`);
      say(`     by kind: ${Object.entries(c.kinds).map(([q, v]) => `${q} ${v.meshes} meshes / ${v.draws} draws`).join('; ')}`);
      for (const f of c.figures.slice(0, 3)) say(`     ${f.name}: ${f.meshes} meshes, ${f.draws} draws in the picture, ${f.shadowDraws} into the shadow map, ${f.materials} materials (${Object.entries(f.kinds).map(([q, v]) => `${q} ${v.meshes}/${v.draws}`).join(', ')})`);
    }
    say(`  a figure: ${(r.ownCensus.figures.reduce((n, f) => n + f.draws, 0) / nf).toFixed(0)} -> ${(r.compactCensus.figures.reduce((n, f) => n + f.draws, 0) / nf).toFixed(0)} draws in the picture, ${(r.ownCensus.figures.reduce((n, f) => n + f.shadowDraws, 0) / nf).toFixed(0)} -> ${(r.compactCensus.figures.reduce((n, f) => n + f.shadowDraws, 0) / nf).toFixed(0)} into the shadow map, ${(r.ownCensus.figures.reduce((n, f) => n + f.materials, 0) / nf).toFixed(0)} -> ${(r.compactCensus.figures.reduce((n, f) => n + f.materials, 0) / nf).toFixed(0)} materials`);
    save();
  }
  // ---- the same picture
  const cropList = [...new Set([...named(CROPS), ...(EVERY ? list.filter((_, i) => i % EVERY === Math.floor(EVERY / 2)) : [])])];
  if (cropList.length) say('\nTHE SAME PICTURE: the middle frame of a shot drawn own, own again, compact (pixels of 921600 that differ by 1, 3, 9, 33 levels or more; the largest difference; the mean)');
  for (const s of cropList) {
    const t = +((s.a + s.b) / 2).toFixed(3), tag = `t${String(Math.round(t * 10)).padStart(4, '0')}-` + String(s.name).replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').slice(0, 36).toLowerCase();
    const r = await page.evaluate(([t, who]) => {
      const F = window.__ab, th = window.pilot.theater;
      F.set(false); th.renderFrame(t); th.renderFrame(t); const A1 = F.grab(); th.renderFrame(t); const A2 = F.grab();
      F.set(true); th.renderFrame(t); th.renderFrame(t); const B = F.grab();
      const same = F.diff(A1, A2), d = F.diff(A2, B), pl = F.places(who);
      return { same: same.stats, diff: d.stats, fig: pl.fig, places: pl.at.map(p => `${p.label} at ${Math.round(p.x)},${Math.round(p.y)}`), own: F.png(A2), compact: F.png(B), heat: F.png(d.heat), sheet: pl.at.length ? F.sheet(A2, B, d.heat, pl.at) : null };
    }, [t, WHO]);
    for (const [k, v] of [['own', r.own], ['compact', r.compact], ['difference-x16', r.heat], ['crops', r.sheet]]) if (v) writeFileSync(path.join(outDir, `${tag}-${k}.png`), Buffer.from(v, 'base64'));
    const f = d => `${d.differ} (${(100 * d.differ / d.pixels).toFixed(2)}%), ${d.by3}, ${d.by9}, ${d.by33}; largest ${d.max}; mean ${d.mean}`;
    say(`  ${s.name} at ${t} s -> ${tag}-*.png`); say(`     own against own again: ${f(r.same)}`); say(`     own against compact:   ${f(r.diff)}`); say(`     crops on ${r.fig}: ${r.places.join('; ')}`);
if (cropList.indexOf(s) < STILLS) {
      // the paused frame, refined: own, then compact
      const still = async on => { await page.evaluate(([t, on]) => { const F = window.__ab, th = window.pilot.theater; th.pause?.(); F.set(on); th.seek(t); th.renderFrame(t); }, [t, on]);
        await page.waitForFunction(() => window.pilot.theater.getMetrics().still?.done === true, null, { timeout: 120000, polling: 100 }); };
      try {
        await still(false); await page.evaluate(() => { window.__stillOwn = window.__ab.grab(); });
        await still(true);
        const q = await page.evaluate(([who]) => { const F = window.__ab, B = F.grab(), d = F.diff(window.__stillOwn, B), pl = F.places(who); return { diff: d.stats, own: F.png(window.__stillOwn), compact: F.png(B), sheet: pl.at.length ? F.sheet(window.__stillOwn, B, d.heat, pl.at) : null, ms: window.pilot.theater.getMetrics().still?.ms }; }, [WHO]);
        for (const [k, v] of [['still-own', q.own], ['still-compact', q.compact], ['still-crops', q.sheet]]) if (v) writeFileSync(path.join(outDir, `${tag}-${k}.png`), Buffer.from(v, 'base64'));
        say(`     paused and refined (sixteen renders; ${q.ms} ms compact), own against compact: ${f(q.diff)} -> ${tag}-still-*.png`);
      } catch (e) { say(`     paused and refined: FAILED ${e.message.split('\n')[0]}`); }
    }
    save();
  }
  await page.evaluate(() => window.__ab.set(true));
  // ---- a frame from the middle of every shot, as the Theater shows it (compact)
  if (FRAMES_DIR) {
    mkdirSync(FRAMES_DIR, { recursive: true }); await page.addStyleTag({ content: '.th-splash{display:none!important}' });
    for (const s of list) { const t = +((s.a + s.b) / 2).toFixed(3); await page.evaluate(t => { const th = window.pilot.theater; th.pause?.(); th.seek(t); th.renderFrame(t); }, t); await page.waitForTimeout(50);
      writeFileSync(path.join(FRAMES_DIR, `t${String(Math.round(t * 1000)).padStart(6, '0')}.jpg`), await page.screenshot({ type: 'jpeg', quality: 90 })); }
    say(`\n${list.length} frames (the middle of every shot, compact, as the Theater shows them) -> ${FRAMES_DIR}`); save();
  }
  // ---- played: the Theater's own clock and animation frames, both ways turn about
  if (PLAY) {
    const play = async (from, secs, on) => {
      await page.evaluate(([t, on]) => { const F = window.__ab, th = window.pilot.theater; th.pause?.(); F.set(on); th.seek(t); th.renderFrame(t); }, [from, on]); await page.waitForTimeout(100);
      const a = await page.evaluate(() => { const th = window.pilot.theater; th.play(); return [performance.now(), th.getMetrics().framesRendered]; });
      await page.waitForTimeout(Math.round(secs * 1000));
      const b = await page.evaluate(() => { const th = window.pilot.theater, m = th.getMetrics(); th.pause(); return [performance.now(), m.framesRendered]; });
      return +((b[1] - a[1]) / ((b[0] - a[0]) / 1000)).toFixed(1);
    };
    say(`\nPLAYED by the Theater (its own clock and animation frames; frames drawn / seconds; each shot from its first frame for its length, at most ${PLAY_MAX} s, ${PLAY} time(s) each way turn about; the median, then the plays); free memory ${free()} GB`);
    say('  at     | shot                                         | own: frames a second | compact: frames a second | plays own / compact');
    const played = [];
    for (const s of list) {
      const secs = Math.max(.4, Math.min(PLAY_MAX, (s.end ?? info.dur) - s.at - .1)), own = [], compact = [];
      await play(s.at, .25, false); await play(s.at, .25, true);
      for (let k = 0; k < PLAY; k++) { own.push(await play(s.at, secs, false)); compact.push(await play(s.at, secs, true)); }
      const low = x => [...x].sort((u, v) => u - v)[Math.floor((x.length - 1) / 2)]; played.push({ at: s.at, name: s.name, own: low(own), compact: low(compact), plays: [own, compact] });
      say(`  ${s.at.toFixed(2).padStart(6)} | ${String(s.name).slice(0, 44).padEnd(44)} | ${String(played.at(-1).own).padStart(20)} | ${String(played.at(-1).compact).padStart(24)} | ${own.join(', ')} / ${compact.join(', ')}`); save();
    }
    writeFileSync(path.join(outDir, 'played.json'), JSON.stringify(played, null, 1));
    const under = k => played.filter(r => r[k] < 30);
    say(`  under 30 frames a second: own pieces ${under('own').length} of ${played.length}, compact ${under('compact').length}${under('compact').length ? ' (' + under('compact').map(r => `${r.name}: ${r.compact}`).join('; ') + ')' : ''}; free memory ${free()} GB`);
    await page.evaluate(() => window.__ab.set(true));
  }
  say(`\ndone ${new Date().toISOString()}; free memory ${free()} GB`);
} catch (e) { say('FAILED ' + (e.stack ?? e.message)); process.exitCode = 1; } finally { await browser?.close(); await (server?.close?.()); save(); }
