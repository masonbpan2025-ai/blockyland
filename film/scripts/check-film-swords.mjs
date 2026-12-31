// Sword and axe fights move like fights (film/guides/SWORD_FIGHT.md, FIGHT_SCENES.md, RIG_ANIMATION.md). The user,
// episode 2: "the enemy army doesn't seem to have proper rig and they are just standing there waving their arms. Make
// sure they can run, turn their body, swing sword as described in SWORD_FIGHT.md"; earlier, Balin struck his blows with
// an empty hand.
// For every blow the film declares (window.pilot.impacts(): t, by, to) between two actors where the attacker holds a
// sword or an axe, at the wind-up (0.35 s before) and the contact:
//   empty-hand  the weapon is not in his hand, or not shown, at the contact
//   facing      he faces more than 60 degrees away from the one he strikes (115 in the saddle: a rider cuts to his side)
//   reach       his hand is more than 2.4 m (3.0 m in the saddle) from the one he strikes' chest: the blade (about 1 m)
//               cannot reach him, a blow at the air
//   arm         the striking hand travels less than 0.45 m from the wind-up to the contact: no swing
//   body        his chest turns less than 0.15 rad and his feet move less than 0.12 m: an arm waved by a statue
// For every army (window.__armies) in the shots sampled, its men in the melee (attack or fighting) over 0.25 s:
//   statues     on average they turn less than 0.05 rad and move less than 4 cm: "standing there waving their arms"
// And every army's blade as built (window.__armyTemplates): pointing ahead with the arm down, not up the forearm (it then
// points back over the shoulder when the arm comes forward: "Qi soldiers still hold sword in backward way"); and at
// every blow the blade points ahead of the striker or across him, never back past him.
// And a duel written as one table (src/cinema/cineSwordDuel.js), where the film gives window.pilot.checkDuel(): its
// rules, read from the table with no picture (film/guides/SWORD_FIGHT.md section 10):
//   no-swing / late-swing            a body leaves the ground with no cut at it, or before the cut has started
//   blade-throw / thrown-forward / short-throw   what throws a body, which way and how far
//   slow-lens                        the lens orbits, travels or whips inside a slow-motion stretch
// Usage: node film/scripts/check-film-swords.mjs <page.html> [--from=s --to=s] [--scene=name]
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import path from 'node:path';
import { clipQuery } from './clipQuery.mjs'; // --clip: set up only the stretch this check sweeps (film/BUILDER_CRITIC.md, speed-up 1)

