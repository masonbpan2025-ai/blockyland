// A duel between two fighters, written as ONE TABLE of blows and filmed at the pace of a reference fight: runs of
// contacts a fifth of a second apart, bodies that dash, leap, turn over and are thrown, a lens that is low, tilted and
// never still, and slow motion where the fight turns. First used by the sword-duel skill test
// (src/cinema/skillTests/swordDuelMoves.js, swordDuelFilm.js; the user, 2026-12-21: "the new sword duel test theater
// mode look good now ... make the new skill as usable so that we can leverage and use the new skill properly in
// future videos"). The test's own files now hold only its story (which blow when, which lens where); everything a
// second film needs is here.
//
// Everything a body does still comes from the closed skills: cuts in seven planes (cineSwordFight's kit.cut ->
// cineActing.swing), every pair stood by standCut (a parry solved onto the blade it meets), dodges (cineActing.dodge),
// the moves that turn a body over (cineAcrobatics.js). This file is HOW THEY ARE STRUNG TOGETHER.
//
//   createDuel({ Y: { fig, hand, at: { x, z }, seed, stance }, T: { ... } }, { GY, pose, clock, scene, name })
//       exactly two fighters, keyed by any two short names (the first is "A" and the second "B" for the lenses).
//       hand 'R' | 'L' (fig.props.weapon / tip in that hand), at: where he stands at scene frame 0, stance: the kit
//       pose he starts in ('guard' | 'low' | 'high'). pose(fig, w, t, q) poses a figure (the film's own, or a study's).
//       clock: { KF = 30, end (the last SCENE frame), warp(t) -> scene seconds with warp.film(s) back, filmOf(f) }:
//       a film with slow motion gives its cineShots.timeRamp; without one the scene clock is the film's.
//     -> duel: { W, kits, helpers (aloft, rigid, live, given, armOf, armed, ARM, freeOf, lib, levelled, landed, braced,
//        flung, place, lineOf, along, near, turned), fight(write) }
//
//   duel.fight(tb => { ... })    the fight as one table. `write` is run three times (the kit's poses, then twice on the
//       bodies as they are played: a blow out of a duck is stood for the duck) with tb:
//         cut(n, f, by, plane, o)     one blow: the pair stood for it, the attacker's keys (a wind-up of 1-2 frames out
//                                     of whatever he did last), the other's parry or dodge, where each stands after
//           o.on 'blade' (parry, parryAlong, give, bind, weight) | 'air' (dodge: { kind, ... }) | 'body' (taking, parts)
//           o.air { n, up, legs, fly, bounds }   the blow made ON ARRIVAL of a dash or a leap
//           o.dodge.kind  step | lean | duck | duckSpin | hop | spin | backflip | backbend | diveAway | diveRoll, and
//                         leap | over | vault (the dodger's own move is keyed by the caller: he goes over the blade)
//         acro(k, f0, f1, p0, p1, to, make, o)   a move of cineAcrobatics.js from a take-off to a landing
//         knockBack(k, f, { line, far, skid, ... })   a body thrown back off its feet, landing braced, facing the blow
//         bendBack(k, f, o)   the bend back from the knees; carried(k, f, yaw, o)   a cut that turns its maker round
//         blow(n, f, by, kind, rest)   a blow that is not a stood cut (a shove, a kick, a blade carried by a turning body)
//         open(poses)   the first row: both stand where the fight begins, from scene frame 0
//         K, KS, MK, hold, recover, air   the keys and the marks themselves; st, lastP, lastF, lastM, events, skids,
//         blows, holds   the table's state (where each stands, what each did last)
//     -> fight: { scene(s), direct, blows, impacts, events, where, at(k, t), mark, stands, parts, lens(), jumps(), throws() }
//
//   fight.lens() -> { rig, onPoint, over, worldCam, shot, shots, cams, thOf, headAt, bl, soft }   the cameras, in film
//       time: a lens on keys round the pair's line, a close on a point, over a shoulder, a lens that stands in the world
//
// The rules a duel is held to, as checks that need no picture (each returns findings; none is a matter of taste):
//   auditJumps(fight)      a body leaves the ground only to answer a swing AT it (the other's strike has started before
//                          the take-off and its blade arrives while he is in the air), or because it is thrown
//                          (the user, 2026-12-19: "a jump is done to dodge an attack but there was no sword swing toward
//                          the person before he jumped")
//   auditThrows(fight)     what throws a body: a kick, a shove, and the one heavy cut across a HERO'S ARMOUR; it goes
//                          back along the blow's line, a body height or more, and never toward the one who struck
//                          (the user, 2026-12-19: "the knock back is clearly not enough and the person even fall forward
//                          instead of fall multiple steps back")
//   auditSlowLens(...)     inside a slow-motion stretch the lens drifts: no orbit, no whip, no travel ("see how slow the
//                          camera is")
//
// Drawn besides the bodies, on the SCENE clock so they hang with the blades when the film slows:
//   createSmears(scene, { fighters, blows, sceneAt, F, colors })   the fan each edge sweeps (cineSwordFight.createSweep)
//   createSparks(scene, { blows, sceneAt, film, F })               streaks off steel, a star on the contact for four
//                                                                  frames of the FILM, a trail behind a thrown body
import * as T from 'three';
import * as A from './cineActing.js';
import * as S from './cineSwordFight.js';
import * as AC from './cineAcrobatics.js';
import { impactCam, twoSharp, fightTier, fightWhip, whipSmear } from './cineCamera.js';

const PI = Math.PI, TAU = 2 * PI, D2R = PI / 180;
const v = (x, y, z) => new T.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const ease = k => { k = clamp(k); return k * k * (3 - 2 * k); }, smooth = (a, b, x) => ease((x - a) / (b - a));
const LEG = ['legL', 'kneeL', 'legLz', 'legR', 'kneeR', 'legRz'], bare = p => p.legL !== undefined || p.legR !== undefined;

/** The unit line from a to b on the ground ({ x, z } each). */
export const lineOf = (a, b) => { const dx = b.x - a.x, dz = b.z - a.z, n = Math.hypot(dx, dz) || 1; return [dx / n, dz / n]; };
/** `d` along the line and `side` to the right of someone who faces along it. */
export const along = (p, l, d, side = 0) => ({ x: p.x + l[0] * d - l[1] * side, z: p.z + l[1] * d + l[0] * side });
/** The angle a, turned by whole turns to be the nearest to ref. */
export const near = (a, ref) => a - 2 * PI * Math.round((a - ref) / (2 * PI));
/** From a0 to a1 the way that is given (+1 to the left, -1 to the right), however far that is. */
export const turned = (a0, a1, way) => (way ? a0 + way * ((((way * (a1 - a0)) % TAU) + TAU) % TAU) : near(a1, a0));
/** A clock with no slow motion: the scene's time is the film's. */
export const plainClock = (KF = 30) => ({ KF, warp: Object.assign(t => t, { film: s => s }), filmOf: f => f / KF });

/** What a blow of the table throws: the body blows of cineSwordFight's rule, and a cut that declares it (`throws`, metres). */
const throwsBody = b => b.kind === 'kick' || b.kind === 'shove' || !!b.throws;

