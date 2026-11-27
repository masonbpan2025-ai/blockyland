// Scout cameras before placing them in a film: for each candidate { t, pos: [x, y, z], look: [x, y, z], fov, name }, the
// share of the frame blocked within 1.4 m of the lens (src/cinema/cineOcclusion.js) and a still of what it sees.
//   node film/scripts/scout-camera.mjs <page> <candidates.json> <outDir>
// The film exposes window.pilot.viewFrom(t, pos, look, fov) (episode 2 does). One page load for all the candidates.
// A candidate may name a shot instead of a time ({ shot: 'The river boils', u: .5 }: that far through the shot), and may
// leave out pos and look to scout the shot's own camera as it stands (the baseline to beat).
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
const [page_, listFile, outDir] = process.argv.slice(2);
if (!page_ || !listFile || !outDir) { console.error('usage: node film/scripts/scout-camera.mjs <page.html> <candidates.json> <outDir>'); process.exit(2); }
const list = JSON.parse(readFileSync(listFile, 'utf8')); mkdirSync(outDir, { recursive: true });
const server = await createServer({ configFile: false, root: process.cwd(), cacheDir: 'node_modules/.vite-cinema-probe', optimizeDeps: { entries: [page_], include: ['three'], noDiscovery: true }, logLevel: 'warn', server: { port: 0, hmr: false, watch: { ignored: ['**/outputs/**'] } } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  page.on('pageerror', e => console.log('PAGEERROR', e.message));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off`, { waitUntil: 'commit', timeout: 300000 });
  await page.waitForFunction(() => window.pilot?.ready && window.pilot?.viewFrom, null, { timeout: 900000 });
  for (const [i, c] of list.entries()) {
    // pos and look may be relative to an actor (c.rel: its name): offsets from where it stands at t
    const r = await page.evaluate(c => {
      if (c.t === undefined && c.shot) {
        const list = window.pilot.shots(), i = list.findIndex(s => s.name === c.shot);
        if (i < 0) return { error: `no shot "${c.shot}"` };
        const end = list[i + 1]?.at ?? window.pilot.story.duration; c.t = list[i].at + (end - list[i].at) * (c.u ?? .5);
      }
      if (!c.pos) { // the shot's own camera at t
        window.pilot.renderFrame(c.t); const cam = window.pilot.camera, d = cam.getWorldDirection(cam.position.clone());
        c.pos = cam.position.toArray(); c.look = cam.position.clone().addScaledVector(d, 10).toArray(); c.fov = cam.fov;
      }
      let { pos, look } = c;
      if (c.rel) { window.pilot.renderFrame(c.t); const a = Object.values(window.pilot.debug?.cast ?? window.pilot.cast ?? {}).find(x => x?.name === c.rel); if (!a) return { error: `no actor ${c.rel}` }; const p = a.position; pos = [p.x + pos[0], p.y + pos[1], p.z + pos[2]]; look = [p.x + look[0], p.y + look[1], p.z + look[2]]; }
      return { ...window.pilot.viewFrom(c.t, pos, look, c.fov ?? 44), t: c.t, pos: pos.map(v => +v.toFixed(2)), look: look.map(v => +v.toFixed(2)) };
    }, c);
    if (r.error) { console.log(r.error); continue; }
    const name = c.name ?? `cam${i}`, file = path.join(outDir, `${String(i).padStart(2, '0')}-${name.replace(/[^\w-]+/g, '_')}.jpg`);
    writeFileSync(file, Buffer.from(r.jpg, 'base64'));
    console.log(`${String(i).padStart(2)}  ${name.padEnd(34)} blocked ${String(Math.round(r.cover * 100)).padStart(3)}%  t ${r.t.toFixed(1)}  pos ${JSON.stringify(r.pos)} look ${JSON.stringify(r.look)}`);
  }
} finally { await browser.close(); await server.close(); }
