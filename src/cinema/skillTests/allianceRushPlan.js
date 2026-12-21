// The Alliance Rush's battle plan (film/guides/tests/ARMY_RUSH_BATTLE/ANNOTATED_STORY-alliance-rush.md section 2): the
// field, the units, their routes and the times, on one clock (the battle's: the order is at 0, the fronts meet near 9).
// The battle is cineArmyBattle's, played forward once; the film reads it at any moment (allianceRushStory.js: the rush is
// cut across, so two shots may show the same second from both sides).
//
//   The field (x east, z south; metres): the alliance in the west facing east, Chu in the east facing west on a terrace
//   two blocks higher (its edge, the BANK, at x = 48: Chu's host leaps down it as the rush begins). From the north:
//     Luvale's foot (z -34..-20) | a hoglin | Qi's foot (two blocks, a hoglin between: Tusker-Khan's) | a hoglin |
//     Jin's piglins (two blocks, a hoglin between) | the right wing: nine picked men, three of each realm (the single
//     fights are theirs: the film's full figures stand in for them) | Qi's horse
//   Chu: three blocks of foot (north, centre, south) and ten men out on its left wing; the dragon strides behind the
//   centre block.
//   The hoglins are riderless horses to the battle (kind 'horse', pass: true): they run in the lanes level with the front
//   rank, charge the last 20 m, and whoever of Chu is in their way is thrown or put down (cineArmyBattle: a horse's
//   shoulder throws a man). The film draws each as the game's hoglin on its track (cineRide.createRideBeast).
import * as AB from '../cineArmyBattle.js';

export const FPS = 30, GY = 3, TERRACE = 2, BANK = 48;
/** Times of the plan (s on the battle's clock). */
export const PT = {
  from: -14,
  chuIn: -13.0,        // Chu's host comes on, at a march (6.3 m in 3.5 s)
  chuHalt: -9.5,       // ... and stops 4 m behind the bank
  order: 0,            // her staff levelled: both hosts go
  cavGo: 3.6,          // Qi's horse, held back on the south flank, gallops
  hogCharge: 6.5,      // the hoglins leave the front rank behind
  meet: 9.0,           // the fronts meet (the first blow of the film's foreground pair: allianceRushActs)
  cavPass: 9.3,        // Qi's horse passes the south end of Chu's line
  cavBack: 19.0,       // ... and comes back through the rear of Chu's south block
  cavStrike: 21.7,
  end: 38,
};
export const RUN = 5.35, HOG_RUN = 9.4, GALLOP = { v: 11.4, size: 1.68 }, HOG_SIZE = 1.25;
export const XA0 = -49, XC0 = 51, XM = .9, CHU_BACK = 6.3;   // the fronts at the order; the anchors' last places either side of the line they meet on
/** The blocks: [id, the middle of its front (z), files, ranks]. */
export const AL_FOOT = [['luInf', -27, 10, 4], ['qiInf1', -9, 10, 4], ['qiInf2', 9, 10, 4], ['jinInf1', 23.5, 5, 4], ['jinInf2', 34.5, 5, 4]];
export const CHU_FOOT = [['chuInf1', -23, 16, 5], ['chuInf0', 0, 10, 3], ['chuInf2', 23, 16, 5]];
/** The wings: [id, the middle of its front (z), men]; the alliance's nine from the north Luvale, Qi, Jin. */
export const AL_WING = [['wingLu', 42.5, 3], ['wingQi', 47, 3], ['wingJin', 51.5, 3]], CHU_WING = ['chuWing', 47, 10];
/**
 * The second wave on the south wing (round 02, both critics: the single fights stood on empty grass with the battle
 * 15-20 m off): the men who come up behind the picked nine and behind Chu's ten, so that the wing's fights are inside a
 * melee, with men who run in, fight, fall and lie there. [id, side, the middle of its front (z), files, ranks, metres
 * behind its wing's front, seconds after the order it goes]. The bands north of the fights (z 33-38 and z 39.5-42.5) are what the
 * sword test's lenses look into, 6 to 15 m behind the pairs; the hoglin's lane and the thrown men's (z 43-47) is left
 * clear between them. The band south of the fights (z 56-60) is behind the lenses, and seen by the shots that look that way. Qi's six and
 * Chu's nine in the middle lanes are reserves: they stand 25-30 m behind their wings, run with them from the order, and
 * meet behind the first fight as it ends (14 s), on the ground the alliance's second line has left by then.
 */
