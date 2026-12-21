// The Battle of Longspoon as data: one battle for clips 12-16 (STORY III.3-III.6; CONTINUITY 2.6; NOTES B-06), played
// forward once by the battle engine (cineArmyBattle.js, as the army-rush test plays its own: skillTests/allianceRushPlan.js).
// Every clip of the battle reads this one record at its own times, so the ground, the dead and the fronts are the same in
// all five. Seen from above: `node clip12/battleMap.mjs` (the sheets are in EP/build-critic/clip12/round-01/builder/).
//
// The history it follows (Changshao, 684 BC; Zuo zhuan, Cao Gui on war: "the first drum rouses the spirit, at the second
// it wanes, at the third it is spent"): Luvale holds its ground through Qi's three drums and answers the third with its
// one drum. What makes it hard, not one-sided: the first charge breaks INTO the wall (four riders through the middle, men
// thrown and cut down before the archers shoot the riders out of the saddle at five paces); the second assault costs the
// wall about one man in three and it stands one rank thin with holes in it. Qi is spent in SPIRIT, not in numbers: three
// in four of its men are still on their feet at the third drum, walking, gasping, out of step (spentOf), and it is that
// large host that Luvale's one drum breaks.
//
// The field, in Longspoon's own metres (x east, z south; ground stood on at y 4): Luvale in the west facing east, across
// the valley's neck (56 m wide); Qi in the east on the plain facing west. The mud is x -60..30.
//   Luvale 176: the shield wall (6 sections of 9, x -12) | archers (3 x 14, x -16) | the mounds (x -24..-22) | the fresh
//     swordsmen crouched behind them (6 x 12, x -28) and 8 more who close the wall's holes | covered drums (x -33)
//   Qi 320: heavy horse knee to knee in the middle (4 ranks of 14, x 110..124) | a gap either side with three colossal
//     drums in it (x 117..128, z -18.2 and 18.2) | the azure foot on the wings (12 blocks of 22, z 22..51)
//   The four who lead are in it as single horses, so that nobody rides or runs through them: Haldor and Bors before the
//   north drums, Lucian and Corin behind the archers by the command drum.
//
// The clock (s): 0 is Qi's first drum (clip 13's first stroke). Clip 12 is all before it: everyone stands.
//
// 2026-12-12, the critic's five on the plan (round-01/REVIEW.md P1-P5). The seams (0, 32, 70, 96) and every time the plan
// had are where they were.
//   P1 the horse gallops: 16 m/s on the plain (the ride kit's gallop for a horse of 1.68 is 14.1-21.0; 11.4 was its canter),
//      from a trot and a canter, and it goes at PT.launch (2.38), not at 1.0, so that it is in the mud at 8.5 as before.
//      The rout and the pursuit gallop on dry ground (15-16.5); a bogged horse flounders out of the mud at 2.2.
//   P2 the bogged horse lives from the pile-up to the rout: each horse works about its own spot (plan.stray), rears, plunges
//      and is lashed (bogActs); the riders left at the boards back their horses off them; riders of the second rank get down
//      into the mud and wade at the boards with the foot (GET_DOWN: the engine's dismounts); four of the third rank wheel and
//      are shot in the back (TURN_BACK); the archers shoot into the horse at intervals through the second drum (every hit
//      unseats); the rear rank is driven at the mud again at the third drum and will not go in; and Luvale's reserves and its
//      wall cut the riders out of their saddles as they pass on both sides (plan.unhorse).
//   P3 everyone answers: plan.react on all six sections of the wall to every horse; startle on for every clip (makeBattle),
//      with the battle's own events (the drums, the charge, the pile-up, the breach, every volley seen coming with boards
//      overhead, the silent ridges at the third drum, Luvale's drum, the gates), besides each fall and each arrow.
//   P4 Qi is spent, not killed: most fights at the boards end on a board (plan.spare) and the man falls back to gather
//      himself (plan.rest); fewer arrows find a man. About 245 of 320 stand at the third drum; the wall still loses a third.
//   P5 the command drum is reached on foot: Lucian and Corin get down (PT.getDown, PT.atDrum; MARKS.lucianDrum, corinDrum)
//      and are back in the saddle by PT.mounted. Their horses stand where they left them.
import * as AB from '../../../../cineArmyBattle.js';

export const FPS = 30, GY = 4;
export const PT = {
  from: -2,
  drum1: 0,          // Qi's first drum: the foot goes
  launch: 2.38,      // ... and the horse: a trot, a canter, the gallop (set below from CAV.v so that its front rank is in the mud at `mud`)
  mud: 8.5,          // the front rank of the horse reaches the mud (x 30) at the gallop
  pile: 9.6,         // the second rank slides into the first
  breakIn: 15.6,     // four riders reach the wall's middle, and go through it
  shotOut: 17.2,     // ... and are shot out of the saddle from five paces
  closed: 22.2,      // eight of the reserve have closed the hole (set below from their route); the four horses bolted back out of it at about 19.5
  wall1: 21.5,       // the riders of the front rank who are left rear against the boards
  getDown: 21.8,     // Lucian swings down on his right, into the gap between the two horses, and strides round the nose of Corin's horse to the command drum (DRUM_WALK)
  lucianOnFoot: 23.02, // the ride kit's quick dismount on his right (cineRide side 'R', as clip 13 draws it): he lands at 23.02 and walks from there (DRUM_WALK)
  atDrum: 28.0,      // Lucian at the drum on foot (MARKS.lucianDrum), at the kit's dismount and a 2.06 m/s walk; his horse stands at its mark (change 3: 27.0)
  corinDown: 26.6,   // Corin swings down on his right, beside the drum, once Lucian has gone by, and steps to its north (MARKS.corinDrum) by 28
  backOff: 27.5,     // the riders left at the boards back their horses off them (to about x -3.6 by 39)
  hold: 28,          // Lucian's hand to the drumstick, Corin's on his wrist (co-hold1)
  drum2: 32,         // Qi's second drum, flatter: the foot past the stuck horses
  turnBack: 36.5,    // four riders of the third rank wheel and labour back the way they came; shot in the back at about 42.6
  wall2: 36.8,       // the first blows on the boards (the wings); the middle from 48, round the front of the stuck horses
  getDownQi: 40.6,   // riders of the second rank get down into the mud, one after another to 45, and wade at the boards (there from about 48)
  ebb2: 59,          // the second assault falls back
  drum3: 70,         // the third drum, ragged: they come on at a walk, out of step
  refuse: 72,        // the rear rank of the horse is driven at the mud again: some will not go in
  wall3: 74.5,
  cloth: 78,         // Corin rips the cloth off the drum (co-drum)
  drumLu: 79.6,      // Luvale's drums
  toHorse: 84.2,     // the drum has beaten the reserves out and the gates open: Corin steps back to his stirrup and mounts; Lucian after him (lucianBack), round the nose of Corin's horse
  lucianBack: 86.0,
  leap: 81.0,        // the reserves over the mounds
  gates: 82.0,       // two sections of the wall swing out: the gates
  out: 84.2,         // the swordsmen are through, down both sides of the bogged horse, cutting the riders out of their saddles
  mounted: 91.8,     // Lucian and Corin are both in the saddle again (they ride forward at 92.3, round the four loose horses in the wall's hole)
  breaks: 86.8,      // Qi breaks: the rear blocks first (from 84.3), the men at the boards last; the horse from 86.2 (the front rank) to 88.6 (the rear), floundering out of the mud at 2.2 m/s with the swordsmen among it
  wheels: 89.6,      // Haldor's horse rears and wheels
  halt: 100,         // the pursuit checked at the mud's edge (lu-chase, co-tracks)
  horn: 128,         // the horn: the pursuit
  end: 138,
};
/** The moments the sheet from above shows (battleMap.mjs). */
export const KEY_TIMES = [
  [-1, 'THE TWO HOSTS (CLIP 12)'], [9.6, 'FIRST DRUM: THE HORSE IN THE MUD AT THE GALLOP, THE SECOND RANK INTO THE FIRST'],
  [16.4, 'FOUR RIDERS THROUGH THE WALL'], [24, 'THE WALL CLOSED: RIDERS REAR AT THE BOARDS, THE FOOT STALLS UNDER ARROWS'],
  [42.4, 'SECOND DRUM: THE WINGS; RIDERS GET DOWN, FOUR TURN BACK AND ARE SHOT'], [50, 'SECOND DRUM: FOOT AND RIDERS ON FOOT ONTO THE MIDDLE'],
  [64, 'THE SECOND ASSAULT FALLEN BACK'], [76, 'THIRD DRUM: A LARGE HOST, SPENT'],
  [84.6, 'LUVALE\'S DRUM: THE GATES OPEN, THE RESERVES OUT'], [88, 'BOTH SIDES OF THE BOGGED HORSE: RIDERS CUT DOWN, QI BREAKS'],
  [94, 'THE ROUT'], [102, 'THE PURSUIT CHECKED AT THE MUD\'S EDGE'],
];

