// The battle of the Redwater (STORY.md I.2; clips 3-6): the two hosts, man by man, on one clock, played once, so that every clip of the battle draws the same
// men in the same places: Chu's column that wades the river (clip 3), clambers up the north bank and forms its line (clip 4), charges, meets Sorrel's line and
// breaks it (clip 5), and runs on past Sorin's knoll (clip 6).
//
// The clocks (seconds):
//   rw  the Redwater's: 0 is the moment the column's head steps into the water (z 13). Clip 3 shows rw 2 .. 52 (the head wades to the north shelf).
//   s   the battle's (cineArmyBattle's, as the alliance-rush test's plan: 0 is the order to charge). s = rw - RW_ORDER.
// Before the battle's first second (rw < RW_ORDER + PT.from) the men are on their crowd paths: Chu's column (crowd-shots' `marching` on the ford's line,
// CROWD S10-S12) and Sorrel's line standing in its ranks (crowd-shots' `standing`); from PT.from on they are cineArmyBattle's, played forward once.
// The column's men ARE the battle's Chu men (their ids, seeds, heights and steps), in the battle's own order, so the copy who wades in clip 3 is the copy
// who forms the line in clip 4 and fights in clip 5 (a copy's template and face follow his id).
//
// What changed from the alliance-rush test's plan (allianceRushPlan.js makeUnits, makePlans, makeBattle): the axis (the test's x, west to east, is the
// Redwater's z, north to south: Sorrel faces south where the alliance faced east, Chu comes north); the alliance's five blocks, its wing and its second wave
// are Sorrel's one line of 78 (the episode's bar: a third of Chu's or a little more); Chu keeps the test's three blocks, its wing and its second wave (225
// men: its second wave is the column's tail, the last men out of the river); no hoglins, no horse, no archers, no dragon; the run is the north bank's flat
// (63 m between the fronts, not 100), run at 5.8 m/s (the user's 5.6-6; the test's 5.35), so the fronts meet 5.8 s after the order, at z -60.2, abreast of
// Sorin's knoll; Sorrel routs (STORY I.2: "their line breaks and they run") at PT.rout, north past the knoll. (Changed 2026-12-18, the lead's look at clip 3:
// Sorrel's line was at z -46, 22 m from Chu's, the fronts met 2.6 s after the order.) Chu's host waiting on the far bank (CHU_RES: 240 more, the lead's
// "extend the far-bank column with copies back into the haze, as A does with its second wave") stays there through the battle: it is not in the battle's
// plans; every clip draws it with chuReserve(rw); and the column's tail, 150 more (TAIL), wades after the 225 and halts on the far bank (chuTail(rw)). Clip 4 (2026-12-18) brings the column up the bank and into its line (chuForming(rw)) and sets the order's second (RW_ORDER); the numbers of clips 5-6 (PT) are provisional until those clips are planned.
import * as AB from '../../../../cineArmyBattle.js';
import * as CS from '../../../../cineCrowdShots.js';
import { MARKS, standY, wadeY, REDWATER } from './field.js';
const { lookAbout } = CS;

export const FPS = 30, RUN = 5.8, XM = .9;
const smooth = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const lerp = (a, b, k) => a + (b - a) * k;

