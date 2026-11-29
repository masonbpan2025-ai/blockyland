// The army-rush-battle test's battle, without a browser (film/guides/ARMY_RUSH_BATTLE.md): the plan played forward by
// src/cinema/cineArmyBattle.js, checked against the shot list and the reference before any page is loaded.
//   node film/guides/tests/ARMY_RUSH_BATTLE/study.mjs                 the report: the meetings against their cuts, the
//                                                                     aerial cut before the lines touch, what each shot
//                                                                     holds, every lens against every man, auditArmy
//   node film/guides/tests/ARMY_RUSH_BATTLE/study.mjs --map=<png>     the battle from above: every man's route by unit,
//                                                                     where each fell, every shot's lens (a dot and a
//                                                                     line to what it looks at, labelled)
import { writeFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import * as AB from '../../../../src/cinema/cineArmyBattle.js';
import { makeBattle, PT, FIELD, SIM, simAt, T as simT, TRACK_LIMIT, CAV_PATH_LIMIT, QI_INF, RD_INF, GALLOP } from '../../../../src/cinema/skillTests/armyRushBattlePlan.js';
import * as PLAN from '../../../../src/cinema/skillTests/armyRushBattlePlan.js';
import { CHASE, chasePasses, chaseHidden } from '../../../../src/cinema/skillTests/armyRushBattleChase.js';
import { CUT, T as ST } from '../../../../src/cinema/skillTests/armyRushBattleStory.js';
import { createCams, turnerOf, ridersAt, strikeBlows, rearOf } from '../../../../src/cinema/skillTests/armyRushBattleMoves.js';
import { FIGHTS, scriptedOf, hiddenOf, createFights } from '../../../../src/cinema/skillTests/armyRushBattleFights.js';
import { JOUST, passTime, passesOf, joustHidden, createJoust } from '../../../../src/cinema/skillTests/armyRushBattleJoust.js';
import * as R from '../../../../src/cinema/cineRide.js';
import { poseFigure, wristFists } from '../../../../src/cinema/ironFigure.js';
import * as S from '../../../../src/cinema/cineSwordFight.js';
import { boxFigure, blade, shieldBoard } from '../../../../film/scripts/acting-strip-lib.mjs';

const GY = 3, F = 1 / 30, args = Object.fromEntries(process.argv.slice(2).map(a => a.replace(/^--/, '').split('=')));
const t0 = Date.now(), B = makeBattle({ scripted: scriptedOf(), passes: [...passesOf(), ...chasePasses()], hidden: [...hiddenOf(), ...joustHidden(ST.cavRide, ST.cavLens), ...chaseHidden(ST.driven, ST.anvilWide)] }), built = Date.now() - t0;
// the close fights on box figures (the film's are the cast's own; the kit stands both the same way)
const pose = (fig, w, t, q = {}) => { fig.visible = true; poseFigure(fig, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase, run: w.run, y: q.y ?? GY, ...q, stride: (q.stride ?? 1) * (w.stride ?? 0) }); };
const armed = name => { const f = boxFigure({ name }); blade(f, 'R', 1.0); shieldBoard(f, 'L'); wristFists(f); return f; };
const figs = Object.fromEntries(FIGHTS.map(fg => [fg.id, { q: armed(fg.id + ' Qi'), r: armed(fg.id + ' raider') }]));
const FI = createFights(figs, { battle: B, GY, pose });
// the joust on box riders and the game's horses
const jq = boxFigure({ name: 'joust Qi' }); blade(jq, 'R', 1.0); wristFists(jq); const jr = boxFigure({ name: 'joust raider' }); blade(jr, 'R', 1.0); shieldBoard(jr, 'L'); wristFists(jr);
const J = createJoust({ q: { horse: R.createRideHorse({ name: 'hq', coat: 'gray', size: 1.42 }), rider: jq }, r: { horse: R.createRideHorse({ name: 'hr', coat: 'chestnut', size: 1.22 }), rider: jr }, battle: B, t: JOUST.t, groundAt: () => GY, pose });
const chaseDown = B.downs.find(d => d.id === CHASE.victim), chaseSpot = chaseDown ? (w => [w.x, w.z])(B.where(CHASE.victim, chaseDown.t + 1)) : null;
const CAMS = createCams(B, { GY, turner: B.where(turnerOf(B), ST.turn), riders: ridersAt(B), fights: FI, joust: { paths: J.paths, t: J.tc, spot: [J.fall.spot[0], J.fall.spot[2]] }, chase: chaseSpot ? { spot: chaseSpot } : null });
const out = [], say = s => { out.push(s); console.log(s); };
say(`The battle: ${B.N} men in ${B.units.length} units, played forward in ${built} ms; ${B.pairs.length} fights, ${B.blows.length} blows, ${B.downs.length} down (Qi ${B.downs.filter(d => d.side === 'qi').length}, raiders ${B.downs.filter(d => d.side === 'rd').length}), ${B.arrows.length} arrows (${B.arrows.filter(a => a.into === 'body').length} in a man).`);
const causes = {}; for (const d of B.downs) causes[d.cause] = (causes[d.cause] ?? 0) + 1; say('The close fights on box figures (cineSwordFight.contact on each contact frame: a cut meets with 0.3-0.7 of its blade; 0-3 cm past a board\'s face, 0-8 cm into a body):');
for (const b of FI.blows) say(`  ${b.name.padEnd(54)} ${b.at.toFixed(2)} s  on ${b.on.padEnd(5)} along ${b.along === null ? '  -  ' : b.along.toFixed(2)}  depth ${b.depth === null ? '-' : (b.depth * 100).toFixed(1) + ' cm'}`);
{ const all = FIGHTS.flatMap(fg => [figs[fg.id].q, figs[fg.id].r]), render = t => { for (const fg of FIGHTS) if (t >= fg.t0 - 1.2 && t < fg.until + .5) FI.draw(fg.id, t); }; const fb = S.auditBlows({ render, blows: FI.blows, fighters: all, swords: true }); say(`  auditBlows({ swords: true }): ${fb.filter(f => !f.report).length ? fb.filter(f => !f.report).map(f => f.kind + ' ' + f.name).join('; ') : 'clean'}${fb.some(f => f.report) ? ' (reports: ' + fb.filter(f => f.report).map(f => f.kind + ' ' + f.name).join('; ') + ')' : ''}`); }
{ const B0 = makeBattle({ scripted: scriptedOf(), hidden: hiddenOf() }), tp = passTime(B0); say(`The joust: ${JOUST.q} against ${JOUST.r}, their tracks nearest at ${tp.toFixed(3)} s (kept: ${JOUST.t}); the blade ridden into the board ${(J.blow.depth * 100).toFixed(1)} cm past its face at ${J.blow.along?.toFixed(2)} of the blade; the raider's route moved ${J.blow.moved.join(', ')} m (z, x) by the solve; lane ${J.lane.toFixed(2)} m; he lands at ${J.fall.land.toFixed(2)} s.`); }
say(`How they went down: ${Object.entries(causes).map(([k, n]) => `${k} ${n}`).join(', ')}.`);