export const WALL_X = -12, ARCH_X = -14.2, RES_X = -28, FILL_X = -26.4, MOUND = [-24, -21];
// (change 3, the user 2026-12-13: Luvale takes the simulator's strategy 5, the FORTIFIED KILL ZONE: the shield infantry hold the MIDDLE only (two sections of ten, z -10..10), stake lines angled inward
//  on each flank with the archers behind them (27 a flank), and the cavalry hid behind the infantry in the mist hollow among the mounds, out only on the third drum and Corin's word)
export const SEC_Z = [-5, 5];
export const RES_Z = [-20.2, 20.2];                                            // (2026-12-14, K12-14: the reserve's two blocks beside the hidden horse, not in it: they stood at z -5/5 among its ranks)                                                  // the wall's two sections (the middle), and the two blocks of the reserve behind them
export const STAKES = { inner: [-12.6, 12.4], outer: [-6, 27.5] };            // each flank's stake line: from its inner end beside the wall's end (x, |z|) to its outer end forward toward the enemy
export const CAVALRY = { x: -27, units: 8, rows: 3, cols: 2, spacing: 2.0, rowGap: 3.0, unitGap: 4.0 };   // Luvale's horse: 48 in eight files of six (two abreast, three deep), three ranks of sixteen across z -16..16 behind the wall and the mounds; the files take the wall's gate in turn
export const ARCH = [['luAN', -18.6], ['luAS', 18.6]];                        // the flank archers' places behind the stakes (centre z); x ARCH_X, two ranks of thirteen
/** The horse. v: the gallop on the plain (cineRide gaitBand('gallop', 1.68) = 14.1-21.0 m/s; its canter is 8.4-12.3). mud: the best a horse makes labouring out of the mud. */
export const CAV = { x: 110, gap: 4.6, spacing: 2.0, size: 1.68, v: 16, mud: 2.2 };
export const HORSE_BODY = size => ({ length: 2.3 * size / 1.12, width: 1.0 * size / 1.12 });
export const WING_IN = 29.55, WING_OUT = 43.85, LANE = 14.8, MID = 7.5, WAVE = 3.6;   // the foot: two columns a wing, three blocks deep; the lanes they take in the neck
export const RUN = 5.8;
/** Where the four stand before the first drum, and the drums ([x, z]; a drum's drummer stands on the side away from the enemy).
 *  lucianDrum, corinDrum: where the two stand ON FOOT at the command drum from PT.atDrum to PT.toHorse (its skin is 0.92 m up: no man reaches it from a saddle). */
export const MARKS = {
  haldor: [108, -16.4], bors: [108.7, -19.6], lucian: [-19.6, -1.7], corin: [-19.6, 1.7],
  commandDrum: [-19.2, 4.9], lucianDrum: [-20.25, 4.9], corinDrum: [-19.75, 4.0],   // (corinDrum, change 3: from (-19.2, 3.7), 1.03 m from Lucian, so that his hand reaches Lucian's wrist: clip 13)
  luDrums: [-22.5, -17.5, -12.5, -7.5, -2.5, 2.5, 7.5, 12.5, 17.5, 22.5].map(z => [-37, z]),   // (2026-12-14, K12-14: from x -33, where the hidden horse's third rank stood through them; 2 m behind its last tails)
  qiDrums: [-18.2, 18.2].flatMap(z => [117, 122.5, 128].map(x => [x, z])),
};
/**
 * P5: Lucian and Corin on foot at the command drum (its skin is 0.92 m up: no hand reaches it from the saddle). Each is a route [[t, x, z], ...] for the walk kit, from
 * the stirrup to his mark and back to the stirrup (HORSE_RIDING S14 down, S13 up: the dismount and the mount are the clip's, 0.8 s each). The record keeps every man and
 * horse of the battle clear of these routes (planProbe.mjs, P5). Lucian: down on his right, into the gap between the two horses; out past their noses, round the nose
 * of Corin's horse and along its far side to the drum's west, the beater's place (MARKS.lucianDrum). Corin: down on his right, beside the drum, after Lucian has gone
 * by, and one step to its north (MARKS.corinDrum). Going back, Corin first (PT.toHorse), Lucian once Corin is up (PT.lucianBack), the same way round.
 */
export const DRUM_WALK = (() => { const walk = (t0, pts, v) => { const k = [[+t0.toFixed(2), ...pts[0]]]; for (const q of pts.slice(1)) { const l = k.at(-1); k.push([+(l[0] + Math.hypot(q[0] - l[1], q[1] - l[2]) / v).toFixed(2), ...q]); } return k; };
  const by = (t0, t1, pts) => { let d = 0; for (let i = 1; i < pts.length; i++) d += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return walk(t0, pts, d / (t1 - t0)); };   // (a walk that arrives at t1)
  const L = [[-19.45, -.35], [-17.1, .05], [-17.1, 3.35], [-20.3, 3.55], MARKS.lucianDrum], C = [[-19.5, 3.05], MARKS.corinDrum];
  return { lucian: [...by(PT.lucianOnFoot, PT.atDrum, L), ...walk(PT.lucianBack, [...L].reverse(), 2.0)], corin: [...walk(PT.corinDown + .8, C, 1.2), ...walk(PT.toHorse, [...C].reverse(), 1.2)] }; })();
export const QI_FOOT = [-1, 1].flatMap(s => [0, 1, 2].flatMap(k => [[`qi${s < 0 ? 'N' : 'S'}i${k}`, s, k, 'in'], [`qi${s < 0 ? 'N' : 'S'}o${k}`, s, k, 'out']]));
export const QI_CAV = ['qiC0a', 'qiBrk', 'qiC0b', 'qiC1', 'qiC2', 'qiC3'];
export const LU_WALL = SEC_Z.map((_, k) => 'luW' + k), LU_RES = SEC_Z.map((_, k) => 'luR' + k), LU_ARCH = ARCH.map(a => a[0]), LU_CAV = Array.from({ length: CAVALRY.units }, (_, k) => 'luC' + k);
export const LEADERS = ['haldor', 'bors', 'lucian', 'corin'];
/** Things that stand on the field and that nobody runs through: the engine keeps men off them as it keeps them off a horse. Never drawn (always hidden): the set has the thing itself. */
export const FIXED = ['cmdDrum'];
/** A banner is in a man's hands, always (NOTES B-06): these are the men who carry one. */
export function isBearer(id) {
  const [unit, i] = id.split(':'), n = +i;
  if (unit === 'qiC1' || unit === 'qiC3') return n % 3 === 1;                // five riders of the second and of the fourth rank
  if (/^qi[NS][io]\d$/.test(unit)) return n === 13 || n === 19;             // two men of the rear rank of every block of foot
  return false;
}
/** The valley's half-width at x (sets.js longspoon: the neck 28 m, the spurs opening out on the plain). */
export const valleyHalf = x => (x >= -40 ? 28 + Math.max(0, x) * 1.3 : 28 + 8 * (-40 - x) / 88);
export const isMound = (x, z) => x >= MOUND[0] && x < MOUND[1] && Math.abs(z) <= 26 && (((Math.floor(z) + 26) % 8) + 8) % 8 < 6;

