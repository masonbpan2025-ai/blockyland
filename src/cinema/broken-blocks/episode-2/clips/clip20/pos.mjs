// B-36b: where are the heads (and the camera) on these frames? node film/scripts/on-bundle.mjs <bundle> src/cinema/broken-blocks/episode-2/clips/clip20/pos.mjs broken-blocks-ep2-clip20.html <from> <to> [step] [who,who...]
// Prints, in hall coordinates (x east, z south, y above the war room's floor FW): the head's middle and its box of each named figure (default msg,haldor,galen) and the camera, from window.pilot.debug.
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const args = process.argv.slice(2).filter(a => !a.startsWith('--'));
const [page_, from = '60', to = '62', step = '.2', who = 'msg,haldor,galen'] = args;
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  page.on('pageerror', e => console.log('PAGEERROR', e.message));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off`, { waitUntil: 'commit', timeout: 300000 });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 1500000 });
  const out = await page.evaluate(([a, b, s, names]) => {
    const T3 = window.pilot.THREE, D = window.pilot.debug, rows = [];
    for (let t = a; t <= b + 1e-6; t += s) {
      window.pilot.renderFrame(+t.toFixed(3)); const row = { t: +t.toFixed(2) };
      for (const n of names) { const f = D[n]; if (!f?.visible) continue; f.updateMatrixWorld(true); const bx = new T3.Box3().setFromObject(f.head ?? f), c = bx.getCenter(new T3.Vector3()); row[n] = [c.x, c.y, c.z].map(v => +v.toFixed(2)); row[n + 'Pos'] = [f.position.x, f.position.y, f.position.z].map(v => +v.toFixed(2)); }
      const cam = window.pilot.camera ?? window.camera; if (cam) { cam.updateMatrixWorld(true); const p = cam.position, d = new T3.Vector3(0, 0, -1).applyQuaternion(cam.quaternion); row.cam = [p.x, p.y, p.z].map(v => +v.toFixed(2)); row.dir = [d.x, d.y, d.z].map(v => +v.toFixed(2)); row.fov = cam.fov; }
      rows.push(row);
    }
    return { keys: Object.keys(window.pilot).join(' '), rows };
  }, [+from, +to, +step, who.split(',')]);
  const held = await page.evaluate(([a, b, s]) => window.pilot.heldProbe({ from: a, to: b, step: s }), [+from, +to, +step]);
  for (const r of held.filter(x => /reach|deeds/.test(x.thing))) console.log('HELD', r.t, r.who, r.thing, 'gap', r.gap);
  for (const r of out.rows) console.log(JSON.stringify(r));
} finally { await browser.close(); await server.close(); }
