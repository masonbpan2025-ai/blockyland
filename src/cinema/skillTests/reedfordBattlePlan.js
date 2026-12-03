// THE ANNOTATED BUILD (2026-12-01; film/guides/tests/MAGIC_VFX/ANNOTATED_STORY.md 2.5): a copy of magicVfxPlan.js with the plan's changes: the simulator's
// clock tied to Galen's order (T(t) = 16.47 + 40 t), the witch alone on the open ground before Chu's centre, where she also throws the fire (C1), the
// second glowing volley's arrivals (C3), and the rout that ends the battle (C8: ROUT_C8, drawn by the film from the crowd-shots skill's fleeing()).
//
// The battle plan of the magic-vfx skill test (the battle of Reedford) as the tactical simulator's Fire-and-Shock
// Penetration (outputs/broken-blocks/combined_arms_tactical_simulator.html, STRATEGIES[1]; the user's note of
// 2026-11-28: outputs/skill-tests/magic-vfx/round-03/user/NOTE.md): the Qi alliance attacks from the east, Chu holds
// the west end of the field. No DOM: film/guides/tests/MAGIC_VFX/plan-map.mjs draws it from above in node, the study
// checks it against the simulator's tracks, and the film (magicVfxFilm.js) plays it.
//
// The battle is played forward once by the army-rush-battle skill's engine (cineArmyBattle.createBattle): units with
// routes, archers' volleys whose arrows end IN a man or in the ground, riders who cut at and bowl over the men they ride
// into, pairs that fight at a sword's reach and end with a man down for good, a rout, the fights the film shows close
// (scripted, each in its room). What is this test's own: the magic (Chu's attack before the simulator's t 0: the shamans'
// glowing volley, the staff, the bolt, the fire, magicVfxMoves.js and cineMagicFx.js), and who the blasts throw.
//
// The simulator's tracks (SIM: x across the field, y down the screen, the alliance at the bottom; t its battle's time 0-1)
// are laid on the Reedford field (reedfordField.js: x east, z south, the floor at G0 = 4) by MAP: the screen's up (the way
// the alliance attacks) is west (-x), the screen's right (the alliance's right) is north (-z). The scale: 116 m across the
// screen's width, 132 m down its height (the simulator's screen is 16:9; its depth at the width's scale would put the
// archers 20 m from Chu's line: Reedford's is 37 m, a volley's range at the reference's scale, round-01/REFERENCE.md 3).
// Battle time T(t) = 12.8 + 40 t s (battle seconds: magicVfxStory.js `battle`). Where the battle departs from a track
// (the archers stand where they loose, between the simulator's two keys, as the archery kit's archers never loose walking;
// the foot steps onto lanes that pass between the archers' files; the wedge trots, then charges the last 25 m and is
// slowed in the press), the study's track check says by how much and fails over TRACK_LIMIT m.
import { reedfordGround, G0, REEDFORD } from '../reedfordField.js';
import * as AB from '../cineArmyBattle.js';
import { blastThrow, FPS } from '../cineMagicFx.js';
import { T as ST, B as SB, battle as BT, FINISH_B, ACT_II_SHIFT, ATTACK_TIMES } from './reedfordBattleStory.js';

