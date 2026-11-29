// The surfaces of a film's figures, held to the reference's numbers (film/guides/CHARACTER_SURFACE.md;
// src/cinema/cineFigureSurface.js, cineFigureSurfaceMetrics.js). Each shot is drawn with the cinematic renderer at two
// moments, and every figure large enough in the frame (its head 40 pixels wide or more) is measured kind by kind:
//   noise       a skin, a cloth or a hair (250 flat pixels of it or more in view) with more than 9 flat pixels to a head's width (the reference
//               paints 8 and reads 2.5-8.5), or with over 25% of it in no flat pixel at all (speckle; reference 2-19%)
//   flat        flat pixels of one surface that differ less than 17% apart (reference 26-49%), or a skin on which a
//               line across a head's width crosses under 3.5 steps of 8% or more (reference 5.3-8.1): one tone, plastic.
//               Counted when both moments of the shot read it (the reading moves by 0.03-0.05 as a head turns)
//   black       the darkest 5% of a cloth, a hair or a metal under 0.04 (reference 0.046-0.13)
//   steel-warm  steel whose blue is under 1.1 of its red (reference 1.22 by day), or whose lit fifth is under 1.05
//               (reference 1.13-2.03): beige or mauve, not steel
//   card        a metal whose middle tone is over 0.45 with its brightest 1% under 1.6 times it (reference: 0.25-0.36
//               and 2.3-3.2): a lit plane as one flat cream card and no glint
//   glow        a trim meant to glow that is under 0.55 bright and under 1.6 times the surface round it, or has lost
//               its colour (saturation under 0.5; reference 0.72-0.98). Every trim in view is judged
//   army        a crowd on screen that was not made by createSurfacedArmy, or whose template was not surfaced
//   (printed, not judged: the share of a figure that stands off the ground just outside it; it has no signal)
// and, from the figure's own meshes and paint (no picture needed; an army's template soldier is read the same way):
//   noise       a painted face finer than the figure's pixel (1/16 block: 8 across a head)
//   paint       a piece of clothing or armour under 6% of its body part's width off the body (reference 6-12.5%)
//   bulk        one over 26% off it
//   square      a piece of armour with no cut edge to catch the light
//   black       a painted tone under 0.075
//   steel-warm  steel painted with its blue under 1.08 of its red
//   card        metal left polished (metalness over 0.7 or roughness under 0.3)
// Meshes that are not drawn and things held in a hand or carried on an arm (a sword, a shield) are not judged.
// A cast-kit figure's own metal pieces, after surfaceFigure, are too thin or too bulky by the series' design: printed as notes, not counted.
// The limits are in SURFACE_LIMITS and AUDIT_LIMITS, each beside the reference's reading.
//   node film/scripts/heavy.mjs node film/scripts/check-film-surface.mjs <page.html> [--from=s --to=s] [--samples=8] [--json=out.json] [--stills=dir] [--query=a=b] [--all]
//   node film/scripts/check-film-surface.mjs --reference[=rects.json]      the reference's own frames, judged the same way (no page; ffmpeg)
// --query adds to the page's query: --query=surface=plain draws the character-surface test with the cast kit's figures,
// which is how the check is shown to fault what the skill is about. A shot with surfaceCheck: false (a "before") is
// measured and printed but not counted, unless --all. The page provides window.pilot.surfaceProbe(t)
// (cineFigureSurface.js createSurfaceProbe), pilot.shotList() and, for armies, pilot.surfaceTemplates().
// Says `clean` when every counted figure holds up.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { texelStats, toneStats, highlightStats, glowStats, judgeSurface, standOff, offShare } from '../../src/cinema/cineFigureSurfaceMetrics.js';
import { clipQuery } from './clipQuery.mjs'; // --clip: set up only the stretch this check sweeps (film/BUILDER_CRITIC.md, speed-up 1)

const argv = process.argv.slice(2);
const args = Object.fromEntries(argv.filter(a => a.startsWith('--')).map(a => a.replace(/^--/, '')).map(a => { const i = a.indexOf('='); return i < 0 ? [a, true] : [a.slice(0, i), a.slice(i + 1)]; }));
const page_ = argv.find(a => !a.startsWith('--'));
const f2 = (v, n = 2, w = 5) => v == null || Number.isNaN(v) ? '-'.padStart(w) : (+v).toFixed(n).padStart(w);
const KINDS = ['skin', 'cloth', 'hair', 'leather', 'steel', 'gold'];

