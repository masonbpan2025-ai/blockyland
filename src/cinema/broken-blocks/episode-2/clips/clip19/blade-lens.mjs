// Where the dagger's path falls in candidate lenses, to pick the lens before a build (B-35b re-time: the blade must be seen rising into Haldor's frame):
//   node film/scripts/on-bundle.mjs <bundle> src/cinema/broken-blocks/episode-2/clips/clip19/blade-lens.mjs broken-blocks-ep2-clip19.html <t1,t2,...> <lenses.json> [<out.json>]
// lenses.json: [{ name, pos: [x, y, z], look: [x, y, z], fov }] in the stage's frame (clip19.js P(): y is the world height). For each time (the film posed as it
// plays) and each lens: the ndc of the blade's point, middle and grip, Haldor's eyes and chin, and whether Corin's head hides each blade point.
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import { readFileSync, writeFileSync } from 'node:fs';
const [page_, times = '41.0', lensFile = '', out = ''] = process.argv.slice(2).filter(x => !x.startsWith('--'));
const lenses = JSON.parse(readFileSync(lensFile, 'utf8'));
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 480, height: 270 } });
  page.on('pageerror', e => console.log('PAGEERROR', e.message));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?draw=off&export&cine=off&physics=off&samples=1`, { waitUntil: 'commit', timeout: 300000 });
  await page.waitForFunction(() => window.pilot?.renderFrame && window.pilot?.cast, null, { timeout: 1200000 });
  const res = await page.evaluate(({ ts, lenses }) => {
    const P = window.pilot, D = P.debug, cam0 = P.camera, V = cam0.position.constructor, C = cam0.constructor, B3 = (() => { const s = new (D.haldor.position.constructor)(); return null; })();
    const W = a => { const p = D.at(a[0], a[1], a[2]); return new V(p[0], p[1], p[2]); };
    const box = o => { o.updateWorldMatrix(true, true); const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox(); const b = g.boundingBox, pts = []; for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) pts.push(o.localToWorld(new V(x, y, z))); return pts; };
    const rows = [];
    for (const t of ts) {
      P.renderFrame(t);
      const { haldor, corin, swC } = D; corin.updateMatrixWorld(true); haldor.updateMatrixWorld(true);
      const tip = swC.tip.getWorldPosition(new V()), fistBox = box(corin.fistR), grip = fistBox.reduce((a, p) => a.add(p), new V()).multiplyScalar(1 / 8), mid = tip.clone().add(grip).multiplyScalar(.5);
      const hs = box(haldor.skull), chin = hs.reduce((a, p) => a.add(p), new V()).multiplyScalar(1 / 8); const hmin = Math.min(...hs.map(p => p.y)), hmax = Math.max(...hs.map(p => p.y)); const eyes = chin.clone(); eyes.y = hmin + (hmax - hmin) * .55; chin.y = hmin;
      const ch = box(corin.skull), sp = corin.spec, aw = sp.arm.size[0] / 2, ad = sp.arm.size[2] / 2, aup = sp.arm.size[1] * (sp.arm.joint ?? .5), tw = sp.torso.size[0] / 2, td = sp.torso.size[2] / 2, wst = sp.torso.size[1] * (sp.torso.waist ?? .35);
      const sbox = (o, mn, mx) => { o.updateWorldMatrix(true, false); const pts = []; for (const x of [mn[0], mx[0]]) for (const y of [mn[1], mx[1]]) for (const z of [mn[2], mx[2]]) pts.push(o.localToWorld(new V(x, y, z))); return pts; };
      const occ = [ch, sbox(corin.foreR, [-aw, -(sp.arm.size[1] - aup), -ad], [aw, 0, ad]), sbox(corin.armR, [-aw, -aup, -ad], [aw, 0, ad]), sbox(corin.chest, [-tw, 0, -td], [tw, sp.torso.size[1] - wst, td])];
      const row = { t, shot: P.shots().findLast(s => t >= s.at - 1e-6)?.name, lens: {} };
      const all = [{ name: 'film', cam: cam0 }, ...lenses.map(L => { const c = new C(L.fov, cam0.aspect, .05, 500); c.position.copy(W(L.pos)); c.lookAt(W(L.look)); c.updateMatrixWorld(true); c.updateProjectionMatrix(); return { name: L.name, cam: c }; })];
      for (const { name, cam } of all) {
        cam.updateMatrixWorld(true);
        const pr = p => { const c = p.clone().applyMatrix4(cam.matrixWorldInverse); const v = p.clone().project(cam); return { x: +v.x.toFixed(2), y: +v.y.toFixed(2), d: +(-c.z).toFixed(2) }; };
        const rects = occ.map(b => { const c = b.map(pr); return [Math.min(...c.map(q => q.x)), Math.max(...c.map(q => q.x)), Math.min(...c.map(q => q.y)), Math.max(...c.map(q => q.y)), Math.min(...c.map(q => q.d))]; }), [hx0, hx1, hy0, hy1] = rects[0];
        const tag = q => { const inF = Math.abs(q.x) <= 1 && Math.abs(q.y) <= 1 && q.d > 0; const hid = rects.some(([x0, x1, y0, y1, d0], i) => q.x >= x0 && q.x <= x1 && q.y >= y0 && q.y <= y1 && q.d > d0 + (i === 1 ? .06 : 0)); return `${q.x},${q.y}${inF ? (hid ? ' HID' : ' in') : ' out'}`; };
        row.lens[name] = { tip: tag(pr(tip)), mid: tag(pr(mid)), grip: tag(pr(grip)), eyes: tag(pr(eyes)), chin: tag(pr(chin)), corinHead: [+hx0.toFixed(2), +hx1.toFixed(2), +hy0.toFixed(2), +hy1.toFixed(2)] };
      }
      rows.push(row);
    }
    return rows;
  }, { ts: times.split(',').map(Number), lenses });
  for (const r of res) { console.log(`${r.t.toFixed(3)} ${r.shot}`); for (const [n, v] of Object.entries(r.lens)) console.log(`   ${n.padEnd(6)} tip ${v.tip.padEnd(16)} mid ${v.mid.padEnd(16)} grip ${v.grip.padEnd(16)} eyes ${v.eyes.padEnd(14)} chin ${v.chin.padEnd(14)} corinHead ${v.corinHead}`); }
  if (out) writeFileSync(out, JSON.stringify(res, null, 1));
} finally { await browser.close(); await server.close(); }