// ------------------------------------------------------------------ the hosts
/** Sorrel: one line, [id, x of its front's middle, files, ranks]: 78 men, its front at z -46 (MARKS.sorrel), facing south. */
export const SORREL = [['sorInf', MARKS.sorrel.x, 26, 3]];
/** Chu: the test's three blocks [id, x, files, ranks] (80, 30, 80), its wing [id, x, men] (10) and its second wave [id, x, files, ranks] (10, 9, 6): 225 men. */
export const CHU_FOOT = [['chuInf1', -26, 16, 5], ['chuInf0', -4, 10, 3], ['chuInf2', 18, 16, 5]];
export const CHU_WING = ['chuWing', 36, 10];
export const CHU_SUP = [['chuSup1', -27, 10, 1], ['chuSup2', -13.5, 9, 1], ['chuSup3', 24, 6, 1]];   // (2026-12-18, clip 4: one rank each along the water's edge, clear of the column's mouth (x -7.1 .. -0.8); were 5x2 at -26, 3x3 at -4, 3x2 at 18)
const Z_SOR = MARKS.sorrel.front, Z_CHU = MARKS.chuLine.front - 2, Z_SUP = -15.8;   // (2026-12-18, clip 4's build: Chu's front at z -27, its five ranks ending at -20.7, so the column's men can walk behind them on the bank to their places; the second wave one rank along the bank's edge (was: the front at -24, the second wave at -15.6, its back rank in the water) at the water's edge)

export function makeUnits() {
  const foot = (id, side, x, z, cols, rows, facing, seed, o = {}) => AB.makeUnit({ id, side, rows, cols, anchor: [x, z], facing, spacing: 1.4, seed, strength: 1, knots: { share: .35, size: [4, 6], ahead: [2, 3.5] }, ...o });
  return [
    ...SORREL.map(([id, x, cols, rows], k) => foot(id, 'sor', x, Z_SOR, cols, rows, [0, 1], 21 + k, { spacing: 1.6, rowGap: 1.7 })),
    ...CHU_FOOT.map(([id, x, cols, rows], k) => foot(id, 'chu', x, Z_CHU, cols, rows, [0, -1], 41 + k)),
    AB.makeUnit({ id: CHU_WING[0], side: 'chu', rows: 1, cols: CHU_WING[2], anchor: [CHU_WING[1], Z_CHU], facing: [0, -1], spacing: 1.3, jitter: .25, seed: 77, knots: { share: 0, size: [5, 5], ahead: [0, 0] }, strength: 1 }),
    ...CHU_SUP.map(([id, x, cols, rows], k) => foot(id, 'chu', x, Z_SUP, cols, rows, [0, -1], 91 + k, { knots: { share: 0, size: [3, 3], ahead: [0, 0] }, jitter: .3 })),
  ];
}
export const UNITS = makeUnits();
/** Every man, in the battle's order (cineArmyBattle.createBattle numbers them unit by unit, slot by slot): { id, unit, side, idx, seed, tall, phase0, cadK, ... }. */
export const MEN = UNITS.flatMap(u => u.slots).map((s, idx) => ({ ...s, idx }));
export const CHU_MEN = MEN.filter(m => m.side === 'chu'), SOR_MEN = MEN.filter(m => m.side === 'sor');

// ------------------------------------------------------------------ before the battle: the column wades, the line waits (the crowd paths)
/** The column: six abreast on the ford's line (MARKS.ford), 1.5 m a rank, wading at half a metre a second (waist-deep, boards over their heads). */
export const COLUMN = { x: MARKS.ford.x, files: 6, spacing: 1.3, rowGap: 1.5, speed: .5, enter: REDWATER.water[1] };
const colUnit = AB.makeUnit({ id: 'chuColumn', side: 'chu', rows: Math.ceil(CHU_MEN.length / COLUMN.files), cols: COLUMN.files, n: CHU_MEN.length, anchor: [COLUMN.x, 0], facing: [0, -1], spacing: COLUMN.spacing, rowGap: COLUMN.rowGap, jitter: .14, seed: 83, knots: { share: 0, size: [6, 6], ahead: [0, 0] } });
colUnit.slots.forEach((s, j) => { const m = CHU_MEN[j]; Object.assign(s, { id: m.id, seed: m.seed, tall: m.tall, phase0: m.phase0, cadK: m.cadK, speedK: m.speedK }); });
export const COLUMN_SLOTS = colUnit.slots;
const ROAD = CS.pathOf([[COLUMN.x, MARKS.ford.from], [COLUMN.x, MARKS.ford.to]]);
/** The head of the column at rw: z, and its distance along the ford's road. */
export const headZ = rw => COLUMN.enter - COLUMN.speed * rw;
const sHead = rw => MARKS.ford.from - headZ(rw);
/** Where a slot of the column is at rw (the place's own x, z), without the copies' small looseness: for a full figure who walks in a copy's place. */
export function columnSpot(slot, rw) { const p = ROAD.at(sHead(rw) - slot.back), n = [-p.dir[1], p.dir[0]]; return { x: p.x + n[0] * slot.right, z: p.z + n[1] * slot.right }; }
/** How far a man is into the river's water (0 on the bank, 1 waist-deep): his board goes up over his head as he steps down into it. */
export const inWater = z => smooth(REDWATER.water[1] + 3.2, REDWATER.water[1] + .6, z) * (1 - smooth(REDWATER.water[0] - .6, REDWATER.water[0] - 3.2, z));
/**
 * Chu's column at rw: the copies' entries (the place's own coordinates; cineArmy's keys), boards raised over the heads of the men in the water and of those
 * about to go in (armL, elbowL: the board in the left fist, over the head), the head bowed a little under it. hide(id): the men a full figure stands in for.
 */
