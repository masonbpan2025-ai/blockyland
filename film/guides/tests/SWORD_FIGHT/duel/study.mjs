// The sword-duel skill test without a browser: the film's own moves and cameras (src/cinema/skillTests/
// swordDuelMoves.js) played by plain box figures holding the game's real item sprites.
//   node film/scripts/acting-strip.mjs film/guides/tests/SWORD_FIGHT/duel/study.mjs [name,name...] --out=<dir>
// `node film/guides/tests/SWORD_FIGHT/duel/study.mjs` by itself runs the checks that need no picture, on the SCENE
// clock (the fight at full speed, 30 keys a second; the film slows parts of it): where every pair was stood,
// auditBlows with the sword rules, what each cut is, the tempo (frames from contact to contact), the shots' lengths,
// the slow-motion stretches, how far each body travels in a frame, feet that slide, blades through the other body.
//   --slides lists every sliding frame; --blows lists every blow with its measures; --shots lists the shots.
import * as T from 'three';
import { pathToFileURL } from 'node:url';
import { poseFigure } from '../../../../../src/cinema/ironFigure.js';
import * as A from '../../../../../src/cinema/cineActing.js';
import * as S from '../../../../../src/cinema/cineSwordFight.js';
import { paceOf, FIGHT_PACE } from '../../../../../src/cinema/cineCamera.js';
import { bodiesInto } from '../../../../../src/cinema/cineInto.js';
import { lowestOf } from '../../../../../src/cinema/cineAcrobatics.js';
import { createMoves } from '../../../../../src/cinema/skillTests/swordDuelMoves.js';
import { SWORD_DUEL_STORY as story, FR, SLOW, warp, filmOf } from '../../../../../src/cinema/skillTests/swordDuelStory.js';
import { boxFigure, itemWeapon, armour } from '../../../../scripts/acting-strip-lib.mjs';

