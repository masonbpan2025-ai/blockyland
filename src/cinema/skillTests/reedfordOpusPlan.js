// The Battle of Reedford (Opus build): the tactical plan as data (ANNOTATED_STORY.md section 2.5), the Fire-and-Shock
// Penetration played forward once by the army-rush-battle engine (cineArmyBattle.createBattle). Pure numbers: the film
// reads the battle (list, state, where, arrows, downs); the map tool (outputs/skill-tests/magic-vfx/annotated-opus/
// plan-map.mjs) draws it from above without a browser.
//   Chu (west, facing east): ei1, ei4 (outer blocks), ei2r + ei2, ei3r + ei3 (the centre: its front two ranks a unit
//   of their own, so the volleys thin the ranks behind and the front braces for the wedge)
//   the alliance (east, facing west): fs1-3 shield lines, fa1-3 archers, fi1, fi2 foot, fc1-3 the wedge
import * as AB from '../cineArmyBattle.js';
import { T, B, F, battle, END } from './reedfordOpusStory.js';

export const G0 = 4;
const E = [1, 0], W = [-1, 0], noKnots = { share: 0, size: [4, 6], ahead: [0, 0] };
const unit = o => AB.makeUnit({ jitter: .22, knots: noKnots, ...o });

// ------------------------------------------------------------------ the units (2.5's table)
const CHU = { side: 'chu', facing: E, spacing: 1.8, rowGap: 1.9, cols: 6, weapon: 'axe' };
export const UNITS = [
  unit({ id: 'ei1', ...CHU, rows: 5, anchor: [-18.2, 20.56], seed: 101 }),
  unit({ id: 'ei4', ...CHU, rows: 5, anchor: [-18.2, -23.52], seed: 104 }),
  unit({ id: 'ei2r', ...CHU, rows: 2, anchor: [-18.2, 5.48], seed: 102 }),
  unit({ id: 'ei2', ...CHU, rows: 3, anchor: [-22.0, 5.48], seed: 112 }),
  unit({ id: 'ei3r', ...CHU, rows: 2, anchor: [-18.2, -8.44], seed: 103 }),
  unit({ id: 'ei3', ...CHU, rows: 3, anchor: [-22.0, -8.44], seed: 113 }),
  ...[['fs1', 19.8], ['fs2', 7.8], ['fs3', -16.2]].map(([id, z], k) => unit({ id, side: 'ally', rows: 1, cols: 4, spacing: 2.4, anchor: [9.2, z], facing: W, jitter: .05, seed: 121 + k })),
  // (archers: no jitter; makeUnit sets every other rank half a file over)
  ...[['fa1', 19.8], ['fa2', 7.8], ['fa3', -16.2]].map(([id, z], k) => unit({ id, side: 'ally', kind: 'archer', rows: 4, cols: 4, spacing: 2.4, rowGap: 1.6, anchor: [10.6, z], facing: W, jitter: .04, seed: 131 + k, weapon: 'bow', shield: false })),
  // (the foot on the half lattice: each file 1.2 m from an archers' file, so it runs between them)
  unit({ id: 'fi1', side: 'ally', rows: 6, cols: 5, spacing: 2.4, rowGap: 1.6, anchor: [31, 17.4], facing: W, seed: 141 }),
  unit({ id: 'fi2', side: 'ally', rows: 6, cols: 5, spacing: 2.4, rowGap: 1.6, anchor: [31, -16.2], facing: W, seed: 142 }),
  unit({ id: 'fc1', side: 'ally', kind: 'horse', rows: 2, cols: 3, spacing: 2.6, rowGap: 3.4, anchor: [21.8, -2.4], facing: W, jitter: .15, seed: 151 }),
  unit({ id: 'fc2', side: 'ally', kind: 'horse', rows: 2, cols: 3, spacing: 2.6, rowGap: 3.4, anchor: [29.5, 1.0], facing: W, jitter: .15, seed: 152 }),
  unit({ id: 'fc3', side: 'ally', kind: 'horse', rows: 2, cols: 3, spacing: 2.6, rowGap: 3.4, anchor: [29.5, -5.4], facing: W, jitter: .15, seed: 153 }),
];
export const UNIT = Object.fromEntries(UNITS.map(u => [u.id, u]));

