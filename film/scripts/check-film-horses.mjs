// Horses move and stand like horses (film/guides/HORSE_RIDING.md). The user, episode 2, of the riders before Yan: they
// rode 39 m up in the air on the old towns' invisible roofs, which no check saw.
// For every shot, at 15%, 50% and 85% of it, every horse of the cast on screen, over 0.1 s:
//   floats / sinks  its hooves more than 0.4 m above or below the ground under it (the scene's own blocks)
//   slides          it moves faster than 1.2 m/s with its legs still (no gait: a horse carried along)
//   unseated        a rider over it is more than 0.4 m off its saddle (seatX/seatZ of cineHorse.js)
// A film whose horses are cineRide.js's (it provides window.pilot.checkRiding: cineRide.auditRide on its own mounts) is
// also read on EVERY frame, off the drawn figures, for what a viewer would name on a paused frame:
//   hoof-slide          a hoof that bears weight moves over the ground (more than 3 cm in a frame)
//   floats / sinks      a hoof that bears weight is off the ground (3.5 cm), or any hoof is under it (3 cm)
//   hop                 the two fores, or the two hinds, come down on the same frame: a footfall order that is no gait
//   no-suspension       a gallop stride with fewer than 2 frames with no hoof down (the reference: 4)
//   unseated            the rider's hips over or under the saddle (sitting: 5 cm; rising or standing in the stirrups:
//                       -3 to +20 cm) or 8 cm off its middle
//   through-horse       a knee, a shin or a foot more than 4 cm inside the horse's barrel
//   hands-off           a hand with nothing in it more than 9 cm from the reins
//   loose-rein          a rein that ends in the air (6 cm from any fist and from the knot on the neck)
//   in-step             two riders of a troop within 1.86 horse lengths (4.5 m at round 01's 1.12) at the same moment of the stride for a second and a half
//   bow-through-horse   a bow's limb or the arrow on the string in the horse's neck or head
//   bouncing-aim        an archer whose chest goes up and down with the saddle while the bow is drawn (over 60% of it)
// and, of riders who have come off their horses (the film declares them: auditRide's `fallen`, and `riderUntil` on a mount):
//   up-again            a rider who went down has his chest more than 0.9 m over the ground again: on his feet, or in a saddle
//   dead-stop           a riderless horse that loses a quarter of its speed in 5 frames: it stops in its tracks
//   under-hooves        a hoof of a moving horse within 0.45 m (for a horse of 1.12; a bigger horse's, in proportion) of the chest or the hips of a rider who lies on the ground
// The limits are cineRide.RIDE_LIMITS, each with where it comes from; those that are a horse's own (its speeds, its hooves, a
// troop's spacing) follow each horse's size (horse.size: cineRide.createRideHorse({ size })).
// Usage: node film/scripts/check-film-horses.mjs <page.html> [--from=s --to=s] [--scene=name] [--fault=<name>: the page's ?fault=]
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import path from 'node:path';
import { clipQuery } from './clipQuery.mjs'; // --clip: set up only the stretch this check sweeps (film/BUILDER_CRITIC.md, speed-up 1)

