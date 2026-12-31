#!/usr/bin/env node
// One frame per shot of a built Theater bundle, and the three faults a viewer sees first, before any full frames are drawn
// (film/README.md, "Running the checks fast"). About a minute for a 40 s clip in Fast.
//
//   node film/scripts/heavy.mjs node film/scripts/scout-shots.mjs <bundle-dir> <out-dir> [--quality=fast|cinema]
//        [--at=mid | --at=start,mid,end] [--from=<s> --to=<s>] [--width=960] [--play=off]
//
// It serves the bundle with its own serve.mjs, opens it as a viewer does (Theater Mode), and fails at once (exit 2) if
// the clip does not start: the page's [role=alert] message, or an uncaught error with no player 20 s later. It reads the
// clip's shot list from
// the page (window.pilot.shots(): { at, end, name, scene }, set by claudeDirector.js) and draws each shot at its middle
// (--at: start is one frame after the cut, end one frame before the next). At each frame, for every cast member in the
// picture (window.pilot.cast: shown, its hips, chest or head inside the frame):
//   SOLID  its body inside a solid block, tested at three heights: the thigh (halfway from its feet to its hips), the
//          chest and the middle of the head. The page's voxel world (pilot.debug.stage.world, else pilot.stage.world)
//          gives the block; src/blocks.js says whether it is solid: a full cube, or inside one of a model's boxes. Not
//          judged: leaves, plants, liquids and the thin or partial blocks (slabs, stairs, fences, panes, doors, carpets,
//          signs, torches...). A figure sitting, lying or riding (userData.gait) is not tested here (SUNK below tests it).
//   HEAD   its head outside the picture while its body is in it (the middle of the head outside the frame, or behind the
//          lens).
//   NEAR   within 0.58 m of another person (hips to hips, on the ground; 2 x 0.3 m bodies less 2 cm, as
//          check-film-solids.mjs), another cast member or a crowd copy (pilot.copies?.()); a contact the page declares in
//          pilot.solidsAllow is not reported, nor anyone sitting, lying or riding.
//   FLICKER two surfaces of different meshes in one plane in the picture, which the depth buffer cannot order, so they
//          fight from frame to frame (the user on Broken Blocks episode 2, clip 2, 2026-12-09: "the floor ... has really
//          bad flicker ... make it a general fix": a place's game land laid at y 4.000 over another place's villa floor).
//          Two more renders of the shot's frame with the page's own renderer, every mesh in a pass that writes its id
//          and its depth: the nearest surface, then the nearest of any OTHER mesh; where the two lie within two steps
//          of a 24-bit depth buffer (two faces in one plane, or a plane under a floor far off), and the patch is more
//          than --flicker-min pixels (60) at the scout's size, it is found, with the two meshes' names; the frame shows
//          the pixels in magenta. It needs pilot.THREE (claudeDirector.js) and the stage's renderer and scene.
//   HELD   a thing in a figure's hand inside a solid block, 3 cm deep or more: a sword's point in the floor, a staff
//          through a wall (the user on Broken Blocks episode 2, clip 3, 2026-12-09: "swords are inside the floor"; the
//          three body points above never saw what a figure held). Every vertex of every shown thing in fig.handR and
//          fig.handL, posed (film/scripts/heldPass.mjs); judged by the same solid blocks as SOLID; sitting figures too;
//          only a thing some of which is in sight (the flicker pass's depth: a body behind a wall is not reported).
//   WORN   a thing worn on a body inside a solid block or a seat, 3 cm deep or more: a sword sheathed at the hip hanging
//          through the floor (the sweep of Broken Blocks episode 2, 2026-12-15: Bors's in clip 23, 34-38 cm deep the whole
//          clip; Haldor's golden sword in clip 26). A figure's props on its body and not in a hand that hang from it or
//          stand off it (cineInto.js WORN_THINGS: a scabbard, a quiver, a shield on the back, a horn at the belt; or
//          userData.wornCheck), not what is on the head or the body's outline (a helmet, a cape: SUNK's); 8 cm for a body
//          lying down; the blocks' rest boxes and the page's own closed meshes (src/cinema/cineInto.js wornInSolid,
//          film/scripts/heldPass.mjs wornInPage); in sight as HELD.
//   GRIP   a thing in a figure's hand that is not in its fist: no part of its drawn geometry within 3 cm of the hand's own
//          box (the user on Broken Blocks episode 2, clip 20, 2026-12-15, of banner poles standing in the air beside two
//          envoys' fists: "there are multiple scenes where flags are floating instead of being held in hand. this kind of
//          issue should never happen"). Every shown thing on fig.handR / fig.handL of a figure in the picture, and every
//          thing of the world that declares its holder (userData.heldBy = { fig, hand }), posed and measured, never drawn
//          (src/cinema/cineGrip.js gripGaps, film/scripts/heldPass.mjs gripInPage). A thing that floats by the story says
//          so (userData.floats). A small thing of the world in a fist that declares no holder is printed as a note, not
//          counted. The grips check's not-in-fist (check-film-grips.mjs --only=fist) is the same test on every 0.1 s.
//   FACE   a head 3 cm or more inside a wall, a block or a box of the film's own, a house's drawn blocks too (the user on
//          Broken Blocks episode 3, clip 12, 2026-12-28: "their face are in the stone"; SOLID tests the middle of a head and
//          the world's blocks only). src/cinema/cineInto.js headsInSolid; film/scripts/check-film-heads.mjs runs it over a clip.
//   INTO   a part of one person inside another's body by more than 5 cm (the user on Broken Blocks episode 2, clip 21,
//          2026-12-15, of a hand-over: "Galen and Haldor's bodies are too close to each other and their arms got into the
//          other person's body, violating the planning safe space room"; NEAR above tests hips to hips only). Every pair
//          of shown people one of whom is in the picture: each one's pelvis, chest, head, thighs, shins, upper arms,
//          forearms, fists (the rig's own boxes, as posed) and what its hands hold, sampled every 6 cm, against the
//          other's parts; a crowd copy (pilot.copies()) as a standing body 0.3 m across (src/cinema/cineInto.js
//          bodiesInto, film/scripts/heldPass.mjs intoInPage). Posed and measured, never drawn. Not reported: a body lying
//          down, a contact the page declares (pilot.solidsAllow: a grab, a carry, a blade in a chest), a held thing within
//          0.15 s of a declared blow (pilot.impacts()); hands (B-39, 2026-12-16: "small amount of body overlapping is
//          acceptable. For example, there can be an overlap between the hands"): a fist in another's fist, and a fist 10 cm
//          or less in another's forearm or upper arm (a hold), are notes. Still counted: an arm, a head, a trunk, a leg, a
//          held weapon or shield in another body, and a fist in a head, a trunk or a leg. Named only
//          when one of the two stands a fifth of the picture's height or more (IN_VIEW).
//   SUNK   a body that rests (lying, or its trunk tipped over 60 degrees: the fallen; sitting; kneeling; a rider's pelvis on
//          his saddle) more than 8 cm in what it rests on (a rider 14 cm: the riding kit's own seat and fall measure 6-11
//          cm; the nearest way out, up or out of a side; the user on Broken Blocks episode 2, clip 25,
//          2026-12-15, of a courier lying on the war room's carpet with his torso under the floor: "the person's body fell
//          into the floor"; SOLID above skips anyone sitting, lying or riding). The voxel world by each block's rest boxes
//          (a carpet's 1/16, a slab's half: src/cinema/cineInto.js restBoxes) and the page's own floors, seats and saddles
//          (its opaque meshes of 3000 triangles or fewer, 0.45 m across or more, closed round the point: a ray up leaves
//          through an upward face, a ray down through a downward one; a weapon or a horse's body is none). A lying head may
//          lie as deep as the rig's own lie puts it (half of what it is deeper than the trunk).
//   FLOAT  a lying body, still, whose lowest point is more than 5 cm over the surface under it. Not reported (either): a
//          body the page declares in water, mud or snow (pilot.sunkAllow: [{ who, from, to, why }]); one under a fifth of
//          the picture's height (IN_VIEW). src/cinema/cineInto.js
//          bodiesSunk, film/scripts/heldPass.mjs sunkInPage; posed and measured, never drawn.
//          film/scripts/grip-sweep.mjs runs GRIP, INTO, SUNK and FLOAT over every clip of an episode, every 0.1 s.
//   GLARE  a washed picture (the user on Broken Blocks episode 1, 2026-12-11: clip 8's "glare ... is overly strong", then "a declared beacon
//          does not excuse a washed face"; film/scripts/glarePass.mjs). Measured on the Cinema quality's frame, which has the bloom: before the
//          shots' own frames the scout draws each frame once in Cinema. A finding when (a) a cast member's face (the head box in view) is washed:
//          mean luma 220 or more, or 205 or more and flat (sd under 30), or its head box half or more at luma 235, or the bloom lifts it 120 or more to 120 or more; or (b) more than --glare-limit (0.14) of the picture is flat near-white
//          (luma 232+ with no texture in its 3 x 3), whatever the source. It names the share, the box, the faces and the likeliest source
//          (the light whose removal clears most of it, or the bloom). --glare=off skips it.
//   JITTER the lens of every frame of the clip, posed and never drawn (film/scripts/lensPass.mjs: the page's renderer made
//          a no-op while it runs), judged by src/cinema/cineJitter.js lensJitter: a shot whose lens's place or aim jerks,
//          its acceleration turning round from one frame to the next, by 0.6% of the picture's height or more (or its zoom
//          by 0.25 degrees), twice or more (the user on Broken Blocks episode 2, clip 15's rout, 2026-12-16: "the camera
//          shakes in an unnatural way here": the lens followed a median of running men, taken afresh every frame; B-40).
//          Not judged: 2 frames each side of a cut or of a lens jump; an impactCam's shake (a declared blow, pilot.impacts(),
//          or another hit the lenses are kicked by, pilot.shakes() (a volley's shafts, a fall; { t, weight }), to 0.8 s
//          after it; or, on a page that declares none, a jerk that begins with impactCam's punch-in or fits its kick); a stretch the page declares hand-held (pilot.lensAllow: [{ from, to, why }]). A lone jerk is a JOLT note
//          and a lens jump inside a shot a JUMP note (printed, not findings). --jitter=off skips it.
//   STOP   in the same pass: a lens that has travelled steadily for half a second and stops dead within 2 frames (to 5%
//          of its speed, and stays stopped), or starts as hard from rest: a jolt the eye feels (the user's clip 15
//          `struck`, 2026-12-16: 17.5 m/s to rest in two frames; B-40). Counted when the picture's motion changes by 1% of
//          its height a frame or more; not judged as for JITTER, and from 3 frames before to 0.15 s after a blow or a shake.
//          A whip, a swoop, an eased pass (clip 15's `thru`, 8 to 29 m/s and back) are not stops.
//   TWITCH in the same pass: a thing in the hand of a figure in the picture that jumps in it: it turns 6 degrees or more
//          in one frame and is still on the frames either side, or turns there and back, or its far end does (the user on
//          Broken Blocks episode 3, clip 23, 2026-12-21: "this soldier's sword flickers and changed positions quickly";
//          B-30; src/cinema/cineHeld.js heldTracker reads it, src/cinema/cineJitter.js heldJitter judges it). A blow, a
//          thing let go or taken, a cut are not jumps; a jump the film means: pilot.heldAllow: [{ who, from, to, why }].
//   FROZEN in the same pass: a person in the picture, 8% of its height or more, whose whole pose stands still (no joint
//          turning 0.2 degrees, no place moving 5 mm) for 1 s or more of a shot, of film and of the scene's clock
//          (pilot.sceneTime(t), on a page with slow motion): a cast figure by its joints, a crowd copy by its instanced
//          pieces, none moving (a still horse, by its crowd's word, cineCrowd.js userData.crowd, a STILL HORSE note); not one the set hides (the user on episode 2, clip 24's `fin`, 2026-12-16: "a bunch of raiders on the
//          ladder not moving. Just don't show them"; B-42). Not: a body lying (the fallen, settled); a declared still
//          (pilot.stillAllow: [{ who, from, to, why }], who a cast name or 'copies': a corpse, a statue, a sleeper).
//          --frozen=off skips it.
//   PLAY   after the frames, the player's Play button from the clip's first frame: its clock must move 0.35 s within
//          15 s, with sound (audioMode stream or synth, not none). --play=off skips it.
// Writes <out-dir>/frames/<nn>-<t>.jpg (each labelled with the shot's name, its time and its findings), one contact sheet
// <out-dir>/contact.jpg (at most 1920 px wide; a sheet taller than 2000 px goes on as contact-2.jpg, ...), and
// <out-dir>/report.json; prints one line per finding, then `clean` or the count. Exit 0 clean, 1 findings, 2 failed.
// It needs a rigged cast (ironFigure.js: hips, chest, head); a page without pilot.cast is drawn but not checked.
import { chromium } from '@playwright/test';
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { measureFlicker } from './flickerPass.mjs';
import { heldCandidates, judgeHeld, gripInPage, judgeGrip, intoInPage, sunkInPage, wornInPage } from './heldPass.mjs';
import { gripGaps, FIST_GAP } from '../../src/cinema/cineGrip.js';
import { bodiesInto, INTO_DEPTH, bodiesSunk, SUNK_LIMITS, restBoxes, IN_VIEW, wornInSolid, WORN_DEPTH, headsInSolid, HEAD_DEPTH } from '../../src/cinema/cineInto.js';
import { GLARE_LIMIT, measureGlare } from './glarePass.mjs';
import { lensTrackInPage } from './lensPass.mjs';
import { lensJitter, heldJitter } from '../../src/cinema/cineJitter.js';
import { heldTracker } from '../../src/cinema/cineHeld.js';
import { stillFound } from '../../src/cinema/cineStill.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const args = process.argv.slice(2), opt = (k, d) => args.find(a => a.startsWith(`--${k}=`))?.slice(k.length + 3) ?? d;
const [bundleArg, outArg] = args.filter(a => !a.startsWith('--'));
if (!bundleArg || !outArg) { console.error('usage: scout-shots.mjs <bundle-dir> <out-dir> [--quality=fast|cinema] [--at=mid|start,mid,end] [--from= --to=]'); process.exit(2); }
const bundle = path.resolve(bundleArg), out = path.resolve(outArg), framesDir = path.join(out, 'frames');
if (!existsSync(path.join(bundle, 'serve.mjs'))) { console.error(`${bundle} has no serve.mjs (a Theater bundle: build-theater.mjs)`); process.exit(2); }
await (await import('./job-slots.mjs')).takeSlot('page', `scout-shots ${path.relative(process.cwd(), bundle)}`); // machine-wide job slots (2026-12-19)
const QUALITY = opt('quality', 'fast'), AT = opt('at', 'mid').split(',').map(s => s.trim()).filter(Boolean);
if (AT.some(a => !['start', 'mid', 'end'].includes(a))) { console.error('--at takes start, mid and end'); process.exit(2); }
const FROM = opt('from') != null ? +opt('from') : -Infinity, TO = opt('to') != null ? +opt('to') : Infinity;
const W = +opt('width', 960), H = Math.round(W * 9 / 16), NEAR = +opt('near', .58), PLAY = opt('play', 'on') !== 'off', FLICKER_MIN = +opt('flicker-min', 60), GLARE = opt('glare', 'on') !== 'off', GLARE_MAX = +opt('glare-limit', GLARE_LIMIT), JIT = opt('jitter', 'on') !== 'off';
const t0 = Date.now(), secs = () => ((Date.now() - t0) / 1000).toFixed(0);
rmSync(framesDir, { recursive: true, force: true }); mkdirSync(framesDir, { recursive: true });
for (const f of existsSync(out) ? readdirSync(out) : []) if (/^contact(-\d+)?\.jpg$/.test(f)) rmSync(path.join(out, f));

