// THE ANNOTATED BUILD's study (film/guides/tests/MAGIC_VFX/ANNOTATED_STORY.md): reedfordBattleMoves.js, reedfordBattlePlan.js and reedfordBattleStory.js on box
// figures. A copy of study.mjs with the plan's cast: the witch's second figure as the thrower, her staff planted beside her in 'throw', 21 bog-warriors.
//   node film/guides/tests/MAGIC_VFX/study-reedford-battle.mjs
//   node film/scripts/acting-strip.mjs film/guides/tests/MAGIC_VFX/study-reedford-battle.mjs <id,...> --out=<dir>
// The magic-vfx test's moves on box figures, without a browser: the same moves and cameras as the film
// (src/cinema/skillTests/reedfordBattleMoves.js), the same plan (magicVfxPlan.js), drawn as strips by
// film/scripts/acting-strip.mjs (studies: one per shot id, and actI..actVI).
// The battle (magicVfxPlan.makeBattle: the army-rush-battle skill's engine) is played once here too, and checked against the tactical
// simulator's Fire-and-Shock tracks (tracks.mjs: every unit within TRACK_LIMIT m of its track).
//   node film/guides/tests/MAGIC_VFX/study.mjs             prints the shots, the track check, the releases and arrivals, the blows
//   node film/scripts/acting-strip.mjs film/guides/tests/MAGIC_VFX/study.mjs <id,...> --out=<dir>
import * as T from 'three';
import { pathToFileURL } from 'node:url';
import { poseFigure } from '../../../../src/cinema/ironFigure.js';
import * as R from '../../../../src/cinema/cineRide.js';
import { chuStaff, glowEyes } from '../../../../src/cinema/reedfordCast.js';
import { createMoves } from '../../../../src/cinema/skillTests/reedfordBattleMoves.js';
import { CUT, REEDFORD_BATTLE_STORY as story, battle as BT, LAG } from '../../../../src/cinema/skillTests/reedfordBattleStory.js';
import { trackCheck } from './tracks-reedford-battle.mjs';
import * as P from '../../../../src/cinema/skillTests/reedfordBattlePlan.js';
import { boxFigure, itemWeapon, shieldBoard, armour } from '../../../scripts/acting-strip-lib.mjs';