const args = Object.fromEntries(process.argv.slice(3).map(a => a.replace(/^--/, '')).map(a => { const i = a.indexOf('='); return i < 0 ? [a, true] : [a.slice(0, i), a.slice(i + 1)]; }));
const page_ = process.argv[2];
if (!page_ || page_.startsWith('--')) throw new Error('usage: node film/scripts/check-film-horses.mjs <page.html> [--from=s --to=s] [--scene=name]');
const from = args.from !== undefined ? +args.from : 0, to = args.to !== undefined ? +args.to : Infinity;
const server = await createServer({ configFile: false, root: path.resolve('.'), cacheDir: 'node_modules/.vite-film-keyframes', optimizeDeps: { entries: [page_], include: ['three'], noDiscovery: true }, logLevel: 'error', server: { host: '127.0.0.1', port: 0, hmr: false, watch: { ignored: ['**/outputs/**'] } } });
let browser, problems = [];
try {
  await server.listen();
  browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?${clipQuery()}samples=1&export&cine=off${args.fault ? `&fault=${args.fault}` : ''}`, { waitUntil: 'commit', timeout: 300000 });
  await page.waitForFunction(() => window.pilot?.ready && window.pilot?.renderFrame, null, { timeout: 600000 }).catch(e => { console.error(errors.join('\n')); throw e; });
  problems = await page.evaluate(({ from, to, only }) => {
    const P = window.pilot, cast = Object.values(P.debug?.cast ?? P.cast ?? {}), out = [], seen = new Set();
    const S = window.__scenery, st = P.debug?.stage, cam = P.camera;
    const nameOf = id => S?.nameOf ? S.nameOf(id) : String(id);
    const PASS = /AIR|WATER|LAVA|GRASS$|SHORT_GRASS|TALL|FLOWER|FERN|SNOW_LAYER|CARPET|TORCH|LANTERN|RAIL|BUTTON|SIGN|BANNER|FENCE|PLATE|LEAVES|VINE|BUSH|SAPLING|POPPY|DANDELION|TULIP|ORCHID/;
    const horses = cast.filter(a => a.isHorse || /^horse/i.test(a.name)), riders = cast.filter(a => !horses.includes(a));
    const shown = o => { for (; o; o = o.parent) if (o.visible === false) return false; return true; };
    const V = cast[0].position.constructor;
    const groundUnder = (x, y, z, scene) => {
      const vox = S?.voxelAt ? (X, Y, Z) => S.voxelAt(X, Y, Z, scene) : st?.world ? (X, Y, Z) => st.world.getVoxel(X, Y, Z) : null; if (!vox) return null;
      for (let Y = Math.floor(y) + 2; Y >= Math.floor(y) - 5; Y--) { const id = vox(Math.floor(x), Y, Math.floor(z)); if (id && !PASS.test(nameOf(id))) return Y + 1; }
      return null;
    };
    const legs = h => (h.legs ?? h.model?.legs ?? []).map(l => l.rotation.x);
    for (const sh of P.shotList ? P.shotList() : P.shots()) {
      if (only && sh.scene !== only) continue;
      for (const f of [.15, .5, .85]) {
        const t = sh.at + (sh.end - sh.at) * f; if (t < from || t > to) continue;
        P.renderFrame(t);
        const now = horses.filter(h => shown(h)).map(h => ({ h, p: h.getWorldPosition(new V()), l: legs(h), seat: [h.userData.seatX, h.userData.seatZ] }));   // (the seat read with the riders, on the same frame: a horse at 19 m/s is 1.9 m on 0.1 s later)
        const rid = riders.filter(r => shown(r)).map(r => ({ r, p: r.getWorldPosition(new V()), mount: r.userData.mount, off: !!(r.userData.onoff || r.userData.afoot) })), seats = rid.some(x => x.mount !== undefined);   // (seats: the film says who sits which horse, cineRide's userData.mount)
        P.renderFrame(t + .1);
        for (const { h, p, l, seat } of now) {
          const p1 = h.getWorldPosition(new V()), speed = Math.hypot(p1.x - p.x, p1.z - p.z) / .1, l1 = legs(h);
          const moved = l.reduce((s, v, i) => s + Math.abs((l1[i] ?? v) - v), 0);
          const key = k => `${h.name}|${k}|${sh.name}`;
          const g = groundUnder(p.x, p.y, p.z, sh.scene);
          if (g != null && Math.abs(p.y - g) > .4 && !seen.has(key('ground'))) { seen.add(key('ground')); out.push({ t, shot: sh.name, who: h.name, kind: p.y > g ? 'floats' : 'sinks', msg: `${Math.abs(p.y - g).toFixed(1)} m ${p.y > g ? 'above' : 'below'} the ground at ${p.x.toFixed(1)}, ${p.z.toFixed(1)}` }); }
          if (speed > 1.2 && l.length && moved < .04 && !seen.has(key('slide'))) { seen.add(key('slide')); out.push({ t, shot: sh.name, who: h.name, kind: 'slides', msg: `moves ${speed.toFixed(1)} m/s with its legs still` }); }
          const [sx, sz] = seat;
          if (sx != null) for (const { r, p: rp, mount, off: getting } of rid) {
            if (seats && (getting || !mount || (mount !== h && mount.name !== h.name))) continue;   // (not on this horse now: thrown, getting on or off, on foot)
            const k = Math.max(1, (h.size ?? 1.12) / 1.12), over = !r.userData.airborne && !r.userData.mounting && Math.hypot(rp.x - p.x, rp.z - p.z) < 1.2 * k && rp.y > p.y + .6 && rp.y < p.y + 2.6 * k;   // (k: a bigger horse's saddle is higher) // not one thrown or leaping from the saddle
            const off = Math.hypot(rp.x - sx, rp.z - sz);
            if (over && off > .4 && !seen.has(key('seat' + r.name))) { seen.add(key('seat' + r.name)); out.push({ t, shot: sh.name, who: h.name, kind: 'unseated', msg: `${r.name} sits ${off.toFixed(2)} m off its saddle` }); }
          }
        }
      }
    }
    return out;
  }, { from, to, only: args.scene ?? null });
  // the riding itself, every frame (films on cineRide.js)
  const riding = await page.evaluate(async ({ from, to }) => {
    const P = window.pilot; if (!P.checkRiding) return null;
    const found = await P.checkRiding({ ...(from > 0 ? { from } : {}), ...(Number.isFinite(to) ? { to } : {}) }), shots = P.shotList ? P.shotList() : [];
    return found.map(f => ({ t: f.t, to: f.to, n: f.n, who: f.who, kind: f.kind, msg: f.text + (f.n > 1 ? ` (${f.n} frames, to ${f.to.toFixed(2)} s)` : ''), shot: shots.findLast(s => f.t >= s.at - 1e-6)?.name ?? '' }));
  }, { from, to: Number.isFinite(to) ? to : null });
  if (riding) { console.log(`riding read on every frame: ${riding.length} finding(s)`); problems.push(...riding); } else console.log('(this film does not provide pilot.checkRiding: only the three older readings were made)');
  if (errors.length) console.log('page errors:\n' + errors.slice(0, 5).join('\n'));
} finally { await browser?.close(); await server.close(); }
for (const p of problems) console.log(`  ${p.t.toFixed(p.n ? 2 : 1).padStart(6)} s  ${p.who.padEnd(14)} ${p.kind.padEnd(9)} ${p.msg}  in "${p.shot}"`);
console.log(problems.length ? `${problems.length} horse problem(s)` : 'clean');
process.exitCode = problems.length ? 1 : 0;