export function chuColumn(rw, { hide = () => false } = {}) {
  const list = CS.marching(ROAD, colUnit, sHead(rw), rw, { speed: COLUMN.speed, t0: 0 });
  const out = [];
  for (const e of list) {
    if (hide(e.key)) continue;
    const k = inWater(e.z);
    e.y = wadeY(e.z);
    if (k > 0) { e.armL = lerp(.62, 2.62, k); e.elbowL = lerp(.62, .42, k); e.headPitch = (e.headPitch ?? 0) - .12 * k; e.guard = 0; }
    out.push(e);
  }
  return out;
}
/** Sorrel's line at rw, waiting in its ranks (crowd-shots' standing: each his own weight, board and look about). */
export function sorrelLine(rw, { hide = () => false } = {}) {
  const out = [];
  for (const u of UNITS.filter(v => v.side === 'sor')) for (const e of CS.standing(u, rw)) { if (hide(e.key)) continue; e.y = standY(e.x, e.z); out.push(e); }
  return out;
}
/** Chu's host waiting on the far bank either side of the ford, [id, x of its front's middle, files, ranks]: 240 men, their front at z 21.5 (MARKS.reserve), facing north.
 *  They wait their turn at the ford and stay there through the battle (clips 3-5): not in the battle's plans; their ids are their own (a copy's template and face follow his id). */
export const CHU_RES = [['chuRes1', -23, 20, 6, 21.5], ['chuRes2', 23, 20, 6, 24.5]];   // (x -37..-9 and 9..37: the column's road between them; the east block 4 m behind Zoltan's horse)
export const RES_UNITS = CHU_RES.map(([id, x, cols, rows, z], k) => AB.makeUnit({ id, side: 'chu', rows, cols, anchor: [x, z], facing: [0, -1], spacing: 1.4, rowGap: 1.5, jitter: .3, seed: 131 + k, strength: 1, knots: { share: 0, size: [4, 4], ahead: [0, 0] } }));
export const RES_COUNT = RES_UNITS.reduce((n, u) => n + u.slots.length, 0);
/** Chu's waiting host at rw (crowd-shots' standing: each his own weight and look about). */
export function chuReserve(rw) {
  const out = [];
  for (const u of RES_UNITS) for (const e of CS.standing(u, rw)) { e.y = standY(e.x, e.z); out.push(e); }
  return out;
}
/** The column's tail: 150 more, six abreast, 25 ranks, a rank behind the column's last; they wade after it at its pace (clip 3: on the far bank and
 *  beyond the place's edge, back into the haze), and their front halts on the far bank at z 17 (rw 109) and waits there (clips 4-5). Their ids are chuTail:k. */
