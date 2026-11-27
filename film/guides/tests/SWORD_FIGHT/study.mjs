// The sword-fight skill test without a browser: the film's own moves and cameras (src/cinema/skillTests/
// swordFightMoves.js) played by plain box figures holding the game's real item sprites, every frame at 30 fps.
//   node film/scripts/acting-strip.mjs film/guides/tests/SWORD_FIGHT/study.mjs [name,name...] --out=<dir>
// `node film/guides/tests/SWORD_FIGHT/study.mjs` by itself runs the checks that need no picture: where every pair was
// stood, auditBlows with the sword rules of round 03 on every declared blow (what each cut is: where on the blade it
// meets, how it arrives, how far it sweeps, how far it goes on), what each blow does to the man it reaches (nobody in
// the air after a blade), feet that slide, blades through the other body (--slides lists every sliding frame).
import * as T from 'three';
import { pathToFileURL } from 'node:url';
import { poseFigure } from '../../../../src/cinema/ironFigure.js';
import * as A from '../../../../src/cinema/cineActing.js';
import * as S from '../../../../src/cinema/cineSwordFight.js';
import { paceOf, FIGHT_PACE } from '../../../../src/cinema/cineCamera.js';
import { createMoves } from '../../../../src/cinema/skillTests/swordFightMoves.js';
import { SWORD_FIGHT_STORY as story, T as AT } from '../../../../src/cinema/skillTests/swordFightStory.js';
import { boxFigure, itemWeapon, shieldBoard, cloak, armour } from '../../../scripts/acting-strip-lib.mjs';