export const SUPPORT = [
  ['supLu', 'al', 35.6, 4, 2, 4.0, .15], ['supQi', 'al', 41.0, 3, 2, 30, .3], ['supJin', 'al', 58.2, 4, 2, 4.5, .2],
  ['chuSup1', 'chu', 35.2, 5, 2, 4.0, .2], ['chuSup2', 'chu', 41.0, 3, 3, 28, .4], ['chuSup3', 'chu', 57.8, 3, 2, 4.5, .4],
];
export const HOGS = [['hog0', -18], ['hog1', 0], ['hog2', 18], ['hog3', 29]];   // (hog1 is Tusker-Khan's)
export const AL_IDS = [...AL_FOOT, ...AL_WING, ...SUPPORT.filter(u => u[1] === 'al')].map(u => u[0]), CHU_IDS = [...CHU_FOOT, CHU_WING, ...SUPPORT.filter(u => u[1] === 'chu')].map(u => u[0]), HOG_IDS = HOGS.map(h => h[0]);
export const FIELD = { x: [-96, 111], z: [-96, 111], archers: [-66, 0], cav: [-58, 64], dragon: [XC0 + 14, 0], wing: [1, 45], dragonLands: [-13, 50] };
export const HORSE_BODY = size => ({ length: 2.3 * size / 1.12, width: 1.0 * size / 1.12 });
const HOG_BODY = { length: 2.6, width: 1.5 };

/**
 * The ground's height: Chu's terrace east of the bank, the field west of it, and between them the arc of a man who
 * runs off the edge at the run (he is in the air 0.64 s and lands 3.7 m out). A copy's feet, a runner's and the
 * dragon's follow it.
 */
export function groundY(x) {
  if (x >= BANK) return GY + TERRACE;
  const d = BANK - x, fall = 4.9 * (d / RUN) ** 2;
  return fall >= TERRACE ? GY : GY + TERRACE - fall;
}
/** The blocks' own height (the terrace as it is built: a wall of two blocks at the bank). */
export const blockY = x => (x >= BANK ? GY + TERRACE : GY);