export const TAIL = { n: 150, stop: 17 };
const tailUnit = AB.makeUnit({ id: 'chuTail', side: 'chu', rows: Math.ceil(TAIL.n / COLUMN.files), cols: COLUMN.files, n: TAIL.n, anchor: [COLUMN.x, 0], facing: [0, -1], spacing: COLUMN.spacing, rowGap: COLUMN.rowGap, jitter: .14, seed: 89, knots: { share: 0, size: [6, 6], ahead: [0, 0] }, strength: 1 });
const TAIL_GAP = colUnit.rows * COLUMN.rowGap;
export function chuTail(rw) {
  const s = Math.min(sHead(rw) - TAIL_GAP, MARKS.ford.from - TAIL.stop);
  const out = CS.marching(ROAD, tailUnit, s, rw, { speed: COLUMN.speed, t0: 0 });
  for (const e of out) e.y = wadeY(e.z);
  return out;
}
/** Where a slot of Sorrel's line stands (a full figure in a copy's place): { x, z, yaw }. */
export function sorrelSpot(id) { const u = UNITS.find(v => v.side === 'sor'), s = u.slots.find(q => q.id === id), f = u.facing; return { x: u.anchor[0] - f[1] * s.right - f[0] * s.back, z: u.anchor[1] + f[0] * s.right - f[1] * s.back, yaw: AB.yawOf(f[0], f[1]) }; }

// ------------------------------------------------------------------ clip 4: up the bank and into the line
/**
 * Up the bank and into the line (clip 4; STORY.md I.2: "each man finding his place in his own time"). Each man of the column wades on in his place until
 * he is up on the north bank, on the lane (z FORM.lane, between where the line's back rank will stand and the bank's edge); there he stops a moment (his
 * rank's own look about: nobody where he should be), walks along the lane to his own file of the line and up it to his place, turns to the front and stands
 * (crowd-shots' standing: each his own weight and look about). The front ranks fill first and every man of a rank walks at one pace, in single file on the
 * lane, so no man walks through another or through one who stands: each file of the column has its own lane, 0.6 m apart (the files that go furthest the
 * furthest from the water, so a man along his lane never crosses the file of the rank behind him). His board comes down as he climbs out, each man in his own
 * time (boards out of line). The second wave (CHU_SUP), the column's last men, stands in one rank along the bank's edge, south of the lanes.
 * Every man is in his place by formDone(), before the battle's first second (RW_ORDER + PT.from).
 */