export const GY = 3, F = 1 / 30;
const balin = boxFigure({ name: 'balin', tall: 1.04, wide: .54 }); itemWeapon(balin, 'R', 'iron_sword', { length: 1.05, depth: .06 }); shieldBoard(balin); armour(balin); cloak(balin, { len: .96 });
const raider = boxFigure({ name: 'raider', tall: 1.06 }); itemWeapon(raider, 'L', 'golden_sword', { length: 1.05, depth: .06 }); armour(raider, { helmet: false, pauldrons: [] });
if (A.gripAtGuard && !process.argv.includes('--grip=end')) for (const f of [balin, raider]) A.gripAtGuard(f.props.weapon);
export const cast = [balin, raider];
const pose = (fig, w, t, q = {}) => { fig.visible = true; poseFigure(fig, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase, run: w.run, y: q.y ?? GY, ...q, stride: (q.stride ?? 1) * (w.stride ?? 0) }); fig.userData.gait = { lie: q.lie, skid: q.skid, stride: w.stride ?? 0, down: q.down }; };
export const moves = createMoves({ balin, raider }, { GY, pose });
const TM = moves.times;
const shotOf = t => { const i = moves.shots.findLastIndex(s => t >= s.at); return [moves.shots[Math.max(0, i)], moves.shots[i + 1]?.at ?? story.duration]; };
/** Pose the film at t. Returns the figures to draw. */
export function renderAt(t) {
  const [shot] = shotOf(t);
  moves.direct[shot.scene](t);
  balin.props.shield.visible = moves.shieldUp(t);
  for (const d of moves.drops) d.fig.props.weapon.visible = moves.warp(t) < d.at; // (what has left a hand: the film draws it falling; here it is only gone from the fist)
  for (const a of cast) a.updateMatrixWorld(true);
  return cast.filter(a => a.visible !== false);
}
const filmCam = t => { const [shot, end] = shotOf(t); renderAt(t); return shot.cam(t, (t - shot.at) / (end - shot.at)); };
const through = (name, from, to, o = {}) => ({ name, from, to, pose: renderAt, camera: filmCam, ground: GY, w: 384, h: 216, cols: 8, ...o });
const side = (at, { az = 0, d = 6, h = 1.0, fov = 36, up = 1.2 } = {}) => t => { const p = typeof at === 'function' ? at(t) : at; return { pos: [p[0] + Math.sin(az) * d, GY + h, p[1] + Math.cos(az) * d], look: [p[0], GY + up, p[1]], fov }; };
const midOf = t => { const a = moves.marks.whereA(t), b = moves.marks.whereB(t); return [(a.x + b.x) / 2, (a.z + b.z) / 2]; };
const fromSide = (name, from, to, o = {}, c = {}) => ({ ...through(name, from, to, o), camera: side(c.at ?? midOf, c) });
const fromTop = (name, from, to, o = {}) => ({ ...through(name, from, to, o), camera: t => { const m = midOf(t); return { pos: [m[0], GY + 8, m[1] + .01], look: [m[0], GY, m[1]], fov: 40 }; } });
export const studies = [
  // every act through the film's own cameras, every 3rd frame
  through('act1_all', AT.swing, AT.duel - F, { step: 3 * F }), through('act2_all', AT.duel, AT.shield - F, { step: 3 * F }), through('act3_all', AT.shield, AT.oneShot - F, { step: 3 * F }),
  through('act4_all', AT.oneShot, AT.down - F, { step: 3 * F }), through('act5_all', AT.down, AT.end - F, { step: 3 * F }),
  // every frame of every exchange, from the side (square-on) and through the film's cameras
  fromSide('II_clash_side', TM.T_A1 - 8 * F, TM.T_A3 + 7 * F, { w: 480, h: 270, cols: 6 }, { d: 6 }), through('II_clash', TM.T_A1 - 8 * F, TM.T_A3 + 7 * F, { w: 480, h: 270, cols: 6 }),
  fromTop('II_clash_top', TM.T_A1 - 4 * F, TM.T_A3 + 3 * F, { w: 360, h: 270, cols: 8 }),
  fromSide('II_bind_side', TM.T_OVER - 10 * F, TM.T_STEP + 8 * F, { w: 480, h: 270, cols: 6 }, { d: 6.4 }), through('II_bind', TM.T_OVER - 10 * F, TM.T_STEP + 8 * F, { w: 480, h: 270, cols: 6 }),
  fromSide('II_thrust_side', TM.T_THRUST - 9 * F, TM.T_THRUST + 8 * F, { w: 480, h: 270, cols: 6 }, { d: 6 }), through('II_thrust', TM.T_THRUST - 9 * F, TM.T_THRUST + 8 * F, { w: 480, h: 270, cols: 6 }),
  fromSide('III_board_side', TM.T_BLOCK - 9 * F, TM.T_BLOCK + 8 * F, { w: 480, h: 270, cols: 6 }, { d: 6 }), through('III_board', TM.T_BLOCK - 9 * F, TM.T_BLOCK + 8 * F, { w: 480, h: 270, cols: 6 }),
  fromTop('III_board_top', TM.T_BLOCK - 3 * F, TM.T_BLOCK + 2 * F, { w: 360, h: 270, cols: 6 }),
  fromSide('III_lean_side', TM.T_LEAN - 8 * F, TM.T_SWEEP + 7 * F, { w: 480, h: 270, cols: 6 }, { d: 6 }), through('III_lean', TM.T_LEAN - 8 * F, TM.T_SWEEP + 7 * F, { w: 480, h: 270, cols: 6 }),
  fromTop('III_lean_top', TM.T_LEAN - 3 * F, TM.T_LEAN + 2 * F, { w: 360, h: 270, cols: 6 }),
  fromSide('III_kick_side', TM.T_BASH - 8 * F, TM.T_KICK + 21 * F, { w: 480, h: 270, cols: 6 }, { d: 7.5 }), through('III_kick', TM.T_BASH - 8 * F, TM.T_KICK + 21 * F, { w: 480, h: 270, cols: 6 }),
  through('IV_leap', TM.T_TK - 8 * F, TM.T_LAND + 21 * F, { w: 480, h: 270, cols: 6 }),
  fromSide('IV_blow_side', TM.T_BLOW - 11 * F, TM.T_BLOW + 30 * F, { w: 480, h: 270, cols: 6 }, { d: 7 }), through('IV_blow', TM.T_BLOW - 11 * F, TM.T_BLOW + 30 * F, { w: 480, h: 270, cols: 6 }),
  fromSide('V_end_side', TM.T_DUCK - 8 * F, TM.T_DOWN + 6 * F, { w: 480, h: 270, cols: 6 }, { d: 6.4 }), through('V_end', TM.T_DUCK - 8 * F, TM.T_DOWN + 6 * F, { w: 480, h: 270, cols: 6 }),
  fromTop('V_end_top', TM.T_CUT - 3 * F, TM.T_CUT + 2 * F, { w: 360, h: 270, cols: 6 }),
];

