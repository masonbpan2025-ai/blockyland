// The gate's two other pairs on the sword-fight kit (The Age of Broken Blocks, episode 1, the siege; build-critic round 01,
// REVIEW-13-16 13-01 and its melee plan): the user, 2026-11-28, on the melee at 9:03, "the battle part could use much more
// skill from SWORD_FIGHT to make the fight much more interesting". Bram's duels are brokenGateDuel.js; these are two of the
// guards' fights, written the way the sword-fight test writes its acts (swordFightMoves.js, SWORD_FIGHT.md section 5) with
// the helpers lifted out of the duel (duelTools). The other guards' pairs stay on the film's battle table, behind and soft
// (CAMERA_SHOTS.md section 20: "the masses behind are copies whose bodies nobody has to read").
//
//   g3 v End-Walker 3 (the test's act II): the clash run, three cuts on three parries 7 frames apart (his diagonal on the
//     guard's upright blade, the guard's level cut on his low blade, his backhand on the guard's hanging blade; HS
//     1:03.400-1:04.000); later his overhead on the guard's high blade, a bind of 9 frames, borne down (HR 2:03.900), and
//     his rising cut out of it through the guard: down where he stands, on his side (HR 1:58.967).
//   g6 v End-Walker 5 (the test's act III, the other way round): the guard's level cut at his chest, which he leans out
//     of (HR 2:08.033); his kick throws the guard 2.6 m (a foot used: HR 2:19.100); the guard gets up (a kick is not a
//     blade); the guard's diagonal on his upright blade and his diagonal through the guard out of that parry: down where
//     he stands, on his back (HR 2:14.400). (The guard loses, so that Bram holds the gate alone, as the narrator says.)
//   After his man is down each End-Walker blinks away and stands at the gate when Vex-Ahl comes (the battle table had
//   them there).
//
//   gatePairTimes(T0) -> every contact time (film s) from the few the film gives (pure: the film's battle table uses it)
//   createGatePairs({ g3, e3, g6, e5 }, { GY, pose, GX, times: T0 }) -> { direct(t), owns(fig, t), blows, impacts, times,
//     marks: { g3, e3, g6, e5 } (t => { x, z, yaw }), stands }
// Everything here is a pure function of time; the film poses the four figures with direct(t) while it owns them.
import * as T from 'three';
import * as A from '../../cineActing.js';
import * as S from '../../cineSwordFight.js';
import { wristFists } from '../../ironFigure.js';
import { duelTools } from './brokenGateDuel.js';

const F = 1 / 30, PI = Math.PI;
const snapF = t => Math.round(t / F) * F;
const v = (x, y, z) => new T.Vector3(x, y, z);
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const smooth01 = k => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); };

/**
 * The contacts of the two pairs, on the film's frame grid. T0: { B_, M_, e3In, clash, over3, e5In, cut6, kill6, out3, in3,
 * out5, in5 } (film s; see the film's PAIRS). Each exchange is contacts 7-14 frames apart (SWORD_FIGHT.md R9).
 */
export function gatePairTimes(T0) {
  const c1 = snapF(T0.clash), c4 = snapF(T0.over3), p1 = snapF(T0.cut6), p4 = snapF(T0.kill6);
  return {
    ...T0,
    e3In: snapF(T0.e3In), e5In: snapF(T0.e5In),
    c1, c2: c1 + 7 * F, c3: c1 + 14 * F, c4, c5: c4 + 22 * F,          // g3 v E3: the clash run; the overhead, the bind, the rising cut through him
    p1, p2: p1 + 14 * F, p3: p4 - 12 * F, p4,                          // g6 v E5: the level cut he leans out of, the kick; the diagonal on his blade, his diagonal through the guard
    out3: snapF(T0.out3), in3: snapF(T0.in3), out5: snapF(T0.out5), in5: snapF(T0.in5),
  };
}

