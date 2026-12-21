import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const [page_, times = "15.5"] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  page.on('pageerror', e => console.log('PAGEERROR', e.message.slice(0, 400)));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 300000 });
  const out = await page.evaluate(ts => { const d = window.pilot.debug, r = [], [ox, , oz] = d.sets.at(0, 0, 0), loc = v => [+(v.x - ox).toFixed(2), +v.y.toFixed(2), +(v.z - oz).toFixed(2)];
    for (const t of ts) { d.poseAt(t); d.haldor.updateMatrixWorld(true); const H = d.hand(d.haldor, 'R'), hd = d.haldor.head.getWorldPosition(new d.haldor.position.constructor()), tip = d.haldor.props.tip.getWorldPosition(new d.haldor.position.constructor());
      const wp = o => o ? loc(o.getWorldPosition(new d.haldor.position.constructor())) : null; r.push({ t, shR: wp(d.haldor.armR), shL: wp(d.haldor.armL), hipL: wp(d.haldor.legL), hipR: wp(d.haldor.legR), yaw: +d.haldor.rotation.y.toFixed(2), hand: loc(H), head: loc(hd), tip: loc(tip), armR: d.haldor.armR?.rotation ? [d.haldor.armR.rotation.x, d.haldor.armR.rotation.y, d.haldor.armR.rotation.z].map(v => +v.toFixed(2)) : null, sheathed: d.swH.sheathed }); }
    return r; }, times.split(',').map(Number));
  for (const o of out) console.log(JSON.stringify(o));
} finally { await browser.close(); await server.close(); }
