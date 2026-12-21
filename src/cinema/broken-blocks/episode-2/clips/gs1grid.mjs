// B-37: how close two people's bodies come, measured on the built bundle: every visible mesh of each figure is an oriented box (its geometry's box under its world matrix); two figures' meshes
// that come within --thr of each other are sampled on their surfaces (a point every 5 cm) against the other's boxes: the gap (0 when a point is inside the other's box) and which limbs.
//   node film/scripts/on-bundle.mjs <bundle> src/cinema/broken-blocks/episode-2/clips/clip21/probe37.mjs broken-blocks-ep2-clip21.html <from:to:step | t1,t2,..> [--who=haldor,galen] [--thr=.5] [--render] [--tree] [--all]
// prints a line per time at which a pair is nearer than --thr (--all: every time), then each pair's nearest approach over the run, and any point of one figure inside another's box (INTO).
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const argv = process.argv.slice(2), flag = k => argv.find(a => a.startsWith(`--${k}=`))?.split('=')[1], has = k => argv.includes(`--${k}`);
const [page_, spec = '17:21:.25'] = argv.filter(a => !a.startsWith('--'));
const times = spec.includes(':') ? (([a, b, s]) => { const r = []; for (let t = +a; t <= +b + 1e-6; t += +s) r.push(+t.toFixed(4)); return r; })(spec.split(':')) : spec.split(',').map(Number);
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
  page.on('pageerror', e => console.log('PAGEERROR', e.message, String(e.stack || '').slice(0, 500)));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 1800000 });
  const out = await page.evaluate(async o => {
    const P = window.pilot, d = P.debug, cast = (Array.isArray(P.cast) ? P.cast : Object.values(P.cast ?? {})).filter(a => a?.isObject3D);
    const V = P.camera.position.constructor, M4 = d.haldor.matrixWorld.constructor, who = o.who ? o.who.split(',') : null;
    const shown = x => { for (; x; x = x.parent) if (x.visible === false) return false; return true; };
    const KEYS = ['torso', 'head', 'handL', 'handR', 'foreL', 'foreR', 'armL', 'armR', 'footL', 'footR', 'shinL', 'shinR', 'legL', 'legR', 'chest', 'hips'];
    const parts = fig => {
      fig.updateMatrixWorld(true); const label = new Map(); for (const k of KEYS) if (fig[k]?.isObject3D) label.set(fig[k], k);
      const r = [];
      fig.traverse(m => { if (!m.isMesh || !m.geometry || m.isPoints || m.userData?.noFrame || !shown(m)) return; if (m.material?.transparent && (m.material.opacity ?? 1) < .5) return;
        let lab = 'body'; for (let q = m; q && q !== fig.parent; q = q.parent) if (label.has(q)) { lab = label.get(q); break; }
        if (m.isSkinnedMesh) {   // a bent limb: its box is skinned to two bones, so the static box is wrong. Its 12 slices' rings, as they are posed, make 12 oriented boxes (each from two rings' corners)
          m.skeleton.update(); const pos = m.geometry.attributes.position, rings = new Map(), v = new V(); if (lab === 'body' && m.parent === fig.torso) lab = 'torso';
          for (let i = 0; i < pos.count; i++) { const y = pos.getY(i); m.applyBoneTransform(i, v.set(pos.getX(i), y, pos.getZ(i))); v.applyMatrix4(m.matrixWorld); const k = Math.round(y * 1e4); if (!rings.has(k)) rings.set(k, []); rings.get(k).push({ p: v.clone(), ox: Math.sign(pos.getX(i)) }); }
          const ks = [...rings.keys()].sort((a, b) => a - b), cen = ps => ps.reduce((s, q) => s.add(q.p), new V()).multiplyScalar(1 / ps.length);
          for (let s = 0; s < ks.length - 1; s++) { const A = rings.get(ks[s]), B = rings.get(ks[s + 1]), all = [...A, ...B], ca = cen(A), cb = cen(B), ey = cb.clone().sub(ca); if (ey.lengthSq() < 1e-10) continue; ey.normalize();
            const mean = sgn => { const l = all.filter(q => q.ox === sgn); return l.length ? cen(l) : null; }, pp = mean(1), nn = mean(-1); if (!pp || !nn) continue;
            const ex = pp.sub(nn); ex.addScaledVector(ey, -ex.dot(ey)).normalize(); const ez = new V().crossVectors(ex, ey), c = ca.clone().add(cb).multiplyScalar(.5);
            const Mx = new M4().makeBasis(ex, ey, ez).setPosition(c), invx = Mx.clone().invert(), mn = new V(1e9, 1e9, 1e9), mx = new V(-1e9, -1e9, -1e9), lo = new V(1e9, 1e9, 1e9), hi = new V(-1e9, -1e9, -1e9), l = new V();
            for (const q of all) { l.copy(q.p).applyMatrix4(invx); mn.min(l); mx.max(l); lo.min(q.p); hi.max(q.p); }
            r.push({ lab, name: 'skin' + s, M: Mx, inv: invx, mn, mx, lo, hi, sx: 1, sy: 1, sz: 1 }); }
          return; }
        if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox; if (!isFinite(bb.min.x)) return;
        const M = m.matrixWorld, inv = M.clone().invert(), mn = bb.min, mx = bb.max, xs = [], ys = [], zs = [];
        const lo = new V(1e9, 1e9, 1e9), hi = new V(-1e9, -1e9, -1e9), c = new V();
        for (const x of [mn.x, mx.x]) for (const y of [mn.y, mx.y]) for (const z of [mn.z, mx.z]) { c.set(x, y, z).applyMatrix4(M); lo.min(c); hi.max(c); }
        r.push({ lab, name: m.name || m.geometry.type, M, inv, mn: mn.clone(), mx: mx.clone(), lo, hi, sx: new V().setFromMatrixColumn(M, 0).length(), sy: new V().setFromMatrixColumn(M, 1).length(), sz: new V().setFromMatrixColumn(M, 2).length() }); });
      return r;
    };
    // sample points on a mesh's box surface, a point every ~5 cm (in world units)
    const samples = p => { const pts = [], n = (a, s) => Math.max(2, Math.min(14, Math.ceil((a * s) / .05) + 1)), nx = n(p.mx.x - p.mn.x, p.sx), ny = n(p.mx.y - p.mn.y, p.sy), nz = n(p.mx.z - p.mn.z, p.sz);
      for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) for (let k = 0; k < nz; k++) { if (i && j && k && i < nx - 1 && j < ny - 1 && k < nz - 1) continue;
        pts.push(new V(p.mn.x + (p.mx.x - p.mn.x) * i / (nx - 1), p.mn.y + (p.mx.y - p.mn.y) * j / (ny - 1), p.mn.z + (p.mx.z - p.mn.z) * k / (nz - 1)).applyMatrix4(p.M)); }
      return pts; };
    const q = new V(), cl = new V();
    const distTo = (pt, b) => { q.copy(pt).applyMatrix4(b.inv); const ins = q.x > b.mn.x + 1e-4 && q.x < b.mx.x - 1e-4 && q.y > b.mn.y + 1e-4 && q.y < b.mx.y - 1e-4 && q.z > b.mn.z + 1e-4 && q.z < b.mx.z - 1e-4;
      cl.set(Math.min(b.mx.x, Math.max(b.mn.x, q.x)), Math.min(b.mx.y, Math.max(b.mn.y, q.y)), Math.min(b.mx.z, Math.max(b.mn.z, q.z))).applyMatrix4(b.M);
      if (ins) depth = Math.min((q.x - b.mn.x) * b.sx, (b.mx.x - q.x) * b.sx, (q.y - b.mn.y) * b.sy, (b.mx.y - q.y) * b.sy, (q.z - b.mn.z) * b.sz, (b.mx.z - q.z) * b.sz);
      return ins ? 0 : cl.distanceTo(pt); };
    let depth = 0;     // (how far inside the last box a point that was inside it was: the way out through the nearest face)
    const aabbGap = (a, b) => Math.hypot(Math.max(0, a.lo.x - b.hi.x, b.lo.x - a.hi.x), Math.max(0, a.lo.y - b.hi.y, b.lo.y - a.hi.y), Math.max(0, a.lo.z - b.hi.z, b.lo.z - a.hi.z));
    // ---- G-1: the figures (--who) and scene objects (--objs, keys of pilot.debug) as bodies; the --movers (name:weight,...) shifted by weight*(dx,dz) over a grid after each pose; the nearest each pair comes over the times, for each candidate
    const objs = o.objs ? o.objs.split(',') : [], movers = (o.movers ?? '').split(',').filter(Boolean).map(s => { const [n, w = '1'] = s.split(':'); return { n, w: +w, ob: cast.find(a => a.name === n) ?? d[n] }; });
    if (movers.some(m => !m.ob)) return { lines: ['PROBLEM: a mover is not a cast name or a debug key: ' + movers.map(m => m.n + '=' + !!m.ob).join(' ')], table: [] };
    const rng = s => { const [a, b, st] = s.split(':').map(Number); const r = []; for (let x = a; x <= b + 1e-9; x += st) r.push(+x.toFixed(3)); return r; };
    const DX = o.dx ? rng(o.dx) : [0], DZ = o.dz ? rng(o.dz) : [0], cands = []; for (const dx of DX) for (const dz of DZ) cands.push([dx, dz]);
    const f2 = x => (+x).toFixed(2), pt = v => `(${f2(v.x)},${f2(v.y)},${f2(v.z)})`;
    const lines = [], tab = new Map();   // key "dx,dz|A|B" -> { d, t, l }
    // --relax (the user, 2026-12-16: "small amount of body overlapping is acceptable, e.g. between the hands"): a fist (a hand's own box) with another fist, an arm, a forearm or a held thing is not counted; everything else (a held blade into a body, a fist into a pelvis, legs, heads) is
    const isFist = p => /^hand/.test(p.lab) && p.name === 'BoxGeometry', isArm = p => /^(arm|fore|hand)/.test(p.lab);
    const relaxed = (pa, pb) => (isFist(pa) && isArm(pb)) || (isFist(pb) && isArm(pa));
    const people = () => cast.filter(a => shown(a) && (!who || who.includes(a.name)));
    const bodies = () => [...people().map(a => ({ a, ps: parts(a) })), ...objs.filter(k => d[k]).map(k => ({ a: { name: k }, ps: parts(d[k]) }))];
    for (const t of o.times) {
      if (o.render) P.renderFrame(t); else if (d.poseAt) d.poseAt(t); else P.renderFrame(t);
      if (o.pos) for (const f of people()) { f.updateMatrixWorld(true); const w = n => { const v = new V(); f[n]?.getWorldPosition(v); return v; };
        lines.push(`POS t=${t.toFixed(2)} ${f.name} yaw ${f2(f.rotation.y)} at ${pt(f.getWorldPosition(new V()))} hips ${pt(w('hips'))} head ${pt(w('head'))} armL ${pt(w('armL'))} handL ${pt(w('handL'))} armR ${pt(w('armR'))} handR ${pt(w('handR'))}`); }
      if (o.tree) for (const k of objs) { const ob = d[k]; if (!ob) continue; for (const p of parts(ob)) lines.push(`TREE t=${t.toFixed(2)} ${k} ${p.lab} ${p.name} size ${((p.mx.x - p.mn.x) * p.sx).toFixed(2)}x${((p.mx.y - p.mn.y) * p.sy).toFixed(2)}x${((p.mx.z - p.mn.z) * p.sz).toFixed(2)} lo ${pt(p.lo)} hi ${pt(p.hi)}`); }
      const base = movers.map(m => m.ob.position.clone());
      for (const [dx, dz] of cands) {
        movers.forEach((m, i) => { m.ob.position.set(base[i].x + m.w * dx, base[i].y, base[i].z + m.w * dz); m.ob.updateMatrixWorld(true); });
        const figs = bodies();
        for (let i = 0; i < figs.length; i++) for (let j = i + 1; j < figs.length; j++) {
          const A = figs[i], B = figs[j]; if (o.only && !o.only.split(',').includes(A.a.name + '|' + B.a.name) && !o.only.split(',').includes(B.a.name + '|' + A.a.name)) continue;
          let best = 1e9, bl = '';
          for (const pa of A.ps) for (const pb of B.ps) { if (aabbGap(pa, pb) > Math.min(o.thr, best)) continue; if (o.relax && relaxed(pa, pb)) continue;
            for (const [s, t2] of [[pa, pb], [pb, pa]]) for (const p of samples(s)) { const dd = distTo(p, t2); if (dd < best) { best = dd; bl = `${s === pa ? A.a.name : B.a.name}.${s.lab}/${s.name}>${s === pa ? B.a.name : A.a.name}.${t2.lab}/${t2.name}`; } } }
          const key = `${dx},${dz}|${A.a.name}|${B.a.name}`, cur = tab.get(key); if (!cur || best < cur.d) tab.set(key, { d: best, t, l: bl });
        }
      }
      movers.forEach((m, i) => { m.ob.position.copy(base[i]); m.ob.updateMatrixWorld(true); });
      await new Promise(r => setTimeout(r, 0));
    }
    return { lines, table: [...tab.entries()].map(([k, v]) => ({ k, d: v.d, t: v.t, l: v.l })) };
  }, { times, who: flag('who'), objs: flag('objs'), movers: flag('movers'), dx: flag('dx'), dz: flag('dz'), only: flag('only'), thr: +(flag('thr') ?? .5), render: has('render'), pos: has('pos'), tree: has('tree'), relax: has('relax') });
  for (const l of out.lines) console.log(l);
  const byCand = new Map(); for (const r of out.table) { const [c, a, b] = r.k.split('|'); if (!byCand.has(c)) byCand.set(c, []); byCand.get(c).push(`${a}-${b} ${r.d > 1e8 ? '>thr' : (r.d * 100).toFixed(0) + ' cm'} @${r.t.toFixed(2)}${r.d < 1e8 ? ' [' + r.l + ']' : ''}`); }
  for (const [c, rows] of byCand) console.log(`CAND dx,dz ${c}:  ` + rows.join('  |  '));
} finally { await browser.close(); await server.close(); }