// ---- which blocks a body cannot be in (src/blocks.js, read here in node)
const { BLOCK_DEFS } = await import(pathToFileURL(path.join(ROOT, 'src', 'blocks.js')).href);
const PARTIAL = ['slab', 'stair', 'fence', 'fenceGate', 'wall', 'pane', 'door', 'trapdoor', 'carpet', 'snowLayer', 'chain', 'rod', 'sign',
  'wallSign', 'hangingSign', 'banner', 'button', 'pressurePlate', 'rail', 'bed', 'flowerPot', 'candle', 'head', 'wallHead', 'wallTorch',
  'wallFan', 'pointedDripstone', 'caveVines', 'waterPlant', 'crop', 'leaves', 'liquid', 'plant', 'portal', 'endPortal'];
const REST = restBoxes(BLOCK_DEFS); // (SUNK: the boxes a body can rest on, by block)
function solidAt(id, [x, y, z]) {
  if (!id) return null;
  const d = BLOCK_DEFS[id];
  if (!d) return { name: `block ${id}` };                                  // a block the game does not know: a solid of the film's own
  if (d.solid === false || PARTIAL.some(k => d[k]) || /leaves/i.test(d.name ?? '')) return null;
  const f = [x, y, z].map(v => (v - Math.floor(v)) * 16);
  if (d.model?.boxes) return d.model.boxes.some(([a, b, c, A, B, C]) => f[0] >= a && f[0] <= A && f[1] >= b && f[1] <= B && f[2] >= c && f[2] <= C) ? { name: d.name } : null;
  if (d.shape && d.shape !== 'cube') return null;
  return { name: d.name ?? `block ${id}` };
}

