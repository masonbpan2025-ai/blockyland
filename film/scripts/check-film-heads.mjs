// FACE: a standing, sitting or kneeling person's head inside a wall, a block or a box of the film's own (src/cinema/cineInto.js headsInSolid),
// over a whole clip, posed and not drawn. (The user on Broken Blocks episode 3, clip 12, 2026-12-28: "their face are in the stone".)
//   node film/scripts/on-bundle.mjs <bundle> film/scripts/check-film-heads.mjs <page.html> [--step=0.1] [--from= --to=]
// Counted: a person in the picture at least a fifth of its height, for .3 s or more; the rest is one line, "far or brief". Exit 1 with findings.
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import { headsInSolid, HEAD_DEPTH, restBoxes, inView } from '../../src/cinema/cineInto.js';
import { BLOCK_DEFS } from '../../src/blocks.js';
const page_ = process.argv[2], arg = (k, d) => +(process.argv.find(a => a.startsWith(`--${k}=`))?.split('=')[1] ?? d), STEP = arg('step', .1);
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } }); await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true }); let code = 0;
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?draw=off&export&cine=off&physics=off&samples=1`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready && window.pilot?.cast && window.pilot?.renderFrame, null, { timeout: 600000 });
  const res = await page.evaluate(async ({ fn, solid, tol, step, from, to }) => {
    const P = window.pilot, find = (0, eval)('(' + fn + ')'), st = P.debug?.stage ?? P.stage ?? {}, world = st.world ?? P.world ?? null, scene = P.scene ?? st.scene ?? null;
    const cast = (Array.isArray(P.cast) ? P.cast : Object.values(P.cast)).filter(a => a?.isObject3D), shots = P.shots(), out = []; let n = 0;
    for (let t = Math.max(0, from); t < Math.min(P.story.duration, to); t += step) { P.renderFrame(t); n++;
      const cam = P.camera; cam.updateMatrixWorld(); const V = cam.position.constructor;
      for (const x of find(cast, { world, solid, scene, tol, t, allow: P.headsAllow ?? [] })) {
        const f = cast.find(a => a.name === x.who), pts = [f.head.localToWorld(new V(0, .25, 0)), f.hips.getWorldPosition(new V()), f.getWorldPosition(new V())].filter(p => p.clone().applyMatrix4(cam.matrixWorldInverse).z < -cam.near).map(p => p.project(cam));
        if (!pts.some(p => Math.abs(p.x) <= 1 && Math.abs(p.y) <= 1)) continue;
        let size = 0; for (const p of pts) for (const q of pts) size = Math.max(size, Math.hypot((p.x - q.x) * cam.aspect, p.y - q.y) / 2);
        out.push({ ...x, t: +t.toFixed(2), size, shot: shots.findLast(s => t >= s.at - 1e-6)?.name }); }
      if (n % 20 === 0) await new Promise(r => setTimeout(r, 0)); }
    return { n, out, world: !!world?.getVoxel, scene: !!scene };
  }, { fn: headsInSolid.toString(), solid: restBoxes(BLOCK_DEFS), tol: HEAD_DEPTH, step: STEP, from: arg('from', 0), to: arg('to', 1e9) });
  if (!res.world || !res.scene) console.log(`(not all read: world ${res.world}, scene ${res.scene})`);
  const runs = []; for (const x of res.out) { const o = runs.findLast(r => r.who === x.who); if (o && x.t - o.to <= STEP * 1.6) { o.to = x.t; o.size = Math.max(o.size, x.size); if (x.depth > o.depth) Object.assign(o, { depth: x.depth, at: x.at, in: x.in, shot: x.shot, when: x.t }); } else runs.push({ ...x, from: x.t, to: x.t, when: x.t }); }
  const say = r => `${r.from.toFixed(1)}-${r.to.toFixed(1)} ${r.shot} ${r.who}: head ${Math.round(r.depth * 100)} cm inside ${r.in} at ${r.when} s`, seen = runs.filter(r => inView(r, STEP)), far = runs.filter(r => !inView(r, STEP));
  for (const r of seen) console.log(say(r)); if (far.length) console.log(`far or brief: ${far.map(say).join('; ')}`);
  console.log(seen.length ? `${seen.length} FACE in ${res.n} samples` : `clean (${res.n} samples)`); code = seen.length ? 1 : 0;
} catch (e) { console.log(`FAILED: ${e.message}`); code = 2; } finally { await browser.close(); await server.close(); }
process.exit(code);