export function makeUnits() {
  const foot = (id, side, z, cols, rows, x, facing, seed, o = {}) => AB.makeUnit({ id, side, rows, cols, anchor: [x, z], facing, spacing: 1.4, seed, strength: 1, knots: { share: .35, size: [4, 6], ahead: [2, 3.5] }, ...o });
  return [
    ...AL_FOOT.map(([id, z, cols, rows], k) => foot(id, 'al', z, cols, rows, XA0, [1, 0], 21 + k, /^jin/.test(id) ? { shield: false, weapon: 'axe' } : {})),
    ...AL_WING.map(([id, z, n], k) => AB.makeUnit({ id, side: 'al', rows: 1, cols: n, anchor: [XA0, z], facing: [1, 0], spacing: 1.5, jitter: .25, seed: 71 + k, knots: { share: 0, size: [3, 3], ahead: [0, 0] }, strength: 1.05, ...(id === 'wingJin' ? { shield: false, weapon: 'axe' } : {}) })),
    AB.makeUnit({ id: CHU_WING[0], side: 'chu', rows: 1, cols: CHU_WING[2], anchor: [XC0 + CHU_BACK, CHU_WING[1]], facing: [-1, 0], spacing: 1.3, jitter: .25, seed: 77, knots: { share: 0, size: [5, 5], ahead: [0, 0] }, strength: 1 }),
    AB.makeUnit({ id: 'qiArch', side: 'al', rows: 2, cols: 8, anchor: FIELD.archers, facing: [1, 0], spacing: 1.5, seed: 29, knots: { share: 0, size: [4, 6], ahead: [2, 5] }, weapon: 'bow', shield: false }),
    AB.makeUnit({ id: 'qiCav', side: 'al', kind: 'horse', rows: 2, cols: 5, anchor: FIELD.cav, facing: [1, 0], spacing: 3.4, rowGap: 5.0, seed: 31, knots: { share: .3, size: [2, 3], ahead: [1.5, 3] }, strength: 1.15, body: HORSE_BODY(GALLOP.size) }),
    ...HOGS.map(([id, z], k) => AB.makeUnit({ id, side: 'al', kind: 'horse', rows: 1, cols: 1, anchor: [XA0 - .5, z], facing: [1, 0], seed: 61 + k, knots: { share: 0, size: [1, 1], ahead: [0, 0] }, jitter: 0, strength: 1.3, body: HOG_BODY })),
    ...CHU_FOOT.map(([id, z, cols, rows], k) => foot(id, 'chu', z, cols, rows, XC0 + CHU_BACK, [-1, 0], 41 + k)),
    // (the second wave: last in the list, so that every man of round 01's battle keeps his number)
    ...SUPPORT.map(([id, side, z, cols, rows, back], k) => foot(id, side, z, cols, rows, side === 'al' ? XA0 - back : XC0 + CHU_BACK + back, side === 'al' ? [1, 0] : [-1, 0], 91 + k, { knots: { share: 0, size: [3, 3], ahead: [0, 0] }, jitter: .3, ...(id === 'supJin' ? { shield: false, weapon: 'axe' } : {}) })),
  ];
}

/** A charge ridden as the horse kit rides one (the hammer-and-anvil plan's): stand, gather, gallop into a place at a time. */
export function charge(from, to, { v, gather = 1.0 } = {}) {
  const L = Math.hypot(to[1] - from[1], to[2] - from[2]), u = [(to[1] - from[1]) / L, (to[2] - from[2]) / L], dg = v * .55 * gather, gallop = (L - dg - .6) / v, dG = v * gallop;
  const pG = [to[1] - u[0] * dG, to[2] - u[1] * dG], pg = [pG[0] - u[0] * dg, pG[1] - u[1] * dg], r = x => +x.toFixed(2);
  return [[r(to[0] - gallop - gather), r(pg[0]), r(pg[1])], [r(to[0] - gallop), r(pG[0]), r(pG[1])], [to[0], to[1], to[2]]];
}