// ---- the bundle, served by its own serve.mjs, opened as a viewer opens it
const srv = spawn(process.execPath, [path.join(bundle, 'serve.mjs'), '--no-open'], { cwd: bundle });
let browser, code = 2;
const report = { bundle: path.relative(ROOT, bundle).split(path.sep).join('/'), quality: QUALITY, at: AT, from: FROM, to: TO, frames: [], findings: [] };
try {
  const url = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('serve.mjs did not start')), 30000);
    srv.once('error', reject);
    srv.stdout.on('data', d => { const m = String(d).match(/http:\/\/127\.0\.0\.1:\d+\//); if (m) { clearTimeout(timer); resolve(m[0]); } });
  });
  browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: W, height: H } });
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  page.on('response', r => { if (r.status() >= 400 && !/favicon/.test(r.url())) console.log(`[scout] ${r.status()} ${r.url()}`); });
  await page.goto(`${url}?quality=${QUALITY}&refine=off`, { timeout: 600000 });
  // Ready, or a failure said at once: the page's own alert, or an uncaught error with no player 20 s later (clip 12 of
  // Ashes of the Oath stayed on "Building the world..." after a bad expression name; a viewer waited 5 minutes).
  for (let errorAt = 0; ;) {
    const s = await page.evaluate(() => window.pilot?.theater && window.pilot?.shots ? 'ready'
      : document.querySelector('[role=alert]')?.textContent?.trim() || null).catch(() => null);
    if (s === 'ready') break;
    if (s) throw new Error(`the clip did not start; the page says: ${s.slice(0, 600)}${errors.length ? `\n${errors.join('\n')}` : ''}`);
    if (errors.length && !errorAt) errorAt = Date.now();
    if (errorAt && Date.now() - errorAt > 20000) throw new Error(`the clip did not start; its errors:\n${errors.join('\n')}`);
    if (Date.now() - t0 > 600000) throw new Error('the clip did not start in 10 minutes');
    await page.waitForTimeout(500);
  }
  const info = await page.evaluate(q => {
    const P = window.pilot, th = P.theater; th.setQuality(q); const m = th.getMetrics();
    return { shots: P.shots(), duration: P.story.duration, fps: P.fps ?? P.story.fps ?? 30, from: m.clipFrom ?? 0, to: m.clipTo ?? P.story.duration, cast: Array.isArray(P.cast) ? P.cast.length : Object.keys(P.cast ?? {}).length };
  }, QUALITY);
  await page.addStyleTag({ content: `.th-splash,.th-big-play{display:none!important}
#scout-label{position:fixed;left:0;top:0;right:0;z-index:99999;font:700 ${Math.round(W / 32)}px/1.25 system-ui,sans-serif;color:#ffe45c;background:rgba(0,0,0,.62);padding:4px 10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#scout-found{position:fixed;left:0;bottom:0;right:0;z-index:99999;font:700 ${Math.round(W / 36)}px/1.25 system-ui,sans-serif;color:#ff6b5c;background:rgba(0,0,0,.7);padding:4px 10px;white-space:pre-line}
#scout-found:empty{display:none}` });
  await page.evaluate(() => { for (const id of ['scout-label', 'scout-found']) { const d = document.createElement('div'); d.id = id; document.body.append(d); } });
  console.log(`[scout] ${report.bundle}: ready after ${secs()} s; ${info.shots.length} shots, ${info.duration.toFixed(2)} s, ${info.cast} in the cast, ${QUALITY}`);

  const lo = Math.max(FROM, info.from), hi = Math.min(TO, info.to), F = 1 / info.fps, snap = t => +(Math.round(t * info.fps) / info.fps).toFixed(4);
  const picks = [];
  info.shots.forEach((s, i) => {
    const end = s.end ?? info.shots[i + 1]?.at ?? info.duration;
    if (end <= lo || s.at >= hi) return;
    const a = Math.max(s.at, lo), b = Math.min(end, hi);
    const when = { start: a + F, mid: (a + b) / 2, end: b - F };
    for (const k of AT) picks.push({ shot: s.name, scene: s.scene, at: s.at, end, kind: k, t: snap(Math.min(Math.max(when[k], a), Math.max(a, b - F / 2))) });
  });

  // ---- GLARE: each pick's frame drawn once in Cinema quality (the bloom), measured; then back to the scout's own quality
  if (GLARE) {
    if (QUALITY !== 'cinema') await page.evaluate(() => window.pilot.theater.setQuality('cinema'));
    for (const p of picks) p.glare = await page.evaluate(({ t, fn, limit }) => { const th = window.pilot.theater; th.seek(t); th.renderFrame(t); return (0, eval)('(' + fn + ')')({ ablate: true, limit, t }); }, { t: p.t, fn: measureGlare.toString(), limit: GLARE_MAX }).catch(e => ({ error: String(e.message ?? e).slice(0, 120) }));
    if (QUALITY !== 'cinema') await page.evaluate(q => window.pilot.theater.setQuality(q), QUALITY);
  }

  for (const [n, p] of picks.entries()) {
    const m = await page.evaluate(({ t, near }) => {
      const P = window.pilot, th = P.theater;
      th.seek(t); const r = th.renderFrame(t);
      const st = P.debug?.stage ?? P.stage ?? {}, cam = P.camera ?? st.camera, world = st.world ?? P.world;
      if (!cam) return { shot: r?.shot, error: 'the page exposes no camera (pilot.camera, pilot.debug.stage.camera)' };
      cam.updateMatrixWorld(); const V = cam.position.constructor;
      const shown = o => { for (let x = o; x; x = x.parent) if (x.visible === false) return false; return true; };
      const toCam = p => p.clone().applyMatrix4(cam.matrixWorldInverse);
      const ndc = p => { const c = toCam(p), v = p.clone().project(cam); return { x: v.x, y: v.y, behind: c.z > -cam.near }; };
      const inPic = n => !n.behind && Math.abs(n.x) <= 1 && Math.abs(n.y) <= 1;
      const r2 = v => v.toArray().map(x => +x.toFixed(2));
      const cast = (Array.isArray(P.cast) ? P.cast : Object.values(P.cast ?? {})).filter(a => a?.isObject3D);
      const people = [];
      for (const a of cast) {
        if (!shown(a) || !a.hips || !a.head) continue;
        a.updateMatrixWorld(true);
        const g = a.userData?.gait ?? {}, still = !!(g.sit || g.lie || g.ride);
        const feet = a.getWorldPosition(new V()), hips = a.hips.getWorldPosition(new V()), chest = (a.chest ?? a.torso ?? a.hips).getWorldPosition(new V());
        const hs = a.spec?.head?.size?.[1] ?? .5, head = a.head.localToWorld(new V(0, hs / 2, 0));
        const nh = ndc(head), body = [hips, chest].map(ndc);
        if (!inPic(nh) && !body.some(inPic)) continue;                    // not in the picture
        const thigh = feet.clone().lerp(hips, .5);
        const pts = [['the thigh', thigh], ['the chest', chest], ['the head', head]].map(([where, v]) => ({ where, at: r2(v), id: world?.getVoxel?.(Math.floor(v.x), Math.floor(v.y), Math.floor(v.z)) ?? null }));
        // (its height in the picture, a share of the frame's: head top, hips and feet, the longest span; INTO and SUNK by IN_VIEW)
        const fp = [nh, ndc(hips), ndc(feet)].filter(q => !q.behind); let size = 0;
        for (const p of fp) for (const q of fp) size = Math.max(size, Math.hypot((p.x - q.x) * (cam.aspect ?? 16 / 9), p.y - q.y) / 2);
        people.push({ who: a.name, still, feet: r2(feet), hips: r2(hips), head: { x: +nh.x.toFixed(3), y: +nh.y.toFixed(3), behind: nh.behind }, bodyIn: body.some(inPic), headIn: inPic(nh), pts, size: +size.toFixed(3) });
      }
      const copies = (P.copies?.() ?? []).filter(c => Number.isFinite(c.x) && Number.isFinite(c.z)).map(c => ({ key: c.key ?? '?', x: c.x, z: c.z, y: c.y ?? null }));
      const near_ = [];
      const allow = (a, b) => (P.solidsAllow ?? []).some(w => t >= (w.from ?? -Infinity) && t <= (w.to ?? Infinity) && (!w.a || w.a === a || w.a === b) && (!w.b || w.b === a || w.b === b));
      const live = people.filter(q => !q.still);
      for (let i = 0; i < live.length; i++) {
        const A = live[i];
        for (let j = i + 1; j < live.length; j++) {
          const B = live[j], d = Math.hypot(A.hips[0] - B.hips[0], A.hips[2] - B.hips[2]);
          if (d < near && Math.abs(A.feet[1] - B.feet[1]) < 1 && !allow(A.who, B.who)) near_.push({ a: A.who, b: B.who, d: +d.toFixed(2) });
        }
        for (const c of copies) {
          const d = Math.hypot(A.hips[0] - c.x, A.hips[2] - c.z);
          if (d < near && (c.y == null || Math.abs(A.feet[1] - c.y) < 1) && !allow(A.who, `copy ${c.key}`)) near_.push({ a: A.who, b: `crowd copy ${c.key}`, d: +d.toFixed(2) });
        }
      }
      return { shot: r?.shot, people, near: near_, copies: copies.length, world: !!world?.getVoxel };
    }, { t: p.t, near: NEAR });
    if (m.error) throw new Error(m.error);
    m.flicker = await page.evaluate(measureFlicker, {});
    m.held = judgeHeld(await page.evaluate(heldCandidates, { names: m.people.map(q => q.who) }), solidAt);
    const worn = await page.evaluate(wornInPage, { names: m.people.map(q => q.who), fn: wornInSolid.toString(), solid: REST, depth: WORN_DEPTH, t: p.t }).catch(e => ({ skipped: String(e.message ?? e).slice(0, 160) }));
    if (worn.skipped && !report.wornSkipped) { report.wornSkipped = worn.skipped; console.log(`[scout] WORN not checked: ${worn.skipped}`); }
    m.worn = Array.isArray(worn) ? worn : [];
    const gr = await page.evaluate(gripInPage, { names: m.people.map(q => q.who), fn: gripGaps.toString() }).catch(e => ({ skipped: String(e.message ?? e).slice(0, 160) }));
    if (gr.skipped && !report.gripSkipped) { report.gripSkipped = gr.skipped; console.log(`[scout] GRIP not checked: ${gr.skipped}`); }
    m.grip = judgeGrip(gr, FIST_GAP);
    for (const x of gr.notes ?? []) (report.gripNotes ??= []).push({ t: p.t, shot: p.shot, ...x });
    const into = await page.evaluate(intoInPage, { names: m.people.map(q => q.who), fn: bodiesInto.toString(), t: p.t, tol: INTO_DEPTH }).catch(e => ({ skipped: String(e.message ?? e).slice(0, 160) }));
    if (into.skipped && !report.intoSkipped) { report.intoSkipped = into.skipped; console.log(`[scout] INTO not checked: ${into.skipped}`); }
    const sizeOf = w => m.people.find(q => q.who === w)?.size ?? 0;   // (in view: one of them a fifth of the picture's height, IN_VIEW)
    for (const x of (Array.isArray(into) ? into : []).filter(x => x.hand)) (report.intoNotes ??= []).push({ t: p.t, shot: p.shot, ...x });
    m.into = (Array.isArray(into) ? into : []).filter(x => !x.hand && Math.max(sizeOf(x.a), sizeOf(x.b)) >= IN_VIEW.size);
    const sunk = await page.evaluate(sunkInPage, { names: m.people.map(q => q.who), fn: bodiesSunk.toString(), solid: REST, t: p.t, tol: SUNK_LIMITS.sunk, floatTol: SUNK_LIMITS.float, rideTol: SUNK_LIMITS.ride }).catch(e => ({ skipped: String(e.message ?? e).slice(0, 160) }));
    if (sunk.skipped && !report.sunkSkipped) { report.sunkSkipped = sunk.skipped; console.log(`[scout] SUNK not checked: ${sunk.skipped}`); }
    m.sunk = (Array.isArray(sunk) ? sunk : []).filter(x => sizeOf(x.who) >= IN_VIEW.size);
    m.face = await page.evaluate(({ fn, names, solid, tol, t }) => { const P = window.pilot, st = P.debug?.stage ?? P.stage ?? {}, cast = (Array.isArray(P.cast) ? P.cast : Object.values(P.cast ?? {})); return (0, eval)('(' + fn + ')')(cast, { world: st.world ?? P.world ?? null, scene: P.scene ?? st.scene ?? null, solid, names, tol, t, allow: P.headsAllow ?? [] }); }, { fn: headsInSolid.toString(), names: m.people.map(q => q.who), solid: REST, tol: HEAD_DEPTH, t: p.t }).catch(e => { if (!report.faceSkipped) { report.faceSkipped = String(e.message ?? e).slice(0, 160); console.log(`[scout] FACE not checked: ${report.faceSkipped}`); } return []; });
    m.face = m.face.filter(x => sizeOf(x.who) >= IN_VIEW.size);
    const found = [];
    for (const x of m.face) found.push({ kind: 'FACE', who: x.who, what: `the head ${(x.depth * 100).toFixed(0)} cm inside ${x.in} at ${x.at.join(', ')}` });
    for (const q of m.people) {
      if (!q.still) for (const pt of q.pts) { const s = solidAt(pt.id, pt.at); if (s) { found.push({ kind: 'SOLID', who: q.who, what: `${pt.where} inside ${s.name} (block ${pt.id}) at ${pt.at.map(Math.floor).join(', ')}` }); break; } }
      if (q.bodyIn && !q.headIn) {
        const side = q.head.behind ? 'behind the lens' : [q.head.y > 1 && 'above the top', q.head.y < -1 && 'below the bottom', q.head.x < -1 && 'left of the left edge', q.head.x > 1 && 'right of the right edge'].filter(Boolean).join(' and ');
        found.push({ kind: 'HEAD', who: q.who, what: `head out of the picture, ${side} (ndc ${q.head.x}, ${q.head.y}), body in it` });
      }
    }
    for (const c of m.near) found.push({ kind: 'NEAR', who: c.a, what: `${c.d.toFixed(2)} m from ${c.b} (hips to hips)` });
    for (const x of m.sunk) found.push(x.kind === 'sunk' ? { kind: 'SUNK', who: x.who, what: `${x.how === 'lie' ? 'lying' : x.how === 'ride' ? 'riding' : x.how === 'sit' ? 'sitting' : 'kneeling'}, his ${x.part} ${(x.depth * 100).toFixed(0)} cm under the top of ${x.on} at ${x.at.map(v => v.toFixed(2)).join(', ')}` }
      : { kind: 'FLOAT', who: x.who, what: `lying ${(x.gap * 100).toFixed(0)} cm over ${x.on}, touching nothing` });
    for (const x of m.into) found.push({ kind: 'INTO', who: `${x.a} and ${x.b}`, what: `${x.a}'s ${x.part} is ${(x.depth * 100).toFixed(0)} cm inside ${x.b}'s ${x.into} at ${x.at.map(v => v.toFixed(2)).join(', ')}` });
    for (const g of m.grip) found.push({ kind: 'GRIP', who: g.who, what: `${g.name}${g.item && g.item !== g.name ? ` (${g.item})` : ''} (in the ${g.hand === 'R' ? 'right' : 'left'} hand${g.how === 'declared' ? ', a thing of the world declared held' : ''}) is not in the fist: ${(g.gap * 100).toFixed(0)} cm from the hand's own box at its nearest` });
    for (const w of m.worn) found.push({ kind: 'WORN', who: w.who, what: `${w.name} (worn on the ${w.on}) ${(w.depth * 100).toFixed(0)} cm inside ${w.kind === 'block' ? `block ${w.block}` : w.mesh} at ${w.at.map(v => v.toFixed(2)).join(', ')}` });
    for (const h of m.held) found.push({ kind: 'HELD', who: h.who, what: `${h.name} (in the ${h.hand === 'R' ? 'right' : 'left'} hand) inside ${h.block} (block ${h.id}) at ${h.at.map(v => v.toFixed(2)).join(', ')}, 3 cm deep or more` });
    if (m.flicker?.px >= FLICKER_MIN) found.push({ kind: 'FLICKER', who: m.flicker.top[0] ? `${m.flicker.top[0].a} and ${m.flicker.top[0].b}` : 'two meshes', what: `${m.flicker.px} px in one plane (${(100 * m.flicker.px / m.flicker.of).toFixed(2)}% of the picture; the depth buffer cannot order them)${m.flicker.top.slice(1).map(q => `; also ${q.a} and ${q.b} (${q.px} px)`).join('')}` });
    if (p.glare && (p.glare.share > GLARE_MAX || p.glare.washedFaces?.length)) found.push({ kind: 'GLARE', who: p.glare.washedFaces?.length ? p.glare.washedFaces.join(', ') : 'the picture', what: `${p.glare.washedFaces?.length ? `face washed: ${p.glare.faces.filter(f => p.glare.washedFaces.includes(f.who)).map(f => `${f.who} mean luma ${f.mean}, ${(100 * f.bright).toFixed(0)}% at 225+`).join('; ')}; ` : ''}${(100 * p.glare.share).toFixed(0)}% of the picture washed to near-white (box ${p.glare.box?.join(', ')}; mean luma ${p.glare.mean}); likely source: ${p.glare.source}${p.glare.per?.length ? ` [${p.glare.per.map(x => `${x.what} -> ${(100 * x.share).toFixed(0)}%`).join('; ')}]` : ''}` });
    if (m.flicker && !m.flicker.skipped && !m.flicker.seen && !report.flickerSkipped) { report.flickerSkipped = 'its passes drew no surface'; console.log('[scout] FLICKER not checked: its passes drew no surface'); }
    if (m.flicker?.skipped && !report.flickerSkipped) { report.flickerSkipped = m.flicker.skipped; console.log(`[scout] FLICKER not checked: ${m.flicker.skipped}`); }
    const file = `${String(n + 1).padStart(2, '0')}-${p.t.toFixed(2)}.jpg`;
    await page.evaluate(({ label, found }) => {
      document.querySelector('#scout-label').textContent = label;
      document.querySelector('#scout-found').textContent = found.join('\n');
    }, { label: `${p.shot}  ·  ${p.t.toFixed(2)} s${AT.length > 1 ? `  (${p.kind})` : ''}`, found: found.map(f => `${f.kind} ${f.who}: ${f.what}`).slice(0, 4).concat(found.length > 4 ? [`... ${found.length - 4} more`] : []) });
    await page.waitForTimeout(40);
    writeFileSync(path.join(framesDir, file), await page.screenshot({ type: 'jpeg', quality: 85 }));
    report.frames.push({ ...p, drawnShot: m.shot, file: `frames/${file}`, people: m.people.map(q => ({ who: q.who, feet: q.feet, head: q.head, blocks: q.pts.map(x => x.id) })), copies: m.copies, voxels: m.world, flicker: m.flicker ?? null, findings: found });
    for (const f of found) report.findings.push({ t: p.t, shot: p.shot, ...f });
  }

  // ---- JITTER: the lens of every frame from lo to hi, posed (the renderer's draw made a no-op), judged shot by shot
  if (JIT) {
    const tj = Date.now(), track = await page.evaluate(lensTrackInPage, { from: Number.isFinite(lo) ? lo : 0, to: Number.isFinite(hi) ? hi : null, still: opt('frozen', 'on') !== 'off', heldFn: heldTracker.toString() }).catch(e => ({ skipped: String(e.message ?? e).slice(0, 160) }));
    if (track.skipped) { report.jitterSkipped = track.skipped; console.log(`[scout] JITTER not checked: ${track.skipped}`); }
    else {
      const r = lensJitter(track), clk = x => x.toFixed(2);
      report.jitter = { frames: track.t.length, seconds: +((Date.now() - tj) / 1000).toFixed(1), shots: r.shots.filter(x => x.found || x.jolt.length || x.jumps.length || x.shake.length).map(({ i, name, at, end, depth, events, jolt, shake, jumps, screen, smooth, found, why }) => ({ i, name, at, end, depth, events, jolt, shake, jumps, screen, smooth, found, why })) };
      for (const x of r.found) report.findings.push({ t: x.events[0].from, shot: x.name, kind: 'JITTER', who: 'the lens', what: `${x.why}; jerks at ${x.events.map(e => clk(e.from) + (e.to > e.from ? '-' + clk(e.to) : '')).join(', ')} s` });
      report.jitterNotes = r.shots.flatMap(x => [...x.jolt.map(e => ({ t: e.from, shot: x.name, kind: 'JOLT', what: `one jerk of ${e.screen}% of the picture (the place ${e.place} cm/frame^2, the aim ${e.aim}%, the zoom ${e.fov} deg)` })),
        ...x.jumps.map(j => ({ t: j.t, shot: x.name, kind: 'JUMP', what: `the lens jumps ${j.move} m and turns ${j.turn} deg in one frame inside the shot (a cut the shot list does not name)` }))]);
      for (const x of r.stopped) for (const e of x.stops) report.findings.push({ t: e.t, shot: x.name, kind: 'STOP', who: 'the lens', what: `the lens's travel ${e.kind === 'stop' ? 'stops dead' : 'starts hard'} within ${e.frames} frames: ${e.speeds.join(', ')} m/s (the picture's motion ${e.from}% -> ${e.to}% of its height a frame); brake or start it over 8-12 frames` });
      report.stop = r.stopped.map(x => ({ i: x.i, name: x.name, stops: x.stops }));
      const tw = heldJitter({ fps: track.fps, things: track.held ?? [], shots: track.shots, impacts: track.impacts, allow: track.heldAllow });
      for (const x of tw) report.findings.push({ t: x.from, shot: x.shot, kind: 'TWITCH', who: x.who, what: `${x.name}: ${x.text}, ${clk(x.from)}-${clk(x.to)} s` });
      report.twitch = tw;
      const fz = track.still ? stillFound(track) : null;
      if (fz) {
        for (const x of fz.found) for (const f of x.frozen) report.findings.push({ t: f.from, shot: x.name, kind: 'FROZEN', who: f.who === 'copies' ? `${f.men} crowd cop${f.men > 1 ? 'ies' : 'y'}` : f.who, what: `stands frozen ${f.seconds} s (${f.from.toFixed(2)}-${f.to.toFixed(2)}), ${Math.round(f.size * 100)}% of the picture's height${f.who === 'copies' ? `, at ${(f.places ?? [f.at]).slice(0, 6).map(a => a.join(' ')).join('; ')}` : ''}: give him a living pose or keep him out of the picture (pilot.stillAllow for a corpse, a statue, a sleeper)` });
        report.frozen = fz.found.map(x => ({ i: x.i, name: x.name, frozen: x.frozen }));
        for (const x of fz.shots) if (x.horses.length) report.jitterNotes.push({ t: x.horses[0].from, shot: x.name, kind: 'STILL HORSE', what: `${x.horses.length} crowd horse${x.horses.length > 1 ? 's' : ''} standing still ${Math.max(...x.horses.map(h => h.seconds))} s (no person; a living horse shifts)` });
      }
      console.log(`[scout] JITTER: ${track.t.length} frames posed in ${report.jitter.seconds} s; ${r.found.length} shot(s) jitter, ${r.stopped.length} STOP, ${tw.length} TWITCH, ${fz ? fz.found.length + ' FROZEN' : 'FROZEN off'}`);
    }
  }

  // ---- Play, as a viewer does: the player's own button, from the clip's first frame; its clock must move
  if (PLAY) {
    await page.evaluate(() => { document.querySelector('#scout-label').textContent = ''; document.querySelector('#scout-found').textContent = ''; document.querySelector('#scout-flicker')?.remove(); });
    const from = await page.evaluate(() => { const th = window.pilot.theater, m = th.getMetrics(); th.seek(m.clipFrom ?? 0); return m.clipFrom ?? 0; });
    await page.mouse.move(W / 2, H / 2); await page.mouse.move(W / 2 + 8, H / 2 + 8);   // wakes the player's controls
    const how = await page.click('.th-play', { timeout: 5000 }).then(() => 'the Play button', () => page.evaluate(() => window.pilot.theater.play()).then(() => 'pilot.theater.play()'));
    const moved = await page.waitForFunction(f => window.pilot.theater.getMetrics().position > f + .35, from, { timeout: 15000 }).then(() => true, () => false);
    const m = await page.evaluate(() => { const th = window.pilot.theater, r = th.getMetrics(); th.pause(); return { position: r.position, audioMode: r.audioMode, fps: r.fps }; });
    report.play = { from, how, moved, ...m };
    console.log(`[scout] play (${how}): ${moved ? `the clock moved from ${from.toFixed(2)} to ${m.position.toFixed(2)} s` : `the clock did not move in 15 s (at ${m.position} s)`}; sound ${m.audioMode}`);
    if (!moved) report.findings.push({ t: from, shot: '(play)', kind: 'PLAY', who: 'the player', what: `Play did not move the clock in 15 s (sound ${m.audioMode})` });
    else if (m.audioMode === 'none') report.findings.push({ t: from, shot: '(play)', kind: 'PLAY', who: 'the player', what: 'it plays without sound (audioMode none): no soundtrack and no voice manifest in the bundle' });
  }

  // ---- the contact sheet: tiles of 480 x 270 (4 a row) for one frame a shot; one row a shot otherwise
  const cols = AT.length === 1 ? 4 : AT.length === 2 ? 4 : AT.length, tw = Math.floor(1920 / cols / 2) * 2, th = Math.round(tw * 9 / 16 / 2) * 2;
  const perSheet = cols * Math.max(1, Math.floor(2000 / th)), files = report.frames.map(f => path.join(out, f.file)), sheets = [];
  for (let s = 0; s * perSheet < files.length; s++) {
    const part = files.slice(s * perSheet, (s + 1) * perSheet), name = s ? `contact-${s + 1}.jpg` : 'contact.jpg';
    const a = ['-loglevel', 'error', '-y'];
    part.forEach(f => a.push('-i', f));
    const n = part.length, c = Math.min(cols, n), layout = part.map((_, k) => `${(k % c) * tw}_${Math.floor(k / c) * th}`).join('|');
    const filters = part.map((_, k) => `[${k}:v]scale=${tw}:${th}[v${k}]`);
    a.push('-filter_complex', n > 1 ? `${filters.join(';')};${part.map((_, k) => `[v${k}]`).join('')}xstack=inputs=${n}:layout=${layout}:fill=black[out]` : `[0:v]scale=${tw}:${th}[out]`,
      '-map', '[out]', '-frames:v', '1', '-q:v', '3', path.join(out, name));
    const res = spawnSync('ffmpeg', a, { encoding: 'utf8' });
    if (res.status !== 0) console.log(`[scout] contact sheet ${name} failed: ${(res.stderr ?? '').slice(0, 300)}`); else sheets.push(name);
  }
  report.sheets = sheets; report.seconds = +((Date.now() - t0) / 1000).toFixed(1);
  writeFileSync(path.join(out, 'report.json'), JSON.stringify(report, null, 1));
  if (report.frames.some(f => !f.voxels)) console.log('[scout] the page exposes no voxel world (pilot.debug.stage.world): bodies were not tested against blocks');
  if (!info.cast) console.log('[scout] the page exposes no cast (pilot.cast): nothing was checked');
  for (const x of report.intoNotes ?? []) console.log(`${x.t.toFixed(2).padStart(7)} s  ${String(x.shot).padEnd(28).slice(0, 28)}  note  ${x.a}'s ${x.part} is ${(x.depth * 100).toFixed(0)} cm in ${x.b}'s ${x.into}: ${x.hand === 'hand' ? 'hand on hand' : 'a hand\'s hold'}, not counted (B-39)`);
  for (const x of report.gripNotes ?? []) console.log(`${x.t.toFixed(2).padStart(7)} s  ${String(x.shot).padEnd(28).slice(0, 28)}  note  ${x.name} is ${(x.gap * 100).toFixed(0)} cm from ${x.who}'s ${x.hand === 'L' ? 'left' : 'right'} fist and declares no holder (userData.heldBy): not checked as held`);
  for (const x of report.jitterNotes ?? []) console.log(`${x.t.toFixed(2).padStart(7)} s  ${String(x.shot).padEnd(28).slice(0, 28)}  note  ${x.kind} ${x.what}`);
  for (const f of report.findings) console.log(`${f.t.toFixed(2).padStart(7)} s  ${String(f.shot).padEnd(28).slice(0, 28)}  ${f.kind.padEnd(5)} ${f.who}: ${f.what}`);
  console.log(`[scout] ${report.frames.length} frame(s) of ${new Set(report.frames.map(f => f.shot + f.at)).size} shot(s) in ${secs()} s; ${sheets.map(s => path.join(out, s)).join(', ') || 'no sheet'}`);
  const kinds = {}; for (const f of report.findings) kinds[f.kind] = (kinds[f.kind] ?? 0) + 1;
  console.log(report.findings.length ? `${report.findings.length} finding(s) (${Object.entries(kinds).map(([k, v]) => `${v} ${k}`).join(', ')})` : report.flickerSkipped ? `clean, but FLICKER not checked (${report.flickerSkipped}): rebuild the bundle` : 'clean');
  code = report.findings.length ? 1 : 0;
} catch (e) {
  console.log(`[scout] FAILED: ${e.stack ?? e.message}`);
  code = 2;
} finally { await browser?.close(); srv.kill(); }
process.exit(code);
