// Round 08 of the army-rush-battle test (the skill-parity loop, outputs/skill-tests/SKILL-PARITY-LOOP.md, rule 4; the user,
// 2026-12-01: "Looking at the zoomed in sword fight, they are also not as good as those in the sword fight skill tests. You
// should really use the skills better"). THE CLOSE FIGHTS ARE THE SWORD-FIGHT TEST'S OWN: three pairs of the bands that meet
// north of the north blocks, each playing one act of that test by its own moves (swordFightMoves.createMoves: the same
// cuts, parries, stands, footwork, falls and lenses, nothing re-typed), placed on the field and on the battle's clock:
//   D1  act II, the duel (SWORD_FIGHT S2-S3): guards that circle; three cuts on three parries in half a second
//   D2  act III, sword and shield (S6-S7): his cut laid across the board; a level cut leant out of; a sweep on the board;
//       the bash; the kick that throws him 2.6 m
//   D3  act V, the end (S9-S10): his cut at the head, ducked; the cut across his chest in slow motion (finisherSlowMo); he
//       goes down where he stands, his sword out of his hand
// Each pair is the test's "balin" (a Qi man: the sword in his right hand, his board on his left arm in act III) and its
// "raider" (a mountain raider with his sword in his LEFT hand, so both blades are on the lens's side, as in the test). The
// test's frame is turned half round on the field (PI): its +x (Balin's way) is west, its lens side (+z) is north, so every
// lens of the test looks SOUTH, over the pairs, at the north blocks' clash: the battle a soft band behind. The pairs stand
// staggered so each pair's lens has another pair beside and behind the one it is on (two pairs and a fifth man: rule 1).
// Everything is solved by the test with each pair at the test's own origin (the kit's stands measure marks against the
// world), and only then is the pair put on the field: the transform is in the pose callback and the lenses.
//   createDuels({ D1: { q, r }, ... }, { GY, pose }) -> { pairs, at(id), draw(t, s), blows, events, beats, cams, shots, slow, drops, heads }
import * as T from 'three';
import { createMoves } from './swordFightMoves.js';
import { T as AT } from './swordFightStory.js';
import { T as ST } from './armyRushBattleStory.js';

const F = 1 / 30, PI = Math.PI;
const V = (x, y, z) => new T.Vector3(x, y, z);
/** Where each act begins on the film's clock: the test's act time tau = film time - off (the army's shots CUT f1a..f3c line up with the test's own cut). */
const OFF = { D1: ST.mass - AT.duel - 62 * F, D2: ST.mass - AT.shield + 18 * F, D3: ST.mass - AT.down + 94 * F, D4: ST.f2a - AT.duel - 50 * F, D5: ST.f1a + 6 * F - (AT.oneShot + 38 * F) };
/**
 * The pairs: the battle's men they stand in for (their copies are hidden from "Among them" on), the act, the clock, and the place: `at` is where the
 * test's origin stands on the field (x east, z south) and `th` its turn (PI: the test's +z, its lens side, to the north).
 */
