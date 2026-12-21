// Ilian's legs: every part with its box, seated, in metres from the dais point
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn' }); await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
  await page.goto(`${server.resolvedUrls.local[0]}broken-blocks-1-clip20.html?export`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 360000 });
  console.log(await page.evaluate(async () => { const T = await import('/@on-bundle/three.js'); const P = window.pilot, D = P.debug, out = []; P.renderFrame(7.0);
    const il = P.cast.find(f => f.name === 'ilian'), th = D.sets.throne; il.updateMatrixWorld(true); const o = new T.Vector3(); th.getWorldPosition(o);
    const inv = new T.Matrix4().compose(o, new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), th.rotation.y), new T.Vector3(1, 1, 1)).invert(); const f2 = v => v.toFixed(2);
    const box = m => { m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld), pts = []; for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) pts.push(new T.Vector3(x, y, z).applyMatrix4(inv)); const r = new T.Box3().setFromPoints(pts); return 'y ' + f2(r.min.y) + '..' + f2(r.max.y) + ' z ' + f2(r.min.z) + '..' + f2(r.max.z) + ' x ' + f2(r.min.x) + '..' + f2(r.max.x); };
    const walk = (n, d) => { for (const c of n.children) { if (c.isMesh) { if (!/^face/.test(c.name)) out.push(' '.repeat(d) + 'mesh' + (c.visible ? '' : '(hidden)') + ' ' + box(c)); } else { out.push(' '.repeat(d) + 'grp ' + (c.name || '-') + (c.visible ? '' : '(hidden)')); walk(c, d + 1); } } };
    for (const k of ['hips', 'legL', 'shinL', 'footL']) if (il[k]) { const v = new T.Vector3(); il[k].getWorldPosition(v); v.applyMatrix4(inv); out.push(k + ' origin ' + [v.x, v.y, v.z].map(f2)); }
    out.push('shinL parent ' + (il.shinL?.parent === il.legL ? 'legL' : il.shinL?.parent?.name)); if (il.shinL) { const m = []; il.shinL.traverse(x => { if (x.isMesh) m.push(box(x)); }); out.push('shinL meshes ' + m.join(' | ')); }
    out.push('skirt etc: children of torso'); walk(il, 0); return out.slice(0, 70).join('\n'); }));
} finally { await browser.close(); await server.close(); }