function printRow(label, r) {
  console.log(`  ${label}`);
  for (const k of KINDS) if (r[k]) console.log(`      ${k.padEnd(8)} ${String(r[k].tiles).padStart(5)} tiles  ${f2(r[k].texelsAcross, 1)} to a head  step ${f2(r[k].step)}, ${f2(r[k].stepsToHead, 1)} steps to a head  speckle ${f2(r[k].speckle)}  darkest 5% ${f2(r[k].p05, 3, 6)}  mean ${f2(r[k].mean)} ${r[k].hex ?? ''}`);
  if (r.steelTone) console.log(`      steel    ${r.steelTone.hex}  lit ${hex(r.steelTone.lit)} (blue/red ${f2(r.steelTone.lit[2] / Math.max(1, r.steelTone.lit[0]))})  shade ${hex(r.steelTone.shade)}  blue/red ${f2(r.steelTone.blueOverRed)}  warm ${f2(r.steelTone.warm)} cool ${f2(r.steelTone.cool)}  middle ${f2(r.highlight?.body)}  glint x${f2(r.highlight?.glintGain)} on ${f2(r.highlight?.hotShare)}`);
  for (const g of r.glows ?? (r.glow ? [r.glow] : [])) console.log(`      glow     ${g.name ?? ''}: core ${f2(g.core)}  x${f2(g.gain)} its surface  saturation ${f2(g.saturation)}  halo ${f2(g.halo)}`);
  if (r.figure && r.ground) { const s = standOff(r.figure, r.ground); console.log(`      on its ground (printed, not judged): ${r.off != null ? Math.round(r.off * 100) + '% of it stands off; ' : ''}figure ${r.figure.hex}  ground ${r.ground.hex}  dE ${f2(s.dE, 1)}  brightness ${f2(s.luma)} apart`); }
  if (r.audit) { const a = r.audit, th = a.pieces.map(p => p.thickness); console.log(`      built: ${a.pieces.length} pieces ${th.length ? `${(Math.min(...th) * 100).toFixed(0)}-${(Math.max(...th) * 100).toFixed(0)}% proud` : ''}, ${a.pieces.filter(p => p.bevel > 0).length} bevelled, ${a.glows} glowing; finest paint 1/${a.paints.length ? Math.round(1 / Math.min(...a.paints.map(p => p.finest))) : '-'} block; darkest paint ${a.darkest}; steel paint blue/red ${a.steelBlueOverRed ?? '-'}${a.polished ? `; polished metal: ${a.polished.name}` : ''}`); }
}
const hex = c => '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');