export function makePlans() {
  const S = PT.from, tA = .5 + (-XM - XA0 - 1.4) / RUN, tC = .5 + (XC0 - 1.4 - XM) / RUN;
  const al = z => [[S, XA0, z], [PT.order, XA0, z], [.5, XA0 + 1.4, z], [tA, -XM, z], [PT.end, -XM + .4, z]];
  const chu = z => [[S, XC0 + CHU_BACK, z], [PT.chuIn, XC0 + CHU_BACK, z], [PT.chuHalt, XC0, z], [PT.order, XC0, z], [.5, XC0 - 1.4, z], [tC, XM, z], [PT.end, XM - .4, z]];
  // a hoglin: with the front rank until hogCharge, then at its own run into Chu's line, through it, round behind it and back through
  const hog = (z, k) => { const x1 = XA0 - .5 + 1.4 + RUN * (PT.hogCharge - .5), tHit = PT.hogCharge + (6.2 - x1) / (HOG_RUN + RUN) + .35 + .08 * k, xHit = x1 + HOG_RUN * (tHit - PT.hogCharge), turn = k % 2 ? -5 : 5;
    return [[S, XA0 - .5, z], [PT.order, XA0 - .5, z], [.5, XA0 + .9, z], [PT.hogCharge, x1, z], [tHit, xHit, z], [tHit + 1.5, xHit + 12, z + turn * .3], [tHit + 3.2, xHit + 19, z + turn], [tHit + 5.0, xHit + 13, z + turn * 1.9], [tHit + 7.2, 3, z + turn * 1.6], [tHit + 9.0, -9, z + turn], [PT.end, -12, z + turn]]; };
  // Qi's horse: held on the south flank, then the gallop past the south end of Chu's line, a turn behind it, and back through the rear of the south block
  const c0 = FIELD.cav, cav = [[S, ...c0], ...charge([PT.cavGo - 1, ...c0], [PT.cavPass, 8, 67.5], GALLOP), [10.3, 22, 60], [11.7, 31, 46], [13.4, 32, 33], [PT.cavBack, 32, 29.5], [PT.cavBack + 1.0, 28, 30], [PT.cavStrike, 11, 33], [22.9, 2, 43], [24.4, -12, 52], [26.4, -36, 50], [28, -46, 46], [PT.end, -48, 45]];
  const foes = CHU_IDS, press = [PT.meet + .6, PT.end, .7];
  return {
    ...Object.fromEntries([...AL_FOOT, ...AL_WING].map(([id, z]) => [id, { route: al(z), charge: [PT.order, PT.meet], engage: [PT.meet - 1.5, 99], press, reach: 3.5, foes, strength: 1.02 }])),
    // the second wave: each from its own place behind its wing, a little after it, to the line the wings meet on
    ...Object.fromEntries(SUPPORT.map(([id, side, z, , , back, late]) => { const x0 = side === 'al' ? XA0 - back : XC0 + CHU_BACK + back, d = side === 'al' ? 1 : -1, xe = side === 'al' ? -XM : XM, tE = late + .5 + (Math.abs(xe - x0) - 1.4) / RUN;
      const route = side === 'al' ? [[S, x0, z], [late, x0, z], [late + .5, x0 + 1.4, z], [tE, xe, z], [PT.end, xe + .4, z]] : [[S, x0, z], [PT.chuIn, x0, z], [PT.chuHalt, x0 - CHU_BACK, z], [late, x0 - CHU_BACK, z], [late + .5, x0 - CHU_BACK - 1.4, z], [tE - CHU_BACK / RUN, xe, z], [PT.end, xe - .4, z]];
      void d; return [id, { route, charge: [late, tE], engage: [PT.meet - 1, 99], press, reach: 3.5, foes: side === 'al' ? foes : [...AL_IDS, 'qiCav', ...HOG_IDS], strength: side === 'al' ? 1.02 : 1.0 }]; })),
    qiArch: { route: [[S, ...FIELD.archers], [PT.order + 1, ...FIELD.archers], [10, -30, 0], [PT.end, -30, 0]], hold: true },
    qiCav: { route: cav, pass: true, engage: [PT.order, 99], foes, strikes: ['chuInf2'], swing: true },
    ...Object.fromEntries(HOGS.map(([id, z], k) => [id, { route: hog(z, k), pass: true, engage: [PT.order, 99], foes, strikes: CHU_IDS, strikeEvery: .45 }])),
    ...Object.fromEntries([...CHU_FOOT, CHU_WING].map(([id, z]) => [id, { route: chu(z), charge: [PT.order, PT.meet], engage: [PT.meet - 1.5, 99], press, reach: 3.5, foes: [...AL_IDS, 'qiCav', ...HOG_IDS], strength: t => (t < PT.cavStrike ? 1.0 : .9) }])),
  };
}

/** The battle, played forward once. `hidden`: copies a full figure stands in for. */
export function makeBattle({ scripted = [], hidden = [], passes = [] } = {}) {
  return AB.createBattle({ units: makeUnits(), plans: makePlans(), from: PT.from, to: PT.end, scripted, hidden, passes });
}
