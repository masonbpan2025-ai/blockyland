// Every drum is played, not waved at (film/guides/DRUMMING.md, "Check it"). Reads a film page's own drum check
// (window.pilot.checkDrums: src/cinema/cineDrum.js auditDrumming over the film's drummers, on the frames the film
// draws) and prints what a viewer would name on a paused frame, by kind:
//   off-sound        a stick is not on the skin on the frame of its sound (it lands late, early, or beside the drum)
//   through-skin     a stick's tip is under the skin
//   early-stick      a stick lies on the skin 2 frames before its sound (it did not come down with it)
//   no-rebound       a stick is still on the skin 4 frames after the strike
//   floating-stick   a stick is not in its fist
//   no-whip          the stick takes as long to come down as to go up
//   shoulder-swing   an arm that swings from the shoulder: its elbow and its wrist do not move
//   stiff-body       a drummer whose body does not play the beat
//   in-step          two drummers whose strikes are all at the same instant: copies
//   from-behind      a shot films a drummer's back
// The limits are cineDrum.DRUM_LIMITS. A film with drums and no window.pilot.checkDrums fails: hand its drummers over.
// --before reads the "before" stretch of a skill test instead; it must be named (a check that finds nothing in a
// fault shown on purpose does not see it).
// Usage: node film/scripts/check-film-drums.mjs <page.html> [--before] [--query=...] [--json=out.json]
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import { writeFileSync } from 'node:fs';
import path from 'node:path';
import { clipQuery } from './clipQuery.mjs';

const page_ = process.argv[2];
if (!page_ || page_.startsWith('--')) throw new Error('usage: node film/scripts/check-film-drums.mjs <page.html> [--before] [--query=...] [--json=out.json]');
const flag = k => process.argv.find(a => a.startsWith(`--${k}=`))?.slice(k.length + 3) ?? null;
const extra = flag('query'), jsonOut = flag('json'), before = process.argv.includes('--before');
const server = await createServer({ configFile: false, root: path.resolve('.'), cacheDir: 'node_modules/.vite-film-keyframes', optimizeDeps: { entries: [page_], include: ['three'], noDiscovery: true }, logLevel: 'error', server: { host: '127.0.0.1', port: 0, hmr: false, watch: { ignored: ['**/outputs/**'] } } });
let browser, found = null;
try {
  await server.listen();
  browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?${clipQuery()}samples=1&export&cine=off${extra ? '&' + extra : ''}`, { waitUntil: 'commit', timeout: 300000 });
  await page.waitForFunction(() => window.pilot?.ready && window.pilot?.renderFrame, null, { timeout: 600000 }).catch(e => { console.error(errors.join('\n')); throw e; });
  found = await page.evaluate(async before => (window.pilot.checkDrums ? (await window.pilot.checkDrums({ before })).map(f => ({ ...f })) : null), before);
  if (errors.length) console.log('page errors:\n' + errors.slice(0, 5).join('\n'));
} finally { await browser?.close(); await server.close(); }
if (jsonOut) writeFileSync(jsonOut, JSON.stringify({ page: page_, before, found }, null, 1));
if (!found) { console.log('this film hands over no drummers (window.pilot.checkDrums; src/cinema/cineDrum.js auditDrumming)'); process.exitCode = 1; }
else {
  const kinds = {}; for (const f of found) (kinds[f.kind] ??= []).push(f);
  for (const [kind, list] of Object.entries(kinds)) { console.log(`  ${kind} (${list.length})`); for (const f of list.slice(0, 12)) console.log(`      ${f.t.toFixed(2)} s  ${f.text}`); if (list.length > 12) console.log(`      ... and ${list.length - 12} more`); }
  if (before) { console.log(found.length ? `the "before" is named: ${found.length} finding(s) of ${Object.keys(kinds).length} kind(s)` : 'the "before" shows faults and the check names none'); process.exitCode = found.length ? 0 : 1; }
  else { console.log(found.length ? `${found.length} finding(s) of ${Object.keys(kinds).length} kind(s)` : 'clean'); process.exitCode = found.length ? 1 : 0; }
}