const F = 1 / FPS, PI = Math.PI;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
export const hash = (a, b = 0, c = 0) => { let h = (a * 374761393 + b * 668265263 + c * 2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export const groundAt = (x, z) => reedfordGround(x, z);
const EAST = -PI / 2, WEST = PI / 2;   // a figure's yaw facing +x / -x (the film's figures face -z at yaw 0)

// ================================================================== the simulator
/** The simulator's Fire-and-Shock (STRATEGIES[1]) as it was on 2026-11-28 00:18 (round-03/user/): [t, x, y, alpha?] keys. */
export const SIM = {
  fa1: [[0, .34, .68], [.4, .34, .64], [1, .34, .64]],
  fa2: [[0, .50, .68], [.4, .45, .64], [1, .45, .64]],
  fa3: [[0, .66, .68], [.4, .66, .64], [1, .66, .64]],
  fc1: [[0, .53, .82], [.35, .53, .74], [.68, .53, .34], [1, .53, .24]],
  fc2: [[0, .48, .87], [.35, .48, .79], [.68, .47, .38], [1, .44, .28]],
  fc3: [[0, .58, .87], [.35, .58, .79], [.68, .59, .38], [1, .62, .28]],
  fi1: [[0, .36, .84], [.5, .42, .60], [1, .43, .42]],
  fi2: [[0, .68, .84], [.5, .63, .60], [1, .63, .42]],
  ei1: [[0, .34, .40], [.65, .33, .40], [1, .28, .38]],
  ei2: [[0, .47, .40], [.45, .47, .40, .65], [.75, .38, .33, .35], [1, .34, .26, .2]],
  ei3: [[0, .59, .40], [.45, .59, .40, .65], [.75, .68, .33, .35], [1, .72, .26, .2]],
  ei4: [[0, .72, .40], [.65, .73, .40], [1, .78, .38]],
  volleys: [['fa1', 'ei2', .04, .42], ['fa2', 'ei2', .04, .42], ['fa3', 'ei3', .04, .42]],
  phases: [[0, 'Concentrated Barrage'], [.38, 'Wedge Shock Charge'], [.72, 'Infantry Exploitation']],
};
// (round 06: act I is the camera-shots test's attack act, and act II starts ACT_II_SHIFT later in battle time: the simulator's clock and the
//  plan's fixed moments (the wedge's push-off, the shock, the foot's run, the run through the files) move with it, so every shot after act I
//  shows what it showed)
const SHIFT = ACT_II_SHIFT;
const SX = 116, SY = 132, XC = -22, ZO = 2, T0 = 12.8 + SHIFT, TD = 40;
/** A simulator point (x across, y down) on the field: [x east, z south] in metres. */
export const MAP = (x, y) => [+(XC + (y - .40) * SY).toFixed(2), +(ZO - (x - .5) * SX).toFixed(2)];
/** Battle seconds at the simulator's t, and back. */
export const T = t => +(T0 + TD * t).toFixed(3);
export const simT = b => (b - T0) / TD;
const ease = k => { k = clamp(k); return k * k * (3 - 2 * k); };
/** The simulator's place of a unit at its t (its own smoothstep between keys, samplePath), on the field; and its alpha. */
export function simAt(id, t) {
  const K = SIM[id]; if (t <= K[0][0]) return MAP(K[0][1], K[0][2]); if (t >= K.at(-1)[0]) return MAP(K.at(-1)[1], K.at(-1)[2]);
  for (let i = 0; i < K.length - 1; i++) { const [t1, x1, y1] = K[i], [t2, x2, y2] = K[i + 1]; if (t >= t1 && t <= t2) { const k = ease((t - t1) / (t2 - t1)); return MAP(lerp(x1, x2, k), lerp(y1, y2, k)); } }
  return MAP(K[0][1], K[0][2]);
}
export function simAlpha(id, t) { const K = SIM[id], a = k => k[3] ?? 1; if (t <= K[0][0]) return a(K[0]); if (t >= K.at(-1)[0]) return a(K.at(-1)); for (let i = 0; i < K.length - 1; i++) if (t >= K[i][0] && t <= K[i + 1][0]) return lerp(a(K[i]), a(K[i + 1]), ease((t - K[i][0]) / (K[i + 1][0] - K[i][0]))); return 1; }
/** How far (m) a unit's middle may stray from its simulator track (its keys at their t; the track's path between). */
export const TRACK_LIMIT = 9;
/**
 * The wedge keeps the simulator's places and order, not its pace (round 04; the critic's skill gap 7): the schematic's wedge never
 * goes faster than about 6 m/s, and a charge at the riding kit's gallop (14.6 m/s at size 1.42) cannot be within 9 m of it in time.
 * Inside SHOCK_WINDOW (simulator t) the cavalry units are measured against their track's shape only (the nearest point of the whole
 * path, the same limit); their distance from the simulator's square at the same t is reported, not failed.
 */
export const SHOCK_WINDOW = [.36, .8], SHOCK_UNITS = ['fc1', 'fc2', 'fc3'];
/** Round 05 (the user at 0:29: a broken centre runs): the routed centre runs to its t 1 square at 5.4 m/s and stands there, so from the rout
 *  (t .55) it keeps the simulator's places and order, not its pace: measured against its track's shape, as the wedge in SHOCK_WINDOW. */
export const PACE_WINDOWS = { fc1: SHOCK_WINDOW, fc2: SHOCK_WINDOW, fc3: SHOCK_WINDOW, ei2: [.55, .999], ei3: [.55, .999] };
/** The engine's units that make up each simulator unit (the hero archers of fa2 and its shield line are full figures: magicVfxMoves). */
export const SIM_UNITS = { fa1: ['fa1', 'fs1', 'fa1x', 'fs1x'], fa2: ['fa2', 'fa2x'], fa3: ['fa3', 'fs3', 'fa3x', 'fs3x'], fc1: ['fc1'], fc2: ['fc2'], fc3: ['fc3'], fi1: ['fi1'], fi2: ['fi2'], ei1: ['ei1'], ei2: ['ei2', 'ei2r'], ei3: ['ei3', 'ei3r'], ei4: ['ei4'] };

// ================================================================== the times of the battle (battle seconds)
export const TIMES = {
  // I (before the simulator's t 0): the shamans' volley (releases), the staff, the bolt, the two fireballs
  shamans: [SB.shamans + 16 * F, SB.shamans + 19 * F, SB.shamans + 23 * F, SB.shamans + 26 * F],
  // (the annotated build, C3: a second glowing volley, loosed off screen under 'landing' and arriving in 'behind': shaman 3's into the ground before Ally 5 24
  //  frames into the shot, shaman 1's into Ally 5's board at 25, shaman 4's into Ally 6's chest at 26: [shaman, arrival, what it ends in])
  glow2: [{ sh: 3, at: SB.behind + 24 * F, to: 'ground' }, { sh: 1, at: SB.behind + 25 * F, to: 'board' }, { sh: 4, at: SB.behind + 26 * F, to: 'chest' }],
  // (round 06: the attack act's own moments, cameraShotsAttack.createAttack's: the bolt and the fire on its clock. Round 05's second fire is gone)
  twirl: ATTACK_TIMES.twirl, burst: ATTACK_TIMES.burst, bolt: ATTACK_TIMES.bolt, throwA: ATTACK_TIMES.throw, fireA: ATTACK_TIMES.fire,
  // II: Galen's order (the arm up, "Loose!"), the barrage
  armUp: SB.galen + 14 * F, order: SB.galen + 33 * F, barrage: [T(.04), T(.42)],
  // IV, V (round 04: the wedge pushes off at `wedgeGo` and gallops at the riding kit's speed; the point troop reaches Chu's inner files at
  // `shock`, the flank troops 0.55 and 0.76 s after; the foot runs into the breach from `footRun`)
  wedge: T(.35), wedgeGo: 31.15 + SHIFT, shock: 34.7 + SHIFT, through: T(.68), footRun: 38.9 + SHIFT, exploit: T(.72), split: T(1),   // (round 05: the foot runs from 39.6, so the pour's lens is at the knee while it runs, critic 2's R4)
  end: BT(ST.end) + .5,
};

// ================================================================== the field: where each body stands (metres)
// The archers stand where they loose, 2.6 m short of the simulator's t-0 squares (between its t 0 and t .4), on one lattice of
// files 2.4 m apart (Z = 4.2 + 2.4 k), so the foot's files (on the half lattice) pass between them; fa2 on its t .4 square across
// the field (its step aside opens the wedge's lane), fa1 0.8 m and fa3 0.4 m off theirs to stand on the lattice.
const AX = 13.0;   // the archer blocks' middle (x): ranks at 10.6, 12.2, 13.8, 15.4; the shield lines at 9.2
export const ARCHER_BLOCK = { fa1: { x: AX, z: 19.8 }, fa2: { x: AX, z: 7.8 }, fa3: { x: AX, z: -16.2 }, ranks: [10.6, 12.2, 13.8, 15.4], shieldX: 9.2, files: [-3.6, -1.2, 1.2, 3.6] };
/** fa2's front two ranks are the hero archers (full figures, magicVfxMoves): 4 kneeling in the front rank, 4 standing behind. */
export const HERO_ARCHERS = Array.from({ length: 8 }, (_, i) => ({ x: ARCHER_BLOCK.ranks[i < 4 ? 0 : 1] + .12 * (hash(i, 31) - .5), z: ARCHER_BLOCK.fa2.z + ARCHER_BLOCK.files[i % 4] + .1 * (hash(i, 32) - .5), kneel: i < 4 }));
/** fa2's shield line: four full figures (the glowing volley's targets), one before each file. */
export const SHIELD_MEN = ARCHER_BLOCK.files.map((d, j) => ({ x: ARCHER_BLOCK.shieldX + .1 * (hash(j, 33) - .5), z: ARCHER_BLOCK.fa2.z + d }));
/** Galen: on fa2's south flank, a step forward of the shield line. */
export const GALEN = { x: 9.6, z: ARCHER_BLOCK.fa2.z + 6.2 };

/** The horses of the alliance (cineRide size): the most a northern soldier can vault onto with a margin (the lead, 2026-11-27 19:40). */
export const ALLY_HORSE = 1.42;
export const HORSE_BODY = size => ({ length: 2.3 * size / 1.12, width: 1.0 * size / 1.12 });

// ================================================================== effects (Chu's attack, before the simulator's t 0)
export const EFFECTS = {
  // the shamans on their deck (reedfordField: x -65..-60, z -31..-19, 2 m up): four in a staggered rank, a fifth as a foreground
  shamans: [{ x: -61.2, z: -27.6 }, { x: -62.3, z: -25.9 }, { x: -61.0, z: -24.1 }, { x: -62.4, z: -22.5 }, { x: -60.6, z: -29.6 }],
  // (the annotated build, C1; STORY.md I.5 "She throws a fireball": the witch stands alone on the open ground 8.7 m before Chu's centre for her staff and for the
  //  fire. She was on the shamans' deck (-62.0, -20.2), and a hooded shaman threw the fire from here. The thrower is a second figure of her own design at her place)
  witch: { x: -9.5, z: 8.0 },
  thrower: { x: -9.5, z: 8.0 },
  /** Her staff planted in the ground a pace behind her left shoulder while she throws (shown in 'throw' only). */
  // (the plan: (-10.2, 7.5), a pace behind her left shoulder. From the throw's lens (south of her, looking north) that is behind her back in the picture, and her
  //  wound-up arm sweeps the whole of the frame's left; further west it is cut by the frame's edge. Clear of her body and of her throwing arm on every frame: two
  //  paces before her left shoulder, at the frame's right, on the box figures)
  staffPlanted: { x: -6.6, z: 7.2, up: .42, tip: .09 },
  // the bolt: onto fa3, the archers' north block (the men it reaches are thrown or knocked down: blastThrow)
  bolt: { x: AX - .6, z: -15.2, size: .6 },
  // fireball A 1.6 m before fa1's shield line (the two men of its middle files thrown, the outer two and two archers knocked down: blastThrow);
  // B short, 4.7 m before fa2's boards (nobody in its reach: round 03's first bundle had A among fa2's full figures, who are not the battle's men, and threw nobody)
  fireA: { x: ARCHER_BLOCK.shieldX - 1.6, z: ARCHER_BLOCK.fa1.z, size: 1 }, fireB: { x: ARCHER_BLOCK.shieldX - 4.7, z: ARCHER_BLOCK.fa2.z, size: .8 },
  burn: { from: null, size: .6 },
};
EFFECTS.burn.from = TIMES.fireA + .6;
/** The fire and the bolt as blasts (for the men under them). */
export const BLASTS = [
  { t: TIMES.bolt, at: [EFFECTS.bolt.x, G0, EFFECTS.bolt.z], size: EFFECTS.bolt.size, kind: 'bolt' },
  { t: TIMES.fireA, at: [EFFECTS.fireA.x, G0, EFFECTS.fireA.z], size: EFFECTS.fireA.size, kind: 'fire' },
];

// ================================================================== the units (cineArmyBattle.makeUnit)
const flat = u => { for (const s of u.slots) s.right -= (s.row % 2 ? u.spacing * .5 : 0); return u; };   // (no half-file stagger: the files stay on their lattice)
/** Where a slot stands at the start (cineArmyBattle's placeOf at the anchor). */
const startOf = (u, s) => { const f = u.facing, rt = [-f[1], f[0]]; return { x: u.anchor[0] + rt[0] * s.right - f[0] * s.back, z: u.anchor[1] + rt[1] * s.right - f[1] * s.back }; };
/** The men the bolt or a fire reaches (blastThrow) are taken out of their unit into one of their own that never looses or fights. */
function splitBlasted(units) {
  const out = [];
  for (const u of units) {
    const hit = u.slots.filter(s => BLASTS.some(b => blastThrow(b, startOf(u, s), { seed: s.seed })));
    if (!hit.length) { out.push(u); continue; }
    out.push({ ...u, slots: u.slots.filter(s => !hit.includes(s)) }, { ...u, id: u.id + 'x', slots: hit.map(s => ({ ...s, unit: u.id + 'x', id: s.id.replace(u.id + ':', u.id + 'x:') })) });
  }
  return out;
}
const front = (mid, facing, rows, rowGap) => [mid[0] + facing[0] * (rows - 1) * rowGap / 2, mid[1] + facing[1] * (rows - 1) * rowGap / 2];
export const CHU_UNITS = ['ei1', 'ei2', 'ei2r', 'ei3', 'ei3r', 'ei4'], CHU_CENTRE = ['ei2', 'ei2r', 'ei3', 'ei3r'], ALLY_FOOT = ['fi1', 'fi2'], CAVALRY = ['fc1', 'fc2', 'fc3'];
export const ARCHERS = ['fa1', 'fa2', 'fa3'], SHIELDS = ['fs1', 'fs3'];
const CHU = { rows: 5, cols: 6, spacing: 1.8, rowGap: 1.9 }, FOOT = { rows: 6, cols: 5, spacing: 2.4, rowGap: 2.0 }, CAV = { rows: 2, cols: 3, spacing: 2.6, rowGap: 4.0 };
/** The foot's files when they pass the archers' line: fi1 on z 10.2-19.8, fi2 on -18.6..-9.0 (the half lattice). */
const PASS_Z = { fi1: 15.0, fi2: -13.8 };
export function makeUnits() {
  const E = [1, 0], W = [-1, 0], noKnots = { share: 0, size: [4, 6], ahead: [0, 0] };
  const chuBlock = (id, seed) => { const m = simAt(id, 0); return [AB.makeUnit({ id, side: 'chu', rows: CHU.rows, cols: CHU.cols, spacing: CHU.spacing, rowGap: CHU.rowGap, anchor: front(m, E, CHU.rows, CHU.rowGap), facing: E, jitter: .35, seed, knots: noKnots, weapon: 'axe' })]; };
  // the two centre blocks: their front two ranks a unit of their own, the men who stand in the breach after the wedge has gone through
  const chuCentre = (id, seed) => { const m = simAt(id, 0), fr = front(m, E, CHU.rows, CHU.rowGap);
    return [AB.makeUnit({ id: id + 'r', side: 'chu', rows: 2, cols: CHU.cols, spacing: CHU.spacing, rowGap: CHU.rowGap, anchor: fr, facing: E, jitter: .35, seed: seed + 50, knots: noKnots, weapon: 'axe' }),
      AB.makeUnit({ id, side: 'chu', rows: CHU.rows - 2, cols: CHU.cols, spacing: CHU.spacing, rowGap: CHU.rowGap, anchor: [fr[0] - 2 * CHU.rowGap, fr[1]], facing: E, jitter: .35, seed, knots: noKnots, weapon: 'axe' })]; };
  const foot = (id, seed) => { const m = simAt(id, 0); return flat(AB.makeUnit({ id, side: 'ally', rows: FOOT.rows, cols: FOOT.cols, spacing: FOOT.spacing, rowGap: FOOT.rowGap, anchor: front(m, W, FOOT.rows, FOOT.rowGap), facing: W, jitter: .15, seed, knots: noKnots, strength: 1.1, weapon: 'sword', shield: true })); };
  const archers = (id, seed) => { const b = ARCHER_BLOCK[id], rows = id === 'fa2' ? 2 : 4, x0 = ARCHER_BLOCK.ranks[4 - rows];
    return flat(AB.makeUnit({ id, side: 'ally', rows, cols: 4, spacing: 2.4, rowGap: 1.6, anchor: [x0, b.z], facing: W, jitter: .1, seed, knots: noKnots, weapon: 'bow', shield: false })); };
  const shields = (id, of, seed) => flat(AB.makeUnit({ id, side: 'ally', rows: 1, cols: 4, spacing: 2.4, rowGap: 1.6, anchor: [ARCHER_BLOCK.shieldX, ARCHER_BLOCK[of].z], facing: W, jitter: .1, seed, knots: noKnots, weapon: 'sword', shield: true }));
  const cav = (id, seed) => { const m = simAt(id, 0); return AB.makeUnit({ id, side: 'ally', kind: 'horse', rows: CAV.rows, cols: CAV.cols, spacing: CAV.spacing, rowGap: CAV.rowGap, anchor: front(m, W, CAV.rows, CAV.rowGap), facing: W, jitter: .25, seed, knots: { share: 0, size: [3, 3], ahead: [0, 0] }, strength: 1.3, body: HORSE_BODY(ALLY_HORSE), weapon: 'sword' }); };
  return splitBlasted([
    ...chuBlock('ei1', 31), ...chuCentre('ei2', 32), ...chuCentre('ei3', 33), ...chuBlock('ei4', 34),
    foot('fi1', 21), foot('fi2', 22),
    archers('fa1', 26), archers('fa2', 27), archers('fa3', 28), shields('fs1', 'fa1', 29), shields('fs3', 'fa3', 30),
    cav('fc1', 41), cav('fc2', 42), cav('fc3', 43),
  ]);
}

// ================================================================== the plans (cineArmyBattle.createBattle)
const P = (t, id, d = [0, 0]) => { const p = simAt(id, t); return [T(t), p[0] + d[0], p[1] + d[1]]; };
/** The wedge: each troop's route of its front (the simulator's middle less half its depth): a walk behind the archers, a trot through the
 *  interval between fa2 and fa3 and between the two blocks of foot, a canter, the gallop over the last 25 m into Chu's thinned centre at
 *  t .555, slowed in the press, through it by t .68, on at a walk behind Chu's line. While it passes the archers and the foot the three
 *  troops close up on the lead's lane (fc2 3.3 m in from its track, fc3 1.3 m), then open out to the simulator's. */
/** Round 04 (the critic's F2: round 03's wedge walked and trotted, galloped only seen from 30 m up, and all but stopped inside Chu's
 *  centre): ridden as HORSE_RIDING.md's charges are. The three troops stand gathered in the lane behind the archers, push off together
 *  at `wedgeGo` (act II's "the start": about 5 m/s in the first second), reach the riding kit's gallop (14.6 m/s at size 1.42) in
 *  3 s, and ride the last 25 m and through Chu's centre at it; slowed a little in the press, through, then pulled up beyond the
 *  block over 2-3 s (the engine's horses stop at 5 m/s/s) and opened out to the simulator's t 0.68 and t 1 squares. The flank troops
 *  ride 8 m behind the point and push off after it, one troop after another (WEDGE_GO: the right troop 0.15 s, the left 1.1 s later), so they reach the block 0.7 and 1.7 s after it: the cut from the saddle and the man
 *  bowled over are theirs. The lead's keys (the front of fc1) every second: */
const WEDGE_BACK = { fc1: 0, fc2: 8, fc3: 8 }, WEDGE_GO = { fc1: 0, fc2: 1.1, fc3: .15 }, GALLOP = 14.5;
// (the approach: 0.4, 2.7, 7.5, 12.2 and 14.5 m/s over the five seconds from the push-off; through the block at 13.5; the pull-up from 13.5 to a stand in
//  2 s, 7 m/s/s (the engine's `accel` 7.5 for the wedge: a horse pulled up on sliding hinds, HORSE_RIDING.md act II's stop), each troop on its own time)
// (round 05, critic 2's R2: the push-off as II's start, about 5 m/s within the first second: 4.2 m in it, then 7.2, 11.2, 14.5)
// (round 05, the user at 0:29: "horse need to run fast, not walk"; HORSE_RIDING.md's start: gathered and still, then the gallop in 1.5-2 s: 8 m/s/s
//  from 31.15 to 14.5 m/s at 32.95, then the gallop to the block; before, the wedge stands gathered where it waits, it never walks)
const LEAD = ([[31.15, 22.0], [31.45, 21.64], [31.75, 20.55], [32.05, 18.74], [32.35, 16.2], [32.65, 12.94], [32.95, 8.95], [33.6, -.48], [34.7, -16.4], [35.45, -26.5]]).map(([t, x]) => [t + SHIFT, x]), PULL = [[.8, -36.2], [1.6, -39.6], [2.4, -40.4]];
function wedgeRoute(id, lane) {
  const d = (CAV.rows - 1) * CAV.rowGap / 2, back = WEDGE_BACK[id], dl = WEDGE_GO[id], X = x => x - d, s35 = simAt(id, .35), s68 = simAt(id, .68), s1 = simAt(id, 1);
  // the point rides on straight and stops; the flank troops open out to their side as they pull up (the simulator's t 1 squares are 10.5 m apart)
  const out = id === 'fc1' ? 0 : s1[1] - lane, t5 = LEAD.at(-1)[0] + back / GALLOP + dl;
  // (round 05: gathered in its lane from the start, 7-8 m short of the simulator's t 0 square, still until it pushes off; pulled up, it stands)
  return [[T(0), 23.0 + back, lane], ...LEAD.slice(0, -1).map(([t, x]) => [t + dl, x + back, lane]), [t5, LEAD.at(-1)[1], lane + out * .08],
    ...PULL.map(([dt, x], k) => [t5 + dt, x + (id === 'fc1' ? 0 : 1.2), lane + out * [.45, .8, .95][k]])];
}
/** The foot: the simulator's keys, the files stepped onto their passing lanes before the archers' rear rank and kept there through them;
 *  round 04 (F5: it poured in at 1.2 m/s): from `footRun` it runs into the breach behind the wedge at about 5 m/s for 2.8 s
 *  (BODY_ACTING.md's runners, 5.6-5.8 m/s), its front to Chu's remnant at the old front line, then on at a walk to the simulator's t 1. */
function footRoute(id) {
  const d = (FOOT.rows - 1) * FOOT.rowGap / 2, F_ = (p, dz = 0) => [p[0] - d, p[1] + dz];
  const s0 = simAt(id, 0), s5 = simAt(id, .5), s1 = simAt(id, 1), lane = PASS_Z[id], sr = simAt(id, .65), R0 = TIMES.footRun;
  // (round 05, the user at 0:29: "during battle, soldiers should rush, not walk": the foot holds where it stands and goes forward in runs of
  //  BODY_ACTING's 5.8 m/s: up behind the archers by T(.2); through the archers' files 25.0-28.0, which act III's two shots film; a dash to
  //  the simulator's t .5 place; from `footRun` into the breach to Chu's old front; the last steps to the t 1 square at the end)
  const RUN = 5.8, run = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]) / RUN, P0 = F_(s0), P1 = [22.5 - d, lerp(s0[1], lane, .8)], P2 = [17.6 - d, lane], P3 = [5.6 - d, lane], P4 = F_(s5), P5 = F_(sr), P6 = [-19.0, sr[1]], P7 = [-21.0, lerp(sr[1], s1[1], .3)], P8 = F_(s1);
  const t3 = 25.0 + SHIFT + run(P1, P2) + run(P2, P3), t6 = R0 + run(P4, P5) + run(P5, P6), t7 = t6 + run(P6, P7);
  return [[T(0), ...P0], [T(.2) - run(P0, P1), ...P0], [T(.2), ...P1], [25.0 + SHIFT, ...P1], [25.0 + SHIFT + run(P1, P2), ...P2], [t3, ...P3], [T(.5) - run(P3, P4), ...P3], [T(.5), ...P4],
    [R0, ...P4], [R0 + run(P4, P5), ...P5], [t6, ...P6], [t7, ...P7], [T(1) - run(P7, P8), ...P7], [T(1), ...P8]];
}
/** The broken centre's retreat (cineArmyBattle's rout): back and apart, to the back-left and the back-right of the simulator's t 1 squares. */
const ROUT = { ei2: { to: simAt('ei2', 1), speed: 5.4 }, ei3: { to: simAt('ei3', 1), speed: 5.4 } };   // (round 05, the user at 0:29: a broken centre runs; it walked at .85)   // (round 04: .85 m/s, the rout's walk after the men near the lanes have run 2.6 s at 5 m/s)
/** Round 04 (F1, the user's frame at 0:38: Chu's men stood still as the wedge rode into them): the centre sees the charge coming
 *  (cineArmyBattle's plan.react): the men in a horse's lane brace in the front two ranks (the board up about 2 s before, leaning into it,
 *  as HORSE_RIDING.md act VIII's line) and turn and run in the ranks behind (5 m/s, from about 1 s before, then the rout's walk); beside
 *  a lane they step off it, or run. */
