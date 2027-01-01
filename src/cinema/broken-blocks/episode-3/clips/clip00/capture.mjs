#!/usr/bin/env node
// The trailer's footage (clips 0 and 1, NOTES B-21): frames taken from the finished Theater bundles of clips 2-24, by the edit list `trailer.js`.
//
//   node src/cinema/broken-blocks/episode-3/clips/clip00/capture.mjs [--width=1280] [--only=id,id] [--clips=13-21] [--force] [--draft] [--dry] [--keep=id,id: the source was built again but this shot is the same: record it, draw nothing]
//   node .../capture.mjs --scan=2,3,4 [--fps=5]          (every clip's frames, small, into EP/trailer/scan/clipNN: to choose from)
//
// Each source bundle is opened once and never changed. A frame is the bundle's own 3D picture (the Theater's Cinema preset with SAMPLES lens and shutter
// samples, so a fast blow has its motion blur): read from the WebGL canvas, so no subtitle, label, letterbox or fps badge can be in it.
// Written to EP/trailer/w<width>/c<0|1>/<id>/<nnnn>.jpg (c0: clip 0's page, c1: clip 1's; EP/trailer/c0.js and c1.js name them for the pages), with EP/trailer/w<width>/stamps.json: a shot is drawn again only when a frame is missing, or its source
// bundle's build-stamp.txt, or its line in the edit list, has changed. So when a clip is rebuilt: run this again, then deliver.sh 0 and 1.
// --width: 1280 for the Theater; 1920 or 3840 for the final render (the page is then opened as the export opens it, and drawn at that size).
// A shot's optional `lens` changes the source's own camera as the frame is drawn (nothing is cropped or enlarged afterwards); `cam` replaces it: pos, look in the world, or `on` ('W.dragon.head'): metres from an object the bundle's pilot.debug holds. `fog` { color, near, far } and `tint` (multiplied over the picture), and `glow` (lights at points of an object, over it), are for a shot that needs weather its source has not; `gain` opens a night picture up (1.4: that much more light), `lift` (a dark colour, screened over it) opens its blacks;
// `samples`: more shutter samples for a move so fast that six leave six pictures.
// It takes a page slot (film/scripts/job-slots.mjs). Start it detached; the log ends with ALL DONE.
import { chromium } from '@playwright/test';
import sharp from 'sharp';
import http from 'node:http';
import { createReadStream, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { takeSlot } from '../../../../../../film/scripts/job-slots.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../../../..');
export const EP = path.join(ROOT, 'outputs/broken-blocks/episode 3 - The First Hegemon'), OUT = path.join(EP, 'trailer');
const args = process.argv.slice(2), opt = (k, d) => args.find(a => a.startsWith(`--${k}=`))?.slice(k.length + 3) ?? d, has = k => args.includes(`--${k}`);
const say = (...a) => console.log(`[${new Date().toTimeString().slice(0, 8)}]`, ...a);
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.svg': 'image/svg+xml', '.glb': 'model/gltf-binary' };
export const bundleOf = clip => path.join(EP, 'theater_mode_clips', `theater${clip}`);
export const stampOf = clip => readFileSync(path.join(bundleOf(clip), 'build-stamp.txt'), 'utf8').trim();

/** A read-only server over one bundle folder. */
const serve = dir => new Promise(res => { const s = http.createServer((q, r) => { const rel = decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/, '') || 'index.html', f = path.resolve(dir, rel);
  if (!f.startsWith(dir) || !existsSync(f) || statSync(f).isDirectory()) { r.writeHead(404); r.end(); return; }
  r.writeHead(200, { 'Content-Type': MIME[path.extname(f).toLowerCase()] ?? 'application/octet-stream', 'Content-Length': statSync(f).size }); createReadStream(f).pipe(r); });
  s.listen(0, '127.0.0.1', () => res({ url: `http://127.0.0.1:${s.address().port}/`, close: () => s.close() })); });