export function createDuel(fighters, { GY = 3, pose, clock = {}, scene: sceneName = 'duel', name: NAME = 'cineSwordDuel', passes = 3 } = {}) {
  const names = Object.keys(fighters); if (names.length !== 2) throw new Error(`${NAME}: a duel has two fighters, ${names.length} given`);
  if (typeof pose !== 'function') throw new Error(`${NAME}: pose(fig, w, t, q) is needed (how the film poses a figure)`);
  const [KA, KB] = names, KF = clock.KF ?? 30, F = 1 / KF, tf = f => f * F, END = clock.end;
  if (!(END > 0)) throw new Error(`${NAME}: clock.end (the last scene frame) is needed`);
  const warp = clock.warp ?? plainClock(KF).warp, filmOf = clock.filmOf ?? (f => warp.film(f / KF));
  const add = A.addPose;
  const W = {}; for (const k of names) { const f = fighters[k], hand = f.hand ?? 'R'; W[k] = { k, o: k === KA ? KB : KA, fig: f.fig, kit: f.kit ?? S.swordKit(f.fig, { hand }), hand }; }
  for (const w of Object.values(W)) w.H = w.fig.height * (w.fig.baseScale ?? 1);
  const figA = W[KA].fig, figB = W[KB].fig, both = [figA, figB];
  /** `up` (m over the ground) is this file's own pose key: a body off the ground inside a phrase of keys. */
  const fin = p => { const { up = 0, ...q } = p; if (up > 1e-3) { q.y = (q.y ?? GY) + up; if (up > .012) q.airborne = true; } return q; };
  // (p.tumble: the whole body turned over, by cineAcrobatics.tumble, about its own middle and never under the ground)
  const play = (fig, p, t, extra) => { const r = A.resolve(fig, { y: GY }, fin(p)); pose(fig, r, t, extra ? { ...r.q, ...extra } : r.q); if (p.tumble) AC.tumble(fig, p.tumble, { floor: GY }); return r; };
  const place = (fig, p, mark, t = 0) => play(fig, { ...p, x: mark.x, z: mark.z, yaw: mark.yaw }, t); // (how a stand poses a figure: as the film does)
  const still = p => (typeof p === 'function' ? p(0) : p);
  /** A pose off the ground: the trunk and arms of `p`, the legs of a library air pose, `up` metres over the ground. */
  const aloft = (w, p, leg, up, extra = {}) => { const { footL, footR, hips, turn, ...q } = still(p), L = w.hand === 'L' ? A.mirrorPose(A.POSES[leg]) : A.POSES[leg]; return { ...q, ...Object.fromEntries(LEG.filter(k => L[k] !== undefined).map(k => [k, L[k]])), up, ...extra }; };
  /** A stance as bare rig keys: both feet go where the body goes (a skid, a turn on the spot). */
  const rigid = (w, p) => { const { ankles, y, ...q } = A.resolve(w.fig, { x: 0, z: 0, yaw: 0 }, still(p)).q; return q; };
  /** A guard that lives (cineActing.idle): the weight shifts, the grip is adjusted. */
  const live = (kit, seed, base = kit.guard) => A.idle(seed, { base, kinds: ['shiftFoot', 'adjust'], energy: .6, alive: 1.5, rate: .55, period: 1.1, arms: .3, carry: kit.hand });
  const given = (p, k = .07) => add(p, { hips: [0, -.04, k], lean: -.15, spine: -.08, headPitch: .1 }); // under a blow on his guard: the knees give and the trunk goes back
  // ---- arms and landings for a body that turns over (cineAcrobatics.js)
  // The sword arm straight out to its own side, the blade along it: on the axis a somersault or a roll turns about, so it
  // stays level, off the ground and out of its holder. Swept back along the body, for a corkscrew: a blade that draws a
  // narrow cone about the body's own line.
  const armOf = (w, p) => { const s = w.hand; return { ['arm' + s]: p['arm' + s], ['elbow' + s]: p['elbow' + s], ['wrist' + s]: p['wrist' + s] ?? [0, 0, 0] }; };
  const armed = (w, arm, elbow) => armOf(w, S.grip(w.fig, { ...w.kit.guard, ['arm' + w.hand]: [arm[0], (w.hand === 'L' ? -1 : 1) * arm[1]], ['elbow' + w.hand]: elbow }, { side: w.hand, blade: 'arm' }));
  const ARM = Object.fromEntries(Object.values(W).map(w => [w.k, { out: armed(w, [.1, 1.42], .08), swept: armed(w, [-.6, .8], .1), wide: armed(w, [.55, 1.36], .12) }]));
  const freeOf = w => (w.hand === 'L' ? 'R' : 'L');
  /** A library pose for this hand; the same with the blade level and forward (a landing on three points, a skid). */
  const lib = (w, k) => (w.hand === 'L' ? A.mirrorPose(A.POSES[k]) : A.POSES[k]);
  const levelled = (w, p) => S.grip(w.fig, p, { side: w.hand, blade: [(w.hand === 'L' ? -1 : 1) * .5, .28, -.82], flat: [1, 0, 0] });
  const landed = (w, k = 'crouchLand') => rigid(w, levelled(w, lib(w, k)));
  /** The landing of a body thrown BACK (HS 1:10.63-1:11.07): a wide, deep crouch that faces the one who struck, the weight back on the heels, the trunk only a little forward, the head up, the sword out to its side with the blade up, the free arm out for balance. (The three-point landing of a jump is bent double over its sword hand: seen from behind or the side, on a man who has just been struck, that reads as a fall forward. The user, 2026-12-19.) */
  const braced = (w, o = {}) => { const h = w.hand, f = freeOf(w), s = h === 'L' ? -1 : 1;
    return rigid(w, S.grip(w.fig, { ...lib(w, 'crouchLand'), footL: [-.36, .2, 0], footR: [.36, -.16, 0], hips: [0, -.1, .5], lean: .3, spine: .06, twist: 0, tilt: 0, headPitch: -.3, headYaw: 0, headRoll: 0,
      ['arm' + h]: [.3, s * 1.0], ['elbow' + h]: .45, ['wrist' + h]: [0, 0, 0], ['arm' + f]: [.15, -s * 1.05], ['elbow' + f]: .35, ...o }, { side: h, blade: [s * .8, .5, -.33], flat: [0, 0, 1] })); };
  /** A body in the air, thrown back by a blow (HS 1:10.03-1:10.57): the trunk thrown back, the legs ahead of it and bent, both arms flung wide. The sword arm is thrown up and back, in the line of the arched body: out to its side it pointed at the lens and lay over the head. */
  const flung = (w, q0) => { const s = w.hand === 'L' ? -1 : 1, f = freeOf(w), [a, b] = w.hand === 'L' ? ['L', 'R'] : ['R', 'L'];
    return { ...q0, crouch: 0, ['leg' + a]: 1.75, ['knee' + a]: 1.2, ['leg' + a + 'z']: s * .2, ['leg' + b]: 1.4, ['knee' + b]: 1.55, ['leg' + b + 'z']: -s * .22, lean: -.48, spine: -.26, twist: 0, tilt: 0, headPitch: -.3, headYaw: 0, ...armed(w, [2.8, .5], .1), ['arm' + f]: [.2, -s * 1.45], ['elbow' + f]: .2 }; };

  /** One fighter's keys through the duel: a phrase with the blade kept to its plane between keys, on feet that step (as the sword-fight test's). */
  function script(fig, seed) {
    const keys = []; let played = null;
    const body = () => {
      if (played) return played;
      const ph = S.phrase(fig, keys, { t0: 0, life: S.breath(seed, .6), leads: A.SWING_LEAD });
      const K = [...keys].sort((a, b) => a.f - b.f), all = []; for (let i = 1; i < K.length; i++) if (K[i].f > K[i - 1].f && K[i].pose !== K[i - 1].pose) all.push({ from: K[i - 1].f * F, to: K[i].f * F, ease: K[i].ease ?? 'smooth' });
      return (played = S.keepBlade(fig, ph, all));
    };
    return { keys, pose: t => body()(t),
      /** On feet that step (cineSwordFight.footwork), one stretch on the ground at a time: a body that comes down from a dash, a leap or a throw plants its feet where it lands. */
      perf(mark) {
        const ph = body(), N = Math.round(END), has = []; for (let i = 0; i <= N; i++) { const q = ph(i * F); has[i] = !!(q.footL && q.footR) && q.x === undefined; }
        const runs = []; for (let i = 0; i <= N; i++) if (has[i]) { let j = i; while (j < N && has[j + 1]) j++; runs.push({ i0: i, i1: j, fw: j > i ? S.footwork(fig, ph, mark, { from: i * F, to: j * F }) : null }); i = j; }
        const fn = t => { const x = t / F, r = runs.find(r => x >= r.i0 - 1e-6 && x <= r.i1 + 1e-6), q = r?.fw ? r.fw(t) : ph(t); if (q.x !== undefined) return q; const m = mark(t); return { ...q, x: m.x, z: m.z, yaw: m.yaw }; };
        fn.steps = runs.flatMap(r => r.fw?.steps ?? []); fn.runs = runs.map(r => [r.i0, r.i1]); return fn;
      } };
  }

  // ================================================================ the fight, as one table
  function stage(prev, write) {
    const sc = Object.fromEntries(names.map((k, i) => [k, script(W[k].fig, fighters[k].seed ?? 3 + i)]));
    const mk = { [KA]: [], [KB]: [] }, st = Object.fromEntries(names.map(k => [k, { x: fighters[k].at.x, z: fighters[k].at.z }]));
    const lastF = { [KA]: -1, [KB]: -1 }, lastM = { [KA]: -1, [KB]: -1 }, lastP = Object.fromEntries(names.map(k => [k, W[k].kit[fighters[k].stance ?? 'guard']])), lastK = {}, wound = { [KA]: 0, [KB]: 0 }, airs = { [KA]: [], [KB]: [] }, skids = [];
    const stands = {}, blows = [], events = [], over = { [KA]: [], [KB]: [] }, holds = { [KA]: [], [KB]: [] }, spins = { [KA]: [], [KB]: [] }, turnOf = { [KA]: 0, [KB]: 0 };
    const P = (k, f, fallback) => (prev ? prev.perf[k](tf(f)) : fallback);
    const K = (k, f, p, e, name) => { if (f < lastF[k] - 1e-6) throw new Error(`${NAME}: ${k} keyed at ${f} (${name ?? '-'}) after ${lastF[k]}`); if (e && e !== 'even' && e !== 'smooth' && f - lastF[k] <= 2) e = 'even'; // (a move of two frames goes half its way in each: an ease would put most of it in one)
      sc[k].keys.push({ f, pose: p, ease: e, name }); lastF[k] = f; lastK[k] = p; if (typeof p !== 'function') lastP[k] = p; };
    const KS = (k, list, f0 = 0) => { for (const q of list) K(k, f0 + q.f, q.pose, q.ease, q.name); };
    const MK = (k, f, p, o = {}) => { if (f < lastM[k] - 1e-6) throw new Error(`${NAME}: ${k}'s mark keyed at ${f} after ${lastM[k]}`); if (o.turn !== undefined) turnOf[k] = o.turn; mk[k].push({ f, x: p.x, z: p.z, yaw: turnOf[k] + wound[k], ...(o.ease ? { ease: o.ease } : {}) }); lastM[k] = f; };
    /** Held as it is until f (a guard that lives stays alive). */
    const hold = (k, f) => { if (f > lastF[k]) K(k, f, lastK[k] ?? lastP[k], 'smooth'); };
    /** Back to the guard by f, from whatever the last blow left (a guard that is alive is left alone). */
    const recover = (k, f) => { if (f > lastF[k] + 1 && typeof lastK[k] !== 'function' && lastP[k] !== W[k].kit.guard) K(k, f, W[k].kit.guard, 'smooth', 'recovers'); else hold(k, f); };
    const air = (k, f0, f1, apex) => airs[k].push({ f0, f1, apex });
    /** The opening: from scene frame 0 both stand where the fight begins, each in the pose given for him (a living guard), or in his stance. A table begins with it. */
    const open = (poses = {}) => { for (const k of names) K(k, 0, poses[k] ?? lastP[k]); for (const k of names) MK(k, 0, st[k]); };
    /**
     * An acrobatic move (cineAcrobatics.js): k's body is the move's own from f0 to f1. The phrase stands in p0 at f0 (the
     * take-off) and in p1 from f1 (the landing, at `to`); between them its keys are those poses as bare joints, so the
     * feet are planted again where the body comes down. make({ t0, dur, from, to, yaw0, yaw1, q0, q1 }) -> the move
     * (its headings are read from the marks when it is first played: way +1 | -1 is the way it turns to its last one).
     */
    function acro(k, f0, f1, p0, p1, to, make, { name = 'turns over', turn, way = 0, ease: e0 = 'out' } = {}) {
      const w = W[k], from = { x: st[k].x, z: st[k].z }, q0 = rigid(w, p0), q1 = rigid(w, p1), t0 = tf(f0), dur = tf(f1 - f0);
      K(k, f0, p0, e0, name + ': off the ground'); K(k, f0 + 1, q0); K(k, f1 - 1, q1); K(k, f1, p1, undefined, name + ': lands');
      MK(k, Math.max(lastM[k], f0), from); MK(k, f1, to, { ease: 'even', ...(turn !== undefined ? { turn } : {}) }); st[k] = { x: to.x, z: to.z };
      const o = { k, from: t0, to: tf(f1), way, name, make: (yaw0, yaw1) => make({ t0, dur, from: [from.x, from.z], to: [to.x, to.z], yaw0, yaw1, q0, q1 }) };
      o.dry = o.make(0, 0); o.place = t => o.dry.place(t); over[k].push(o); return o;
    }

    /** k bends back from the knees (cineAcrobatics.backbend; RH 10.43-11.17): from whatever is keyed at f, down in `down` frames, held, and up. The blade laid out level to its own side and behind, clear of what goes over; the free arm out for balance. */
    function bendBack(k, f, { down = 4, held = 10, up = 7, shape: sh = null } = {}) {
      const D = W[k], G = D.kit.guard, s = D.hand, sg = s === 'L' ? -1 : 1, shape = { free: freeOf(D), ...(sh ?? {}) }, bent = AC.backbend(G, shape);
      const arms = armOf(D, S.grip(D.fig, { ...bent, ['arm' + s]: [-.1, sg * 1.15], ['elbow' + s]: .35 }, { side: s, blade: [sg * .8, .1, -.6], flat: [0, 1, 0] }));
      KS(k, AC.backbendKeys(G, { lead: 0, down, hold: held, up, ...shape, extra: arms }).keys.slice(1), f);
    }

    /**
     * A body THROWN BACK off its feet by a blow at scene frame f (the one heavy cut across a hero's armour: HS
     * 1:10.00-1:11.07; the user, 2026-12-19: "see how slow the camera is and how much knock back there is when a
     * significant hit happened on the armor"). It leaves the ground on the blow, flies `far` metres back along `line`
     * (from the one who struck to the struck) in `air` frames, arched, its legs ahead of it and its arms flung wide,
     * never turning over; lands in a wide crouch that FACES the one who struck (braced), and skids `skid` metres more
     * on its heels in `slide` frames. Never forward. The references: 1 to 1.5 of the body's height through the air,
     * a third of it up, 2 or more at rest. Returns { off, lands, rests, to, end, move }.
     */
    function knockBack(k, f, { line, far = 3.6, skid = 1.8, air: n = 11, slide = 11, apex = .8, from = lastP[k], land = { hips: [0, -.06, .6], lean: .4, headPitch: -.38 }, rest = { hips: [0, -.14, .46], lean: .2 },
      name = 'thrown back by the blow', skidName = 'skids back on the heels, a long way, eyes on the one who struck', dust = [[0, 'land', 1.3], [2, 'skid', .9], [4, 'skid', .8], [6, 'skid', .6], [8, 'skid', .4]] } = {}) {
      if (!line) throw new Error(`${NAME}: knockBack needs the blow's line (from the one who struck to the struck)`);
      const w = W[k], fL = f + n, to = along(st[k], line, far), end = along(st[k], line, far + skid);
      const move = acro(k, f, fL, from, braced(w, land), to, m => AC.flip({ ...m, air: m.dur, apex, turns: 0, tuck: flung(w, m.q0), fold: [.24, .7] }), { name, ease: 'even' });
      K(k, fL + slide, braced(w, rest), 'out', skidName);
      MK(k, fL + slide, end, { ease: 'out' }); st[k] = end; skids.push({ who: k, from: fL, to: fL + slide + 1 });
      events.push(...dust.map(([df, kind, strength]) => ({ f: fL + df, kind, who: k, strength })));
      return { off: f, lands: fL, rests: fL + slide, to, end, move };
    }
    /** A cut that goes on through and carries its maker round: `yaw` more (radians) in `into` frames from scene frame f, and back again between the frames back[0] and back[1] after it (she rises and comes round to him). */
    const carried = (k, f, yaw, { into = 3.5, back = [26, 38] } = {}) => { const at = tf(f); spins[k].push({ at, yaw, t1: at + into * F, b0: at + back[0] * F, b1: at + back[1] * F }); };
    /** A blow that is not a stood cut: a shove, a kick, a blade carried over by a body that turns in the air. `rest` is the blow's own row (on, name, weight, line, dir, throws, ref, ...). */
    const blow = (n, f, by, kind, rest = {}) => { const b = { n, f, at: tf(f), scene: sceneName, by: W[by].fig, to: W[W[by].o].fig, kind, ...rest }; blows.push(b); return b; };

    /**
     * One blow of the fight. cut(n, f, by, plane, { on: 'blade' | 'air' | 'body', parry, parryAlong, give, bind, weight,
     * opts (kit.cut's), strike, top, wind, air: { n, up, legs, fly }, dodge: { kind, ... }, name, ref }).
     * The other stays where he stands; the attacker is stood for the blow (standCut) and steps, dashes or leaps there.
     */
    function cut(n, f, by, plane, o = {}) {
      const X = W[by], d = X.o, D = W[d], { on = 'blade', parry = 'upright', give = 0, weight = 2, strike = 3, top = 0, dodge = null, name } = o;
      const base = X.kit.cut(plane, o.opts ?? {}), line = o.line ?? lineOf(st[by], st[d]), t = tf(f), L = { ground: GY, show: place, at: t, line };
      let s;
      if (on === 'blade') { // (where on his own blade he takes it: the first of these that the kit can stand)
        for (const al of [...new Set([o.parryAlong ?? .5, .5, .4, .6, .3, .7])]) { const q = S.standCut(X.fig, base, D.fig, { on: 'blade', parry, parryAlong: al, pose: P(by, f, base.hit), mark: st[d], ...(o.gap !== undefined ? { gap: o.gap } : {}), ...L }); if (!s || (q.lands && !s.lands) || (!s.lands && q.taking.miss < s.taking.miss)) s = q; if (s.lands) break; } }
      else if (on === 'air') s = S.standCut(X.fig, base, D.fig, { on: 'body', parts: dodge.parts ?? null, taking: dodge.stood ?? D.kit.guard, mark: st[d], ...L });
      else s = S.standCut(X.fig, base, D.fig, { on: 'body', parts: o.parts ?? null, pose: P(by, f, base.hit), taking: P(d, f, o.taking ?? D.kit.guard), mark: st[d], ...L });
      stands[`${String(n).padStart(2)} ${name}`] = { lands: s.lands, depth: s.depth === null || s.depth === undefined ? null : +s.depth.toFixed(3), along: s.along ?? null, part: s.part, apart: +s.apart.toFixed(2), miss: s.taking?.miss ?? null };
      if (globalThis.DUEL_DEBUG) console.log(`   pass ${prev ? 'played' : 'kit'} ${n} ${name}: lands ${s.lands} depth ${s.depth?.toFixed(3)} along ${s.along} miss ${s.taking?.miss} short ${s.taking?.short} gap ${s.gap} apart ${s.apart.toFixed(2)}`);
      const am = on === 'air' ? { ...s.attacker, ...along(s.attacker, line, -(dodge.clear ?? .22)) } : s.attacker;
      // ---- the attacker: where he stands, and his keys
      let c = base;
      const far = Math.hypot(am.x - st[by].x, am.z - st[by].z), skim = !o.air && o.skim !== false && far > .42 && f - 4 >= lastF[by];
      if (skim) { // a close of over half a metre in a handful of frames: she skims it, a hand off the ground, and comes down with the blow
        c = { ...base, wind: aloft(X, base.wind, 'reach', .055, { fly: .1 }), mid: aloft(X, base.mid, 'reach', .02, { fly: .04 }) };
        const f0 = Math.max(lastM[by], lastF[by], f - 5); MK(by, f0, st[by]); MK(by, f, am, { ease: 'even', turn: am.turn }); air(by, f0, f, .06);
      } else if (o.air) { // off the ground o.air.n frames, the blow on arrival
        const { n: an, up: apex = .22, legs = 'leapTuck', fly = .3, bounds = 1 } = o.air, f0 = f - an, long = an > 8;
        const G = X.kit.guard, flying = (u, e = {}, arms = G) => aloft(X, arms, legs, apex * u, { fly, ...e });
        // (the stance comes back ON the contact frame: the wind-up and the frame before the contact are still in the air)
        c = { ...base, wind: aloft(X, base.wind, long ? legs : 'reach', apex * (long ? .8 : .6), { fly: fly * .5 }), mid: aloft(X, base.mid, 'reach', apex * (long ? .3 : .2), { fly: fly * .2 }) };
        recover(by, f0 - 2); K(by, f0, add(G, { hips: [0, .05, .2], lean: .3, headPitch: -.1 }), 'out', 'gathers');
        if (bounds > 1) { const h = Math.round((an - 3) / 2); K(by, f0 + 2, flying(.6), 'out', 'off the ground'); K(by, f0 + h, aloft(X, G, 'reach', .03, { fly: fly * .8 }), 'even', 'a foot down'); K(by, f0 + h + 2, flying(.9), 'out', 'off again'); }
        else if (long) { K(by, f0 + 3, flying(.62, { fly: fly * .6 }, A.blendPose(G, base.wind, .5)), 'out', 'off the ground'); K(by, f0 + Math.round(an / 2), flying(1, { fly: -fly * .5 }, base.wind), 'out', 'the top'); }
        else K(by, f0 + 2, flying(.9), 'out', 'off the ground');
        MK(by, Math.max(lastM[by], f0), st[by]); MK(by, f, am, { ease: 'even', turn: am.turn }); air(by, f0, f, apex);
        events.push({ f, kind: 'land', who: by, strength: long ? 1 : .6 });
      } else { MK(by, Math.max(lastM[by], f - (o.close ?? 5)), st[by]); // (where he was until he goes; there WITH the blow: the step lands with it)
        if (o.whirl) { wound[by] += o.whirl * 2 * PI; MK(by, f - strike, { x: lerp(st[by].x, am.x, .7), z: lerp(st[by].z, am.z, .7) }, { ease: 'smooth', turn: am.turn }); MK(by, f, am, { ease: 'out', turn: am.turn }); } // (whirl: +1 | -1, a whole turn of the body on the way in, made by the frame the strike starts: a spinning slash. RH 17.53-17.77, 18.87-19.53)
        else MK(by, f, am, { ease: 'smooth', turn: am.turn }); }
      const room = f - strike - top - lastF[by]; if (room < 1) throw new Error(`${NAME}: blow ${n} (${name}) at ${f} has no frame to wind up in: ${by} was keyed at ${lastF[by]}`);
      const wind = Math.min(o.wind ?? 4, room), stopped = on === 'blade';
      const then = stopped ? add(c.hit, o.bind ? { lean: .05, hips: [0, .01, .03] } : {}) : c.through;
      { const from = lastP[by], mixed = bare(from) !== bare(c.wind); // (blowKeys mixes `from` with the wind-up for its top key, and has no figure to solve a stance against bare legs with)
        const ks = S.blowKeys(c, f, { from: mixed ? c.wind : from, then, stopped, hold: stopped ? (o.bind ?? 1) : (o.hold ?? 0), press: stopped ? 0 : .03, frames: { settle: 0, wind, top, strike } }); if (mixed) ks[0].pose = from; KS(by, o.short ? ks.filter(q => q.f <= f) : ks); } // (short: the blow's way on is what he does next: nothing keyed after the contact)
      st[by] = { x: am.x, z: am.z };
      // ---- the other: a parry, a dodge, or the blade in him
      if (on === 'blade') {
        if (lastF[d] > f - 2) throw new Error(`${NAME}: blow ${n} (${name}) at ${f}: ${d} cannot parry, keyed at ${lastF[d]}`);
        MK(d, Math.max(lastM[d], f - 1), st[d], { turn: s.target.turn }); MK(d, f, st[d], { turn: s.target.turn });
        const tk = s.taking; K(d, f - 1, tk, f - 1 - lastF[d] >= 3 ? 'smooth' : 'even', parry + ' parry'); K(d, f, tk); K(d, f + 2, given(tk, weight >= 3 ? .15 : .06), 'out', 'the knees give');
        if (o.bind) K(d, f + o.bind, given(tk, .03), 'smooth', 'pressing back');
        if (give) { st[d] = along(st[d], line, give); MK(d, f + 4, st[d], { ease: 'out', turn: s.target.turn }); }
      } else if (on === 'air') {
        const kind = dodge.kind;
        if (kind === 'step' || kind === 'lean' || kind === 'duck' || kind === 'duckSpin') {
          const dg = A.dodge(D.fig, { kind: kind === 'duckSpin' ? 'duck' : kind, base: D.kit.guard, then: false, strike });
          recover(d, f + dg.start); KS(d, dg.keys.slice(1), f);
          const p0 = st[d]; MK(d, Math.max(lastM[d], f + dg.start), p0);
          for (const m of dg.mark.slice(1)) { if (f + m.f <= lastM[d]) continue; st[d] = along(p0, line, m.back, -m.side); MK(d, f + m.f, st[d], { ease: 'out', turn: m.turn }); }
          if (kind === 'duck' && dodge.held) K(d, f + 1 + dodge.held, add(dg.pose, { hips: [0, 0, .02], twist: -.08 * (D.hand === 'L' ? -1 : 1) }), 'smooth', 'held low'); // (the duck IS the wind-up: HS 1:09.167-.333)
          if (kind === 'duckSpin') { // under the cut, and round: a low turn of the whole body, off the ground for 4 frames, into her own cut
            const dir = dodge.dir ?? 1, low = (u, tw) => aloft(D, dg.pose, 'leapTuck', u, { twist: tw });
            K(d, f + 3, low(.1, (dg.pose.twist ?? 0) * .5), 'out', 'turning'); K(d, f + 6, add(dg.pose, { hips: [0, 0, .03] }), 'even', 'round, her feet down');
            MK(d, f, st[d]); wound[d] += dir * 2 * PI; MK(d, f + 6, st[d], { ease: 'even' }); air(d, f + 1, f + 6, .1);
          }
        } else if (kind === 'hop') { // back out of reach, off the ground
          const { far = 2.2, n: an = 7, apex = .26 } = dodge, off = f - 4, land = off + an;
          recover(d, off - 2); K(d, off, add(D.kit.guard, { hips: [0, -.03, .16], lean: .08 }), 'out', 'gathers');
          K(d, off + 2, aloft(D, D.kit.guard, 'fall', apex * .8, { lean: -.14, fly: -.12 }), 'out', 'off the ground'); K(d, land - 2, aloft(D, D.kit.guard, 'reach', apex * .7, { fly: -.05 }), 'even', 'coming down');
          K(d, land, add(D.kit.guard, { hips: [0, .02, .26], lean: .3 }), 'in', 'lands'); K(d, land + 5, D.kit.guard, 'smooth');
          MK(d, Math.max(lastM[d], off), st[d]); st[d] = along(st[d], line, far); MK(d, land, st[d], { ease: 'even' }); air(d, off, land, apex);
          events.push({ f: land, kind: 'land', who: d, strength: .6 });
        } else if (kind === 'spin') { // off the line and round, the whole turn in the air, low
          const { side = -.9, back = .25, n: an = 10, dir = 1, apex = .16 } = dodge, off = f - 4, land = off + an;
          recover(d, off - 2); K(d, off, add(D.kit.guard, { hips: [0, 0, .16], lean: .1 }), 'out', 'gathers');
          K(d, off + 2, aloft(D, D.kit.high, 'leapTuck', apex, { lean: .05 }), 'out', 'off the line'); K(d, land - 2, aloft(D, D.kit.high, 'fall', apex * .6), 'even', 'round');
          K(d, land, add(D.kit.high, { hips: [0, 0, .14], lean: .12 }), 'in', 'lands');
          MK(d, Math.max(lastM[d], off), st[d]); st[d] = along(st[d], line, back, -side); wound[d] += dir * 2 * PI; MK(d, land, st[d], { ease: 'even' }); air(d, off, land, apex);
          events.push({ f: land, kind: 'land', who: d, strength: .5 });
        } else if (kind === 'backflip') { // off the ground backwards and right over: the blade goes by under her (cineAcrobatics.flip; RH 2.93-3.20)
          const { far = 2.3, n: an = 10, apex = .85, lead = 4 } = dodge, off = f - lead, land = off + an, G = D.kit.guard;
          recover(d, off - 2);
          acro(d, off, land, add(G, { hips: [0, -.03, .2], lean: -.04 }), { ...add(G, { hips: [0, .02, .3], lean: .34 }), ...ARM[d].out }, along(st[d], line, far),
            m => AC.flip({ ...m, air: m.dur, apex, back: true, tuck: { ...AC.tucked(m.q0), ...ARM[d].out } }), { name: 'a back somersault' });
          K(d, land + 5, G, 'smooth');
          events.push({ f: land, kind: 'land', who: d, strength: .9 });
        } else if (kind === 'backbend') { // from the knees: the trunk laid back level, the face up, the blade and the man going over (cineAcrobatics.backbend; RH 10.43-11.17)
          const { lead = 3, down = 4, held = 10, up = 7 } = dodge;
          recover(d, f - lead); bendBack(d, f - lead, { down, held, up, shape: dodge.shape }); MK(d, Math.max(lastM[d], f - lead), st[d]);
        } else if (kind === 'diveAway') { // she turns from a low cut and dives AWAY from it, head first: a hand down, over a shoulder on the ground, and up on a hand and a knee, round to him again (cineAcrobatics.roll; RH 17.97-18.67)
          const { far = 2.6, side = .5, n: an = 15, lead = 3, apex = .32 } = dodge, off = f - lead, land = off + an, G = D.kit.guard, fr = freeOf(D), fs = fr === 'L' ? -1 : 1;
          recover(d, off - 2);
          acro(d, off, land, { ...add(G, { hips: [0, .04, .22], lean: .22 }), ...ARM[d].out, ['arm' + fr]: [1.1, fs * .15], ['elbow' + fr]: .15 }, { ...landed(D), ...ARM[d].out }, along(st[d], line, far, side),
            m => AC.roll({ ...m, yawRoll: near(S.facing(m.to[0] - m.from[0], m.to[1] - m.from[1]), m.yaw0), apex, fly: .3, face: [0, .3], tuck: { ...AC.tucked(m.q0), ...ARM[d].out } }), { name: 'a dive away and a roll', ease: 'smooth' });
          K(d, land + 7, add(G, { hips: [0, 0, .3], lean: .3 }), 'smooth', 'low, ready');
          events.push({ f: off + Math.round(an * .3), kind: 'land', who: d, strength: .8 }, { f: off + Math.round(an * .6), kind: 'skid', who: d, strength: .5 });
        } else if (kind === 'diveRoll') { // off the line in a dive, over a shoulder on the ground, and up (cineAcrobatics.roll; RH 16.83-17.33)
          const { back = 1.0, side = 1.5, n: an = 12, lead = 4, apex = .3 } = dodge, off = f - lead, land = off + an, G = D.kit.guard;
          recover(d, off - 2);
          acro(d, off, land, { ...add(G, { hips: [0, .08, .24], lean: .34 }), ...ARM[d].out }, { ...add(G, { hips: [0, .02, .3], lean: .3 }), ...ARM[d].out }, along(st[d], line, back, side),
            m => AC.roll({ ...m, yawRoll: near(S.facing(m.to[0] - m.from[0], m.to[1] - m.from[1]), m.yaw0), apex, fly: .3, tuck: { ...AC.tucked(m.q0), ...ARM[d].out } }), { name: 'a dive and a roll' });
          K(d, land + 6, G, 'smooth');
          events.push({ f: off + Math.round(an * .3), kind: 'land', who: d, strength: .8 }, { f: off + Math.round(an * .6), kind: 'skid', who: d, strength: .5 });
        } // kind 'leap': he is in the air over it (the next row's o.air): nothing to key here; kinds 'over' and 'vault': the dodger's move is keyed after the row, by the row's own code (a body that goes over the attacker)
      }
      blows.push({ n, f, at: t, scene: sceneName, by: X.fig, to: D.fig, kind: 'cut', plane, on, ...(stopped ? { parry, stopped: true } : {}), ...(on === 'air' ? { dodge: { who: D.fig, kind: dodge.kind }, unfelt: true } : {}),
        ...(o.bind ? { bind: o.bind } : {}), name, weight, line, dir: [line[0], plane === 'overhead' ? -.5 : plane === 'rising' ? .4 : 0, line[1]], ref: o.ref, stop: 0, strike, ...(o.extra ?? {}) });
      return { s, c, line, am };
    }

    write({ pass: prev ? 'played' : 'kit', open, K, KS, MK, hold, recover, air, acro, bendBack, knockBack, carried, blow, cut, st, lastP, lastF, lastM, lastK, events, skids, blows, holds, over, airs });

    // ---------------------------------------------------------------- marks that face each other; the played bodies
    const rawM = { [KA]: S.markPath(mk[KA]), [KB]: S.markPath(mk[KB]) };
    const posOf = k => t => { const o = over[k].find(o => t > o.from && t < o.to); const p = o ? o.place(t) : rawM[k](t); return [p.x, p.z]; };
    const faceM = { [KA]: S.markPath(mk[KA], { face: posOf(KB) }), [KB]: S.markPath(mk[KB], { face: posOf(KA) }) };
    // (a body that goes over the other's head: the one underneath keeps the heading it had until it is past, then turns to it the way that is given)
    const heldYaw = (k, m, t) => { for (const h of holds[k]) if (t > h.from && t < h.to + h.turn) { const y0 = faceM[k](h.from).yaw; return { ...m, yaw: t <= h.to ? y0 : lerp(y0, turned(y0, m.yaw, h.way), smooth(h.to, h.to + h.turn, t)) }; } return m; };
    // (carried: a cut that goes on through turns its maker round, and he comes back round as he rises)
    const spun = (k, m, t) => { let y = m.yaw, any = false; for (const s of spins[k]) if (t > s.at) { y += s.yaw * (smooth(s.at, s.t1, t) - smooth(s.b0, s.b1, t)); any = true; } return any ? { ...m, yaw: y } : m; };
    const mark = Object.fromEntries(names.map(k => [k, t => spun(k, heldYaw(k, faceM[k](t), t), t)]));
    const base = { [KA]: sc[KA].perf(mark[KA]), [KB]: sc[KB].perf(mark[KB]) };
    // the moves that turn a body over: the move's own pose from its take-off to its landing (its headings read from the marks, once)
    const moveOf = (k, o) => (o.fn ??= (() => { const y0 = mark[k](o.from).yaw; return o.make(y0, turned(y0, mark[k](o.to).yaw, o.way)); })());
    const perf = Object.fromEntries(names.map(k => [k, t => { const o = over[k].find(o => t > o.from && t < o.to); return o ? moveOf(k, o).pose(t) : base[k](t); }]));
    const upOf = k => t => { const f = t / F; let u = 0; for (const a of airs[k]) if (f > a.f0 && f < a.f1) { const x = (f - a.f0) / (a.f1 - a.f0); u = Math.max(u, 4 * a.apex * x * (1 - x)); } const o = over[k].find(o => t > o.from && t < o.to); return o ? Math.max(u, o.dry.up(t)) : u; };
    const where = Object.fromEntries(names.map(k => [k, t => { const p = posOf(k)(t); return { ...mark[k](t), x: p[0], z: p[1], up: upOf(k)(t) }; }]));
    return { keys: { [KA]: sc[KA].keys, [KB]: sc[KB].keys }, perf, mark, where, stands, blows, events, skids, steps: { [figA.name]: base[KA].steps, [figB.name]: base[KB].steps }, over, mk, airs };
  }

  /**
   * The fight: `write(tb)` is the table (see the head of this file). Returns what a film and its checks read: the scene
   * at any scene second, the blows with the point each meets what it meets, what the lens feels, the dust, where each
   * fighter is, and the cameras (lens()).
   */
  function fight(write) {
    let ST = stage(null, write); for (let i = 1; i < passes; i++) ST = stage(ST, write);
    const { blows, where } = ST;
    /** The scene at scene time s (seconds): both bodies. */
    function scene(s) {
      for (const fig of both) fig.visible = true;
      for (const k of names) { const fig = W[k].fig, p = ST.perf[k](s), sk = p.skid || p.rolling || ST.skids.some(q => q.who === k && s > tf(q.from) && s < tf(q.to));
        play(fig, p, s, p.lie ? { lie: p.lie } : sk ? { skid: true } : undefined); if (p.airborne) fig.userData.airborne = true; }
    }
    // where each blow meets what it meets (for sparks, the lens and the sound)
    for (const b of blows) {
      scene(b.at); for (const a of both) a.updateMatrixWorld(true);
      if (b.kind === 'cut' && b.on !== 'air') { const c = S.contact(b.by, b.to, b.on === 'body' ? { hands: false } : { on: b.on }); b.point = (c.point ?? b.to.chest.getWorldPosition(v(0, 0, 0))).toArray(); b.along = c.along ?? null; b.depth = c.depth ?? null; }
      else if (b.kind === 'cut') { const w = b.by.props.weapon; b.point = w.localToWorld(v(0, b.by.props.tip.position.y * .55, 0)).toArray(); }
      else if (b.kind === 'kick') b.point = A.soleOf(b.by, b.foot ?? 'R').toArray();
      else b.point = b.to.chest.getWorldPosition(v(0, 0, 0)).toArray();
    }
    const film = s => warp.film(s);
    /** What the lens feels, in FILM time: no stop on steel (cineCamera.fightTier); the body blows shake it. */
    const impacts = blows.map(b => ({ t: film(b.at), weight: b.weight ?? 2, by: b.by.name, to: b.to.name, at: b.point, dir: b.dir, on: b.on, stop: 0, felt: true, ...(b.on === 'air' ? { shake: .015, punch: 0, roll: 0 } : b.on === 'blade' ? (b.weight >= 3 ? { shake: .11, punch: .035 } : { shake: .045, punch: .012, roll: .006 }) : { shake: .2, punch: .06 }) }));
    // dust: every landing and skid (scene time; the film reads the scene clock for them)
    const events = ST.events.map(e => { if (e.raw) return { t: e.t, kind: e.kind, at: e.at, dir: e.dir, strength: e.strength, n: e.kind === 'land' ? 14 : 5, low: .35, size: .55 };
      const t = tf(e.f), m = where[e.who](t), o = where[W[e.who].o](t), l = lineOf(o, m); return { t, kind: e.kind, at: [m.x, GY, m.z], dir: l, strength: e.strength, n: e.kind === 'land' ? 10 : 6, low: .3, back: .2, size: .5 }; });
    const direct = { [sceneName]: t => scene(warp(t)) };
    const at = (k, t) => where[k](warp(t));

    // ================================================================ the cameras (film time)
    function lens() {
      /** A fighter's place for the lens, the jolt of a dash taken out of it (the mean over a tenth of a second either way). */
      const soft = (k, t, span = .1) => { let x = 0, z = 0, up = 0; for (let i = -2; i <= 2; i++) { const m = at(k, t + i * span / 2); x += m.x; z += m.z; up += m.up; } return { x: x / 5, z: z / 5, up: up / 5 }; };
      const mixK = (a, b, u) => { const o = {}; for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) { const x = a[key] ?? b[key], y = b[key] ?? a[key]; o[key] = typeof x === 'number' ? lerp(x, y, u) : u < .5 ? x : y; } return o; };
      /**
       * The lens, from keys: rig(f0, f1, [{ u, az, d, h, c, aim, up, fov, roll, lift }]) -> (t) => { pos, look, fov, roll }.
       *   az    degrees round from the line A -> B: 0 beyond B looking back, 180 behind A, 90 to the right of that line
       *   c     where it turns about: 0 A, 1 B, .5 between; d: how far from there; h: the lens above the ground (m)
       *   aim   what it looks at (0 A, 1 B), `up` that high (m); lift: how much of a leap the look follows (0-1)
       *   roll  the Dutch tilt, degrees; abs: a scene frame: az is read from the pair's line as it was THEN (a shot through which they pass each other)
       */
      function rig(f0, f1, keys, { abs = null, span = .1, focus = null } = {}) {
        const t0 = filmOf(f0), t1 = filmOf(f1), K = keys.map((k, i) => ({ u: keys.length > 1 ? i / (keys.length - 1) : 0, ...k })), D0 = { az: 90, d: 5, h: .5, c: .5, aim: .5, up: 1.2, fov: 40, roll: 0, lift: .6 };
        const thAbs = abs === null ? null : (() => { const a = where[KA](tf(abs)), b = where[KB](tf(abs)); return Math.atan2(b.z - a.z, b.x - a.x); })(); // (abs: the scene frame at which the pair's line is read, and kept)
        return t => {
          const u = clamp((t - t0) / (t1 - t0)); let a = K[0], b = K[0], k = 0;
          if (u >= K.at(-1).u) a = b = K.at(-1); else for (let i = 1; i < K.length; i++) if (u < K[i].u) { a = K[i - 1]; b = K[i]; k = ease((u - a.u) / (b.u - a.u)); break; }
          const p = { ...D0, ...mixK({ ...D0, ...a }, { ...D0, ...b }, k) }, Yp = soft(KA, t, span), Tp = soft(KB, t, span);
          const th = thAbs ?? Math.atan2(Tp.z - Yp.z, Tp.x - Yp.x);
          const ang = th + p.az * D2R, cx = lerp(Yp.x, Tp.x, p.c), cz = lerp(Yp.z, Tp.z, p.c), lift = lerp(Yp.up, Tp.up, p.aim) * p.lift;
          return { pos: v(cx + Math.cos(ang) * p.d, GY + Math.max(.12, p.h), cz + Math.sin(ang) * p.d), look: v(lerp(Yp.x, Tp.x, p.aim), GY + p.up + lift, lerp(Yp.z, Tp.z, p.aim)), fov: p.fov, roll: p.roll * D2R, ...(focus ? { lens: { fstop: 4, focus: v(...focus) } } : {}) };
        };
      }
      /** Close on a point of the fight (the crossing of two blades): from `az` degrees round it, `d` off, drifting. */
      const onPoint = (f0, f1, pt, { az = 60, d = 1.5, h = 0, fov = 30, roll = 10, turn = 20, push = .2, fstop = 4, look = null, focus = null } = {}) => { const t0 = filmOf(f0), t1 = filmOf(f1), P = v(...pt), Lk = look ? v(...look) : P, Fc = focus ? v(...focus) : P; return t => { const u = clamp((t - t0) / (t1 - t0)), a = (az + turn * u) * D2R, dd = d * (1 - push * u); return { pos: v(P.x + Math.cos(a) * dd, P.y + h, P.z + Math.sin(a) * dd), look: Lk.clone(), fov, roll: roll * D2R * (1 - .5 * u), lens: { fstop, focus: Fc.clone() } }; }; };
      /**
       * Over a shoulder: the lens behind `near` (a fighter's key) at his head's height, looking at the other, and off to the
       * side by as much as leaves the near head `show` of the picture's width at its edge (a block head is a third of a body
       * wide: stood straight behind it, it is half the picture). side: +1 | -1, which side of the pair's line.
       */
      const over = (f0, f1, near, { back = [3, 2.7], show = .15, side = -1, fov = [24, 22], roll = [5, 8], up = .62, h = .82 } = {}) => {
        const t0 = filmOf(f0), t1 = filmOf(f1), far = W[near].o, HN = W[near].H, HF = W[far].H, half = .157 * HN;
        return t => {
          const u = ease(clamp((t - t0) / (t1 - t0))), N = soft(near, t), Q = soft(far, t), bk = lerp(back[0], back[1], u), fv = lerp(fov[0], fov[1], u);
          const L = Math.hypot(Q.x - N.x, Q.z - N.z) || 1, ux = (N.x - Q.x) / L, uz = (N.z - Q.z) / L, sg = side * (near === KB ? 1 : -1);
          const want = Math.atan(Math.tan(fv * D2R / 2) * 16 / 9) * (1 - 2 * show) + Math.atan(half / bk), g = s => Math.atan(s / bk) - Math.atan(s / (L + bk));
          let lo = 0, hi = Math.sqrt(bk * (L + bk)); if (g(hi) < want) lo = hi; else for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (g(m) < want) lo = m; else hi = m; }
          return { pos: v(N.x + ux * bk - uz * lo * sg, GY + h * HN, N.z + uz * bk + ux * lo * sg), look: v(Q.x, GY + up * HF + Q.up * .6, Q.z), fov: fv, roll: lerp(roll[0], roll[1], u) * D2R };
        };
      };
      /** A lens that stands in the WORLD (the references' slow beats: nearly still): from pos0 to pos1 ([x, metres over the ground, z]), looking at look(t) -> [x, metres over the ground, z]. */
      const worldCam = (f0, f1, pos0, pos1, look, { fov = 44, roll = [0, 0] } = {}) => { const t0 = filmOf(f0), t1 = filmOf(f1); return t => { const u = ease(clamp((t - t0) / (t1 - t0))), L = look(t); return { pos: v(lerp(pos0[0], pos1[0], u), GY + lerp(pos0[1], pos1[1], u), lerp(pos0[2], pos1[2], u)), look: v(L[0], GY + L[1], L[2]), fov, roll: lerp(roll[0], roll[1], u) * D2R }; }; };
      /** The pair's line (A -> B) at a scene frame, in degrees; a fighter's head then. */
      const thOf = f => { const a = where[KA](tf(f)), b = where[KB](tf(f)); return Math.atan2(b.z - a.z, b.x - a.x) / D2R; };
      const headAt = (fig, f) => { scene(tf(f)); fig.updateMatrixWorld(true); return fig.head.getWorldPosition(v(0, 0, 0)).add(v(0, .3 * (fig.baseScale ?? 1), 0)).toArray(); };
      const shots = [], cams = {};
      const felt = cam => impactCam(cam, impacts, { tier: fightTier });
      /**
       * A shot from scene frame f0 to the next one's: shot(name, f0, cam, { subject, face, two, whip, calm, look, size }). calm: the lens does not answer the blows (a face, a slow close).
       * size: the shot's size for the look rig ('close' | 'medium' | 'wide'), handed on for the film to put in the shot's look. The rig reads the size from how much height the frame shows at the subject
       * (cineLook.shotSize: under 1.7 blocks close, under 5 medium) and opens the lens by it, so a shot whose frame is about 5 blocks tall at the fighters steps between two apertures as they move, and an impact's
       * punch-in can flip it for one frame (the test's exchange IX at 21.03 s, 2026-12-21). Such a shot says its size.
       */
      const shot = (name, f0, cam, o = {}) => { let c = cam; if (o.two) c = twoSharp(c, figA, figB, { soft: 1.2 }); if (o.whip) c = fightWhip(c, { at: filmOf(f0), pan: o.whip, up: o.whipUp ?? 0 }); c = o.calm ? c : felt(c); cams[name] = c;
        shots.push({ at: filmOf(f0), f0, scene: sceneName, name, cam: c, look: o.look ?? 'natural', subject: o.subject ?? [figA.name, figB.name], ...(o.face ? { side: 'face' } : {}), ...(o.size ? { size: o.size } : {}), ...(o.whip ? { smear: whipSmear(c) } : {}) }); };
      const bl = n => blows.find(b => b.n === n);
      return { soft, rig, onPoint, over, worldCam, thOf, headAt, shots, cams, shot, felt, bl };
    }
    const out = { scene, direct, blows, impacts, events, where, at, mark: ST.mark, stands: ST.stands, fighters: both, warp, filmOf, F, GY,
      parts: { steps: ST.steps, skids: ST.skids, over: ST.over, airs: ST.airs, perf: ST.perf, keys: ST.keys }, lens,
      jumps: o => auditJumps(out, o), throws: o => auditThrows(out, o) };
    out.keyOf = Object.fromEntries(names.map(k => [W[k].fig.name, k])); out.heights = Object.fromEntries(names.map(k => [k, W[k].H]));
    return out;
  }

  return { W, kits: Object.fromEntries(names.map(k => [k, W[k].kit])), names, F, tf, GY, warp, filmOf, add, place, aloft, rigid, live, given, armOf, armed, ARM, freeOf, lib, levelled, landed, braced, flung, lineOf, along, near, turned, fight };
}