/** A guard's sword for the kit (fig.props.weapon / tip, held under its guard in a fist that turns with the wrist), as
 *  brokenDressGemini4.siegeArms does for Bram and the End-Walkers (asked of group A for every gate guard). */
export function armForKit(fig, len = .98) {
  if (fig.props.weapon || !fig.props.sword) return;
  const w = fig.props.sword; fig.props.weapon = w;
  const tip = new T.Object3D(); tip.position.y = len; w.add(tip); fig.props.tip = tip;
  A.gripAtGuard(w); wristFists(fig);
}

export function createGatePairs({ g3, e3, g6, e5 }, { GY, pose, GX, times }) {
  const TM = gatePairTimes(times), { B_, M_ } = TM;
  for (const g of [g3, g6]) armForKit(g);
  const { play, live, script, facingMarks, settle, mk, inAt, stood, stands, L, wide, share, tallAt, given } = duelTools({ GY, pose });
  const add = A.addPose, H = f => f.height * (f.baseScale ?? 1);
  const events = [], blows = [], impacts = [];
  const blow = o => { blows.push({ stop: 0, ...o }); impacts.push({ t: o.at, weight: o.weight ?? 2, by: o.by.name, to: o.to?.name, at: o.point, on: o.on, res: o.res, felt: true }); };
  const pointOf = st => (st?.point ? [st.point.x, st.point.y, st.point.z] : null);
  const TT = (m, st) => ({ ...m, turn: st.target.turn });
  /** standCut on a blade, with the distance at which his parry is solved searched (the kit tries five round PARRIES[kind].gap; an End-Walker's reach is not a guard's): the first that lands, else the nearest */
  const onBlade = (attacker, cut, target, o) => { let best = null; for (const gap of [null, .2, .3, .4, .5, .6, .7, .8, .9, 1.0, 1.1]) { const st = S.standCut(attacker, cut, target, { ...o, on: 'blade', ...(gap === null ? {} : { gap }) }); const score = (st.lands ? 0 : 1) + Math.max(0, -(st.depth ?? -1)) + (st.taking?.miss ?? 1); if (!best || score < best.score) best = { st, score }; if (st.lands) break; } return best.st; };
  const GATE = { x: GX, z: 80 };

  // ================================================================ g3 v End-Walker 3 (along z: the guard faces the gate)
  const KG = S.swordKit(g3, { hand: 'R', shield: true }), KE = S.swordKit(e3, { hand: 'R' });
  const T3 = snapF(B_), f3 = n => T3 + n * F, n3 = t => Math.round((t - T3) / F);
  const C1 = n3(TM.c1), C2 = n3(TM.c2), C3 = n3(TM.c3), C4 = n3(TM.c4), C5 = n3(TM.c5), E3IN = n3(TM.e3In), END3 = n3(M_ + 2.8);
  // (build-critic round 02, G13-11 / 13-C: 1 m from the east gate tower its wall filled the left quarter of every shot of
  //  this pair and E3's blade went into it; tools/g3wall.mjs) 1.3 m west and 1.6 m back: the blades 0.85 m from the tower at
  //  the nearest, the pair 2.1 m from Bram's at the nearest, every stand landing
  const G3 = { x: GX + 2.2, z: 69.8 }, E3_0 = { x: GX + 2.2, z: 72.1 };
  const hg3 = H(g3);
  // (an End-Walker stands 2.9 m to a guard's 2.1: each of his cuts is made at the height of what it meets on the guard)
  const cE = {
    diag: wide(KE.cut('diagonal', { tall: share(hg3 * .88, e3) })),                 // onto the guard's upright blade, by his head
    back: wide(KE.cut('backhand', { tall: share(hg3 * .7, e3) })),                   // onto his rising blade, at the chest (a hanging parry cannot reach an End-Walker's backhand: tools/scan.mjs)
    over: wide(KE.cut('overhead', { tall: share(hg3 * .8, e3), step: .3 })),         // onto the blade held level over his head, on its forte
  };
  const cG = { level: KG.cuts.level };                                                 // at the End-Walker's hip, onto his low blade
  const stage3 = prev => {
    const pG = (f, p) => (prev ? prev.G(f3(f)) : p), pE = (f, p) => (prev ? prev.E(f3(f)) : p);
    // C1: his diagonal, the guard's upright blade (the guard stays; he steps in to it)
    const st1 = stood('g3 diagonal on the upright blade', onBlade(e3, cE.diag, g3, { parry: 'upright', pose: pE(C1, cE.diag.hit), mark: G3, line: [0, -1], at: f3(C1), ...L }));
    // C2: the guard's level cut at his hip, his low blade (he stays)
    const st2 = stood('g3 level cut on the low blade', onBlade(g3, cG.level, e3, { parry: 'low', pose: pG(C2, cG.level.hit), mark: st1.attacker, line: [0, 1], at: f3(C2), ...L }));
    // C3: his backhand at the chest, the guard's hanging blade (the guard stays where his cut left him)
    const st3 = stood('g3 backhand on the rising blade', onBlade(e3, cE.back, g3, { parry: 'rising', pose: pE(C3, cE.back.hit), mark: st2.attacker, line: [0, -1], at: f3(C3), ...L }));
    // apart; then C4: his overhead on the guard's blade held over his head, on its forte (the guard stays at G4)
    const G4 = { x: st2.attacker.x + .1, z: st2.attacker.z - .45 };
    const st4 = stood('g3 overhead on the high blade', onBlade(e3, cE.over, g3, { parry: 'high', parryAlong: .32, pose: pE(C4, cE.over.hit), mark: G4, line: [0, -1], at: f3(C4), ...L }));
    // C5: borne down, then his rising cut up out of it through the guard's chest (he stays where the bind left him; the guard is stood: he comes on into it as he pushes up)
    const bear = KE.out.bearDown, borne = KG.out.borneDown;
    const rise = KE.cut('rising', { tall: tallAt(g3, borne, { ...G4, yaw: PI }, 'chest', e3, .3) });
    const st5 = stood('g3 rising cut through him', S.standCut(e3, rise, g3, { on: 'body', parts: ['chest', 'hips'], pose: pE(C5, rise.hit), taking: pG(C5, borne), mark: G4, line: [0, -1], at: f3(C5), ...L }));
    const E1 = st1.attacker, G2 = st2.attacker, E3m = st3.attacker, E4 = st4.attacker, R5 = st5.attacker;
    const [mG, mE] = facingMarks(
      [mk(0, G3), mk(C1 - 4, G3), mk(C1, TT(G3, st1)), ...inAt(C2, G2), mk(C3, TT(G2, st3)), mk(C3 + 3, TT(G2, st3)), mk(C3 + 16, { x: G4.x, z: G4.z + .15 }, { ease: 'smooth' }), mk(C4 - 30, { x: G4.x - .3, z: G4.z }, { ease: 'smooth' }), mk(C4 - 8, G4, { ease: 'smooth' }), mk(C4, TT(G4, st4)), mk(C4 + 10, TT(G4, st4)), mk(C5, TT(G4, st5))],
      [mk(E3IN, E3_0), mk(C1 - 12, { x: E1.x, z: E1.z + .4 }, { ease: 'smooth' }), ...inAt(C1, E1), mk(C2, TT(E1, st2)), ...inAt(C3, E3m), mk(C3 + 3, E3m), mk(C3 + 16, { x: E3m.x - .1, z: E3m.z + .6 }, { ease: 'smooth' }), mk(C4 - 30, { x: E4.x + .45, z: E4.z + .55 }, { ease: 'smooth' }), mk(C4 - 10, { x: E4.x, z: E4.z + .3 }, { ease: 'smooth' }), ...inAt(C4, E4), mk(C4 + 10, E4), ...inAt(C5, R5), mk(C5 + 10, R5), mk(END3, { x: R5.x - .2, z: R5.z + .3 }, { ease: 'smooth' })], T3);
    const up1 = st1.taking, lowE = st2.taking, rset = st3.taking, high = st4.taking;
    const sG = script(g3, T3, f3(C5 + 1), 31)
      .key(0, KG.takes.braced).key(6, live(KG, 31), 'smooth').key(C1 - 5, live(KG, 31))
      .key(C1 - 1, up1, 'out', 'upright parry').key(C1, up1).key(C1 + 2, given(up1, .04), 'out')
      .cut(cG.level, C2, { from: given(up1, .04), then: cG.level.hit, stopped: true, hold: 1, settle: 0, wind: 1 })
      .key(C3 - 1, rset, 'out', 'rising parry').key(C3, rset).key(C3 + 2, given(rset), 'out').key(C3 + 14, KG.takes.braced, 'smooth').key(C3 + 22, live(KG, 32, KG.takes.braced), 'smooth').key(C4 - 7, live(KG, 32, KG.takes.braced))
      .key(C4 - 1, high, 'out', 'high parry').key(C4, high).key(C4 + 3, given(high, .12), 'out', 'the knees give').key(C4 + 9, given(high, .05), 'smooth', 'the bind')
      .key(C4 + 13, borne, 'in', 'borne down').key(C5, add(borne, { lean: -.04, hips: [0, .01, -.03] }), 'smooth', 'pushing up');
    const sE = script(e3, T3, f3(END3), 32)
      .key(E3IN, live(KE, 33)).key(C1 - 12, live(KE, 33))
      .cut(cE.diag, C1, { from: KE.guard, then: cE.diag.hit, stopped: true, hold: 1, settle: 0, wind: 4, strike: 4 })
      .key(C2 - 1, lowE, 'out', 'low parry').key(C2, lowE).key(C2 + 2, given(lowE, .05), 'out')
      .cut(cE.back, C3, { from: given(lowE, .05), then: add(cE.back.hit, { lean: .04 }), stopped: true, hold: 3, settle: 0, wind: 1 })
      .key(C3 + 14, KE.guard, 'smooth').key(C3 + 24, live(KE, 34), 'smooth').key(C4 - 16, live(KE, 34))
      .cut(cE.over, C4, { from: KE.guard, then: add(cE.over.hit, { lean: .05, hips: [0, .01, .03] }), stopped: true, hold: 9, settle: 0, wind: 4, top: 2, strike: 4 })
      .key(C4 + 13, bear, 'in', 'bearing down')
      .cut(rise, C5, { from: bear, then: rise.through, hold: 4, settle: 0, wind: 3, strike: 4 })
      .key(C5 + 30, live(KE, 35), 'smooth', 'over him').key(END3, live(KE, 35));
    const G = sG.perf(mG), E = sE.perf(mE);
    return { mG, mE, G, E, st1, st2, st3, st4, st5, sG, sE };
  };
  const S3 = settle(stage3);
  const T_C5 = f3(C5);
  const fallG3 = S.goDown(g3, { kind: 'cut', on: 'body', weight: 3 }, { kind: 'side', at: T_C5, from: S3.G(T_C5), mark: S3.mG(T_C5), dir: [.3, -1], ground: GY });
  const g3At = t => (t <= T_C5 ? S3.G(t) : fallG3(t));
  blow({ at: f3(C1), by: e3, to: g3, kind: 'cut', plane: 'diagonal', on: 'blade', parry: 'upright', res: 'parry', stopped: true, weight: 2, point: pointOf(S3.st1), name: 'E3 diagonal on the upright blade' });
  blow({ at: f3(C2), by: g3, to: e3, kind: 'cut', plane: 'level', on: 'blade', parry: 'low', res: 'parry', stopped: true, weight: 2, point: pointOf(S3.st2), name: 'g3 level cut on the low blade' });
  blow({ at: f3(C3), by: e3, to: g3, kind: 'cut', plane: 'backhand', on: 'blade', parry: 'rising', res: 'parry', stopped: true, weight: 2, point: pointOf(S3.st3), name: 'E3 backhand on the rising blade' });
  blow({ at: f3(C4), by: e3, to: g3, kind: 'cut', plane: 'overhead', on: 'blade', parry: 'high', bind: 9, out: 'borne down', res: 'parry', stopped: true, weight: 3, point: pointOf(S3.st4), name: 'E3 overhead on the high blade, a bind' });
  blow({ at: T_C5, by: e3, to: g3, kind: 'cut', plane: 'rising', on: 'body', res: 'kill', weight: 3, point: pointOf(S3.st5), downs: 'side', name: 'E3 rising cut through g3' });
  for (const e of fallG3.events ?? []) events.push({ ...e, n: 10, low: .3, size: .5 });

  // ================================================================ g6 v End-Walker 5 (along x, behind the line: the guard faces -x)
  const KG6 = S.swordKit(g6, { hand: 'R', shield: true }), KE5 = S.swordKit(e5, { hand: 'R' });
  const T6 = snapF(B_), f6 = n => T6 + n * F, n6 = t => Math.round((t - T6) / F);
  const P1 = n6(TM.p1), P2 = n6(TM.p2), P3 = n6(TM.p3), P4 = n6(TM.p4), E5IN = n6(TM.e5In), END6 = n6(M_ + 2.6);
  const G6 = { x: GX - 1.0, z: 65.0 }, E5_0 = { x: GX - 3.3, z: 65.05 };
  const lvl6 = KG6.cut('level', { tall: tallAt(e5, KE5.guard, { ...E5_0, yaw: -PI / 2 }, 'chest', g6, .25) });
  const kick5 = A.kick(e5, { side: 'R', tall: .45 }), kickKeys = kick5.keys.slice(1, -1).map(k => ({ ...k, pose: (({ y, airborne, ...q }) => ({ ...q, crouch: -.02, armR: KE5.guard.armR, elbowR: KE5.guard.elbowR, wristR: KE5.guard.wristR }))(k.pose) }));
  const lean5 = A.dodge(e5, { kind: 'lean', base: KE5.guard, then: false });
  const KICK = { kind: 'kick', on: 'body', weight: 3 };
  const stage6a = prev => {
    const pG = (f, p) => (prev ? prev.G(f6(f)) : p);
    // P1: the guard's level cut at his chest, stood for where he stands in his guard; made from a quarter metre further (a dodged blade 25 cm clear: SWORD_FIGHT.md limit 11b)
    const st1 = stood('g6 level cut he leans out of', S.standCut(g6, lvl6, e5, { on: 'body', parts: ['chest', 'head'], taking: KE5.guard, pose: pG(P1, lvl6.hit), mark: E5_0, line: [-1, 0], at: f6(P1), ...L }));
    const G6a = { x: st1.attacker.x + .25, z: st1.attacker.z };
    // P2: his kick: his sole on the guard's chest (cineActing.kick says how far ahead of the mark the sole is)
    const E5k = { x: G6a.x - .14 - kick5.sole.ahead, z: G6a.z + kick5.sole.side };
    const E5l = { x: E5_0.x - lean5.mark.at(-1).back, z: E5_0.z };
    const [mG, mE] = facingMarks(
      [mk(0, G6), mk(E5IN, G6), mk(P1 - 12, { x: G6.x - .2, z: G6.z }, { ease: 'smooth' }), ...inAt(P1, G6a), mk(P2, G6a)],
      [mk(E5IN, E5_0), mk(P1 + lean5.start, E5_0), mk(P1 + lean5.set, E5l, { ease: 'out' }), mk(P1 + 3, E5l), mk(P2 - 2, E5k, { ease: 'smooth' }), mk(P2 + 20, E5k)], T6);
    // (before End-Walker 5 blinks in the guard faces the gate, as the braced rank does)
    const gate0 = wrap(S.facing(GATE.x - G6.x, GATE.z - G6.z) - S.facing(E5_0.x - G6.x, E5_0.z - G6.z));
    const mG2 = t => { const m = mG(t), k = 1 - smooth01((t - f6(E5IN)) / (10 * F)); return k <= 0 ? m : { ...m, yaw: m.yaw + gate0 * k }; }; // (he turns from the gate to the End-Walker who has blinked in behind the line, in 10 frames)
    const sG = script(g6, T6, f6(P2 + 1), 61)
      .key(0, KG6.takes.braced).key(8, live(KG6, 61, KG6.takes.braced), 'smooth').key(E5IN + 4, live(KG6, 61, KG6.takes.braced)).key(E5IN + 14, live(KG6, 62), 'smooth').key(P1 - 12, live(KG6, 62))
      .cut(lvl6, P1, { from: KG6.guard, then: lvl6.through, hold: 4, settle: 0, wind: 4 })
      .key(P2 - 3, add(KG6.guard, { lean: -.05 }), 'smooth', 'back to his guard').key(P2 + 1, add(KG6.guard, { lean: -.05 }));
    const sE = script(e5, T6, f6(P2 + 20), 51)
      .key(E5IN, live(KE5, 51)).key(P1 + lean5.start, KE5.guard).keys(lean5.keys.slice(1), P1)
      .key(P2 - 5, { ...KE5.guard, hips: [0, .02, .05], lean: .06, spine: .02 }, 'smooth', 'up onto his left foot').keys(kickKeys, P2).key(P2 + 14, live(KE5, 53), 'smooth').key(P2 + 20, live(KE5, 53));
    const G = sG.perf(mG2), E = sE.perf(mE);
    return { mG: mG2, mE, G, E, st1, G6a, E5k, sG, sE };
  };
  const S6a = settle(stage6a);
  const T_P2 = f6(P2);
  // kicked: thrown 2.6 m (1.2 of his height), in the air 6 frames after the contact, down on his back; no blade reached him: he gets up
  const kicked = S.throwDown(g6, KICK, { at: T_P2, from: [S6a.G6a.x, S6a.G6a.z], dir: [1, 0], dist: 2.6, apex: .4, slide: .5, ground: GY, yaw: S6a.mG(T_P2).yaw, from0: S6a.G(T_P2), rise: { into: live(KG6, 63) } });
  const UP6 = { x: kicked.spot[0], z: kicked.spot[1] };
  const T_UP6 = kicked.land + 22 * F; // (lie 10, knees 6, feet 6: cineSwordFight.knockdown)
  // then End-Walker 5 comes on at him: the guard's diagonal on his upright blade, and his diagonal from the other shoulder through the guard out of that parry
  const d6 = KG6.cuts.diagonal;
  const stage6b = prev => {
    const pG = (f, p) => (prev ? prev.G(f6(f)) : p), pE = (f, p) => (prev ? prev.E(f6(f)) : p);
    const E5c = { x: UP6.x - 2.0, z: UP6.z + .05 };
    const st3 = stood('g6 diagonal on the upright blade', onBlade(g6, d6, e5, { parry: 'upright', pose: pG(P3, d6.hit), mark: E5c, line: [-1, 0], at: f6(P3), ...L }));
    const G6c = st3.attacker;
    const back = wide(KE5.cut('diagonal', { tall: tallAt(g6, d6.hit, { ...G6c, yaw: PI / 2 }, 'head', e5, .2) })); // (down onto his head and shoulder: a guard's board covers his chest in every cut of his kit)
    const st4 = stood('g6 diagonal through him', S.standCut(e5, back, g6, { on: 'body', parts: ['head', 'chest'], pose: pE(P4, back.hit), taking: pG(P4, d6.hit), mark: G6c, line: [1, 0], at: f6(P4), ...L }));
    const E5d = st4.attacker;
    const T0b = Math.round((T_UP6 - T6) / F), T0e = P2 + 20; // (the guard from the frame he is up; the End-Walker from the end of his kick: he watches him get up, then comes on)
    const [mG, mE] = facingMarks(
      [mk(T0b, UP6), mk(P3 - 14, { x: UP6.x - .15, z: UP6.z }, { ease: 'smooth' }), ...inAt(P3, G6c), mk(P4, TT(G6c, st4))],
      [mk(T0e, S6a.E5k), mk(T0e + 30, S6a.E5k), mk(P3 - 10, E5c, { ease: 'smooth' }), mk(P3, TT(E5c, st3)), mk(P3 + 2, TT(E5c, st3)), ...inAt(P4, E5d), mk(P4 + 12, E5d), mk(END6, E5d)], T6);
    const upr = st3.taking;
    const sG = script(g6, T6, f6(P4 + 1), 64)
      .key(T0b, live(KG6, 63)).key(P3 - 14, live(KG6, 63))
      .cut(d6, P3, { from: KG6.guard, then: d6.hit, stopped: true, hold: 2, settle: 0, wind: 4 })
      .key(P4 - 2, add(d6.hit, { lean: .06, hips: [0, .02, -.02] }), 'smooth', 'pressing on');
    const sE = script(e5, T6, f6(END6), 52)
      .key(T0e, live(KE5, 53)).key(P3 - 6, live(KE5, 53))
      .key(P3 - 1, upr, 'out', 'upright parry').key(P3, upr).key(P3 + 2, given(upr, .04), 'out')
      .cut(back, P4, { from: given(upr, .04), then: back.through, hold: 4, settle: 0, wind: 4, strike: 4 })
      .key(P4 + 30, live(KE5, 54), 'smooth', 'over him').key(END6, live(KE5, 54));
    const G = sG.perf(mG), E = sE.perf(mE);
    return { mG, mE, G, E, st3, st4, sG, sE };
  };
  const S6b = settle(stage6b);
  const T_P4 = f6(P4);
  const fallG6 = S.goDown(g6, { kind: 'cut', on: 'body', weight: 3 }, { kind: 'back', at: T_P4, from: S6b.G(T_P4), mark: S6b.mG(T_P4), dir: [1, .15], ground: GY });
  const g6At = t => (t <= T_P2 ? S6a.G(t) : t < T_UP6 ? kicked(t) : t <= T_P4 ? S6b.G(t) : fallG6(t));
  const e5At = t => (t < f6(P2 + 20) ? S6a.E(t) : S6b.E(t));
  blow({ at: f6(P1), by: g6, to: e5, kind: 'cut', plane: 'level', on: 'air', dodge: { who: e5, kind: 'lean' }, res: 'dodge', unfelt: true, weight: 1, name: 'g6 level cut, leant out of' });
  blow({ at: T_P2, by: e5, to: g6, kind: 'kick', on: 'body', res: 'launch', weight: 3, throws: 2.6, name: 'E5 kick throws g6' });
  blow({ at: f6(P3), by: g6, to: e5, kind: 'cut', plane: 'diagonal', on: 'blade', parry: 'upright', res: 'parry', stopped: true, weight: 2, point: pointOf(S6b.st3), name: 'g6 diagonal on the upright blade' });
  blow({ at: T_P4, by: e5, to: g6, kind: 'cut', plane: 'diagonal', on: 'body', res: 'kill', weight: 3, point: pointOf(S6b.st4), downs: 'back', name: 'E5 diagonal through g6' });
  for (const e of [...(kicked.events ?? []), ...(fallG6.events ?? [])]) events.push({ ...e, n: 10, low: .3, size: .5 });

  // ================================================================ after: each End-Walker blinks away, and stands at the gate for Vex-Ahl
  // (build-critic round 02, G13-07 / G13-12: in the gate's passage they stood beside Vex-Ahl through "held the shattered gate
  //  alone", one of them in the open gate leaf) out on the bridge beyond the arch, with the horde, watching
  const E3_END = { x: GX + 2.0, z: 85.6 }, E5_END = { x: GX - 2.0, z: 85.4 }, FACE = { x: GX, z: 72.5 };
  const yawTo = (m, to) => S.facing(to.x - m.x, to.z - m.z);
  const standAt = (fig, kit, m, seed) => { const idle = live(kit, seed); return t => ({ ...idle(t), x: m.x, z: m.z, yaw: yawTo(m, FACE) }); };
  const e3Gate = standAt(e3, KE, E3_END, 37), e5Gate = standAt(e5, KE5, E5_END, 57);

  // ================================================================ who is posed here, and when
  const OWN = new Map([[g3, [T3, Infinity]], [e3, [TM.e3In, Infinity]], [g6, [T6, Infinity]], [e5, [TM.e5In, Infinity]]]);
  const owns = (fig, t) => { const w = OWN.get(fig); return !!w && t >= w[0] && t < w[1]; };
  const blinking = (fig, t, at) => { if (Math.abs(t - at) < .2) fig.userData.poof = true; if (fig.props?.aura) fig.props.aura.visible = t - at >= 0 && t - at < .4; };
  function direct(t) {
    if (owns(g3, t)) { const p = g3At(t); play(g3, p, t, p.lie ? { lie: p.lie } : undefined); }
    if (owns(e3, t)) {
      if (t < TM.out3) { play(e3, S3.E(t), t); blinking(e3, t, TM.e3In); }
      else if (t >= TM.in3) { play(e3, e3Gate(t), t); blinking(e3, t, TM.in3); }
      if (Math.abs(t - TM.out3) < .2) e3.userData.poof = true;
    }
    if (owns(g6, t)) { const p = g6At(t); play(g6, p, t, p.lie ? { lie: p.lie } : undefined); g6.userData.airborne = !!p.airborne; }
    if (owns(e5, t)) {
      if (t < TM.out5) { play(e5, e5At(t), t); blinking(e5, t, TM.e5In); }
      else if (t >= TM.in5) { play(e5, e5Gate(t), t); blinking(e5, t, TM.in5); }
      if (Math.abs(t - TM.out5) < .2) e5.userData.poof = true;
    }
  }
  const markOf = (fig, t) => {
    if (fig === g3) return t <= T_C5 ? S3.mG(t) : { ...S3.mG(T_C5), ...(fallG3.place?.(t) ?? {}) };
    if (fig === e3) return t < TM.out3 ? S3.mE(t) : { ...E3_END, yaw: yawTo(E3_END, FACE) };
    if (fig === g6) return t <= T_P2 ? S6a.mG(t) : t < T_UP6 ? { ...S6a.mG(T_P2), ...(kicked.place?.(t) ?? { x: UP6.x, z: UP6.z }) } : t <= T_P4 ? S6b.mG(t) : S6b.mG(T_P4);
    if (fig === e5) return t < f6(P2 + 20) ? S6a.mE(t) : t < TM.out5 ? S6b.mE(t) : { ...E5_END, yaw: yawTo(E5_END, FACE) };
    return null;
  };
  return {
    direct, owns, blows, impacts, events, stands,
    times: { ...TM, T_C5, T_P2, T_P4, T_UP6, G3_FLAT: fallG3.flat, G6_FLAT: fallG6.flat },
    marks: { g3: t => markOf(g3, t), e3: t => markOf(e3, t), g6: t => markOf(g6, t), e5: t => markOf(e5, t) },
    scripts: { g3: S3.sG, e3: S3.sE, g6a: S6a.sG, e5a: S6a.sE, g6b: S6b.sG, e5b: S6b.sE },
  };
}
