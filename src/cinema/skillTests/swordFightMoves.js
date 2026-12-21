// The moves and the cameras of the sword-fight skill test (film/guides/SWORD_FIGHT.md), apart from its set, its
// cast's costumes and its light, so the same fight can be drawn two ways: by the film (swordFightFilm.js, in a
// browser) and by film/scripts/acting-strip.mjs (film/guides/tests/SWORD_FIGHT/study.mjs: box figures, no browser,
// every frame in seconds). Everything a body does here comes from src/cinema/cineSwordFight.js on cineActing.js;
// nothing here types an elbow or a wrist, and nobody types a mark for a blow.
//
// ROUND 03 (2026-11-27), re-staged to the user's rules and two reference fights (outputs/skill-tests/sword-fight/
// round-03/critic/REFERENCE-STUDY.md; HR = herobrine-revenge, HS = herobrine-vs-steve): swings, not thrusts (13 cuts in
// seven planes to one thrust); every cut meets with the MIDDLE of its blade, edge-first; most meet a blade or the board;
// a parry of its own kind for each; three dodges; a bash and a kick, which are what move a man; the board broken by a
// heavy blow that puts its bearer on his back where he stood; and the one blade that reaches a body puts that man down
// where he stands, in slow motion, his sword out of his hand. Each exchange is modelled on one of the study's phrases.
//
//   createMoves({ balin, raider }, { GY, pose }) -> { direct: { swing, duel, shield, oneShot, down }, shots, cams,
//       blows, impacts, events, times, marks, fighters, shieldUp(t), parts, warp, drops }
//   balin: right-handed, fig.props.weapon / tip in handR and fig.props.shield in handL; raider: left-handed unless `raiderHand: 'R'` (an option, or raider.userData.raiderHand): then his
//   blade is in handR and every hand of his is the other way round (the test's own raider, and every film that passes nothing, stay left-handed)
//   pose(fig, w, t, q): how the caller poses a figure at w = { x, z, yaw, phase, stride } with keys q
// The fight runs along +x; the lens stays on the +z side of it, where both sword hands are.
import * as T from 'three';
import * as A from '../cineActing.js';
import * as S from '../cineSwordFight.js';
import { route } from '../cineGait.js';
import { hitStop, impactCam, blowOrbit, framedShot, pushIn, twoSharp, fightTier, finisherSlowMo } from '../cineCamera.js';
import { T as AT } from './swordFightStory.js';

const PI = Math.PI, F = 1 / 30;
const v = (x, y, z) => new T.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const ease = k => { k = clamp(k); return k * k * (3 - 2 * k); }, smooth = (a, b, x) => ease((x - a) / (b - a));
const EAST = -PI / 2, WEST = PI / 2;

