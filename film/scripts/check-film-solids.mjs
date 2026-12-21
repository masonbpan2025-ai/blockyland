// Check that nothing in a film goes through something solid: actors' bodies and beams against the film's solid props
// and the world's blocks, at every moment of a stretch of the film. Something that goes through a prop or a wall
// without breaking it reads as a mistake (src/cinema/CINEMA_GUIDELINES.md; the fight-scene skill, "Solid things").
// The film page provides the check as window.pilot.checkSolids() (ironFilm.js has one).
//   node film/scripts/check-film-solids.mjs iron-door.html [--from=565] [--to=700] [--step=0.083]
//
// PEOPLE AGAINST PEOPLE (added 2026-12-04, after the user watched clip 6 of Ashes of the Oath: "Selene ran through a person"; NOTES
// B-21). The page's checkSolids tests an actor against props and blocks; nothing tested one body against another, so a procession
// walked through a courtier. A second pass, run by this script itself on every step (--step, 0.1 s by default), reads window.pilot.cast
// (every actor) and window.pilot.copies?.() (the crowd copies drawn that frame: [{ key, x, z, y?, tall? }]; a page with a crowd sets it,
// clip 6's is LAST_COPIES) and tests each actor's body against every other actor's body and every copy. A body is a standing capsule: its
// centre the hips' ground position, its radius --bodyR (0.3 m: the shoulders, a cape and an arm swung out), its height the figure's own (about 1.8 m); two bodies
// overlap when the centres are nearer than the radii's sum minus --slack (0.02 m) and their heights overlap by more than 0.3 m.
// Each finding gives the two, the stretch, the nearest approach and how far they overlap (centimetres).
// Not reported: a rider and the horse under it (gait.ride); a lying body (gait.lie); a contact the page declares on purpose, for a hug,
// a blow, a carry or a dance hold:
//   window.pilot.solidsAllow = [{ a: 'bram', b: 'selene', from: 12.0, to: 12.6, why: 'he lifts her' }]   (a and b optional; either order)
// HORSES AGAINST PEOPLE (added 2026-12-12, after the user saw, in clip 8 of The Age of Broken Blocks episode 2, "the horse stepped on to Haldor":
// a horse's near front hoof stood on the head of Haldor lying in the road). A third pass reads every horse of the scene (a group with isHorse: the
// ride kit's createRideHorse) and tests each of its legs and hooves (the groups named 'leg ...', world boxes) against each part of each person (head,
// arms, legs, body: world boxes), standing OR lying. A person closer to a leg than --legClear (0.3 m) is a finding, unless the person is riding
// (gait.ride) or mounting, or the page declares it: window.pilot.solidsAllow = [{ a: 'hHaldor', b: 'haldor', from, to, why }]. The muzzle and the head
// are not tested (a horse may lick a cheek); only what it stands and kicks with. --only=horses runs this pass alone.
// --only=people runs this pass alone; --only=props runs the page's check alone.
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import path from 'node:path';
import { recordCheck } from './checkStamps.mjs';
import { clipQuery } from './clipQuery.mjs'; // --clip: set up only the stretch this check sweeps (film/BUILDER_CRITIC.md, speed-up 1)

