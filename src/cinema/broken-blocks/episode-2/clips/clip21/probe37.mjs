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
    const lines = [], near = {}, into = [];
    if (o.rig) for (const t of o.times) { if (o.render) P.renderFrame(t); else d.poseAt(t); for (const f of cast.filter(a => who?.includes(a.name))) { f.updateMatrixWorld(true); const w = n => { const v = new V(); f[n].getWorldPosition(v); return v; }, R = ((f.armLen ?? 0) * (f.armJoint ?? .5) + (f.armGripDist ?? 0)) * (f.baseScale ?? 1), row = [];
      for (const k of ['L', 'R']) { const sh = w('arm' + k), h = w('hand' + k), r = sh.distanceTo(h); row.push(k + ' hand (' + h.x.toFixed(2) + ',' + h.y.toFixed(2) + ',' + h.z.toFixed(2) + ') reach ' + r.toFixed(2) + ' = ' + Math.round(100 * r / R) + '% of ' + R.toFixed(2)); }
      lines.push('RIG t=' + t.toFixed(2) + ' ' + f.name + ' at (' + f.position.x.toFixed(2) + ',' + f.position.z.toFixed(2) + ') ' + row.join('  ')); } }
    if (o.ptr) { const [ox, oy, oz] = d.sets.atK(0, 0, 0), hl = (v) => '(' + (v.x - ox).toFixed(2) + ',' + (v.y - oy).toFixed(2) + ',' + (v.z - oz).toFixed(2) + ')', bx = new (P.THREE?.Box3 ?? Object)(); const sg = d.sets.ptr, H = d.helmet;
      { H.updateMatrixWorld(true); const lo = new V(1e9, 1e9, 1e9), hi = new V(-1e9, -1e9, -1e9), q = new V(); H.traverse(m => { if (!m.isMesh || !m.geometry) return; if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox; for (const x of [bb.min.x, bb.max.x]) for (const y of [bb.min.y, bb.max.y]) for (const z of [bb.min.z, bb.max.z]) { q.set(x, y, z).applyMatrix4(m.matrixWorld); lo.min(q); hi.max(q); } }); lines.push('HELMET box min ' + hl(lo) + ' max ' + hl(hi)); }
      for (const t of o.times) { d.poseAt(t); sg.updateMatrixWorld(true); const c = new V(), dd = new V(0, 0, 1).applyQuaternion(sg.quaternion); c.copy(sg.position); const a = c.clone().addScaledVector(dd, -.5), b = c.clone().addScaledVector(dd, .5); lines.push('PTR t=' + t.toFixed(2) + ' butt ' + hl(a) + ' tip ' + hl(b) + ' (table top y .95)'); } }
    if (o.dump) { const [ox, oy, oz] = d.sets.at(0, 0, 0), hl = v => `(${(v.x - ox).toFixed(2)},${(v.y - oy).toFixed(2)},${(v.z - oz).toFixed(2)})`;   // (--dump: every mesh box of Haldor, the helmet and the pointer, in hall coordinates, at each time)
      for (const t of o.times) { d.poseAt(t); d.sets.ptr.updateMatrixWorld(true);
        for (const [nm, f] of [['haldor', d.haldor], ['helmet', d.helmet], ['pointer', d.sets.ptr]]) for (const p of parts(f)) lines.push(`DUMP t=${t.toFixed(2)} ${nm}.${p.lab}/${p.name} lo ${hl(p.lo)} hi ${hl(p.hi)} size ${((p.mx.x - p.mn.x) * p.sx).toFixed(2)}x${((p.mx.y - p.mn.y) * p.sy).toFixed(2)}x${((p.mx.z - p.mn.z) * p.sz).toFixed(2)}`); } }
    if (o.tree) { const f = cast.find(a => a.name === (who?.[0] ?? 'haldor')); P.renderFrame(o.times[0]); for (const p of parts(f)) lines.push(`TREE ${f.name} ${p.lab.padEnd(6)} ${p.name.padEnd(14)} box ${((p.mx.x - p.mn.x) * p.sx).toFixed(2)}x${((p.mx.y - p.mn.y) * p.sy).toFixed(2)}x${((p.mx.z - p.mn.z) * p.sz).toFixed(2)} at x ${((p.lo.x + p.hi.x) / 2).toFixed(2)} y ${((p.lo.y + p.hi.y) / 2).toFixed(2)} z ${((p.lo.z + p.hi.z) / 2).toFixed(2)}`); }
    const shifts = o.shift ? o.shift.split(';') : [null], base = d.helmet.position.clone();   // (--shift=dx,dz;dx,dz: the helmet moved by each in turn (world x, z), every pair measured for each)
    for (const sh of shifts) {
    if (sh) { const [dx, dz] = sh.split(',').map(Number); d.helmet.position.set(base.x + dx, base.y, base.z + dz); d.helmet.updateMatrixWorld(true); }
    const tag = sh ? `[${sh}] ` : '';
    for (const t of o.times) {
      if (o.render) P.renderFrame(t); else d.poseAt(t);
      const figs = cast.filter(a => shown(a) && (!who || who.includes(a.name))).map(a => ({ a, ps: parts(a) }));
      if (o.props) { const pr = d.sets?.ptr; if (pr) { pr.updateMatrixWorld(true); figs.push({ a: { name: 'pointer' }, ps: parts(pr) }); } figs.push({ a: { name: 'helmet' }, ps: parts(d.helmet) }); (d.sets?.markers ?? []).forEach((m, i) => { if (shown(m)) figs.push({ a: { name: 'marker' + i }, ps: parts(m) }); }); }   // (--props: the helmet on the table, the pointer and the markers count as bodies too)
      const row = [];
      for (let i = 0; i < figs.length; i++) for (let j = i + 1; j < figs.length; j++) {
        const A = figs[i], B = figs[j]; if (o.only && A.a.name !== o.only && B.a.name !== o.only) continue; let best = 1e9, bl = '', nIn = 0, maxD = 0, inl = new Set();
        for (const pa of A.ps) for (const pb of B.ps) { if (aabbGap(pa, pb) > o.thr) continue;
          for (const [s, t2] of [[pa, pb], [pb, pa]]) for (const pt of samples(s)) { const dd = distTo(pt, t2); if (dd < best) { best = dd; bl = `${s === pa ? A.a.name : B.a.name}.${s.lab}/${s.name} -> ${s === pa ? B.a.name : A.a.name}.${t2.lab}/${t2.name}`; } if (dd === 0) { nIn++; if (depth > maxD) maxD = depth; inl.add(`${s === pa ? A.a.name : B.a.name}.${s.lab} in ${s === pa ? B.a.name : A.a.name}.${t2.lab}`); } } }
        const key = `${tag}${A.a.name}|${B.a.name}`;
        if (best < o.thr || o.all) row.push(`${A.a.name}-${B.a.name} ${best > 1e8 ? '>thr' : (best * 100).toFixed(0) + ' cm'} [${bl}]${nIn ? ` INTO x${nIn} deepest ${(maxD * 100).toFixed(0)} cm {${[...inl].join('; ')}}` : ''}`);
        if (best < 1e8 && (!near[key] || best < near[key].d)) near[key] = { d: best, t, l: bl };
        if (nIn) into.push({ key, t, n: nIn, l: [...inl] });
      }
      if (row.length) lines.push(`${tag}t=${t.toFixed(2)}  ` + row.join('  |  '));
      if (lines.length % 12 === 0) await new Promise(r => setTimeout(r, 0));
    }
    }
    d.helmet.position.copy(base); d.helmet.updateMatrixWorld(true);
    return { lines, near, into };
  }, { times, who: flag('who'), thr: +(flag('thr') ?? .5), render: has('render'), tree: has('tree'), props: has('props'), shift: flag('shift'), only: flag('only'), dump: has('dump'), rig: has('rig'), ptr: has('ptr'), all: has('all') });
  for (const l of out.lines) console.log(l);
  console.log('--- nearest approach per pair');
  for (const [k, v] of Object.entries(out.near)) console.log(`${k}: ${(v.d * 100).toFixed(1)} cm at t=${v.t.toFixed(2)} [${v.l}]`);
  const ins = {}; for (const i of out.into) { const k = i.key; (ins[k] ??= { n: 0, from: i.t, to: i.t, l: new Set() }); ins[k].n++; ins[k].to = i.t; i.l.forEach(x => ins[k].l.add(x)); }
  for (const [k, v] of Object.entries(ins)) console.log(`INTO ${k}: ${v.n} times, ${v.from.toFixed(2)}-${v.to.toFixed(2)} s: ${[...v.l].join('; ')}`);
  console.log(out.into.length ? `${out.into.length} INTO finding(s)` : 'no part inside another figure');
} finally { await browser.close(); await server.close(); }
