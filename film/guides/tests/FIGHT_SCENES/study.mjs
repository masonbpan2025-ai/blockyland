// The fight-scenes skill test without a browser: the film's own fights and cameras (src/cinema/skillTests/
// fightScenesMoves.js) played by plain box figures holding the game's real item sprites, every frame at 30 fps.
//   node film/scripts/acting-strip.mjs film/guides/tests/FIGHT_SCENES/study.mjs [name,name...] --out=<dir>
// `node film/guides/tests/FIGHT_SCENES/study.mjs` by itself runs what needs no picture: how long the fights took to
// build, every declared contact as played (what struck, on what, how deep, the state it leaves), auditMelee (the
// sword fight's audit of every blow, an axe by its head, idle fighters, overlaps, a man who is up again, two
// background pairs in one pose, dead relays), the relays, and who is where.  --contacts prints each blow frame by frame.
import * as T from 'three';
import { pathToFileURL } from 'node:url';
import { poseFigure } from '../../../../src/cinema/ironFigure.js';
import * as A from '../../../../src/cinema/cineActing.js';
import * as S from '../../../../src/cinema/cineSwordFight.js';
import * as M from '../../../../src/cinema/cineMelee.js';
import { createFightScenes } from '../../../../src/cinema/skillTests/fightScenesMoves.js';
import { FIGHT_SCENES_STORY as story, T as AT } from '../../../../src/cinema/skillTests/fightScenesStory.js';
import { boxFigure, itemWeapon, shieldBoard, armour } from '../../../scripts/acting-strip-lib.mjs';

export const GY = 3, F = 1 / 30;
const t00 = performance.now();
const man = (name, o, weapon, hand, board, torso) => { const f = boxFigure({ name, torso, ...o }); itemWeapon(f, hand, weapon, { length: weapon.endsWith('axe') ? 1.1 : 1.05, depth: .06 }); if (weapon.endsWith('axe')) M.markAxe(f, 1.1); else A.gripAtGuard(f.props.weapon); if (board) shieldBoard(f, hand === 'L' ? 'R' : 'L'); armour(f, { helmet: !!board, pauldrons: board ? [-1, 1] : [] }); return f; };
const QI = '#3a5a9a', RAID = '#8a7258';
export const cast = {
  qc: man('captain', { tall: 1.04, wide: .54 }, 'iron_sword', 'R', true, QI), qs: man('qi swordsman', { tall: 1.02 }, 'iron_sword', 'R', false, QI),
  rl: man('raider (left-handed)', { tall: 1.06 }, 'golden_sword', 'L', false, RAID), rr: man('raider two', { tall: 1.03 }, 'stone_sword', 'R', false, RAID), r5: man('raider three', { tall: 1.05 }, 'stone_sword', 'R', false, RAID),
  ra: man('axe man', { tall: 1.08, wide: .56 }, 'iron_axe', 'L', false, RAID), rs: man('shield man', { tall: 1.05 }, 'stone_sword', 'R', true, RAID),
  tq: man('qi soldier', { tall: 1.02 }, 'iron_sword', 'R', true, QI), tr: man('raider with an axe', { tall: 1.05 }, 'iron_axe', 'L', false, RAID),
};
const pose = (fig, w, t, q = {}) => { poseFigure(fig, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase, run: w.run, y: q.y ?? GY, ...q, stride: (q.stride ?? 1) * (w.stride ?? 0) }); };
const t01 = performance.now();
export const MV = createFightScenes(cast, { GY, pose });
const t02 = performance.now();
const back = MV.backdrop({}), east = MV.pairs.east, puppets = [cast.tq, cast.tr];
const shotOf = t => { const i = MV.shots.findLastIndex(s => t >= s.at); return [MV.shots[Math.max(0, i)], MV.shots[i + 1]?.at ?? story.duration]; };
/** Pose the film at t. Returns the figures to draw (the third fight of Act I is drawn by its two puppets). */
export function renderAt(t) {
  MV.direct(t);
  const liveEast = t < AT.three; for (const p of puppets) p.visible = liveEast; if (liveEast) east.draw(t);
  const figs = [...MV.heroes, ...puppets].filter(a => a.visible !== false); for (const a of figs) a.updateMatrixWorld(true);
  return figs;
}
const filmCam = t => { const [shot, end] = shotOf(t); renderAt(t); return shot.cam(t, (t - shot.at) / (end - shot.at)); };
const through = (name, from, to, o = {}) => ({ name, from, to, pose: renderAt, camera: filmCam, ground: GY, w: 384, h: 216, cols: 8, ...o });
const top = (name, from, to, at, o = {}) => ({ name, from, to, pose: renderAt, camera: () => ({ pos: [at[0], GY + (o.up ?? 22), at[1] + .01], look: [at[0], GY, at[1]], fov: 40 }), ground: GY, w: 360, h: 270, cols: 8, step: 6 * F, ...o });
const TM = MV.times, f = (t0, n) => t0 + n * F;
export const studies = [
  through('act1_all', AT.yard, AT.three - F, { step: 4 * F }), through('act2_all', AT.three, AT.axe - F, { step: 4 * F }), through('act3_all', AT.axe, AT.set - F, { step: 3 * F }),
  through('act4_all', AT.set, AT.field - F, { step: 3 * F }), through('act5_all', AT.field, AT.end - F, { step: 4 * F }),
  top('act1_top', AT.yard, AT.three - F, [-3, 0]), top('act2_top', AT.three, AT.axe - F, [-9, 1], { up: 18 }), top('act345_top', AT.axe, AT.end - F, [MV.marks.fenceMid[0] - 2, MV.marks.fenceMid[1] + 2], { up: 26 }),
  // every frame of every blow of the heroes (wind-up to recovery), through the film's camera
  ...MV.melee.contacts.map((c, i) => through(`blow${String(i + 1).padStart(2, '0')}`, c.t - 12 * F, c.t + 13 * F, { w: 480, h: 270, cols: 6 })),
  through('relay_cut', f(AT.yard, 60), f(AT.yard, 84), { w: 480, h: 270, cols: 6 }), through('relay_whip', f(AT.yard, 120), f(AT.yard, 150), { w: 480, h: 270, cols: 6 }), through('relay_body', TM.T_BODY - 10 * F, TM.T_LANDS + 14 * F, { w: 480, h: 270, cols: 6 }),
  through('fence', TM.T_FENCE_CUT - 8 * F, TM.T_FENCE_CUT + 28 * F, { w: 480, h: 270, cols: 6 }), through('split', TM.T_SPLIT - 14 * F, TM.T_SPLIT + 10 * F, { w: 480, h: 270, cols: 6 }),
];

