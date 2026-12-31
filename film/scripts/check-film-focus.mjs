// Check that the faces a film shows are in focus, on every 5th frame of every shot, without drawing a picture (B-54: episode 2
// clip 15 `c3`, "here there is only one face in focus in the scene, but the face is blurred and the camera focus is not really
// on the face"; film/guides/CINEMA_RENDERING.md, "Wash and focus").
//
// It poses each frame as the export does and asks the director where the lens is (window.pilot.focusFrame, claudeDirector.js):
// the focus, the f-stop and, for every cast face in the picture, the blur the renderer gives the front and the back of that face
// (the lens's blur, cineLens.js blurDiameterPx, and the look's far blur), in pixels across at 1080 lines. Only the optics are
// read, so a frame costs milliseconds and the check sees every moment of a shot, not only its middle.
//
//   NO SHARP FACE  the picture shows a face a viewer reads (its head 90 px wide or more at 1080, turned to the lens by 0.38 or
//                  more (the cosine), its eyes inside 0.8 of the half-width and 0.82 of the half-height: cineFocus.js READ_FACE
//                  at 1) and no face shown is sharp (3 px or less; a face shown: SHOWN_FACE at 0.5 or more, about 38 px wide
//                  and turned from the lens no further than -0.33, a little past profile: the back of a head is no face), and
//                  the shot does not say its focus is elsewhere (lens.focusIntent 'rack' or 'object'). The cases of B-54: the lens on a point inside the head, opened for the crowd behind, and the one
//                  face shown soft all over (clip 15 `c3`); the lens on the back of the near man's head and the faces that
//                  look at the lens soft (clip 19 `stamp`, clip 20 `wr1`).
//   FACE SOFT      a face the lens names (a focus target the director keeps sharp) is read and blurred by more than 3 px; when
//                  the lens names no face and has no focusIntent, the look rig's subject, if it is one figure.
// The director's face rule (cineFocus.js focusLens) keeps every lens clear of both; a finding means a lens it cannot see: a
// camera that sets the renderer's lens itself, a face that is not a cast figure's, or a focusIntent on the wrong shot.
//
// A deliberately soft face (a rack focus's first half on a shot that does not use rackFocus, a face behind glass) is allowed by
// window.pilot.focusAllow or renderAllow = [{ shot, why }].
//   node film/scripts/on-bundle.mjs <bundle> film/scripts/check-film-focus.mjs <page.html> [--from=s] [--to=s] [--step=frames] [--json=file]
// or on the page's sources (slower to load): node film/scripts/check-film-focus.mjs <page.html> ...
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import path from 'node:path';
import { writeFileSync } from 'node:fs';
import { faceWeights } from '../../src/cinema/cineFocus.js';

const page_ = process.argv[2];
if (!page_) throw new Error('usage: node film/scripts/check-film-focus.mjs <page.html> [--from=s] [--to=s] [--step=frames] [--json=file]');
const strArg = name => process.argv.find(a => a.startsWith(`--${name}=`))?.split('=').slice(1).join('=');
const arg = name => { const v = strArg(name); return v === undefined ? undefined : Number(v); };
const LIMITS = { read: 1 - 1e-6, shown: .5, sharp: 3 };   // (the weights of cineFocus.js faceWeights; SOFT_FACE's top)

