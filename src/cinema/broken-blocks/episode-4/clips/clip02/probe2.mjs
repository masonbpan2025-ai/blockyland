// I.1b probe (no picture): the hand-overs' contacts, the raised book, the heads. Run: powershell -File onb.ps1 2 probe2.mjs 0 probe2   (log: delivery/probe2.log, UTF-16)
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const [page_, , outDir] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 1200000 });
  const out = await page.evaluate(async () => {
    const p = window.pilot, d = p.debug, F = d.F, by = n => p.cast.find(f => f.name === n), E = p.times, y = p.year;
    const r2 = v => [+v.x.toFixed(2), +(v.y - F).toFixed(2), +v.z.toFixed(2)];
    const fist = (f, s) => { f.updateMatrixWorld(true); return f['hand' + s].localToWorld(d.headOf(f).clone().set(0, -.12, .05)); };
    const so = by('sorin'), za = by('zane'), A = d.sonA, buckle = d.sets.buckle, res = {};
    const at = (t) => { d.pose('x', t); d.applyFaces(t); };
    res.marks = { take1: y.take1.taken, takeZ: y.takeZ.taken, give2: [y.give2.out, y.give2.taken], TAKE1: E.TAKE1, GIVE2: E.GIVE2 };
    res.hand1 = [E.TAKE1 + .3, E.TAKE1 + .45, E.TAKE1 + .53, E.TAKE1 + .6, E.TAKE1 + .8].map(t => { at(t); return { t: +t.toFixed(2), sorinL: r2(fist(so, 'L')), AR: r2(fist(A, 'R')), AL: r2(fist(A, 'L')), plate: r2(buckle.position), plateRotY: +buckle.rotation.y.toFixed(2) }; });
    res.hand2 = [E.GIVE2 + .2, E.GIVE2 + .37, E.GIVE2 + .5, E.GIVE2 + .6, E.GIVE2 + .8].map(t => { at(t); return { t: +t.toFixed(2), sorinL: r2(fist(so, 'L')), zaneR: r2(fist(za, 'R')), plate: r2(buckle.position), sorinYaw: +so.rotation.y.toFixed(2), zaneYaw: +za.rotation.y.toFixed(2) }; });
    res.hero = [E.RAISE - .1, E.RAISE + .2, E.RAISE + .6, E.SO + 2, E.SO + 6].map(t => { at(t); const bk = so.props.book; const bp = bk ? bk.getWorldPosition(d.headOf(so).clone()) : null; return { t: +t.toFixed(2), handR: r2(fist(so, 'R')), head: r2(d.headOf(so)), book: bp && r2(bp), yaw: +so.rotation.y.toFixed(2) }; });
    res.sorinRot = [41, 43, 44.3, 45, 46].map(t => { at(t); return { t, yaw: +so.rotation.y.toFixed(2), x: +so.position.x.toFixed(2) }; });
    res.armLen = { sorin: so.userData?.armLen ?? null };
    return res;
  });
  console.log(JSON.stringify(out, null, 1));
} finally { await browser.close(); await server.close(); }