// ---- the bogged horse (P2): what the record itself holds of it
/** When each rank of the horse has stuck, and when it breaks (the front rank first: it is nearest the swords). */
export const STUCK = { qiC0a: 21.5, qiC0b: 21.5, qiC1: 17, qiC2: 15.5, qiC3: 15 };
export const ROUT_AT = { qiC0a: 86.2, qiC0b: 86.5, qiC1: 87.4, qiC2: 88.0, qiC3: 88.6 };
/** The riders of the second rank who get down into the mud (none a bearer, no two neighbours on the same side): { id, t, side (+1: he gets down on his horse's right, the north), dx (m his horse was first spurred on out of the rank) }.
 *  A rider already shot does not, so about six of the nine do. From t his state has afoot: { t, side, k } (k 0..1 over the 0.8 s he takes to be clear of the horse), unseated.kind 'dismount' and no fall;
 *  battle.horseOf(id, t).ridden is false and the horse stands. He wades at the boards, fights there as a man on foot, falls back at the ebb, comes on again at the third drum and runs with the rest. */
export const GET_DOWN = [[2, 40.6, -1, -4.4], [11, 41.2, -1, -5.2], [5, 41.9, -1, -5.6], [8, 42.6, -1, -4.2], [3, 43.0, 1, -7.0], [0, 43.4, -1, -4.6], [12, 44.2, 1, -6.6], [9, 44.6, 1, -7.2], [6, 45.0, 1, -7.4]].map(([i, t, side, dx]) => ({ id: 'qiC1:' + i, t, side, dx }));
/** The riders of the third rank who wheel and labour back the way they came at PT.turnBack, and are shot in the back (the centre's volley of 41.4). */
export const TURN_BACK = [2, 6, 9, 12].map(i => 'qiC2:' + i);
const sm = k => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); };
const hash = id => { let h = 7; for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h % 100003; };
/**
 * What a bogged horse and its rider do besides standing (P2; HORSE_RIDING S5), each rider his own, from the time his rank has stuck to its rout:
 * [{ t0, t1, act }] with act 'rear' (up on its hinds: at the boards until PT.backOff every horse of the front rank, two or three times), 'plunge' (it heaves its forehand
 * up and on to tear its legs out, and sinks back), 'lash' (the rider lays the flat of his sword on its quarters and shouts; his other hand keeps the reins), 'shy'
 * (Luvale's drum: head up, a half rear, a step back) and 'refuse' (the rear rank at the third drum: it plants its forefeet and swings its quarters). Between acts it
 * stands and blows, sunk to the knee. The record holds where it is (it works about its own spot, backs off, is spurred on, wheels: battle.state); a clip that shows
 * a horse plays these on it, and leaves out a rider who is down or on foot (state.down, state.afoot).
 */
export function bogActs(id) {
  const unit = id.split(':')[0]; if (!(unit in STUCK)) return [];
  const h = hash(id), r = k => AB.rnd(h, k), out = [], front = /^qiC0/.test(unit), end = ROUT_AT[unit] - .6;
  let t = STUCK[unit] + (front ? .2 + 1.2 * r(1) : 1 + 4 * r(1));
  for (let k = 0; t < end - 1.2; k++) {
    const q = r(10 + k), atBoards = front && t < PT.backOff - 1.4, spent = t > PT.ebb2;
    const act = atBoards ? 'rear' : unit === 'qiC3' && t > PT.refuse - .5 && t < PT.drumLu - 2 ? 'refuse' : q < (spent ? .15 : .3) ? 'rear' : q < .68 ? 'plunge' : 'lash';
    const len = act === 'rear' ? 1.5 + .5 * r(40 + k) : act === 'plunge' ? 1.1 + .8 * r(40 + k) : act === 'refuse' ? 1.6 + r(40 + k) : .9 + .5 * r(40 + k);
    if (t + len < PT.drumLu - .2 || t > PT.drumLu + 2.4) out.push({ t0: +t.toFixed(2), t1: +(t + len).toFixed(2), act });
    t += len + (atBoards ? .5 + 1.1 * r(70 + k) : (2 + 5 * r(70 + k)) * (spent ? 1.5 : 1));
  }
  const ts = PT.drumLu + .15 + .5 * r(3); if (ts < end) out.push({ t0: +ts.toFixed(2), t1: +(ts + 1.7).toFixed(2), act: 'shy' });
  return out.sort((a, b) => a.t0 - b.t0);
}
/** The act a bogged horse is in at t: { act, k (0 → 1 → 0 through it), u (0..1 along it) } or null (it stands and blows). */
export function bogAct(id, t) { for (const a of bogActs.cache.get(id) ?? bogActs.cache.set(id, bogActs(id)).get(id)) if (t >= a.t0 && t < a.t1) { const u = (t - a.t0) / (a.t1 - a.t0); return { act: a.act, u, k: sm(Math.min(u, 1 - u) * 4) }; } return null; }
bogActs.cache = new Map();
/** A horse's own way off its place in its rank (plan.stray): it works about its spot, and the few with a story of their own go where that takes them. */
function cavStray(unit) {
  const fwd = new Map(GET_DOWN.filter(d => d.id.startsWith(unit + ':')).map(d => [+d.id.split(':')[1], d])), back = new Set(TURN_BACK.filter(id => id.startsWith(unit + ':')).map(id => +id.split(':')[1])), t0 = STUCK[unit];
  return (m, t) => {
    if (t < t0) return null;
    const a = AB.rnd(m.seed, 201), b = AB.rnd(m.seed, 202), c = AB.rnd(m.seed, 203), k = sm((t - t0) / 3);
    let dx = k * (.25 + .35 * a) * Math.sin(t * (.3 + .25 * b) + 6.28 * c), face = null; const dz = k * .2 * Math.sin(t * (.27 + .2 * c) + 6.28 * a);   // under 0.35 m/s: it keeps the way it faces
    const g = fwd.get(m.i); if (g) dx += g.dx * sm((t - (g.t - 7.4)) / 6.4);                                             // spurred on a few lengths out of the rank, where it sticks for good and he gets down
    if (back.has(m.i) && t > PT.turnBack + .8 * a) { dx += 13 * sm((t - PT.turnBack - .8 * a) / 6.5); face = [1, 0]; }     // wheels and labours back
    if (unit === 'qiC3' && t > PT.refuse) dx += (a < .45 ? 1.4 + 2.2 * b : .3 * b) * sm((t - PT.refuse) / 3);              // driven at the mud again: not all go
    return [dx, dz, face];
  };
}
// ---- the spent host (P4): how much of his spirit a man of Qi has left
/** Qi's spirit by its drums (STORY III.4-5): 1 at the first, 0.55 at the second, 0.15 at the third. */
export const spirit = t => (t < PT.drum2 ? 1 : t < PT.ebb2 ? .55 : t < PT.drum3 ? .35 : .15);
/**
 * How spent a man of Qi's foot is at t, for the clips to pose (one rule for all five): { k (0 fresh .. 1 spent: his own, by his id), gasp (the phase of his breath, radians:
 * the chest heaves on sin(gasp), faster the more he is spent), lean (true: when he stands he leans on his board, a knee or his sword, and looks at the ground), lag (m he walks
 * behind his place in his block at the third drum: the record already has him there) }. From the ebb of the second assault on; before it k is under 0.5 and nobody leans.
 */