// ====================================================================== the rules, as checks that need no picture

/**
 * Every time a body leaves the ground, and why (the user, 2026-12-19: "a jump is done to dodge an attack but there was no
 * sword swing toward the person before he jumped"). A jump ANSWERS A SWING AT THE JUMPER: the other's cut is on its way
 * before the take-off (its strike has started at least `lead` frames before) and arrives while the jumper is in the air;
 * or the body is THROWN (a shove, a kick, a blow in the body). Flights under `min` metres are a run's stride, a skim or a
 * low turn, not jumps. fight: what createDuel(...).fight(...) returns.
 *   -> { flights: [{ k, who, f0, f1, apex, what, thrown, swing, lead, into, own, problem }], low: [...], findings: [...] }
 *   problem: 'no-swing' (nothing is swung at him) | 'late-swing' (the strike starts after the take-off)
 */
export function auditJumps(fight, { min = .25, lead: LEAD = 1 } = {}) {
  const { F, blows, parts } = fight, flights = [];
  for (const k of Object.keys(parts.airs)) { for (const a of parts.airs[k]) flights.push({ k, f0: a.f0, f1: a.f1, apex: a.apex, what: 'off the ground' });
    for (const o of parts.over[k]) { let top = 0; for (let t = o.from; t <= o.to; t += F / 4) top = Math.max(top, o.dry.up(t)); flights.push({ k, f0: o.from / F, f1: o.to / F, apex: top, what: o.name }); } }
  flights.sort((a, b) => a.f0 - b.f0);
  const figOf = Object.fromEntries(Object.entries(fight.keyOf).map(([name, k]) => [k, fight.fighters.find(f => f.name === name)]));
  for (const j of flights) j.who = figOf[j.k].name;
  const high = flights.filter(j => j.apex >= min), findings = [];
  for (const j of high) { const me = figOf[j.k];
    j.thrown = blows.find(b => b.to === me && (b.kind === 'kick' || b.kind === 'shove' || b.on === 'body') && b.f >= j.f0 - 2.5 && b.f <= j.f0 + 1) ?? null;
    j.swing = j.thrown ? null : blows.find(b => b.to === me && b.kind === 'cut' && b.on === 'air' && b.f > j.f0 - 1e-6 && b.f <= j.f1 + 1e-6) ?? null;
    j.own = blows.filter(b => b.by === me && b.kind === 'cut' && b.f > j.f0 && b.f <= j.f1 + .01);
    j.lead = j.swing ? +(j.f0 - (j.swing.f - (j.swing.strike ?? 3))).toFixed(2) : null; j.into = j.swing ? +(j.swing.f - j.f0).toFixed(2) : null;
    j.problem = j.thrown ? null : !j.swing ? 'no-swing' : j.lead < LEAD ? 'late-swing' : null;
    if (j.problem) findings.push({ kind: j.problem, who: j.who, at: j.f0 * F, f: j.f0, why: j.problem === 'no-swing'
      ? `${j.who} leaves the ground at frame ${+j.f0.toFixed(1)} (${j.apex.toFixed(2)} m up, ${j.what}) and nothing is swung at him: a jump answers a swing at the jumper`
      : `${j.who} leaves the ground at frame ${+j.f0.toFixed(1)}, and the strike of blow ${j.swing.n} (${j.swing.name}) starts only ${j.lead} frame(s) before that (${LEAD} at least): the swing is seen coming before the jump` }); }
  return { flights: high, low: flights.filter(j => j.apex < min), findings };
}