export const GY = 3, F = 1 / 30;
const yue = boxFigure({ name: 'yue', tall: .98, wide: .46 }); itemWeapon(yue, 'R', 'iron_sword', { length: 1.12, depth: .06 });
const tao = boxFigure({ name: 'tao', tall: 1.10, wide: .58 }); itemWeapon(tao, 'L', 'golden_sword', { length: 1.05, depth: .06 }); armour(tao, { helmet: false });
for (const f of [yue, tao]) { A.gripAtGuard(f.props.weapon); f.userData.hero = true; }
export const cast = [yue, tao];
const pose = (fig, w, t, q = {}) => { fig.visible = true; poseFigure(fig, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase, run: w.run, y: q.y ?? GY, ...q, stride: (q.stride ?? 1) * (w.stride ?? 0) }); fig.userData.gait = { lie: q.lie, skid: q.skid, stride: w.stride ?? 0, down: q.down }; };
globalThis.DUEL_DEBUG = process.argv.includes('--debug'); // (every stand of every pass)
export const moves = createMoves({ yue, tao }, { GY, pose });
const shotOf = t => { const i = moves.shots.findLastIndex(s => t >= s.at - 1e-9); return [moves.shots[Math.max(0, i)], moves.shots[i + 1]?.at ?? story.duration]; };
/** Pose the film at film time t. */
export function renderAt(t) { moves.direct.duel(t); for (const a of cast) a.updateMatrixWorld(true); return cast; }
/** Pose the scene at scene time s. */
export function sceneAt(s) { moves.scene(s); for (const a of cast) a.updateMatrixWorld(true); return cast; }
const filmCam = t => { const [shot] = shotOf(t); renderAt(t); return shot.cam(t); };
const fr = f => filmOf(f);
const STEP = process.argv.includes('--30') ? F : F / 2; // (--30: every other displayed frame, for a quick read)
const through = (name, f0, f1, o = {}) => ({ name, from: fr(f0), to: fr(f1), step: STEP, pose: renderAt, camera: filmCam, ground: GY, w: 384, h: 216, cols: 10, ...o });
const midOf = t => { const a = moves.marks.at('Y', t), b = moves.marks.at('T', t); return [(a.x + b.x) / 2, (a.z + b.z) / 2]; };
const lineAz = t => { const a = moves.marks.at('Y', t), b = moves.marks.at('T', t); return Math.atan2(b.z - a.z, b.x - a.x); };
/** Square-on to the pair's line, at the line's own angle read at the stretch's middle. */
const fromSide = (name, f0, f1, o = {}, { d = 7, h = 1.0, fov = 36, up = 1.1, at = (f0 + f1) / 2, who = null } = {}) => { const az = lineAz(fr(at)) + Math.PI / 2; return { ...through(name, f0, f1, { step: F, cols: 8, ...o }), camera: t => { const p = who ? (m => [m.x, m.z])(moves.marks.at(who, t)) : midOf(t); return { pos: [p[0] + Math.cos(az) * d, GY + h, p[1] + Math.sin(az) * d], look: [p[0], GY + up, p[1]], fov }; } }; };
const fromTop = (name, f0, f1, o = {}) => ({ ...through(name, f0, f1, { step: F, cols: 8, ...o }), camera: t => { const m = midOf(t); return { pos: [m[0], GY + 9, m[1] + .01], look: [m[0], GY, m[1]], fov: 44 }; } });
export const studies = [
  // the whole film through its own cameras, every displayed frame (60 a second), by part
  through('f1_opening', FR.open, FR.go + 4), through('f2_part1', FR.go + 4, FR.hop + 6), through('f3_part2', FR.hop + 6, FR.r2b[3] - 7), through('f4_part3', FR.r2b[3] - 7, FR.shove + 19),
  through('f5_part4', FR.shove + 19, FR.kick + 21), through('f6_part5', FR.kick + 21, FR.off4 + 3), through('f7_part6', FR.off4 + 3, FR.roll - 11), through('f8_part7', FR.roll - 11, FR.chop - 8), through('f9_part8', FR.chop - 8, FR.charge - 10), through('f10_end', FR.charge - 10, FR.end),
  // the whole film every 4th displayed frame (a quick read)
  through('all', 0, FR.end, { step: 2 * F, cols: 12, w: 320, h: 180 }),
  // the moves that turn a body over, through the film's own cameras and on its own clock, every 30th of a second
  through('c1_flip', FR.off1 + 2, FR.hop + 12, { step: F, cols: 8 }), through('c2_thrown', FR.leap + 4, FR.shove + 24, { step: F, cols: 8 }), through('c3_kicked', FR.kick - 4, FR.kick + 24, { step: F, cols: 8 }),
  through('c4_over', FR.off4 + 2, FR.roll - 11, { step: F, cols: 8 }), through('c5_vault', FR.roll + 12, FR.chop - 8, { step: F, cols: 8 }), through('c6_dive', FR.chop - 10, FR.stare + 2, { step: F, cols: 8 }),
  through('c7_leap', FR.r2b[3] - 8, FR.leap + 4, { step: F, cols: 8 }), through('c8_roll', FR.roll - 12, FR.roll + 16, { step: F, cols: 8 }), through('c9_knock', FR.charge - 6, FR.cut + 44, { step: F, cols: 8 }), through('c5a', FR.vault - 9, FR.vault + 3, { step: F, cols: 6 }), through('c9w', FR.cut, FR.cut + 14, { step: F * 2, cols: 4 }), through('c9s', FR.cut + 8, FR.cut + 44, { step: F * 2, cols: 6 }), through('c1a', FR.hop - 11, FR.hop + 2, { step: F, cols: 7 }), through('c6a', FR.chop - 10, FR.chop + 4, { step: F, cols: 7 }), through('c10a', FR.r4[2] - 10, FR.r4[2] + 4, { step: F, cols: 7 }),
  // every scene frame of each part square-on, and from above
  fromSide('s1_lunge', FR.go, FR.hop + 10, {}, { d: 9 }), fromSide('s2_dash', FR.dash2 - 10, FR.r2b[3] + 6, {}, { d: 8 }), fromSide('s3_leap', FR.r2b[3] + 2, FR.shove + 24, {}, { d: 9, up: 1.4 }),
  fromSide('s4_spin', FR.dash3 - 10, FR.kick + 24, {}, { d: 9 }), fromSide('s5_take', FR.kick + 20, FR.off4 + 6, {}, { d: 8 }), fromSide('s6_end', FR.off4, FR.stare + 4, {}, { d: 9 }), fromSide('s7_end', FR.stare, FR.lowers + 20, {}, { d: 10 }),
  fromTop('t_all', 0, FR.end, { step: 3 * F, cols: 12, w: 300, h: 300 }),
  // the moves that turn a body over (cineAcrobatics.js), every scene frame on the SCENE clock (no slow motion), square-on to the line the pair had as each began
  ...[['a1_flip', FR.hop - 7, FR.hop + 10, { d: 6.5, up: 1.2 }], ['a2_thrown', FR.shove - 1, FR.shove + 20, { d: 8, up: 1.2, who: 'Y' }], ['a3_kicked', FR.kick - 1, FR.kick + 28, { d: 8, who: 'T' }],
    ['a4_over', FR.barrel - 9, FR.barrel + 27, { d: 8.5, up: 1.5 }], ['a5_vault', FR.vault - 12, FR.vault + 24, { d: 9.5, up: 2.0, h: 1.2, fov: 42 }], ['a6_dive', FR.chop - 11, FR.chop + 16, { d: 8, up: 1.3 }],
    ['a7_leap', FR.r2b[3] - 8, FR.leap + 4, { d: 8, up: 1.5 }], ['a8_roll', FR.roll - 14, FR.roll + 20, { d: 8, up: 1.0 }], ['a9_knock', FR.cut - 8, FR.cut + 28, { d: 9.5, up: 1.2 }], ['a9_fly', FR.cut - 2, FR.cut + 16, { d: 6, up: 1.2, who: 'T' }]]
    .map(([name, f0, f1, o]) => { const s = fromSide(name, f0, f1, {}, { ...o, at: f0 }), cam = s.camera; return { ...s, from: f0 * F, to: f1 * F, step: F, pose: sceneAt, camera: t => cam(warp.film(t)), w: 512, h: 288, cols: 6 }; }),
];

