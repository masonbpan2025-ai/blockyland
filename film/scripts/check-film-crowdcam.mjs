// The camera is never inside a crowd or buried in a figure. A camera placed among the ranks of an army shows nothing
// but giant heads, the back of a shield, or a horse's rump (the user, episode 2: "why does the camera zoom into the horse
// butt? Check and make sure your camera is telling an interesting story"). For every shot, sampled every 1/4 s:
//   inside    the lens inside a figure (an instanced soldier, rider or beast from cineArmy.js, or an actor)
//   blocked   more than 30% of the picture closer than 2.2 m to the lens: a wall, a pillar, a prop or a body filling
//             the frame (measured on a depth render of the frame, so it sees everything the lens sees), unless the
//             shot is a close-up on an actor (an actor within 3 m in front of the lens)
//   fills     a crowd figure closer than 1.4 m in front of the lens, filling the frame (an actor that close is a
//             close-up, which the film chose; the lens inside an actor is still a problem)
// Usage: node film/scripts/check-film-crowdcam.mjs <page.html> [--from=s --to=s] [--step=.25]
// The page provides window.pilot.crowd() -> [{ x, y, z, r, h }] (cineArmy.js crowdFigures()), pilot.shotList(), and
// pilot.debug.cast for the actors.
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import path from 'node:path';
import { recordCheck } from './checkStamps.mjs';
import { clipQuery } from './clipQuery.mjs'; // --clip: set up only the stretch this check sweeps (film/BUILDER_CRITIC.md, speed-up 1)

const args = Object.fromEntries(process.argv.slice(3).map(a => a.replace(/^--/, '')).map(a => { const i = a.indexOf('='); return i < 0 ? [a, true] : [a.slice(0, i), a.slice(i + 1)]; }));
const page_ = process.argv[2];
if (!page_ || page_.startsWith('--')) throw new Error('usage: node film/scripts/check-film-crowdcam.mjs <page.html> [--from=s --to=s] [--step=.25]');
const server = await createServer({ configFile: false, root: path.resolve('.'), cacheDir: 'node_modules/.vite-film-keyframes', optimizeDeps: { entries: [page_], include: ['three'], noDiscovery: true }, logLevel: 'warn', server: { host: '127.0.0.1', port: 3027, hmr: false, watch: { ignored: ['**/outputs/**'] } } });
let browser, problems = [];
const from = args.from !== undefined ? +args.from : 0, to = args.to !== undefined ? +args.to : Infinity, step = +(args.step ?? .25);
try {
  await server.listen();
  browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?${clipQuery()}samples=1&export&cine=off`, { waitUntil: 'commit', timeout: 300000 });
  await page.waitForFunction(() => window.pilot?.ready && window.pilot?.renderFrame, null, { timeout: 600000 }).catch(e => { console.error(errors.join('\n')); throw e; });
  if (!(await page.evaluate(() => !!window.pilot.crowd))) throw new Error(`${page_} has no window.pilot.crowd(): expose cineArmy.js crowdFigures()`);
  problems = await page.evaluate(({ from, to, step }) => {
    const P = window.pilot, out = [], cast = Object.values(P.debug?.cast ?? P.cast ?? {});
    const st = P.debug.stage, R = st.renderer, T = P.THREE;
    // a depth render of the frame at 64x36 (MeshDepthMaterial, basic packing: 1 - depth), read back; the share of the
    // picture closer than 2.2 m to the lens
    const W = 64, H = 36, rt = new T.WebGLRenderTarget(W, H), buf = new Uint8Array(W * H * 4);
    const depthMat = new T.MeshDepthMaterial({ depthPacking: T.BasicDepthPacking });
    const blockedShare = cam => {
      const n = cam.near, f = cam.far, d = 2.2, z = (f * (d - n)) / (d * (f - n)), lim = (1 - z) * 255;
      const keep = st.scene.overrideMaterial, bg = st.scene.background, fog = st.scene.fog;
      st.scene.overrideMaterial = depthMat; st.scene.background = null; st.scene.fog = null;
      const prev = R.getRenderTarget(); R.setRenderTarget(rt); R.setClearColor(0x000000, 1); R.clear(); R.render(st.scene, cam);
      R.readRenderTargetPixels(rt, 0, 0, W, H, buf); R.setRenderTarget(prev);
      st.scene.overrideMaterial = keep; st.scene.background = bg; st.scene.fog = fog;
      let k = 0; for (let i = 0; i < W * H; i++) if (buf[i * 4] > lim) k++;
      return k / (W * H);
    };
    for (const sh of P.shotList()) {
      const a = Math.max(from, sh.at), b = Math.min(to, sh.end);
      if (b <= a) continue;
      let worst = null;
      for (let t = a + .05; t < b; t += step) {
        P.renderFrame(t);
        const cam = P.camera, c = cam.position, fwd = cam.getWorldDirection(new cam.position.constructor());
        const figs = P.crowd().map(f => ({ ...f, who: f.kind }));
        for (const a2 of cast) if (a2?.visible && a2.position && a2.isObject3D) figs.push({ x: a2.position.x, y: a2.position.y, z: a2.position.z, r: .35, h: 1.9, who: a2.name || 'actor', actor: true });
        for (const f of figs) {
          const dx = f.x - c.x, dz = f.z - c.z, dh = Math.hypot(dx, dz), up = c.y - f.y;
          if (dh < f.r + .15 && up > -.2 && up < f.h + .2) { worst = { t, kind: 'inside', who: f.who, d: dh }; break; }
          const along = dx * fwd.x + dz * fwd.z + (f.y + f.h / 2 - c.y) * fwd.y, d3 = Math.hypot(dx, f.y + f.h / 2 - c.y, dz);
          if (!f.actor && along > 0 && d3 - f.r < 1.4 && along / d3 > .8 && (!worst || worst.kind !== 'inside')) worst = { t, kind: 'fills', who: f.who, d: d3 };
        }
        if (worst?.kind === 'inside') break;
        const closeUp = figs.some(f => f.actor && Math.hypot(f.x - c.x, f.z - c.z) < 3 && ((f.x - c.x) * fwd.x + (f.z - c.z) * fwd.z) > 0);
        if (!closeUp && !worst) { const b = blockedShare(cam); if (b > .3) worst = { t, kind: 'blocked', who: Math.round(b * 100) + '% of the frame', d: 2.2 }; }
      }
      if (worst) out.push({ shot: sh.name, at: +sh.at.toFixed(1), ...worst, t: +worst.t.toFixed(2), d: +worst.d.toFixed(2) });
    }
    return out;
  }, { from, to, step });
  for (const p of problems) console.log(`${p.at.toFixed(1).padStart(7)} s  ${p.shot.padEnd(40)} ${p.kind === 'inside' ? 'camera inside a' : p.kind === 'blocked' ? 'something within 2.2 m covers' : 'frame filled by a'} ${p.who} at ${p.t} s (${p.d} m)`);
  console.log(problems.length ? `${problems.length} shot(s) with the camera in the crowd` : 'clean');
  await recordCheck(page_, 'crowdcam', { problems: problems.length, from, to });
} finally {
  await browser?.close(); await server.close();
}
process.exit(problems.length ? 1 : 0);