/**
 * What the blows that throw a body do to it (a kick, a shove, a cut that declares `throws`): how far back along the
 * blow's own line through the air and at rest (metres, and in the struck body's heights), how high, in how many frames.
 * Findings: 'blade-throw' a cut throws a body that is not a hero in armour, struck heavily (cineSwordFight's rule: a
 * blade puts a regular soldier down where he stands; the one exception is the user's, 2026-12-19); 'thrown-forward' the
 * body ends nearer the one who struck; 'short-throw' a cut on armour throws its man less than `min` of his height
 * through the air (the reference: 1 to 1.5; the user: "the knock back is clearly not enough").
 */
export function auditThrows(fight, { min = 1, rest = 14 } = {}) {
  const { F, blows, parts, where, keyOf, heights } = fight, thrown = [], findings = [];
  for (const b of blows.filter(throwsBody)) { const k = keyOf[b.to.name], H = heights[k], o = parts.over[k].find(o => o.from / F >= b.f - 2.5 && o.from / F <= b.f + 1);
    const blade = b.kind === 'cut';
    if (blade && !(b.hero && b.armour && (b.weight ?? 2) >= 3)) findings.push({ kind: 'blade-throw', who: b.to.name, at: b.at, f: b.f, why: `blow ${b.n} (${b.name}): a blade throws only a hero in armour, struck heavily (hero, armour, weight 3); it puts a regular soldier down where he stands` });
    if (!o) continue;
    const p0 = where[k](b.at), p1 = where[k](o.to), p2 = where[k](o.to + rest * F), a0 = where[keyOf[b.by.name]](b.at), l = [p0.x - a0.x, p0.z - a0.z], n = Math.hypot(...l) || 1;
    const back = p => ((p.x - p0.x) * l[0] + (p.z - p0.z) * l[1]) / n; let top = 0; for (let t = o.from; t <= o.to; t += F / 4) top = Math.max(top, o.dry.up(t));
    const row = { n: b.n, name: b.name, who: b.to.name, kind: b.kind, air: back(p1), airHeights: back(p1) / H, up: top, frames: +((o.to - o.from) / F).toFixed(1), rest: back(p2), restHeights: back(p2) / H };
    thrown.push(row);
    if (row.air < 0 || row.rest < 0) findings.push({ kind: 'thrown-forward', who: row.who, at: b.at, f: b.f, why: `blow ${b.n} (${b.name}): ${row.who} ends ${(-Math.min(row.air, row.rest)).toFixed(2)} m TOWARD the one who struck; a thrown body goes back along the blow` });
    else if (blade && row.airHeights < min) findings.push({ kind: 'short-throw', who: row.who, at: b.at, f: b.f, why: `blow ${b.n} (${b.name}): ${row.who} is thrown ${row.air.toFixed(2)} m through the air, ${row.airHeights.toFixed(2)} of his height; the reference throws a man in armour 1 to 1.5 of it` });
  }
  return { thrown, findings };
}