export function spentOf(id, t) {
  const h = hash(id), a = AB.rnd(h, 1), b = AB.rnd(h, 2), k = Math.min(1, Math.max(0, (1 - spirit(t)) * (.75 + .5 * a)));
  return { k, gasp: t * (2.2 + 3.2 * k) * (.9 + .2 * b) + 6.28 * a, lean: t > PT.ebb2 && t < PT.drumLu && b < .25 + .45 * k - .2, lag: t > PT.drum3 ? 3.2 * b * b : 0 };
}

const none = { share: 0, size: [3, 3], ahead: [0, 0] };
export function makeUnits() {
  const U = [], lu = o => U.push(AB.makeUnit({ side: 'lu', facing: [1, 0], knots: none, ...o })), qi = o => U.push(AB.makeUnit({ side: 'qi', facing: [-1, 0], knots: none, ...o }));
  SEC_Z.forEach((z, k) => lu({ id: 'luW' + k, rows: 2, cols: 10, anchor: [WALL_X, z], spacing: .98, rowGap: 1.1, jitter: .04, seed: 301 + k, strength: 5 }));
  ARCH.forEach(([id, z], k) => lu({ id, rows: 2, cols: 13, anchor: [ARCH_X, z], spacing: 1.0, rowGap: 1.1, jitter: .1, seed: 311 + k, weapon: 'bow', shield: false }));
  RES_Z.forEach((z, k) => lu({ id: 'luR' + k, rows: 2, cols: 6, anchor: [RES_X, z], spacing: 1.35, rowGap: 1.5, jitter: .2, seed: 321 + k, strength: 3, knots: { share: .35, size: [3, 4], ahead: [1.5, 3] } }));
  LU_CAV.forEach((id, k) => lu({ id, kind: 'horse', rows: CAVALRY.rows, cols: CAVALRY.cols, anchor: [CAVALRY.x, (k - (CAVALRY.units - 1) / 2) * CAVALRY.unitGap], spacing: CAVALRY.spacing, rowGap: CAVALRY.rowGap, jitter: .12, body: HORSE_BODY(CAV.size), seed: 391 + k, strength: 4 }));
  lu({ id: 'luFill', rows: 1, cols: 8, anchor: [FILL_X, 0], spacing: 1.5, jitter: .2, seed: 331, strength: 4 });
  const horse = { kind: 'horse', rows: 1, spacing: CAV.spacing, jitter: .12, body: HORSE_BODY(CAV.size), strength: 1.2 };
  qi({ ...horse, id: 'qiC0a', cols: 5, anchor: [CAV.x, -8], seed: 341 }); qi({ ...horse, id: 'qiBrk', cols: 4, anchor: [CAV.x, 0], seed: 342 }); qi({ ...horse, id: 'qiC0b', cols: 5, anchor: [CAV.x, 8], seed: 343 });
  for (const k of [1, 2, 3]) qi({ ...horse, id: 'qiC' + k, cols: 14, anchor: [CAV.x + CAV.gap * k, 0], seed: 343 + k });
  QI_FOOT.forEach(([id, s, k, col], n) => qi({ id, rows: 2, cols: 11, anchor: [CAV.x + WAVE * k, s * (col === 'in' ? WING_IN : WING_OUT)], spacing: 1.3, rowGap: 1.5, jitter: .3, seed: 351 + n, strength: 1, knots: { share: .35, size: [4, 6], ahead: [1.5, 3] } }));
  const one = { kind: 'horse', rows: 1, cols: 1, jitter: 0, body: HORSE_BODY(CAV.size) };
  qi({ ...one, id: 'haldor', anchor: MARKS.haldor, seed: 371 }); qi({ ...one, id: 'bors', anchor: MARKS.bors, seed: 372 });
  lu({ ...one, id: 'lucian', anchor: MARKS.lucian, seed: 373 }); lu({ ...one, id: 'corin', anchor: MARKS.corin, seed: 374 });
  lu({ ...one, id: 'cmdDrum', anchor: MARKS.commandDrum, body: { length: 1.3, width: 1.5 }, seed: 375 });   // (1.5: with solid, men pass it 0.3 m clear of its 0.65 m rim)   // (the command drum: the eight who close the wall's hole ran through it)
  return U;
}

/** A route written as it is ridden: stand until t, go to a place at a speed. */
const path = p0 => { const k = [[PT.from, p0[0], p0[1]]]; const api = {
  at(t) { const l = k.at(-1); if (t > l[0] + .05) k.push([+t.toFixed(2), l[1], l[2]]); return api; },
  go(x, z, v) { const l = k.at(-1); k.push([+(l[0] + Math.max(.3, Math.hypot(x - l[1], z - l[2]) / v)).toFixed(2), x, z]); return api; },
  /** (2026-12-14, NOTES B-26, the user: "These soldiers running is too slow and feels like walking ... In general the soldier should run faster in this episode": a man on foot who moves in the
   *  battle runs, 5.6-6.5 m/s, never a walk or a jog unless the story names a walk) legs [[x, z, v], ...] that ARRIVE when a man at the old speeds v would have, but are RUN: he stands where
   *  he is until the last moment, then runs them all at RUN. So every arrival (the blows at the boards, PT.wall2, PT.wall3) keeps its time. */
  run(...legs) { const l = k.at(-1); let px = l[1], pz = l[2], walk = 0, fast = 0; for (const [x, z, v] of legs) { const d = Math.hypot(x - px, z - pz); walk += Math.max(.3, d / v); fast += Math.max(.3, d / RUN); px = x; pz = z; }
    let t = l[0] + Math.max(0, walk - fast); if (t > l[0] + .05) k.push([+t.toFixed(2), l[1], l[2]]); px = l[1]; pz = l[2];
    for (const [x, z] of legs) { t += Math.max(.3, Math.hypot(x - px, z - pz) / RUN); k.push([+t.toFixed(2), x, z]); px = x; pz = z; } return api; },
  get t() { return k.at(-1)[0]; }, get keys() { return k; } }; return api; };
/** The dials of the fighting (tuned from above: battleMap.mjs prints who is left at each key time).
 *  qi2, qi3: the strength of Qi's foot at the second and at the third drum (the wall's is 5). spare2, spare3: the share of the fights at the boards that end on a board, the man
 *  alive (he falls back and gathers himself). cavHit, footHit: the share of a volley's arrows that find a rider, a man on foot; cavNear: at five paces. */
export const DIAL = { wall: 9, wallOut: 3.5, res: 3, qi2: 3.0, qi3: .3, spare2: .76, spare3: .92, cavHit: .06, cavNear: .15, cavPick: .2, footHit: .1 };