// ---- round 03: the plan against the simulator's Hammer and Anvil (armyRushBattlePlan.js SIM): every unit's middle within TRACK_LIMIT m of its
//      track (its keys at their t, its path's shape between), and each of the pattern's moments inside the shot that shows it
const frames = (a, b) => Math.round((a - b) * 30);
const checks = [];
const check = (ok, text) => { checks.push({ ok, text }); say(`${ok ? 'ok  ' : 'FAIL'} ${text}`); };
{ const UNITS = Object.keys(SIM).filter(k => k !== 'volleys');
  const mid = (unit, t) => { let x = 0, z = 0, n = 0; for (const m of B.men) { if (m.unit !== unit) continue; const st = B.state(m.idx, t); if (st.dead > .5) continue; const w = m.kind === 'horse' ? B.horseOf(m.idx, t) : st; x += w.x; z += w.z; n++; } return n ? [x / n, z / n] : null; };
  // (round 04: the cavalry gallops where the simulator walks, so a cavalry unit is held to the simulator's PLACES, in their ORDER, and to the
  //  shape of its track between them, not to the simulator's times: each key place is passed within the limit, the places in order, and the
  //  unit's middle never further than the limit from the track's path)
  const CAV = ['qiCav1', 'qiCav2', 'rdCav'];
  for (const u of UNITS.filter(x => CAV.includes(x))) { const K = SIM[u], path = []; for (let q = 0; q <= 1.0001; q += .005) path.push(simAt(u, q)); let far = 0, at = 0, prevT = -1, order = true, worstKey = 0, keyAt = 0;
    const mids = []; for (let t = 0; t <= PT.end + 1e-6; t += .1) { const m = mid(u, t); if (m) mids.push([t, m]); }
    for (const [t, m] of mids) { let best = Infinity; for (const p of path) best = Math.min(best, Math.hypot(p[0] - m[0], p[1] - m[1])); if (best > far) { far = best; at = t; } }
    for (const [kt, kx, ky] of K) { const P = simAt(u, kt); let best = { d: Infinity, t: 0 }; for (const [t, m] of mids) { if (t < prevT) continue; const d = Math.hypot(P[0] - m[0], P[1] - m[1]); if (d < best.d) best = { d, t }; } if (best.d > worstKey) { worstKey = best.d; keyAt = kt; } if (best.t < prevT) order = false; prevT = best.t; }
    check(far <= CAV_PATH_LIMIT && worstKey <= TRACK_LIMIT && order, `${u}: by the simulator's places (its pace is not kept: the gallop): every key place passed within ${worstKey.toFixed(1)} m (worst its t ${keyAt}), in order ${order ? 'yes' : 'NO'}; at most ${far.toFixed(1)} m from its track's path (at ${at.toFixed(1)} s; the limit ${CAV_PATH_LIMIT} m for a troop that gallops past a corner, ${TRACK_LIMIT} m for its places)`); }
  for (const u of UNITS.filter(x => !CAV.includes(x))) { let far = 0, at = 0; for (let t = 0; t <= 1.0001; t += .025) { const m = mid(u, simT(t)); if (!m) continue; let best = Infinity; for (let q = 0; q <= 1.0001; q += .005) { const p = simAt(u, q); best = Math.min(best, Math.hypot(p[0] - m[0], p[1] - m[1])); } const p = simAt(u, t), d = Math.hypot(p[0] - m[0], p[1] - m[1]), off = SIM[u].some(k => Math.abs(k[0] - t) < .013) ? d : best; if (off > far) { far = off; at = t; } }
    check(far <= TRACK_LIMIT, `${u}: at most ${far.toFixed(1)} m from the simulator's track (at its t ${at.toFixed(3)}; the limit ${TRACK_LIMIT} m)`); } }