// ------------------------------------------------------------------ when (battle seconds; each tied to the shot that shows it)
const b = t => battle(t);
export const KEY = {
  order: b(T.galen + 33 * F),                 // Galen's "Loose!"
  barrage: [b(T.galen + 33 * F) - .02, b(T.march) + 4.0],   // the engine's volleys, every 1.9 s (the plan: T(.04) - .32 to T(.40))
  footUp: [20.5, 24.5],                       // the foot comes up behind the archers
  fi1Run: [B.march - .25, B.march + 2.75],    // through the archers' files and out into the gap (march: they come on and grow)
  fi2Run: [B.files - 2.0, B.files + 1.05],    // ... and halt (files f24-f40)
  wedgeGo: b(T.horse + .35),                  // the lead pushes off (the right troop .15 s after, the left 1.1 s)
  footRun: B.pour + .6,                       // the foot runs into the breach
};
KEY.shock = KEY.wedgeGo + 1.8 + (8.8 + 18.2) / 14.5;      // the point at Chu's front rank (x -18.2)
KEY.melee = KEY.footRun + 2.2;
KEY.outer = KEY.shock + 5.3;                              // the outer blocks run back and aside (the plan's T(.68))
KEY.split = b(T.split) - .4;                              // the rout of C8 (the film draws it: cineCrowdShots.fleeing)
const VOLLEYS = []; for (let t = KEY.barrage[0]; t <= KEY.barrage[1]; t += 1.9) VOLLEYS.push(t);
export const VOLLEY_TIMES = VOLLEYS;

/** A troop's route: gathered at x0, pushes off at `go`, at the gallop (14.5 m/s) within 1.8 s, through `way` ([x, z] points), pulls up. */
function wedgeRoute(x0, z0, go, way) {
  const keys = [[0, x0, z0], [go, x0, z0], [go + 1.8, x0 - 13, z0]];
  let [px, pz] = [x0 - 13, z0], t = go + 1.8;
  for (const [x, z] of way) { t += Math.hypot(x - px, z - pz) / 14.5; keys.push([t, x, z]); [px, pz] = [x, z]; }
  keys.push([t + 1.3, px - 5.2, pz + (pz - (keys.at(-2)?.[2] ?? pz)) * .2]);
  return keys;
}
const go = KEY.wedgeGo;
export const ROUTES = {
  fc1: wedgeRoute(21.8, -2.4, go, [[-41.2, -2.4]]),
  fc2: wedgeRoute(29.5, 1.0, go + 1.1, [[-5, 1.4], [-24.6, 5.5], [-37.8, 9.0]]),
  fc3: wedgeRoute(29.5, -5.4, go + .15, [[-5, -5.6], [-24.6, -8.4], [-37.8, -11.9]]),
  fi1: [[0, 31, 17.4], [KEY.footUp[0], 31, 17.4], [KEY.footUp[1], 18.6, 17.4], [KEY.fi1Run[0], 18.6, 17.4], [KEY.fi1Run[1], 1.2, 17.4], [KEY.footRun, 1.2, 17.4], [KEY.footRun + 3.6, -19.5, 14.6], [KEY.footRun + 30, -21, 14.6]],
  fi2: [[0, 31, -16.2], [KEY.footUp[0], 31, -16.2], [KEY.footUp[1], 18.6, -16.2], [KEY.fi2Run[0], 18.6, -16.2], [KEY.fi2Run[1], .6, -16.2], [KEY.footRun, .6, -16.2], [KEY.footRun + 3.6, -19.5, -13.2], [KEY.footRun + 30, -21, -13.2]],
  ei1: [[0, -18.2, 20.56], [KEY.outer, -18.2, 20.56], [KEY.outer + 2.4, -23.5, 26.5]],
  ei4: [[0, -18.2, -23.52], [KEY.outer, -18.2, -23.52], [KEY.outer + 2.4, -23.5, -29.5]],
};

