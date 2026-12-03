// The Hammer and Anvil's battle, without a browser (film/guides/tests/ARMY_RUSH_BATTLE/ANNOTATED_STORY.md, section 5.2):
// the plan (src/cinema/skillTests/hammerAnvilPlan.js) played forward once with the film's own script (the champions'
// pass, the two riders cut down as the troops ride through each other, the rider shot from his saddle, the five pairs of
// the south wing), and every event the film shows held against the window of the shot that shows it. A row that says
// FAIL means an event has left its shot: tune the plan (PT.wheel moves the rear strike), never the cut.
//   node film/guides/tests/ARMY_RUSH_BATTLE/study-hammer-anvil.mjs [--quiet]
// Exit code 1 when a row fails. tests/hammerAnvilPlan.test.js holds the same rows as a unit test (studyRows).
import * as AB from '../../../../src/cinema/cineArmyBattle.js';
import * as AR from '../../../../src/cinema/cineArchery.js';
import { PT, QI_INF, RD_INF, QI_CAV } from '../../../../src/cinema/skillTests/hammerAnvilPlan.js';
import { CUT, T as ST, shotOf, BIG_VIEWS } from '../../../../src/cinema/skillTests/hammerAnvilStory.js';
import { playBattle, strikeBlows, rearOf, turnerOf, createCams, CHARGE_LEAD } from '../../../../src/cinema/skillTests/hammerAnvilShots.js';
import { JOUST, passTime } from '../../../../src/cinema/skillTests/hammerAnvilJoust.js';
import { CHASE } from '../../../../src/cinema/skillTests/hammerAnvilChase.js';
import { CLASH } from '../../../../src/cinema/skillTests/hammerAnvilClash.js';
import { DUELS } from '../../../../src/cinema/skillTests/hammerAnvilDuels.js';

const F = 1 / 30, f1 = x => (Number.isFinite(x) ? x.toFixed(1) : String(x)), f2 = x => (Number.isFinite(x) ? x.toFixed(2) : String(x));
const frameIn = (id, t) => Math.round((t - ST[id]) * 30);