const inShot = id => { const i = CUT.findIndex(q => q.id === id); return [CUT[i].at, CUT[i + 1]?.at ?? CUT.end]; };
const first = (A, Bu, f = () => true) => [...B.blows].sort((p, q) => p.t - q.t).find(b => f(b) && ((A.includes(B.men[b.by].unit) && Bu.includes(B.men[b.to].unit)) || (A.includes(B.men[b.to].unit) && Bu.includes(B.men[b.by].unit))));
{ const c = first(['qiCav1', 'qiCav2'], ['rdCav']), [a, b] = inShot('ridersAfter'); check(c && c.t >= a + 4 / 30 && c.t < b - .2, `the troops' first blows (${c?.t.toFixed(2)} s) come in the shot of the troops through each other (${a.toFixed(2)}-${b.toFixed(2)})`); }
{ const [a, b] = inShot('chaseHit'), h = B.downs.find(d => d.id === CHASE.victim); check(h && h.t >= a + 3 / 30 && h.t < b - .2, `the raider the horse-archer shoots comes off at ${h?.t.toFixed(2)} s, inside the shot of it (${a.toFixed(2)}-${b.toFixed(2)}), the release at ${CHASE.release.toFixed(3)} in the draw's`); }
{ const SB = strikeBlows(B), [a, b] = inShot('strike'), [c, d] = inShot('strikeBowl'); check(SB.cut && SB.cut.t >= a + 8 / 30 && SB.cut.t < b, `the cut from the saddle (${SB.cut ? B.men[SB.cut.by].id + ' on ' + B.men[SB.cut.to].id : '-'}, ${SB.cut?.t.toFixed(2)} s) 8 frames or more into its shot (${a.toFixed(2)}-${b.toFixed(2)})`);
  check(SB.bowl && SB.bowl.t >= c + 4 / 30 && SB.bowl.t < d, `the man bowled over (${SB.bowl ? B.men[SB.bowl.by].id + ' on ' + B.men[SB.bowl.to].id : '-'}, ${SB.bowl?.t.toFixed(2)} s) inside its shot (${c.toFixed(2)}-${d.toFixed(2)})`); }