// ------------------------------------------------------------------ the checks that need no picture
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const V = () => new T.Vector3(), arg = k => process.argv.includes(k), END = FR.end * F;
  console.log(`film ${story.duration} s at ${story.fps} fps; scene ${END.toFixed(2)} s; slow motion: ${SLOW.map(s => `${s.name} film ${s.t0.toFixed(2)}-${s.t1.toFixed(2)} (${s.film} frames at 30) at 1/${Math.round(1 / s.rate)}`).join('; ')}`);
  console.log('where each pair was stood (the kit, not typed marks):'); for (const [k, s] of Object.entries(moves.marks.stands)) if ((!s.lands && !/;/.test(k) && !/ducks|leans|steps back|hops|spins|over it/.test(k)) || arg('--blows')) console.log(`  ${k.padEnd(60)} ${s.lands ? 'lands ' : 'DOES NOT LAND'} depth ${s.depth === null ? '-' : (s.depth * 100).toFixed(1) + ' cm'}${s.along !== null && s.along !== undefined ? `, at ${s.along} of the blade` : ''}${s.miss !== null ? `, parry ${(s.miss * 100).toFixed(1)} cm off` : ''}, ${s.apart} m apart`);
  { const onBlade = moves.blows.filter(b => b.on !== 'air' && b.kind === 'cut').map(b => Object.entries(moves.marks.stands).find(([k]) => k.endsWith(b.name))?.[1]).filter(Boolean); console.log(`  ${onBlade.length} blows stood onto a blade or a body, ${onBlade.filter(s => !s.lands).length} that do not land (the ${moves.blows.filter(b => b.on === 'air').length} dodged blows are stood for the body and then held off it)`); }
  // (not audited as a swing: a blade carried over by a body that turns in the air (blow.aerial); its arm does not swing it)
  const found = S.auditBlows({ render: sceneAt, blows: moves.blows.filter(b => !b.aerial), fighters: cast, from: FR.go * F, to: (FR.cut + 30) * F, swords: true });
  if (arg('--blows')) for (const b of moves.blows) { const cut = b.kind === 'cut' ? S.measureCut({ render: sceneAt, at: b.at, by: b.by, to: b.to, on: b.on === 'air' ? 'body' : b.on, stop: 0 }) : null;
    console.log(' ', String(b.f).padStart(4), `${b.name} [${b.plane ?? b.kind} -> ${b.on}]`.padEnd(74), cut ? `along ${cut.along ?? '-'} depth ${cut.depth === null ? '-' : (cut.depth * 100).toFixed(1)} edge ${cut.edge} sweep ${cut.sweep} through ${cut.through}` : ''); }
  const hard = found.filter(f => !f.report), soft = found.filter(f => f.report);
  console.log(hard.length ? `auditBlows: ${hard.length} finding(s)\n` + hard.map(f => `  ${f.kind} ${f.who} ${f.at !== undefined ? (f.at / F).toFixed(1) : ''} ${f.name ?? ''}: ${f.why}`).join('\n') : 'auditBlows (with the sword rules): clean');
  if (soft.length) console.log('  reported only:\n' + soft.map(f => `    ${f.kind} ${f.who ?? ''} ${f.at !== undefined ? (f.at / F).toFixed(1) : ''}: ${f.why}`).join('\n'));
  { // VI: a large unsigned sweep can still be a reversal. Measure the blade against the original attack line
    // even after Tao passes overhead, so a change of camera or target bearing cannot mask a backwards swing.
    const cut = moves.blows.find(b => b.f === FR.barrel), [x, z] = cut.line;
    const forward = new T.Vector3(x, 0, z), right = new T.Vector3(-z, 0, x);
    const pass = moves.blows.find(b => b.aerial && b.f > cut.f);
    let last, contact, headY;
    for (let f = cut.f - cut.strike; f <= pass.f; f += .5) {
      sceneAt(f * F);
      const blade = yue.props.tip.getWorldPosition(V()).sub(yue.props.weapon.getWorldPosition(V()));
      const angle = Math.atan2(blade.dot(right), blade.dot(forward)) * 180 / Math.PI;
      if (last !== undefined && angle > last + 1) throw new Error(`VI: blade reverses at frame ${f}`);
      if (f === cut.f) { contact = angle; headY = yue.head.getWorldPosition(V()).y; }
      if (f > cut.f && yue.head.getWorldPosition(V()).y > headY + .05) throw new Error(`VI: Yue rises into the countercut at frame ${f}`);
      last = angle;
    }
    const torso = yue.head.getWorldPosition(V()).sub(yue.hips.getWorldPosition(V()));
    if (contact - last < 90 || torso.dot(forward) <= 0) throw new Error('VI: expected a left follow-through into a forward duck');
    console.log(`VI: ${Math.round(contact - last)} degrees left after contact, ducking forward`);
  }
  { // the tempo: frames from one blow to the next, in runs
    const fs = moves.blows.map(b => b.f), gaps = fs.slice(1).map((f, i) => f - fs[i]), inRun = gaps.filter(g => g <= 12).sort((a, b) => a - b);
    const kinds = {}; for (const b of moves.blows) { const k = b.kind !== 'cut' ? b.kind : b.on === 'blade' ? 'on a blade' : b.on === 'air' ? 'dodged' : 'in a body'; kinds[k] = (kinds[k] ?? 0) + 1; }
    console.log(`blows: ${moves.blows.length} (${Object.entries(kinds).map(([k, n]) => `${n} ${k}`).join(', ')}); gaps in frames at 30 fps: ${gaps.join(' ')}`);
    console.log(`  inside the runs (gaps of 12 or less): median ${inRun[inRun.length >> 1]} frames, ${inRun[0]}-${inRun.at(-1)}; the references: 5-10`); }
  { // every time a body leaves the ground, and why (the user, 2026-12-19: "a jump is done to dodge an attack but there was no sword swing toward the person before he jumped").
    // A jump ANSWERS A SWING AT THE JUMPER: the other's cut is on its way before the take-off (its strike has started) and arrives while the jumper is in the air; or the body is THROWN (a shove, a kick, the one heavy blow on armour).
    const figOf = { Y: yue, T: tao }, flights = [], JUMP = .25; // (metres: under this a foot is a hand off the ground: a run's stride, a skim, a low turn)
    for (const k of ['Y', 'T']) { for (const a of moves.parts.airs[k]) flights.push({ k, f0: a.f0, f1: a.f1, apex: a.apex, what: 'off the ground' });
      for (const o of moves.parts.over[k]) { let top = 0; for (let t = o.from; t <= o.to; t += F / 4) top = Math.max(top, o.dry.up(t)); flights.push({ k, f0: o.from / F, f1: o.to / F, apex: top, what: o.name }); } }
    flights.sort((a, b) => a.f0 - b.f0); const high = flights.filter(j => j.apex >= JUMP), bad = [];
    console.log(`jumps: ${high.length} flights of ${JUMP} m or more (and ${flights.length - high.length} strides, skims and low turns under it: ${flights.filter(j => j.apex < JUMP).map(j => `${figOf[j.k].name} f${+j.f0.toFixed(1)} ${j.apex.toFixed(2)} m`).join(', ')})`);
    for (const j of high) { const me = figOf[j.k];
      const thrown = moves.blows.find(b => b.to === me && (b.kind === 'kick' || b.kind === 'shove' || b.on === 'body') && b.f >= j.f0 - 2.5 && b.f <= j.f0 + 1);
      const swing = thrown ? null : moves.blows.find(b => b.to === me && b.kind === 'cut' && b.on === 'air' && b.f > j.f0 - 1e-6 && b.f <= j.f1 + 1e-6);
      const own = moves.blows.filter(b => b.by === me && b.kind === 'cut' && b.f > j.f0 && b.f <= j.f1 + .01);
      const lead = swing ? +(j.f0 - (swing.f - (swing.strike ?? 3))).toFixed(2) : null, late = swing && lead < 1; if (!thrown && (!swing || late)) bad.push(j);
      console.log(`  ${me.name.padEnd(4)} f${(+j.f0.toFixed(1) + '-' + +j.f1.toFixed(1)).padEnd(9)} film ${fr(j.f0).toFixed(2)}-${fr(j.f1).toFixed(2)} s, ${j.apex.toFixed(2)} m up (${j.what}): `
        + (thrown ? `THROWN by ${thrown.n}: ${thrown.name}` : swing ? `${late ? 'LATE SWING: ' : ''}answers ${swing.n} (${swing.name}): its strike starts ${+lead.toFixed(1)} frame(s) before the take-off and its blade arrives ${+(swing.f - j.f0).toFixed(1)} frames into the flight` : 'NO SWING AT THE JUMPER')
        + (own.length ? `; carries ${own.map(b => `${b.n} (${b.name})`).join(', ')}` : '')); }
    console.log(bad.length ? `  ${bad.length} jump(s) with no swing at the jumper, or a swing that starts after the take-off` : '  every jump answers a swing at the jumper, or is a thrown body');
    // what the blows that throw a body do to it: how far back, how high, along the blow's own line (never toward the one who struck)
    for (const b of moves.blows.filter(b => b.kind === 'kick' || b.kind === 'shove' || b.throws)) { const k = b.to === yue ? 'Y' : 'T', H = k === 'Y' ? 2.09 : 2.35, o = moves.parts.over[k].find(o => o.from / F >= b.f - 2.5 && o.from / F <= b.f + 1); if (!o) continue;
      const p0 = moves.marks.where[k](b.at), p1 = moves.marks.where[k](o.to), p2 = moves.marks.where[k](o.to + 14 * F), a0 = moves.marks.where[k === 'Y' ? 'T' : 'Y'](b.at), l = [p0.x - a0.x, p0.z - a0.z], n = Math.hypot(...l) || 1;
      const back = p => ((p.x - p0.x) * l[0] + (p.z - p0.z) * l[1]) / n; let top = 0; for (let t = o.from; t <= o.to; t += F / 4) top = Math.max(top, o.dry.up(t));
      console.log(`  thrown by ${b.n} (${b.name}): ${back(p1).toFixed(2)} m back through the air (${(back(p1) / H).toFixed(2)} of ${b.to.name}'s height), ${top.toFixed(2)} m up, ${+((o.to - o.from) / F).toFixed(1)} frames; at rest ${back(p2).toFixed(2)} m back (${(back(p2) / H).toFixed(2)} of the height)`); }
  }
  { const sh = moves.shots.map((s, i) => ({ name: s.name, at: s.at, end: moves.shots[i + 1]?.at ?? story.duration })), p = paceOf(sh, { pace: FIGHT_PACE }), len = sh.map(s => s.end - s.at).sort((a, b) => a - b);
    console.log(`shots: ${sh.length}; median ${len[len.length >> 1].toFixed(2)} s, shortest ${len[0].toFixed(2)} s, longest ${len.at(-1).toFixed(2)} s (the references: median 0.6-0.8 s, takes of 1.5-3 s)`);
    if (arg('--shots')) for (const s of sh) console.log(`  ${s.at.toFixed(2).padStart(6)} ${(s.end - s.at).toFixed(2).padStart(5)} s  ${s.name}`);
    if (p.problems.length && arg('--shots')) console.log('  paceOf: ' + p.problems.map(q => q.what).join('; ')); }
  { // how far a body goes in one frame (the references: 0.3-0.6 body heights a frame in a dash)
    const top = { yue: 0, tao: 0 }, when = {}; let was = null;
    for (let f = 0; f <= FR.end; f++) { sceneAt(f * F); const now = cast.map(a => a.hips.getWorldPosition(V())); if (was) cast.forEach((a, i) => { const d = now[i].distanceTo(was[i]); if (d > top[a.name]) { top[a.name] = d; when[a.name] = f; } }); was = now; }
    console.log(`fastest body: yue ${top.yue.toFixed(2)} m a frame (f${when.yue}), tao ${top.tao.toFixed(2)} m a frame (f${when.tao})`); }
  // feet: a fighter on the ground always has one sole that does not move; blades: through the other body, through the holder, under the ground
  let slid = 0, worst = 0; const last = new Map(), inside = [], own = [];
  for (let f = 0; f <= FR.end; f++) {
    const t = f * F; sceneAt(t);
    for (const fig of cast) {
      const now = ['L', 'R'].map(k => A.soleOf(fig, k)), was = last.get(fig), g = fig.userData.gait ?? {}, off = !!(fig.userData.airborne || g.skid || g.lie || g.down || fig.rotation.x !== 0 || fig.rotation.z !== 0);
      last.set(fig, { now, off }); if (!was || off || was.off) continue;
      const d = Math.min(...now.map((p, i) => Math.hypot(p.x - was.now[i].x, p.z - was.now[i].z)));
      if (d > .01) { slid++; worst = Math.max(worst, d); if (arg('--slides')) console.log('   slide', f, fig.name, (d * 100).toFixed(1), 'cm'); }
    }
    for (const [a, b] of [[yue, tao], [tao, yue]]) {
      const hit = moves.blows.find(o => o.by === a && o.to === b && o.on === 'body' && o.kind === 'cut' && t >= o.at - 1e-6 && t <= o.at + 5 * F);
      const c = S.contact(a, b, { hands: false }); if (c.depth > (hit ? (t <= hit.at + 1e-6 ? .085 : .16) : 0)) inside.push(`f${f} ${a.name}'s blade ${(c.depth * 100).toFixed(0)} cm inside ${b.name}'s ${c.part}`);
      const self = S.contact(a, a, { hands: false }); if (self.depth > .02) own.push(`f${f} ${a.name} ${(self.depth * 100).toFixed(0)} cm in ${self.part}`);
      if (!a.userData.gait?.lie && !a.userData.airborne) { const tip = a.props.tip.getWorldPosition(V()); if (tip.y < GY - .02) inside.push(`f${f} ${a.name}'s point ${((GY - tip.y) * 100).toFixed(0)} cm under the ground`); }
    }
  }
  console.log(`feet: ${slid} frame(s) on which both soles of a standing fighter move over 1 cm (worst ${(worst * 100).toFixed(1)} cm)`);
  console.log(inside.length ? `blades through the other body or the ground (${inside.length}):\n  ` + inside.slice(0, 80).join('\n  ') : 'blades: none inside the other body or under the ground');
  console.log(own.length ? `a blade inside its own holder (${own.length}):\n  ` + own.slice(0, 60).join('\n  ') : 'blades: none inside its own holder');
  { // every half scene frame (what a 60 fps film draws): a body through the other body, a body or a blade under the ground, a blade in the other body off a blow
    const bad = [], seen = new Set(), note = (f, key, text) => { if (!seen.has(key + Math.floor(f))) { seen.add(key + Math.floor(f)); bad.push(`f${f} ${text}`); } };
    for (let f = FR.go; f <= FR.cut + 40; f += .5) { const t = f * F; sceneAt(t);
      const touch = moves.blows.some(o => (o.kind === 'kick' || o.kind === 'shove') && t >= o.at - 4 * F && t <= o.at + 2 * F);
      if (!touch) for (const x of bodiesInto(cast, { tol: .05 })) if (!/weapon/.test(x.part ?? '')) note(f, 'into' + (x.part ?? '') + (x.into ?? ''), `${x.who ?? x.a ?? ''}'s ${x.part ?? ''} ${((x.depth ?? 0) * 100).toFixed(0)} cm in ${x.other ?? x.b ?? ''}'s ${x.into ?? x.otherPart ?? ''}`);
      for (const a of cast) { 
        const b = a === yue ? tao : yue, w = a.props.weapon, tip = a.props.tip.getWorldPosition(V()), mid = w.localToWorld(V().set(0, a.props.tip.position.y * .5, 0)); const lowB = Math.min(tip.y, mid.y);
        if (lowB < GY - .02) note(f, 'tip' + a.name, `${a.name}'s blade ${((GY - lowB) * 100).toFixed(0)} cm under the ground`);
        if (f % 1) { const hit = moves.blows.find(o => o.by === a && o.to === b && o.on === 'body' && o.kind === 'cut' && t >= o.at - 1e-6 && t <= o.at + 5 * F), c = S.contact(a, b, { hands: false }); if (c.depth > (hit ? .16 : 0)) note(f, 'blade' + a.name, `${a.name}'s blade ${(c.depth * 100).toFixed(0)} cm inside ${b.name}'s ${c.part}`); } } }
    console.log(bad.length ? `at half frames (${bad.length}):\n  ` + bad.slice(0, 70).join('\n  ') : 'at half frames: no body through the other, nothing under the ground, no blade in the other body');
    if (bad.length && arg('--into')) { sceneAt(parseFloat(bad[0].slice(1)) * F); console.log(JSON.stringify(bodiesInto(cast, { tol: .05 })[0] ?? null)); } }
}