// ------------------------------------------------------------------ the reference's own frames
if (args.reference) {
  const file = args.reference === true ? 'film/guides/tests/CHARACTER_SURFACE/reference-rects.json' : args.reference;
  const spec = JSON.parse(readFileSync(file, 'utf8')); let problems = 0;
  for (const [label, e] of Object.entries(spec)) {
    if (label.startsWith('_')) continue;
    const src = path.resolve(path.dirname(file), e.src).replace(/\\/g, '/'), at = e.t != null ? ['-ss', String(e.t)] : [];
    const [w, h] = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', src]).toString().trim().split(',').map(Number);
    const px = execFileSync('ffmpeg', ['-v', 'error', ...at, '-i', src, '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { maxBuffer: 1 << 28 });
    const R = r => ({ channels: 3, rect: { x: r[0], y: r[1], w: r[2], h: r[3] } }), m = {};
    for (const [name, r] of Object.entries(e.rects)) {
      if (KINDS.includes(name)) { const tx = texelStats(px, w, h, R(r)), tn = toneStats(px, w, h, R(r)); m[name] = { ...tx, texelsAcross: tx.tileW ? +(e.headPx / tx.tileW).toFixed(1) : null, stepsToHead: +(tx.stepDensity * e.headPx).toFixed(2), p05: tn.p05, mean: tn.mean, hex: tn.hex, n: tn.n }; if (name === 'steel') { m.steelTone = tn; m.highlight = highlightStats(px, w, h, R(r)); } }
      else if (name === 'glow') m.glow = glowStats(px, w, h, R(r));
      else if (name === 'figure' || name === 'ground') m[name] = toneStats(px, w, h, R(r));
    }
    if (e.rects.figure && m.ground) m.off = offShare(px, w, h, { ...R(e.rects.figure), step: 2 }, m.ground);
    const found = judgeSurface(m);
    printRow(`${label}  (${e.note ?? ''})`, m);
    for (const p of found) { console.log(`      PROBLEM ${p.kind}: ${p.problem}`); problems++; }
  }
  console.log(problems ? `${problems} problem(s): the reference's own frames do not pass, so a limit is wrong` : 'clean: the reference’s frames pass every limit');
  process.exit(problems ? 1 : 0);
}

// ------------------------------------------------------------------ a film page
if (!page_) throw new Error('usage: node film/scripts/check-film-surface.mjs <page.html> [--from=s --to=s] [--samples=8] [--json=file] [--stills=dir] [--query=a=b] [--all]   |   --reference[=rects.json]');
const { chromium } = await import('@playwright/test');
const { createServer } = await import('vite');
const from = args.from !== undefined ? +args.from : 0, to = args.to !== undefined ? +args.to : Infinity, samples = +(args.samples ?? 8);
const server = await createServer({ configFile: false, root: path.resolve('.'), cacheDir: 'node_modules/.vite-cinema-probe', optimizeDeps: { entries: [page_], include: ['three'], noDiscovery: true }, logLevel: 'error', server: { host: '127.0.0.1', port: 0, hmr: false, watch: { ignored: ['**/outputs/**'] } } });
let browser, rows = [], templates = [], crowdSeen = 0;
try {
  await server.listen();
  browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1360, height: 960 } });
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?${clipQuery()}export&samples=${samples}${args.query ? '&' + args.query : ''}`, { waitUntil: 'commit', timeout: 300000 });
  await page.waitForFunction(() => window.pilot?.ready && window.pilot?.renderFrame, null, { timeout: 600000 }).catch(e => { console.error(errors.join('\n')); throw e; });
  if (!(await page.evaluate(() => !!window.pilot.surfaceProbe))) throw new Error(`${page_} has no window.pilot.surfaceProbe(t): add createSurfaceProbe from src/cinema/cineFigureSurface.js`);
  const shots = await page.evaluate(() => (window.pilot.shotList ? window.pilot.shotList() : window.pilot.shots()));
  if (args.stills) mkdirSync(args.stills, { recursive: true });
  for (const sh of shots) {
    const a = Math.max(from, sh.at), b = Math.min(to, sh.end); if (b <= a) continue;
    for (const k of [.3, .75]) {
      const t = +(a + (b - a) * k).toFixed(2);
      const figs = await page.evaluate(t => window.pilot.surfaceProbe(t), t);
      rows.push({ shot: sh.name, at: sh.at, t, counted: !!args.all || sh.surfaceCheck !== false, figs });
      if (args.stills) writeFileSync(path.join(args.stills, `t${String(t).replace('.', '_')}.png`), Buffer.from(await page.evaluate(t => window.pilot.poster(t), t), 'base64'));
    }
  }
  templates = await page.evaluate(() => window.pilot.surfaceTemplates?.() ?? []);
  crowdSeen = await page.evaluate(() => (window.pilot.crowd?.() ?? []).length);
  if (errors.length) console.log('page errors:\n' + errors.slice(0, 5).join('\n'));
} finally { await browser?.close(); await server.close(); }

let problems = 0, judged = 0, crowdRows = 0, notes = 0; const seen = new Set(), tplSeen = new Set();
// 'flat' is judged over the two moments of a shot: the reading (the median step between flat pixels that differ) moves by
// 0.03-0.05 from one moment to the next as a head turns (round 02: one face 0.16 and 0.20, another 0.17 and 0.19, on a
// limit of 0.17), and in round 01 the verdict flipped between runs. A surface is flat when it reads flat at both.
const flatAt = new Map();
for (const r of rows) for (const f of r.figs) for (const p of f.problems ?? []) if (p.kind === 'flat') { const k = `${r.at}|${f.name}|${p.problem.split(':')[0]}`; flatAt.set(k, (flatAt.get(k) ?? 0) + 1); }
const moments = new Map(); for (const r of rows) moments.set(r.at, (moments.get(r.at) ?? 0) + 1);
for (const r of rows) {
  console.log(`${r.t.toFixed(2).padStart(6)} s  ${r.shot}${r.counted ? '' : '   (not counted: the shot says surfaceCheck: false)'}${r.figs.length ? '' : '   (no figure large enough to judge by its pixels)'}`);
  for (const f of r.figs) {
    if (f.crowd) { // a crowd of copies: its templates stand for its soldiers (cineFigureSurface.js createSurfacedArmy)
      crowdRows++;
      console.log(`  a crowd: ${f.crowd.parts} instanced parts${f.crowd.unsurfaced ? `, ${f.crowd.unsurfaced} of them not made by createSurfacedArmy` : ''}; ${f.crowd.templates.length} template(s): ${f.crowd.templates.map(t => `${t.name} x ${t.copies}${t.surfaced ? '' : ' (NOT surfaced)'}`).join(', ') || 'none'}`);
      for (const tpl of f.crowd.templates) if (!tplSeen.has(tpl.name)) { tplSeen.add(tpl.name); printRow(`an army's soldier: ${tpl.name} x ${tpl.copies}`, { audit: tpl.audit }); }
      for (const p of f.problems ?? []) { const key = `crowd|${p.problem}`; console.log(`      ${r.counted && !seen.has(key) ? 'PROBLEM' : r.counted ? '(said above)' : '(not counted)'} ${p.kind}: ${p.problem}`); if (r.counted && !seen.has(key)) { problems++; seen.add(key); } }
      continue;
    }
    printRow(`${f.name}  (head ${f.headPx} px)${f.bystander ? '   (not the shot’s subject: it may be out of focus; judged by its build)' : ''}`, f); judged++;
    for (const p of f.problems ?? []) {
      if (p.kind === 'flat' && moments.get(r.at) > 1 && flatAt.get(`${r.at}|${f.name}|${p.problem.split(':')[0]}`) < moments.get(r.at)) { console.log(`      (at this moment only, not at the shot's other one: not counted) flat: ${p.problem}`); continue; }
      if (p.kind === 'kit') { console.log(`      note (the cast kit's own piece; the one call does not resize it; not counted): ${p.problem}`); notes++; continue; }
      const key = `${f.name}|${p.kind}|${p.problem.split(':')[0]}`, again = seen.has(key) && !/\d/.test(p.problem.split(':')[0]);
      console.log(`      ${r.counted ? 'PROBLEM' : '(not counted)'} ${p.kind}: ${p.problem}`);
      if (r.counted) { problems++; seen.add(key); }
    }
  }
}
// a page whose crowd the probe could not see as one (not instanced over an atlas) and that hands over no template
if (crowdSeen && !crowdRows && !templates.length) { console.log(`WARNING army: the page draws a crowd (${crowdSeen} figures at the last frame) and no template of it was judged: build it with createSurfacedArmy, or provide pilot.surfaceTemplates()`); problems++; }
for (const tpl of templates) {
  if (tplSeen.has(tpl.name)) continue;
  console.log(`  an army's soldier: ${tpl.name} x ${tpl.copies}`); printRow(`${tpl.name}`, { audit: tpl.audit });
  for (const p of tpl.problems ?? []) { console.log(`      PROBLEM ${p.kind}: ${p.problem}`); problems++; }
}
if (args.json) writeFileSync(args.json, JSON.stringify({ rows, templates }, null, 1));
if (notes) console.log(`${notes} note(s) on the cast kit's own pieces (their size is the series' design: printed above, not counted)`);
console.log(problems ? `${problems} problem(s) in the figures' surfaces (${judged} figure readings)` : judged ? `clean: ${judged} figure readings, every surface a clean mosaic on the figure's pixel, steel blue-grey with a glint, trims that glow, nothing black, pieces with thickness and cut edges` : 'nothing judged: no figure with a head 40 pixels wide in any counted shot');
process.exit(problems ? 1 : 0);