export function makePlans() {
  const P = {}, QF = QI_FOOT.map(u => u[0]), LUF = [...LU_WALL, ...LU_RES, 'luFill', ...LU_CAV], QIF = [...QF, ...QI_CAV];   // (QIF: a rider who has got down is still of his rank, so Luvale's foot counts the ranks of the horse among its foes)
  PT.launch = +(PT.mud - 2 - (CAV.x - 14 - 30) / CAV.v).toFixed(2);
  // ---- Qi's horse: a trot, a canter, the gallop to the mud, the brake in it (a horse stops at about 7.5 m/s2, so from the gallop the mud has it for 15 m), and the labour on to where each rank sticks
  const routV = at => (x, z, t) => Math.min(x < 30 ? CAV.mud : CAV.v + .5, .3 + 1.2 * (t - at) ** 2);   // the rout: it wheels on its hinds first, labours out of the mud, gallops on dry ground
  const gather = (id, z, k) => { const x0 = CAV.x + CAV.gap * k; return path([x0, z]).at(PT.launch + .25 * k).go(x0 - 4, z, 4).go(x0 - 14, z, 10); };
  const cav = (id, z, k, stops, bog, vBog, after = null) => {
    const p = gather(id, z, k); for (const [x, v] of stops) p.go(x, z, v); if (typeof vBog === 'function') vBog = vBog(p); p.go(bog, z, vBog); after?.(p);
    P[id] = { route: p.keys, face: [-1, 0], accel: 7.5, turn: 2.2, faceBelow: 2.6 /* (stuck, it keeps its head to the wall as it works about its spot and backs: it does not swing round) */, strength: () => DIAL.qi2 /* (a rider who has got down fights as the foot does) */, stray: cavStray(id), rout: { at: ROUT_AT[id], to: [420, z * 1.6], speed: routV(ROUT_AT[id]) } }; return p; };
  const front = [[30, CAV.v], [22, 13.5], [15, 9], [12, 5]], toBoards = p => (12 + 8.4) / (PT.wall1 - p.t), backOff = p => p.at(PT.backOff).go(-3.6, p.keys.at(-1)[2], .42);
  cav('qiC0a', -8, 0, front, -8.4, toBoards, backOff); cav('qiC0b', 8, 0, front, -8.4, toBoards, backOff);
  cav('qiC1', 0, 1, [[21.5, CAV.v], [17, 11], [14.5, 6], [13.2, 3]], 7, 1.6);   // the second rank cannot stop: it is still at the gallop 8 m into the mud, and slides into the first
  cav('qiC2', 0, 2, [[38, CAV.v], [31.5, 12.8], [27, 8], [25, 4]], 15, 1.7);
  cav('qiC3', 0, 3, [[44, CAV.v], [37, 12.8], [32.5, 8], [30.5, 4]], 23.5, 1.6, p => p.at(34).go(27.5, 0, .42).at(PT.refuse - .5).go(25, 0, 1.2));   // the rear rank backs a few lengths toward dry ground; driven in again at the third drum
  // the four who get through: checked in the mud like the rest, then spurred on at the best a horse makes in it, into the boards and through them
  { const p = gather('qiBrk', 0, 0); for (const [x, v] of front) p.go(x, 0, v);
    const LAST = [-12.0, 4.0], T = PT.breakIn + .85 - (-9.4 - LAST[0]) / LAST[1] - p.t, d = Math.max(.5, (T - 21.4 / 5.3) / (1 / 2.4 - 1 / 5.3));   // the stagger that brings them to the boards at PT.breakIn
    p.at(p.t + d / 2.4 - d / 5.3).go(-9.4, 0, 5.3).go(LAST[0], 0, LAST[1]);   /* (B-26: checked in the mud where the front rank stuck, then spurred on at 5.3 m/s the whole way; was d m at 2.4 first: the same arrival at the boards) */   // (brought up in the hole they cut, x -11.6..-13.5: run on to -13.8 they stood in the archers' line, nose to nose with Lucian's horse)
    P.qiBrk = { route: p.keys, face: [-1, 0], accel: 7.5, pass: false, strikes: LU_WALL, strikeEvery: .5, throwIn: true /* (every man in their path goes down: four cut, the rest thrown aside by the chests) */, swing: true, engage: [p.t - 1.4, p.t + .4], bolt: { dir: [1, 0], after: .5, turn: 2.4, speed: 5.4, run: 4.2 } }; PT.breakIn = +(p.t - .85).toFixed(2); }   // (bolt: their riders shot, the four horses wheel and bolt back out through the gap they cut, to the herd at the boards)
  // ---- Qi's foot. The inner columns take the lanes either side of the horse; the outer columns queue behind them in the lanes, and at the second drum go down them and in across the front of the stuck horses onto the middle (nobody walks through a rank of horses)
  const spare = t => (t >= PT.drumLu ? 0 : t < PT.ebb2 + 3 ? DIAL.spare2 : DIAL.spare3);                           // (from Luvale's drum nobody is spared)
  const rest = (t, m) => (t >= PT.drumLu ? .33 : t < PT.ebb2 + 3 ? .5 + 1.6 * AB.rnd(m.seed, 77, Math.round(t * 3)) : 2.5 + 3.5 * AB.rnd(m.seed, 77, Math.round(t * 3)));   // he falls back a pace and gathers himself; at the third drum for long
  const lagAt = (m, t) => (t < PT.drum3 + .5 ? null : [3.2 * AB.rnd(m.seed, 301) ** 2 * sm((t - PT.drum3 - .5) / 3), 0]);   // the third drum: out of step, each as far behind as he is spent (spentOf's lag)
  for (const [id, s, k, col] of QI_FOOT) {
    const z0 = s * (col === 'in' ? WING_IN : WING_OUT), x0 = CAV.x + WAVE * k, t0 = (col === 'in' ? .6 : 2.9) + .7 * k, p = path([x0, z0]).at(t0);
    // (2026-12-14, NOTES B-26, the episode's rule: every leg is RUN. The first drum's run goes on into the lane (it was a 3 m/s jog after the mud's edge) and they stand there sooner; the second
    //  drum's runs and the third's (`run`) arrive at the boards when the old jogs and walks did (PT.wall2, the middle at 48, PT.wall3), so they stand gasping longer first (ha-drum3: "Why aren't
    //  you moving?!"); the ebb leaves at its own time (PT.ebb2 and after) and runs back, so it is over sooner. Was: 3.0, 3.6, 3.4, 3.2, 3 and 2.5 m/s on, 1.6 and 1.4 back, 1.8 at the third drum.)
    if (col === 'in') { const L = s * LANE; p.go(32 + 6 * k, L, RUN).go(6 + 8 * k, L, RUN).at(PT.drum2 + .4 * k);
      if (k === 0) p.run([-9.6, L, 3.6]).at(PT.ebb2).go(-3.5, L, RUN).at(PT.drum3 + .8).run([-9.4, L, 1.8]);
      if (k === 1) p.run([-6.4, L, 3.6]).at(46.5).run([-9.5, L, 2.5]).at(PT.ebb2 + .5).go(0, L, RUN).at(PT.drum3 + 1.4).run([-7.4, L, 1.8]);
      if (k === 2) p.run([-2.8, L, 3.4]).at(51.5).run([-9.5, L, 2.5]).at(PT.ebb2 + 1).go(3.5, L, RUN).at(PT.drum3 + 2).run([-5.4, L, 1.8]);
    } else { const L = s * LANE, M = s * MID; p.go(36 + 7 * k, L, RUN).at(PT.drum2 + 1 + .5 * k);          // (they queue in the lane behind the inner column: the neck is the bottleneck)
      if (k === 0) p.run([1, L, 3.4], [-9.6, M, 3.4]).at(PT.ebb2 + .3).go(-3, M, RUN).at(PT.drum3 + 1).run([-9.4, M, 1.8]);
      if (k === 1) p.run([4.5, L, 3.4], [-6, M, 3.4]).at(54.5).run([-9.5, M, 2.5]).at(PT.ebb2 + .8).go(1, M, RUN).at(PT.drum3 + 1.6).run([-7.4, M, 1.8]);
      if (k === 2) p.run([9, L, 3.2]).at(53).run([-1, s * 17.2, 3], [-8.8, s * 14.6, 3.2]).at(PT.ebb2 + 1.2).go(3, s * 17.2, RUN).at(PT.drum3 + 2.2).run([-8.4, s * 14.6, 1.8]);   // (the last block: round the end of the front rank of the horse onto the wall's gates, at the second drum and the third)
    }
    P[id] = { route: p.keys, charge: [t0, t0 + 13], engage: [PT.drum2, 99], reach: 3.5, foes: LUF, catchUp: RUN /* (B-26: a man left behind his place runs to it; was 3) */, strength: t => (t < 60 ? DIAL.qi2 : DIAL.qi3), spare, rest, stray: lagAt,
      rout: { at: PT.breaks - 1.1 * k - (col === 'in' ? 0 : .3), to: [330, z0], speed: 6.3 },
      react: { to: QI_CAV, anySide: true, scatter: true, over: 4.5, see: 2.2, lane: 1.6, side: 3.2, step: 2.0 } };   // (anySide: in the rout a man gets out of the way of his own riders galloping by: they come from behind at 14 m/s)   // (to x 330: run to 176 they all stood there by 115 and piled up)
  }
  // ---- Luvale's wall, the Kill Zone's middle: two sections of ten, two ranks, it stands until its own drum; then the sections draw apart (PT.leap), a lane 4.4 m wide for the horse behind it, and follow the horse at a walk.
  //      Every section braces to a horse that comes at it (P3)
  const unhorse = (from, share) => ({ units: QI_CAV, reach: 2.6, every: 1.0, share, during: [from, PT.halt] });
  SEC_Z.forEach((z, k) => { const s = Math.sign(z), p = path([WALL_X, z]);
    p.at(87.2).go(-4, s * 7.2, 2.4).at(92).go(24, s * 8.4, 2.6);   // (after the gates have swung back, after the horse through the opening at a walk and on down the lane between the stuck horses' ends and the stakes)
    // (2026-12-13, the Opus Longspoon builder, clip 15's review X-1: the gates SWING. Round 03's sections drew apart at PT.leap as two blocks, Qi's foot flowed into the gap and nothing was seen to open.
    //  Now each section holds until PT.gates, then turns about its outer end like a door, its inner end out toward Qi, 55 degrees in 2.4 s (the inner end at a run), the men turned with it to face
    //  outward; the lane between the two is the cavalry's, and Qi's foot in it is thrown aside by the horses' chests (throwIn). From 86.0 to 87.2 they swing back, and walk on as before.)
    const GATE = { at: PT.gates, open: 2.4, max: 55 * Math.PI / 180, back: [86.0, 87.2], hinge: 4.9 }, sw = t => { const k = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x); return GATE.max * k((t - GATE.at) / GATE.open) * (1 - k((t - GATE.back[0]) / (GATE.back[1] - GATE.back[0]))); };
    const swing = (m, t) => { const th = sw(t); if (th <= 0) return null; const L = Math.max(0, GATE.hinge - s * m.right), b = m.back, c = Math.cos(th), n = Math.sin(th);
      return [L * n - b * (c - 1), -s * L * (c - 1) - b * s * n, [c, s * n]]; };
    p.at(PT.horn).go(92, p.keys.at(-1)[2], 5.6);
    P['luW' + k] = { route: p.keys, stray: swing, engage: [0, 93], reach: 2.6, foes: QIF, strength: t => (t < PT.gates ? DIAL.wall : DIAL.wallOut),
      react: { to: QI_CAV, see: 2.2, over: 1.2, lane: 1.3, side: 1.3, brace: [0] }, unhorse: unhorse(PT.gates + 2, .5) }; });
  // the eight who close the hole the riders made, and stand as its second rank
  //   (round the north of Lucian's horse: eight abreast they cannot go between the two horses and the drum, and they ran the archers back into that gap)
  { const p = path([FILL_X, 0]).at(PT.shotOut + .43).go(-23, -9.6, 6).go(-17.6, -9.6, 6).go(-13.1, 0, 6); PT.closed = +p.t.toFixed(2);
    p.at(88.5).go(-7.1, 0, 3).at(92).go(23.5, -12.2, 5.6).at(PT.horn).go(90, -12.2, 5.6);
    P.luFill = { route: p.keys, engage: [21, 99], reach: 2.6, foes: QIF, strength: DIAL.wall - 1, catchUp: 5, unhorse: unhorse(PT.gates + 2, .5) }; }
  // ---- the reserves, now the foot that follows the horse: behind the mounds until Luvale's drum, then at a walk after the cavalry through the lane, down both sides of the stuck horses (change 3)
  RES_Z.forEach((z, k) => { const s = Math.sign(z), p = path([RES_X, z]);
    p.at(PT.gates + 3.2 + .4 * k).run([-17, s * 3.3, 4.4]).go(   /* (B-26: RUN, arriving when the 4.4 m/s did; then the walk the story names: "the infantry follows at a walk behind") */   /* (2026-12-14, K12-14: from beside the horse, 20.2 m to the lane at a run, 4.4 m/s: there when they were, 89.8 / 90.2) */-6, s * 6.5, 2.4).go(14, s * 17.2, 2.6).go(30, s * 12, 2.6);
    p.at(PT.horn).go(100, p.keys.at(-1)[2], 5.6);
    P['luR' + k] = { route: p.keys, charge: [PT.gates + 3.2, 90], engage: [86, 93], reach: 3.5, foes: QIF, strength: DIAL.res, catchUp: 5, unhorse: unhorse(PT.leap + 1.6, .7),
      react: { to: QI_CAV, scatter: true, over: 4.5, see: 2.2, lane: 1.6, side: 3.2, step: 2.0 } }; });
  // ---- Luvale's horse (change 3): hidden behind the infantry in the mist hollow among the mounds until Qi's third drum is spent and Corin's word (PT.cloth to PT.leap); then the lane the wall opened, two abreast, and
  //      round both ends of the stuck horse inside the stake lines, each rider cutting from the saddle as he passes (plan.swing), the stuck Qi riders and then the foot.
  LU_CAV.forEach((id, k) => { const z0 = (k - (CAVALRY.units - 1) / 2) * CAVALRY.unitGap, s = z0 < 0 ? -1 : 1, d = Math.floor(Math.abs(k - (CAVALRY.units - 1) / 2)), g = s * 2.0, T0 = PT.gates + .6 + 1.0 * d;   // (the centre files first, the outer after: each to its own side of the gate)
    const p = path([CAVALRY.x, z0]).at(T0).go(-19, g, 6.5).go(-12.5, g, 7.5).go(-5, s * (7 + 1.6 * d), 8.0).go(6, s * (14.5 + 1.2 * d), 8.0)   /* (2026-12-13, X-1: at the gallop from the first second; round 03's 3.6 and 4.6 m/s were a walk and a trot) */.go(22, s * (17.6 + .8 * d), 7.2).go(40, s * (13 + 1.5 * d), 6.4);
    p.at(PT.horn).go(100, s * (4.6 + 1.3 * d), 9.5);   // (the pursuit: the horse converges on the two who lead, close beside their lane, so the pursuit's lenses see Luvale's own cavalry with the host)
    P[id] = { route: p.keys, face: [1, 0], accel: 7.0, turn: 2.2, charge: [T0, 93], engage: [T0 + 3, 93], reach: 3.0, foes: QIF, strength: DIAL.res + 1, catchUp: 4, pass: false, strikes: [...QI_FOOT.map(u => u[0]), ...QI_CAV], strikeEvery: .5, swing: true, throwIn: true }; });
  // ---- the archers behind the boards: a volley about every 3.2 s while there is something in bowshot (nock, draw, loose). The flanks shoot the foot in the lanes; the centre shoots the foot that
  //      comes onto the middle and, every second or third volley, the bogged horse (eight bows: every arrow that finds a rider takes him out of the saddle)
  const V = { luAN: [], luAS: [] }, v = (t, n, c, flight = .8, hit = null, count = 14, only = null) => { for (const [u, side] of n === 1 ? [['luAN', 'N'], ['luAS', 'S']] : [[n === 0 ? 'luAN' : 'luAS', n === 0 ? 'N' : 'S']]) V[u].push({ t, at: n === 1 ? c : c.replace('#', side), count: n === 1 ? Math.ceil(count / 2) : count, flight, hit: hit ?? (/^qiC|^qiBrk/.test(c) ? DIAL.cavHit : DIAL.footHit), ripple: [.1, .9], ...(only ? { only } : {}) }); };
  const both = (t, at, f, h) => { v(t, 0, at, f, h); v(t, 2, at, f, h); }, pick = (t, c, f) => v(t, 1, c, f, DIAL.cavPick, 8);
  v(10.8, 0, 'qiC1', 1.0); v(10.8, 1, 'qiC1', 1.0); v(10.8, 2, 'qiC2', 1.1);
  v(14.0, 0, 'qiC0a', .8); v(14.0, 1, 'qiC1', .75); v(14.0, 2, 'qiC0b', .8);
  v(PT.breakIn + 1.25, 1, 'qiBrk', .3, 1, 8); v(17.2, 0, 'qiC0a', .6); v(17.2, 2, 'qiC0b', .6);
  both(20.4, 'qi#i0', .75); v(20.4, 1, 'qiC1', .7);
  v(23.6, 0, 'qiC0a', .35, DIAL.cavNear); v(23.6, 2, 'qiC0b', .35, DIAL.cavNear); v(23.6, 1, 'qiC2', .85);
  both(26.8, 'qi#i0', .6); v(26.8, 1, 'qiC1', .7);
  both(30.0, 'qi#i0', .6); v(30.0, 1, 'qiC2', .85);
  both(35.0, 'qi#i0', .5); pick(35.0, 'qiC1', .7);
  both(38.2, 'qi#i1', .5); v(38.2, 1, 'qiSo0', .9);
  both(41.4, 'qi#i1', .5); v(41.4, 1, 'qiC2', 1.25, 1, 6, TURN_BACK);                    // the four who turned back, in the back
  both(44.6, 'qi#i2', .5); v(44.6, 1, 'qiNo0', .5);
  both(47.8, 'qi#i2', .5); pick(47.8, 'qiC1', .7);
  both(51.0, 'qi#i2', .5); v(51.0, 1, 'qiSo1', .5);
  both(54.2, 'qi#i1', .5); pick(54.2, 'qiC2', .9);
  both(57.4, 'qi#i0', .5); v(57.4, 1, 'qiNo1', .5);
  both(60.6, 'qi#i1', .6); pick(60.6, 'qiC1', .7);                                        // the ebb
  pick(65.4, 'qiC2', .9);
  pick(72.2, 'qiC1', .7);
  both(75.5, 'qi#i0', .4); v(75.5, 1, 'qiNo0', .4);
  both(78.7, 'qi#i1', .45); v(78.7, 1, 'qiSo0', .4);
  both(85.0, 'qi#o2', .9); pick(85.0, 'qiC3', 1.2);                                      // the rout: over the swordsmen's heads at the rear blocks that break first, and the rear rank of the horse
  both(88.2, 'qi#o1', .9); pick(88.2, 'qiC2', 1.0);
  both(91.0, 'qi#i2', 1.0); pick(91.0, 'qiC3', 1.3);
  for (const [id, z] of ARCH) { const p = path([ARCH_X, z]);                                     // (change 3: the flank archers stand behind the stakes to the end: no advance through the posts)
    p.at(PT.horn + .5).go(ARCH_X, z, 1);
    P[id] = { route: p.keys, hold: true, volleys: V[id], face: [1, 0] }; }
  // ---- the four who lead (single horses, never in a fight; the film's full figures stand in for them). Haldor's flight and the pursuit gallop on dry ground.
  //      Lucian and Corin are on foot at the command drum from PT.atDrum to PT.toHorse (MARKS.lucianDrum, corinDrum): their horses stand here, at their marks, and nobody's way goes by the drum then
  P.haldor = { accel: 7.5, route: path(MARKS.haldor).at(PT.wheels + 1.2).go(122, -10, 6).go(420, -4, CAV.v - 1).keys };
  P.bors = { accel: 7.5, route: path(MARKS.bors).at(PT.wheels + 2.2).go(113.6, -14.6, 6).go(124, -13.8, 8).go(420, -9, CAV.v - 1).keys };   // (south of the north drums: straight at (124, -15) he rode through the first)
  //      They ride out at 92.3 (the archers part for them), behind the wall at a trot under 5 m/s (SOLID: stragglers are kept off their horses), and through the middle it opens for them at the mud's edge
  P.lucian = { accel: 7.5, route: path(MARKS.lucian).at(PT.mounted + .5).go(-15.8, -5.6, 3).go(-10.6, -5.6, 3.4).go(22, -1.5, 3.4).go(37, -1.6, 3.4).at(PT.horn + 1).go(100, -2, CAV.v - 1).keys };
  P.corin = { accel: 7.5, route: path(MARKS.corin).at(PT.mounted + .8).go(-15.8, 5.6, 3).go(-10.6, 5.6, 3.4).go(22, 1.6, 3.4).go(38.5, 1.8, 3.4).at(PT.horn + 1.5).go(100, 2, CAV.v - 1).keys };
  return P;
}
/** The riders who get down, for the engine (createBattle's dismounts): each wades from his horse's side to the boards, falls back at the ebb, comes on at the third drum, and runs. */
export function makeDismounts() {
  const LUF = [...LU_WALL, ...LU_RES, 'luFill', ...LU_CAV];
  return GET_DOWN.map(({ id, t, side, dx }, n) => { const i = +id.split(':')[1], x = 7 + dx; let z = -(i - 6.5) * CAV.spacing - side * 1.37;   // (the rank faces west: its right is north, and column 0 is its south end)
    const p = [[+(t + .9).toFixed(2), x, z]], go = (tx, v, at = null) => { const l = p.at(-1), t0 = Math.max(l[0], at ?? l[0]); if (t0 > l[0] + .05) p.push([t0, l[1], l[2]]); p.push([+(t0 + Math.abs(tx - l[1]) / v).toFixed(2), tx, z]); };
    // (change 3: no man passes between two horses of a rank (2 m apart: no room for a man and 0.3 m from each one's legs), so he wades back to the lane between the ranks,
    //  along it to the open ground beyond the end of the front rank, and in to the boards there)
    const zo = Math.sign(z || 1) * (14.9 + .6 * (n % 2)), lane = -3.3 - .5 * (n % 2), goZ = (tz, v) => { const l = p.at(-1); p.push([+(l[0] + Math.abs(tz - l[2]) / v).toFixed(2), l[1], tz]); };
    // (B-26: every leg RUN. Out from his horse to the lane at once; then he waits there and runs on to arrive at the boards when the old wade (1.4, 1.7, 2.2 m/s) did; back at the ebb at its time;
    //  at the third drum arriving when the old 1.7 m/s did)
    const tw = p[0][0] + Math.abs(lane - x) / 1.4 + Math.abs(zo - z) / 1.7 + Math.abs(-9.3 - lane) / 2.2;
    go(lane, RUN); { const l = p.at(-1), tr = tw - (Math.abs(zo - z) + Math.abs(-9.3 - lane)) / RUN; if (tr > l[0] + .05) p.push([+tr.toFixed(2), l[1], l[2]]); }
    goZ(zo, RUN); z = zo; go(-9.3, RUN); go(-2.6 + .5 * (n % 3), RUN, PT.ebb2 + .4 + .2 * n);
    { const tx = -8.4 + .4 * (n % 3), d = Math.abs(tx - p.at(-1)[1]); go(tx, RUN, PT.drum3 + 1.2 + .3 * n + d / 1.7 - d / RUN); }
    return { id, t, side, route: p, plan: { engage: [t + 4, 99], foes: LUF, reach: 3.2, catchUp: RUN /* (B-26; was 2.6) */, spare: P_SPARE, rest: P_REST, rout: { at: PT.breaks - .3, to: [330, z], speed: 6.2 } } }; });
}
const P_SPARE = t => (t >= PT.drumLu ? 0 : t < PT.ebb2 + 3 ? DIAL.spare2 : DIAL.spare3), P_REST = t => (t >= PT.drumLu ? .33 : t < PT.ebb2 + 3 ? 1.2 : 4);

