// the Qin place round the fortress (B-63): lava cells and what stands at given heights; node on-bundle.mjs <bundle> clip21/qinmap.mjs broken-blocks-1-clip21.html
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import { BLOCKS } from '../../../../../blocks.js';
const names = Object.fromEntries(Object.entries(BLOCKS).map(([k, v]) => [v, k]));
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn' }); await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
  await page.goto(`${server.resolvedUrls.local[0]}broken-blocks-1-clip21.html?export`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 360000 });
  const res = await page.evaluate(LAVA => { const D = window.pilot.debug, w = D.stage.world, at = D.sets.at('qin'), o = at(0, 0, 0), out = { lava: [], cols: {} };
    for (let x = -112; x <= -48; x++) for (let z = -54; z <= 14; z++) { const [wx, , wz] = at(x + .5, 0, z + .5); let top = -1; for (let y = 60; y >= 0; y--) { const v = w.getVoxel(Math.floor(wx), y, Math.floor(wz)); if (v) { top = y; out.cols[x + ',' + z] = [y, v]; break; } } }
    return { o, cols: out.cols }; }, 0);
  const cols = res.cols; const rows = [];
  // surface map: height as hex-ish char, lava as L, blackstone family as B
  const nm = Object.fromEntries(Object.entries(cols).map(([k, [y, v]]) => [k, [y, names[v] ?? v]]));
  const tally = {}; for (const [, [, n]] of Object.entries(nm)) tally[n] = (tally[n] ?? 0) + 1;
  console.log('origin', JSON.stringify(res.o), 'surface blocks', JSON.stringify(tally));
  for (let z = -54; z <= 14; z++) { let r = String(z).padStart(4) + ' '; for (let x = -112; x <= -48; x++) { const c = nm[x + ',' + z]; r += !c ? ' ' : /LAVA/.test(c[1]) ? 'L' : /BLACKSTONE|DEEPSLATE/.test(c[1]) ? 'B' : /MAGMA|BASALT/.test(c[1]) ? 'm' : c[0] > 5 ? '^' : '.'; } console.log(r); }
  const h = (x, z) => nm[x + ',' + z]?.join(':'); console.log('lava y at (-73,-29)', h(-73, -29), ' wall (-73,-6)', h(-73, -6), ' (-80,-5)', h(-80, -5), ' (-95,9)', h(-95, 9), ' (-61,-19)', h(-61, -19), ' (-75,-12)', h(-75, -12));
} finally { await browser.close(); await server.close(); }