export function createMoves({ balin, raider }, { GY = 3, pose, act5Step = false, act4Arrive = 16, act3Back = 0, raiderHand = raider?.userData?.raiderHand ?? 'L' }) {
  const RH = raiderHand === 'R' ? 'R' : 'L', RF = RH === 'L' ? 'R' : 'L', RS = RH === 'L' ? 1 : -1;   // (RH: the hand of his blade; RF: his free hand; RS: -1 mirrors an angle across the body)   // (act3Back, opt-in (2026-12-16, the skill tests pass .4): how much further back he gathers for the kick, so his board stays out of the bashed man as he comes in. act4Arrive, opt-in (2026-12-16, the scout's INTO in the battle tests): the frame after the landing on which the bearer of act IV is on the board's mark; at 16 he is there while the raider still rises and turns, and the turning arm goes through the braced board (9-12 cm); 23 is after the turn (leaper.end, 17)   // (act5Step, opt-in, the army-rush-battle test (round 10, Gemini B1): the raider's step into his head cut of act V taken from the circle's middle (frame 34), not in the 3 frames after its last point (52 to 55), where his feet stayed planted and his hips dropped 50 cm for a frame; this test's own film leaves it off and draws what it drew)
  // Balin's two kits: with the board on his arm (Acts III and IV) and without it (II and V: the free arm goes the other way with a swing)
  const KA = S.swordKit(balin, { hand: 'R', shield: true }), KA2 = S.swordKit(balin, { hand: 'R' }), KB = S.swordKit(raider, { hand: RH });
  const add = A.addPose, HA = balin.height * (balin.baseScale ?? 1), HB = raider.height * (raider.baseScale ?? 1);
  const play = (fig, p, t, extra) => { const r = A.resolve(fig, { y: GY }, p); pose(fig, r, t, extra ? { ...r.q, ...extra } : r.q); return r; };
  /** A guard that lives: the elbow gives under the sword, a foot is shifted, the shoulders roll. */
  const live = (kit, seed, base = kit.guard) => A.idle(seed, { base, kinds: ['shiftFoot', 'adjust'], energy: .6, alive: 1.5, rate: .55, period: 1.1, arms: .3, carry: kit.hand });
  const liveA = live(KA2, 5, KA2.low), liveB = live(KB, 9, KB.low);
  /** One fighter's keys through an act: a phrase with the blade kept to its plane through every strike, on feet that step. A swing's own poses carry the body's lead (cineActing.SWING_LEAD). */
  function script(fig, t0, to, seed = 1, leads = A.SWING_LEAD) {
    const keys = []; let played = null;
    const body = () => {
      if (played) return played;
      const ph = S.phrase(fig, keys, { t0, life: S.breath(seed, .6), leads });
      // between any two different keys the hand turns the blade the short way, at the key's own easing (a blend of the wrist's three angles can carry it through his own head)
      const K = [...keys].sort((a, b) => a.f - b.f), all = []; for (let i = 1; i < K.length; i++) if (K[i].f > K[i - 1].f && K[i].pose !== K[i - 1].pose) all.push({ from: t0 + K[i - 1].f * F, to: t0 + K[i].f * F, ease: K[i].ease ?? 'smooth' });
      return (played = S.keepBlade(fig, ph, all));
    };
    const api = {
      key(f, p, e, name) { keys.push({ f, pose: p, ease: e, name }); return api; },
      keys(list, f0 = 0) { for (const k of list) keys.push({ ...k, f: f0 + k.f }); return api; },
      /** A cut of the kit (kit.cut): hold frames on what stopped it (stopped: true) or on its far side, then `settle` frames to `then`. */
      cut(c, f, { from, then = from, stopped = false, hold = 2, settle = 4, wind, top, rebound = false } = {}) {
        const fr = { ...(wind !== undefined ? { wind } : {}), ...(top !== undefined ? { top } : {}) };
        if (!rebound) keys.push(...S.blowKeys(c, f, { from, then, stopped, hold, press: stopped ? 0 : .03, frames: { settle, ...fr } }));
        else keys.push(...S.blowKeys(c, f, { from, then: c.hit, stopped: true, hold, press: 0, frames: { settle: 0, ...fr } }).slice(0, -1), { f: f + hold + 5, pose: add(c.hit, { hips: [0, -.06, -.04], lean: -.1, spine: -.04 }), ease: 'out', name: 'rebound' }, { f: f + hold + 5 + settle, pose: then, ease: 'smooth', name: 'end' }); // (off a board the blade comes back with the body that struck, away from the bearer)
        return api;
      },
      blow(b, f, o) { keys.push(...S.blowKeys(b, f, o)); return api; },
      /** The body as it is played at t, before it is given feet and a place: what the stands stand a pair by (every key must be in by the first call). */
      pose: t => body()(t),
      perf(mark, { slack } = {}) { const fw = S.footwork(fig, body(), mark, { from: t0, to, ...(slack ? { slack } : {}) }); const fn = t => { const p = fw(t); if (p.x !== undefined) return p; const m = mark(t); return { ...p, x: m.x, z: m.z, yaw: m.yaw }; }; fn.steps = fw.steps; return fn; }, // (a pose with no stance, a kick, is given the mark's place)
    };
    return api;
  }
  /** Two marks that face each other; a key's own `yaw` is an offset from facing the other (a stand's `turn`). */
  const facingMarks = (keysA, keysB, t0) => { const pa = S.markPath(keysA, { t0 }), pb = S.markPath(keysB, { t0 }); return [S.markPath(keysA, { t0, face: t => { const p = pb(t); return [p.x, p.z]; } }), S.markPath(keysB, { t0, face: t => { const p = pa(t); return [p.x, p.z]; } })]; };
  const polar = (f, r, th, c = [0, 0]) => ({ a: { f, x: c[0] - r * Math.cos(th), z: c[1] - r * Math.sin(th) }, b: { f, x: c[0] + r * Math.cos(th), z: c[1] + r * Math.sin(th) } });
  const events = [], blows = [], impacts = [], both = [balin, raider];
  /** A blow of the fight, for the checks, the camera, the sparks and the sound: what it is, what it meets and what follows. */
  const blow = o => { blows.push({ stop: 0, ...o }); impacts.push({ t: o.at, weight: o.weight ?? 2, by: o.by.name, to: o.to?.name, at: o.point, dir: o.dir ?? [1, 0, 0], on: o.on, finisher: o.finisher, stop: 0, shake: o.shake, punch: o.punch, roll: o.roll, felt: true }); };
  const stands = {}, place = (fig, p, mark, t = 0) => play(fig, { ...p, x: mark.x, z: mark.z, yaw: mark.yaw }, t); // (how a stand poses a figure: as the film does, so what is measured is what is drawn)
  /** A pair's marks are found three times: by the kit's own poses, then twice by the bodies as they are played on their feet (a planted foot holds a hip a few centimetres from where its stance has it). */
  const settle = build => { let m = build(null); for (let i = 0; i < 2; i++) m = build(m); return m; };
  const mk = (f, m, o = {}) => ({ f, x: m.x, z: m.z, ...(m.turn !== undefined ? { yaw: m.turn } : {}), ...o });
  /** He steps in to strike: on his mark 5 frames before the contact, so that the end of the wind-up is made standing (the fist is seen to be drawn back) and in the strike only his front foot travels, and lands with the blow. */
  const inAt = (f, m) => [mk(f - 5, m, { ease: 'smooth' }), mk(f, m)];
  const stood = (name, st) => { stands[name] = { lands: st.lands, depth: st.depth === null || st.depth === undefined ? null : +st.depth.toFixed(3), along: st.along ?? null, part: st.part, apart: +st.apart.toFixed(2), miss: st.taking?.miss ?? null }; return st; };

  // ================================================================ Act I: one swing (he stands at -9, 4 and faces the lens)
  // PI shot 16, frames 1030-1067 (round 01's REFERENCE.md section 2): a flourish, not a blow. Kept as round 02 left it.
  const T1 = AT.swing, SW = { x: -9, z: 4 }, f1 = n => T1 + n * F;
  const STANCE = { footL: KA.P.commandSlouch.footL, footR: KA.P.commandSlouch.footR };
  const SIDE = [0, 0, 1]; // the swing is out through his side: the blade's flat to the lens in front of him
  const on = (base, extra, R, L, more = {}) => { let p = { ...add(base, extra), ...STANCE }; p = S.armed(balin, p, { flat: SIDE, ...R }); if (L) p = { ...p, ...A.reach(balin, p, { side: 'L', blade: null, ...L }) }; return { ...p, ...more }; };
  const SL = KA.P.commandSlouch, UP = KA.P.commandRaise;
  const STAND = on(SL, { lean: -.12 }, { toward: [.45, -1, .1], extend: .92, blade: [.55, -.3, .78] }, { toward: [-.2, -.12, 1], extend: 1 });
  const DIP = on(SL, { lean: -.05, hips: [0, 0, .04] }, { toward: [.5, -1, -.05], extend: .93, blade: [.58, -.3, .75] }, { toward: [-.35, -.6, .7], extend: .7 });
  const OUT = on(SL, { lean: -.3, twist: .2 }, { toward: [1, .02, .06], extend: .99, blade: [.42, -.91, 0], via: 'side' }, { toward: [-.5, -.75, .45], extend: .75 });
  const TOP = on(UP, { lean: .1 }, { toward: [.38, 1, -.05], extend: .9, blade: [.83, .56, 0], via: 'side' }, { toward: [-1, .05, .15], extend: 1 });
  const COCKED = on(UP, { lean: -.08, headPitch: .08 }, { toward: [.38, 1, -.05], extend: .9, blade: [-.26, .97, 0], via: 'side' }, { toward: [-1, .2, .12], extend: 1 });
  const SUNK = on(UP, { lean: -.1 }, { toward: [.55, .85, -.05], extend: .8, blade: [-.34, .94, 0], via: 'side' }, { toward: [-1, .35, .1], extend: .99 });
  const OUT2 = on(UP, { lean: .16, twist: -.3, headPitch: -.2 }, { toward: [1, -.12, .15], extend: .985, blade: [.7, .7, 0], via: 'side' }, { toward: [-.3, -.6, .75], extend: .8 });
  const DOWN = on(SL, { lean: -.2 }, { toward: [-.1, -.6, .8], extend: .74, blade: [.5, .78, .38] }, null, { twoHand: 1 });
  const CROUCH = on(SL, { lean: 0, hips: [0, .02, .1], headPitch: .1 }, { toward: [-.14, -.62, .78], extend: .76, blade: [-.2, .8, .56] }, null, { twoHand: 1 });
  const idleStand = A.idle(3, { base: STAND, kinds: ['glance'], energy: .5, alive: 1.3, arms: .3, carry: 'R' });
  const s1 = script(balin, T1, AT.duel, 2, S.BLOW_LEAD)
    .key(0, idleStand).key(40, idleStand).key(43, DIP, 'slow').key(45, OUT, 'in').key(49, TOP, 'out').key(54, COCKED, 'even').key(58, SUNK, 'even')
    .key(61, OUT2, 'smooth').key(63, DOWN, 'in').key(67, CROUCH, 'out').key(72, add(CROUCH, { hips: [0, 0, .02], lean: .04 }), 'out').key(84, liveA, 'smooth').key(108, liveA);
  const mark1 = S.markPath([{ f: 0, x: SW.x, z: SW.z, yaw: PI }, { f: 72, x: SW.x, z: SW.z, yaw: PI }, { f: 88, x: SW.x + .35, z: SW.z - .1, yaw: PI * 1.5 }, { f: 108, x: SW.x + 1.5, z: SW.z - .3, yaw: PI * 1.5 }], { t0: T1 });
  const swinger = s1.perf(mark1);
  const T_FIST = f1(49), T_COCKED = f1(54), T_HANDS = f1(63);
  function swing(t) { raider.visible = false; balin.visible = true; play(balin, swinger(t), t); }

  // ================================================================ Act II: the duel (round the origin; the fight line is +x)
  // A, the clash run (HS 1:03.400-1:04.000: three contacts in half a second, each cut out of the last parry): his diagonal on
  //    Balin's upright blade; Balin's level cut on his low blade; his backhand on Balin's hanging blade.
  // B, P1 (HR 1:57.200-.967): his overhead on Balin's blade held level over his head, the knees giving; a bind of 9 frames;
  //    Balin throws it off (his blade goes low: 1:57.667); he cuts up out of there; Balin has stepped back a pace and it passes in front of him.
  // And the test's one thrust (HR 2:18.067): Balin's lunge, swept up and past by a rising blade.
  const T2 = AT.duel, f2 = n => T2 + n * F;
  const FA1 = 92, FA2 = 99, FA3 = 106, FB1 = 133, FOFF = 144, FB2 = 153, FTH = 167; // the three clashes; the overhead; thrown off; the diagonal he steps back from; the thrust
  const ring = [polar(0, 2.35, -.55), polar(40, 2.0, -.28), polar(76, 1.75, 0)];
  const cA = { level: KA2.cut('level', { tall: .5 }), levelHigh: KA2.cut('level', { tall: .78 }) }, cB = { diagonal: KB.cuts.diagonal, backhand: KB.cut('backhand', { tall: .6 }), overhead: KB.cut('overhead', { tall: .9, step: .3 }), rising: KB.cuts.rising };
  const thrustUp = S.armed(balin, KA2.blows.thrust.hit, { toward: [.06, .5, 1], extend: 1, blade: 'arm' }); // his point carried up and past by the rising blade
  const stage2 = prev => {
    const pA = (f, p) => (prev ? prev.A(f2(f)) : p), pB = (f, p) => (prev ? prev.B(f2(f)) : p), L = { ground: GY, show: place };
    const A1 = { x: -1.75, z: 0 };
    // A1: his diagonal, Balin's upright blade (Balin stays; he steps in to it)
    const st1 = stood('II diagonal on the upright blade', S.standCut(raider, cB.diagonal, balin, { on: 'blade', parry: 'upright', pose: pB(FA1, cB.diagonal.hit), mark: A1, line: [-1, 0], at: f2(FA1), ...L }));
    // A2: Balin's level cut at the hip, his low blade (he stays)
    const st2 = stood('II level cut on the low blade', S.standCut(balin, cA.level, raider, { on: 'blade', parry: 'low', pose: pA(FA2, cA.level.hit), mark: st1.attacker, line: [1, 0], at: f2(FA2), ...L }));
    // A3: his backhand at the chest, Balin's hanging blade (Balin stays)
    const st3 = stood('II backhand on the hanging blade', S.standCut(raider, cB.backhand, balin, { on: 'blade', parry: 'hanging', pose: pB(FA3, cB.backhand.hit), mark: st2.attacker, line: [-1, 0], at: f2(FA3), ...L }));
    // B1: apart, then his overhead on the high blade (Balin stays at A4)
    const A4 = { x: st2.attacker.x - .55, z: 0 }, st4 = stood('II overhead on the high blade', S.standCut(raider, cB.overhead, balin, { on: 'blade', parry: 'high', parryAlong: .32, pose: pB(FB1, cB.overhead.hit), mark: A4, line: [-1, 0], at: f2(FB1), ...L }));
    // B2: his diagonal at the place where Balin stood (stood for a body), and Balin a pace back out of it
    const st5 = stood('II rising cut he steps back from', S.standCut(raider, cB.rising, balin, { on: 'body', taking: KA2.guard, mark: A4, line: [-1, 0], at: f2(FB2), ...L }));
    const dg = A.dodge(balin, { kind: 'step', base: KA2.out.throwOff, then: false }), A5 = { x: A4.x - dg.mark.at(-1).back, z: 0 };
    const R5 = { ...st5.attacker, x: st5.attacker.x + .28 }; // (28 cm further off than the stand that lands: seen from the side, a blade that passes 8 cm from a head is on it)
    // the thrust: Balin lunges from there; his rising blade meets it at 0.6 of its length, 0.7 m ahead of his mark, so the point is still short of his chest
    const st6 = stood('II thrust swept up', S.standCut(balin, KA2.blows.thrust.hit, raider, { on: 'blade', parry: 'rising', pose: pA(FTH, KA2.blows.thrust.hit), span: [.5, .7], gap: .92, mark: R5, line: [1, 0], at: f2(FTH), ...L }));
    const R1 = st1.attacker, R3 = st3.attacker, R4 = st4.attacker, A2 = st2.attacker, A6 = st6.attacker;
    const TT = (m, st) => ({ ...m, turn: st.target.turn });
    const [mA2, mB2] = facingMarks(
      [...ring.map(p => p.a), mk(FA1 - 4, A1), mk(FA1, TT(A1, st1)), ...inAt(FA2, A2), mk(FA3, TT(A2, st3)), mk(FA3 + 3, TT(A2, st3)), mk(FA3 + 14, A4, { ease: 'smooth' }), mk(FB1, TT(A4, st4)), mk(FB1 + 9, TT(A4, st4)), mk(FB2 + dg.start, A4), mk(FB2 + dg.set, A5, { ease: 'out' }), mk(FTH - 8, A5), ...inAt(FTH, A6), mk(FTH + 6, A6), { f: 198, x: A6.x - .35, z: .1 }],
      [...ring.map(p => p.b), mk(FA1 - 9, { x: R1.x + .6, z: R1.z }), ...inAt(FA1, R1), mk(FA2, TT(R1, st2)), ...inAt(FA3, R3), mk(FA3 + 3, R3), mk(FA3 + 14, { x: R4.x + .75, z: 0 }, { ease: 'smooth' }), mk(FB1 - 9, { x: R4.x + .7, z: 0 }), ...inAt(FB1, R4), mk(FOFF + 2, R4), ...inAt(FB2, R5), mk(FTH, TT(R5, st6)), mk(FTH + 8, { x: R5.x + .25, z: R5.z }), { f: 198, x: R5.x + .5, z: -.1 }], T2);
    // the parries, each solved onto the blade it meets; under a blow the knees give (20-40 degrees) and come back
    const up1 = st1.taking, lowB = st2.taking, hang = st3.taking, high = st4.taking, rise = st6.taking, given = (p, k = .07) => add(p, { hips: [0, -.04, k], lean: -.15, spine: -.08, headPitch: .1 }); // (under a blow on his guard: the knees give 20-40 degrees and the trunk goes back)
    const sA = script(balin, T2, AT.shield, 3).key(0, liveA).key(FA1 - 5, liveA).key(FA1 - 1, up1, 'out', 'upright parry').key(FA1, up1).key(FA1 + 2, given(up1, .04), 'out')
      .cut(cA.level, FA2, { from: given(up1, .04), then: cA.level.hit, stopped: true, hold: 1, settle: 0, wind: 1 })
      .key(FA3 - 1, hang, 'out', 'hanging parry').key(FA3, hang).key(FA3 + 2, given(hang), 'out').key(FA3 + 13, KA2.guard, 'smooth').key(FB1 - 6, KA2.guard)
      .key(FB1 - 1, high, 'out', 'high parry').key(FB1, high).key(FB1 + 3, given(high, .12), 'out', 'the knees give').key(FB1 + 9, given(high, .05), 'smooth', 'pressing back')
      .key(FOFF, S.armed(balin, KA2.out.throwOff, { toward: [-.5, .45, .5], extend: .82, blade: [-.68, .72, -.14] }), 'in', 'thrown off').keys(dg.keys.slice(1), FB2)
      .blow(KA2.blows.thrust, FTH, { from: dg.pose, then: thrustUp, hold: 1, frames: { wind: 4, settle: 3 } })
      .key(FTH + 12, add(KA2.guard, { hips: [0, -.05, .03], lean: -.04 }), 'smooth').key(200, liveA, 'smooth');
    const afterDiag = cB.rising.through, offB = add(KB.out.thrown, { headPitch: .05 });
    const sB = script(raider, T2, AT.shield, 4).key(0, liveB)
      .cut(cB.diagonal, FA1, { from: liveB, then: cB.diagonal.hit, stopped: true, hold: 1, settle: 0, wind: 4 })
      .key(FA2 - 1, lowB, 'out', 'low parry').key(FA2, lowB).key(FA2 + 2, given(lowB, .05), 'out')
      .cut(cB.backhand, FA3, { from: given(lowB, .05), then: add(cB.backhand.hit, { lean: .04 }), stopped: true, hold: 3, settle: 0, wind: 1 })
      .key(FA3 + 13, KB.guard, 'smooth')
      .cut(cB.overhead, FB1, { from: KB.guard, then: add(cB.overhead.hit, { lean: .05, hips: [0, .01, .03] }), stopped: true, hold: 9, settle: 0, wind: 5, top: 2 })
      .key(FOFF, offB, 'out', 'his blade thrown off')
      .cut(cB.rising, FB2, { from: offB, then: afterDiag, hold: 4, settle: 0, wind: 4 })
      .key(FTH - 6, { ...rise, ['arm' + RH]: KB.low['arm' + RH], ['elbow' + RH]: KB.low['elbow' + RH], ['wrist' + RH]: KB.low['wrist' + RH] }, 'smooth', 'his blade low again').key(FTH - 1, rise, 'in', 'rising parry').key(FTH, rise).key(FTH + 3, KB.high, 'out', 'carried up and past').key(FTH + 14, KB.guard, 'smooth').key(200, liveB, 'smooth');
    const duelA = sA.perf(mA2), duelB = sB.perf(mB2);
    return { mA2, mB2, duelA, duelB, A: duelA, B: duelB, dg };
  };
  const { mA2, mB2, duelA, duelB } = settle(stage2);
  function duel(t) { balin.visible = raider.visible = true; play(balin, duelA(t), t); play(raider, duelB(t), t); }
  blow({ at: f2(FA1), scene: 'duel', by: raider, to: balin, kind: 'cut', plane: 'diagonal', on: 'blade', parry: 'upright', name: 'his diagonal on the upright blade', stopped: true, weight: 2, dir: [-1, 0, 0] });
  blow({ at: f2(FA2), scene: 'duel', by: balin, to: raider, kind: 'cut', plane: 'level', on: 'blade', parry: 'low', name: 'the level cut on his low blade', stopped: true, weight: 2 });
  blow({ at: f2(FA3), scene: 'duel', by: raider, to: balin, kind: 'cut', plane: 'backhand', on: 'blade', parry: 'hanging', name: 'his backhand on the hanging blade', stopped: true, weight: 2, dir: [-1, 0, 0] });
  blow({ at: f2(FB1), scene: 'duel', by: raider, to: balin, kind: 'cut', plane: 'overhead', on: 'blade', parry: 'high', bind: 9, out: 'thrown off', name: 'his overhead on the high blade', stopped: true, weight: 3, dir: [-1, -.4, 0] });
  blow({ at: f2(FB2), scene: 'duel', by: raider, to: balin, kind: 'cut', plane: 'rising', on: 'air', dodge: { who: balin, kind: 'step' }, name: 'his rising cut, stepped back from', unfelt: true, weight: 1, dir: [-1, 0, 0] });
  blow({ at: f2(FTH), scene: 'duel', by: balin, to: raider, kind: 'thrust', on: 'blade', parry: 'rising', name: 'the thrust swept up', stopped: true, weight: 1 });

  // ================================================================ Act III: sword and shield (Balin's board on his left arm)
  // P5 with the board for the haft (HR 2:06.267-2:08.367): his diagonal laid across the board's face; Balin's level cut at
  // the neck, which he arches back from; his sweep at the legs, on the board dropped to it; then what MOVES a man: the board
  // in his chest drives him a metre, and a kick throws him.
  const T3 = AT.shield, f3 = n => T3 + n * F;
  const FC = 44, FL = 64, FS = 78, FBASH = 94, FK = 108; // his cut across the board; Balin's level cut (leant out of); his low sweep on the board; the bash; the kick
  const braced = A.idle(11, { base: KA.takes.braced, kinds: ['shiftFoot'], energy: .5, alive: 1.4, arms: .3, carry: { L: 'board', R: 'rest' } });
  const pressedA = A.blendPose(KA.takes.braced, KA.takes.crushed, .4);
  const c3 = { across: KB.cut('diagonal', { close: true, tall: .64, across: 3 }), sweep: KB.cut('level', { close: true, tall: .3, level: 'deep', across: 3 }), neck: KA.cut('level', { tall: .8 }) };
  const kickA = A.kick(balin, { side: 'R', tall: .5 }), kickKeys = kickA.keys.slice(1, -1).map(k => ({ ...k, pose: (({ y, airborne, ...q }) => ({ ...q, crouch: -.02, armR: KA.guard.armR, elbowR: KA.guard.elbowR, wristR: KA.guard.wristR }))(k.pose) })); // (a standing kick: the mark's own height)
  const KICK = { kind: 'kick', on: 'body', weight: 3 }, PUSH = .35, A_C = { x: -1.6, z: 0 };
  const stage3 = prev => {
    const pA = (f, p) => (prev ? prev.A(f3(f)) : p), pB = (f, p) => (prev ? prev.B(f3(f)) : p), L = { ground: GY, show: place };
    // (1) his close diagonal: the middle of the blade 1.5 cm into the board's outer face; Balin is driven back 0.35 m
    const stC = stood('III diagonal across the board', S.standCut(raider, c3.across, balin, { on: 'board', pose: pB(FC, c3.across.hit), taking: pA(FC, KA.takes.braced), mark: A_C, line: [-1, 0], at: f3(FC), ...L }));
    const B_C = stC.attacker, A_D = { x: A_C.x - PUSH, z: 0 }, TT = (m, st) => ({ ...m, turn: st.target.turn });
    // (2) Balin's level cut at the neck, stood for his body as he stands: he leans back out of it
    const B_L = { x: B_C.x + .45, z: B_C.z }, stL = stood('III level cut he leans out of', S.standCut(balin, c3.neck, raider, { on: 'body', parts: ['head', 'chest'], taking: KB.high, mark: B_L, line: [1, 0], at: f3(FL), ...L }));
    const A_L = stL.attacker, lean = A.dodge(raider, { kind: 'lean', base: KB.high, then: false });
    // (3) his low sweep laid across the board dropped to it; Balin stays
    const stS = stood('III sweep across the low board', S.standCut(raider, c3.sweep, balin, { on: 'board', pose: pB(FS, c3.sweep.hit), taking: pA(FS, KA.out.boardLow), mark: A_L, line: [-1, 0], at: f3(FS), ...L }));
    const B_S = stS.attacker;
    // (4) the bash: the board's face reaches him on the contact frame; he is driven a metre
    const B_B = { x: B_S.x + .45, z: B_S.z }, stB = stood('III bash', S.standFor(balin, pA(FBASH, KA.blows.bash.hit), raider, { taking: pB(FBASH, KB.drawn), with: 'board', bite: -.005, stay: 'target', mark: B_B, aim: false, ...L, at: f3(FBASH) }));
    const A_B = stB.attacker, B_D = { x: B_B.x + 1.0, z: B_B.z };
    // (5) the kick: Balin's sole on his chest (cineActing.kick says how far ahead of the mark the sole is)
    const A_K = { x: B_D.x - .14 - kickA.sole.ahead, z: B_D.z - kickA.sole.side }, S_K = { x: A_K.x - .19 * HA - act3Back, z: A_K.z + .13 * HA }; // (act3Back, opt-in (2026-12-16, the scout's INTO in the skill tests): he gathers for the kick that much further back, and comes in onto it: from the default place, stepping in while the bashed man is still doubled over, the board he holds up before him went 11-25 cm into his chest and head 2-5 frames before the kick) (S_K: where he stands in his guard with his left foot under the place he kicks from: his weight goes onto it)
    const [mA3, mB3] = facingMarks(
      [{ f: 0, x: -1.7 * Math.cos(.22), z: -1.7 * Math.sin(.22) }, mk(30, A_C), mk(FC, TT(A_C, stC)), mk(FC + 8, A_D, { ease: 'out' }), mk(FL - 9, A_L, { ease: 'smooth' }), mk(FL, A_L), mk(FS, TT(A_L, stS)), mk(FS + 4, A_L), mk(FBASH - 6, A_L), mk(FBASH, A_B, { ease: 'in' }), mk(FBASH + 4, A_B), mk(FK - 5, S_K, { ease: 'smooth' }), mk(FK - 1, A_K, { ease: 'smooth' }), mk(FK + 5, A_K), mk(FK + 9, S_K, { ease: 'smooth' }), { f: 150, x: S_K.x - .1, z: S_K.z }],
      [{ f: 0, x: (B_C.x + .7) * Math.cos(.22), z: (B_C.x + .7) * Math.sin(.22) }, mk(30, { x: B_C.x + .6, z: B_C.z }), mk(FC - 9, { x: B_C.x + .6, z: B_C.z }), ...inAt(FC, B_C), mk(FC + 2, B_C), mk(FC + 8, B_L, { ease: 'out' }), mk(FL + lean.start, B_L), mk(FL + lean.set, { x: B_L.x + lean.mark.at(-1).back, z: B_L.z }, { ease: 'out' }), mk(FS - 9, { x: B_L.x + .1, z: B_L.z }), ...inAt(FS, B_S), mk(FS + 2, B_S), mk(FS + 8, B_B, { ease: 'out' }), mk(FBASH, B_B), mk(FBASH + 8, B_D, { ease: 'out' }), { f: 150, x: B_D.x, z: B_D.z }], T3);
    const lowBoard = { ...KA.out.boardLow, armR: KA.guard.armR, elbowR: KA.guard.elbowR, wristR: KA.guard.wristR }; // (his own sword at his guard: held low in front it lay over the board and the blade on it)
    const sA = script(balin, T3, AT.oneShot, 5).key(0, braced).key(FC - 3, braced).key(FC, add(KA.takes.braced, { lean: -.05 }), 'in').key(FC + 2, pressedA, 'out', 'felt').key(FC + 8, add(pressedA, { lean: .04 }), 'out')
      .key(FL - 8, KA.guard, 'smooth', 'to his guard').cut(c3.neck, FL, { from: KA.guard, then: c3.neck.through, hold: 4, settle: 0, wind: 4 })
      .key(FS - 1, lowBoard, 'out', 'board low').key(FS, lowBoard).key(FS + 2, add(lowBoard, { lean: -.1, spine: -.06, hips: [0, -.04, .04] }), 'out').key(FS + 7, KA.takes.braced, 'smooth')
      .blow(KA.blows.bash, FBASH, { from: KA.takes.braced, then: KA.takes.braced, hold: 4, frames: { settle: 5 } })
      .key(FK - 3, { ...KA.takes.braced, hips: [0, .02, .05], lean: .06, spine: .02 }, 'smooth', 'up onto his left foot')
      .keys(kickKeys, FK).key(FK + 9, braced, 'smooth').key(150, braced);
    // the raider: nothing of his moves before a blow reaches him (his last still key is ON the contact frame)
    const lowAgain = add(KB.guard, { lean: .14, hips: [0, 0, .16] }), leanKeys = lean.keys.slice(1), setB = add(KB.drawn, { lean: -.02 });
    const sB = script(raider, T3, AT.oneShot, 6).key(0, liveB)
      .cut(c3.across, FC, { from: liveB, then: KB.high, rebound: true, hold: 2, settle: 5, wind: 4, top: 2 })
      .key(FL + lean.start, KB.high).keys(leanKeys, FL)
      .cut(c3.sweep, FS, { from: lean.pose, then: lowAgain, rebound: true, hold: 2, settle: 5, wind: 3, top: 2 })
      .key(FBASH - 4, setB, 'smooth').key(FBASH + 1, setB)
      .key(FBASH + 3, KB.takes.bash, 'out', 'bashed').key(FBASH + 8, add(KB.takes.bash, { lean: .1, headPitch: -.4 }), 'out').key(FK, add(KB.guard, { lean: -.06, hips: [0, -.03, 0] }), 'smooth').key(150, KB.guard);
    const shieldA = sA.perf(mA3), shieldB0 = sB.perf(mB3);
    return { mA3, mB3, shieldA, shieldB0, A: shieldA, B: shieldB0, B_D, A_K, A_D, B_B };
  };
  const { mA3, mB3, shieldA, shieldB0, B_D, A_D, B_B } = settle(stage3);
  // kicked: thrown 2.6 m (1.2 of his height: the references' kick throws about 2), in the air 6 frames after the contact, down on his back; no blade reached him: he comes again in Act IV
  const kicked = S.throwDown(raider, KICK, { at: f3(FK), from: [B_D.x, B_D.z], dir: [1, 0], dist: 2.6, apex: .4, slide: .5, ground: GY, yaw: WEST, from0: shieldB0(f3(FK)) });
  const flung = (() => { const p = S.grip(raider, { ...KB.guard, ['arm' + RH]: [.25, -1.4 * RS], ['elbow' + RH]: .08 }, { side: RH, blade: 'arm' }); return { arm: p['arm' + RH], elbow: p['elbow' + RH], wrist: p['wrist' + RH] ?? [0, 0, 0] }; })();
  const mix3 = (a, b, k) => (a ?? [0, 0, 0]).map((x, i) => lerp(x ?? 0, b[i] ?? 0, k));
  const armOut = (p, k) => (k <= 0 ? p : { ...p, ['arm' + RH]: mix3(p['arm' + RH], flung.arm, k).slice(0, 2), ['elbow' + RH]: lerp(p['elbow' + RH] ?? 0, flung.elbow, k), ['wrist' + RH]: mix3(p['wrist' + RH], flung.wrist, k) });
  const shieldB = t => (t <= f3(FK) ? shieldB0(t) : armOut(kicked(t), smooth(f3(FK), f3(FK + 4), t)));
  function shield(t) { balin.visible = raider.visible = true; play(balin, shieldA(t), t, t > f3(FC) && t < f3(FC + 9) ? { skid: true } : undefined); const p = shieldB(t); play(raider, p, t, p.lie ? { lie: p.lie } : undefined); raider.userData.airborne = !!p.airborne; }
  blow({ at: f3(FC), scene: 'shield', by: raider, to: balin, kind: 'cut', plane: 'diagonal', close: true, on: 'board', name: 'his diagonal across the board', stopped: true, weight: 2, dir: [-1, 0, 0] });
  blow({ at: f3(FL), scene: 'shield', by: balin, to: raider, kind: 'cut', plane: 'level', on: 'air', dodge: { who: raider, kind: 'lean' }, name: 'the level cut he leans out of', unfelt: true, weight: 1 });
  blow({ at: f3(FS), scene: 'shield', by: raider, to: balin, kind: 'cut', plane: 'low', close: true, on: 'board', name: 'his sweep across the low board', stopped: true, weight: 2, dir: [-1, 0, 0] });
  blow({ at: f3(FBASH), scene: 'shield', by: balin, to: raider, kind: 'bash', on: 'body', name: 'the bash', weight: 2, drives: 1.0 });
  blow({ at: f3(FK), scene: 'shield', by: balin, to: raider, kind: 'kick', on: 'body', name: 'the kick', weight: 3, throws: 2.6 });
  events.push({ t: f3(FC + 1), kind: 'skid', at: [A_D.x + .25, GY, 0], dir: [-1, 0], strength: .7, n: 8, low: .3, back: .3, size: .5 }, { t: f3(FBASH + 2), kind: 'skid', at: [B_B.x + .3, GY, 0], dir: [1, 0], strength: .6, n: 6, low: .3, back: .3, size: .45 });
  for (const e of kicked.events) events.push({ ...e, n: e.kind === 'land' ? 14 : 5, low: .35, size: .55 });

  // ================================================================ Act IV: one shot through the blow (he runs in from +x, leaps over the guard)
  // PI shots 18-19 for the run, the leap, the skid and the rise that turns; the blow is HR 2:17.200-.700 and 2:03.867-2:04.200:
  // an overhead from the rise onto the board turned up to it, the MIDDLE of the blade on its face; a heavy blow on a guard
  // knocks the bearer onto his back where he stood (7 frames), the board broken; he was not cut, and he gets up.
  const T4 = AT.oneShot, X_TK = 2.9, X_LAND = -2.5, T_TK = T4 + 38 * F, T_LAND = T_TK + 16 * F, T_BLOW = T_LAND + 31 * F, T_BREAK = T_BLOW + 2 * F;
  const runIn = route([[T4 - .2, 9.4, .3], [T_TK, X_TK, 0]], { leg: raider, accel: .25 });
  // (his landing and skid with the blade laid back level: round 02's hung its point 25-43 cm under the ground)
  const levelled = p => S.grip(raider, p, { side: RH, blade: [-.45 * RS, .3, -.84], flat: [RS, 0, 0] });
  const leaper = A.leap(raider, { at: T_TK, from: [X_TK, 0], to: [X_LAND, 0], air: 16, apexH: .58, pre: 5, ground: GY, airPose: levelled(A.POSES.leapTuck), pitch: [.3, -.1, .15],
    yaw0: WEST, yaw1: EAST, slide: 8, rise: 9, crouch: levelled(KB.P.crouchLand), low: levelled(KB.P.slideLow), into: KB.upright, hand: RF, pivot: RH });
  const fb = n => Math.round((T_BLOW - T4) / F) + n, fk = n => Math.round((T_TK - T4) / F) + n, END4 = Math.round((AT.down - T4) / F);
  const posAfter = leaper(leaper.end - 1e-4), X_STRIKE = posAfter.x, great = KB.cut('overhead', { tall: .9, step: .3 });
  const sB4 = script(raider, T4, AT.down, 7).key(fb(-14), KB.upright).cut(great, fb(0), { from: KB.upright, then: KB.guard, rebound: true, hold: 2, settle: 6, wind: 5, top: 3 }).key(END4, liveB);
  const under = add(KA.takes.crushed, { lean: .1, headPitch: -.2 });
  const boardUp = (() => { place(raider, great.hit, { x: 0, z: 0, yaw: EAST }); raider.updateMatrixWorld(true); const e = Math.asin(clamp(S.heldDir(raider, RH).y, -.9, .9)); // (the slope his blade has on the contact frame)
    return S.aimBoard(balin, add(KA.P.shieldHigh, { hips: [0, -.02, .06] }), { normal: [0, Math.cos(e), Math.sin(e)], up: [0, Math.sin(e), -Math.cos(e)] }); })();
  const sA4 = script(balin, T4, AT.down, 8).key(0, braced).key(fk(-6), braced).key(fk(4), under, 'in', 'under the leap').key(fk(12), under).key(fk(24), braced, 'smooth')
    .key(fb(-8), braced).key(fb(-2), boardUp, 'smooth', 'board up').key(fb(0), add(boardUp, { hips: [0, 0, .02] }), 'even').key(END4, boardUp);
  const stage4 = prev => {
    const pA = t => (prev ? prev.A(t) : boardUp), pB = t => (prev ? prev.B(t) : great.hit);
    const stG = stood('IV overhead on the board', S.standCut(raider, great, balin, { on: 'board', pose: pB(T_BLOW), taking: pA(T_BLOW), stay: 'attacker', mark: { x: X_STRIKE, z: posAfter.z }, line: [1, 0], ground: GY, show: place, at: T_BLOW }));
    const BX = stG.target.x, BZ = stG.target.z, yA = stG.target.yaw, yB = stG.attacker.yaw;
    const mB4 = S.markPath([{ t: leaper.end, x: X_STRIKE, z: posAfter.z, yaw: EAST }, { t: T_BLOW - 8 * F, x: X_STRIKE, z: posAfter.z, yaw: yB }, { t: T_BLOW + 3 * F, x: X_STRIKE, z: posAfter.z, yaw: yB }, { t: T_BLOW + 10 * F, x: X_STRIKE - .5, z: posAfter.z, yaw: yB, ease: 'out' }, { t: AT.down, x: X_STRIKE - .4, z: posAfter.z, yaw: yB }]);
    const mA4 = S.markPath([{ t: T4, x: 0, z: 0, yaw: EAST }, { t: T_TK - 4 * F, x: 0, z: 0, yaw: EAST }, { t: T_TK + 5 * F, x: -.1, z: .5, yaw: EAST, ease: 'out' }, { t: T_TK + 12 * F, x: -.1, z: .5, yaw: EAST }, { t: T_LAND + act4Arrive * F, x: BX, z: BZ, yaw: yA, ease: 'smooth' }, { t: AT.down, x: BX, z: BZ, yaw: yA }]);
    const striker4 = sB4.perf(mB4), bearer0 = sA4.perf(mA4);
    return { BX, BZ, mA4, mB4, striker4, bearer0, A: bearer0, B: striker4 };
  };
  const { BX, BZ, mA4, mB4, striker4, bearer0 } = settle(stage4);
  const HEAVY = { kind: 'cut', on: 'board', weight: 3 };
  if (S.whatBlowDoes(HEAVY).take !== 'guard') throw new Error('swordFightMoves: a heavy blow on a board should knock its bearer over');
  const overA = A.collapse(balin, { at: T_BLOW, kind: 'guard', from: bearer0(T_BLOW), mark: mA4(T_BLOW), dir: [1, 0], ground: GY, rise: { after: 8, knees: 6, feet: 7, into: liveA } });
  const bearer4 = t => (t <= T_BLOW ? bearer0(t) : overA(t));
  const raiderAt4 = t => { if (t < T_TK) return runIn(t); if (t >= leaper.end) return mB4(t); const p = leaper.place(t), k = smooth(leaper.end - 9 * F, leaper.end - 2 * F, t); return k > 0 ? { ...p, x: lerp(p.x, posAfter.x, k), z: lerp(p.z, posAfter.z, k) } : p; };
  const balinAt4 = t => (t <= T_BLOW ? mA4(t) : { ...mA4(T_BLOW), ...overA.place(t) });
  function oneShot(t) {
    balin.visible = raider.visible = true;
    const pa = bearer4(t); play(balin, pa, t, pa.lie ? { lie: pa.lie } : undefined);
    if (t < T_TK - 5 * F) { const w = runIn(t); { const run = A.runStyle(w, { carry: 'weapon' }); pose(raider, w, t, RH === 'L' ? A.mirrorPose(run) : run); } raider.userData.airborne = false; }
    else if (t < leaper.end) { const r = A.resolve(raider, { ...runIn(Math.min(t, T_TK)), y: GY }, leaper(t)); pose(raider, r, t, r.q); }
    else play(raider, striker4(t), t);
  }
  blow({ at: T_BLOW, scene: 'oneShot', by: raider, to: balin, kind: 'cut', plane: 'overhead', on: 'board', name: 'the blow that breaks the board', stopped: true, weight: 3, knocks: 'over where he stands' });
  for (const e of leaper.events) events.push({ ...e, strength: e.strength * .9, n: e.kind === 'land' ? 14 : 5, low: .35, back: .3, size: .55 });
  for (const e of overA.events) events.push({ ...e, n: 12, low: .35, size: .55 });
  const boardAt = [BX - .45, GY + 1.6, BZ];
  events.push({ t: T_BREAK, kind: 'break', at: boardAt, dir: [1, 0], strength: 1 });

  // ================================================================ Act V: the end
  // P11 (HS 1:08.400-1:10.700): his cut at the head; Balin is under it (head to 0.6 of standing in 2 frames) and holds the
  // low wind-up 5 frames; then the level cut across the chest, close, the trunk turning, on through to the far side. It is
  // played in slow motion (15 frames at a fifth), and the man it reaches, a regular soldier, folds where he stands: his
  // sword out of his hand 4 frames after the blow, flat 14 after (HR 2:00.000-.567). Nobody is thrown.
  const T5 = AT.down, f5 = n => T5 + n * F;
  const FH = 64, FCUT = 72; // his head cut that Balin ducks; the cut across his chest
  const arc5 = [polar(0, 1.9, .5), polar(34, 1.75, .12), polar(52, 1.7, 0)];
  const B5 = { x: 1.0, z: 0 }, c5 = { head: KB.cut('level', { tall: .86 }) };
  { // (his chest at the end of his own missed cut is lower than a standing man's: the cut is made at ITS height)
    place(raider, c5.head.through, { ...B5, yaw: WEST }); raider.updateMatrixWorld(true); const y = raider.chest.localToWorld(v(0, .38, 0)).y - GY;
    c5.chest = KA2.cut('level', { tall: +(y / HA).toFixed(2) }); // (a LONG level cut at his chest's height: its blade is broadside to a lens on the fight's side; laid across in passing, no lens saw it)
  }
  const duck = A.dodge(balin, { kind: 'duck', base: KA2.guard, then: false });
  const stage5 = prev => {
    const pA = (f, p) => (prev ? prev.A(f5(f)) : p), pB = (f, p) => (prev ? prev.B(f5(f)) : p), L = { ground: GY, show: place };
    // the last cut first: Balin is stood for the middle of his blade to lie 5 cm into the raider's chest, the raider as he is at the end of his own missed cut
    const stCut = stood('V cut across the chest', S.standCut(balin, c5.chest, raider, { on: 'body', pose: pA(FCUT, c5.chest.hit), taking: pB(FCUT, c5.head.through), mark: B5, line: [1, 0], at: f5(FCUT), ...L }));
    const A_CUT = stCut.attacker, A_DUCK = { x: A_CUT.x - .34, z: A_CUT.z };
    // his head cut, stood for Balin's head as he stands there (Balin stays; he steps in): it meets the air
    const stH = stood('V head cut he ducks', S.standCut(raider, c5.head, balin, { on: 'body', parts: ['head'], taking: KA2.guard, mark: A_DUCK, line: [-1, 0], at: f5(FH), ...L }));
    const B_H = stH.attacker;
    const [mA5f, mB5] = facingMarks(
      [...arc5.map(p => p.a), mk(FH - 6, A_DUCK), mk(FCUT - 3, A_DUCK), mk(FCUT, A_CUT, { ease: 'in' }), mk(220, A_CUT)],
      [...arc5.filter(p => !act5Step || p.b.f < 52).map(p => p.b), mk(FH - 9, { x: B_H.x + .5, z: B_H.z }), ...inAt(FH, B_H), mk(FCUT - 2, B5, { ease: 'smooth' }), { f: 200, ...B5 }], T5);
    const carried = add(KA2.guard, { lean: .2, hips: [0, .05, .05] }); // (carried on past him, the sword coming back to his guard: straight down to a low guard its point went through the ground)
    const heldLow = add(duck.pose, { hips: [0, 0, .02], twist: -.08 }); // (the duck IS the wind-up: HS 1:09.167-.333, held 5 frames)
    const sA = script(balin, T5, AT.end, 9).key(0, liveA).key(FH + duck.start, KA2.guard, 'smooth').keys(duck.keys.slice(1), FH).key(FCUT - 4, heldLow, 'smooth', 'held low')
      .cut({ ...c5.chest, wind: heldLow }, FCUT, { from: heldLow, then: carried, hold: 2, settle: 7, wind: 1 })
      .key(FCUT + 27, KA2.guard, 'smooth', 'he stops').key(FCUT + 60, live(KA2, 12, KA2.low)).key(FCUT + 84, live(KA2, 13, KA2.low), 'smooth').key(220, live(KA2, 13, KA2.low));
    const sB = script(raider, T5, AT.end, 10).key(0, liveB).cut(c5.head, FH, { from: liveB, then: c5.head.through, hold: 8, settle: 0, wind: 4 }).key(FCUT + 6, c5.head.through);
    // ... and on past him: 7 frames to a place beyond and beside where he stood; later he turns, his face to the lens, to look at the man on the ground
    const yawCut = mA5f(f5(FCUT)).yaw, PASS = { x: B5.x + .2, z: B5.z - 1.1 }, yawBack = (y => y - 2 * PI * Math.round((y - (yawCut + .3)) / (2 * PI)))(S.facing(B5.x + .9 - PASS.x, B5.z + .1 - PASS.z)); // (the short way round from where he faces) // (past him on the far side: he folds toward the lens)
    const after = S.markPath([{ t: f5(FCUT), x: A_CUT.x, z: A_CUT.z, yaw: yawCut }, { t: f5(FCUT + 2), x: A_CUT.x, z: A_CUT.z, yaw: yawCut }, { t: f5(FCUT + 24), x: PASS.x, z: PASS.z, yaw: yawCut + .3, ease: 'smooth' }, { t: f5(FCUT + 40), x: PASS.x + .05, z: PASS.z, yaw: yawCut + .3 }, { t: f5(FCUT + 66), x: PASS.x, z: PASS.z + .1, yaw: yawBack, ease: 'smooth' }, { t: f5(220), x: PASS.x - .05, z: PASS.z + .15, yaw: yawBack }]);
    const mA5 = t => (t <= f5(FCUT) ? mA5f(t) : after(t));
    const winner = sA.perf(mA5), loser0 = sB.perf(mB5);
    return { mA5, mB5, winner, loser0, A: winner, B: loser0, A_CUT };
  };
  const { mA5: mA5u, mB5: mB5u, winner: winnerU, loser0: loser0U } = settle(stage5);
  const TURN5 = p => p; // (the act is not turned round)
  const mA5 = t => TURN5(mA5u(t)), mB5 = t => TURN5(mB5u(t)), winner = t => TURN5(winnerU(t)), loser0 = t => TURN5(loser0U(t));
  // the rule decides what follows: a blade in a regular soldier's body is a collapse where he stands (goDown refuses anything else)
  const T_CUT = f5(FCUT), FALL = [1, .2]; // (back, away from the winner, a little toward the lens)
  const fall = S.goDown(raider, { kind: 'cut', on: 'body', weight: 3 }, { kind: 'back', at: T_CUT, from: loser0(T_CUT), mark: mB5(T_CUT), dir: FALL, ground: GY });
  const loser = t => (t <= T_CUT ? loser0(t) : fall(t));
  function down(t) { balin.visible = raider.visible = true; play(balin, winner(t), t); const p = loser(t); play(raider, p, t, p.lie ? { lie: p.lie } : undefined); raider.userData.airborne = false; }
  blow({ at: f5(FH), scene: 'down', by: raider, to: balin, kind: 'cut', plane: 'level', on: 'air', dodge: { who: balin, kind: 'duck' }, name: 'his cut at the head, ducked', unfelt: true, weight: 1, dir: [-1, 0, 0] });
  blow({ at: T_CUT, scene: 'down', by: balin, to: raider, kind: 'cut', plane: 'level', on: 'body', name: 'the cut across his chest', weight: 3, finisher: true, dir: [1, .2, -.4], downs: 'back' });
  for (const e of fall.events) events.push({ ...e, n: 10, low: .3, size: .5 });
  const scars = [];

  // ================================================================ the clocks: no frozen frame on steel; slow motion on the blow that decides
  const stop = hitStop(impacts, { tier: fightTier }); // (with a fight's tiers nothing here freezes: 0 stops; the bash is the one landed blow, and is given none)
  const warp = finisherSlowMo(impacts), film = s => warp.film(s);
  blows.find(b => b.finisher).stop = film(T_CUT + 4 * F) - (T_CUT + 4 * F); // (for the checks: what is asked "4 frames after" a blow played in slow motion is asked that much later in the film)
  const direct = Object.fromEntries(Object.entries({ swing, duel, shield, oneShot, down }).map(([k, fn]) => [k, t => fn(stop(warp(t)))]));
  const LET_GO = (fall.release ?? T_CUT + 4 * F) - 2 * F; // (scene time: a fold says when; a fall on the back does not)
  if (!(LET_GO > T_CUT)) throw new Error('swordFightMoves: the cut man lets go of his sword after the blow, not at ' + LET_GO);
  const T_FLAT = film(fall.flat), T_RELEASE = film(LET_GO), T_SLOW = [T_CUT + F, T_CUT + 16 * F];
  /** What leaves a hand: the raider's sword, from the frame he lets go of it (scene time): the film draws a twin there and hides the held one. */
  const drops = [{ fig: raider, at: LET_GO, dir: [.6, .5], ground: GY }]; // (2 frames after the blow, 6 of the film's in its slow motion; the references: 4-8. Held longer, its point is in the ground under a body that folds: a limit of cineActing.collapse's fold)

  // ================================================================ where everybody is, for the cameras (film time)
  const whereA = t => { const s = warp(t); return s < AT.duel ? mark1(s) : s < AT.shield ? mA2(s) : s < AT.oneShot ? mA3(s) : s < AT.down ? balinAt4(s) : mA5(s); };
  const whereB = t => { const s = warp(t); return s < AT.duel ? mark1(s) : s < AT.shield ? mB2(s) : s < AT.oneShot ? (s <= f3(FK) ? mB3(s) : { ...mB3(f3(FK)), ...kicked.place(s) }) : s < AT.down ? raiderAt4(s) : s <= T_CUT ? mB5(s) : { ...mB5(T_CUT), ...fall.place(s) }; };
  const poseAll = scene => t => { direct[scene](t); for (const fig of both) fig.updateMatrixWorld(true); };
  const mid = (t, up = 1.25) => { const a = whereA(t), b = whereB(t); return v((a.x + b.x) / 2, GY + up, (a.z + b.z) / 2); };
  /** The pair from the +z side: `az` degrees round from square-on (> 0: toward Balin's end), d metres off, h above the ground; both faces sharp (cineShots.twoSharp). */
  const pairRaw = ({ az = 0, d = 5.6, h = .7, up = 1.2, fov = 40, roll = 0, bias = 0, turn = 0, push = 0 } = {}, t0 = 0) => t => { const m = mid(t, up), a = whereA(t), b = whereB(t), k = (az + turn * (t - t0)) * PI / 180, dd = d - push * (t - t0); m.x += bias * (b.x - a.x) / 2; return { pos: v(m.x - Math.sin(k) * dd, GY + h, m.z + Math.cos(k) * dd), look: m, fov, roll }; };
  const headOf = fig => () => { fig.updateMatrixWorld(true); return fig.head.localToWorld(v(0, .3, 0)); };
  const pair = (o, t0) => twoSharp(pairRaw(o, t0), headOf(balin), headOf(raider));
  const tryable = (name, cam) => (t, k) => { const o = globalThis.__lens?.[name]; return o ? o(t, k) : cam(t, k); };
  /** A lens round a place on the ground: `az` degrees round from the +z side (> 0: toward -x), d metres off, h up, looking `up` above it. */
  const around = (c, { az = 0, d = 4, h = .5, up = .4, fov = 36, roll = 0, dx = 0 } = {}) => () => { const k = az * PI / 180; return { pos: v(c[0] + dx - Math.sin(k) * d, GY + h, c[1] + Math.cos(k) * d), look: v(c[0] + dx, GY + up, c[1]), fov, roll }; };
  /** One fighter's face, three-quarter from the side of the fight the lens keeps (+z): `az` degrees round from his front, d metres off. */
  const face = (who, { az = 36, d = 2.5, h = 1.66, up = 1.62, fov = 27, roll = 0, push = .15 } = {}, t0 = 0) => t => { const m = who(t), f = [-Math.sin(m.yaw), -Math.cos(m.yaw)], a = az * PI / 180, k = d - push * (t - t0);
    const dx = f[0] * Math.cos(a), dz = Math.sin(a); return { pos: v(m.x + dx * k, GY + h, m.z + dz * k), look: v(m.x + f[0] * .12, GY + up, m.z), fov, roll }; };
  const mixCam = (a, b, k) => ({ pos: a.pos.clone().lerp(b.pos, k), look: a.look.clone().lerp(b.look, k), fov: lerp(a.fov, b.fov, k), roll: lerp(a.roll ?? 0, b.roll ?? 0, k) });
  /**
   * The blow that decides, filmed past the attacker's sword shoulder at the face of the man it is for (the references keep
   * this shot for those blows: HS 1:09.333, HR 2:03.200): the lens is found by frameFor for the struck man's size in the
   * picture, the attacker inside it too; a key at the wind-up and one after; it pushes in all the way. Both sharp.
   */
  const fits = {}, crown = Object.fromEntries(both.map(fig => { const o = new T.Object3D(); o.position.y = .66; fig.head.add(o); return [fig.name, o]; }));
  const onStruck = (name, scene, struck, attacker, times, { size = .72, az = 50, height = .5, fov = 40, rate = .04, from = times[0], weapon = .4, x = .22 } = {}) => {
    const where = struck === balin ? whereA : whereB;
    const keys = times.map(t => ({ t, size, side: az * (Math.sign(-Math.sin(where(t).yaw)) || 1), x: -x * (Math.sign(-Math.sin(where(t).yaw)) || 1), height, fov, also: [crown[attacker.name], attacker.hips, attacker['hand' + (attacker === balin ? 'R' : RH)]], weapon }));
    const cam = framedShot({ pose: poseAll(scene), subject: struck, keys });
    fits[name] = cam.keys.map(k => ({ t: +k.of.toFixed(2), size: +k.c.fit.size.toFixed(2), dist: +k.c.fit.dist.toFixed(1), short: k.c.fit.short }));
    return twoSharp(pushIn(cam, { from, rate }), headOf(balin), headOf(raider));
  };
  const SPOT = fall.spot, LIE = [SPOT[0] + .9, SPOT[1] + .05];
  const cams = {
    // I: at his knees, in front of him, looking up; it drifts right and in through the whole swing (PI shot 16), and lets him go
    swing: t => { const k = clamp((t - T1) / 2.4), go = smooth(f1(72), f1(100), t), sink = smooth(f1(57), f1(65), t), m = mark1(t); return { pos: v(SW.x + .9 - .5 * k + 1.2 * go, GY + .62 + .1 * k, SW.z + 3.0 - .45 * k + .5 * go + .75 * sink), look: v(lerp(SW.x, m.x, .7) + .12, GY + lerp(1.3, 1.7, smooth(f1(41), f1(49), t)) - .1 * go - .24 * sink, lerp(SW.z, m.z, .7)), fov: 46, roll: .03 }; },
    // II: low and wide, travelling round with them; each face; then the exchanges in knee-high two-shots, both whole and sharp,
    // cut on the action, and a close face under the bind (the references: HR 2:06.267-2:09.900 two-shots; 2:05.400 a face on a bind)
    circle: pair({ az: -22, d: 6.6, h: .5, up: 1.15, fov: 38, roll: -.03, turn: 10.7, push: .33 }, T2),
    faceA: face(whereA, { roll: .04 }, T2 + 1.5),
    faceB: face(whereB, { roll: -.05, up: 1.64 }, T2 + 2.1),
    clashA: impactCam(pair({ az: -16, d: 5.2, h: .58, up: 1.18, fov: 38, roll: -.04, turn: 9, push: .5 }, f2(80)), impacts, { tier: fightTier }),
    clashB: impactCam(pair({ az: 14, d: 4.5, h: .62, up: 1.22, fov: 38, roll: .05, turn: -8, push: .5 }, f2(97)), impacts, { tier: fightTier }),
    apart: pair({ az: -6, d: 6.2, h: .5, up: 1.1, fov: 40, turn: 6, push: .4 }, f2(112)),
    bind: tryable('bind', impactCam(pair({ az: -8, d: 4.4, h: .35, up: 1.32, fov: 38, roll: .04, turn: 6, push: .4 }, f2(124)), impacts, { tier: fightTier })),
    off: impactCam(pair({ az: 12, d: 5.4, h: .56, up: 1.15, fov: 40, roll: -.04, turn: -7, push: .4 }, f2(143)), impacts, { tier: fightTier }),
    thrust: impactCam(pair({ az: -12, d: 4.8, h: .9, up: 1.3, fov: 38, roll: .04, turn: 8, push: .5 }, f2(158)), impacts, { tier: fightTier }),
    after2: face(whereB, { az: 30, d: 2.9, roll: .05, up: 1.56 }, f2(176)),
    // III: over the board at his face; the cut across the board from the raider's end, the board's face to the lens with Balin's
    // eyes over it; then two-shots: the lean, the sweep (low), the bash, and wide for the kick and the man it throws
    board: face(whereA, { az: 42, d: 3.0, h: 1.4, up: 1.42, fov: 32, roll: -.04 }, T3),
    block: tryable('block', impactCam(pair({ az: -6, d: 6.2, h: .8, up: 1.75, fov: 40, roll: .03, turn: 5, push: .25 }, f3(30)), impacts, { tier: fightTier })),
    lean: pair({ az: -32, d: 6.8, h: .7, up: 1.55, fov: 40, roll: .04, turn: 8, push: .5, bias: .05 }, f3(54)),
    sweep: tryable('sweep', impactCam(pair({ az: -20, d: 1.4, h: 3.0, up: .45, fov: 40, roll: -.03, turn: -5, push: .15, bias: -.5 }, f3(70)), impacts, { tier: fightTier })),
    bash: impactCam(pair({ az: -8, d: 5.2, h: .6, up: 1.2, fov: 40, roll: .03, turn: 8, push: .4 }, f3(86)), impacts, { tier: fightTier }),
    kick: impactCam(pair({ az: 18, d: 6.6, h: .5, up: 1.0, fov: 42, roll: -.03, turn: -4, push: -.5, bias: .1 }, f3(100)), impacts, { tier: fightTier }),
    up3: (c => (t, k) => ({ ...c(t, k), lens: { fstop: 5.6, focus: v(whereB(t).x + 1, GY + .4, whereB(t).z) } }))(pushIn(t => { const b = whereB(t), a = whereA(t); return { pos: v(b.x + 3.4, GY + .6, b.z + 3.2), look: v(lerp(b.x + 1, a.x, .25), GY + .7, b.z), fov: 38, roll: .05 }; }, { from: f3(124), rate: .04 })),
    // IV: the run at the lens; then one shot: at the ground for the leap, close beside him through the skid, low at his hip for
    // the turn, out to a profile wide for the top, round with the strike; then a low two-shot for the man on his back who gets up
    runIn: t => { const w = runIn(t), k = (t - T4) / .9; return { pos: v(w.x - 5.2 + 1.2 * k, GY + .3, w.z + 1.5), look: v(w.x - .4, GY + 1.35, w.z), fov: 34, roll: .2 }; },
    oneShot: (() => {
      const out = pairRaw({ az: 16, d: 5.8, h: .7, up: 1.15, fov: 42, turn: 5, push: .4 }, T_BLOW);
      return impactCam(t => {
        const b = whereB(t), by = (t < leaper.end && t >= T_TK ? leaper.place(t).y : GY) - GY;
        const leapCam = { pos: v(2.4, GY + .22, 6.2), look: v(lerp(b.x, 0, .4), GY + 1.15 + .7 * by, 0), fov: 44, roll: .1 };
        const skidCam = { pos: v(b.x + 1.9, GY + .45, 2.9), look: v(b.x + .25, GY + .85, 0), fov: 42, roll: .04 };
        const orbit = blowOrbit(tt => { const p = whereB(tt); return { x: p.x, y: GY, z: p.z }; }, { at: T_BLOW, target: tt => { const p = whereA(Math.min(tt, T_BLOW)); return { x: p.x, y: GY, z: p.z }; }, side: 'frontRight', swing: 34, h1: 1.5, near: 2.9, wide: 6.4, tight: 3.7, fov: 42, tilt: 8 })(t);
        const a = mixCam(leapCam, skidCam, smooth(T_LAND - 3 * F, T_LAND + 5 * F, t));
        let c = mixCam(a, orbit, smooth(T_LAND + 7 * F, T_LAND + 17 * F, t));
        c = mixCam(c, out(t), smooth(T_BLOW + 2 * F, T_BLOW + 9 * F, t));
        return { ...c, lens: { fstop: 4.5, focus: v(b.x, GY + 1.0, b.z).lerp(mid(t, 1.3), smooth(T_BLOW - 14 * F, T_BLOW - 8 * F, t)) } };
      }, impacts, { tier: fightTier });
    })(),
    over4: pair({ az: -20, d: 4.8, h: .42, up: .8, fov: 40, roll: .04, turn: 6, push: .3 }, T_BLOW + 12 * F),
    // V: each face; his head cut and the duck in a two-shot; the cut that decides past Balin's shoulder at the raider's face; the
    // slow motion wide, both whole (HS 1:10.067); the man on the ground; the winner over him
    face5A: face(whereA, { roll: -.04 }, T5),
    face5B: face(whereB, { roll: .05, up: 1.64 }, T5 + .9),
    duck5: tryable('duck5', impactCam(pair({ az: 12, d: 5.0, h: .5, up: 1.1, fov: 40, roll: -.04, turn: -6, push: .5 }, f5(46)), impacts, { tier: fightTier })),
    cut5: tryable('cut5', impactCam(pair({ az: -14, d: 4.7, h: .65, up: 1.1, fov: 38, roll: .04, turn: 5, push: .4 }, f5(FH + 1)), impacts, { tier: fightTier })),
    slow5: tryable('slow5', (() => { // (it holds him as he lands: eased, from the end of the slow motion to the frame he is flat, toward the middle between the winner and where he lies, and 1.3 m out)
      const base = pair({ az: -6, d: 5.0, h: .5, up: .9, fov: 40, roll: -.04, turn: -6, push: .3 }, T_CUT + F);
      return (t, kk) => { const c = base(t, kk), k = smooth(T_CUT + 16 * F, T_FLAT, t); if (k <= 0) return c;
        const a = whereA(t), d = v(k * ((a.x + LIE[0]) / 2 - c.look.x), 0, k * ((a.z + LIE[1]) / 2 - c.look.z)), out = c.pos.clone().sub(c.look).setY(0).normalize().multiplyScalar(1.3 * k);
        return { ...c, pos: c.pos.clone().add(d).add(out), look: c.look.clone().add(d) }; };
    })()),
    fallen: (c => (t, k) => ({ ...c(t, k), lens: { fstop: 5.6, focus: v(LIE[0], GY + .4, LIE[1]) } }))(pushIn(tryable('fallen', around(LIE, { az: -10, d: 5.0, h: .5, up: .9, fov: 38, roll: .05 })), { from: T_FLAT + 4 * F, rate: .04, arc: 2 })),
    over: tryable('over', t => { const t0 = T_FLAT + 1.5, k = clamp((t - t0) / 1.6), kk = t - t0, a = whereA(t); return { pos: v(lerp(LIE[0], a.x, .5) - 2.0 + .2 * kk, GY + .6 + .8 * k + .05 * kk, LIE[1] + 3.6), look: v(lerp(LIE[0], a.x, .6), GY + 1.0, lerp(LIE[1], a.z, .55)), fov: 40 + 3 * k, roll: 0 }; }),
  };
  const NAT = 'natural';
  const shots = [
    { at: AT.swing, scene: 'swing', name: 'I: one swing', cam: cams.swing, look: NAT, subject: [balin], side: 'face' },
    { at: T2, scene: 'duel', name: 'II: the guards, circling', cam: cams.circle, look: NAT, subject: both },
    { at: T2 + 1.5, scene: 'duel', name: 'II: his face', cam: cams.faceA, look: NAT, subject: [balin], side: 'face' },
    { at: T2 + 2.1, scene: 'duel', name: 'II: the raider\'s face', cam: cams.faceB, look: NAT, subject: [raider], side: 'face' },
    { at: f2(80), scene: 'duel', name: 'II: a diagonal on an upright blade', cam: cams.clashA, look: NAT, subject: both },
    { at: f2(97), scene: 'duel', name: 'II: a level cut on a low blade, a backhand on a hanging blade', cam: cams.clashB, look: NAT, subject: both },
    { at: f2(112), scene: 'duel', name: 'II: apart', cam: cams.apart, look: NAT, subject: both },
    { at: f2(124), scene: 'duel', name: 'II: his overhead on the blade over his head, a bind', cam: cams.bind, look: NAT, subject: [balin, raider] },
    { at: f2(143), scene: 'duel', name: 'II: thrown off; his rising cut, a pace back', cam: cams.off, look: NAT, subject: both },
    { at: f2(158), scene: 'duel', name: 'II: the one thrust, swept up', cam: cams.thrust, look: NAT, subject: both },
    { at: f2(176), scene: 'duel', name: 'II: the raider', cam: cams.after2, look: NAT, subject: [raider], side: 'face' },
    { at: T3, scene: 'shield', name: 'III: behind the board', cam: cams.board, look: NAT, subject: [balin], side: 'face' },
    { at: f3(30), scene: 'shield', name: 'III: his cut across the board', cam: cams.block, look: NAT, subject: [balin, raider] },
    { at: f3(54), scene: 'shield', name: 'III: a level cut, leant out of', cam: cams.lean, look: NAT, subject: both },
    { at: f3(70), scene: 'shield', name: 'III: a sweep at the legs, on the board', cam: cams.sweep, look: NAT, subject: both },
    { at: f3(86), scene: 'shield', name: 'III: the bash', cam: cams.bash, look: NAT, subject: both },
    { at: f3(100), scene: 'shield', name: 'III: the kick', cam: cams.kick, look: NAT, subject: both },
    { at: f3(124), scene: 'shield', name: 'III: on his back', cam: cams.up3, look: NAT, subject: [raider] },
    { at: T4, scene: 'oneShot', name: 'IV: the run in', cam: cams.runIn, look: NAT, subject: [raider] },
    { at: T_TK - 10 * F, scene: 'oneShot', name: 'IV: leap, skid, raise, strike: one shot', cam: cams.oneShot, look: NAT, subject: both },
    { at: T_BLOW + 12 * F, scene: 'oneShot', name: 'IV: on his back, and up', cam: cams.over4, look: NAT, subject: both },
    { at: T5, scene: 'down', name: 'V: his face', cam: cams.face5A, look: NAT, subject: [balin], side: 'face' },
    { at: T5 + .9, scene: 'down', name: 'V: the raider\'s face', cam: cams.face5B, look: NAT, subject: [raider], side: 'face' },
    { at: f5(46), scene: 'down', name: 'V: his cut at the head, ducked', cam: cams.duck5, look: NAT, subject: both },
    { at: f5(FH + 1), scene: 'down', name: 'V: the cut across his chest', cam: cams.cut5, look: NAT, subject: [raider, balin] },
    { at: T_CUT + F, scene: 'down', name: 'V: slow: he folds where he stands', cam: cams.slow5, look: NAT, subject: both },
    { at: +(T_FLAT + 4 * F).toFixed(4), scene: 'down', name: 'V: the man on the ground', cam: cams.fallen, look: NAT, subject: [raider] },
    { at: +(T_FLAT + 1.5).toFixed(4), scene: 'down', name: 'V: over him', cam: cams.over, look: NAT, subject: [balin] },
  ];
  // where each blow lands, read from the figures on its contact frame: where the blades cross, where the blade lies on the
  // board, where the board or the sole meets him, the middle of the blade on a body
  for (const b of blows) {
    direct[b.scene](b.at); for (const fig of both) fig.updateMatrixWorld(true);
    let p = null;
    if (b.kind === 'bash') p = S.contact(b.by, b.to, { with: 'board' }).point;
    else if (b.kind === 'kick') p = A.soleOf(b.by, 'R');
    else { const c = b.on === 'air' ? null : S.contact(b.by, b.to, b.on === 'body' ? { hands: false } : { on: b.on }), w = b.by.props.weapon, len = b.by.props.tip.position.y; p = w.localToWorld(v(0, len * (c?.along ?? .5), 0)); b.along = c?.along ?? null; b.depth = c ? +c.depth.toFixed(3) : null; }
    b.point = [p.x, p.y, p.z]; impacts.find(i => i.t === b.at).at = b.point;
  }
  boardAt.splice(0, 3, ...blows.find(b => b.at === T_BLOW).point);
  return {
    direct, shots, cams, blows, impacts, events, scars, fighters: both, cuts: shots.map(s => s.at), stop, warp, drops,
    shieldUp: t => t >= AT.shield && t < T_BREAK, kits: { KA, KA2, KB },
    times: { T_FIST, T_COCKED, T_HANDS, T_A1: f2(FA1), T_A2: f2(FA2), T_A3: f2(FA3), T_OVER: f2(FB1), T_OFF: f2(FOFF), T_STEP: f2(FB2), T_THRUST: f2(FTH), T_BLOCK: f3(FC), T_LEAN: f3(FL), T_SWEEP: f3(FS), T_BASH: f3(FBASH), T_KICK: f3(FK), T_KICKED: kicked.land, T_TK, T_LAND, T_BLOW, T_BREAK, T_UP: overA.rise, T_DUCK: f5(FH), T_CUT, T_SLOW, T_RELEASE, T_DOWN: T_FLAT },
    marks: { whereA, whereB, SW, fall, kicked, overA, boardAt, stands, fits, lie: LIE },
    lens: { pair: (o, t0) => pair(o, t0), around: o => around(LIE, o) }, // (for trying a lens on the page: swordFightFilm's pilot.tryLens)
    parts: { swinger, duelA, duelB, shieldA, shieldB, bearer4, striker4, leaper, winner, loser, fall, steps: { duelA: duelA.steps, duelB: duelB.steps } },
  };
}