// ------------------------------------------------------------------ the checks that need no picture
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const V = () => new T.Vector3(), has = k => process.argv.includes(k);
  console.log(`built: figures ${(t01 - t00).toFixed(0)} ms, the fights (${MV.melee.pairs.length} pairs, the third fight and two loops, ${MV.blows.length + MV.puppetBlows.length} declared blows, their stands, bakes and cameras) ${(t02 - t01).toFixed(0)} ms`);
  console.log(MV.problems.length ? 'problems:\n  ' + MV.problems.join('\n  ') : 'no problems reported by the pairs or the melee');
  console.log('contacts (the heroes):');
  const row = (c, pr) => `  ${c.t.toFixed(3)}  ${(c.name ?? '').padEnd(46)} ${c.tool.padEnd(5)} on ${c.on.padEnd(5)} ${c.take.padEnd(7)} -> ${c.state.padEnd(9)} depth ${(c.depth * 100).toFixed(1).padStart(6)} cm  stood ${c.stand.apart.toFixed(2)} m apart in ${c.stand.poses} poses${c.gap !== undefined ? `  blades ${(c.gap * 100).toFixed(1)} cm apart` : ''}`;
  for (const c of MV.melee.contacts) console.log(row(c));
  console.log('contacts (the third fight of Act I, and the two loops the background plays):');
  for (const pr of [MV.pairs.east, MV.pairs.loopA, MV.pairs.loopB]) for (const c of pr.contacts) console.log(row(c));
  console.log('relays:'); for (const r of MV.relays) console.log(`  ${r.at.toFixed(3)}  ${r.by.padEnd(6)} ${r.from} -> ${r.to}: ${r.since ?? '-'} frames after the last contact there, ${r.until ?? '-'} frames before the next contact here`);
  console.log('shots:'); MV.shots.forEach((s, i) => console.log(`  ${s.at.toFixed(3)}  ${((MV.shots[i + 1]?.at ?? story.duration) - s.at).toFixed(2)} s  ${s.name}`));
  console.log('what each blow shot reached (struckShot):'); for (const [k, v] of Object.entries(MV.fits)) console.log(`  ${k}: ${v.map(x => `${x.t} s size ${x.size} at ${x.dist} m${x.short ? ' SHORT' : ''}`).join(' | ')}`);
  const t1 = performance.now();
  const found = M.auditMelee({ render: renderAt, melee: MV.melee, backdrop: back, relays: MV.relays, from: 0, to: story.duration - F });
  // the puppets' fights: every blow by the same audit
  const drawOf = pr => t => { pr.draw(t); for (const p of puppets) p.updateMatrixWorld(true); };
  for (const pr of [MV.pairs.east, MV.pairs.loopA, MV.pairs.loopB]) found.push(...M.auditMelee({ render: drawOf(pr), melee: M.createMelee({ pairs: [pr] }), from: pr.t0, to: pr.to - F }).map(x => ({ ...x, name: `${pr.name}: ${x.name ?? ''}` })));
  console.log(found.length ? `auditMelee: ${found.length} finding(s)\n` + found.map(x => `  ${x.kind} ${x.who} ${x.at ?? ''} ${x.name ?? ''}: ${x.why}`).join('\n') : 'auditMelee: clean');
  console.log(`(audit: ${((performance.now() - t1) / 1000).toFixed(1)} s)`);
  // blades and heads inside bodies outside a declared hit, points under the ground, both soles moving
  let slid = 0, worst = 0; const last = new Map(), inside = [], ACT_CUTS = [AT.three, AT.axe, AT.set, AT.field]; // (a new act begins on a cut; a man handed from one fight to the next is planted afresh: neither is a slide)
  for (let t = 0; t < story.duration; t += F) {
    const figs = renderAt(t), [shot] = shotOf(t);
    for (const fig of figs) {
      const st = MV.melee.fighters.includes(fig) ? MV.melee.state(fig, t) : null, lying = !!fig.userData.gait?.lie;
      const now = ['L', 'R'].map(k => A.soleOf(fig, k)), was = last.get(fig); last.set(fig, { now, t });
      const own = MV.melee.fighters.includes(fig) ? MV.melee.owner(fig, t) : null, cut = MV.cuts.some(c => c > t - F - 1e-6 && c <= t + 1e-6) && false, handed = was && (was.own !== own || was.st === 'running'); last.get(fig).own = own; last.get(fig).st = st;
      if (was && !handed && !ACT_CUTS.some(c => c > was.t + 1e-6 && c <= t + 1e-6) && Math.abs(t - was.t - F) < 1e-6 && !fig.userData.airborne && !fig.userData.gait?.skid && !lying && st !== 'running' && (fig.userData.gait?.stride ?? 0) === 0) { const d = Math.min(...now.map((p, i) => Math.hypot(p.x - was.now[i].x, p.z - was.now[i].z))); if (d > .01) { slid++; worst = Math.max(worst, d); if (has('--slides')) console.log('   slide', t.toFixed(3), fig.name, (d * 100).toFixed(1), 'cm'); } }
      if (!lying && !fig.userData.airborne) { const tip = fig.props.tip.getWorldPosition(V()); if (tip.y < GY - .02) inside.push(`${t.toFixed(3)} ${fig.name}'s point ${((GY - tip.y) * 100).toFixed(0)} cm under the ground`); }
    }
    for (const a of figs) for (const b of figs) {
      if (a === b || a.userData.gait?.lie) continue;
      const hit = [...MV.blows, ...MV.puppetBlows].find(o => o.by === a && o.to === b && !o.unfelt && !o.stopped && t >= o.at - 1e-6 && t <= o.at + (o.stop ?? 0) + ((o.hold ?? 0) + 3) * F);
      const c = M.isAxe(a) ? M.headContact(a, b) : S.contact(a, b, { hands: false });
      if (c.depth > (hit ? .085 : 0) && Math.hypot(a.position.x - b.position.x, a.position.z - b.position.z) < 4) inside.push(`${t.toFixed(3)} ${a.name}'s ${M.isAxe(a) ? 'axe' : 'blade'} ${(c.depth * 100).toFixed(0)} cm inside ${b.name}'s ${c.part}${hit ? ' (a declared hit may be 8)' : ''}`);
    }
  }
  { const all = [...MV.melee.pairs, MV.pairs.east, MV.pairs.loopA, MV.pairs.loopB].flatMap(pr => pr.fixes.map(x => Math.max(...x.d.map(d => Math.hypot(d[0], d[1]))))); console.log(`the last centimetres: ${all.length} contacts brought on by a glide of the whole body over 10 frames: median ${(all.sort((a, b) => a - b)[all.length >> 1] * 100).toFixed(1)} cm, worst ${(Math.max(...all) * 100).toFixed(1)} cm`); }
  console.log(`feet: ${slid} frame(s) on which both soles of a standing fighter move over 1 cm (worst ${(worst * 100).toFixed(1)} cm)`);
  console.log(inside.length ? `blades in bodies and the ground (${inside.length}):\n  ` + inside.slice(0, 40).join('\n  ') : 'blades: none inside another body outside a declared hit, none under the ground');
  if (has('--contacts')) for (const c of MV.melee.contacts) { const row = []; for (let n = -3; n <= Math.min(12, c.hold + 2); n++) { renderAt(c.t + n * F); const m = c.take === 'parry' ? { depth: -M.bladeGap(c.byFig, c.toFig).gap } : M.meet(c.byFig, c.toFig, { tool: c.tool, on: c.on, parts: c.on === 'body' && c.tool !== 'board' && c.tool !== 'hand' ? ['chest', 'hips'] : null }); row.push(`${n}:${(m.depth * 100).toFixed(0)}`); } console.log(`  ${c.t.toFixed(3)} ${c.name}: ${row.join(' ')}`); }
}