/**
 * The lens inside a slow-motion stretch (the user, 2026-12-19, on the reference's deciding cut: "see how slow the camera
 * is"): it drifts. For each stretch of `slow` ([{ name, t0, t1 }], film seconds) and each shot that plays in it
 * ([{ name, at, cam }], sorted), the lens's bearing round what it looks at may change by `orbit` degrees at most (12),
 * its place by `travel` metres from where it began (.8: what a turn of 12 degrees is at 4 m), its roll by `roll` degrees (8), and its angle of view by `zoom` degrees (4).
 * -> { rows: [{ slow, shot, from, to, orbit, travel, roll, zoom }], findings: [{ kind: 'slow-lens', ... }] }
 */
export function auditSlowLens({ shots, slow, end = Infinity, fps = 60, orbit: ORBIT = 12, travel: TRAVEL = .8, roll: ROLL = 8, zoom: ZOOM = 4 } = {}) {
  const rows = [], findings = [], list = [...shots].sort((a, b) => a.at - b.at);
  for (const s of slow) for (let i = 0; i < list.length; i++) {
    const sh = list[i], from = Math.max(s.t0, sh.at), to = Math.min(s.t1, list[i + 1]?.at ?? end); if (to - from < 1.5 / fps) continue;
    // (the lens's bearing is read round what it looked at as the stretch began: a lens that stands and pans with a body does not orbit it)
    const N = Math.max(2, Math.round((to - from) * fps)); let b0 = null, bMin = 0, bMax = 0, path = 0, p0 = null, pivot = null, rMin = Infinity, rMax = -Infinity, fMin = Infinity, fMax = -Infinity;
    for (let j = 0; j <= N; j++) { const t = from + (to - from) * j / N - (j === N ? 1e-6 : 0), c = sh.cam(t);
      if (j === 0) { p0 = c.pos.clone(); pivot = c.look.clone(); }
      const b = Math.atan2(c.pos.z - pivot.z, c.pos.x - pivot.x); if (b0 === null) b0 = b; const d = near(b, b0) - b0; bMin = Math.min(bMin, d); bMax = Math.max(bMax, d);
      const r = (c.roll ?? 0) / D2R; rMin = Math.min(rMin, r); rMax = Math.max(rMax, r); fMin = Math.min(fMin, c.fov); fMax = Math.max(fMax, c.fov);
      path = Math.max(path, c.pos.distanceTo(p0)); }
    const row = { slow: s.name, shot: sh.name, from, to, orbit: (bMax - bMin) / D2R, travel: path, roll: rMax - rMin, zoom: fMax - fMin }; rows.push(row);
    const over = [row.orbit > ORBIT && `orbits ${row.orbit.toFixed(0)} degrees (${ORBIT} at most)`, row.travel > TRAVEL && `travels ${row.travel.toFixed(2)} m (${TRAVEL} at most)`, row.roll > ROLL && `rolls ${row.roll.toFixed(0)} degrees (${ROLL})`, row.zoom > ZOOM && `zooms ${row.zoom.toFixed(0)} degrees (${ZOOM})`].filter(Boolean);
    if (over.length) findings.push({ kind: 'slow-lens', shot: sh.name, at: from, why: `in the slow stretch "${s.name}" the lens of "${sh.name}" ${over.join(', ')}: in slow motion it drifts, it does not orbit or travel` });
  }
  return { rows, findings };
}

