// Every arrow is shot, not thrown (film/guides/ARCHERY.md, "Check it"). Three readings of a film page:
//  1. the film's own archery checker (window.pilot.checkArchery: src/cinema/cineStory.js archeryChecker over the film's
//     declared ARROW_SHOTS) and what it reports per arrow: out of the string before the release, the target not seen in
//     the second before it, the string hand not at the anchor or the arrow not on the target at the release, a flight
//     faster or slower than a bow sends an arrow, an impact off its cue. A film that shoots arrows and declares none
//     fails: every aimed shot must be declared.
//  2. every archer army's bow (window.__armyTemplates) is carried so it stands upright when the bow arm is raised to aim.
//  3. (2026-11-26, the archery skill's round 01) what a viewer would name on a paused frame, for a film whose archers are
//     cineArchery.js archers (window.pilot.checkArcheryForm: cineArchery.auditArchery over the film's declared shots),
//     by kind:
//       off-string          the arrow's tail is off the string's corner while it is nocked
//       off-hand            the arrow does not lie on the bow hand before the release
//       string-off-fingers  the string's corner is not at the string hand while it is being drawn
//       slack-string        at the full draw the string is still straight
//       bent-bow-arm        the bow arm's elbow is bent at the full draw
//       no-anchor           the string hand never comes back beside the jaw
//       loose-elbow         the drawing arm is not folded with its elbow behind the hand and no lower than it
//       no-follow-through   the string hand does not fly back after the release
//       bow-arm-drops       the bow arm does not stay out after the release
//       early-arrow         the arrow is off the string before its release frame
//       never-leaves        the arrow is still on the string on the frame after the release
//       slow-arrow          the arrow flies slower (or faster) than a bow sends one
//       in-unison           a rank that draws or looses as one man
//       vanished-arrow      the arrow is gone, or somewhere else, after it arrived
//       no-answer           the struck body does not move on the hit
//     The limits are cineArchery.ARCHERY_LIMITS, each from the reference or from the body. A film without
//     checkArcheryForm is read as before (readings 1 and 2 only), and is told so.
// Usage: node film/scripts/check-film-archery.mjs <page.html> [--query=fault=early] [--json=out.json]
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import { writeFileSync } from 'node:fs';
import path from 'node:path';
import { clipQuery } from './clipQuery.mjs'; // --clip: set up only the stretch this check sweeps (film/BUILDER_CRITIC.md, speed-up 1)

const page_ = process.argv[2];
if (!page_ || page_.startsWith('--')) throw new Error('usage: node film/scripts/check-film-archery.mjs <page.html> [--query=fault=early] [--json=out.json]');
const flag = k => process.argv.find(a => a.startsWith(`--${k}=`))?.slice(k.length + 3) ?? null;
const extra = flag('query'), jsonOut = flag('json');
const server = await createServer({ configFile: false, root: path.resolve('.'), cacheDir: 'node_modules/.vite-film-keyframes', optimizeDeps: { entries: [page_], include: ['three'], noDiscovery: true }, logLevel: 'error', server: { host: '127.0.0.1', port: 0, hmr: false, watch: { ignored: ['**/outputs/**'] } } });
let browser, res = null, crowd = [], form = null;
try {
  await server.listen();
  browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?${clipQuery()}samples=1&export&cine=off${extra ? '&' + extra : ''}`, { waitUntil: 'commit', timeout: 300000 });
  await page.waitForFunction(() => window.pilot?.ready && window.pilot?.renderFrame, null, { timeout: 600000 }).catch(e => { console.error(errors.join('\n')); throw e; });
  res = await page.evaluate(async () => (window.pilot.checkArchery ? await window.pilot.checkArchery() : null));
  // the archer armies' bows (window.__armyTemplates): with the arm hanging the limbs lie level (across the forearm), so
  // with the bow arm raised at the target they stand upright; limbs along the forearm point at the enemy like a stick
  crowd = await page.evaluate(() => (window.__armyTemplates ?? []).filter(e => e.fig.props?.bow).map(e => {
    const b = e.fig.props.bow; e.fig.updateMatrixWorld(true);
    const V = b.position.constructor, inv = e.fig.matrixWorld.clone().invert();
    const a = b.localToWorld(new V(0, .5, 0)).applyMatrix4(inv), c = b.localToWorld(new V(0, -.5, 0)).applyMatrix4(inv), dir = a.sub(c).normalize();
    return { name: e.fig.name || 'archers', up: Math.abs(dir.y) };
  }));
  form = await page.evaluate(async () => (window.pilot.checkArcheryForm ? (await window.pilot.checkArcheryForm()).map(f => ({ ...f })) : null));
  if (errors.length) console.log('page errors:\n' + errors.slice(0, 5).join('\n'));
} finally { await browser?.close(); await server.close(); }
const badCrowd = crowd.filter(c => c.up > .5);
for (const c of badCrowd) console.log(`  ${c.name} army: its bow's limbs run along the forearm (${c.up.toFixed(2)} of them upright with the arm down): raised to aim, the bow points at the enemy like a stick`);
if (jsonOut) writeFileSync(jsonOut, JSON.stringify({ page: page_, query: extra, arrows: res, crowd, form }, null, 1));
if (!res) { console.log('this film declares no arrow shots (window.pilot.checkArchery): declare every aimed shot'); process.exitCode = 1; }
else {
  for (const r of res) console.log(`  ${r.label.padEnd(32)} release ${r.release.toFixed(2)} s, ${r.flight.toFixed(2)} s for ${r.distance.toFixed(1)} m${r.problems.length ? '\n      ' + r.problems.join('\n      ') : '  ok'}`);
  const bad = res.filter(r => r.problems.length).length;
  console.log(`${crowd.length} archer armies checked`);
  // what a viewer would name on a paused frame
  let formBad = 0;
  if (form) {
    const kinds = {}; for (const f of form) (kinds[f.kind] ??= []).push(f);
    for (const [kind, list] of Object.entries(kinds)) { console.log(`  ${kind} (${list.length})`); for (const f of list.slice(0, 12)) console.log(`      ${f.who} at ${f.t.toFixed(2)} s: ${f.text}`); if (list.length > 12) console.log(`      ... and ${list.length - 12} more`); }
    formBad = form.length;
    console.log(`${res.length} shot(s) read on the paused frame: ${form.length ? `${form.length} finding(s) of ${Object.keys(kinds).length} kind(s)` : 'nothing to name'}`);
  } else console.log('(this film does not hand over its archers for the paused-frame reading: window.pilot.checkArcheryForm, src/cinema/cineArchery.js auditArchery)');
  console.log(bad + badCrowd.length + formBad ? `${bad} of ${res.length} arrow(s), ${badCrowd.length} archer army(ies) and ${formBad} paused-frame finding(s) with problems` : 'clean');
  process.exitCode = bad + badCrowd.length + formBad ? 1 : 0;
}
