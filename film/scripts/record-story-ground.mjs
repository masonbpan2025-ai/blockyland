// The ground a clip's story uses: every block its people, horses, crowds, props and arrows pass through, every place its lens stands, and the lines of sight to its people. storyGround.js
// (src/cinema) keeps trees, rocks and every other solid thing of a biome off it; film/scripts/story-ground.mjs bakes and checks it. Run over a whole episode:
//   bash film/scripts/record-story-ground.sh <theater_mode_clips> <out-dir> <page-pattern> <clip>...        (e.g. broken-blocks-ep3-clip%02d.html)
// one clip: node film/scripts/job-slots.mjs --run=page -- node film/scripts/on-bundle.mjs <bundle> film/scripts/record-story-ground.mjs <page.html> <out.json> [dt]
// dt 0.1 s: a horse at 14 m/s covers 1.4 m between two samples, less than its own length, so its path has no gaps.
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import { writeFileSync } from 'node:fs';
const [page_, out, dt = '.1'] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
const t0 = Date.now(), say = s => console.log(`${((Date.now() - t0) / 1000).toFixed(0)}s ${page_} ${s}`);
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  page.on('pageerror', e => console.log('PAGEERROR', e.message.slice(0, 300)));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?draw=off&export&cine=off&physics=off${process.env.STORY_QUERY ? '&' + process.env.STORY_QUERY : ''}`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 600000 }); say('ready');
  const r = await page.evaluate(async dt => {
    const P = window.pilot, T = P.THREE, scene = P.scene, cam = P.camera, D = P.story.duration;
    const body = new Map(), lens = new Map(), sight = new Map(), names = new Map();
    const key = (x, y, z) => Math.floor(x) + ',' + Math.floor(y) + ',' + Math.floor(z);
    const add = (m, k, v = 1) => m.set(k, (m.get(k) ?? 0) + v);
    const box = new T.Box3(), M = new T.Matrix4(), v = new T.Vector3(), c = new T.Vector3(), PV = new T.Matrix4(), FR = new T.Frustum();
    const castSet = new Set((Array.isArray(P.cast) ? P.cast : Object.values(P.cast ?? {})).filter(a => a?.isObject3D));
    const mark = (geo, m, name) => { if (!geo.boundingBox) geo.computeBoundingBox(); if (!geo.boundingBox || geo.boundingBox.isEmpty()) return; box.copy(geo.boundingBox).applyMatrix4(m);
      const { min: a, max: b } = box; if (!(b.x - a.x < 5 && b.y - a.y < 5 && b.z - a.z < 5) || b.x - a.x < 1e-4 || a.y < 2 || a.y > 60) return;
      for (let x = Math.floor(a.x + .03); x <= Math.floor(b.x - .03); x++) for (let y = Math.floor(a.y + .06); y <= Math.floor(b.y - .03); y++) for (let z = Math.floor(a.z + .03); z <= Math.floor(b.z - .03); z++) { const k = x + ',' + y + ',' + z; add(body, k); if (!names.has(k)) names.set(k, name); } };
    for (let t = 0; t <= D; t += dt) {
      P.renderFrame(Math.min(t, D - .02)); scene.updateMatrixWorld(true); cam.updateMatrixWorld(true);
      const p = cam.getWorldPosition(new T.Vector3()); for (const [a, b] of [[0, 0], [.25, 0], [-.25, 0], [0, .25], [0, -.25]]) add(lens, key(p.x + a, p.y, p.z + b));
      PV.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); FR.setFromProjectionMatrix(PV);
      (function walk(o, name) {
        if (o.visible === false) return;
        if (castSet.has(o) || o.isHorse || (o.hips?.isObject3D && o.head?.isObject3D)) { name = o.name || 'figure';
          const h = o.head?.isObject3D ? o.head : o; h.getWorldPosition(c); const d = c.distanceTo(p);
          if (Math.abs(o.matrixWorld.determinant()) > 1e-9 && d < 60 && FR.containsPoint(c)) for (let s = .6; s < d - .5; s += .5) { v.lerpVectors(p, c, s / d); add(sight, key(v.x, v.y, v.z)); } }
        const mat = Array.isArray(o.material) ? o.material[0] : o.material;   // smoke, dust, glow: nothing a tree could stand in the way of
        if (o.isMesh && o.geometry?.attributes?.position && (mat?.visible ?? true) && !(mat?.transparent && mat.depthWrite === false) && mat?.blending !== T.AdditiveBlending) {
          if (o.isInstancedMesh) { for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, M); M.premultiply(o.matrixWorld); if (Math.abs(M.determinant()) < 1e-9) continue; mark(o.geometry, M, name || o.name || 'inst'); } }
          else if (Math.abs(o.matrixWorld.determinant()) > 1e-9) mark(o.geometry, o.matrixWorld, name || o.name || o.parent?.name || 'mesh');
        }
        for (const ch of o.children) walk(ch, name);
      })(scene, '');
      if (Math.round(t / dt) % 40 === 0) await new Promise(r => setTimeout(r, 0));
    }
    const solid = window.__biomeSolid, hit = solid ? [...body.keys(), ...lens.keys()].filter(k => solid.has(k)).map(k => `${k} ${names.get(k) ?? 'the lens'}`) : null;   // (a clip that dresses its own land)
    return { biome: solid ? { added: solid.size, hit } : undefined, D, body: [...body].map(([k, n]) => [k, n, names.get(k)]), lens: [...lens], sight: [...sight] };
  }, +dt);
  if (r.biome) say(`the biome's solid blocks: ${r.biome.added}; with somebody in them: ${r.biome.hit.length} ${r.biome.hit.slice(0, 8).join(' | ')}`);
  writeFileSync(out, JSON.stringify(r)); say(`done: ${r.D} s, ${r.body.length} body, ${r.lens.length} lens, ${r.sight.length} sight`);
} catch (e) { say('FAILED ' + e.message.slice(0, 300)); } finally { await browser.close(); await server.close(); }