const REACT = { front: { to: CAVALRY, brace: [0, 1], see: 2.1, lane: 1.3, side: 3.4, fleeShare: .25, step: 1.4, flee: { at: .9, speed: 5.0, run: 2.2 } },
  back: { to: CAVALRY, brace: [], see: 2.1, lane: 1.3, side: 5.0, fleeShare: .7, step: 1.5, flee: { at: 1.1, speed: 5.2, run: 2.6 } } };
export function makePlans() {
  const hold = (id, dx = 0) => { const p = simAt(id, 0); return [[T(0), ...front(p, [1, 0], CHU.rows, CHU.rowGap)]]; };
  // (round 05: the outer blocks hold their ground and move only at the end, at a run: they drifted at 0.04-0.45 m/s, a walk in a battle)
  // (and the user at 0:42, about 21:00: "soldiers on the defensive side should be running and taking proper reactions too": as the wedge goes
  //  through, T(.68), the outer blocks run back and aside to their t 1 squares, then stand braced facing the breach)
  const chuOuter = id => { const p = (t, dx = 0) => { const q = simAt(id, t); return [T(t), q[0] + (CHU.rows - 1) * CHU.rowGap / 2 + dx, q[1]]; }, a = p(0), b = p(1), r = Math.hypot(b[1] - a[1], b[2] - a[2]) / 5.8; return [a, [T(.68), a[1], a[2]], [T(.68) + r, b[1], b[2]], [b[0], b[1], b[2]]]; };
  const volleyTimes = (dt = 0) => { const out = []; for (let t = T(.04) - .32; t < T(.40); t += 1.9) out.push(t + dt); return out; };
  // (every archer looses each volley: a third of a second after the order, a ripple, nobody together; hit: the share that strike a man)
  // (round 10, the user at 0:04 and both critics' B2: in 0.78 s over 30 m a volley rose 0.2-0.7 m and came in flat at the knee. Lobbed: 2.2 s, 5-6 m
  //  over the field at the top, in at 35-40 degrees, ARCHERY S3/S4's arc: the sky over Chu's centre full of arrows coming down)
  const volleys = (at, dt) => volleyTimes(dt).map((t, k) => ({ t, at: k % 3 === 2 ? at + 'r' : at, hit: .07, flight: 2.2, ripple: [.25, .6] }));
  const centre = id => ({ route: hold(id).map(([t, x, z]) => [t, x - 2 * CHU.rowGap, z]), engage: [T(.5), 99], reach: 3, foes: [...ALLY_FOOT], strength: t => (t < T(.3) ? 1 : t < T(.5) ? .8 : .55), rout: { at: TIMES.shock + .25, ...ROUT[id] }, react: REACT.back });
  const remnant = id => ({ route: hold(id.slice(0, 3)), engage: [T(.5), 99], melee: T(.7), reach: 3.5, foes: [...ALLY_FOOT], strength: .7, react: REACT.front, huntSpeed: 5.6, catchUp: 5.6 });
  return {
    ei1: { route: chuOuter('ei1'), engage: [T(.6), 99], reach: 3, foes: [...ALLY_FOOT], strength: 1, catchUp: 5.6 },
    ei4: { route: chuOuter('ei4'), engage: [T(.6), 99], reach: 3, foes: [...ALLY_FOOT], strength: 1, catchUp: 5.6 },
    ei2: centre('ei2'), ei3: centre('ei3'), ei2r: remnant('ei2r'), ei3r: remnant('ei3r'),
    fi1: { route: footRoute('fi1'), engage: [T(.62), 99], melee: T(.72), reach: 3.5, foes: [...CHU_CENTRE], strength: 1.15, huntSpeed: 5.8, catchUp: 5.8 },
    fi2: { route: footRoute('fi2'), engage: [T(.62), 99], melee: T(.72), reach: 3.5, foes: [...CHU_CENTRE], strength: 1.15, huntSpeed: 5.8, catchUp: 5.8 },
    fa1: { route: [[T(0), ARCHER_BLOCK.ranks[0], ARCHER_BLOCK.fa1.z]], hold: true, volleys: volleys('ei2', .05) },
    fa2: { route: [[T(0), ARCHER_BLOCK.ranks[2], ARCHER_BLOCK.fa2.z]], hold: true, volleys: volleys('ei2', .12) },
    fa3: { route: [[T(0), ARCHER_BLOCK.ranks[0], ARCHER_BLOCK.fa3.z]], hold: true, volleys: volleys('ei3', 0) },
    fs1: { route: [[T(0), ARCHER_BLOCK.shieldX, ARCHER_BLOCK.fa1.z]], hold: true }, fs3: { route: [[T(0), ARCHER_BLOCK.shieldX, ARCHER_BLOCK.fa3.z]], hold: true },
    // (swing: the riders' copies cut from the saddle as they strike, cineArmyBattle.saddleCut; a strike every 0.45 s at the gallop)
    fc1: { route: wedgeRoute('fc1', -2.4), pass: true, engage: [T(.5), 99], foes: [...CHU_UNITS], strikes: [...CHU_CENTRE], swing: true, strikeEvery: .45, accel: 7.5 },
    fc2: { route: wedgeRoute('fc2', 1.0), pass: true, engage: [T(.5), 99], foes: [...CHU_UNITS], strikes: [...CHU_CENTRE], swing: true, strikeEvery: .45, accel: 7.5 },
    fc3: { route: wedgeRoute('fc3', -5.4), pass: true, engage: [T(.5), 99], foes: [...CHU_UNITS], strikes: [...CHU_CENTRE], swing: true, strikeEvery: .45, accel: 7.5 },
  };
}
// the blasted men's units: stand where they were (hold) until the blast takes them (the film's crowd: blastOnCrowd)
const holdPlan = u => ({ route: [[T(0), ...u.anchor]], hold: true });