// (round 04, critic 1's F2 and gap E: a horse in a charge, a pass, a pursuit, a wheel or a strike under its gallop band is what the user named:
//  "the horses are too slow and show far less momentum". The median speed of the horses each shot is about, against cineRide.gaitBand('gallop').)
{ const band = size => R.gaitBand('gallop', size), med = (ids, a, b) => { const v = []; for (let t = a; t < b; t += 1 / 30) for (const id of ids) { const h = B.horseOf(id, t); if (h.ridden !== false) v.push(h.speed); } v.sort((p, q) => p - q); return v[v.length >> 1] ?? 0; };
  const unitIds = (u, f = () => true) => B.men.filter(m => m.unit === u && m.kind === 'horse' && f(m)).map(m => m.id);
  const SHOTS = [['cavMeet', ['qiChamp:0'], 1.42], ['cavMeet', ['rdChamp:0'], 1.22], ['joust', ['qiChamp:0'], 1.42], ['cavLens', unitIds('qiCav2', m => m.row === 0), 1.42], ['ridersAfter', unitIds('qiCav1'), 1.42], ['ridersAfter', unitIds('rdCav'), 1.22],
    ['driven', unitIds('qiChase'), 1.42], ['driven', unitIds('rdCav'), 1.22], ['chaseDraw', [CHASE.archer], 1.42], ['chaseHit', [CHASE.victim], 1.22], ['wheel', unitIds('qiCav2', m => m.row === 0), 1.42]];
  for (const [id, ids, size] of SHOTS) { const [a, b] = inShot(id), [lo, hi] = band(size), m = med(ids, a, b); check(m >= lo - .3 && m <= hi, `${id}: the horses it is about (${ids.length > 2 ? ids[0].split(':')[0] : ids.join(', ')}) at a median ${m.toFixed(1)} m/s, a gallop for a horse of ${size} (${lo.toFixed(1)}-${hi.toFixed(1)}; the horse test's troop 14.6)`); }
  { const RR = rearOf(B); check(!!RR, `a rider of the hammer pulled up to a rear in its shot: ${RR ? RR.id + ' at ' + RR.stop.map(x => x.toFixed(1)).join(', ') : 'none free'}`); }
  { const SB = strikeBlows(B), h = SB.cut && B.horseOf(SB.cut.by, SB.cut.t); check(h && h.speed >= 9.5, `the cut from the saddle at ${h?.speed.toFixed(1)} m/s (the critic: 10 or more on the first blow, slowing only in the mass)`); } }
{ const [a, b] = inShot('joust'), d = frames(JOUST.t, a); check(d >= 12 && JOUST.t < b - .3, `the champions pass ${d} frames into the joust's shot (the blade's wind-up, 13 frames, in it)`); }
{ const c = first(QI_INF, RD_INF), cav = first(['qiCav1', 'qiCav2', 'qiChamp'], ['rdCav', 'rdChamp']); check(c && cav && c.t > cav.t, `the anvil locks (${c?.t.toFixed(2)} s) after the cavalry meets (${cav?.t.toFixed(2)} s): the film can show the cavalry fight first`); }
{ const [a, b] = inShot('archers'), n = B.arrows.filter(x => x.t0 >= a && x.t0 < b).length; check(n >= 6, `${n} arrows loosed inside the archers' shot`); }
{ const [a, b] = inShot('struck'), n = B.arrows.filter(x => x.into === 'body' && x.hitAt >= a && x.hitAt < b).length; check(n >= 2, `${n} arrows arrive in men inside the shot of the struck raiders (FR 10:13.00-10:13.20: two)`); }
{ const [a, b] = inShot('footMeet'), n = B.blows.filter(x => ['qiSkirm', 'rdSkirm'].includes(B.men[x.by].unit) && x.t >= a && x.t < b).length; check(n >= 2, `${n} blows between the bands inside the shot on the snow`); }
{ const [a, b] = inShot('strike'), n = B.blows.filter(x => x.mounted && x.t >= a && x.t < b).length; check(n >= 2, `${n} raiders struck in the back by the hammer inside the shot of the strike (the simulator's t .85)`); }
{ const [a, b] = inShot('unseat'), n = B.downs.filter(x => x.rider && x.t <= b).length; check(n >= 1, `${n} rider down (the champion) by the end of the shot of him on the snow`); }
{ const [a, b] = inShot('ridersAfter'), n = B.downs.filter(x => x.rider && x.t <= b).length; check(n >= 2, `${n} riders down by the end of the shot of the troops through each other`); }
{ const t = ST.round + .9, ok = ['qiCav1', 'qiCav2'].every(u => { const m = B.list(u, t).filter(q => q.dead < .5); return m.length && m.reduce((a, q) => a + q.x, 0) / m.length > 10; }); check(ok, `the hammer is behind the raider line (its middle east of x 10) in the shot that shows it rounding the line`); }

