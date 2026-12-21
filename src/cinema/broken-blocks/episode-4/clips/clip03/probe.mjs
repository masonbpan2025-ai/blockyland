// Clip 3's frames and layout probe (positions only), on the bundle: powershell -File onb.ps1 3 probe.mjs <t1,t2,...> <outSubdir>
// Writes t<time>.png for each time (the film's poster(t)), and prints the page's own lines (clip03 fit, errors) and, at each time, where the few stand:
// the copies drawn, the book's fist to Milo's helmet, the heads' gaps, the wading men's feet against the riverbed.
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
  page.on('console', m => { const s = m.text(); if (/clip03|rror|warn|fail/i.test(s) && !/DevTools|GPU stall|\[vite\]/.test(s)) console.log('[page]', s.slice(0, 300)); });
  page.on('pageerror', e => console.log('[pageerror]', String(e).slice(0, 400)));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 1200000 });
  for (const t of times.split(',').map(Number)) {
    const png = await page.evaluate(t => window.pilot.poster(t), t); writeFileSync(`${outDir}/t${t.toFixed(2)}.png`, Buffer.from(png, 'base64'));
    const info = await page.evaluate(t => {
      const D = window.pilot.debug, r = v => +v.toFixed(2), head = f => { f.updateMatrixWorld(true); return D.headOf(f); };
      const hs = D.headOf(D.sorin), hm = D.headOf(D.milo), fist = D.handOf(D.sorin, 'R'), mk = D.marks();
      const wade = D.HEAD.map(f => { f.updateMatrixWorld(true); return r(f.position.y); });
      const book = D.BOOKG; let bk = null; if (book && D.T) { book.updateMatrixWorld(true); const bx = new D.T.Box3().setFromObject(book), c = bx.getCenter(new D.T.Vector3()), sz = bx.getSize(new D.T.Vector3()); bk = { vis: book.visible, size: sz.toArray().map(r), toMiloHead: r(c.distanceTo(hm)), nearest: r(bx.distanceToPoint(hm)) }; }
      let land = null;
      if (t >= 46.6 && t < 46.8) { const T = D.T, rc = new T.Raycaster(), O = [3200, 3200], objs = D.stage.scene.children; land = {};
        for (const z of [-86, -90, -94, -96, -98, -100, -104, -108, -112, -116, -120, -126, -132]) land[z] = [-22, -14, -8, -3, 2, 8, 14].map(x => { rc.set(new T.Vector3(x + O[0], 60, z + O[1]), new T.Vector3(0, -1, 0)); rc.far = 80; const h = rc.intersectObjects(objs, true).find(i => i.object.visible); return h ? +h.point.y.toFixed(1) : null; }); const Wd = D.stage.world; land.vox = Wd?.getVoxel ? Object.fromEntries([[-4, -88], [-4, -92], [-4, -96], [-4, -100], [-4, -118], [-20, -100]].map(([x, z]) => [x + "/" + z, Array.from({ length: 10 }, (_, y) => Wd.getVoxel(x + O[0], y, z + O[1])).join(",")])) : "no world"; }
      return { land, copies: D.counts(), heads: r(hs.distanceTo(hm)), fistToHit: mk.hit ? r(fist.distanceTo(mk.hit)) : null, fistToMiloHead: r(fist.distanceTo(hm)), bonkGap: D.bonkGap ? (g => (g === null ? null : +g.toFixed(3)))(D.bonkGap()) : null, bookOpen: D.BOOK.visible, wadeY: wade,
        book: bk, cam: D.stage.camera.position.toArray().map(r), miloHead: (() => { const T = D.T, q = D.milo.head.getWorldQuaternion(new T.Quaternion()), y = new T.Vector3(0, 1, 0).applyQuaternion(q), x = new T.Vector3(1, 0, 0).applyQuaternion(q), cq = D.stage.camera.getWorldQuaternion(new T.Quaternion()), cr = new T.Vector3(1, 0, 0).applyQuaternion(cq), cu = new T.Vector3(0, 1, 0).applyQuaternion(cq), d = v => +(v * 180 / Math.PI).toFixed(1); const tor = [D.milo.chest, D.milo.torso, D.milo.body].find(o => o?.isObject3D), ty = tor ? new T.Vector3(0, 1, 0).applyQuaternion(tor.getWorldQuaternion(new T.Quaternion())) : null, hr = D.milo.head.rotation;
      return { tilt: d(Math.acos(Math.min(1, y.y))), imgRoll: d(Math.atan2(y.dot(cr), y.dot(cu))), eyeRoll: d(Math.asin(x.y)), torsoTilt: ty ? d(Math.acos(Math.min(1, ty.y))) : null, headRot: [hr.x, hr.y, hr.z].map(d), order: hr.order }; })(),
      handOverPage: D.BOOK.visible ? (() => { const T = D.T, B = D.BOOK; B.updateMatrixWorld(true); const inv = B.matrixWorld.clone().invert(), v = new T.Vector3(); let top = -9, n = 0;
        D.sorin.foreR?.traverse(m => { if (!m.isMesh) return; m.updateMatrixWorld(true); const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld).applyMatrix4(inv); if (Math.abs(v.x) < .22 && Math.abs(v.z) < .15) { n++; top = Math.max(top, v.y); } } });
        return { top: +top.toFixed(3), n }; })() : null,
        zo: { armR: D.zoltan.armR.rotation.toArray().slice(0, 3).map(r), foreR: r(D.zoltan.foreR.rotation.x), hand: D.handOf(D.zoltan, 'R').toArray().map(r), sh: D.zoltan.armR.getWorldPosition(new D.T.Vector3()).toArray().map(r), sword: D.zoltan.props.sword ? D.zoltan.props.sword.userData.hold ?? 'none' : 'no sword', props: Object.keys(D.zoltan.props ?? {}).join(' ') } };
    }, t);
    console.log(t, JSON.stringify(info));
    // (B-06) on the deck: the staff's line (up, north; its angle off the forearm), the two heads' gap, the feet's heights, who is shown
    const deck = await page.evaluate(t => { const D = window.pilot.debug; if (!D.cyrus || t >= 17.4) return null; const T = D.T, r = v => +v.toFixed(2), c = D.cyrus, z = D.zoltan, st = c.props.staff; c.updateMatrixWorld(true);
      const ax = new T.Vector3(0, 1, 0).applyQuaternion(st.getWorldQuaternion(new T.Quaternion())), fore = c.handL.getWorldPosition(new T.Vector3()).sub(c.foreL.getWorldPosition(new T.Vector3())).normalize();
      return { staffUp: r(ax.y), staffN: r(-ax.z), offFore: r(Math.acos(Math.min(1, Math.abs(ax.dot(fore)))) * 57.3), gap: r(D.headOf(c).distanceTo(D.headOf(z))), feet: [r(c.position.y), r(z.position.y)], gem: D.gemAt().toArray().map(r), cam: D.stage.camera.position.toArray().map(r), vis: { c: c.visible, z: z.visible, ys: D.Y.sorin.visible, so: D.sorin.visible }, copies: D.counts() }; }, t);
    if (deck) console.log('deck', t, JSON.stringify(deck));
  }
  console.log('frames', times);
} finally { await browser.close(); await server.close(); }