// (the layout: builder/tools/layout search, round 08: each pair's lens 5.6 m off looks across another pair 2.5-5.5 m behind its own (D1 over D2, D2 and
// D3 over D4), no fighter of another pair within 3 m of a lens or between it and its pair, every lens looking south-east to south-west at the blocks.
// D4 plays act II on its own clock behind the others: its guards, its clash run behind D2's shots, its bind and the thrust swept up behind D3's)
// (round 09, Opus B2 and Gemini B2: round 08's lenses looked south over the north wing, INTO the low south-east sun: every raider a dark backlit block.
// The pairs now fight on the SOUTH wing, south of the south blocks' clash (z 16-36), the test's frame turned so its lens side faces south to south-east:
// every lens looks north to north-west, within 35 degrees of the way the sun's light travels, lit from behind it as the test's are, with the south
// blocks' clash 6-45 m beyond the pair (a soft band of 34-40 men in the picture). Placed by round-09/builder/tools/duels-layout9.mjs: no fighter of
// another pair within 2.9 m of a lens, in front of the pair, or on the near pair's outline in the picture (round 08's two-headed man, D4 behind D1 at
// 30.63, and D5's leap across D1's contact at 31.2); on 74 of 98 sampled frames (every fight shot but the sweep from above and the kick) a pair whose act is playing stands 1-10 m beyond the near pair,
// beside it in the picture (two pairs and a fifth man); the Qi men attack east, as the battle has them)
const turn = deg => deg * PI / 180;
export const DUELS = [
  // (round 14, Opus M3, Gemini M2: 'guards that circle' read one face of two for the fourth round. SWORD_FIGHT S2 puts its lens on the raider's face side, three-quarter, with
  // Balin three-quarter from behind: the test's circle lens turned 35 degrees (sR 0.7, sQ -0.5). From where D1 stands, that lens looked north-east with the low sun at its
  // side and the raider's face black (round 13's hold b3). A change of method, the pair turned and not the lens: for that shot only (the cut hides it: a cheated angle), the
  // pair stands turned 60 degrees on its own place, so the same lens looks north-north-west with the sun behind it and the raider's face turned to the sun)
  { id: 'D1', act: 'duel', q: 'qiSkirm:1', r: 'rdSkirm:3', off: OFF.D1, at: [-0.76, 46.9], th: turn(10.1), cheat: { from: ST.mass, to: ST.f1a, dth: turn(60) } },
  // (checks-final, check-film-motion: the test moves its Balin 1.2 m to his next stand over the 3 frames about its cut to 'a level cut, leant out of' (32.53-32.63 here),
  // 14.5 m/s, faster than a runner. hold: [[from, to, at]]: over [from, to) of the film the pair is posed at its act's time `at`, so the stand changes on the cut itself)
  { id: 'D2', act: 'shield', q: 'qiSkirm:2', r: 'rdSkirm:2', off: OFF.D2, at: [10.06, 40.04], th: turn(-1.8), hold: [[ST.f2b - 2 / 30, ST.f2b, ST.f2b - 2 / 30], [ST.f2b, ST.f2b + 1.02 / 30, ST.f2b + 1.02 / 30]] },
  { id: 'D3', act: 'down', q: 'qiSkirm:3', r: 'rdSkirm:1', off: OFF.D3, at: [4.72, 42.46], th: turn(59.8) },
  { id: 'D4', act: 'duel', q: 'qiSkirm:4', r: 'rdSkirm:0', off: OFF.D4, at: [-7, 46.77], th: turn(-98.2), behind: true },
  // (D5 plays act IV behind D1's shots: the run, the leap over the guard (its take-off 6 frames into "A diagonal on an upright blade"), the landing skid,
  // and the overhead onto the board turned up to it, which puts its bearer on his back where he stood: SWORD_FIGHT S8. Two men of the anvil's flank, not
  // of the battle: two more of the bands' fight, who stand in for no copy)
  { id: 'D5', act: 'oneShot', q: null, r: null, off: OFF.D5, at: [6.76, 38.39], th: turn(21.4), behind: true },
];
/** (round 09) Whether a pair's act is playing at film time t (not standing in its first pose before it begins, nor in its last after it ends): only a
 *  pair whose act plays may stand behind the pair a lens is on (Gemini B2: D3 stood frozen, his back to the lens, behind D2's cut and bash). */
const ACT_SPAN = { duel: [AT.duel, AT.shield], shield: [AT.shield, AT.oneShot], oneShot: [AT.oneShot, AT.down], down: [AT.down, AT.end] };
export const actLive = (D, t) => { const tau = t - D.off, [a0, a1] = ACT_SPAN[D.act]; return tau >= a0 + .1 && tau <= a1 - .2; };
/** The army's fight shots: each is one of the test's own shots, on its pair (the test's cams by name). */
// (round 10, Opus B1: a third entry turns the test's lens about the pair by that many degrees: the kick's own lens looked west of the south blocks' clash, and the two
// stood alone on bare snow; turned 34 degrees it looks north across the pair at the clash, the low sun behind it. The board cut (f2a) turned 28 degrees toward CAMERA_SHOTS
// S18's board3 (40-45 degrees off the board's face; at 42 and more D5 stood on D2's outline, the duels test): about 58 degrees off it, the blade across its face; the test's
// own block lens saw the board edge-on. The level-and-backhand (f1b) turned -15 degrees: both of D5's men in the picture behind D1, where its lens had one at the edge, fighting nobody (Gemini B3))
export const DUEL_SHOTS = { mass: ['D1', 'circle', -35], f1a: ['D1', 'clashA'], f1b: ['D1', 'clashB', -15], f2a: ['D2', 'block', 28], f2b: ['D2', 'lean'], f2c: ['D2', 'sweep'], f2d: ['D2', 'bash'], f2e: ['D2', 'kick', 34], f3a: ['D3', 'duck5'], f3b: ['D3', 'cut5', -8] /* (checks-final, check-film-camera: it opened with his face 74 degrees off the lens; +6 made it 80, run2) */, f3c: ['D3', 'slow5'] };
/** A whip between two pairs (CAMERA_SHOTS S16: fightWhip, 6 frames), on the first shot of each new pair. */
export const DUEL_WHIPS = { f2a: 28, f3a: -28 };
/** The battle is told the three pairs so their copies pair up and stay alive while their full figures stand in (blades only: nobody is cut down by the copies). */
export const duelScripted = () => [...DUELS.filter(d => d.q).map(d => ({ a: d.q, b: d.r, from: ST.footMeet, room: 3.2, blows: [{ t: ST.mass + .6, by: 'a', on: 'blade', weight: 2 }, { t: ST.mass + 1.4, by: 'b', on: 'blade', weight: 2 }] })),
  { a: 'qiSkirm:0', b: 'rdSkirm:4', from: ST.footMeet - .4, room: 3.2, blows: [{ t: ST.mass + .8, by: 'a', on: 'blade', weight: 2 }] }];