export function makePlans() {
  const P = {};
  const centre = (id, brace) => ({ face: E, react: { to: ['fc1', 'fc2', 'fc3'], see: 2, lane: 1.4, side: 3.4, brace, fleeShare: .5, step: 1.4, flee: { at: 1.0, speed: 5, run: 2 } } });
  P.ei2r = { ...centre('ei2r', [0, 1]), engage: [KEY.melee - 1, 999] };
  P.ei3r = { ...centre('ei3r', [0, 1]), engage: [KEY.melee - 1, 999] };
  P.ei2 = { ...centre('ei2', []), rout: { at: KEY.shock + .25, to: [-52, 19], speed: 5.4 }, engage: [999, 999] };
  P.ei3 = { ...centre('ei3', []), rout: { at: KEY.shock + .25, to: [-52, -24], speed: 5.4 }, engage: [999, 999] };
  P.ei1 = { route: ROUTES.ei1, face: E, engage: [KEY.melee, 999] };
  P.ei4 = { route: ROUTES.ei4, face: E, engage: [KEY.melee, 999] };
  for (const id of ['fs1', 'fs2', 'fs3']) P[id] = { hold: true, face: W };
  const at = ['ei2', 'ei3'];
  for (const [k, id] of ['fa1', 'fa2', 'fa3'].entries()) P[id] = { hold: true, face: W, volleys: VOLLEYS.map((t, j) => ({ t, at: k === 0 ? at[0] : k === 2 ? at[1] : at[j % 2], hit: .1, flight: 2.2, ripple: [.25, .6] })) };
  P.fi1 = { route: ROUTES.fi1, engage: [KEY.melee, 999], foes: ['ei1', 'ei2r', 'ei2', 'ei3r', 'ei3'] };
  P.fi2 = { route: ROUTES.fi2, engage: [KEY.melee, 999], foes: ['ei4', 'ei3r', 'ei3', 'ei2r', 'ei2'] };
  for (const id of ['fc1', 'fc2', 'fc3']) P[id] = { route: ROUTES[id], pass: true, swing: true, strikeEvery: .7, engage: [KEY.shock - 1.2, KEY.shock + 3.2], foes: ['ei2r', 'ei2', 'ei3r', 'ei3'] };
  return P;
}

/** The blasts of act I where the battle's own men stand: the act's full figures are them, so the men inside are hidden all film. */
export const BLASTS = [{ at: [12.4, -15.2], r: 2.9, t: 9.26, kind: 'bolt' }, { at: [7.6, 19.8], r: 4.4, t: 12.08, kind: 'fire' }];

export function makeBattle({ startleEvents = [] } = {}) {
  const hidden = [];
  for (const u of UNITS) for (const s of u.slots) {
    const p = AB.routeAt(makePlans()[u.id]?.route ?? [[0, ...u.anchor]], 0), f = u.facing, rt = [-f[1], f[0]];
    const x = p.x + rt[0] * s.right - f[0] * s.back, z = p.z + rt[1] * s.right - f[1] * s.back;
    if (BLASTS.some(q => Math.hypot(x - q.at[0], z - q.at[1]) < q.r)) hidden.push({ id: s.id, from: -1, to: 1e9 });
  }
  const battle_ = AB.createBattle({ units: UNITS, plans: makePlans(), from: 0, to: battle(T.end) + 1, hidden,
    startle: { events: startleEvents, boards: m => m.u.kind === 'foot' && m.u.shield !== false } });
  battle_.hiddenAll = new Set(hidden.map(h => h.id));
  return battle_;
}
export const ALL_END = battle(END.last);
