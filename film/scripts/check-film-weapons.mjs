// Only three ways to fight in a battle: the horse, the bow, the sword (an axe fought like one). No spear, lance, pike,
// halberd or trident in any fighter's hand (a witch's or an old man's staff is not a weapon) (film/guides/WAR_ANIMATION.md "Three ways to fight, and no other
// weapons"; the user, episode 2: "don't use spear at all ... the soldiers with spear looks super stiff").
// One spear is not a finding: a RIDER's, made by the cavalry spear kit (src/cinema/cineSpear.js createSpear marks the
// prop: userData.cavalrySpear) and held by a man who is in a saddle on that frame (his mount shown, his hips on it:
// the kit's mountedSpear, written out below because this runs in the page). That is the horse-riding skill's spear
// fight (film/guides/HORSE_RIDING.md, "Cavalry spear fights"; its test is act IX of skilltest-horse-riding.html), allowed
// in a film since the user approved that test on 2026-12-22 ("the new spear fighting scenes in HORSE_RIDING skill is
// good"). A second one is a DUEL's, on foot: the spear-fight skill (film/guides/SPEAR_FIGHT.md; the user, 2026-12-22: "SPEAR_FIGHT
// skill is good ... Set the skill as usable"), one spear against a sword, made by splitSpear
// (src/cinema/cineSpearFightOpusKit.js marks its head: userData.duelSpear). Any number of
// them passes, and so does an army built with spears: later that day the user allowed "SPEAR_FIGHT in armies with spears on
// foot", under the five-in-focus rule and the turning camera (check-film-crowdcam.mjs). Every other spear, lance or
// polearm in an actor's hand, a cavalry spear in the hand of a man on foot, and an army with lances, pikes or halberds
// are findings as before.
// For every shot, at 15%, 50% and 85% of it:
//   actor   an actor on screen carries a visible prop of that kind (a.props.spear, .lance, ...)
//   army    an army on screen was built with such a weapon (the page lists its armies in window.__armies =
//           [{ weapon, army }], army.shown = the figures drawn this frame)
// Usage: node film/scripts/check-film-weapons.mjs <page.html> [--from=s --to=s]
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import path from 'node:path';
import { clipQuery } from './clipQuery.mjs'; // --clip: set up only the stretch this check sweeps (film/BUILDER_CRITIC.md, speed-up 1)

const args = Object.fromEntries(process.argv.slice(3).map(a => a.replace(/^--/, '')).map(a => { const i = a.indexOf('='); return i < 0 ? [a, true] : [a.slice(0, i), a.slice(i + 1)]; }));
const page_ = process.argv[2];
if (!page_ || page_.startsWith('--')) throw new Error('usage: node film/scripts/check-film-weapons.mjs <page.html> [--from=s --to=s]');
const from = args.from !== undefined ? +args.from : 0, to = args.to !== undefined ? +args.to : Infinity;
const server = await createServer({ configFile: false, root: path.resolve('.'), cacheDir: 'node_modules/.vite-film-keyframes', optimizeDeps: { entries: [page_], include: ['three'], noDiscovery: true }, logLevel: 'error', server: { host: '127.0.0.1', port: 0, hmr: false, watch: { ignored: ['**/outputs/**'] } } });
let browser, problems = [], armiesKnown = false;
try {
  await server.listen();
  browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?${clipQuery()}samples=1&export&cine=off`, { waitUntil: 'commit', timeout: 300000 });
  await page.waitForFunction(() => window.pilot?.ready && window.pilot?.renderFrame, null, { timeout: 600000 }).catch(e => { console.error(errors.join('\n')); throw e; });
  ({ problems, armiesKnown } = await page.evaluate(({ from, to }) => {
    const P = window.pilot, out = [], BAD = /^(spear|lance|pike|halberd|glaive|trident|polearm)s?$/i;
    const cast = Object.values(P.debug?.cast ?? P.cast ?? {});
    const shown = o => { for (; o; o = o.parent) if (o.visible === false) return false; return true; };
    // a kit spear in the hand of a man in a saddle (cineSpear.mountedSpear)
    const riderSpear = (c, p) => { const h = c.userData?.mount; if (!p.userData?.cavalrySpear || !h || !shown(h) || !h.seatWorld || !c.hips) return false;
      c.updateWorldMatrix(true, true); return c.hips.getWorldPosition(h.position.clone()).distanceTo(h.seatWorld()) < .6 * (h.size ?? 1) + .3; };
    const armies = window.__armies ?? null;
    for (const sh of (P.shotList ? P.shotList() : P.shots())) {
      const a = Math.max(from, sh.at), b = Math.min(to, sh.end);
      if (b <= a) continue;
      const seen = new Set();
      for (const f of [.15, .5, .85]) {
        const t = sh.at + (sh.end - sh.at) * f; if (t < a || t > b) continue;
        P.renderFrame(t);
        for (const c of cast) {
          if (!c?.isObject3D || !c.visible || !c.props) continue;
          for (const [k, p] of Object.entries(c.props)) if (BAD.test(k) && p?.isObject3D && shown(p) && !riderSpear(c, p) && !p.userData?.duelSpear && !seen.has(c.name + k)) { seen.add(c.name + k); out.push({ at: sh.at, name: sh.name, t, msg: `${c.name} carries a ${k}${p.userData?.cavalrySpear ? ' and is not in a saddle (a cavalry spear is a rider\'s)' : ''}` }); }
        }
        for (const A of armies ?? []) if (/^(lance|pike|halberd)$/.test(A.weapon ?? '') && A.army.shown?.length && !seen.has(A)) { seen.add(A); out.push({ at: sh.at, name: sh.name, t, msg: `an army of ${A.army.shown.length} with ${A.weapon}s is on screen` }); }
      }
    }
    return { problems: out, armiesKnown: !!armies };
  }, { from, to }));
  if (errors.length) console.log('page errors:\n' + errors.slice(0, 5).join('\n'));
} finally { await browser?.close(); await server.close(); }
for (const p of problems) console.log(`  ${p.at.toFixed(1).padStart(6)} s  ${p.name.padEnd(40).slice(0, 40)} ${p.msg} (at ${p.t.toFixed(2)} s)`);
if (!armiesKnown) console.log('(the page lists no armies in window.__armies: only the actors were checked)');
console.log(problems.length ? `${new Set(problems.map(p => p.at + p.name)).size} shot(s) with spears or lances` : 'clean');
process.exitCode = problems.length ? 1 : 0;
