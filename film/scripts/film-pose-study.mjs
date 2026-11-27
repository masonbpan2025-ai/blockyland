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
  for (const t of times.split(',').map(Number)) {
    const telemetry = await page.evaluate(([t, names]) => {
      const { stage, cast } = window.pilot.debug; window.pilot.renderFrame(t);
      const [A, B] = names.split(',').map(n => cast.find(c => c.name === n));
      if (!A || !B) return { error: `actor not found: ${names}` };
      A.updateMatrixWorld(true); B.updateMatrixWorld(true);
      const pA = A.position.clone(), pB = B.position.clone();
      const sep = Math.hypot(pB.x - pA.x, pB.z - pA.z);
      const inspect = (self, foe) => {
        const g = self.userData?.gait ?? {};
        const legSpread = self.legL && self.legR ? Math.abs(self.legL.rotation.x - self.legR.rotation.x) : null;
        let headOffDeg = null;
        if (self.head) {
          const q = self.head.getWorldQuaternion(stage.camera.quaternion.clone());
          const fwd = pB.clone().set(0, 0, -1).applyQuaternion(q); fwd.y = 0;
          const to = foe.position.clone().sub(self.position); to.y = 0;
          if (fwd.lengthSq() > 1e-4 && to.lengthSq() > 1e-4) {
            fwd.normalize(); to.normalize();
            headOffDeg = Math.round(Math.acos(Math.max(-1, Math.min(1, fwd.dot(to)))) * 180 / Math.PI);
          }
        }
        const flags = [];
        if (headOffDeg !== null && headOffDeg > 35 && !g.lie && !g.fly) flags.push(`head ${headOffDeg}° off foe`);
        if (legSpread !== null && (g.crouch ?? 0) > .05 && legSpread < .25 && !g.kneel && !g.sit) flags.push(`narrow squat (spread ${legSpread.toFixed(2)} rad)`);
        return { name: self.name, headOffDeg, legSpread: legSpread !== null ? +legSpread.toFixed(2) : null, twist: +(g.twist ?? 0).toFixed(2), turn: +(g.turn ?? 0).toFixed(2), flags };
      };
      // Check whether any third visible actor/mount blocks the live film camera's sightline to the pair midpoint
      const camPos = stage.camera.position.clone();
      const mid = pA.clone().add(pB).multiplyScalar(.5); mid.y += 1.2;
      const seg = mid.clone().sub(camPos), segLen = seg.length() || 1, segDir = seg.clone().divideScalar(segLen);
      const occluders = [];
      for (const c of cast) {
        if (!c.visible || c === A || c === B) continue;
        const cp = c.position.clone(); cp.y += (c.height ?? 1.8) * .5;
        const rel = cp.sub(camPos), proj = rel.dot(segDir);
        if (proj > .4 && proj < segLen - .5) {
          const perp = rel.addScaledVector(segDir, -proj).length();
          if (perp < 1.1) occluders.push(`${c.name} (${perp.toFixed(2)}m from sightline)`);
        }
      }
      const pairFlags = [];
      if (sep < .7) pairFlags.push(`bodies overlapping (${sep.toFixed(2)}m)`);
      if (sep > 3.2) pairFlags.push(`far apart (${sep.toFixed(2)}m)`);
      if (occluders.length) pairFlags.push(`occluded by ${occluders.join(', ')}`);
      return { sep: +sep.toFixed(2), a: inspect(A, B), b: inspect(B, A), pairFlags };
    }, [t, names]);
    console.log(`t=${t}`, JSON.stringify(telemetry));
    for (const view of ['side', 'top']) {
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
  }
  console.log(`pose study written to ${out}`);
} finally { await browser?.close(); await server.close(); }