// ====================================================================== drawn besides the bodies, on the SCENE clock

/** A blade's cutting edge, from 22% of its length to its tip (world points): what a smear is swept by. */
export const bladeEdge = fig => { const w = fig.props.weapon, len = fig.props.tip.position.y; return [w.localToWorld(v(0, len * .22, 0)), w.localToWorld(v(0, len, 0))]; };

/**
 * The blades' smears, on the SCENE clock: the surface each edge swept in the last two frames of the fight, so the fan
 * keeps its width when the film slows (the references draw a swing so, at any speed).
 *   const smears = createSmears(scene, { fighters: [a, b], blows, sceneAt, F, colors: { [a.name]: 0x.. } });
 *   each frame: const live = smears.sample(s);   (poses the fighters at earlier scene times)
 *               ... pose the frame itself ...    smears.show(live);
 * A blow's own keys: `smear` frames its fan lasts past the blow (1.5 on a blade, 4.5 through the air or a body; negative:
 * none), `smearFrom` frames before the contact from which it is drawn (a fan held through a slow stretch is a pale wedge),
 * `smearStrength` (1.05; 1.3 for a heavy blow).
 */
export function createSmears(scene3, { fighters, blows, sceneAt, F = 1 / 30, colors = {} }) {
  const sweeps = Object.fromEntries(fighters.map(f => [f.name, S.createSweep(scene3, { color: colors[f.name] ?? 0xffffff })]));
  const names = fighters.map(f => f.name);
  return { sweeps,
    sample(s) {
      const live = blows.filter(b => b.kind === 'cut' && s > b.at - 3.5 * F && s < b.at + (b.smear ?? (b.on === 'blade' ? 1.5 : 4.5)) * F); // (a blow's own `smear`: frames its fan lasts past the blow)
      for (const k of names) {
        const b = live.find(b => b.by.name === k); if (!b) { sweeps[k].hide(); continue; }
        const from = b.at - (b.smearFrom ?? 99) * F; // (a blow's own `smearFrom`: frames before the contact from which its fan is drawn)
        if (s <= from) { sweeps[k].pending = []; continue; }
        const samples = []; for (let i = 8; i >= 1; i--) { sceneAt(Math.max(from, s - i * F / 4)); b.by.updateMatrixWorld(true); samples.push(bladeEdge(b.by)); }
        sweeps[k].pending = samples;
      }
      return live;
    },
    show(live) { for (const k of names) { const b = live.find(b => b.by.name === k); if (!b) continue; const sw = sweeps[k], fig = b.by; fig.updateMatrixWorld(true); sw.show([...sw.pending, bladeEdge(fig)], { strength: b.smearStrength ?? (b.weight >= 3 ? 1.3 : 1.05) }); } },
  };
}