const F = 1 / 30, world = new T.Group(); world.name = 'world';
const man = (name, o = {}) => { const f = boxFigure({ name, skirt: 0, ...o }); armour(f, { helmet: o.helmet ?? true }); return f; };
const sword = f => { itemWeapon(f, 'R', 'iron_sword', { length: 1.0, depth: .06 }); return f; };
const axe = f => { itemWeapon(f, 'R', 'iron_axe', { length: 1.0, depth: .06, edge: 'lead' }); return f; };
const board = f => { shieldBoard(f); f.props.shield.userData.face = .185; return f; };
const C = {
  galen: sword(man('galen', { helmet: false })), balin: board(sword(man('balin', { helmet: false, tall: 1.04 }))), tusker: axe(man('tusker', { tall: 1.14, wide: .62, helmet: false })),
  archers: Array.from({ length: 8 }, (_, i) => man(`archer${i}`, { tall: [1, .97, 1.03, .99][i % 4] })),
  shamans: Array.from({ length: 5 }, (_, i) => man(`shaman${i}`, { torso: '#5a2a4a', helmet: false })),
  thrower: man('witchThrow', { torso: '#2a1a20', tall: 1.06, helmet: false }), witch: man('witch', { torso: '#2a1a20', tall: 1.06, helmet: false }),   // (C1: the thrower is the witch's second figure)
  // (round 11: Bog 1, Bog 7 and Bog 12 are the sword-fight test's raiders (magicVfxDuels): the sword in the LEFT hand, no board)
  bogs: Array.from({ length: 21 }, (_, i) => ([1, 7, 12].includes(i) ? (f => (itemWeapon(f, 'L', 'iron_sword', { length: 1.0, depth: .06 }), f))(man(`bog${i}`, { torso: '#4a5a2a' })) : i % 2 || i >= 10 ? board(sword(man(`bog${i}`, { torso: '#4a5a2a' }))) : axe(man(`bog${i}`, { torso: '#4a5a2a' })))),   // (10, 11: round 04's men of the shock: the one cut down, the one who braces)
  // (round 11: Ally 7 is the sword-fight test's "balin" in the duel, whose kit has a board (act III): he carries it out of sight, as the test hides its own outside act III)
  allies: Array.from({ length: 10 }, (_, i) => (f => (board(f), i === 7 ? (f.props.shield.visible = false) : 0, f))(sword(man(`ally${i}`, { torso: '#2a3a7a' })))),
  jins: [axe(man('jin0', { torso: '#7a2a1a' })), axe(man('jin1', { torso: '#7a2a1a' }))],
  riders: Array.from({ length: 5 }, (_, i) => sword(man(`rider${i}`, { torso: '#2a3a7a' }))),
  horses: Array.from({ length: 5 }, (_, i) => R.createRideHorse({ name: `horse${i}`, coat: ['brown', 'chestnut', 'darkbrown', 'gray', 'white'][i], size: P.ALLY_HORSE })),
};
for (const f of [...C.shamans, C.thrower, C.witch]) glowEyes(f);
C.witch.props.staff = chuStaff(C.witch.handR);
// (round 06: the attack act's twelve, as the film arms them: the witch and the thrower above, five archers with bows, five shield men; cameraShotsAttack.js)
{ const m = new T.Mesh(new T.BoxGeometry(.14, .14, .14), new T.MeshBasicMaterial({ color: '#ff9a30' })); C.thrower.handR.add(m); C.thrower.props.ember = m; }
const bowOf = f => { const g = new T.Group(); g.name = 'bow'; const m = new T.Mesh(new T.BoxGeometry(.05, 1.5, .06), new T.MeshBasicMaterial({ color: '#7a4a22' })); g.add(m); g.rotation.x = Math.PI / 2; f.handL.add(g); f.props.bow = g; return f; };
C.attack = { witch: C.witch, thrower: C.thrower, archers: Array.from({ length: 5 }, (_, i) => bowOf(man(`boltArcher${i}`, { tall: [1, .97, 1.03, .99, 1][i] }))), shields: Array.from({ length: 5 }, (_, i) => board(sword(man(i ? `fireShield${i}` : 'qiLeader', { torso: '#1d3a78', helmet: i > 0 })))) };
export const cast = [C.galen, C.balin, C.tusker, ...C.archers, ...C.shamans, C.thrower, C.witch, ...C.bogs, ...C.allies, ...C.jins, ...C.riders, ...C.attack.archers, ...C.attack.shields];
const things = [...C.horses];
const pose = (fig, w, t, q = {}) => { fig.visible = true; poseFigure(fig, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase, run: w.run, y: q.y ?? w.y ?? P.G0, ...q, stride: (q.stride ?? 1) * (w.stride ?? 0) }); };
export const battle = P.makeBattle();
export const moves = createMoves(C, { pose, root: world, fault: process.argv.find(a => a.startsWith('--fault='))?.split('=')[1] ?? null, battle });
// (C1: her staff stands planted in the ground a pace behind her left shoulder while she throws)
const planted = new T.Group(); planted.name = 'planted staff'; planted.position.set(...moves.planted.at); planted.rotation.z = moves.planted.tip; planted.visible = false; world.add(planted); chuStaff(planted);
const shotOf = t => { const i = moves.shots.findLastIndex(s => t >= s.at - 1e-6); return [moves.shots[Math.max(0, i)], moves.shots[i + 1]?.at ?? story.duration]; };
export function renderAt(t) {
  const [shot] = shotOf(t);
  for (const a of [...cast, ...things]) a.visible = false; moves.hideArrows(); planted.visible = moves.planted.shots.includes(shot.id);
  moves.direct[shot.scene](BT(t), t);
  // (round 14: with STUDY_FIGS=1, only the figures the shot names are drawn, as the film draws them: its focusSpec figs)
  if (process.env.STUDY_FIGS) { const fs_ = moves.focusSpec[shot.id], allow = fs_?.figsAt ? fs_.figsAt(t) : fs_?.figs; if (allow) for (const a of cast) if (a.visible && !allow.includes(a.name)) a.visible = false; }
  for (const a of [...cast, ...things]) if (a.visible) a.updateMatrixWorld(true); world.updateMatrixWorld(true);
  return [...things.filter(a => a.visible), ...cast.filter(a => a.visible), world];
}
const filmCam = t => { const [shot, end] = shotOf(t); renderAt(t); return shot.cam(t, (t - shot.at) / (end - shot.at)); };
const through = (name, from, to, o = {}) => ({ name, from, to, pose: renderAt, camera: filmCam, ground: P.G0, w: 480, h: 270, cols: 6, ...o });
const acts = [...new Set(CUT.map(s => s.act))];
export const studies = [
  ...acts.map(a => { const ss = CUT.filter(s => s.act === a), i = CUT.indexOf(ss.at(-1)); return through(`act${a}`, ss[0].at, (CUT[i + 1]?.at ?? CUT.end) - F, { step: 3 * F, w: 384, h: 216 }); }),
  ...CUT.map(s => { const i = CUT.indexOf(s); return through(s.id, s.at, (CUT[i + 1]?.at ?? CUT.end) - F, { step: 2 * F }); }),
  // two of the hero archers close, from in front, through the order and the first volley
  ...[['archerA', 0], ['archerH', 7]].map(([name, k]) => through(name, 13.4, 15.5, { step: 3 * F, camera: t => { renderAt(t); const r = C.archers[k].position, y = C.archers[k].rotation.y; return { pos: [r.x - Math.sin(y) * 3.4 + Math.cos(y) * 1.2, r.y + 1.6, r.z - Math.cos(y) * 3.4 - Math.sin(y) * 1.2], look: [r.x, r.y + 1.2, r.z], fov: 40 }; } })),
  // a rider close, from his sword side (the sword carried up before the shoulder, HORSE_RIDING.md armedCarry), and from his near side
  ...[['riderR', 1], ['riderL', -1]].map(([name, side]) => through(name, 39.2, 40.4, { step: 4 * F, camera: t => { renderAt(t); const r = C.riders[1].position, y = C.riders[1].rotation.y, rx = Math.cos(y) * side, rz = -Math.sin(y) * side; return { pos: [r.x + rx * 3.2 - Math.sin(y) * 1.5, r.y + 1.9, r.z + rz * 3.2 - Math.cos(y) * 1.5], look: [r.x, r.y + 1.7, r.z], fov: 40 }; } })),
];

