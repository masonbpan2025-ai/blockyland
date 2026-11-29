// No flickering clothes (film/guides/CHARACTER.md "Layers that do not flicker"; src/outfitLayers.js). A garment, a piece
// of armour, a hood or a collar whose face lies flush with the face beneath it (the same way, within 2 mm) takes turns
// with it in the depth buffer and blinks as the body moves (the user, episode 2: "Under layer is not properly covered
// and show up and disappear just as the character moves the body slightly, causing flickering effect").
// For every shot, at its middle, every actor on screen is checked as the film has posed it: each flush pair is reported
// with the actor, the two pieces (their bones) and how far apart they are.
// Usage: node film/scripts/check-film-outfits.mjs <page.html> [--from=s --to=s] [--all] (--all: every pair, not 3 per actor)
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import path from 'node:path';
import { clipQuery } from './clipQuery.mjs'; // --clip: set up only the stretch this check sweeps (film/BUILDER_CRITIC.md, speed-up 1)

const args = Object.fromEntries(process.argv.slice(3).map(a => a.replace(/^--/, '')).map(a => { const i = a.indexOf('='); return i < 0 ? [a, true] : [a.slice(0, i), a.slice(i + 1)]; }));
const page_ = process.argv[2];
if (!page_ || page_.startsWith('--')) throw new Error('usage: node film/scripts/check-film-outfits.mjs <page.html> [--from=s --to=s] [--all]');
const from = args.from !== undefined ? +args.from : 0, to = args.to !== undefined ? +args.to : Infinity;
const server = await createServer({ configFile: false, root: path.resolve('.'), cacheDir: 'node_modules/.vite-film-keyframes', optimizeDeps: { entries: [page_], include: ['three'], noDiscovery: true }, logLevel: 'error', server: { host: '127.0.0.1', port: 0, hmr: false, watch: { ignored: ['**/outputs/**'] } } });
let browser, problems = [];
try {
  await server.listen();
  browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?${clipQuery()}samples=1&export&cine=off`, { waitUntil: 'commit', timeout: 300000 });
  await page.waitForFunction(() => window.pilot?.ready && window.pilot?.renderFrame, null, { timeout: 600000 }).catch(e => { console.error(errors.join('\n')); throw e; });
  problems = await page.evaluate(async ({ from, to, all }) => {
    const { layerConflicts, partName } = await import('/src/outfitLayers.js');
    const P = window.pilot, out = [], cast = Object.values(P.debug?.cast ?? P.cast ?? {}), seen = new Map();
    for (const sh of (P.shotList ? P.shotList() : P.shots())) {
      const t = (sh.at + sh.end) / 2; if (t < from || t > to) continue;
      P.renderFrame(t);
      for (const a of cast) {
        if (!a?.isObject3D || !a.visible) continue;
        for (const k of layerConflicts(a)) {
          const key = a.name + '|' + partName(k.a) + '|' + partName(k.b), n = (seen.get(a.name) ?? 0);
          if (seen.has(key)) continue; seen.set(key, 1);
          if (!all && n >= 3) { seen.set(a.name, n + 1); continue; }
          seen.set(a.name, n + 1);
          out.push({ at: sh.at, shot: sh.name, actor: a.name, a: partName(k.a), b: partName(k.b), gap: k.gap, area: k.area });
        }
      }
    }
    const totals = {}; for (const [k, v] of seen) if (!k.includes('|')) totals[k] = v;
    return { out, totals };
  }, { from, to, all: !!args.all });
  if (errors.length) console.log('page errors:\n' + errors.slice(0, 5).join('\n'));
} finally { await browser?.close(); await server.close(); }
const { out = [], totals = {} } = problems;
for (const p of out) console.log(`  ${p.at.toFixed(1).padStart(6)} s  ${p.actor.padEnd(12)} ${p.a}  /  ${p.b}  (${(p.gap * 1000).toFixed(1)} mm apart, ${(p.area * 1e4).toFixed(0)} cm²)  in "${p.shot}"`);
for (const [actor, n] of Object.entries(totals)) if (n > 3 && !args.all) console.log(`  ${actor}: ${n} flush pairs in all (--all lists them)`);
console.log(out.length ? `${Object.keys(totals).length} actor(s) with flickering layers` : 'clean');
process.exitCode = out.length ? 1 : 0;
