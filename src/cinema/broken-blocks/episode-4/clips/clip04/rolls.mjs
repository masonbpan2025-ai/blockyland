// Clip 4's head rolls (the fix brief's item 14), on the bundle: node film/scripts/on-bundle.mjs <bundle> <this> broken-blocks-ep4-clip04.html <t1,t2,...> <outDir>
// At each time, the film's poster(t) (written as t<time>.png) and, for every figure shown and in the picture, in degrees:
//   screen: the line through the two eyes (the head's x axis through its middle) as the frame's own camera draws it, against the picture's horizontal
//   world:  eyeRoll, the same line's rise in the world (what holdRoll caps at 3)
//   bend:   the head's x axis against the chest's up axis (the neck bent sideways: a cocked head, whatever the lens)
//   tilt, chestTilt, neck: the head's and the chest's up axes as the picture draws them (from the picture's vertical), and the difference
//   turn:   the head's facing away from the lens (0: straight at it); pitch: the head's facing up (+) or down (-) in the world
//   pre:    the same head after the pose and before the faces (world roll, bend, the head's and torso's and figure's own rotations)
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import { writeFileSync, mkdirSync } from 'node:fs';
const [page_, times = '1', outDir = 'frames'] = process.argv.slice(2).filter(a => !a.startsWith('--'));
mkdirSync(outDir, { recursive: true });
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  page.on('pageerror', e => console.log('[pageerror]', String(e).slice(0, 400)));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 1200000 });
  for (const t of times.split(',').map(Number)) {
    const png = await page.evaluate(t => window.pilot.poster(t), t); writeFileSync(`${outDir}/t${t.toFixed(2)}.png`, Buffer.from(png, 'base64'));
    const info = await page.evaluate(t => {
      const D = window.pilot.debug, T = D.T, cam = D.stage.camera, d = r => +(r * 180 / Math.PI).toFixed(1), V = (x, y, z) => new T.Vector3(x, y, z), as = x => Math.asin(Math.max(-1, Math.min(1, x)));
      cam.updateMatrixWorld(true); const aspect = cam.aspect || 16 / 9, q = new T.Quaternion(), out = {};
      const figs = { sorin: D.sorin, milo: D.milo, zoltan: D.zoltan, bearer: D.bearer, captain: D.captain, straggler: D.straggler, ...Object.fromEntries(D.HEAD.map((f, i) => ['chu' + i, f])), ...Object.fromEntries(D.DRUMMER.map((f, i) => ['drum' + i, f])) };
      const sideBend = f => { const qh = f.head.getWorldQuaternion(new T.Quaternion()), qc = f.head.parent.getWorldQuaternion(new T.Quaternion()); return d(as(V(1, 0, 0).applyQuaternion(qh).dot(V(0, 1, 0).applyQuaternion(qc)))); };
      const upPic = o => { const a = o.localToWorld(V(0, 0, 0)).project(cam), b = o.localToWorld(V(0, .4, 0)).project(cam); return d(Math.atan2((b.x - a.x) * aspect, b.y - a.y)); };
      const rot = o => o ? [o.rotation.x, o.rotation.y, o.rotation.z].map(d) : null;
      const pre = {};
      D.pose('x', t);
      for (const [n, f] of Object.entries(figs)) if (f?.visible && f.head) { f.updateMatrixWorld(true); f.head.getWorldQuaternion(q); pre[n] = { world: d(as(V(1, 0, 0).applyQuaternion(q).y)), bend: sideBend(f), head: rot(f.head), torso: rot(f.torso), chest: rot(f.chest), fig: rot(f) }; }
      D.applyFaces(t);
      for (const [n, f] of Object.entries(figs)) {
        if (!f?.visible || !f.head) continue; f.updateMatrixWorld(true); const h = f.head;
        const a = h.localToWorld(V(-.12, .32, 0)), b = h.localToWorld(V(.12, .32, 0)), c = h.localToWorld(V(0, .32, 0));
        const pa = a.clone().project(cam), pb = b.clone().project(cam), pc = c.clone().project(cam);
        if (pc.z > 1 || Math.abs(pc.x) > 1.1 || Math.abs(pc.y) > 1.1) continue;
        let s = Math.atan2(pb.y - pa.y, (pb.x - pa.x) * aspect); if (s > Math.PI / 2) s -= Math.PI; if (s < -Math.PI / 2) s += Math.PI;
        h.getWorldQuaternion(q); const x = V(1, 0, 0).applyQuaternion(q), fw = V(0, 0, 1).applyQuaternion(q), toCam = cam.position.clone().sub(c).normalize();
        const turnF = Math.acos(Math.max(-1, Math.min(1, fw.dot(toCam)))), turnB = Math.acos(Math.max(-1, Math.min(1, -fw.dot(toCam))));
        const tilt = upPic(h), chestTilt = upPic(h.parent);
        out[n] = { screen: d(s), world: d(as(x.y)), bend: sideBend(f), tilt, chestTilt, neck: +(tilt - chestTilt).toFixed(1), turn: d(Math.min(turnF, turnB)), pitch: d(as((turnF < turnB ? fw : fw.clone().negate()).y)), at: [+(pc.x).toFixed(2), +(pc.y).toFixed(2)], head: rot(h), pre: pre[n] };
      }
      return { cam: cam.position.toArray().map(v => +v.toFixed(2)), out };
    }, t);
    console.log(t, JSON.stringify(info));
  }
  console.log('frames', times);
} finally { await browser.close(); await server.close(); }
