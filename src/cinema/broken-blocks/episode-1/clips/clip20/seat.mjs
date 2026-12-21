// Ilian's sitting pose against the throne: node on-bundle.mjs <bundle> clip20/seat.mjs broken-blocks-1-clip20.html [t]
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const t = Number(process.argv.slice(2).find(a => !isNaN(Number(a))) ?? 7.0);
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn' }); await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
  await page.goto(`${server.resolvedUrls.local[0]}broken-blocks-1-clip20.html?export`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 360000 });
  console.log(await page.evaluate(async t => { const T = await import('/@on-bundle/three.js'); window.pilot.renderFrame(t);
    const D = window.pilot.debug, il = window.pilot.cast.find(f => f.name === 'ilian'), th = D.sets.throne, out = [];
    il.updateMatrixWorld(true); th.updateMatrixWorld(true);
    const o = new T.Vector3(); th.getWorldPosition(o); out.push('throne origin ' + o.toArray().map(v => v.toFixed(2)) + ' rotY ' + th.rotation.y.toFixed(2) + ' scale ' + th.scale.x);
    const inv = th.matrixWorld.clone().invert(); // throne-local (before its scale: units are throne units * 1.15 m)
    const bb = (obj) => { const b = new T.Box3(); obj.traverse(m => { if (m.isMesh && m.geometry && !m.name.startsWith('face')) { m.geometry.computeBoundingBox(); b.union(m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld)); } }); return b; };
    const fmt = b => { const mn = b.min.clone().applyMatrix4(inv), mx = b.max.clone().applyMatrix4(inv); return 'y ' + Math.min(mn.y, mx.y).toFixed(2) + '..' + Math.max(mn.y, mx.y).toFixed(2) + ' z ' + Math.min(mn.z, mx.z).toFixed(2) + '..' + Math.max(mn.z, mx.z).toFixed(2) + ' x ' + Math.min(mn.x, mx.x).toFixed(2) + '..' + Math.max(mn.x, mx.x).toFixed(2); };
    out.push('(all boxes in throne metres relative to its floor point, z toward its back is +, seat front is -)');
    th.children.forEach((c, i) => out.push('throne part ' + i + ' ' + fmt(bb(c))));
    const names = []; il.traverse(n => { if (n.name && !n.name.startsWith('face') && /leg|thigh|knee|shin|foot|hip|boot|calf|pelvis|torso/i.test(n.name)) names.push(n); });
    for (const n of names) out.push('ilian ' + n.name + ' ' + fmt(bb(n)));
    out.push('ilian all ' + fmt(bb(il)) + ' | children ' + il.children.map(c => c.name || c.type).join(','));
    out.push('legL ' + (il.legL ? fmt(bb(il.legL)) : '-') + ' legR ' + (il.legR ? fmt(bb(il.legR)) : '-') + ' kneeL ' + (il.kneeL ? il.kneeL.name : '-'));
    return out.join('\n'); }, t));
} finally { await browser.close(); await server.close(); }