/** In the page: the lens of the edit list laid over the source's camera, and one frame read off the WebGL canvas. */
function inPage() {
  const P = window.pilot, stage = P.debug?.stage, V3 = P.THREE.Vector3, D = Math.PI / 180;
  const EASE = { lin: k => k, out: k => 1 - (1 - k) ** 3, in: k => k ** 2, both: k => k * k * (3 - 2 * k) };
  const at = (v, k) => Array.isArray(v) ? v[0] + (v[1] - v[0]) * k : (v ?? 0);
  let L = null;
  if (stage) { const before = stage.onFrame; stage.onFrame = (t, shot, c) => { if (L) aim(t, c); before?.(t, shot, c); mist(L?.fog); }; }
  let kept = null;      // (a shot's own fog, { color, near, far }: the source's comes back with the next shot)
  function mist(f) { const s = stage.scene, g = s.fog; if (!g) return; if (f) { kept ??= [g.color.clone(), g.near, g.far, s.userData.keepLookFog]; g.color.set(f.color); g.near = at(f.near, now); g.far = at(f.far, now); s.userData.keepLookFog = true; } else if (kept) { g.color.copy(kept[0]); g.near = kept[1]; g.far = kept[2]; s.userData.keepLookFog = kept[3]; kept = null; } }
  let now = 0;      // (how far through the shot, eased)
  function aim(t, c) {
    const lens = L.lens ?? {}, u = Math.min(1, Math.max(0, (t - L.t0) / Math.max(1e-4, L.t1 - L.t0))), k = now = (EASE[lens.ease ?? L.cam?.ease ?? 'out'])(u), cam = P.camera;
    if (L.cam) { const o = L.cam.on ? L.cam.on.split('.').reduce((x, n) => x?.[n], P.debug) : null; if (L.cam.on && !o) throw new Error('capture: nothing at debug.' + L.cam.on); o?.updateWorldMatrix(true, false); const base = o ? o.getWorldPosition(new V3()) : new V3();
      const m = (a, b) => new V3(...a).lerp(new V3(...(b ?? a)), k).add(base); c.pos.copy(m(L.cam.pos, L.cam.pos1)); c.look.copy(m(L.cam.look, L.cam.look1)); c.fov = at(L.cam.fov, k); c.roll = at(L.cam.roll, k) * D; }
    const f = c.look.clone().sub(c.pos), dist = f.length(); f.normalize(); const r = new V3().crossVectors(f, new V3(0, 1, 0)).normalize(), up = new V3().crossVectors(r, f);
    const move = new V3().addScaledVector(f, at(lens.dolly, k)).addScaledVector(r, at(lens.truck, k)).addScaledVector(up, at(lens.lift, k)); c.pos.add(move); c.look.add(move);
    const pan = at(lens.pan, k) * D, tilt = at(lens.tilt, k) * D; if (pan || tilt) c.look.copy(c.pos).addScaledVector(f, dist).addScaledVector(r, Math.tan(pan) * dist).addScaledVector(up, Math.tan(tilt) * dist);
    const zoom = lens.zoom === undefined ? 1 : at(lens.zoom, k); c.fov = 2 * Math.atan(Math.tan(c.fov * D / 2) / zoom) / D; c.roll = (c.roll ?? 0) + at(lens.roll, k) * D;
    cam.position.copy(c.pos); cam.up.set(0, 1, 0); cam.lookAt(c.look); if (c.roll) cam.rotateZ(c.roll); cam.fov = c.fov; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  }
  const cv = document.createElement('canvas'), ink = cv.getContext('2d', { alpha: false }); ink.imageSmoothingQuality = 'high';
  window.__grab = ({ t, w, h, spec, shutter, q = .97 }) => {
    L = spec; if (cv.width !== w) { cv.width = w; cv.height = h; ink.imageSmoothingQuality = 'high'; }
    const cine = stage?.cineRenderer; if (cine && shutter !== undefined) cine.settings.shutter = shutter;
    const info = P.theater ? P.theater.renderFrame(t) : P.renderFrame(t), gl = P.renderer.domElement;
    ink.filter = (L?.gain ? `brightness(${L.gain}) ` : '') + (gl.style.filter || (L?.gain ? '' : 'none')); ink.drawImage(gl, 0, 0, w, h); ink.filter = 'none';
    if (L?.lift) { ink.globalCompositeOperation = 'screen'; ink.fillStyle = L.lift; ink.fillRect(0, 0, w, h); ink.globalCompositeOperation = 'source-over'; }
    if (L?.tint) { ink.globalCompositeOperation = 'multiply'; ink.fillStyle = L.tint; ink.fillRect(0, 0, w, h); ink.globalCompositeOperation = 'source-over'; }
    for (const e of L?.glow ?? []) { const o = e.on.split('.').reduce((x, n) => x?.[n], P.debug), v = o.localToWorld(new V3(...e.at)).project(P.camera), x = (v.x + 1) / 2 * w, y = (1 - v.y) / 2 * h, r = at(e.r, now) * w / 1280, a = at(e.a ?? 1, now);
      const g = ink.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${e.rgb},${a})`); g.addColorStop(.25, `rgba(${e.rgb},${a * .45})`); g.addColorStop(1, `rgba(${e.rgb},0)`); ink.globalCompositeOperation = 'lighter'; ink.fillStyle = g; ink.fillRect(x - r, y - r, 2 * r, 2 * r); ink.globalCompositeOperation = 'source-over'; }
    return { shot: info?.shot ?? null, jpg: cv.toDataURL('image/jpeg', q).split(',')[1] };
  };
  window.__set = ({ quality, samples }) => { P.theater?.setQuality(quality); const c = stage?.cineRenderer; if (c && samples) c.settings.samples = samples; return { cine: !!c, samples: c?.settings.samples, shutter: c?.settings.shutter, stage: !!stage }; };
  return { shots: P.shots(), duration: P.story.duration };
}

export async function openBundle(browser, clip, { dir = null, width = 1280, quality = 'cinema', samples = 6 } = {}) {
  const srv = await serve(dir ? path.resolve(dir) : bundleOf(clip)), big = width > 1280, page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('pageerror', e => say(`clip ${clip} PAGEERROR`, String(e.message).slice(0, 200)));
  await page.goto(`${srv.url}${big ? '?export&subs=off&chrome=off' : '?theater&refine=off&subs=off&hud=off'}`, { waitUntil: 'commit', timeout: 600000 });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 900000 });
  const info = await page.evaluate(inPage), set = await page.evaluate(o => window.__set(o), { quality, samples: big ? undefined : samples });
  return { page, info, set, close: async () => { await page.close(); srv.close(); } };
}
export const launch = () => chromium.launch({ channel: 'msedge', headless: true });

async function scan(list, fps) {
  await takeSlot('page', `ep3 trailer scan clips ${list.join(',')}`);
  const browser = await launch();
  try {
    for (const clip of list) {
      const dir = path.join(OUT, 'scan', `clip${String(clip).padStart(2, '0')}`), sf = path.join(dir, 'shots.json');
      if (!has('force') && existsSync(sf) && JSON.parse(readFileSync(sf, 'utf8')).stamp === stampOf(clip)) { say(`clip ${clip}: kept`); continue; }
      rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
      const t0 = Date.now(), b = await openBundle(browser, clip, { quality: 'fast', samples: 0 }), n = Math.floor(b.info.duration * fps), shotAt = [];
      for (let i = 0; i < n; i++) { const t = i / fps, r = await b.page.evaluate(o => window.__grab(o), { t, w: 480, h: 270, spec: null, q: .8 }); shotAt.push(r.shot); writeFileSync(path.join(dir, `${String(Math.round(t * 100)).padStart(5, '0')}.jpg`), Buffer.from(r.jpg, 'base64')); }
      writeFileSync(sf, JSON.stringify({ stamp: stampOf(clip), fps, duration: b.info.duration, shots: b.info.shots, stage: b.set.stage, cine: b.set.cine }));
      await b.close(); say(`clip ${clip}: ${n} frames, ${b.info.duration.toFixed(1)} s of film, stage ${b.set.stage}, cine ${b.set.cine}, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
    }
  } finally { await browser.close(); }
}