// ---- every lens against every man (a lens inside a man, a horse or the ground shows nothing but what it is in)
say('\nEvery shot\'s lens against every man, sampled every 3 frames (nearest body, m; under 0.3 is inside it):');
for (let i = 0; i < CUT.length; i++) {
  const s = CUT[i], end = CUT[i + 1]?.at ?? CUT.end; let worst = { d: Infinity, who: '', t: 0 }, low = Infinity;
  for (let t = s.at; t < end; t += 3 * F) {
    const c = CAMS[s.id](t); low = Math.min(low, c.pos.y - GY);
    if (t >= ST.cavMeet && t < ST.cavLens) { J.draw(t); for (const h of [J.mounts.q.horse, J.mounts.r.horse]) { const d = Math.hypot(c.pos.x - h.position.x, c.pos.z - h.position.z) - 1.1; if (d < worst.d) worst = { d, who: h.name, t }; } }
    for (const id of FI.shown(t)) for (const fig of FI.who(id)) { FI.draw(id, t); const p = fig.hips.getWorldPosition(c.pos.clone()), d = Math.hypot(c.pos.x - p.x, c.pos.z - p.z) - .45; if (d < worst.d) worst = { d, who: fig.name, t }; }
    for (const m of B.men) { const st = B.state(m.idx, t); if (st.hidden) continue; const horse = m.kind === 'horse' && !st.down, r = horse ? 1.1 : .45, h = st.down ? .5 : horse ? 2.9 : 2.0, dxz = Math.hypot(c.pos.x - st.x, c.pos.z - st.z) - r, dy = c.pos.y - GY > h ? c.pos.y - GY - h : 0, d = Math.hypot(Math.max(0, dxz), dy); if (d < worst.d) worst = { d, who: m.id, t }; }
  }
  const flag = worst.d < .3 || low < .15 ? '  <-- ' : '';
  const spots = [CAMS[s.id].spot, ...(CAMS[s.id].parts ?? []).map(q => q.spot)].filter(Boolean);
  say(`  ${s.at.toFixed(2).padStart(6)} ${s.id.padEnd(12)}${spots.length ? ' clearSpot ' + spots.map(q => q.clear.toFixed(2)).join('/') + ' m, its line to the subject crossed ' + spots.map(q => Math.round((q.blocked ?? 0) * 100) + '%').join('/') + ' of the shot,' : ''} nearest ${worst.d.toFixed(2)} m (${worst.who} at ${worst.t.toFixed(2)}), lowest ${low.toFixed(2)} m${flag}`);
  if (flag) checks.push({ ok: false, text: `lens of ${s.id}: ${worst.d.toFixed(2)} m from ${worst.who}` });
}

