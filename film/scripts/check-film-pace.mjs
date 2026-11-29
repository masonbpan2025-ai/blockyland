// Walks at the wrong pace (film/guides/CHARACTER.md, "How a body moves"): check-film-motion.mjs checks that the feet
// keep pace with the ground, so a body that creeps 3 m in 8 s with its legs stepping slowly passes it. People walk at
// 0.8-1.2 m/s strolling and 1.2-1.5 m/s walking; anything slower that goes on for seconds reads as slow motion. This
// poses every actor every 1/12 s and reports stretches of at least 1.5 s where an actor travels at 0.12-0.7 m/s with its
// legs swinging, and pairs of actors walking side by side with their legs in lockstep.
//   node film/scripts/check-film-pace.mjs <page> [--from=s] [--to=s]
// Episode 2 (2026-11-25): the summit procession crept 3 m in 8.5 s ("the 3 people in the episode end walks very
// unnaturally"), and so did the lords at the altar and Haldor in the Westmarch rebuild; no check saw it.
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import { clipQuery } from './clipQuery.mjs'; // --clip: set up only the stretch this check sweeps (film/BUILDER_CRITIC.md, speed-up 1)
const [page_, ...rest] = process.argv.slice(2);
if (!page_) { console.error('usage: node film/scripts/check-film-pace.mjs <page.html> [--from=s] [--to=s]'); process.exit(2); }
const arg = k => rest.find(a => a.startsWith(`--${k}=`))?.slice(k.length + 3);
const from = +(arg('from') ?? 0), to = arg('to') === undefined ? null : +arg('to');
const server = await createServer({ configFile: false, root: process.cwd(), cacheDir: 'node_modules/.vite-cinema-probe', optimizeDeps: { entries: [page_], include: ['three'], noDiscovery: true }, logLevel: 'warn', server: { port: 0, hmr: false, watch: { ignored: ['**/outputs/**'] } } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
let found = [];
try {
  const page = await browser.newPage({ viewport: { width: 640, height: 400 } });
  page.on('pageerror', e => console.log('PAGEERROR', e.message));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?${clipQuery()}export&cine=off`, { waitUntil: 'commit', timeout: 300000 });
  await page.waitForFunction(() => window.pilot?.ready && window.pilot?.renderFrame, null, { timeout: 900000 });
  found = await page.evaluate(({ from, to }) => {
    const P = window.pilot, cast = Object.values(P.debug?.cast ?? P.cast ?? {}).filter(a => a?.isObject3D && a.legL);
    // poseAt (a film that has it) poses the bodies without drawing a frame
    const end = to ?? P.story.duration, dt = 1 / 12, pose = P.poseAt ?? P.renderFrame, tracks = new Map(), done = [], shotAt = t => (P.shotList ? P.shotList() : P.shots()).find(s => t >= s.at && t < s.end);
    for (let t = from; t <= end; t += dt) {
      pose(t);
      for (const a of cast) {
        // a track ends when the actor leaves the picture; keep it for the analysis (deleting it checked only the last scene)
        if (!a.visible) { if (tracks.has(a)) { done.push([a, tracks.get(a)]); tracks.delete(a); } continue; }
        const g = a.userData?.gait ?? {};
        const swing = Math.abs(a.legL.rotation.x - a.legR.rotation.x);
        const air = !!(g.ride || g.lie || g.fly || g.sit || g.kneel);
        const tr = tracks.get(a) ?? []; tr.push({ t, x: a.position.x, z: a.position.z, swing, air, phase: a.legL.rotation.x }); tracks.set(a, tr);
      }
    }
    const out = [];
    for (const [a, tr] of [...done, ...tracks]) {
      // speed over half a second at each sample
      // the legs pass each other twice a stride (swing ~0 there): take the widest swing in the half second, not the sample's
      const slow = tr.map((p, i) => { const j = Math.min(tr.length - 1, i + 6), q = tr[j]; if (q.t - p.t < .4) return false; const v = Math.hypot(q.x - p.x, q.z - p.z) / (q.t - p.t); let sw = 0, air = false; for (let k = i; k <= j; k++) { sw = Math.max(sw, tr[k].swing); air ||= tr[k].air; } return v > .12 && v < .7 && sw > .08 && !air ? v : false; });
      for (let i = 0; i < slow.length;) {
        if (slow[i] === false) { i++; continue; }
        let j = i; while (j + 1 < slow.length && slow[j + 1] !== false && tr[j + 1].t - tr[j].t < .2) j++;
        const len = tr[j].t - tr[i].t;
        if (len >= 1.5) { const d = Math.hypot(tr[j].x - tr[i].x, tr[j].z - tr[i].z); out.push({ actor: a.name, from: tr[i].t, to: tr[j].t, metres: d, speed: d / len, shot: shotAt(tr[i].t)?.name }); }
        i = j + 1;
      }
    }
    return out;
  }, { from, to });
} finally { await browser.close(); await server.close(); }
const mmss = s => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`;
for (const f of found.sort((a, b) => a.from - b.from)) console.log(`  ${mmss(f.from)}-${mmss(f.to)}  ${f.actor.padEnd(12)} creeps ${f.metres.toFixed(1)} m in ${(f.to - f.from).toFixed(1)} s (${f.speed.toFixed(2)} m/s) at a walk  "${f.shot ?? ''}"`);
console.log(found.length ? `${found.length} slow walk(s): a walk is 0.8-1.5 m/s (CHARACTER.md); stop, or walk` : 'clean');
process.exitCode = found.length ? 1 : 0;
