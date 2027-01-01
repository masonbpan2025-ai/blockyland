// Bakes how the Dire Horde's men step aside for a clip's full figures (westmarchBattle/crowd.js sidestep; clips 9 and 10 of episode 3) into the clip's sidestep.json. Run it again, on a fresh
// bundle, after a change to a figure's route or the crowd's plan; check-film-heads.mjs says when it is stale.
//   node film/scripts/on-bundle.mjs <bundle> src/cinema/broken-blocks/tools/bake-sidestep.mjs <page.html> <clip's folder>/sidestep.json
import { chromium } from '@playwright/test'; import { createServer } from 'vite'; import fs from 'node:fs';
import { sidestep } from '../episode-3/clips/westmarchBattle/crowd.js';
const [page_, out] = process.argv.slice(2), FPS = 15, server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } }); await server.listen();
const b = await chromium.launch({ channel: 'msedge', headless: true });
try { const p = await b.newPage(); await p.goto(`${server.resolvedUrls.local[0]}${page_}?draw=off&export&cine=off&physics=off&samples=1`, { waitUntil: 'commit' }); await p.waitForFunction(() => window.pilot?.ready && window.pilot?.renderFrame, null, { timeout: 600000 });
  const shots = await p.evaluate(({ FPS }) => { const P = window.pilot, H = P.debug.horde, V = P.camera.position.constructor, cast = [...new Set(Array.isArray(P.cast) ? P.cast : Object.values(P.cast))].filter(a => a?.isObject3D && a.head), S = P.shots(), out = [], shown = o => { for (let x = o; x; x = x.parent) if (!x.visible) return false; return true; };
    S.forEach((s, k) => { const end = S[k + 1]?.at ?? P.story.duration, n = Math.max(1, Math.ceil((end - s.at) * FPS)), rows = [], figs = []; let near = new Set();
      for (let i = 0; i <= n; i++) { const t = Math.min(end - 1e-3, s.at + i / FPS); P.renderFrame(t); const F = cast.map(f => { if (!shown(f)) return null; const h = (f.skull ?? f.head).getWorldPosition(new V()), w = f.getWorldPosition(new V()), y = h.y - w.y; return y > 1 && y < 2.3 ? [h.x, h.z] : null; }), M = H.heads(t); rows.push(M); figs.push(F); M.forEach((m, j) => { if (F.some(f => f && Math.hypot(m.x + m.hx - f[0], m.z + m.hz - f[1]) < 2.2)) near.add(j); }); }
      const js = [...near]; if (js.length) out.push({ at: s.at, ids: js.map(j => rows[0][j].id), figs, men: rows.map(r => js.map(j => { const m = r[j]; return [m.x + m.hx, m.z + m.hz]; })), feet: rows.map(r => js.map(j => [r[j].x, r[j].z])), bad: rows.map(r => js.map(j => H.isBlocked(r[j].x, r[j].z))) }); });
    return { cuts: S.map(s => s.at), out }; }, { FPS });
  const men = {}; let most = 0; for (const s of shots.out) { const off = sidestep(s.men, s.figs, { dt: 1 / FPS, r: .84 }); s.ids.forEach((id, j) => { const run = off.flatMap(r => r[j].map(v => Math.round(v * 100))); if (run.some(v => v)) { (men[id] ??= []).push([+s.at.toFixed(4), run]); most = Math.max(most, ...run.map(Math.abs)); } }); }
  fs.writeFileSync(out, JSON.stringify({ fps: FPS, cuts: shots.cuts.map(c => +c.toFixed(4)), men }) + '\n'); console.log(`${Object.keys(men).length} men step aside, at most ${most} cm; ${Math.round(fs.statSync(out).size / 1024)} KB: ${out}`);
} finally { await b.close(); await server.close(); }