const args = Object.fromEntries(process.argv.slice(3).map(a => a.replace(/^--/, '')).map(a => { const i = a.indexOf('='); return i < 0 ? [a, true] : [a.slice(0, i), a.slice(i + 1)]; }));
const page_ = process.argv[2];
if (!page_ || page_.startsWith('--')) throw new Error('usage: node film/scripts/check-film-swords.mjs <page.html> [--from=s --to=s] [--scene=name]');
const from = args.from !== undefined ? +args.from : 0, to = args.to !== undefined ? +args.to : Infinity;
const server = await createServer({ configFile: false, root: path.resolve('.'), cacheDir: 'node_modules/.vite-film-keyframes', optimizeDeps: { entries: [page_], include: ['three'], noDiscovery: true }, logLevel: 'error', server: { host: '127.0.0.1', port: 0, hmr: false, watch: { ignored: ['**/outputs/**'] } } });
let browser, out = { blows: [], armies: [], counted: 0 };
try {
  await server.listen();
  browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?${clipQuery()}samples=1&export&cine=off`, { waitUntil: 'commit', timeout: 300000 });
  await page.waitForFunction(() => window.pilot?.ready && window.pilot?.renderFrame, null, { timeout: 600000 }).catch(e => { console.error(errors.join('\n')); throw e; });
  out = await page.evaluate(({ from, to, only }) => {
    const P = window.pilot, cast = Object.values(P.debug?.cast ?? P.cast ?? {}), byName = Object.fromEntries(cast.map(a => [a.name, a]));
    const shown = o => { for (; o; o = o.parent) if (o.visible === false) return false; return true; };
    const V = cast[0].position.constructor, Q = cast[0].quaternion.constructor;
    const res = { blows: [], armies: [], counted: 0 };
    const shots = P.shotList ? P.shotList() : P.shots();
    const sceneAt = t => shots.find(s => t >= s.at && t < s.end)?.scene;
    for (const b of P.impacts?.() ?? []) {
      if (b.t < from || b.t > to || (only && (b.scene ?? sceneAt(b.t)) !== only)) continue;
      const A = byName[b.by], D = byName[b.to]; if (!A || !D) continue;
      const weapon = A.props?.sword ?? A.props?.axe; if (!weapon) continue; // an arrow, a ram, a bash with no blade: not this check's
      res.counted++;
      P.renderFrame(b.t - .35); A.updateMatrixWorld(true);
      const h0 = A.handR.getWorldPosition(new V()), q0 = (A.chest ?? A).getWorldQuaternion(new Q()), p0 = A.getWorldPosition(new V());
      P.renderFrame(b.t); A.updateMatrixWorld(true); D.updateMatrixWorld(true);
      const h1 = A.handR.getWorldPosition(new V()), q1 = (A.chest ?? A).getWorldQuaternion(new Q()), p1 = A.getWorldPosition(new V());
      const d = (D.chest ?? D).getWorldPosition(new V());
      // in the saddle: a horse of the cast under him (a rider's root stands on his horse's saddle point)
      const mounted = cast.some(h => (h.isHorse || /^horse/i.test(h.name)) && shown(h) && Math.hypot(h.position.x - p1.x, h.position.z - p1.z) < 1.0) && h1.y - p1.y > 1.2;
      const probs = [];
      if (!shown(weapon)) probs.push('empty-hand: the weapon is not shown at the contact');
      const yaw = A.rotation.y, fwd = new V(-Math.sin(yaw), 0, -Math.cos(yaw)), toD = new V(d.x - p1.x, 0, d.z - p1.z).normalize();
      const face = Math.acos(Math.max(-1, Math.min(1, fwd.dot(toD)))) * 180 / Math.PI;
      if (face > (mounted ? 115 : 60)) probs.push(`facing: ${face.toFixed(0)} degrees away from ${b.to}`);
      const reach = h1.distanceTo(d); if (reach > (mounted ? 3.0 : 2.4)) probs.push(`reach: his hand is ${reach.toFixed(1)} m from ${b.to}`);
      const arm = h0.distanceTo(h1); if (arm < .45) probs.push(`arm: the hand travels ${arm.toFixed(2)} m from the wind-up`);
      // the blade leads: it points ahead of him or across, never back past him (a sword held the wrong way round)
      { const base = weapon.getWorldPosition(new V()), tip = weapon.localToWorld(new V(0, .8, 0)).sub(base); tip.y = 0; if (tip.length() > .15 && tip.normalize().dot(fwd) < -.35) probs.push('backward: the blade points back past him at the contact'); }
      const turn = q0.angleTo(q1), step = Math.hypot(p1.x - p0.x, p1.z - p0.z);
      if (turn < .15 && step < .12) probs.push(`body: the chest turns ${turn.toFixed(2)} rad and the feet move ${step.toFixed(2)} m`);
      if (probs.length) res.blows.push({ t: b.t, by: b.by, to: b.to, move: b.move ?? '', probs });
    }
    // every army's blade at rest points ahead (with the arm down): one that points up the forearm turns back over the
    // shoulder as soon as the arm comes forward (the Qi riders' swords, episode 2)
    for (const e of window.__armyTemplates ?? []) {
      const w = e.fig.props?.sword ?? e.fig.props?.axe; if (!w || e.weapon === 'bow') continue;
      e.fig.updateMatrixWorld(true);
      const inv = e.fig.matrixWorld.clone().invert(), base = w.getWorldPosition(new V()).applyMatrix4(inv), tip = w.localToWorld(new V(0, .8, 0)).applyMatrix4(inv), dir = tip.sub(base).normalize();
      if (-dir.z < .3) res.armies.push({ t: 0, shot: '(the army as built)', weapon: e.weapon, n: 0, dy: 0, dp: 0, held: `${e.fig.name || e.weapon} army: at rest its blade points ${dir.y > .5 ? 'up the forearm' : 'back'} (forward share ${(-dir.z).toFixed(2)}): with the arm forward it points back over the shoulder` });
    }
    // the armies' melee
    const armies = window.__armies ?? [];
    for (const sh of shots) {
      const t = (sh.at + sh.end) / 2; if (t < from || t > to || (only && sh.scene !== only)) continue;
      P.renderFrame(t); const a0 = armies.map(e => (e.army.shown ?? []).map(f => ({ ...f })));
      P.renderFrame(t + .25); const a1 = armies.map(e => (e.army.shown ?? []).map(f => ({ ...f })));
      armies.forEach((e, k) => {
        if (e.kind === 'horse' || e.kind === 'beast' || e.weapon === 'bow') return;
        let n = 0, dy = 0, dp = 0;
        a0[k].forEach((f, i) => { const g = a1[k][i]; if (!g || f.dead || g.dead || !(f.attack > 0 || f.fighting)) return; n++; dy += Math.abs(Math.atan2(Math.sin(g.yaw - f.yaw), Math.cos(g.yaw - f.yaw))); dp += Math.hypot(g.x - f.x, g.z - f.z); });
        if (n >= 4 && dy / n < .05 && dp / n < .04) res.armies.push({ t, shot: sh.name, weapon: e.weapon, n, dy: dy / n, dp: dp / n });
      });
    }
    if (P.checkDuel) { try { res.duel = (P.checkDuel().findings ?? []).map(f => ({ kind: f.kind, why: f.why })); } catch (e) { res.duel = [{ kind: 'error', why: `window.pilot.checkDuel() threw: ${e.message ?? e}` }]; } }
    return res;
  }, { from, to, only: args.scene ?? null });
  if (errors.length) console.log('page errors:\n' + errors.slice(0, 5).join('\n'));
} finally { await browser?.close(); await server.close(); }
for (const b of out.blows) console.log(`  ${b.t.toFixed(2).padStart(7)} s  ${b.by} -> ${b.to} (${b.move})  ${b.probs.join('; ')}`);
for (const a of out.armies.filter(a => a.held)) console.log('  ' + a.held);
for (const a of out.armies.filter(a => !a.held)) console.log(`  ${a.t.toFixed(2).padStart(7)} s  ${a.weapon ?? 'army'} army in "${a.shot}": ${a.n} men in the melee stand still (turn ${a.dy.toFixed(3)} rad, move ${(a.dp * 100).toFixed(1)} cm in 0.25 s) — statues waving their arms`);
for (const d of out.duel ?? []) console.log(`  duel  ${d.kind}: ${d.why}`);
console.log(`${out.counted} sword and axe blows checked`);
if (out.duel) console.log(`the duel table's rules (a jump answers a swing at the jumper; what throws a body and how far back; the lens in slow motion): ${out.duel.length ? `${out.duel.length} finding(s)` : 'none broken'}`);
const duelBad = out.duel?.length ?? 0;
console.log(out.blows.length + out.armies.length + duelBad ? `${out.blows.length} blow(s)${duelBad ? `, ${duelBad} duel rule(s)` : ''} and ${out.armies.length} army sample(s) with problems` : 'clean');
process.exitCode = out.blows.length + out.armies.length + duelBad ? 1 : 0;