// ------------------------------------------------------------------ the checks that need no picture
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const V = () => new T.Vector3();
  console.log('where each pair was stood (the kit, not typed marks):'); for (const [k, s] of Object.entries(moves.marks.stands)) console.log(`  ${k.padEnd(34)} ${s.lands ? 'lands ' : 'DOES NOT LAND'} depth ${s.depth === null ? '-' : (s.depth * 100).toFixed(1) + ' cm'}${s.along !== null && s.along !== undefined ? `, at ${s.along} of the blade` : ''}${s.miss !== null ? `, parry ${(s.miss * 100).toFixed(1)} cm off the point` : ''}, ${s.apart} m apart`);
  const found = S.auditBlows({ render: renderAt, blows: moves.blows, fighters: cast, from: AT.duel, to: AT.end - F, swords: true });
  console.log('blows (as played): where on the blade it meets (along), degrees off its own length it travels (edge: a cut 60-90, a thrust under 15), sweep in the 2 frames before, turn 4 frames after:');
  for (const b of moves.blows) { const cut = b.kind === 'cut' || b.kind === 'thrust' ? S.measureCut({ render: renderAt, at: b.at, by: b.by, to: b.to, on: b.on, stop: b.stop }) : null;
    console.log(' ', b.at.toFixed(3), `${b.name} [${b.kind}${b.plane ? ' ' + b.plane : ''}${b.close ? ', close' : ''} -> ${b.on}${b.parry ? ', ' + b.parry + ' parry' : ''}${b.dodge ? ', ' + b.dodge.kind : ''}]`.padEnd(78), cut ? `along ${cut.along ?? '-'} depth ${cut.depth === null ? '-' : (cut.depth * 100).toFixed(1)} edge ${cut.edge} sweep ${cut.sweep} through ${cut.through}` : ''); }
  const hard = found.filter(f => !f.report), soft = found.filter(f => f.report);
  console.log(hard.length ? hard.map(f => `  ${f.kind} ${f.who} ${f.at ?? ''} ${f.name ?? ''}: ${f.why}`).join('\n') : '  auditBlows (with the sword rules): clean');
  if (soft.length) console.log('  reported only:\n' + soft.map(f => `    ${f.kind} ${f.who} ${f.at ?? ''}: ${f.why}`).join('\n'));
  // what each blow does to the man it reaches: in the air? how far? down?
  console.log('what follows each blow that reaches a body or drives a man:');
  for (const b of moves.blows.filter(b => b.on === 'body' || b.on === 'board')) { let air = 0, far = 0, low = Infinity; renderAt(b.at); const p0 = b.to.hips.getWorldPosition(V());
    for (let n = 1; n <= 40; n++) { renderAt(b.at + (b.stop ?? 0) + n * F); if (b.to.userData.airborne) air++; const p = b.to.hips.getWorldPosition(V()); far = Math.max(far, Math.hypot(p.x - p0.x, p.z - p0.z)); low = Math.min(low, b.to.head.getWorldPosition(V()).y - GY); }
    console.log(`  ${b.at.toFixed(3)} ${b.name.padEnd(36)} ${b.kind} on ${b.on}: in the air ${air} frames; hips moved ${far.toFixed(2)} m (${(far / (b.to.height * (b.to.baseScale ?? 1))).toFixed(2)} H); head down to ${low.toFixed(2)} m`); }
  { const sh = moves.shots.map((s, i) => ({ name: s.name, at: s.at, end: moves.shots[i + 1]?.at ?? story.duration })), fight = sh.filter(s => s.at >= AT.duel + 2.6 && !/face|ground|over him|gets up|run in|behind the board|^II: the raider$/.test(s.name)), p = paceOf(fight, { pace: FIGHT_PACE });
    console.log(`pace of the ${fight.length} shots with fighting in them: median ${p.median.toFixed(2)} s (FIGHT_PACE: 0.3-0.8), longest ${p.longest.toFixed(2)} s${p.problems.length ? '\n  ' + p.problems.map(q => q.what).join('\n  ') : ''}`);
    console.log(`hit-stops: ${moves.stop.stops.length} (a fight's tiers: none on steel); slow motion: film ${TM.T_SLOW.map(t => t.toFixed(3)).join('-')} at 1/5, the film ${moves.warp.lost(story.duration).toFixed(2)} s behind the scene after it`); }
  { const turned = []; for (let t = 0; t < story.duration; t += F) { renderAt(t); for (const f of cast) { if (f.visible === false) continue; const k = f.props.weapon.parent === f.handL ? 'L' : 'R', a = S.guardTurn(f, k); if (a > 1) turned.push(`${t.toFixed(3)} ${f.name} ${a.toFixed(0)}`); } }
    console.log(turned.length ? `the rig's guard turned a sword on ${turned.length} frame(s): ${turned.slice(0, 30).join(', ')}` : "the rig's guard turned no sword"); }
  // feet: a fighter on the ground always has one sole that does not move (a slide moves both); blades: through the other body
  let slid = 0, worst = 0; const last = new Map(), inside = [];
  for (let t = 0; t < story.duration; t += F) {
    renderAt(t); const [shot] = shotOf(t);
    for (const fig of cast) {
      if (fig.visible === false) continue;
      const now = ['L', 'R'].map(k => A.soleOf(fig, k)), was = last.get(fig); last.set(fig, { now, shot });
      const g = fig.userData.gait ?? {}, off = fig.userData.airborne || g.skid || g.lie || g.down || fig.rotation.x !== 0 || fig.rotation.z !== 0 || (g.stride ?? 0) > 0;
      if (!was || was.shot.scene !== shot.scene || off || was.off) { if (was) last.get(fig).off = off; continue; }
      const d = Math.min(...now.map((p, i) => Math.hypot(p.x - was.now[i].x, p.z - was.now[i].z)));
      if (d > .01) { slid++; worst = Math.max(worst, d); if (process.argv.includes('--slides')) console.log('   slide', t.toFixed(3), fig.name, (d * 100).toFixed(1), 'cm'); }
    }
    if (balin.visible !== false && raider.visible !== false) for (const [a, b] of [[balin, raider], [raider, balin]]) {
      if (a.props.weapon.visible === false) continue;
      // a blade that reaches a body may be up to 8 cm inside on its contact frame and goes on through for 5 more (a cut is not held in him); nothing else may be inside at all
      const hit = moves.blows.find(o => o.by === a && o.to === b && o.on === 'body' && o.kind === 'cut' && t >= o.at - 1e-6 && t <= o.at + (o.stop ?? 0) + 5 * F);
      const c = S.contact(a, b, { hands: false }); if (c.depth > (hit ? (t <= hit.at + 1e-6 ? .085 : .16) : 0)) inside.push(`${t.toFixed(3)} ${a.name}'s blade ${(c.depth * 100).toFixed(0)} cm inside ${b.name}'s ${c.part}${hit ? ' (a cut passing through: 8 cm on the contact frame, 16 after)' : ''}`);
      if (b.props.shield && b.props.shield.visible !== false) { const on = S.contact(a, b, { on: 'board' }); if (on.over && on.depth > .05 && on.depth < .9) inside.push(`${t.toFixed(3)} ${a.name}'s blade ${(on.depth * 100).toFixed(0)} cm through the board`); }
      if (!a.userData.gait?.lie && !a.userData.airborne && !a.userData.gait?.down) { const tip = a.props.tip.getWorldPosition(V()); if (tip.y < GY - .02) inside.push(`${t.toFixed(3)} ${a.name}'s point ${((GY - tip.y) * 100).toFixed(0)} cm under the ground`); }
    }
  }
  console.log(`feet: ${slid} frame(s) on which both soles of a standing fighter move over 1 cm (worst ${(worst * 100).toFixed(1)} cm)`);
  console.log(inside.length ? `blades through bodies, boards and the ground (${inside.length}):\n  ` + inside.slice(0, 60).join('\n  ') : 'blades: none inside the other body, through the board or under the ground');
}