/**
 * The battle's own events that men answer (P3; the engine's startle: each man his own face and body, never his neighbour's). Besides these, every fall startles the men of
 * its side within 3 m and every arrow the men it lands beside. A film adds its own with makeBattle({ startle: { events: [...] } }).
 *   Luvale (wall and archers; the reserves behind the mounds stay as they are, silent): Qi's drums, the charge coming, the pile-up, the breach, the riders rearing at the boards.
 *   Qi's foot: the pile-up, every volley seen coming (kind 'volley': a board raised to it is raised OVERHEAD, each to his own height; the rest duck, flinch or look up),
 *   the silent ridges at the third drum (the head turns to the nearer ridge), Luvale's drum, the gates.
 */
function startleEvents(battle) {
  const E = [], mid = (unit, t) => { const L = battle.list(unit, t, { all: true }).filter(s => !s.down); if (!L.length) return null; return [L.reduce((a, s) => a + s.x, 0) / L.length, L.reduce((a, s) => a + s.z, 0) / L.length]; };
  const each = (units, t, o, dt = .25) => units.forEach((u, n) => { const c = mid(u, t); if (c) E.push({ t: +(t + dt * AB.rnd(n, 5, Math.round(t * 10))).toFixed(2), at: c, r: 9.5, ...o }); });
  const LU = [...LU_WALL, ...LU_ARCH], QF = QI_FOOT.map(u => u[0]), set = ['grim', 'angry', 'fear'], awe = ['fear', 'shock'];
  each(LU, PT.drum1 + .3, { side: 'lu', kind: 'drum', bodies: ['look', 'board'], faces: set });
  each(LU, 5.6, { side: 'lu', kind: 'charge', bodies: ['board', 'look'], faces: ['grim', 'fear', 'shock', 'angry'] });
  each(QF, PT.pile + .2, { side: 'qi', kind: 'pile', bodies: ['look'], faces: awe, r: 12 }, .5);
  each(LU, PT.pile + .5, { side: 'lu', kind: 'pile', bodies: ['look'], faces: ['grim', 'angry'] }, .5);
  E.push({ t: +(PT.breakIn - .35).toFixed(2), at: [WALL_X - 2.5, 0], r: 8.5, side: 'lu', kind: 'breach' });
  for (const t of [PT.wall1 + .15, PT.wall1 + 1.9, PT.wall1 + 3.8]) each(LU_WALL, t, { side: 'lu', kind: 'rear', bodies: ['board', 'flinch', 'look'], faces: set, r: 6 }, .5);
  for (const [uid, p] of Object.entries(battle.plans)) for (const vo of p.volleys ?? []) { if (!QF.includes(vo.at)) continue; const t = +(vo.t + vo.ripple[0] + vo.flight - .42).toFixed(2), c = mid(vo.at, t); if (c) E.push({ t, at: c, r: 8, side: 'qi', kind: 'volley', bodies: ['board', 'dodge', 'flinch', 'look'], by: uid }); }
  each(LU, PT.drum2 + .3, { side: 'lu', kind: 'drum', bodies: ['look', 'board'], faces: ['grim', 'angry'] });
  each(LU_WALL, PT.wall2 - 1.2, { side: 'lu', kind: 'charge', bodies: ['board', 'look'], faces: ['grim', 'angry', 'fear'], r: 7 }, .4);   // the foot comes at the boards: the wings, then the middle
  each(LU_WALL, 46.6, { side: 'lu', kind: 'charge', bodies: ['board', 'look'], faces: ['grim', 'angry', 'fear'], r: 7 }, .4);
  each(LU_WALL, PT.wall3 - 1.4, { side: 'lu', kind: 'charge', bodies: ['board', 'look'], faces: ['grim', 'angry'], r: 7 }, .4);
  each(LU, PT.drum3 + .4, { side: 'lu', kind: 'drum', bodies: ['look'], faces: ['grim', 'angry'] });
  for (const s of [-1, 1]) [[2.3, 31], [4.5, 39], [6.7, 47]].forEach(([dt, r], n) => E.push({ t: PT.drum3 + dt + (s > 0 ? .55 : 0) + .3 * n, at: [-2, s * 44], r, side: 'qi', kind: 'ridge', bodies: ['look'], faces: awe }));   // eyes to the silent ridges: the men nearest a ridge three times, the middle once
  for (const s of [-1, 1]) E.push({ t: PT.drumLu + .12, at: [-33, s * 15], r: 62, side: 'qi', kind: 'drums', bodies: ['back', 'flinch', 'look'], faces: awe });
  for (const s of [-1, 1]) E.push({ t: PT.gates + .25, at: [-10, s * 13.23], r: 10, side: 'qi', kind: 'gates', bodies: ['back', 'flinch', 'board'], faces: awe });
  return E.filter(e => e.t <= battle.to).sort((a, b) => a.t - b.t);
}