// ---- how many men each shot holds at its middle, and how many of them are acting (in a blow, running, falling): the
//      reference's tiles (FR 9:58.2: 8 in the frame, 5 acting; 10:44.5: 30 and more small in a band)
say(''); say('What each shot holds at its middle (men inside the lens frustum and nearer than 120 m; acting: in a blow, running over 2 m/s or falling):');
for (let i = 0; i < CUT.length; i++) { const s = CUT[i], end = CUT[i + 1]?.at ?? CUT.end, t = (s.at + end) / 2, c = CAMS[s.id](t), fwd = c.look.clone().sub(c.pos).normalize(), tanV = Math.tan(c.fov * Math.PI / 360), tanH = tanV * 16 / 9;
  let n = 0, acting = 0, near = 0; for (const m of B.men) { const st = B.state(m.idx, t); if (st.hidden) continue; const d = { x: st.x - c.pos.x, y: GY + 1 - c.pos.y, z: st.z - c.pos.z }, along = d.x * fwd.x + d.y * fwd.y + d.z * fwd.z; if (along < .5 || along > 120) continue;
    const right = { x: -fwd.z, z: fwd.x }, rn = Math.hypot(right.x, right.z) || 1, lat = (d.x * right.x + d.z * right.z) / rn, up = d.y - fwd.y * along; if (Math.abs(lat) > along * tanH || Math.abs(up) > along * tanV * 1.2) continue;
    n++; if (along < 12) near++; if (st.attack > 0 || st.speed > 2 || (st.dead > 0 && st.dead < 1)) acting++; }
  say(`  ${s.at.toFixed(2).padStart(6)} ${s.id.padEnd(12)} ${String(n).padStart(4)} men in the frame, ${String(near).padStart(3)} within 12 m, ${String(acting).padStart(4)} acting`); }