// ================================================================== the fights the film comes close to (act V)
/**
 * Five fights in the breach, each a man of the alliance's foot against one of the men left standing of Chu's centre: the engine
 * brings each pair together and stands them a sword's reach apart in a ring of open ground (scripted, room); the film's full
 * figures stand where it has them and play the blows with the sword-fight kit (magicVfxMoves cutDown). Blows in battle time:
 * { t, by: 'a' | 'b', on }. a: the alliance's man, b: Chu's.
 */
const H = F;
// (round 10, the user: the close fights at the sword-fight test's level (magicVfxMoves bout, swordFightMoves.js's own steps): every blow here is one the film
//  shows, a blade on a blade or a board, a bash, a kick, a duck, and the cut that decides; on: 'blade' | 'board' | 'body' | 'bash' | 'kick')
export const FIGHTS = [
  { key: 'meetA', a: 'fi1:2', b: 'ei2r:5', room: 2.6, blows: [{ t: SB.grass + 14 * H, by: 'b', on: 'board' }, { t: SB.grass + 36 * H, by: 'a', on: 'body' }] },
  { key: 'meetB', a: 'fi1:4', b: 'ei2r:1', room: 2.6, blows: [{ t: SB.grass + 24 * H, by: 'b', on: 'blade' }, { t: SB.grass + 46 * H, by: 'a', on: 'kick' }] },
  // (round 11: the duel and the board fight are the sword-fight test's own acts (magicVfxDuels): their blows at the test's times, from the shots that
  //  play them: the clash run 12, 19 and 26 frames into clashA; his cut at the head 18 frames into duck5; the cut across the chest; act III's cut across
  //  the board 14 frames into block, the bash 64, the kick 78)
  // (round 12: the axe fight is out (Opus M6); the duel plays the test's act II on to its bind (9 frames into duel6) and the rising cut he steps back from (10 into duel7))
  { key: 'duel', a: 'fi2:2', b: 'ei3r:3', room: 6.5, blows: [{ t: SB.duel + 12 * H, by: 'b', on: 'blade' }, { t: SB.duel + 19 * H, by: 'a', on: 'blade' }, { t: SB.duel + 26 * H, by: 'b', on: 'blade' }, { t: SB.duel6 + 9 * H, by: 'b', on: 'blade' }, { t: SB.duel7 + 10 * H, by: 'b', on: 'blade' }, { t: SB.duel2 + 18 * H, by: 'b', on: 'blade', ducked: true }, { t: FINISH_B.duel, by: 'a', on: 'body' }] },
  { key: 'board', a: 'fi1:3', b: 'ei2r:3', room: 6.5, blows: [{ t: SB.board + 14 * H, by: 'b', on: 'board' }, { t: SB.board + 64 * H, by: 'a', on: 'bash' }, { t: SB.board + 78 * H, by: 'a', on: 'kick' }] },
];
export const scriptedOf = (fights = FIGHTS) => fights.map(fg => ({ a: fg.a, b: fg.b, from: fg.blows[0].t - 3.2, room: fg.room, blows: fg.blows.map(b => ({ ...b, weight: b.on === 'heavy' ? 3 : 2 })) }));

