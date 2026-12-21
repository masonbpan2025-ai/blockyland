// the bow carry grid: which left-arm pose and bow tilt leave the carried bow clear of the forearm (heldClashes depth, cm): onb.ps1 13 ../probe-bow.mjs x bow
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const [page_] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen(); const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 480, height: 270 } });
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 300000 });
  const out = await page.evaluate(async () => {
    const A = await import('/src/cinema/cineActing.js'), B = await import('/src/cinema/cineBodies.js'); const d = window.pilot.debug, k = d.SHK[0], fig = k.fig; await window.pilot.poster(38.0);
    const rows = [];
    for (const tilt of [.35, .6, .9]) for (const ext of [.5, .7, .86]) for (const tx of [-.1, -.5, -.9]) for (const tz of [-.3, .25, .8]) for (const bl of [[0, 0, 1], [-.4, .6, .7], [0, 1, .1]]) {
      const arm = A.reach(fig, {}, { side: 'L', toward: [tx, -1, tz], extend: ext, blade: bl });
      const q = A.addPose(d.REST, arm); k.archer.carry({ ...q, x: fig.position.x, z: fig.position.z, yaw: 0, y: fig.position.y }, { tilt }); fig.updateMatrixWorld(true);
      let depth = 0; for (const c of B.heldClashes(fig)) depth = Math.max(depth, c.depth);
      rows.push({ tilt, ext, tx, tz, bl: bl.join(','), cm: +(depth * 100).toFixed(1) });
    }
    rows.sort((a, b) => a.cm - b.cm); return rows.slice(0, 14).map(r => JSON.stringify(r)).join('\n') + '\nworst ' + rows.at(-1).cm + ' n=' + rows.length;
  });
  console.log(out);
} finally { await browser.close(); await server.close(); }