/** Every row of section 5.2: { name, window, got, ok }. */
export function studyRows(B = playBattle()) {
  const rows = [], row = (name, window, got, ok) => rows.push({ name, window, got: String(got), ok: !!ok });
  const live = (unit, t) => B.men.filter(m => m.unit === unit).map(m => B.state(m.idx, t)).filter(s => !(s.dead > .5));
  const frontX = (unit, t) => { const xs = live(unit, t).map(s => s.x).sort((a, b) => a - b); if (!xs.length) return NaN; const k = Math.floor(xs.length * .1); return B.units.find(u => u.id === unit).side === 'qi' ? xs[xs.length - 1 - k] : xs[k]; };
  const meanV = (unit, t) => { const L = B.men.filter(m => m.unit === unit).map(m => (m.kind === 'horse' ? B.horseOf(m.idx, t) : B.state(m.idx, t))); return L.reduce((a, s) => a + (s.speed ?? 0), 0) / (L.length || 1); };
  // the anvil's front at the double through S08
  { const [a, b] = shotOf('anvilMarch'), vs = QI_INF.map(u => (frontX(u, b - F) - frontX(u, a)) / (b - F - a)); row("the anvil's front moves at 2.8 to 3.4 m/s", 'all of S08', vs.map(f2).join(', ') + ' m/s', vs.every(x => x >= 2.8 && x <= 3.4)); }
  // the film's four archers' first releases (their rankOrder slots)
  { const R1 = AR.rankOrder(4, { order: PT.order1, react: [.2, .5], since: ST.archersReady, seed: 11 }).map(o => frameIn('firstVolley', o.release + F / 2)); row("the four archers' first releases", 'S07, f18 to f27, four different frames', 'f' + R1.join(', f'), R1.every(f => f >= 18 && f <= 27) && new Set(R1).size === 4);
    const R2 = AR.rankOrder(4, { order: PT.order2, react: [.2, .5], since: 27.2, seed: 9 }).map(o => frameIn('archersOrder', o.release + F / 2)); row("the four archers' second releases", 'S24, f11 to f20, four different frames', 'f' + R2.join(', f'), R2.every(f => f >= 11 && f <= 20) && new Set(R2).size === 4); }
  // the first volley's top and landings
  const vol = (unit, a, b) => B.arrows.filter(x => String(x.by).startsWith(unit) && x.t0 > a && x.t0 < b);
  { const V1 = vol('qiArch2', PT.order1, PT.order1 + 2); let best = { h: -1, t: 0 }; for (let t = PT.order1; t < 15.5; t += .05) { const es = V1.map(x => AB.arrowAt(x, t, { ground: 0 })).filter(e => e?.flying); if (es.length < V1.length * .8) continue; const h = es.reduce((s, e) => s + e.p[1], 0) / es.length; if (h > best.h) best = { h, t }; }
    row("the first volley's top", 'inside S08 or S09', `${f1(best.h)} m at ${f2(best.t)} s`, best.t >= ST.anvilMarch && best.t < ST.volleyLands);
    const L = V1.map(x => x.hitAt), [a, b] = shotOf('volleyLands'); row("the first volley's landings on rdInf3", 'all inside S10', `${f2(Math.min(...L))} to ${f2(Math.max(...L))} s (${V1.length} arrows)`, Math.min(...L) >= a && Math.max(...L) < b);
    const who = V1.filter(x => x.into === 'body' && x.who).map(x => `${x.who}@${f2(x.hitAt)}`); row('the first volley: who is struck (the engine)', 'for the delivery', who.join(' ') || 'nobody', true);
    const V2 = [...vol('qiArch1', PT.order2, PT.order2 + 2), ...vol('qiArch2', PT.order2, PT.order2 + 2)], L2 = V2.map(x => x.hitAt); row("the second volley's last landing", "before S26's first frame", `${f2(Math.max(...L2))} s`, Math.max(...L2) < ST.footCharge);
    const who2 = V2.filter(x => x.into === 'body' && x.who).map(x => `${x.who}@${f2(x.hitAt)}`); row('the second volley: who is struck (the engine)', 'for the delivery', who2.join(' ') || 'nobody', true); }
  // the champions' nearest pass
  { const tp = passTime(B, { from: PT.joust - 2, to: PT.joust + 2 }), a = B.horseOf(JOUST.q, tp), b = B.horseOf(JOUST.r, tp), fr = frameIn('champPass', tp); row("the champions' nearest pass", 'S15, f6 to f8', `${f2(tp)} s (f${fr}), ${f2(Math.hypot(a.x - b.x, a.z - b.z))} m apart`, fr >= 6 && fr <= 8);
    const dn = B.downs.find(d => d.id === JOUST.r); if (dn) { const w = B.where(JOUST.r, dn.t + 2); row('the raider champion lies', 'behind every lens of the close fights (z over 50)', `(${f1(w.x)}, ${f1(w.z)})`, w.z > 50); } }
  // the hammer's speed through S17
  { const [a, b] = shotOf('hammerCharge'), vs = []; for (let t = a; t < b; t += .15) vs.push(Math.min(...B.men.filter(m => m.unit === 'qiCav2' && m.row === 0).map(m => B.horseOf(m.idx, t + CHARGE_LEAD).speed))); row("the hammer's mean speed, read CHARGE_LEAD s ahead (the film's S17)", '11.9 m/s or more through S17', `${f1(Math.min(...vs))} to ${f1(Math.max(...vs))} m/s`, Math.min(...vs) >= 11.9); }
  // the troops' first contact
  { const c = AB.firstContact(B, 'qiCav1', 'rdCav'), fr = c ? Math.round((c.t - ST.cavClash) * 30) : NaN; row('the first contact of qiCav1 and rdCav', "within 3 frames after S18's last", c ? `${f2(c.t)} s at (${f1(c.at[0])}, ${f1(c.at[1])})` : 'none', c && fr >= 0 && fr <= 4); }
  // the pass's riders: mounted until their frame, near the place
  { const mounted = (id, t) => B.horseOf(id, t).ridden; for (const [k, o] of [['A', CLASH.a], ['B', CLASH.b]]) { const okM = mounted(o.by, o.t - F) && mounted(o.to, o.t - F), down = B.downs.find(d => d.id === o.to), h1 = B.horseOf(o.by, CLASH.from + .1), h2 = B.horseOf(o.to, CLASH.from + .1);
      row(`S19 lane ${k}: ${o.by} cuts ${o.to}`, 'both mounted until the cut; the struck one down on it', `mounted ${okM}; down at ${down ? f2(down.t) : 'never'}; ${f1(Math.hypot(h1.x - CLASH.at[0], h1.z - CLASH.at[1]))} and ${f1(Math.hypot(h2.x - CLASH.at[0], h2.z - CLASH.at[1]))} m from the place at f3`, okM && down && Math.abs(down.t - o.t) < .1); }
    row(`S19 lane C: ${CLASH.c.id}`, 'mounted through the shot', String(mounted(CLASH.c.id, shotOf('cavClash')[1])), mounted(CLASH.c.id, shotOf('cavClash')[1])); }
  // the raider shot from his saddle: range and bearing from the horse-archer at the hit
  { const a = B.horseOf(CHASE.archer, CHASE.release), f = [-Math.sin(a.yaw), -Math.cos(a.yaw)], l = [f[1], -f[0]], h = B.horseOf(CHASE.victim, CHASE.hit), dx = h.x - a.x, dz = h.z - a.z, d = Math.hypot(dx, dz), ang = Math.atan2(dx * l[0] + dz * l[1], dx * f[0] + dz * f[1]) * 180 / Math.PI, was = B.horseOf(CHASE.victim, CHASE.hit - F).ridden;
    row(`the raider ${CHASE.victim} at the hit, from ${CHASE.archer}`, '22 to 27 m (the plan: 26; 0.40 s at 52 m/s plus the horse\'s own speed is 26.7 m), 50 to 70 degrees left of his way, mounted until then', `${f1(d)} m, ${f1(ang)} degrees, mounted ${was}; the archer at ${f1(a.speed)} m/s`, d >= 22 && d <= 27 && ang >= 50 && ang <= 70 && was); }
  // the gap between the centre fronts through S26, and the fronts' first contacts
  { const [a, b] = shotOf('footCharge'), g0 = frontX('rdInf2', a) - frontX('qiInf2', a), g1 = frontX('rdInf2', b - F) - frontX('qiInf2', b - F); row('the gap between the fronts of qiInf2 and rdInf2', "20 m or more on S26's first frame, 6 to 10 m on its last", `${f1(g0)} m, ${f1(g1)} m`, g0 >= 20 && g1 >= 6 && g1 <= 10);
    const [ma, mb] = shotOf('footMeet'); for (let k = 0; k < 3; k++) { const c = AB.firstContact(B, QI_INF[k], RD_INF[k]); row(`the first contact of ${QI_INF[k]} and ${RD_INF[k]}`, 'within S27', c ? `${f2(c.t)} s` : 'none', c && c.t >= ma && c.t < mb); } }
  // the hammer's blows on the rear ranks
  { const SB = strikeBlows(B), fc = SB.cut ? frameIn('saddleCut', SB.cut.t) : NaN, fb = SB.bowl ? frameIn('bowl', SB.bowl.t) : NaN, man = b => (b ? `${B.men[b.by].id} > ${B.men[b.to].id} (rank ${B.men[b.to].row}, ${b.on}) at (${f1(B.where(b.to, b.t).x)}, ${f1(B.where(b.to, b.t).z)})` : 'none');
    row('the first mounted blow on a body of ranks 4 or 5', 'S41, f12 to f20', `${SB.cut ? f2(SB.cut.t) : '-'} s (f${fc}): ${man(SB.cut)}`, fc >= 12 && fc <= 20 && B.men[SB.cut.to].row >= 4);
    row('the next mounted blow on ranks 4 or 5, another man, another rider', 'staged on S42 f4: his track read 0 to 0.8 s late', `${SB.bowl ? f2(SB.bowl.t) : '-'} s (S42 f${fb}): ${man(SB.bowl)}; staged at ${f2(SB.bowlAt)}, ${f2(SB.bowlDelay)} s late`, SB.bowl && B.men[SB.bowl.to].row >= 4 && SB.bowlDelay >= 0 && SB.bowlDelay <= .8);
    const RR = rearOf(B, { skip: [SB.cut && B.men[SB.cut.by].id, SB.bowl && B.men[SB.bowl.by].id].filter(Boolean) }); row("rearOf's rider (5 m/s or more, strikes nobody over S43)", 'exists', RR ? `${RR.id}, stops at (${f1(RR.stop[0])}, ${f1(RR.stop[1])})` : 'none', !!RR);
    row('the man who turns (S39)', 'a man of the south block\'s rear rank', turnerOf(B), /^rdInf3:/.test(turnerOf(B))); }
  // nobody the film shows down is up later
  { const A = AB.auditArmy(B, { clashes: [], step: 2 }), up = (A.findings ?? A).filter?.(f => /up again|rises|stood up/i.test(f.kind ?? f.what ?? '')) ?? []; row('nobody the engine has down is up later (auditArmy)', 'the whole film', `${up.length} found`, up.length === 0); }
  // the duels' men are free for them
  { const dn = new Map(B.downs.map(d => [d.id, d.t])), bad = DUELS.filter(d => d.q).flatMap(d => [d.q, d.r]).filter(id => (dn.get(id) ?? Infinity) < ST.footMeet); row("the south wing's single men", 'on their feet when S27 opens', bad.length ? bad.join(' ') + ' down' : 'all ten', !bad.length); }
  // every lens against every man: nobody within 3 m of a lens that needs no posed figure (the set pieces' own are checked on the page: keepOut)
  { const CAMS = createCams(B, {}), found = []; for (const s of CUT) { const cam = CAMS[s.id]; if (!cam || BIG_VIEWS.includes(s.id)) continue; const [a, b] = shotOf(s.id); let near = Infinity, who = null; for (let t = a; t < b; t += .1) { const c = cam(t); if (!c?.pos) continue; for (const m of B.men) { const w = m.kind === 'horse' ? B.horseOf(m.idx, t) : B.where(m.idx, t), d = Math.hypot(w.x - c.pos.x, w.z - c.pos.z); if (d < near) { near = d; who = m.id; } } } found.push(`${s.id} ${f1(near)} (${who})`); }
    row('the nearest man of the engine to each band lens', 'for keepOut (a man within 3 m is left out of the shot)', found.join('; '), true); }
  row('the battle', 'for the delivery', `${B.N} men, ${B.blows.length} blows, down by ${f1(PT.end)}: Qi ${B.downs.filter(d => d.side === 'qi').length}, raiders ${B.downs.filter(d => d.side === 'rd').length}`, true);
  return rows;
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split(/[\\/]/).pop())) {
  const t0 = Date.now(), B = playBattle(), ms = Date.now() - t0, rows = studyRows(B);
  console.log(`The Hammer and Anvil: ${B.N} men, played in ${ms} ms; ${CUT.length} shots, ${f1(CUT.at(-1).at + (CUT.end - CUT.at(-1).at))} s`);
  for (const r of rows) console.log(`${r.ok ? 'ok  ' : 'FAIL'}  ${r.name} | ${r.window} | ${r.got}`);
  const bad = rows.filter(r => !r.ok); console.log(bad.length ? `\n${bad.length} row(s) FAIL` : '\nevery row ok');
  process.exit(bad.length ? 1 : 0);
}