/** The battle, played forward once (a few seconds). scripted / hidden / passes: the close fights and the full figures of the film (magicVfxMoves). */
export function makeBattle({ scripted = scriptedOf(), hidden = [], passes = [] } = {}) {
  const units = makeUnits(), plans = makePlans();
  for (const u of units) if (!plans[u.id]) plans[u.id] = holdPlan(u);
  return AB.createBattle({ units, plans, from: 0, to: TIMES.end, scripted, hidden, passes });
}

/** The men a blast reached, with how far they stood from it and what it did to them (blastThrow: thrown, knocked, or nothing). */
export function blastVictims(battle, b) {
  const near = [], throws = [];
  for (const m of battle.men) { if (m.kind === 'horse') continue; const s = battle.where(m.idx, b.t - 1e-3), d = Math.hypot(s.x - b.at[0], s.z - b.at[2]); if (d > 6) continue;
    near.push({ id: m.id, d }); const r = blastThrow(b, s, { seed: m.seed }); if (r) throws.push({ id: m.id, d, kind: r.kind }); }
  return { near, throws };
}
/**
 * The annotated build, C8 (STORY.md V.20: "Chu is split in two, its halves breaking back toward the river"): from just before the last wide, Chu's living
 * men are a rout (the crowd-shots skill's fleeing(): every man his own heading, speed and weave, a share with empty hands, a share looking back), not the
 * engine's standing blocks: the southern half (ei1, ei2, ei2r) west-south-west, the northern (ei3, ei3r, ei4) west-north-west. The alliance's foot runs
 * on west through the gap after them. The hand-over is on the cut into 'split' (the film draws it by shot, never in view); the dead stay the engine's.
 * lead: how long before that cut the rout began (s): each man starts from where the engine has him then.
 */
export const ROUT_C8 = {
  shots: ['split', 'last'], lead: .4,
  ways: { ei1: [-.9, .43], ei2: [-.9, .43], ei2r: [-.9, .43], ei3: [-.9, -.43], ei3r: [-.9, -.43], ei4: [-.9, -.43] },
  flee: { fan: .45, own: .25, speed: [4.8, 6.2], weave: .5, drops: .3, looks: .3 },
  // the alliance's foot coming on west through the gap it made (a pursuit at BODY_ACTING's run, each man from where the engine has him)
  pursue: { units: ['fi1', 'fi2'], way: [-1, 0], fan: .12, own: .1, speed: [5.4, 6.0], weave: .2, drops: 0, looks: 0 },
};
export { G0, REEDFORD, EAST, WEST };