// ---- the check
const fc = first(QI_INF, RD_INF)?.t ?? PT.anvilLocks;
const audit = AB.auditArmy(B, { clashes: QI_INF.map((a, k) => ({ a, b: RD_INF[k], from: fc + 2, to: PT.rout })), step: 2 });
const kinds = {}; for (const f of audit) kinds[f.kind] = (kinds[f.kind] ?? 0) + 1;
say(`\nauditArmy: ${audit.length ? Object.entries(kinds).map(([k, n]) => `${k} ${n}`).join(', ') : 'clean'}`);
for (const f of audit.slice(0, 20)) say(`  ${f.kind.padEnd(12)} ${f.who.padEnd(24)} ${f.from.toFixed(2)}-${(+f.to).toFixed(2)} ${f.detail}`);
// ---- walking in the battle, as a viewer reads it (the user's rule of 2026-11-28 20:00: "during battle, soldiers should rush, not walk. Similarly
// horse need to run fast, not walk"; critic 2, round 05: the whole battle, in the lens, no blanket windows): every shot, every 0.2 s, every man inside
// the lens and at least 8% of the frame's height, moving over 0.75 m/s and under 3.5 m/s on foot or 11 m/s on a horse, not in a fight's pair, not down,
// outside the walks the plan declares (WALKS, each with the reason the picture shows). The closed tests' runners go 5.6-6 m/s, the horse test's gallop 14.5-15.6.
{ const WALKS = PLAN.WALKS ?? [], dt = .2, declared = (m, t) => WALKS.find(w => w.units.includes(m.unit) && t >= w.from && t < w.to);
  say(`\nWalking in the lens (a man over 8% of the frame's height moving under 3.5 m/s on foot or 11 m/s on a horse, outside WALKS; readable walkers a frame):`);
  let worstShot = null;
  for (let i = 0; i < CUT.length; i++) { const sh = CUT[i], end = CUT[i + 1]?.at ?? CUT.end; let frames = 0, slow = 0, ok = 0, worst = null;
    for (let t = sh.at + .05; t < end; t += dt) { frames++; const c = CAMS[sh.id](t), fwd = c.look.clone().sub(c.pos).normalize(), tanV = Math.tan(c.fov * Math.PI / 360), tanH = tanV * 16 / 9, right = { x: -fwd.z, z: fwd.x }, rn = Math.hypot(right.x, right.z) || 1;
      for (const m of B.men) { const st = B.state(m.idx, t); if ((st.down && t >= st.down.t) || st.pair || (st.dead ?? 0) > 0) continue;
        const d = { x: st.x - c.pos.x, y: GY + 1 - c.pos.y, z: st.z - c.pos.z }, along = d.x * fwd.x + d.y * fwd.y + d.z * fwd.z; if (along < .5) continue;
        const lat = (d.x * right.x + d.z * right.z) / rn, up = d.y - fwd.y * along; if (Math.abs(lat) > along * tanH || Math.abs(up) > along * tanV * 1.2) continue;
        const share = (m.kind === 'horse' ? 2.6 : 1.85) / (2 * along * tanV); if (share < .08) continue;
        const w0 = B.where(m.idx, t - dt / 2), w1 = B.where(m.idx, t + dt / 2), v = Math.hypot(w1.x - w0.x, w1.z - w0.z) / dt; if (v < .75 || v >= (m.kind === 'horse' ? (m.side === 'rd' ? 10.2 : 11) : 3.5)) continue;   // (a raider horse of 1.22 gallops from 10.2 m/s: cineRide's band at its size)
        // (a man answering the hammer (react: braced, stepping off its lane) moves for a reason the picture shows; so does a horse in the press of the enemy's foot)
        if (st.react) { ok++; continue; } if (m.kind === 'horse' && B.men.some(o => o.kind !== 'horse' && o.side !== m.side && (() => { const so = B.state(o.idx, t); return !(so.dead > 0) && Math.hypot(so.x - st.x, so.z - st.z) < 3.5; })())) { ok++; continue; }
        if (declared(m, t)) { ok++; continue; } slow++; if (!worst || share > worst.share) worst = { id: m.id, t, v, share }; } }
    const mean = slow / Math.max(1, frames); if (!worstShot || mean > worstShot.mean) worstShot = { id: sh.id, mean };
    if (slow || ok) say(`  ${sh.at.toFixed(2).padStart(6)} ${sh.id.padEnd(12)} ${mean.toFixed(1).padStart(5)} undeclared, ${(ok / Math.max(1, frames)).toFixed(1).padStart(5)} declared${worst ? ` (the largest ${worst.id} at ${worst.t.toFixed(1)} s, ${worst.v.toFixed(1)} m/s, ${Math.round(worst.share * 100)}% of the height)` : ''}`); }
  for (const w of WALKS) say(`  declared: ${w.units.join(', ')} ${w.from}-${w.to} s: ${w.why}`);
  check(!worstShot || worstShot.mean <= 1, `walking in the lens: at most one readable walker a frame in any shot (the worst ${worstShot?.id ?? '-'}, ${(worstShot?.mean ?? 0).toFixed(1)})`);
  // (critic 2's mutation probe: these broke in a scratch copy of the plan and nothing failed)
  const melee = Object.entries(B.plans).filter(([, q]) => q.melee !== undefined && !q.hold);
  check(melee.length > 0 && melee.every(([, q]) => (q.huntSpeed ?? 3.6) >= 5.6), `every unit that breaks into single fights runs at its man: huntSpeed ${melee.map(([u, q]) => u + ' ' + (q.huntSpeed ?? 3.6)).join(', ')} (5.6 or more)`);
  const bandV = ['qiSkirm', 'rdSkirm'].map(u => { const ms = B.men.filter(m => m.unit === u); let sum = 0, n = 0; for (const m of ms) for (let t = PT.bandsMeet - 2.5; t < PT.bandsMeet - .3; t += .2) { const w0 = B.where(m.idx, t), w1 = B.where(m.idx, t + .2); sum += Math.hypot(w1.x - w0.x, w1.z - w0.z) / .2; n++; } return sum / Math.max(1, n); });
  check(bandV.every(v => v >= 4.5), `the bands run in to their meeting: ${bandV.map(v => v.toFixed(1)).join(' and ')} m/s over its last 2.5 s (4.5 or more)`);
  check(RD_INF.every(u => B.plans[u]?.react?.to?.length), 'the raider blocks see the hammer coming (react, on each block)');
  check(['qiCav1', 'qiCav2'].every(u => B.plans[u]?.swing), 'the hammer\'s riders cut from the saddle as they strike (swing, on each troop)'); }