/** Their copies are left out from "Among them" to the end (and the fifth pair of the bands, which would stand in a lens): nobody sees the place again after the fights. */
export const duelHidden = (to = 99) => [...DUELS.filter(d => d.q).flatMap(d => [d.q, d.r]), 'qiSkirm:0', 'rdSkirm:4'].map(id => ({ id, from: ST.mass - F / 2, to }));

export function createDuels(figs, { GY = 3, pose, act4Arrive, act3Back }) {   // (act4Arrive, act3Back: swordFightMoves' opt-ins, none by default (2026-12-16))
  const pairs = {};
  for (const D of DUELS) {
    const { q, r } = figs[D.id]; let P = null;
    const c = Math.cos(D.th), s = Math.sin(D.th);
    // (round 14: a cheated angle: over [cheat.from, cheat.to) of the film the pair stands turned cheat.dth more on its own place; tau is the act's own time)
    const CH = D.cheat ? { a: D.cheat.from - D.off, b: D.cheat.to - D.off, th: D.th + D.cheat.dth, c: Math.cos(D.th + D.cheat.dth), s: Math.sin(D.th + D.cheat.dth) } : null;
    const rot = tau => (CH && tau >= CH.a && tau < CH.b ? CH : { th: D.th, c, s });
    // (the pose callback: identity while the test solves its stands at its own origin, the field's place after)
    const poseK = (fig, w, t, k) => { if (!P) return pose(fig, w, t, k); const o = rot(t); return pose(fig, { ...w, x: D.at[0] + w.x * o.c + w.z * o.s, z: D.at[1] - w.x * o.s + w.z * o.c, yaw: (w.yaw ?? 0) + o.th }, t, k); };
    const MV = createMoves({ balin: q, raider: r }, { GY, pose: poseK, act5Step: D.act === 'down', ...(act4Arrive ? { act4Arrive } : {}), ...(act3Back ? { act3Back } : {}) });   // (round 10, Gemini B1: D3's raider dropped into the splits at 35.133 and snapped up a frame later)
    P = D.at;
    const toW = (x, z, tau = null) => { const o = tau === null ? { c, s } : rot(tau); return [D.at[0] + x * o.c + z * o.s, D.at[1] - x * o.s + z * o.c]; };
    const vW = (p, tau = null) => { const [x, z] = toW(p.x, p.z, tau); return V(x, p.y, z); };
    const dirW = d => (d ? [d[0] * c + (d[2] ?? 0) * s, d[1], -d[0] * s + (d[2] ?? 0) * c] : d);
    /** The test's act at the film's scene time s (its own slow motion is the army's: the scene function at the test's scene time). */
    const tau = s => s - D.off;
    pairs[D.id] = { D, q, r, MV, toW, vW, dirW, tau, scene: s => { for (const [a, b, at] of D.hold ?? []) if (s >= a - 1e-6 && s < b - 1e-6) { s = at; break; } return MV.direct[D.act](MV.warp.film(tau(s))); } };
  }
  // ---------------------------------------------------------------- the blows, the events, the faces, on the film's clock and the field
  const blows = [], events = [], beats = [], drops = [];
  for (const [id, p] of Object.entries(pairs)) {
    const { D, MV } = p, inAct = b => b.scene === D.act;
    for (const b of MV.blows.filter(inAct)) blows.push({ ...b, duel: id, at: b.at + D.off, point: b.point ? (([x, y, z]) => { const [wx, wz] = p.toW(x, z); return [wx, y, wz]; })(b.point) : null, dir: p.dirW(b.dir) });
    const [a0, a1] = D.act === 'duel' ? [AT.duel, AT.shield] : D.act === 'shield' ? [AT.shield, AT.oneShot] : D.act === 'oneShot' ? [AT.oneShot, AT.down] : [AT.down, AT.end];
    for (const e of MV.events.filter(e => e.t >= a0 && e.t < a1)) { const [x, z] = p.toW(e.at[0], e.at[2] ?? e.at[1]); events.push({ ...e, t: e.t + D.off, at: [x, e.at.length === 3 ? e.at[1] : GY, z], dir: e.dir ? (d => [d[0], d[2]])(p.dirW([e.dir[0], 0, e.dir[1]])) : e.dir, duel: id }); }
    if (D.act === 'down') for (const d of MV.drops) drops.push({ ...d, duel: id, at: d.at + D.off, dir: (dd => [dd[0], dd[2]])(p.dirW([d.dir[0], 0, d.dir[1]])) });
  }
  // the faces (the test's beats for each act, swordFightFilm.js), each pair's on its own clock; 'balin' is the pair's Qi man, 'raider' its raider
  const TM = Object.fromEntries(Object.entries(pairs).map(([id, p]) => [id, p.MV.times]));
  const B = (id, list) => { const p = pairs[id], name = k => (k === 'balin' ? id + 'q' : k === 'raider' ? id + 'r' : k); for (const b of list) beats.push({ ...b, t: b.t + p.D.off, who: name(b.who), ...(typeof b.look === 'string' ? { look: name(b.look) } : {}) }); };
  const ACT_BEATS = { duel: M => [
    { t: AT.duel, who: 'balin', emotion: 'resolve', look: 'raider', snap: true }, { t: AT.duel, who: 'raider', emotion: 'contempt', look: 'balin', snap: true },
    { t: AT.duel + 1.75, who: 'balin', emotion: 'fury', blink: false }, { t: AT.duel + 2.35, who: 'raider', emotion: 'fury', blink: false },
    { t: M.T_A1 - .12, who: 'raider', emotion: 'shout', blink: false }, { t: M.T_A2 - .08, who: 'balin', emotion: 'shout', blink: false }, { t: M.T_A3 + .15, who: 'balin', emotion: 'fury', blink: false }, { t: M.T_A3 + .2, who: 'raider', emotion: 'fury', blink: false },
    { t: M.T_OVER - .2, who: 'raider', emotion: 'shout', blink: false }, { t: M.T_OVER, who: 'balin', emotion: 'pain', blink: false }, { t: M.T_OVER + .18, who: 'balin', emotion: 'fury', blink: false }, { t: M.T_OFF, who: 'balin', emotion: 'shout', blink: false },
    { t: M.T_OFF + .05, who: 'raider', emotion: 'surprise', blink: false }, { t: M.T_STEP - .1, who: 'raider', emotion: 'shout', blink: false }, { t: M.T_STEP, who: 'balin', emotion: 'alarm', blink: false },
    { t: M.T_THRUST - .15, who: 'balin', emotion: 'shout', blink: false }, { t: M.T_THRUST, who: 'raider', emotion: 'fury', blink: false }, { t: M.T_THRUST + .4, who: 'balin', emotion: 'resolve' }, { t: M.T_THRUST + .5, who: 'raider', emotion: 'contempt' },
  ], shield: M => [
    { t: AT.shield, who: 'balin', emotion: 'fury', look: 'raider', snap: true }, { t: AT.shield, who: 'raider', emotion: 'fury', look: 'balin', snap: true },   // (round 11, Opus m2: 'resolve' read as a smirk as the cut came down on his board, 32.2)
    { t: M.T_BLOCK - .15, who: 'raider', emotion: 'shout', blink: false }, { t: M.T_BLOCK, who: 'balin', emotion: 'pain', blink: false }, { t: M.T_BLOCK + .2, who: 'balin', emotion: 'fury', blink: false }, { t: M.T_LEAN - .15, who: 'balin', emotion: 'shout', blink: false }, { t: M.T_LEAN - .05, who: 'raider', emotion: 'alarm', blink: false },   // (round 10, Gemini B3: his eyes 92% shut in the pain held to the next cut, through f2b's lean)
    { t: M.T_SWEEP - .12, who: 'raider', emotion: 'shout', blink: false }, { t: M.T_SWEEP, who: 'balin', emotion: 'fury', blink: false }, { t: M.T_BASH - .12, who: 'balin', emotion: 'shout', blink: false }, { t: M.T_BASH, who: 'raider', emotion: 'alarm', blink: false },
    { t: M.T_KICK, who: 'raider', emotion: 'pain', look: null, blink: false }, { t: M.T_KICK + .5, who: 'balin', emotion: 'resolve' },
  ], oneShot: M => [
    { t: AT.oneShot, who: 'raider', emotion: 'fury', look: 'balin', snap: true }, { t: AT.oneShot, who: 'balin', emotion: 'resolve', look: 'raider', snap: true },
    { t: M.T_TK - .2, who: 'balin', emotion: 'alarm', blink: false }, { t: M.T_TK, who: 'raider', emotion: 'shout', blink: false }, { t: M.T_LAND + .1, who: 'raider', emotion: 'fury', blink: false },
    { t: M.T_BLOW - .3, who: 'raider', emotion: 'shout', blink: false }, { t: M.T_BLOW - .1, who: 'balin', emotion: 'fear', blink: false }, { t: M.T_BREAK, who: 'balin', emotion: 'pain', look: null, blink: false }, { t: M.T_BLOW + .75, who: 'balin', emotion: 'fury', look: 'raider' }, { t: M.T_BLOW + .5, who: 'raider', emotion: 'contempt' },
  ], down: M => [
    { t: AT.down, who: 'balin', emotion: 'resolve', look: 'raider', snap: true }, { t: AT.down, who: 'raider', emotion: 'fury', look: 'balin', snap: true },
    { t: AT.down + .35, who: 'balin', emotion: 'fury', blink: false }, { t: AT.down + 1.2, who: 'raider', emotion: 'shout', blink: false },
    { t: M.T_DUCK - .1, who: 'balin', emotion: 'alarm', blink: false }, { t: M.T_CUT - .15, who: 'balin', emotion: 'shout', blink: false }, { t: M.T_CUT, who: 'raider', emotion: 'surprise', look: null, blink: false }, { t: M.T_CUT + .25, who: 'raider', emotion: 'pain', look: null, blink: false },
    { t: M.T_DOWN + .4, who: 'balin', emotion: 'resolve' },
  ] };
  for (const [id, p] of Object.entries(pairs)) B(id, ACT_BEATS[p.D.act](TM[id]));
  // ---------------------------------------------------------------- the lenses: the test's own, on the field
  const camW = (p, c, tau = null) => { if (!c?.pos) return c; const o = { ...c, pos: p.vW(c.pos, tau), look: p.vW(c.look, tau) }; delete o.lens; return o; };
  /** The test's cam `name` of pair `id` at the film's time t (its own film clock: the test's slow motion is in its warp). */
  const camOf = (id, name, turnDeg = 0) => { const p = pairs[id], cam = p.MV.cams[name]; if (!cam) throw new Error(`armyRushBattleDuels: the test has no cam "${name}"`); if (!turnDeg) return (t, k) => camW(p, cam(t - p.D.off, k), t - p.D.off);
    // (round 10: turned about the pair's middle by turnDeg, the lens's own distance, height and move kept)
    const th = turnDeg * PI / 180, ct = Math.cos(th), st = Math.sin(th);
    return (t, k) => { const c = camW(p, cam(t - p.D.off, k), t - p.D.off); if (!c?.pos) return c; const [a, b] = heads(id, t), mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2, rot = q => V(mx + (q.x - mx) * ct + (q.z - mz) * st, q.y, mz - (q.x - mx) * st + (q.z - mz) * ct); return { ...c, pos: rot(c.pos), look: rot(c.look) }; }; };
  /** Where a pair's two heads are at film time t (from the test's marks, not the figures: the lens is asked before they are posed). */
  const heads = (id, t, up = 1.72) => { const p = pairs[id], tt = t - p.D.off, a = p.MV.marks.whereA(tt), b = p.MV.marks.whereB(tt), [ax, az] = p.toW(a.x, a.z, tt), [bx, bz] = p.toW(b.x, b.z, tt); return [V(ax, GY + up, az), V(bx, GY + up, bz)]; };
  /** The finisher's slow motion (15 frames at a fifth, D3's cut) on the film's clock: the test's own warp keys, moved to the film. */
  const slow = { keys: pairs.D3.MV.warp.keys.map(k => ({ t: k.t + pairs.D3.D.off, rate: k.rate, cut: k.cut, back: k.back })), lost: pairs.D3.MV.warp.lost(AT.end) };
  return {
    pairs, blows, events, beats, drops, camOf, heads, slow, TM,
    figures: Object.values(pairs).flatMap(p => [p.q, p.r]),
    /** Draw every pair at the film's scene time s (their acts run on behind the one the lens is on). */
    draw(s, only = null) { for (const p of Object.values(pairs)) { const on = !only || only.has(p.D.id); p.q.visible = p.r.visible = on; if (!on) continue; p.scene(s); if (p.q.props.shield) p.q.props.shield.visible = p.D.act === 'shield' || (p.D.act === 'oneShot' && p.MV.shieldUp(p.MV.warp.film(p.tau(s)))); } },
    hide() { for (const p of Object.values(pairs)) p.q.visible = p.r.visible = false; },
  };
}
