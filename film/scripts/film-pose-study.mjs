// Side and top views of two actors at chosen moments of a film, with auras, glows and sparks hidden, to judge how
// bodies deliver blows: is the body turned into the punch, does the fist land on the body's front, are the two inside
// each other (film/guides/FIGHT_SCENES.md, "The body delivers the blow"). The film page must expose
// window.pilot.debug.{stage, cast} (ironFilm.js does).
//   node film/scripts/film-pose-study.mjs iron-door.html superGolem,nappa 610.92,610.99 outputs/iron-door/pose-study
// Writes <time>-side.png and <time>-top.png for each time.
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const [page_, names, times, out] = process.argv.slice(2);
if (!out) throw new Error('usage: node film/scripts/film-pose-study.mjs <page.html> <actorA,actorB> <t1,t2,...> <outDir>');
mkdirSync(out, { recursive: true });
const server = await createServer({ configFile: false, root: path.resolve('.'), cacheDir: 'node_modules/.vite-film-keyframes', optimizeDeps: { entries: [page_], include: ['three'], noDiscovery: true }, logLevel: 'warn', server: { host: '127.0.0.1', port: 3029, hmr: false, watch: { ignored: ['**/outputs/**'] } } });
let browser;
try {
  await server.listen();
  browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1360, height: 960 } });
  page.on('pageerror', e => console.log('PAGEERROR', e.message));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off`, { waitUntil: 'commit', timeout: 300000 });
  await page.waitForFunction(() => window.pilot?.ready && window.pilot.debug?.cast, null, { timeout: 600000 });
  for (const t of times.split(',').map(Number)) for (const view of ['side', 'top']) {
    const png = await page.evaluate(([t, names, view]) => {
      const { stage, cast } = window.pilot.debug; window.pilot.renderFrame(t);
      stage.scene.traverse(o => { if ((o.material && (o.material.blending === 2 || o.material.isShaderMaterial)) || o.isPoints) o.visible = false; });
      const [a, b] = names.split(',').map(n => cast.find(c => c.name === n).position.clone());
      const mid = a.clone().add(b).multiplyScalar(.5); mid.y += 1.5;
      const d = b.clone().sub(a); d.y = 0; d.normalize();
      const c = stage.camera, far = Math.max(8, a.distanceTo(b) * 2.2);
      if (view === 'side') c.position.set(mid.x - d.z * far, mid.y + .3, mid.z + d.x * far); else c.position.set(mid.x + .01, mid.y + far, mid.z);
      c.lookAt(mid); c.fov = 34; c.updateProjectionMatrix(); c.updateMatrixWorld();
      stage.renderer.render(stage.scene, c); return stage.renderer.domElement.toDataURL('image/png').split(',')[1];
    }, [t, names, view]);
    writeFileSync(path.join(out, `${String(t).replace('.', '_')}-${view}.png`), Buffer.from(png, 'base64'));
  }
  console.log(`pose study written to ${out}`);
} finally { await browser?.close(); await server.close(); }