const page_ = process.argv[2];
if (!page_) throw new Error('usage: node film/scripts/check-film-solids.mjs <page.html> [--from=s] [--to=s] [--step=s] [--comic]');
const arg = name => { const a = process.argv.find(a => a.startsWith(`--${name}=`)); return a ? Number(a.split('=')[1]) : undefined; };
const comic = process.argv.includes('--comic');
const server = await createServer({ configFile: false, root: path.resolve('.'), cacheDir: 'node_modules/.vite-film-keyframes', optimizeDeps: { entries: [page_], include: ['three'], noDiscovery: true }, logLevel: 'warn', server: { host: '127.0.0.1', port: 3014, hmr: false, watch: { ignored: ['**/outputs/**'] } } });
let browser;
try {
  await server.listen();
  browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1360, height: 960 } });
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?${clipQuery()}export&cine=off&samples=1`, { waitUntil: 'commit', timeout: 300000 });
  await page.waitForFunction(() => window.pilot?.checkSolids || (window.pilot?.cast && window.pilot?.story?.duration && window.pilot?.THREE), null, { timeout: +process.env.CHECK_LOAD_MS || 600000 }).catch(e => { console.error(errors.join('\n')); throw e; });
  const only = process.argv.find(a => a.startsWith('--only='))?.slice(7);
  const found = only === 'people' || only === 'horses' ? [] : await page.evaluate(o => {
    let times;
    if (o.comic && window.pilot?.story?.lines) {
      const lines = window.pilot.story.lines, shots = window.pilot.shots?.() ?? [];
      const ts = lines.map(l => +(l.start + (l.duration ?? l.est ?? 2) * .45).toFixed(2));
      for (const s of shots) if (!lines.some(l => l.start < s.end && l.start + (l.duration ?? l.est ?? 2) > s.at)) ts.push(+((s.at + s.end) / 2).toFixed(2));
      times = [...new Set(ts)].sort((a, b) => a - b);
    }
    return window.pilot.checkSolids ? window.pilot.checkSolids({ from: o.from, to: o.to, step: o.step, times }) : [];
  }, { from: arg('from'), to: arg('to'), step: arg('step'), comic });
  for (const f of found) console.log(`${f.from.toFixed(2).padStart(8)}-${f.to.toFixed(2).padEnd(8)} ${f.what} goes through ${f.through}`);
  // ---- people against people
  const strArg = name => process.argv.find(a => a.startsWith(`--${name}=`))?.split('=')[1];
  const people = only === 'props' || only === 'horses' ? [] : await page.evaluate(async o => {
    const P = window.pilot, cast = (Array.isArray(P.cast) ? P.cast : Object.values(P.cast ?? {})).filter(a => a?.isObject3D);
    const dur = P.story.duration, t0 = o.from ?? 0, t1 = o.to ?? dur, times = new Set();
    for (let t = t0; t <= t1 + 1e-6; t += o.step) times.add(+t.toFixed(3));
    const shown = x => { for (; x; x = x.parent) if (x.visible === false) return false; return true; };
    const allow = (a, b, t) => (P.solidsAllow ?? []).some(w => t >= w.from && t <= w.to && (!w.a && !w.b || (!w.a || w.a === a || w.a === b) && (!w.b || w.b === a || w.b === b)));
    const V = P.camera.position.constructor, p = new V(), hits = [];
    for (const t of [...times].sort((x, y) => x - y)) {
      P.renderFrame(t);
      const bodies = [];
      for (const a of cast) {
        if (!shown(a)) continue; const g = a.userData?.gait ?? {}; if (g.ride || g.lie) continue;
        a.updateMatrixWorld(true); (a.hips ?? a).getWorldPosition(p);
        const base = new V(); a.getWorldPosition(base);
        bodies.push({ name: a.name, x: p.x, z: p.z, y0: base.y, y1: base.y + 1.8 * (a.scale?.y ?? 1) });
      }
      const copies = (P.copies?.() ?? []).map(c => ({ name: 'copy ' + c.key, x: c.x, z: c.z, y0: c.y ?? bodies[0]?.y0 ?? 0, y1: (c.y ?? bodies[0]?.y0 ?? 0) + 1.8 * (c.tall ?? 1), copy: true }));
      const all = [...bodies, ...copies];
      for (let i = 0; i < bodies.length; i++) for (let j = i + 1; j < all.length; j++) {
        const A = all[i], B = all[j]; if (A.name === B.name) continue;
        const d = Math.hypot(A.x - B.x, A.z - B.z), ov = 2 * o.r - d - o.slack, yo = Math.min(A.y1, B.y1) - Math.max(A.y0, B.y0);
        if (ov > 0 && yo > .3 && !allow(A.name, B.name, t)) hits.push({ t, a: A.name, b: B.name, d, ov: ov + o.slack });
      }
      await new Promise(r => setTimeout(r, 0));
    }
    const out = [];
    for (const h of hits) {
      const last = out.findLast(x => x.a === h.a && x.b === h.b);
      if (last && h.t - last.to <= o.step * 1.6) { last.to = h.t; last.n++; if (h.d < last.d) last.d = h.d; }
      else out.push({ a: h.a, b: h.b, from: h.t, to: h.t, n: 1, d: h.d });
    }
    return out;
  }, { from: arg('from'), to: arg('to'), step: arg('step') ?? .1, r: arg('bodyR') ?? .3, slack: arg('slack') ?? .02 });
  // ---- horses (legs, hooves) against people (every part, standing or lying)
  const horses = only === 'props' || only === 'people' ? [] : await page.evaluate(async o => {
    const P = window.pilot, cast = (Array.isArray(P.cast) ? P.cast : Object.values(P.cast ?? {})).filter(a => a?.isObject3D);
    if (!cast.length) return [];
    let root = cast[0]; while (root.parent) root = root.parent;
    const dur = P.story.duration, t0 = o.from ?? 0, t1 = o.to ?? dur, times = [];
    for (let t = t0; t <= t1 + 1e-6; t += o.step) times.push(+t.toFixed(3));
    const shown = x => { for (; x; x = x.parent) if (x.visible === false) return false; return true; };
    const allow = (a, b, t) => (P.solidsAllow ?? []).some(w => t >= w.from && t <= w.to && (!w.a && !w.b || (!w.a || w.a === a || w.a === b) && (!w.b || w.b === a || w.b === b)));
        const T3 = P.THREE ?? null; if (!T3) return [{ error: 'the page exposes no pilot.THREE: the horse pass cannot run' }];
    const gap = (a, b) => Math.hypot(Math.max(0, a.min.x - b.max.x, b.min.x - a.max.x), Math.max(0, a.min.y - b.max.y, b.min.y - a.max.y), Math.max(0, a.min.z - b.max.z, b.min.z - a.max.z));
    // the world box of what is SEEN of an object: its visible meshes only (Box3.setFromObject counts hidden parts too: a figure's hidden props, a compacted prop-holder's parts)
    const vbox = (obj, skip = []) => { const b = new T3.Box3(); obj.updateWorldMatrix(true, true); obj.traverseVisible(m => { if (!m.isMesh || !m.geometry || m.userData?.noFrame) return; for (let q = m; q && q !== obj; q = q.parent) if (skip.includes(q)) return; if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); b.union(m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld)); }); return b; };
    const hits = [], seenHorse = new Set();
    for (const t of times) {
      P.renderFrame(t);
      const hs = []; root.traverse(h => { if (h.isHorse && shown(h)) hs.push(h); });
      if (!hs.length) continue;
      for (const h of hs) seenHorse.add(h.name);
      const legs = []; for (const h of hs) { h.updateMatrixWorld(true); h.traverse(l => { if (l.name?.startsWith('leg ') && l.isGroup) legs.push({ horse: h.name, leg: l.name.slice(4), box: vbox(l) }); }); }
      for (const a of cast) {
        if (!shown(a)) continue; const g = a.userData?.gait ?? {}; if (g.ride || a.userData?.mounting) continue;
        a.updateMatrixWorld(true);
        const parts = [['head', a.head], ['armL', a.armL], ['armR', a.armR], ['legL', a.legL], ['legR', a.legR], ['body', a.torso ?? a.body]].filter(([, x]) => x?.isObject3D);
        for (const [pn, part] of parts) {
          const pb = vbox(part, pn === 'body' ? [a.head, a.armL, a.armR, a.legL, a.legR] : []); if (pb.isEmpty()) continue;
          for (const l of legs) { const d = gap(l.box, pb); if (d < o.clear && !allow(l.horse, a.name, t)) hits.push({ t, horse: l.horse, leg: l.leg, who: a.name, part: pn, d }); }
        }
      }
      await new Promise(r => setTimeout(r, 0));
    }
    const out = [];
    for (const h of hits) {
      const last = out.findLast(x => x.horse === h.horse && x.who === h.who);
      if (last && h.t - last.to <= o.step * 1.6) { last.to = h.t; last.n++; if (h.d < last.d) { last.d = h.d; last.leg = h.leg; last.part = h.part; } }
      else out.push({ horse: h.horse, who: h.who, leg: h.leg, part: h.part, from: h.t, to: h.t, n: 1, d: h.d });
    }
    return out.length ? out : [{ clean: true, horses: [...seenHorse] }];
  }, { from: arg('from'), to: arg('to'), step: arg('step') ?? .1, clear: arg('legClear') ?? .3 });
  const hFound = horses.filter(q => !q.clean && !q.error);
  for (const q of horses) { if (q.error) console.log(q.error); }
  for (const q of hFound) console.log(`${q.from.toFixed(2).padStart(8)}-${q.to.toFixed(2).padEnd(8)} ${q.horse}'s ${q.leg} leg is ${(q.d * 100).toFixed(0)} cm from ${q.who}'s ${q.part} (${q.n} step(s); legs and hooves keep ${((arg('legClear') ?? .3) * 100).toFixed(0)} cm clear of a person)`);
  if (only !== 'props' && only !== 'people') console.log(hFound.length ? `${hFound.length} horse-on-person finding(s)` : horses[0]?.clean ? `clean: no horse's leg or hoof within ${((arg('legClear') ?? .3) * 100).toFixed(0)} cm of a person (horses: ${horses[0].horses.join(', ')})` : 'clean: no horse in the film');
  const clk = t => `${t.toFixed(2).padStart(8)}`;
  for (const q of people) console.log(`${clk(q.from)}-${q.to.toFixed(2).padEnd(8)} ${q.a} goes through ${q.b} (${q.n} step(s); nearest ${(q.d * 100).toFixed(0)} cm apart, bodies need ${((2 * (arg('bodyR') ?? .3) - (arg('slack') ?? .02)) * 100).toFixed(0)} cm)`);
  if (only !== 'props') console.log(people.length ? `${people.length} person-through-person finding(s)` : 'clean: nobody goes through anybody');
  console.log(found.length ? `${found.length} problem(s)` : 'clean: nothing goes through anything solid');
  if (errors.length) console.error(errors.join('\n'));
  await recordCheck(page_, 'solids', { from: arg('from') ?? 0, to: arg('to') ?? Infinity, problems: found.length + people.length + hFound.length, people: people.length, horses: hFound.length, comic });
  process.exitCode = found.length || people.length || hFound.length ? 1 : 0;
} finally { await browser?.close(); await server.close(); }