if (import.meta.url === pathToFileURL(process.argv[1] ?? '.').href) {
  console.log(`film ${story.duration.toFixed(2)} s, ${CUT.length} shots`);
  console.log('glowing arrows:'); for (const s of moves.glow.shots) if (s.flight) console.log(`  ${s.name.padEnd(36)} release ${s.release.toFixed(3)} arrives ${s.flight.hit.toFixed(3)} ${s.flight.speed.toFixed(0)} m/s ${s.flight.range.toFixed(0)} m`);
  console.log('hero archers:'); for (const q of moves.seqs.archers) for (const s of q.list) console.log(`  ${(s.name ?? '').padEnd(44)} release ${s.release.toFixed(3)} arrives ${s.flight.hit.toFixed(3)} ${s.flight.speed.toFixed(0)} m/s ${s.flight.range.toFixed(0)} m`);
  const tc = trackCheck(battle); console.log('the simulator tracks:'); for (const l of tc.lines) console.log('  ' + l);
  console.log(`the battle's clock: the film's until the archer's shot, ${LAG.toFixed(2)} s behind it after`);
  console.log('blows:'); for (const b of moves.blows) console.log(`  ${b.at.toFixed(3)} ${b.by} -> ${b.to}: ${b.kind} ${b.plane ?? ''} lands ${b.lands ?? '?'} depth ${b.depth?.toFixed?.(3) ?? '-'}`);
  for (const t of [...CUT.flatMap((c, i) => [c.at + .02, (c.at + (CUT[i + 1]?.at ?? CUT.end)) / 2]), CUT.end - .05]) { try { renderAt(t); } catch (e) { console.log(`renderAt(${t}) failed: ${e.stack.split('\n').slice(0, 3).join(' | ')}`); } }
  console.log('posed every sample time');
  if (tc.fails) { console.log(`FAIL: ${tc.fails} unit(s) off the simulator's tracks`); process.exitCode = 1; }
}
