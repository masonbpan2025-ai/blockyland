// Check the picture the export draws (cinematic renderer ON, as scripts/render-film.mjs draws it), at the middle of every shot, for the two faults a viewer
// sees at once and the Theater's Fast frames never show (the user, 2026-12-18, episode 2: B-47 "beginning part of clip 3 is overly exposured", B-49 "if you are just
// showing one face, this face should be in focus"; film/guides/CINEMA_RENDERING.md "Wash and focus"):
//   WASH  the picture has a milky veil: the luma's 2nd percentile >= 0.20 AND its 10th >= 0.40 (letterbox and subtitle band left out) AND the bloom lifts the black point by 0.08 or more (clip 3 before: 0.12-0.18) (the frame is drawn again with the bloom off: a bright white wall behind a face is "high key", listed, not counted). Cause found: the bloom's
//         high-pass keeping a whole white hall (src/cinema/cineBloom.js); also a haze, a shaft, an exposure.
//   SOFT  the subject the lens is focused on is soft: the edge sharpness (cineFrameLook.js edgeSharpness: contrast-relative, so a dark sharp face passes and a blurred bright
//         one fails) in a square 16% of the width each way round the focus point's projection is under 0.43 (blurred 0.34-0.40; sharp 0.59-0.98, dark night halls 0.92-0.96).
//         Cause found: another head between the lens and the subject (src/cinema/cineFocus.js), a lens opened too far for a head's depth, a focus point off the frame.
//         With no focus point (a lens of the film's own that gives a distance, or a shot with no face) the whole picture is measured: "nothing in the picture is sharp".
//   node film/scripts/on-bundle.mjs <bundle> film/scripts/check-film-render.mjs <page.html> [--from=s] [--to=s] [--at=t1,t2,..] [--png=<dir>] [--all]
// Without --all: each shot's middle (and, for a shot over 3 s, its 25% and 75% points). --png=<dir> keeps the frames. A shot may declare
// `window.pilot.renderAllow = [{ shot, why }]` (a deliberate wash, e.g. a white-out flash, or a deliberate soft face, e.g. a rack focus's first half).
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import path from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';

