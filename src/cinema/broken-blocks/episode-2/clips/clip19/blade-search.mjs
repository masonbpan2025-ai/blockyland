// A search for the lens that sees the dagger rise (B-35b re-time): the film posed at the given times, then cameras round Haldor's eyes (every 15 degrees, three
// distances, four heights, two lenses) scored on how many of the rise's samples show the blade's point and middle in the picture and clear of Corin's head,
// arm and chest, with Haldor's eyes in the picture and clear at every time. Prints the best in the stage's frame (clip19.js P()).
//   node film/scripts/on-bundle.mjs <bundle> src/cinema/broken-blocks/episode-2/clips/clip19/blade-search.mjs broken-blocks-ep2-clip19.html <rise t1,t2,...> <after t1,t2,...> [<out.json>]
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import { writeFileSync } from 'node:fs';
const [page_, rise = '41.0', after = '41.4', out = ''] = process.argv.slice(2).filter(x => !x.startsWith('--'));
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 480, height: 270 } });
  page.on('pageerror', e => console.log('PAGEERROR', e.message));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?draw=off&export&cine=off&physics=off&samples=1`, { waitUntil: 'commit', timeout: 300000 });
  await page.waitForFunction(() => window.pilot?.renderFrame && window.pilot?.cast, null, { timeout: 1200000 });
  const res = await page.evaluate(({ rise, after }) => {
    const P = window.pilot, D = P.debug, cam0 = P.camera, V = cam0.position.constructor, C = cam0.constructor, { haldor, corin, swC } = D;
    const corners = (o, mn, mx) => { o.updateWorldMatrix(true, false); const pts = []; for (const x of [mn[0], mx[0]]) for (const y of [mn[1], mx[1]]) for (const z of [mn[2], mx[2]]) pts.push(o.localToWorld(new V(x, y, z))); return pts; };
    const geo = o => { const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox(); return corners(o, g.boundingBox.min.toArray(), g.boundingBox.max.toArray()); };
    const sp = corin.spec, aw = sp.arm.size[0] / 2, ad = sp.arm.size[2] / 2, aup = sp.arm.size[1] * (sp.arm.joint ?? .5), tw = sp.torso.size[0] / 2, td = sp.torso.size[2] / 2, wst = sp.torso.size[1] * (sp.torso.waist ?? .35);
    const snap = t => { P.renderFrame(t); corin.updateMatrixWorld(true); haldor.updateMatrixWorld(true);
      const tip = swC.tip.getWorldPosition(new V()), fb = geo(corin.fistR), grip = fb.reduce((a, p) => a.add(p), new V()).multiplyScalar(1 / 8), hs = geo(haldor.skull);
      const hc = hs.reduce((a, p) => a.add(p), new V()).multiplyScalar(1 / 8), y0 = Math.min(...hs.map(p => p.y)), y1 = Math.max(...hs.map(p => p.y)), eyes = hc.clone(); eyes.y = y0 + (y1 - y0) * .55;
      const hp = haldor.spec, hw = hp.torso.size[0] / 2, hd = hp.torso.size[2] / 2, hwst = hp.torso.size[1] * (hp.torso.waist ?? .35), haw = hp.arm.size[0] / 2, had = hp.arm.size[2] / 2, haup = hp.arm.size[1] * (hp.arm.joint ?? .5);
      const face = new V(0, 0, -1).applyQuaternion(haldor.skull.getWorldQuaternion(new (cam0.quaternion.constructor)())); face.y = 0; face.normalize();
      const hOcc = [hs, corners(haldor.chest, [-hw, 0, -hd], [hw, hp.torso.size[1] - hwst, hd]), corners(haldor.armR, [-haw, -haup, -had], [haw, 0, had]), corners(haldor.foreR, [-haw, -(hp.arm.size[1] - haup), -had], [haw, 0, had]), corners(haldor.armL, [-haw, -haup, -had], [haw, 0, had])];
      return { t, tip, mid: tip.clone().add(grip).multiplyScalar(.5), eyes, face, hOcc, occ: [geo(corin.skull), corners(corin.foreR, [-aw, -(sp.arm.size[1] - aup), -ad], [aw, 0, ad]), corners(corin.armR, [-aw, -aup, -ad], [aw, 0, ad]), corners(corin.chest, [-tw, 0, -td], [tw, sp.torso.size[1] - wst, td])] }; };
    const R = rise.map(snap), A = after.map(snap), all = [...R, ...A];
    const o = new V(...D.at(0, 0, 0)), ex = new V(...D.at(1, 0, 0)).sub(o), ez = new V(...D.at(0, 0, 1)).sub(o);
    const toStage = p => { const d = p.clone().sub(o), det = ex.x * ez.z - ex.z * ez.x, x = (d.x * ez.z - d.z * ez.x) / det, z = (ex.x * d.z - ex.z * d.x) / det; return [+x.toFixed(2), +p.y.toFixed(2), +z.toFixed(2)]; };
    const E0 = R.at(-1).eyes, path = R.reduce((a, s) => a.add(s.mid), new V()).multiplyScalar(1 / R.length), aim = E0.clone().lerp(path, .45);
    const out = [];
    for (let az = 0; az < 360; az += 15) for (const dist of [1.5, 1.9, 2.4]) for (const dy of [-.55, -.3, -.05, .2]) for (const fov of [40, 48]) {
      const a = az * Math.PI / 180, pos = new V(aim.x + Math.sin(a) * dist, E0.y + dy, aim.z + Math.cos(a) * dist), cam = new C(fov, cam0.aspect, .05, 500);
      cam.position.copy(pos); cam.lookAt(aim); cam.updateMatrixWorld(true); cam.updateProjectionMatrix();
      const pr = p => { const c = p.clone().applyMatrix4(cam.matrixWorldInverse), v = p.clone().project(cam); return { x: v.x, y: v.y, d: -c.z }; };
      const seen = (s, p, more = []) => { const q = pr(p); if (!(q.d > .1 && Math.abs(q.x) <= .95 && Math.abs(q.y) <= .92)) return false;
        return ![...s.occ, ...more].some(b => { const c = b.map(pr); if (c.some(k => k.d <= 0)) return false; const x0 = Math.min(...c.map(k => k.x)), x1 = Math.max(...c.map(k => k.x)), y0 = Math.min(...c.map(k => k.y)), y1 = Math.max(...c.map(k => k.y)), d0 = Math.min(...c.map(k => k.d)); return q.x >= x0 && q.x <= x1 && q.y >= y0 && q.y <= y1 && q.d > d0; }); };
      let score = 0, eyesOk = true; const row = [];
      for (const s of R) { const a1 = seen(s, s.tip, s.hOcc), a2 = seen(s, s.mid, s.hOcc); score += (a1 ? 1 : 0) + (a2 ? 1 : 0); row.push((a1 ? 'T' : '.') + (a2 ? 'M' : '.')); }
      for (const s of all) { const dir = pos.clone().sub(s.eyes); dir.y = 0; dir.normalize(); if (!seen(s, s.eyes) || dir.dot(s.face) < (A.includes(s) ? .45 : .2)) eyesOk = false; }
      if (!eyesOk) continue;
      out.push({ score, row: row.join(' '), az, dist, dy, fov, pos: toStage(pos), look: toStage(aim) });
    }
    out.sort((p, q) => q.score - p.score || p.dist - q.dist);
    return { aim: toStage(aim), n: out.length, best: out.slice(0, 16) };
  }, { rise: rise.split(',').map(Number), after: after.split(',').map(Number) });
  console.log('aim', JSON.stringify(res.aim), 'kept', res.n);
  for (const b of res.best) console.log(String(b.score).padStart(2), b.row, `az ${b.az} dist ${b.dist} dy ${b.dy} fov ${b.fov} pos ${JSON.stringify(b.pos)} look ${JSON.stringify(b.look)}`);
  if (out) writeFileSync(out, JSON.stringify(res, null, 1));
} finally { await browser.close(); await server.close(); }