/** Men on foot go round every ridden horse slower than this (m/s: standing, stuck, labouring in the mud, the leaders' at a walk) and the command drum, and are kept 0.3 m off its body (B-04; the engine's solid). */
export const SOLID = 5;
/** The battle, played forward once. `to`: a clip plays it only as far as it shows. `hidden`: copies a full figure stands in for (the four who lead are always hidden).
 *  `startle`: on for every clip (P3): the battle's own events (startleEvents) with the film's own added ({ events, seed, ... }); null turns it off. */
export function makeBattle({ to = PT.end, scripted = [], hidden = [], passes = [], startle = {}, arrowUnseats = 'stands', arrowFall = 'back', dismounts = makeDismounts(), solid = SOLID } = {}) {
  // (arrowUnseats, 2026-12-12; NOTES B-06, 'arrows hitting cavalries but it seems nothing happened': an arrow that strikes a rider takes him out of the saddle (his fall: cause 'unseat', shot: true) and his
  //  horse goes on without him (battle.horseOf(id, t).ridden === false). Here it pulls up and STANDS ('stands'): every rider this battle shoots is in the mud or at the boards, and a horse that ran on went
  //  straight through Luvale's wall, archers and reserves (riderless.mjs: 21 horses, the nearest man 0.03-0.4 m). Men on foot steer 1.6 m clear of a riderless horse.)
  const battle = AB.createBattle({ units: makeUnits(), plans: makePlans(), from: PT.from, to, fps: FPS, scripted, passes, startle: null, arrowUnseats, arrowFall, dismounts, solid,
    hidden: [...[...LEADERS, ...FIXED].map(id => ({ id: id + ':0', from: -1e9, to: 1e9 })), ...hidden] });
  if (startle) battle.startle({ boards: m => m.u.shield !== false, ...startle, events: [...startleEvents(battle), ...(startle.events ?? [])] });
  return battle;
}
/** Who is on his feet (or in the saddle) at t: { lu, qi, wall, cav (riders alive: in the saddle or on foot), afoot (of them, on foot), foot, res } (men; the four who lead are not counted). */
export function standingAt(battle, t) {
  const down = new Set(battle.downs.filter(d => d.t <= t).map(d => d.id)), n = { lu: 0, qi: 0, wall: 0, cav: 0, afoot: 0, foot: 0, res: 0 };
  for (const m of battle.men) { if (down.has(m.id) || LEADERS.includes(m.unit) || FIXED.includes(m.unit)) continue; n[m.side]++; if (/^luW/.test(m.unit)) n.wall++; if (/^luR|^luFill/.test(m.unit)) n.res++; if (/^qiC|^qiBrk/.test(m.unit)) { n.cav++; if (m.afoot && m.afoot.t <= t) n.afoot++; } if (/^qi[NS]/.test(m.unit)) n.foot++; }
  return n;
}
