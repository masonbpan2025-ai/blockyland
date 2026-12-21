// the hall's measures, Ilian's legs on the throne, the frog's mouth and tongue: node on-bundle.mjs <bundle> clip20/layout.mjs broken-blocks-1-clip20.html
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn' }); await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
  await page.goto(`${server.resolvedUrls.local[0]}broken-blocks-1-clip20.html?export`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 360000 });
  console.log(await page.evaluate(async () => { const T = await import('/@on-bundle/three.js'); const P = window.pilot, D = P.debug, out = [];
    const f2 = v => v.toFixed(2);
    out.push('shots ' + P.shotsList.map(s => s.name + '@' + s.at.toFixed(1)).join(' '));
    const bb = (obj, skip = /^face/) => { const b = new T.Box3(); obj.updateMatrixWorld(true); obj.traverse(m => { if (m.isMesh && m.geometry && !skip.test(m.name) && m.visible) { m.geometry.computeBoundingBox(); b.union(m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld)); } }); return b; };
    // frame without scale: origin o, yaw
    const frame = (o, yaw) => new T.Matrix4().compose(o, new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), yaw), new T.Vector3(1, 1, 1)).invert();
    const rel = (b, inv) => { const pts = []; for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) pts.push(new T.Vector3(x, y, z).applyMatrix4(inv)); const r = new T.Box3().setFromPoints(pts); return 'y ' + f2(r.min.y) + '..' + f2(r.max.y) + ' z ' + f2(r.min.z) + '..' + f2(r.max.z) + ' x ' + f2(r.min.x) + '..' + f2(r.max.x); };
    // ilian seated, in the throne's frame (metres from the dais point; the sitter faces -z of it after its yaw)
    P.renderFrame(7.0); const il = P.cast.find(f => f.name === 'ilian'), th = D.sets.throne; il.updateMatrixWorld(true);
    const o = new T.Vector3(); th.getWorldPosition(o); const inv = frame(o, th.rotation.y);
    out.push('throne boxes (m): ' + th.children.map((c, i) => i + ' ' + rel(bb(c), inv)).join(' || '));
    const walk = (n, d, pre) => { if (d > 4) return; for (const c of n.children) { if (c.isMesh) { if (!/^face/.test(c.name)) out.push(pre + 'mesh ' + rel(bb(c), inv)); } else if (c.children.length) { out.push(pre + 'grp ' + (c.name || '-') + ' ' + rel(bb(c), inv)); walk(c, d + 1, pre + '  '); } } };
    out.push('ILIAN LEGL'); walk(il.legL, 0, '  '); out.push('ILIAN legR'); out.push('  ' + rel(bb(il.legR), inv));
    out.push('ilian hips/torso: ' + (il.torso ? rel(bb(il.torso), inv) : '-') + ' | whole ' + rel(bb(il), inv));
    // heads and widths of everyone through the hall
    const names = ['herald', 'ilian', 'scribe1', 'scribe2', 'msg1', 'msg2'];
    const starts = Object.fromEntries(P.shotsList.map(s => [s.name, s.at]));
    for (const [nm, t] of [['hall1', starts.hall1 + .3], ['hall1', starts.hall1 + 1.3], ['hall1', starts.hall1 + 2.3], ['scroll', starts.scroll + .5]]) { if (t === undefined || isNaN(t)) continue; P.renderFrame(t);
      for (const n of names) { const f = P.cast.find(c => c.name === n); if (!f.visible) continue; const b = bb(f, /^face|crown|circlet/); out.push(nm + ' t' + t.toFixed(1) + ' ' + n + ' top y ' + f2(b.max.y - 4) + ' x ' + f2(b.min.x) + '..' + f2(b.max.x) + ' z ' + f2(b.min.z) + '..' + f2(b.max.z) + ' (world)'); } }
    // the frog: front, tongue, mouth, at yaw 0 and the hall's origin
    const frog = D.frog; frog.visible = true; const fp = frog.position.clone(), fr = frog.rotation.y; frog.position.set(0, 0, 0); frog.rotation.y = 0; frog.updateMatrixWorld(true);
    const fi = new T.Matrix4().identity();
    out.push('FROG scale ' + frog.scale.x + ' whole ' + rel(bb(frog), fi));
    for (const [k, m] of Object.entries(frog.parts)) { if (/tongue|head|body|croak|eye/.test(k)) out.push('  part ' + k + ' ' + rel(bb(m), fi)); }
    out.push('  tongue group scale ' + frog.vanillaParts.tongue.scale.toArray() + ' pos ' + frog.vanillaParts.tongue.position.toArray().map(f2));
    frog.position.copy(fp); frog.rotation.y = fr;
    return out.join('\n'); }));
} finally { await browser.close(); await server.close(); }
