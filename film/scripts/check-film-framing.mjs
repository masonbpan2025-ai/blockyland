// How the speakers sit in the frame (src/cinema/cineFraming.js; CAMERA_SHOTS.md, FACIAL_ACTING.md): for every line a
// character speaks, at three moments of it, the speaker's head is checked in the shot on screen then:
//   CUT   the top of the head (a crown, a hat, a helm included) runs past the top of the frame, in a shot close enough
//         for the head to read (a crown or a witch's hat cut off: episode 2's critics, rounds 1-3)
//   BACK  the back of the head is to the lens for the whole line (a speaker filmed from behind: "the back of his white
//         head dead-centre")
// and, for any figure whose head fills a tenth of the frame or more, a head cut by the top edge in the middle of any shot.
//   node film/scripts/check-film-framing.mjs <page> [--from=s] [--to=s] [--top=.89]
// The film exposes window.pilot.framing(t) (episode 2 does). A line spoken from off screen is not a fault here.
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import { clipQuery } from './clipQuery.mjs'; // --clip: set up only the stretch this check sweeps (film/BUILDER_CRITIC.md, speed-up 1)
const [page_, ...rest] = process.argv.slice(2);
if (!page_) { console.error('usage: node film/scripts/check-film-framing.mjs <page.html> [--from=s] [--to=s] [--top=.89]'); process.exit(2); }
const arg = (k, d) => rest.find(a => a.startsWith(`--${k}=`))?.slice(k.length + 3) ?? d;
const from = +arg('from', 0), to = arg('to') === undefined ? Infinity : +arg('to'), topEdge = +arg('top', .89); // the letterbox bar: 38 px of 720
const server = await createServer({ configFile: false, root: process.cwd(), cacheDir: 'node_modules/.vite-cinema-probe', optimizeDeps: { entries: [page_], include: ['three'], noDiscovery: true }, logLevel: 'warn', server: { port: 0, hmr: false, watch: { ignored: ['**/outputs/**'] } } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
let found = [];
try {
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
  page.on('pageerror', e => console.log('PAGEERROR', e.message));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?${clipQuery()}export&cine=off`, { waitUntil: 'commit', timeout: 300000 });
  await page.waitForFunction(() => window.pilot?.ready && window.pilot?.renderFrame, null, { timeout: 900000 });
  if (!(await page.evaluate(() => typeof window.pilot.framing === 'function'))) { console.log('this film does not expose pilot.framing (src/cinema/cineFraming.js)'); process.exit(2); }
  found = await page.evaluate(({ from, to, topEdge }) => {
    const P = window.pilot, story = P.story, shots = P.shots(), out = [];
    const shotAt = t => shots.findLast(s => s.at <= t)?.name ?? '?';
    const cut = f => f.inFrame && f.height >= .08 && f.top > topEdge && f.bottom < topEdge;
    // the speakers
    for (const l of story.lines) {
      if (!l.face || l.start < from || l.start > to) continue;
      const len = l.duration ?? l.est ?? 2, times = [l.start + .4, l.start + len / 2, l.start + len - .3];
      const seen = times.map(t => ({ t, f: P.framing(t).find(f => f.name === l.face) }));
      const onScreen = seen.filter(s => s.f?.inFrame);
      if (!onScreen.length) continue;
      if (onScreen.every(s => s.f.facing < -.35)) out.push({ kind: 'BACK', t: onScreen[0].t, who: l.face, line: l.id, shot: shotAt(onScreen[0].t), v: onScreen.map(s => s.f.facing.toFixed(2)).join(' ') });
      for (const s of onScreen) if (cut(s.f)) { out.push({ kind: 'CUT', t: s.t, who: l.face, line: l.id, shot: shotAt(s.t), v: `top ${s.f.top.toFixed(2)}, head ${(s.f.height * 100).toFixed(0)}% of the frame` }); break; }
    }
    // anyone's big head cut by the top, in the middle of each shot
    for (let i = 0; i < shots.length; i++) {
      const sh = shots[i], end = shots[i + 1]?.at ?? story.duration, t = (sh.at + end) / 2;
      if (t < from || t > to || end - sh.at < .4) continue;
      for (const f of P.framing(t)) if (cut(f) && f.height >= .1 && !out.some(o => o.kind === 'CUT' && o.shot === sh.name && o.who === f.name))
        out.push({ kind: 'CUT', t, who: f.name, line: '', shot: sh.name, v: `top ${f.top.toFixed(2)}, head ${(f.height * 100).toFixed(0)}% of the frame` });
    }
    return out.sort((a, b) => a.t - b.t);
  }, { from, to, topEdge });
} finally { await browser.close(); await server.close(); }
const mmss = s => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`;
for (const f of found) console.log(`  ${mmss(f.t)}  ${f.kind.padEnd(4)} ${f.who.padEnd(10)} "${f.shot}"${f.line ? ` (${f.line})` : ''}: ${f.v}`);
console.log(found.length ? `${found.length} framing fault(s): CUT, a head cut by the top of the frame; BACK, a speaker's back to the lens for the whole line` : 'clean');
process.exitCode = found.length ? 1 : 0;
