// one frame of the set from a camera of our own (a layout check, drawn plain): onb.ps1 <n> ../frames-top.mjs <t:px:py:pz:lx:ly:lz:fov,...> <outSubdir>   (positions in WORLD coordinates; pass the film's OX/OZ yourself)
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import { writeFileSync, mkdirSync } from 'node:fs';
const [page_, spec = '1:0:50:0:0:0:0:50', outDir = 'top'] = process.argv.slice(2).filter(a => !a.startsWith('--'));
mkdirSync(outDir, { recursive: true });
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen(); const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 300000 });
  let n = 0;
  for (const one of spec.split(',')) {
    const v = one.split(':').map(Number);
    const png = await page.evaluate(async ([t, px, py, pz, lx, ly, lz, fov]) => { await window.pilot.poster(t); const { camera, renderer, scene } = window.pilot; camera.position.set(px, py, pz); camera.up.set(0, 1, 0); camera.lookAt(lx, ly, lz); camera.fov = fov; camera.near = .5; camera.far = 3000; camera.updateProjectionMatrix(); camera.updateMatrixWorld(true); renderer.render(scene, camera); return renderer.domElement.toDataURL('image/png').split(',')[1]; }, v);
    writeFileSync(`${outDir}/top${n++}_t${v[0]}.png`, Buffer.from(png, 'base64'));
  }
  console.log('top frames', n);
} finally { await browser.close(); await server.close(); }
