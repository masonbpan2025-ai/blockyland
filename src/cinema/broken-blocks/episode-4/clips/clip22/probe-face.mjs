// node film/scripts/on-bundle.mjs <bundle> src/cinema/broken-blocks/episode-4/clips/clip22/probe-face.mjs <page> <t1,t2,...> <out.json>: at each time, where the closes' figures stand and where their bodies and heads face (own x, z; yaw 0 north), and the lens
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import { writeFileSync } from 'node:fs';
const [page_, times = '20', out = 'probe-face.json'] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
  page.on('pageerror', e => console.log('[pageerror]', String(e).slice(0, 400))); page.on('console', m => { const s = m.text(); if (/clip22|Error/.test(s)) console.log('[page]', s.slice(0, 600)); });
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&physics=off`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 1200000 });
  const res = [];
  for (const t of times.split(',').map(Number)) {
    await page.evaluate(t => window.pilot.poster(t), t);
    res.push(await page.evaluate(t => { const d = window.pilot.debug, T = d.THREE, s = d.stage, o = {}, [OX, , OZ] = [d.sets.W?.OX ?? 0, 0, 0];
      const deg = v => +(Math.atan2(-v.x, -v.z) * 180 / Math.PI).toFixed(0);
      for (const n of ['dorian', 'tusker', 'ilian', 'caspian']) { const f = d[n]; if (!f?.visible) continue; f.updateMatrixWorld(true);
        const hq = f.head.getWorldQuaternion(new T.Quaternion()), bq = f.getWorldQuaternion(new T.Quaternion()), hf = new T.Vector3(0, 0, -1).applyQuaternion(hq), bf = new T.Vector3(0, 0, -1).applyQuaternion(bq), hp = f.head.getWorldPosition(new T.Vector3());
        o[n] = { head: [+hp.x.toFixed(2), +hp.y.toFixed(2), +hp.z.toFixed(2)], headYaw: deg(hf), bodyYaw: deg(bf), rotY: +(f.rotation.y * 180 / Math.PI).toFixed(0) }; }
      const c = s.camera, cf = new T.Vector3(0, 0, -1).applyQuaternion(c.quaternion);
      o.cam = { pos: [+c.position.x.toFixed(2), +c.position.y.toFixed(2), +c.position.z.toFixed(2)], yaw: deg(cf), pitch: +(Math.asin(cf.y) * 180 / Math.PI).toFixed(0), fov: c.fov };
      return { t, ...o }; }, t));
  }
  writeFileSync(out, JSON.stringify(res, null, 1)); console.log('probe-face: done', res.length);
} finally { await browser.close(); await server.close(); }