export const FORM = { lane: -16.9, gap: .6, speed: 1.4, look: 1.0, ease: .4, turn: .8 };
let FPLAN = null;
function formPlan() {
  if (FPLAN) return FPLAN;
  const spots = new Map(); for (const u of UNITS.filter(v => v.side === 'chu')) for (const e of CS.standing(u, 0)) spots.set(e.key, e);
  FPLAN = CHU_MEN.map((m, j) => {
    const c = COLUMN_SLOTS[j], x0 = COLUMN.x + c.right, sp = spots.get(m.id), west = sp.x < x0, lz = FORM.lane - FORM.gap * (west ? c.col : COLUMN.files - 1 - c.col), sup = m.unit.startsWith('chuSup');
    const pts = [[x0, FORM.lane], [x0, lz], [sp.x, lz], [sp.x, sp.z]].filter((p, i, a) => i === 0 || Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) > .05);
    if (pts.length < 2) pts.push([x0, FORM.lane - .06]);
    const path = CS.pathOf(pts), tX = (COLUMN.enter - FORM.lane + c.back) / COLUMN.speed;
    let t0 = tX + FORM.look * AB.rnd(c.row, 7);
    const T = path.length / FORM.speed + FORM.ease, dirEnd = path.at(path.length).dir;
    return { id: m.id, seed: m.seed, tall: m.tall, cadK: m.cadK, path, tX, t0, tA: t0 + T, T, sp, off: .4 + 1.6 * AB.rnd(m.seed, 9), yawIn: AB.yawOf(dirEnd[0], dirEnd[1]),
      phX: m.phase0 + Math.PI * AB.cadence(COLUMN.speed) * m.cadK * tX };
  });
  return FPLAN;
}
/** When the last man of the 225 stands in his place (rw). */
export const formDone = () => Math.max(...formPlan().map(p => p.tA + FORM.turn));
const wrapA = a => Math.atan2(Math.sin(a), Math.cos(a));
const groundY = (x, z) => (z > REDWATER.water[0] - 1.5 ? wadeY(z) : standY(x, z));   // (the shelf and the water: the column's eased steps; the bank: its blocks)
/** Chu's 225 at rw (clip 4 and after): in the column, on the lane, or in their places; entries as chuColumn's. hide(id): the men a full figure stands in for; expr: the copies' faces. */
export function chuForming(rw, { hide = () => false, expr = 'grim' } = {}) {
  const plan = formPlan(), col = new Map(CS.marching(ROAD, colUnit, sHead(rw), rw, { speed: COLUMN.speed, t0: 0 }).map(e => [e.key, e]));
  const stand = new Map(); for (const u of UNITS.filter(v => v.side === 'chu')) for (const e of CS.standing(u, rw)) stand.set(e.key, e);
  const out = [], v = FORM.speed, a = FORM.ease;
  for (const p of plan) {
    if (hide(p.id)) continue;
    let e;
    if (rw < p.tX) {   // in the column: wading, then up the shelf; the board over his head in the water, down as he comes out, each in his own time
      e = col.get(p.id); const k = inWater(e.z + (e.z < 0 ? p.off : 0));
      e.y = wadeY(e.z); if (k > 0) { e.armL = lerp(.62, 2.62, k); e.elbowL = lerp(.62, .42, k); e.headPitch = (e.headPitch ?? 0) - .12 * k; e.guard = 0; }
    } else if (rw < p.tA) {   // the look about on the lane, then the walk along it and up his file (the step's phase goes with the distance: no foot slides)
      const tau = Math.max(0, rw - p.t0), T = p.T, L = p.path.length;
      const s = tau < a ? v * tau * tau / (2 * a) : tau > T - a ? L - v * (T - tau) ** 2 / (2 * a) : v * (tau - a / 2), sp = tau <= 0 ? 0 : tau < a ? v * tau / a : tau > T - a ? v * (T - tau) / a : v;
      const q = p.path.at(Math.max(0, Math.min(L, s))), yaw = tau <= 0 ? AB.yawOf(0, -1) : AB.yawOf(q.dir[0], q.dir[1]);
      e = AB.copyPose({ id: p.id, x: q.x, z: q.z, y: groundY(q.x, q.z), yaw, speed: sp, phase: p.phX + Math.PI * p.cadK * AB.cadence(v) / v * Math.max(0, s), stride: AB.strideOf(sp), tall: p.tall }, { i: p.seed, t: rw });
      e.key = p.id; if (tau <= 0) e.headYaw = 2 * lookAbout(p.seed, rw);
      const k = inWater(FORM.lane + p.off - s); if (k > 0) { e.armL = lerp(.62, 2.62, k); e.elbowL = lerp(.62, .42, k); e.guard = 0; }
    } else {   // in his place: turned to the front (small steps), then standing
      e = stand.get(p.id); e.y = groundY(e.x, e.z);
      const u = (rw - p.tA) / FORM.turn; if (u < 1) { e.yaw = p.yawIn + wrapA(e.yaw - p.yawIn) * u * u * (3 - 2 * u); e.stride = .15; e.speed = .3; e.phase = p.phX + 2 * u; }
    }
    if (expr) e.expr = expr;
    out.push(e);
  }
  return out;
}

// ------------------------------------------------------------------ the battle (clips 5-6)
/** The Redwater clock's second of the order to charge (the drums' BOOM): clip 4's last frame (2026-12-18, clip 4's build: the line formed by formDone(), and the
 *  battle's first second, PT.from, 8 s before the order: was 14). */
