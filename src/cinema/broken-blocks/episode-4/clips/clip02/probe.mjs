// the layout probe (no picture): clip 2 posed every 6th frame and measured. Run: powershell -File onb.ps1 2 probe.mjs 0 probe   (log: delivery/probe.log, UTF-16)
//   - the smallest distance between any two head centres, per pair, with the time (>= 0.45 m wanted; the wrestle and the kick are contacts by design)
//   - the wrestle: heads, shoulders, hands and the buckle; the kick: the sole against the victim; the pairs' own problems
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
    const p = window.pilot, d = p.debug, F = d.F, N = p.fps, names = ['sonA', 'sonB', 'sonC', 'sonD', 'sonE', 'sonF', 'yorick', 'slythe'], figs = names.map(n => d[n]);
    const r2 = v => [+v.x.toFixed(2), +(v.y - F).toFixed(2), +v.z.toFixed(2)];
    const pairMin = {}; 
    for (let i = 0; i < 0; i += 6) {
      const t = i / N; if (t > 30) break; d.pose('x', t); d.applyFaces(t);
      const hs = figs.map(f => d.headOf(f).clone());
      for (let a = 0; a < figs.length; a++) for (let b = a + 1; b < figs.length; b++) { const dist = hs[a].distanceTo(hs[b]), k = names[a] + '-' + names[b]; if (!pairMin[k] || dist < pairMin[k][0]) pairMin[k] = [+dist.toFixed(2), +t.toFixed(2)]; }
    }
    const res = { under45: Object.entries(pairMin).filter(([, v]) => v[0] < .6).map(([k, v]) => k + ' ' + v.join(' @')) };
    res.wrestle = [1, 3, 5, 6.5].map(t => { d.pose('x', t); return { t, headA: r2(d.headOf(d.sonA)), headB: r2(d.headOf(d.sonB)), handA: r2(d.sonA.handR.getWorldPosition(d.headOf(d.sonA).clone())), handB: r2(d.sonB.handL.getWorldPosition(d.headOf(d.sonA).clone())), buckle: r2(d.sets.buckle.position), hipsA: r2(d.sonA.getWorldPosition(d.headOf(d.sonA).clone())), hipsB: r2(d.sonB.getWorldPosition(d.headOf(d.sonA).clone())) }; });
    res.kick = [d.T_KICK - .5, d.T_KICK, d.T_KICK + .2].map(t => { d.pose('x', t); return { t: +t.toFixed(2), headE: r2(d.headOf(d.sonE)), headF: r2(d.headOf(d.sonF)), footE: r2(d.sonE.footL?.getWorldPosition(d.headOf(d.sonA).clone()) ?? d.headOf(d.sonE)), bodyF: r2(d.sonF.getWorldPosition(d.headOf(d.sonA).clone())) }; });
    res.eHead = []; for (let t = d.T_KICK - .3; t < d.T_KICK + 2.4; t += .15) { d.pose('x', t); res.eHead.push([+t.toFixed(2), r2(d.headOf(d.sonE))[1], r2(d.headOf(d.sonF))[1], r2(d.headOf(d.sonF))[0]]); }
    res.ePose = [13.0, 13.5, 14.5, 15.5].map(t => { const q = d.stE(t); const o = {}; for (const [k, v] of Object.entries(q)) o[k] = Array.isArray(v) ? v.map(x => +(+x).toFixed(2)) : (typeof v === 'number' ? +v.toFixed(2) : typeof v); return [t, JSON.stringify(o)]; });
    res.line = { LINE: d.LINE, VM: d.VM, G_K: d.G_K, G_S: d.G_S };
    res.problems = { cd: d.pairCD.problems, ef: d.pairEF.problems };
    res.mount = d.MT.times;
    return res;
  });
  console.log(JSON.stringify(out, null, 1));
} finally { await browser.close(); await server.close(); }