/**
 * Sparks where steel meets steel (and embers off the armour when a cut crosses it), on the SCENE clock: each a streak
 * along its own way, thrown from the point of contact, falling, gone in a quarter of a second of the fight; and a star
 * on the contact for four frames of the FILM, however slow the scene is going (held through a slow stretch it was a
 * second of white on a chest); the one cut that reaches a body keeps it three times as long. A cut in a body drags
 * three more showers along the way the blade goes, and a cut that throws its man (`throws`) leaves a stream of sparks
 * behind him as he flies.
 *   const sparks = createSparks(scene, { blows, sceneAt, film: warp.film, F });   each frame: sparks.update(s, camera, t)
 */
export function createSparks(scene3, { blows, sceneAt, film = s => s, F = 1 / 30, max: MAX = 280 }) {
  const mesh = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .95, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false }), MAX);
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage); mesh.frustumCulled = false; mesh.count = 0; mesh.name = 'sparks'; mesh.renderOrder = 7; scene3.add(mesh);
  const star = new T.Group(); star.name = 'spark star'; star.visible = false; star.renderOrder = 8; scene3.add(star);
  const sm = new T.MeshBasicMaterial({ color: new T.Color(0xfff6d8).multiplyScalar(1.8), transparent: true, opacity: 1, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, side: T.DoubleSide });
  for (const a of [0, Math.PI / 2, Math.PI / 4, -Math.PI / 4]) { const m = new T.Mesh(new T.PlaneGeometry(1, .07), sm); m.rotation.z = a; if (Math.abs(a) === Math.PI / 4) m.scale.set(.55, .7, 1); star.add(m); }
  const rnd = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
  const bursts = blows.filter(b => b.kind === 'cut' && b.on !== 'air').map((b, i) => {
    const steel = b.on === 'blade', n = steel ? (b.weight >= 3 ? 34 : 18) : 26, P = [];
    for (let j = 0; j < n; j++) { // thrown mostly across the blow's own line and up
      const a = rnd(i + 1, j) * 6.283, e = (rnd(i + 1, 50 + j) - .25) * 1.3, sp = (steel ? 2.4 : 1.6) + rnd(i + 1, 100 + j) * (b.weight >= 3 ? 6 : 4);
      P.push({ v: v(Math.cos(a) * Math.cos(e) + b.dir[0] * .5, Math.sin(e) + .35, Math.sin(a) * Math.cos(e) + b.dir[2] * .5).normalize().multiplyScalar(sp), life: .12 + rnd(i + 1, 150 + j) * .2, w: .012 + rnd(i + 1, 200 + j) * .014 });
    }
    return { at: b.at, film: film(b.at), long: !steel, point: v(...b.point), P, col: new T.Color(steel ? 0xffd890 : 0xffb060), hot: new T.Color(0xfff8e0), size: b.weight >= 3 ? 1.5 : 1 };
  });
  // the cut that reaches him drags its sparks across the breastplate: three more showers along the way the blade goes (HS 1:09.40-9.98)
  for (const b of blows.filter(b => b.kind === 'cut' && b.on === 'body')) {
    const mid = s => { sceneAt(s); b.by.updateMatrixWorld(true); const [g, tip] = bladeEdge(b.by); return g.add(tip).multiplyScalar(.5); };
    const way = mid(b.at + 1.5 * F).sub(mid(b.at - .5 * F)); way.y = 0; if (way.length() < 1e-3) continue; way.normalize();
    const first = bursts.find(o => o.at === b.at);
    for (let k = 1; k <= 3; k++) bursts.push({ ...first, at: b.at + k * .45 * F, film: film(b.at + k * .45 * F), point: first.point.clone().addScaledVector(way, .13 * k), P: first.P.map((p, j) => ({ ...p, v: p.v.clone().applyAxisAngle(v(0, 1, 0), k * 1.3 + j), life: p.life * (.7 + .1 * k) })).filter((_, j) => j % 2 === k % 2), size: .5 });
  }
  // and the blow that throws him: his breastplate goes on shedding sparks into the air he has crossed, a stream behind him as he flies (HS 1:10.00-1:10.62). No star of their own
  for (const b of blows.filter(b => b.kind === 'cut' && b.on === 'body' && b.throws)) {
    const first = bursts.find(o => o.at === b.at), chest = s => { sceneAt(s); b.to.updateMatrixWorld(true); return b.to.chest.getWorldPosition(v(0, 0, 0)); };
    for (let k = 1; k <= 12; k++) {
      const at = b.at + k * .42 * F, P = [];
      for (let j = 0; j < 6; j++) { const a = rnd(90 + k, j) * 6.283, sp = .6 + rnd(90 + k, 20 + j) * 2.2; P.push({ v: v(Math.cos(a) * .6 - b.dir[0] * .8, .2 + rnd(90 + k, 40 + j) * .9, Math.sin(a) * .6 - b.dir[2] * .8).normalize().multiplyScalar(sp), life: .1 + rnd(90 + k, 60 + j) * .16, w: .01 + rnd(90 + k, 80 + j) * .01 }); }
      bursts.push({ ...first, at, film: film(at), point: chest(at).addScaledVector(v(b.dir[0], 0, b.dir[2]), -.2), P, size: .4, noStar: true });
    }
  }
  const m4 = new T.Matrix4(), q = new T.Quaternion(), p3 = v(0, 0, 0), s3 = v(1, 1, 1), up = v(0, 1, 0), c = new T.Color(), G = 9.8;
  return { mesh, star, bursts,
    /** s: scene seconds (the sparks' own clock); t: film seconds (the star's). */
    update(s, camera, t) {
      let used = 0, lit = null;
      for (const b of bursts) {
        const age = s - b.at; if (age < 0 || age > .34) continue;
        // the star: four frames of the film, however slow the scene is going; the one cut that reaches him keeps it three times as long
        const lifeS = b.long ? .4 : .13, ageF = t - b.film; if (!b.noStar && ageF >= 0 && ageF < lifeS) lit = { b, k: 1 - ageF / lifeS };
        for (const p of b.P) {
          if (age > p.life || used >= MAX) continue;
          const u = age / p.life, vel = p.v.clone().multiplyScalar(Math.exp(-age * 3)); vel.y -= G * age;
          p3.copy(b.point).addScaledVector(p.v, (1 - Math.exp(-age * 3)) / 3); p3.y -= .5 * G * age * age;
          const len = Math.max(.03, vel.length() * F * .9); q.setFromUnitVectors(up, vel.normalize()); s3.set(p.w * (1 - .6 * u), len, p.w * (1 - .6 * u));
          m4.compose(p3, q, s3); mesh.setMatrixAt(used, m4); mesh.setColorAt(used, c.copy(b.hot).lerp(b.col, Math.min(1, u * 1.6)).multiplyScalar(1.7 * (1 - u * u))); used++;
        }
      }
      mesh.count = used; mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      star.visible = !!lit; if (lit) { star.position.copy(lit.b.point); star.quaternion.copy(camera.quaternion); star.scale.setScalar((.4 + .6 * (1 - lit.k)) * lit.b.size); sm.opacity = lit.k ** .8; }
    },
  };
}
