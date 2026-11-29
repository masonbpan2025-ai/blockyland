// Magic in a battle is lit by itself and does what it says (film/guides/MAGIC_VFX.md, section 8). One reading of a
// film page whose effects are src/cinema/cineMagicFx.js's: window.pilot.checkMagic({ frames, pixels }) runs
// cineMagicFx.auditMagicFx over the film's effects, its shots' looks, the draw calls of the middle frame of every shot,
// and (with --pixels) the fire's colours as drawn on its first frames. By kind:
//   no-source            an effect gives light inside a shot whose look does not declare it (cineLook natural: sources)
//   edge-without-source  a shot asks for an edge of light on the outline and declares no source
//   arrow-not-in         a glowing arrow that is not in what it hits (cineArchery.arrowSeat after the arrival)
//   blast-throws-nobody  men inside a blast's reach and nobody thrown
//   thrown-out-of-reach  a man thrown from beyond its reach
//   fire-not-white       a fire whose first 3 frames are not white-yellow (PI 1500-1502: 252, 252, 212)
//   fire-not-yellow      a fire whose billow (frames 5-11) is not saturated yellow (PI 1505-1511: 253, 225, 85)
//   redraws-scene        an effect that draws the scene a second time
//   over-budget          the effects over their draws (cineMagicFx.FX_BUDGET), or a frame over 700
// Usage: node film/scripts/heavy.mjs node film/scripts/check-film-magic.mjs <page.html> [--query=fault=no-source] [--pixels] [--mutants] [--json=out.json]
// --mutants: after the film's own reading, each mutant (MUTANTS below) applied to the effects' data in the same page load, and
// whether the audit names it; the run fails if one goes unnamed.
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import { writeFileSync } from 'node:fs';
import path from 'node:path';
import { clipQuery } from './clipQuery.mjs'; // --clip: set up only the stretch this check sweeps (film/BUILDER_CRITIC.md, speed-up 1)

const page_ = process.argv[2];
if (!page_ || page_.startsWith('--')) throw new Error('usage: node film/scripts/check-film-magic.mjs <page.html> [--query=fault=no-source] [--pixels] [--json=out.json]');
const flag = k => process.argv.find(a => a.startsWith(`--${k}=`))?.slice(k.length + 3) ?? null;
const extra = flag('query'), jsonOut = flag('json'), pixels = process.argv.includes('--pixels'), mutants = process.argv.includes('--mutants');
const MUTANTS = { 'no-source': 'no-source', 'grey-fire': 'fire-not-white', redraw: 'redraws-scene', 'no-throw': 'blast-throws-nobody', 'far-throw': 'thrown-out-of-reach', 'loose-arrow': 'arrow-not-in' };
const server = await createServer({ configFile: false, root: path.resolve('.'), cacheDir: 'node_modules/.vite-film-magic', optimizeDeps: { entries: [page_], include: ['three'], noDiscovery: true }, logLevel: 'error', server: { host: '127.0.0.1', port: 0, hmr: false, watch: { ignored: ['**/outputs/**'] } } });
let browser, found = null, report = null, caught = null;
try {
  await server.listen();
  browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  // (compact=1: the figures drawn as Theater Mode draws them, so over-budget counts what a viewer's frame costs; round 02 counted the
  // pieces of every figure, 170-300 draws each)
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?${clipQuery()}x=1&compact=1${extra ? '&' + extra : ''}`, { waitUntil: 'commit', timeout: 300000 });
  await page.waitForFunction(() => window.pilot?.ready && window.pilot?.renderFrame, null, { timeout: 900000 }).catch(e => { console.error(errors.join('\n')); throw e; });
  if (!(await page.evaluate(() => !!window.pilot.checkMagic))) throw new Error(`${page_} has no window.pilot.checkMagic(): a film whose effects are cineMagicFx.js exposes it (MAGIC_VFX.md section 8)`);
  found = await page.evaluate(async o => window.pilot.checkMagic(o), { frames: true, pixels });
  report = await page.evaluate(() => window.pilot.magicReport?.() ?? null);
  if (mutants) { caught = {}; for (const [fault, kind] of Object.entries(MUTANTS)) { const r = await page.evaluate(async f => window.pilot.checkMagic({ frames: false, fault: f }), fault); caught[fault] = { kind, named: r.filter(f => f.kind === kind).length, all: r.length }; } }
  if (errors.length) console.log('page errors:\n' + errors.join('\n'));
} finally { await browser?.close(); await server.close(); }
if (report) for (const e of report.effects) console.log(`  ${e.kind.padEnd(7)} ${String(e.id).padEnd(22)} at ${e.t?.toFixed?.(2) ?? '-'} s${e.near !== null ? `, ${e.near} near, ${e.throws} thrown` : ''}`);
for (const f of found) console.log(`[${f.kind}] ${f.effect ?? ''}${f.shot ? ` in "${f.shot}"` : ''}${f.t !== undefined && f.t !== null ? ` at ${(+f.t).toFixed(2)} s` : ''}: ${f.detail}`);
console.log(found.length ? `${found.length} finding(s)` : 'clean');
if (caught) { for (const [f, c] of Object.entries(caught)) console.log(`  mutant ${f.padEnd(12)} -> ${c.named ? 'caught' : 'MISSED'}: ${c.named} "${c.kind}" of ${c.all} finding(s)`); if (Object.values(caught).some(c => !c.named)) process.exitCode = 1; }
if (jsonOut) writeFileSync(jsonOut, JSON.stringify({ found, report, caught }, null, 1));
if (found.length) process.exitCode = 1;
