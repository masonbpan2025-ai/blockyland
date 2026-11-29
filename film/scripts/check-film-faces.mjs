// Faces that act (film/guides/FACIAL_ACTING.md; src/cinema/cineFaceAct.js auditFaces). The user: "one expression held,
// small features that vanish at film distance, faces that do not follow the story". For every frame of the film (or of
// --from/--to), each actor with an acting face that is on screen in a close-up or medium shot (its face a tenth of the
// frame's height or more, turned to the camera) is checked:
//   FROZEN   no feature has moved a screen pixel on the face for 1.5 s in a close-up, 5 s in a medium shot
//   BLINK    fewer than 0.1 or more than 0.6 blinks a second over 6 s on screen, none for 8 s, or eyes shut too long
//   EMOTION  0.6 s after a beat or a line, the built face is not the emotion the story declared for it
//   GAZE     the eyes are more than 12 degrees off the target the story gave them
//   SMALL    the face changes while an eye is under 14 px wide (at 1080p): nobody can read it, go closer
//   HIDDEN   the face changes while it is turned from the camera
// The film page provides window.pilot.faceReport(opts) (a film with a faceScript: see FACIAL_ACTING.md "How to check").
// A film without one (the painted faces of the older films) is still read, from window.pilot.debug.cast and
// window.pilot.shotList: HELD (one expression for a whole shot of 3 s or more), FROZEN and BLINK (auditPaintedFaces).
// It then exits 2 with what it found: nothing was declared for those faces to be held to, so it cannot say `clean`.
// --query=faces=held adds to the page's query (the skill test holds every face still with it: the check must fail).
// Usage: node film/scripts/heavy.mjs node film/scripts/check-film-faces.mjs <page.html> [--from=s --to=s] [--stats] [--query=a=b]
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import path from 'node:path';
import { clipQuery } from './clipQuery.mjs'; // --clip: set up only the stretch this check sweeps (film/BUILDER_CRITIC.md, speed-up 1)

const args = Object.fromEntries(process.argv.slice(3).map(a => a.replace(/^--/, '')).map(a => { const i = a.indexOf('='); return i < 0 ? [a, true] : [a.slice(0, i), a.slice(i + 1)]; }));
const page_ = process.argv[2];
if (!page_ || page_.startsWith('--')) throw new Error('usage: node film/scripts/check-film-faces.mjs <page.html> [--from=s --to=s] [--stats] [--query=a=b]');
const server = await createServer({ configFile: false, root: path.resolve('.'), cacheDir: 'node_modules/.vite-film-keyframes', optimizeDeps: { entries: [page_], include: ['three'], noDiscovery: true }, logLevel: 'error', server: { host: '127.0.0.1', port: 0, hmr: false, watch: { ignored: ['**/outputs/**'] } } });
let browser, report = null;
try {
  await server.listen();
  browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?${clipQuery()}samples=1&export&cine=off${args.query ? '&' + args.query : ''}`, { waitUntil: 'commit', timeout: 300000 });
  await page.waitForFunction(() => window.pilot?.ready && window.pilot?.renderFrame, null, { timeout: 900000 }).catch(e => { console.error(errors.join('\n')); throw e; });
  const range = { ...(args.from !== undefined ? { from: +args.from } : {}), ...(args.to !== undefined ? { to: +args.to } : {}) };
  report = await page.evaluate(async o => {
    const P = window.pilot;
    if (P.faceReport) return P.faceReport(o);
    const cast = P.debug?.cast ?? P.cast, camera = P.debug?.stage?.camera ?? P.camera;
    if (!cast || !camera) return null;
    const { auditPaintedFaces } = await import('/src/cinema/cineFaceAct.js'), shots = P.shotList?.() ?? [];
    return auditPaintedFaces({ cast, camera, renderFrame: t => P.renderFrame(t), duration: P.duration ?? shots.at(-1)?.end ?? o.to, fps: 24, shotAt: t => shots.findLast(s => t >= s.at)?.at ?? 0, ...o });
  }, range);
  if (errors.length) console.log('page errors:\n' + errors.slice(0, 5).join('\n'));
} finally { await browser?.close(); await server.close(); }
if (!report) { console.log('this film has no window.pilot.faceReport and no window.pilot.debug.cast: give it a faceScript and auditFaces (film/guides/FACIAL_ACTING.md)'); process.exit(2); }
for (const f of report.findings) console.log(`  ${f.t.toFixed(2).padStart(7)} s  ${f.kind.padEnd(8)} ${String(f.actor).padEnd(10)} ${f.text}`);
for (const n of report.notes ?? []) console.log(`  note ${n.t.toFixed(2).padStart(6)} s  ${n.kind.padEnd(8)} ${String(n.actor).padEnd(10)} ${n.text}`);
if (args.stats || report.findings.length) for (const [name, s] of Object.entries(report.stats)) console.log(`  ${name}: ${s.readableSeconds} s in close or medium shots, ${s.blinks} blinks (${s.blinkRate} a second), eye up to ${s.maxEyePx} px wide${s.cheek ? `; lit cheek ${s.cheek} of 255 on screen at its beats (${s.cheekMin}-${s.cheekMax}; the reference's: 112-120)` : ''}`);
if (report.painted) {
  console.log(`painted faces, no faceScript: ${report.findings.length} finding(s) of what could be read (HELD, FROZEN, BLINK); the emotion of each line and where the eyes go are not declared, so they were not checked`);
  process.exitCode = 2;
} else {
  console.log(report.findings.length ? `${report.findings.length} face finding(s)` : 'clean');
  process.exitCode = report.findings.length ? 1 : 0;
}