export const RW_ORDER = 210;
/** Where the fronts meet: Chu from z -27 and Sorrel from z -90 at the run (each 1.4 m in its first half second, then RUN), Sorrel 0.6 s later: z -60.2, 5.8 s after the order. */
export const Z_MEET = (Z_CHU + Z_SOR - RUN * .6) / 2;
export const PT = { from: -8, order: 0, sorGo: .6, meet: +(.5 + ((Z_CHU - 1.4) - (Z_MEET + XM)) / RUN).toFixed(2), rout: 16.45, end: 34 };   // (round 02, 2026-12-19: the break at 16.45 (was 13.5): the pair trades cuts first, the finisher in slow motion)   // (2026-12-19, clip 5's build: the rout 13.5 s after the order (was 11): the meeting, a pair's cuts and Milo's fight before it; the battle to 34 s for clip 6)
export const CHU_ON = 1.4, BORNE = 3.0;
export function makePlans() {
  const S = PT.from, zMeet = Z_MEET;
  const tA = PT.sorGo + .5 + ((zMeet - XM) - (Z_SOR + 1.4)) / RUN, tC = (z0, late) => late + .5 + ((z0 - 1.4) - (zMeet + XM)) / RUN;
  const chu = (x, z0, late = 0) => [[S, x, z0], [PT.order + late, x, z0], [late + .5, x, z0 - 1.4], [tC(z0, late), x, zMeet + XM], [PT.meet + 2, x, zMeet + XM], [PT.rout + 1, x, zMeet + XM - BORNE], [PT.end, x, zMeet + XM - BORNE - CHU_ON * (PT.end - PT.rout - 1)]];   // (2026-12-19, clip 5: after the break Chu walks on through at CHU_ON m/s, "They're through!" (it stood where it met))
  const sor = x => [[S, x, Z_SOR], [PT.sorGo, x, Z_SOR], [PT.sorGo + .5, x, Z_SOR + 1.4], [tA, x, zMeet - XM], [PT.meet + 2, x, zMeet - XM], [PT.rout, x, zMeet - XM - BORNE], [PT.end, x, zMeet - XM - BORNE]];   // (round 02: borne back BORNE m before the break, STORY "Sorrel's men are borne back")
  const foes = id => (id === 'sor' ? CHU_MEN : SOR_MEN).map(m => m.unit).filter((u, i, a) => a.indexOf(u) === i);
  const press = [PT.meet + .6, PT.end, .7];
  return {
    ...Object.fromEntries(SORREL.map(([id, x]) => [id, { route: sor(x), charge: [PT.sorGo, PT.meet], engage: [PT.meet - 1.5, 99], press, reach: 3.5, foes: foes('sor'), strength: .92,
      rout: { at: PT.rout, to: [-70, -82], speed: 5.4 } }   /* (2026-12-19, clip 5: west-north-west along the knoll's north foot, past Sorin (was [-48, -110], 35 m north of him)) */])),
    ...Object.fromEntries([...CHU_FOOT, [CHU_WING[0], CHU_WING[1]]].map(([id, x]) => [id, { route: chu(x, Z_CHU), charge: [PT.order, PT.meet], engage: [PT.meet - 1.5, 99], press, reach: 3.5, foes: foes('chu'), strength: 1.05 }])),
    ...Object.fromEntries(CHU_SUP.map(([id, x], k) => [id, { route: chu(x, Z_SUP, .4 + .2 * k), charge: [.4, PT.meet + 1], engage: [PT.meet - 1, 99], press, reach: 3.5, foes: foes('chu'), strength: 1.0 }])),
  };
}
let BATTLE = null;
/** The battle, played forward once (on first use: clip 3 does not need it). */
export function battle() { return (BATTLE ??= AB.createBattle({ units: UNITS, plans: makePlans(), from: PT.from, to: PT.end })); }