say(`\n${checks.filter(c => !c.ok).length} of ${checks.length} plan checks fail.`);

// ---- the map from above
if (args.map) {
  const W = 1600, H = 1260, S = 8, ox = -FIELD.x[0] * S + 20, oz = -FIELD.z[0] * S + 20, img = Buffer.alloc(W * H * 3, 0xf2);
  const P = (x, z) => [Math.round(ox + x * S), Math.round(oz + z * S)];
  const dot = (x, y, c, r = 1) => { for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) { const X = x + a, Y = y + b; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const o = (Y * W + X) * 3; img[o] = c[0]; img[o + 1] = c[1]; img[o + 2] = c[2]; } };
  const line = (a, b, c, r = 0) => { const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1); for (let i = 0; i <= n; i++) dot(Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), c, r); };
  const COL = { qiInf1: [120, 150, 220], qiInf2: [120, 150, 220], qiInf3: [120, 150, 220], qiArch1: [150, 190, 240], qiArch2: [150, 190, 240], qiCav1: [40, 170, 170], qiCav2: [40, 170, 170], qiChamp: [20, 120, 120], rdInf1: [210, 150, 120], rdInf2: [210, 150, 120], rdInf3: [210, 150, 120], rdCav: [230, 180, 90], rdChamp: [200, 140, 60], qiSkirm: [20, 60, 200], rdSkirm: [200, 60, 20] };
  for (const m of B.men) { let prev = null; for (let t = 0; t <= PT.end; t += .5) { const w = B.where(m.idx, t), p = P(w.x, w.z); if (prev) line(prev, p, COL[m.unit]); prev = p; } }
  for (const d of B.downs) { const w = B.where(d.id, d.t + 1), p = P(w.x, w.z); dot(p[0], p[1], d.side === 'qi' ? [20, 60, 160] : [140, 40, 20], 2); }
  for (const s of CUT) { const c = CAMS[s.id](s.at + .3), p = P(c.pos.x, c.pos.z), q = P(c.look.x, c.look.z); line(p, q, [60, 60, 60]); dot(p[0], p[1], [0, 0, 0], 3); }
  for (const [x, z] of [[FIELD.haldor[0], FIELD.haldor[1]], [FIELD.chief[0], FIELD.chief[1]]]) { const p = P(x, z); dot(p[0], p[1], [200, 160, 20], 4); }
  // grid every 20 m
  for (let x = Math.ceil(FIELD.x[0] / 20) * 20; x <= FIELD.x[1]; x += 20) line(P(x, FIELD.z[0]), P(x, FIELD.z[1]), [215, 215, 215]);
  for (let z = Math.ceil(FIELD.z[0] / 20) * 20; z <= FIELD.z[1]; z += 20) line(P(FIELD.x[0], z), P(FIELD.x[1], z), [215, 215, 215]);
  const ppm = Buffer.concat([Buffer.from(`P6 ${W} ${H} 255\n`), img]), tmp = args.map.replace(/\.png$/, '.ppm');
  mkdirSync(path.dirname(args.map), { recursive: true }); writeFileSync(tmp, ppm);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', tmp, args.map]);
  say(`\nmap: ${args.map} (x east, z south down the page, a grid line every 20 m; routes by unit: Qi foot blue, archers light blue, Qi riders teal, raider foot rust, raider riders amber; squares where men fell; black dots the lenses, a line to what each looks at; gold: Haldor and the chief)`);
}
if (args.out) writeFileSync(args.out, out.join('\n') + '\n');