const server = await createServer({ configFile: false, root: path.resolve('.'), cacheDir: 'node_modules/.vite-film-keyframes', optimizeDeps: { entries: [page_], include: ['three'], noDiscovery: true }, logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
let browser;
try {
  await server.listen();
  browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&physics=off&samples=1&draw=off`, { waitUntil: 'commit', timeout: 300000 });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: +process.env.CHECK_LOAD_MS || 600000 }).catch(e => { console.error(errors.join('\n')); throw e; });
  const res = await page.evaluate(async o => {
    const p = window.pilot;
    if (!p.focusFrame) return { error: 'this page\'s director has no focusFrame (built before B-54): rebuild the bundle' };
    const fps = p.story.fps ?? 30, step = (o.step ?? 5) / fps, out = [];
    for (const s of p.shots()) {
      if (s.end < (o.from ?? 0) || s.at > (o.to ?? Infinity)) continue;
      for (let t = s.at + .5 / fps; t < s.end - .25 / fps; t += step) {
        if (t < (o.from ?? 0) || t > (o.to ?? Infinity)) continue;
        const f = p.focusFrame(t);
        out.push({ t: +t.toFixed(3), shot: s.name, focus: +f.focus.toFixed(3), fstop: f.fstop, intent: f.focusIntent ?? null, tracked: f.tracked ?? null, guard: +(f.guard ?? 0).toFixed(2),
          faces: f.faces.map(x => ({ name: x.name, declared: x.declared, target: x.target, x: +x.x.toFixed(2), y: +x.y.toFixed(2), depth: +x.depth.toFixed(2),
            facing: +x.facing.toFixed(2), width: Math.round(x.width), read: +(x.read ?? 0).toFixed(2), covered: +(x.covered ?? 0).toFixed(2), guarded: +(x.guarded ?? 0).toFixed(2), blur: +x.blur.toFixed(2), before: +x.before.toFixed(2) })) });
      }
    }
    return { out, allow: [...(p.focusAllow ?? []), ...(p.renderAllow ?? [])] };
  }, { from: arg('from'), to: arg('to'), step: arg('step') });
  if (res.error) { console.log(`NOT CHECKED: ${res.error}`); process.exitCode = 2; }
  else {
    const L = LIMITS, findings = [];
    for (const r of res.out) {
      if (res.allow.some(a => a.shot === r.shot)) continue;
      for (const f of r.faces) Object.assign(f, faceWeights(f));
      const read = r.faces.filter(f => f.read >= L.read);
      // the faces the lens names; with none named at all, the look's subject when it is one figure (the look rig lights
      // its subjects, and a lens of the shot's own may mean one of them soft: episode 2 clip 19 `cor`, "Lucian behind him soft")
      const declared = r.faces.filter(f => f.declared);
      const named = r.tracked ? read.filter(f => f.target) : !r.intent && declared.length === 1 ? read.filter(f => f.declared) : [];
      const soft = named.filter(f => f.blur > L.sharp);
      if (soft.length) findings.push({ ...r, kind: 'FACE SOFT', who: soft });
      else if (read.length && !r.intent && !r.faces.some(f => f.shown >= L.shown && f.blur <= L.sharp)) findings.push({ ...r, kind: 'NO SHARP FACE', who: read });
    }
    // one line for each run of frames of one shot with the same finding
    const runs = [];
    for (const f of findings) {
      const last = runs.at(-1);
      if (last && last.shot === f.shot && last.kind === f.kind && f.t - last.to < .3) { last.to = f.t; last.frames++; last.worst = Math.max(last.worst, ...f.who.map(w => w.blur)); for (const w of f.who) last.names.add(w.name); last.fstops.push(f.fstop); }
      else runs.push({ shot: f.shot, kind: f.kind, from: f.t, to: f.t, frames: 1, worst: Math.max(...f.who.map(w => w.blur)), names: new Set(f.who.map(w => w.name)), fstops: [f.fstop], focus: f.focus, tracked: f.tracked });
    }
    for (const r of runs) console.log(`${r.from.toFixed(2).padStart(7)}-${r.to.toFixed(2).padEnd(6)} s  ${r.shot}: ${r.kind} (${[...r.names].join(', ')}: up to ${r.worst.toFixed(1)} px at 1080; f/${Math.min(...r.fstops).toFixed(2)}, focus ${r.focus} m${r.tracked ? '' : ', no face named to the lens'})`);
    if (strArg('json')) writeFileSync(strArg('json'), JSON.stringify({ page: page_, limits: L, runs: runs.map(r => ({ ...r, names: [...r.names] })), frames: res.out }, null, 1));
    console.log(runs.length ? `${runs.length} focus finding(s) in ${res.out.length} frames` : `clean: ${res.out.length} frames: every face a viewer reads has a sharp face in the picture, and every face the lens names is sharp`);
    process.exitCode = runs.length ? 1 : 0;
  }
  if (errors.length) console.error(errors.join('\n'));
} finally { await browser?.close(); await server.close(); }