/** The source second of frame i of a shot: `rate` (1 = as filmed, .4 = slowed), or `ramp` [[frame, rate], ...] held from each frame on. */
export const sourceTime = (s, i) => { if (!s.ramp) return s.from + i * (s.rate ?? 1) / 30; let t = s.from; for (let k = 0; k < i; k++) t += (s.ramp.findLast(r => k >= r[0])?.[1] ?? 1) / 30; return t; };
const rateAt = (s, i) => s.ramp ? (s.ramp.findLast(r => i >= r[0])?.[1] ?? 1) : (s.rate ?? 1);

async function capture() {
  const { FOOTAGE } = await import('./trailer.js');
  const width = +opt('width', 1280), h = Math.round(width * 9 / 16), draft = has('draft'), dir = path.join(OUT, draft ? 'draft' : `w${width}`), sf = path.join(dir, 'stamps.json'); mkdirSync(dir, { recursive: true });
  const samples = draft ? 1 : 6, JPEG = +opt('jpeg', 80), only = opt('only')?.split(','), span = opt('clips')?.split(',').map(x => x.split('-').map(Number));      // (--clips=13-21 or --clips=4,13-16)
  const read = () => existsSync(sf) ? JSON.parse(readFileSync(sf, 'utf8')) : {}, kept = read(), gone = [];
  // (one job a source clip, several at once (2026-12-24): each puts its own shots into the file as it stands then, never the file as it was when the job began)
  const put = (id, key) => { const now = read(); for (const d of gone) delete now[d]; if (key) now[id] = key; writeFileSync(sf, JSON.stringify(now, null, 1)); };
  const keyOf = s => JSON.stringify([stampOf(s.clip), s.clip, s.from, s.frames, s.rate ?? 1, s.ramp ?? 0, s.lens ?? 0, s.cam ?? 0, s.shutter ?? 0, draft ? samples : s.samples ?? samples, JPEG, ...(s.fog || s.tint ? [s.fog ?? 0, s.tint ?? 0, s.glow ?? 0] : []), ...(s.gain ? ['gain', s.gain] : []), ...(s.lift ? ['lift', s.lift] : [])]);
  const need = FOOTAGE.filter(s => (!only || only.includes(s.id)) && (!span || span.some(([a, b = a]) => s.clip >= a && s.clip <= b))).filter(s => has('force') || kept[s.id] !== keyOf(s) || Array.from({ length: s.frames }, (_, i) => path.join(dir, `c${s.part}`, s.id, `${String(i).padStart(4, '0')}.jpg`)).some(f => !existsSync(f)));
  if (!only && !span) for (const p of [0, 1]) for (const d of existsSync(path.join(dir, `c${p}`)) ? readdirSync(path.join(dir, `c${p}`)) : []) if (!FOOTAGE.some(s => s.id === d && s.part === p)) { rmSync(path.join(dir, `c${p}`, d), { recursive: true, force: true }); gone.push(d); delete kept[d]; }      // (a shot cut from the edit list leaves the folder: these are this script's own frames)
  if (opt('keep')) { for (const id of opt('keep').split(',')) { const s = need.find(x => x.id === id); if (!s) { say(`  ${id}: not stale`); continue; } put(id, keyOf(s)); say(`  ${id}: kept for clip ${s.clip}'s bundle of ${stampOf(s.clip)}`); } return; }      // (looked at: the source was built again, this moment of it is the same)
  const clips = [...new Set(need.map(s => s.clip))].sort((a, b) => a - b), total = need.reduce((a, s) => a + s.frames, 0);
  say(`${FOOTAGE.length} shots in the edit list, ${need.length} to draw (${total} frames) from clips ${clips.join(', ') || '-'}; ${width}x${h}, ${samples} samples`);
  // what the pages import (one small module a page, naming this folder): the last capture's width is what the next build shows
  const index = () => { for (const p of [0, 1]) writeFileSync(path.join(OUT, `c${p}.js`), `// written by clips/clip00/capture.mjs: the frames clip ${p}'s page shows\nexport default import.meta.glob('./${path.basename(dir)}/c${p}/*/*.jpg', { eager: true, query: '?url', import: 'default' });\n`); };
  if (has('dry')) { for (const s of need) say(`  ${s.id}: clip ${s.clip} ${s.from} s, ${s.frames} frames, for clip ${s.part}'s page`); return; } if (!need.length) { index(); return; }
  await takeSlot('page', `ep3 trailer capture ${need.length} shots`);
  const browser = await launch(); let done = 0; const T0 = Date.now();
  try {
    for (const clip of clips) {
      let b = await openBundle(browser, clip, { width, samples }); const stamp0 = stampOf(clip); say(`clip ${clip} open (${JSON.stringify(b.set)})`);
      for (const s of need.filter(x => x.clip === clip)) {
        const sd = path.join(dir, `c${s.part}`, s.id); rmSync(sd, { recursive: true, force: true }); mkdirSync(sd, { recursive: true });
        const spec = s.lens || s.cam || s.fog || s.tint || s.gain || s.lift ? { gain: s.gain, lift: s.lift, lens: s.lens, cam: s.cam, fog: s.fog, tint: s.tint, glow: s.glow, t0: s.from, t1: sourceTime(s, s.frames - 1) } : null, seen = new Set(); if (!draft && width <= 1280) await b.page.evaluate(n => { const c = window.pilot.debug?.stage?.cineRenderer; if (c) c.settings.samples = n; }, s.samples ?? samples);
        for (let i = 0; i < s.frames; i++) {
          const o = { t: sourceTime(s, i), w: width, h, spec, shutter: (s.shutter ?? .5) * Math.min(1.5, rateAt(s, i)) }; let r;
          for (let k = 0; ; k++) try { if (!i) await b.page.evaluate(x => window.__grab(x), o); r = await b.page.evaluate(x => window.__grab(x), o); break; }      // (the first frame twice: after the jump its first shutter sample still had the pose of the shot before)
             catch (e) { if (k >= 2) throw e; say(`clip ${clip}: ${String(e.message).slice(0, 80)}; opened again`); try { await b.close(); } catch { /* gone */ } b = await openBundle(browser, clip, { width, samples }); }
          seen.add(r.shot); await sharp(Buffer.from(r.jpg, 'base64')).jpeg({ quality: JPEG, mozjpeg: true }).toFile(path.join(sd, `${String(i).padStart(4, '0')}.jpg`)); done++;
        }
        if (seen.size > 1) say(`  NOTE ${s.id}: crosses a cut of clip ${clip} (${[...seen].join(' > ')})`);
        put(s.id, stampOf(clip) === stamp0 && keyOf(s));
        say(`  ${s.id} (${[...seen].join(' > ')}) ${s.frames} frames; ${done}/${total}, ${((Date.now() - T0) / done / 1000).toFixed(2)} s a frame`);
      }
      await b.close();
    }
    index();
  } finally { await browser.close(); }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { const s = opt('scan'); if (s) await scan(s.split(',').map(Number), +opt('fps', 5)); else await capture(); say('ALL DONE'); process.exit(0); }
  catch (e) { say('FAILED', e.stack?.slice(0, 900)); process.exit(1); }
}