const page_ = process.argv[2];
if (!page_) throw new Error('usage: node film/scripts/check-film-render.mjs <page.html> [--from=s] [--to=s] [--at=t,t] [--png=dir]');
const strArg = name => process.argv.find(a => a.startsWith(`--${name}=`))?.split('=')[1];
const arg = name => { const v = strArg(name); return v === undefined ? undefined : Number(v); };
const pngDir = strArg('png'); if (pngDir) mkdirSync(pngDir, { recursive: true });
const server = await createServer({ configFile: false, root: path.resolve('.'), cacheDir: 'node_modules/.vite-film-keyframes', optimizeDeps: { entries: [page_], include: ['three'], noDiscovery: true }, logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
let browser;
try {
  await server.listen();
  browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&physics=off&samples=1`, { waitUntil: 'commit', timeout: 300000 });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: +process.env.CHECK_LOAD_MS || 600000 }).catch(e => { console.error(errors.join('\n')); throw e; });
  const rows = await page.evaluate(async o => {
    const L = await import('/src/cinema/cineFrameLook.js'), p = window.pilot, T = p.THREE, W = 480, H = 270, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d', { willReadFrequently: true });
    const shots = p.shots(), at = o.at ?? shots.flatMap(s => { const d = s.end - s.at; return (d > 3 ? [.25, .5, .75] : [.5]).map(k => +(s.at + d * k).toFixed(2)); }), out = [];
    for (const t of at) {
      if (t < (o.from ?? 0) || t > (o.to ?? Infinity)) continue;
      const shot = shots.findLast(s => t >= s.at) ?? shots[0];
      const focus = p.focusFrame?.(t), faces = focus?.faces ?? [];
      const large = faces.filter(f => f.width >= 100 && f.facing >= .38 && Math.abs(f.x) < .80 && Math.abs(f.y) < .82);
      // the faces the lens names; when it names none, the look's subject if it is one figure (check-film-focus.mjs)
      const tracked = large.filter(f => f.target), declared = faces.filter(f => f.declared);
      const detail = focus?.tracked ?? tracked.length ? tracked : !focus?.focusIntent && declared.length === 1 ? large.filter(f => f.declared) : [];
      const softFaces = detail.filter(f => f.blur > 3);
      let png, lens, px, wash;   // (a frame drawn black is drawn again, up to twice: clip 5's first posters came out black in the check and not in a probe)
      for (let k = 0; k < 3; k++) {
        png = p.poster(t); lens = p.lastLens;
        const img = new Image(); img.src = 'data:image/png;base64,' + png; await img.decode(); g.drawImage(img, 0, 0, W, H);
        px = g.getImageData(0, 0, W, H).data; wash = L.washOf(px, W, H); if (wash.p50 > 0 || wash.p2 > 0) break;
      }
      const gray = L.grayOf(px, W, H), black = wash.p50 === 0 && L.washOf(px, W, H).p10 === 0;
      let sharp = null, where = 'the picture';
      if (lens?.point) { const v = lens.point.clone().project(p.camera); if (Math.abs(v.x) < .95 && Math.abs(v.y) < .95) { sharp = L.edgeSharpness(gray, W, H, (v.x + 1) / 2 * W, (1 - v.y) / 2 * H, W * .16); where = 'the focus point'; } }
      if (sharp === null && !lens?.point) sharp = L.edgeSharpness(gray, W, H, W / 2, H * .44, W * .5);
      // a washed frame is drawn again with the bloom off: a veil the bloom lays (clip 3's hall) goes, a bright white set (a wall behind a face) stays: high key, not a fault
      let veil = null;
      if (L.isWashed(wash) && p.debug?.stage?.cineRenderer?.bloom) {
        const bl = p.debug.stage.cineRenderer.bloom, was = bl.strength; Object.defineProperty(bl, 'strength', { get: () => 0, set() {}, configurable: true });
        try { const img2 = new Image(); img2.src = 'data:image/png;base64,' + p.poster(t); await img2.decode(); g.drawImage(img2, 0, 0, W, H); veil = +(wash.p2 - L.washOf(g.getImageData(0, 0, W, H).data, W, H).p2).toFixed(3); } finally { delete bl.strength; bl.strength = was; }
      }
      const cs = p.debug?.stage?.cineRenderer?.settings, B = await import('/src/cinema/cineBloom.js'), glow = cs?.frameMedian === undefined ? null : +(B.bloomStrength(1, cs.bloomPassed, cs.frameMedian)).toFixed(2);   // (the share of the look's bloom kept: 1 = as before)
      out.push({ t, shot: shot.name, black, wash, washed: L.isWashed(wash), veil, glow, median: cs?.frameMedian === undefined ? null : +cs.frameMedian.toFixed(2), sharp, soft: L.isSoft(sharp), softFaces, where, png });
    }
    return { out, allow: p.renderAllow ?? [] };
  }, { from: arg('from'), to: arg('to'), at: strArg('at')?.split(',').map(Number) });
  let n = 0;
  for (const r of rows.out) {
    if (pngDir) writeFileSync(path.join(pngDir, `t${r.t.toFixed(2)}_${r.shot}.png`), Buffer.from(r.png, 'base64'));
    const allowed = rows.allow.some(a => a.shot === r.shot);
    if (r.black && !allowed) { n++; console.log(`${r.t.toFixed(2).padStart(7)} s  ${r.shot}: BLACK frame (drawn black three times)`); continue; }
    if (r.washed && !allowed && (r.veil ?? 1) >= .08) { n++; console.log(`${r.t.toFixed(2).padStart(7)} s  ${r.shot}: WASH black point ${r.wash.p2}, lower tenth ${r.wash.p10}${r.veil === null ? '' : `; the bloom lifts the black point by ${r.veil}`} (a milky veil over a white set)`); }
    else if (r.washed && !allowed) console.log(`   (high key, not counted) ${r.t.toFixed(2)} s ${r.shot}: black point ${r.wash.p2}, lower tenth ${r.wash.p10}, the bloom lifts it by ${r.veil}: a bright set, no veil`);
    if (r.softFaces.length && !allowed) {
      n++;
      console.log(`${r.t.toFixed(2).padStart(7)} s  ${r.shot}: SOFT face depth (${r.softFaces.map(f => `${f.name}, ${f.blur.toFixed(1)} px`).join('; ')} at 1080p)`);
    } else if (r.soft && !allowed) { n++; console.log(`${r.t.toFixed(2).padStart(7)} s  ${r.shot}: SOFT at ${r.where} (edge sharpness ${r.sharp.s90} < 0.43): ${r.where === 'the focus point' ? 'the subject the lens is focused on is out of focus' : 'nothing in the picture is sharp'}`); }
  }
  if (process.argv.includes('--table')) for (const r of rows.out) console.log(`${r.t.toFixed(2).padStart(7)} ${r.shot.padEnd(10)} p05 ${r.wash.p05} p2 ${r.wash.p2} p10 ${r.wash.p10} p50 ${r.wash.p50} sharp ${r.sharp?.s90 ?? null} (${r.where}); HDR median ${r.median}, bloom kept ${r.glow}`);
  console.log(n ? `${n} render finding(s) in ${rows.out.length} frames` : `clean: ${rows.out.length} frames drawn with the cinematic renderer: no wash, no soft face`);
  if (errors.length) console.error(errors.join('\n'));
  process.exitCode = n ? 1 : 0;
} finally { await browser?.close(); await server.close(); }
