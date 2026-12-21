// The moves and the cameras of the sword-duel skill test (film/guides/tests/SWORD_FIGHT/duel/PLAN.md), apart from its
// set, its cast's dress and its light, so the same fight is drawn two ways: by the film (swordDuelFilm.js, in a browser)
// and by film/guides/tests/SWORD_FIGHT/duel/study.mjs (box figures, no browser, every frame in seconds).
//
// The duel is held to two reference fights read at 60 fps (REFERENCE_STUDY.md beside the plan): a contact every 5-10
// frames in runs of 3-4, bodies that dash, leap, spin and are thrown, a lens that is low, tilted and never still, and
// slow motion at the top of a leap, on a bind, on a kick and on the cut that decides.
//
// Everything a body does comes from src/cinema/cineSwordFight.js on cineActing.js: cuts in seven planes (kit.cut ->
// cineActing.swing), every pair stood by standCut (a parry solved onto the blade it meets), dodges (cineActing.dodge),
// the kick (cineActing.kick), the thrown body (throwDown), the wounded hero (cineActing.wounded). What this file adds
// is HOW THEY ARE STRUNG TOGETHER, at the references' pace:
//   cut(n, f, by, plane, o)   one row of the fight: the pair stood for it, the attacker's keys (a wind-up of 1-2 frames
//                             out of whatever he did last), the other's parry or dodge, and where each stands after
//   o.air                     the blow made ON ARRIVAL of a dash or a leap: the body is off the ground (keys of bare leg
//                             angles carrying `up`, metres over the ground) and comes down with the contact
//   hop, spin, duck-and-spin  dodges that leave the ground or turn the whole body; thrown back onto the feet; a skid
// Keys are in 30 fps frames (the kits' unit) of the SCENE clock; the film's clock is swordDuelStory.js's warp.
//
//   createMoves({ yue, tao }, { GY, pose }) -> { direct: { duel }, scene(s), shots, cams, blows, impacts, events,
//       fighters, cuts, warp, kits, marks, times, parts }
//   yue: right-handed, tao: left-handed; fig.props.weapon / tip in the sword hand. pose(fig, w, t, q) poses a figure.
import * as T from 'three';
import * as A from '../cineActing.js';
import * as S from '../cineSwordFight.js';
import * as AC from '../cineAcrobatics.js';
import { impactCam, twoSharp, fightTier, fightWhip, whipSmear } from '../cineCamera.js';
import { FR, KF, SLOW, warp, filmOf, DURATION } from './swordDuelStory.js';

const PI = Math.PI, TAU = 2 * PI, F = 1 / KF, D2R = PI / 180;
const v = (x, y, z) => new T.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const ease = k => { k = clamp(k); return k * k * (3 - 2 * k); }, smooth = (a, b, x) => ease((x - a) / (b - a));
const tf = f => f * F;
const OVER = 18, VAULT = 18, KNOCK = 11; // frames in the air: his corkscrew over her; her somersault over him; his body thrown back by the cut on his breastplate
const FLY = 3.6, SKID = 1.8, SLIDE = 11; // metres: how far that blow throws him through the air, and how far he skids after it, in SLIDE frames (HS 1:10.00-1:11.00: in the air about 1 to 1.5 of the struck man's height back, then a long skid, crouched, to 2 or more of it; here 1.5 + 0.8 of Tao's)
const LEG = ['legL', 'kneeL', 'legLz', 'legR', 'kneeR', 'legRz'], bare = p => p.legL !== undefined || p.legR !== undefined;

export function createMoves({ yue, tao }, { GY = 3, pose }) {
  const add = A.addPose;
  const W = { Y: { k: 'Y', o: 'T', fig: yue, kit: S.swordKit(yue, { hand: 'R' }), hand: 'R' }, T: { k: 'T', o: 'Y', fig: tao, kit: S.swordKit(tao, { hand: 'L' }), hand: 'L' } };
  for (const w of Object.values(W)) w.H = w.fig.height * (w.fig.baseScale ?? 1);
  const KY = W.Y.kit, KT = W.T.kit;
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
  const live = (kit, seed, base = kit.guard) => A.idle(seed, { base, kinds: ['shiftFoot', 'adjust'], energy: .6, alive: 1.5, rate: .55, period: 1.1, arms: .3, carry: kit.hand });
  const given = (p, k = .07) => add(p, { hips: [0, -.04, k], lean: -.15, spine: -.08, headPitch: .1 }); // under a blow on his guard: the knees give and the trunk goes back
  const lineOf = (a, b) => { const dx = b.x - a.x, dz = b.z - a.z, n = Math.hypot(dx, dz) || 1; return [dx / n, dz / n]; };
  /** `d` along the line and `side` to the right of someone who faces along it. */
  const along = (p, l, d, side = 0) => ({ x: p.x + l[0] * d - l[1] * side, z: p.z + l[1] * d + l[0] * side });
  const near = (a, ref) => a - 2 * PI * Math.round((a - ref) / (2 * PI));
  /** From a0 to a1 the way that is given (+1 to the left, -1 to the right), however far that is. */
  const turned = (a0, a1, way) => (way ? a0 + way * ((((way * (a1 - a0)) % TAU) + TAU) % TAU) : near(a1, a0));
  // ---- arms and landings for a body that turns over (cineAcrobatics.js)
  // The sword arm straight out to its own side, the blade along it: on the axis a somersault or a roll turns about, so it
  // stays level, off the ground and out of its holder. Swept back along the body, for a corkscrew: a blade that draws a
  // narrow cone about the body's own line (the user's picture: RH 10.43-11.17).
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
        const ph = body(), N = Math.round(FR.end), has = []; for (let i = 0; i <= N; i++) { const q = ph(i * F); has[i] = !!(q.footL && q.footR) && q.x === undefined; }
        const runs = []; for (let i = 0; i <= N; i++) if (has[i]) { let j = i; while (j < N && has[j + 1]) j++; runs.push({ i0: i, i1: j, fw: j > i ? S.footwork(fig, ph, mark, { from: i * F, to: j * F }) : null }); i = j; }
        const fn = t => { const x = t / F, r = runs.find(r => x >= r.i0 - 1e-6 && x <= r.i1 + 1e-6), q = r?.fw ? r.fw(t) : ph(t); if (q.x !== undefined) return q; const m = mark(t); return { ...q, x: m.x, z: m.z, yaw: m.yaw }; };
        fn.steps = runs.flatMap(r => r.fw?.steps ?? []); fn.runs = runs.map(r => [r.i0, r.i1]); return fn;
      } };
  }
  const KICK = { kind: 'kick', on: 'body', weight: 3 }, SHOVE = { kind: 'shove', on: 'body', weight: 3 };
  for (const b of [KICK, SHOVE]) if (!S.whatBlowDoes(b).thrown) throw new Error('swordDuelMoves: a kick and a shove are what throw a man');
  if (S.whatBlowDoes({ kind: 'cut', on: 'body', hero: true }).take !== 'wounded') throw new Error('swordDuelMoves: a blade in a hero is a wound he fights on from');
  const kickY = A.kick(yue, { side: 'R', tall: .5 });

  // ================================================================ the fight, as one table
  function stage(prev) {
    const sc = { Y: script(yue, 3), T: script(tao, 4) }, mk = { Y: [], T: [] }, st = { Y: { x: 3, z: 1.5 }, T: { x: 11, z: 1.5 } }; // (round 2: the fight now drifts 7 m away from the gate as each goes over the other, so it starts 7 m nearer to it: it ends, as before, 13 m in front of the gate)
    const lastF = { Y: -1, T: -1 }, lastM = { Y: -1, T: -1 }, lastP = { Y: KY.low, T: KT.high }, lastK = {}, wound = { Y: 0, T: 0 }, airs = { Y: [], T: [] }, skids = [];
    const stands = {}, blows = [], events = [], over = { Y: [], T: [] }, holds = { Y: [], T: [] }, yawAfter = {}, turnOf = { Y: 0, T: 0 };
    const P = (k, f, fallback) => (prev ? prev[k](tf(f)) : fallback);
    const K = (k, f, p, e, name) => { if (f < lastF[k] - 1e-6) throw new Error(`swordDuelMoves: ${k} keyed at ${f} (${name ?? '-'}) after ${lastF[k]}`); if (e && e !== 'even' && e !== 'smooth' && f - lastF[k] <= 2) e = 'even'; // (a move of two frames goes half its way in each: an ease would put most of it in one)
      sc[k].keys.push({ f, pose: p, ease: e, name }); lastF[k] = f; lastK[k] = p; if (typeof p !== 'function') lastP[k] = p; };
    const KS = (k, list, f0 = 0) => { for (const q of list) K(k, f0 + q.f, q.pose, q.ease, q.name); };
    const MK = (k, f, p, o = {}) => { if (f < lastM[k] - 1e-6) throw new Error(`swordDuelMoves: ${k}'s mark keyed at ${f} after ${lastM[k]}`); if (o.turn !== undefined) turnOf[k] = o.turn; mk[k].push({ f, x: p.x, z: p.z, yaw: turnOf[k] + wound[k], ...(o.ease ? { ease: o.ease } : {}) }); lastM[k] = f; };
    /** Held as it is until f (a guard that lives stays alive). */
    const hold = (k, f) => { if (f > lastF[k]) K(k, f, lastK[k] ?? lastP[k], 'smooth'); };
    /** Back to the guard by f, from whatever the last blow left (a guard that is alive is left alone). */
    const recover = (k, f) => { if (f > lastF[k] + 1 && typeof lastK[k] !== 'function' && lastP[k] !== W[k].kit.guard) K(k, f, W[k].kit.guard, 'smooth', 'recovers'); else hold(k, f); };
    const air = (k, f0, f1, apex) => airs[k].push({ f0, f1, apex });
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
      const room = f - strike - top - lastF[by]; if (room < 1) throw new Error(`swordDuelMoves: blow ${n} (${name}) at ${f} has no frame to wind up in: ${by} was keyed at ${lastF[by]}`);
      const wind = Math.min(o.wind ?? 4, room), stopped = on === 'blade';
      const then = stopped ? add(c.hit, o.bind ? { lean: .05, hips: [0, .01, .03] } : {}) : c.through;
      { const from = lastP[by], mixed = bare(from) !== bare(c.wind); // (blowKeys mixes `from` with the wind-up for its top key, and has no figure to solve a stance against bare legs with)
        const ks = S.blowKeys(c, f, { from: mixed ? c.wind : from, then, stopped, hold: stopped ? (o.bind ?? 1) : (o.hold ?? 0), press: stopped ? 0 : .03, frames: { settle: 0, wind, top, strike } }); if (mixed) ks[0].pose = from; KS(by, o.short ? ks.filter(q => q.f <= f) : ks); } // (short: the blow's way on is what he does next: nothing keyed after the contact)
      st[by] = { x: am.x, z: am.z };
      // ---- the other: a parry, a dodge, or the blade in him
      if (on === 'blade') {
        if (lastF[d] > f - 2) throw new Error(`swordDuelMoves: blow ${n} (${name}) at ${f}: ${d} cannot parry, keyed at ${lastF[d]}`);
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
        } else if (kind === 'diveAway') { // she turns from a low cut and dives AWAY from it, head first: a hand down, over a shoulder on the ground, and up on a hand and a knee, round to him again (cineAcrobatics.roll; the user's third picture: RH 17.97-18.67)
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
      blows.push({ n, f, at: t, scene: 'duel', by: X.fig, to: D.fig, kind: 'cut', plane, on, ...(stopped ? { parry, stopped: true } : {}), ...(on === 'air' ? { dodge: { who: D.fig, kind: dodge.kind }, unfelt: true } : {}),
        ...(o.bind ? { bind: o.bind } : {}), name, weight, line, dir: [line[0], plane === 'overhead' ? -.5 : plane === 'rising' ? .4 : 0, line[1]], ref: o.ref, stop: 0, strike, ...(o.extra ?? {}) });
      return { s, c, line, am };
    }

    // ---------------------------------------------------------------- the opening: 8 m apart
    const liveY = live(KY, 5, KY.low), liveT = live(KT, 9, KT.high);
    K('Y', 0, liveY); K('T', 0, liveT); MK('Y', 0, st.Y); MK('T', 0, st.T);
    K('Y', FR.raise - 6, liveY); K('Y', FR.raise + 4, KY.guard, 'smooth', 'her blade comes up'); K('Y', FR.go - 8, add(KY.guard, { hips: [0, 0, .04], lean: .05 }), 'smooth');
    K('T', FR.go - 4, liveT);
    // ---------------------------------------------------------------- I: the flying lunge, the first run, the bind, the hop back
    cut(1, FR.lunge, 'Y', 'diagonal', { on: 'air', air: { n: 16, up: .15, bounds: 2, fly: .34 }, dodge: { kind: 'spin', side: -1.0, back: .2, n: 10, dir: 1, clear: .3 }, name: 'her diagonal off a run; he spins away', ref: 'HS 1:02.30' }); // (a run's strides, a hand off the ground: nobody JUMPS in this film but over a blade that is coming at him)
    cut(2, FR.r1[0], 'T', 'backhand', { parry: 'upright', skim: false, opts: { tall: .66 }, name: 'his backhand out of the spin, on her upright blade', ref: 'RH 1.77' });
    cut(3, FR.r1[1], 'Y', 'level', { parry: 'low', gap: .78, opts: { tall: .5 }, name: 'her level cut on his low blade', ref: 'HS 1:03.67' });
    cut(4, FR.r1[2], 'T', 'diagonal', { parry: 'hanging', opts: { tall: .6 }, name: 'his diagonal on her hanging blade', ref: 'HS 1:03.73' });
    cut(5, FR.r1[3], 'Y', 'overhead', { parry: 'high', parryAlong: .3, top: 1, bind: FR.off1 - FR.r1[3], weight: 3, opts: { tall: .9, step: .3 }, name: 'her overhead on his blade: a bind', ref: 'HS 1:04.00' });
    K('T', FR.off1 + 3, KT.out.throwOff, 'smooth', 'he throws it off'); K('Y', FR.off1 + 3, add(KY.out.thrown, { headPitch: .05 }), 'smooth', 'her blade thrown off');
    cut(6, FR.hop, 'T', 'low', { on: 'air', strike: 4, dodge: { kind: 'backflip', parts: ['hips'], clear: -.1, far: 2.3, n: 10, lead: 3 }, name: 'his low sweep from a crouch; she turns over backwards, over it', ref: 'RH 2.93' });
    // ---------------------------------------------------------------- the stare: he lets his blade come back to his shoulder; she lives in her guard
    K('T', FR.hop + 9, KT.guard, 'smooth'); K('T', FR.dash2 - 17, live(KT, 21, KT.guard)); K('Y', FR.dash2 - 17, live(KY, 22, KY.guard));
    // ---------------------------------------------------------------- II: his dash; she ducks, and the duck is her wind-up; he drives her; she drives him
    cut(7, FR.dash2, 'T', 'level', { on: 'air', air: { n: 7, up: .15, fly: .3 }, opts: { tall: .8 }, dodge: { kind: 'duck', parts: ['head'], clear: .1 }, name: 'his level cut off a dash; she ducks', ref: 'HS 1:04.53' });
    cut(8, FR.r2[0], 'Y', 'rising', { parry: 'low', wind: 2, name: 'her rising cut out of the duck, on his low blade', ref: 'HS 1:09.20' });
    cut(9, FR.r2[1], 'T', 'overhead', { parry: 'high', parryAlong: .3, give: .25, weight: 3, opts: { tall: .8, step: .3 }, name: 'his overhead on her high blade', ref: 'HS 1:05.33' }); // (give: a heavy blow on a guard drives the body BACK a step; never forward)
    cut(10, FR.r2[2], 'Y', 'backhand', { parry: 'upright', opts: { tall: .6 }, name: 'her backhand on his upright blade' });
    cut(11, FR.r2[3], 'T', 'diagonal', { parry: 'upright', give: .5, name: 'his diagonal on her upright blade', ref: 'HS 1:07.37' });
    cut(12, FR.r2[4], 'T', 'backhand', { parry: 'low', give: .5, opts: { tall: .5 }, name: 'his backhand on her low blade', ref: 'HS 1:07.72' });
    cut(13, FR.r2[5], 'T', 'level', { on: 'air', opts: { tall: .78 }, dodge: { kind: 'lean', parts: ['head', 'chest'], clear: .12 }, name: 'his level cut; she leans out of it' });
    cut(14, FR.r2b[0], 'Y', 'diagonal', { parry: 'hanging', give: .45, opts: { tall: .6 }, name: 'her diagonal on his hanging blade', ref: 'RH 2.37' });
    cut(15, FR.r2b[1], 'Y', 'level', { parry: 'low', gap: .78, give: .45, opts: { tall: .5 }, name: 'her level cut on his low blade', ref: 'RH 2.60' });
    cut(16, FR.r2b[2], 'Y', 'backhand', { parry: 'upright', opts: { tall: .64 }, name: 'her backhand on his upright blade', ref: 'RH 2.70' });
    cut(17, FR.r2b[3], 'Y', 'level', { on: 'air', strike: 4, opts: { tall: .42 }, dodge: { kind: 'leap', parts: ['hips'], clear: -.1 }, name: 'her level cut at his thighs; he is off the ground before it arrives, over it', ref: 'RH 19.08' }); // (the swing his leap answers: its strike starts a frame before he leaves the ground, and it passes under him 3 frames into the leap)
    // ---------------------------------------------------------------- III: his leap, the blades locked, the shove
    const BIND = FR.shove - FR.leap - 3;
    const lp = cut(18, FR.leap, 'T', 'overhead', { parry: 'high', parryAlong: .3, bind: BIND, weight: 3, air: { n: 12, up: 1.15, legs: 'leapTuck', fly: .28 }, opts: { tall: .8, step: .3 }, name: 'his overhead out of the leap, on her blade: a bind', ref: 'RH 13.08, HS 1:06.00' });
    { // the shove off the bind: his whole body goes through the locked blades; she leaves the ground, lands on her feet 3.4 m back and skids low
      const f = FR.shove, l = lp.line, drive = add(lastP.T, { lean: .3, hips: [0, .12, .05], headPitch: -.1 });
      K('T', f - 2, lastP.T); K('T', f, drive, 'in', 'the shove'); K('T', f + 5, add(drive, { lean: -.12, hips: [0, -.06, 0] }), 'out'); K('T', f + 16, KT.guard, 'smooth');
      MK('T', f - 2, st.T); st.T = along(st.T, l, .45); MK('T', f + 1, st.T, { ease: 'in' });
      // (cineAcrobatics.flip: thrown, she turns the flight into a back somersault and comes down on three points: RH 14.03-14.60)
      const p1 = along(st.Y, l, 3.4), p2 = along(st.Y, l, 4.4), fl = f + 10;
      acro('Y', f, fl, lastP.Y, { ...landed(W.Y), ...ARM.Y.out }, p1, m => AC.flip({ ...m, air: m.dur, apex: .8, back: true, by: .8, tuck: { ...AC.tucked(m.q0), ...ARM.Y.out }, fold: [.24, .62] }), { name: 'thrown: a back somersault', ease: 'smooth' });
      K('Y', fl + 8, landed(W.Y, 'slideLow'), 'out', 'skids'); K('Y', fl + 13, add(KY.guard, { hips: [0, 0, .3], lean: .3 }), 'smooth', 'low'); K('Y', fl + 26, add(KY.guard, { hips: [0, 0, .06] }), 'smooth', 'she rises');
      MK('Y', fl + 8, p2, { ease: 'out' }); st.Y = p2;
      events.push({ f: fl, kind: 'land', who: 'Y', strength: 1.1 }, { f: fl + 2, kind: 'skid', who: 'Y', strength: .7 }, { f: fl + 5, kind: 'skid', who: 'Y', strength: .5 }); skids.push({ who: 'Y', from: fl, to: fl + 9 });
      blows.push({ n: 19, f, at: tf(f), scene: 'duel', by: tao, to: yue, kind: 'shove', on: 'body', name: 'the shove off the bind: she is thrown back', weight: 3, line: l, dir: [l[0], .2, l[1]], throws: 3.4, ref: 'RH 14.05', stop: 0 });
    }
    K('T', FR.whirl - 6, KT.guard); K('T', FR.whirl, KT.low, 'smooth', 'his blade swung down'); K('T', FR.whirl + 9, KT.high, 'smooth', 'and back to his shoulder'); K('T', FR.dash3 - 9, live(KT, 31, KT.high));
    // ---------------------------------------------------------------- IV: she comes again: a duck, a spin, a kick
    cut(20, FR.dash3, 'Y', 'diagonal', { parry: 'upright', air: { n: 7, up: .15, fly: .32 }, name: 'her diagonal off a dash, on his upright blade', ref: 'RH 12.60' });
    cut(21, FR.r3[0], 'Y', 'backhand', { parry: 'hanging', opts: { tall: .62 }, name: 'her backhand on his hanging blade' });
    cut(22, FR.r3[1], 'T', 'level', { on: 'air', opts: { tall: .8 }, dodge: { kind: 'duckSpin', parts: ['head'], dir: 1, clear: .1 }, name: 'his level cut; she ducks under it and spins', ref: 'RH 16.28' });
    cut(23, FR.r3[2], 'Y', 'level', { parry: 'low', gap: .78, give: .4, wind: 2, opts: { tall: .46 }, name: 'her level cut out of the spin, on his low blade', ref: 'RH 19.08' });
    cut(24, FR.r3[3], 'Y', 'overhead', { parry: 'high', parryAlong: .3, give: .3, weight: 3, opts: { tall: .9, step: .3 }, name: 'her overhead on his high blade' });
    const KB = FR.kick - FR.r3[4] - 3;
    const pk = cut(25, FR.r3[4], 'T', 'diagonal', { parry: 'upright', top: 1, bind: KB, name: 'his diagonal on her upright blade: a bind' });
    { // the kick: her sole on his middle; he is thrown 2.8 m onto his back, slides, and is up again in 16 frames (a hero)
      const f = FR.kick, l = lineOf(st.Y, st.T), tK = tf(f), right = [-l[1], l[0]];
      MK('T', Math.max(lastM.T, f - 6), st.T); st.T = along(st.T, l, -.5); MK('T', f - 2, st.T, { ease: 'smooth' }); // (he bears in through the bind: half the way to her kick is his)
      const kA = { x: st.T.x - l[0] * (.14 + kickY.sole.ahead) - right[0] * kickY.sole.side, z: st.T.z - l[1] * (.14 + kickY.sole.ahead) - right[1] * kickY.sole.side };
      const kickKeys = kickY.keys.slice(1, -1).map(k => ({ ...k, pose: (({ y, airborne, ...q }) => ({ ...q, crouch: -.02, armR: KY.guard.armR, elbowR: KY.guard.elbowR, wristR: KY.guard.wristR }))(k.pose) }));
      K('Y', f - 3, { ...KY.guard, hips: [0, .02, .05], lean: .06, spine: .02 }, 'smooth', 'up onto her left foot'); KS('Y', kickKeys, f); K('Y', f + 9, KY.guard, 'smooth');
      MK('Y', Math.max(lastM.Y, f - 7), st.Y); MK('Y', f - 3, kA, { ease: 'smooth', turn: 0 }); MK('Y', f + 6, kA); st.Y = kA;
      K('T', f - 2, add(lastP.T, { lean: -.06, hips: [0, -.03, 0] }), 'smooth'); MK('T', f, st.T);
      // (cineAcrobatics.roll: thrown off his feet, over his shoulders on the ground, and up on three points, sliding: RH 17.97-18.67)
      const to = along(st.T, l, 2.8), end = along(st.T, l, 3.4), f1 = f + 15, upAt = f1 + 12;
      acro('T', f, f1, lastP.T, { ...landed(W.T), ...ARM.T.out }, to, m => AC.roll({ ...m, back: true, apex: .42, fly: .36, drive: 1.15, tuck: { ...AC.tucked(m.q0), ...ARM.T.out }, fold: [.22, .8] }), { name: 'kicked: over his shoulders', ease: 'smooth' });
      K('T', f1 + 6, landed(W.T, 'slideLow'), 'out', 'skids'); K('T', upAt, KT.guard, 'smooth', 'he is up');
      MK('T', f1 + 6, end, { ease: 'out' }); st.T = end; skids.push({ who: 'T', from: f1, to: f1 + 7 });
      events.push({ f: f + 5, kind: 'land', who: 'T', strength: 1.1 }, { f: f + 10, kind: 'skid', who: 'T', strength: .6 }, { f: f1 + 1, kind: 'skid', who: 'T', strength: .6 });
      blows.push({ n: 26, f, at: tK, scene: 'duel', by: yue, to: tao, kind: 'kick', on: 'body', name: 'her kick: he is thrown', weight: 3, line: l, dir: [l[0], .25, l[1]], throws: 2.8, ref: 'RH 16.78', stop: 0, up: upAt });
    }
    // ---------------------------------------------------------------- V: one moving take: seven blows, a sweep he jumps, a bind
    cut(27, FR.r4[0], 'Y', 'diagonal', { parry: 'upright', air: { n: 8, up: .15, fly: .3 }, name: 'her diagonal off a run, on his upright blade', ref: 'HS 1:07.05' });
    cut(28, FR.r4[1], 'T', 'backhand', { parry: 'hanging', opts: { tall: .66 }, name: 'his backhand on her hanging blade' });
    cut(29, FR.r4[2], 'Y', 'low', { on: 'air', strike: 4, dodge: { kind: 'leap', parts: ['hips'], clear: -.1 }, name: 'her sweep at his legs; he is over it', ref: 'RH 19.08' });
    cut(30, FR.r4[3], 'T', 'overhead', { parry: 'high', parryAlong: .36, give: .3, weight: 3, air: { n: 11, up: .8, legs: 'leapTuck', fly: .15 }, opts: { tall: .8, step: .3 }, name: 'his overhead coming down, on her high blade', ref: 'RH 17.35' });
    cut(31, FR.r4[4], 'T', 'level', { parry: 'upright', wind: 2, opts: { tall: .62 }, name: 'his level cut on her upright blade', ref: 'HS 1:08.13' });
    cut(32, FR.r4[5], 'Y', 'rising', { parry: 'low', name: 'her rising cut on his low blade' });
    cut(33, FR.r4[6], 'Y', 'backhand', { parry: 'upright', bind: FR.off4 - FR.r4[6], opts: { tall: .66 }, name: 'her backhand on his upright blade: a bind', ref: 'HS 1:08.53' });
    K('T', FR.off4 + 3, KT.out.throwOff, 'smooth', 'he throws it off'); K('Y', FR.off4 + 3, add(KY.out.thrown, { headPitch: .05 }), 'smooth', 'her blade thrown off');
    // ---------------------------------------------------------------- VI: her level cut carries her into a duck as he turns over her (RH 10.43-11.63).
    // Her strike starts one frame before he leaves the ground and passes through where he stood.
    // Step in early and keep the lunge compact so her hips stay low through the cut. He goes up before travelling over her lowered head.
    const hv = cut(34, FR.barrel, 'Y', 'level', { on: 'air', close: 8, strike: 4, short: true, opts: { tall: .42, wide: .36, level: 'deep' }, dodge: { kind: 'over', parts: ['hips'], clear: .05 }, name: 'her level cut at his body off the throw-off; he goes over it and over her, flat in the air', ref: 'RH 10.43', extra: { smear: 2 } });
    { const l = [-hv.line[0], -hv.line[1]], f0 = FR.barrel - 3, f1 = f0 + OVER, fB = FR.barrel + 6, to = along(st.Y, l, 3.3), end = along(st.Y, l, 4.2); // (l: from him to her, the way he goes)
      const coil = { ...add(KT.guard, { hips: [0, .06, .2], lean: .3, headPitch: -.1 }), ...ARM.T.wide }; // (he sinks and springs, his blade out wide and level)
      acro('T', f0, f1, coil, landed(W.T), to,
        m => AC.barrel({ ...m, air: m.dur, apex: 1.35, drift: 1.9, level: [.3, .64], stand: .92, turns: 1, dir: -1, flat: { ...AC.laidOut(m.q0, { split: .8 }), legLz: -.3, legRz: .3, kneeR: .85, ...ARM.T.swept, armR: [.35, 1.45], elbowR: .1 },
          via: { ...AC.mixPose(m.q0, AC.tucked(m.q0), .6), lean: .2, ...ARM.T.wide } }), { name: 'flat in the air, turning', way: -1 }); // (via: his knees come up under him as he leaves the ground, over her blade, and his own blade goes out level to his side; only then is he laid out, over her. Level from the start he would be a beam at the height of her head)
      K('T', f1 + 8, landed(W.T, 'slideLow'), 'out', 'skids'); K('T', f1 + 13, add(KT.guard, { hips: [0, 0, .3], lean: .3 }), 'smooth', 'low');
      MK('T', f1 + 8, end, { ease: 'out' }); st.T = end; skids.push({ who: 'T', from: f1, to: f1 + 9 });
      events.push({ f: f1, kind: 'land', who: 'T', strength: 1.1 }, { f: f1 + 2, kind: 'skid', who: 'T', strength: .7 }, { f: f1 + 5, kind: 'skid', who: 'T', strength: .5 });
      // Carry the right hand across to her left. The stock duck parks the sword on her right,
      // so take only its drop and forward fold and keep the cut's stance and shoulder turn.
      const through = hv.c.through, duck = A.dodge(yue, { kind: 'duck', base: through }).pose;
      const low = S.armed(yue, { ...through, hips: [0, through.hips[1], duck.hips[2]], lean: duck.lean + .18, spine: duck.spine, headPitch: .1, twist: through.twist + .25 },
        { toward: [-.95, -.32, .28], extend: .94, blade: [-.66, -.08, -.75], flat: [0, 1, 0] });
      K('Y', FR.barrel + 3, low, 'out', 'ducks under his blade');
      K('Y', f1 - 2, add(low, { hips: [0, 0, .03], twist: .08 }), 'smooth', 'stays low until he clears her');
      K('Y', f1 + 5, KY.guard, 'smooth', 'rises and turns to him');
      holds.Y.push({ from: tf(FR.barrel + .5), to: tf(f1), turn: tf(9), way: 1 });
      blows.push({ n: 35, f: fB, at: tf(fB), scene: 'duel', by: tao, to: yue, kind: 'cut', plane: 'level', on: 'air', dodge: { who: yue, kind: 'duck' }, unfelt: true, aerial: true, name: 'his blade over her as he turns in the air; she ducks through her cut', weight: 2, line: l, dir: [l[0], 0, l[1]], ref: 'RH 10.60', stop: 0, smear: -9 }); // (smear: none: the fan of a blade that travels with a turning body is a sheet through him)
      Object.assign(yawAfter, { overFrom: f0, overTo: f1 });
    }
    // ---------------------------------------------------------------- VII: out of his landing he whirls round and comes in low, a spinning slash at her legs; she turns from it and dives away, head first, a hand down, over a shoulder, and comes up on a hand and a knee, round to him (the user's third picture: RH 17.53-18.67)
    cut(36, FR.roll, 'T', 'low', { on: 'air', skim: false, close: 13, whirl: -1, wind: 3, strike: 4, opts: { level: 'deep' }, dodge: { kind: 'diveAway', parts: ['hips'], clear: .12, far: 2.6, side: .5, n: 15, lead: 3 }, name: 'his low spinning slash out of the landing; she turns from it and dives away, over a shoulder', ref: 'RH 17.73' });
    // ---------------------------------------------------------------- VIII: he comes on with a level cut at her as she kneels; she springs over it and over his head (a forward somersault: RH 8.03-9.40), and lands behind him
    const lowY2 = add(KY.guard, { hips: [0, 0, .3], lean: .3 }), VLEAD = 3;
    const vt = cut(37, FR.vault, 'T', 'level', { on: 'air', skim: false, close: 10, strike: 4, short: true, opts: { tall: .44 }, dodge: { kind: 'vault', parts: ['chest'], stood: lowY2, clear: 0 }, name: 'his level cut at her as she kneels; she springs over it and over his head', ref: 'RH 8.50', extra: { smear: 3 } });
    { const l = vt.line, f0 = FR.vault - VLEAD, f1 = f0 + VAULT, to = along(st.T, l, -2.3, .4), G = KY.guard; // (l: from him to her; she comes down beyond him, over his free shoulder, not his blade's)
      K('T', FR.vault + 3, add(vt.c.through, { hips: [0, 0, .2], headPitch: -.3 }), 'out', 'his cut goes on under her'); K('T', FR.vault + 8, add(vt.c.through, { hips: [0, 0, .36], headPitch: -.45, lean: -.06 }), 'smooth', 'he looks up at her');
      acro('Y', f0, f1, add(lowY2, { hips: [0, .04, .06] }), { ...add(G, { hips: [0, .02, .3], lean: .34 }), ...ARM.Y.out }, to,
        m => AC.flip({ ...m, air: m.dur, apex: 2.2, drift: 1.5, back: false, tuck: { ...AC.tucked(m.q0), ...ARM.Y.out }, fold: [.22, .7], turn: [.5, .95] }), { name: 'over his blade and over his head', way: 1 });
      K('Y', f1 + 7, G, 'smooth');
      holds.T.push({ from: tf(FR.vault + 1), to: tf(f1 - 4), turn: tf(7), way: 1 }); // (he looks up at her until she is over; then he comes round)
      K('T', f1 - 2, lastP.T); K('T', f1 + 5, KT.guard, 'smooth', 'he comes round');
      events.push({ f: f1, kind: 'land', who: 'Y', strength: 1 });
      Object.assign(yawAfter, { vaultFrom: f0, vaultTo: f1 });
    }
    // ---------------------------------------------------------------- IX: he comes round with an overhead off a long step (he does not jump: nothing is swung at him); she dives aside, rolls over a shoulder, and is up (RH 16.83-17.33)
    cut(38, FR.chop, 'T', 'overhead', { on: 'air', skim: false, close: 7, strike: 4, opts: { tall: .8, step: .3 }, dodge: { kind: 'diveRoll', parts: ['head'], clear: .1, back: 1.0, side: 1.5, n: 12, lead: 3 }, name: 'his overhead off a long step; she dives aside, rolls, and is up', ref: 'RH 16.83' });
    K('T', FR.chop + 8, add(KT.guard, { hips: [0, 0, .2], lean: .16 }), 'smooth', 'he comes up out of it, his blade round to her');
    // ---------------------------------------------------------------- his cut as she rises; she spins away; they stand apart
    cut(39, FR.spin2, 'T', 'diagonalBack', { on: 'air', wind: 3, skim: false, close: 10, dodge: { kind: 'spin', side: -.7, back: 1.9, n: 10, dir: -1, clear: .3 }, name: 'his back-diagonal as she rises; she spins away', ref: 'RH 19.08' });
    const lowY = add(KY.low, { hips: [0, 0, .12], lean: .1 });
    K('T', FR.spin2 + 9, KT.guard, 'smooth'); K('T', FR.stare + 12, KT.high, 'smooth', 'his blade back to his shoulder'); K('T', FR.charge - 14, live(KT, 51, KT.high));
    K('Y', FR.spin2 + 13, KY.guard, 'smooth'); K('Y', FR.stare + 22, lowY, 'smooth', 'she sinks, her blade low'); K('Y', FR.charge - 8, live(KY, 52, lowY));
    // ---------------------------------------------------------------- X: his charge; the duck, the low wind-up held; the cut across his breastplate, and he is thrown back
    const dk = cut(40, FR.charge, 'T', 'level', { on: 'air', wind: 3, hold: 1, air: { n: 8, up: .15, fly: .32 }, opts: { tall: .8 }, dodge: { kind: 'duck', parts: ['head'], clear: .1, held: 3 }, name: 'his level cut off a charge; she ducks under it, and holds it low', ref: 'HS 1:09.10' });
    // (his blade carries on round to his far shoulder: the missed cut's own way, and his breastplate is open to hers)
    // (his arm only: a trunk that went back with it two frames before her cut would read as a dodge)
    const bw = KT.cut('backhand', { tall: .66 }).wind, round = { ...dk.c.through, armL: bw.armL, elbowL: bw.elbowL, wristL: bw.wristL ?? [0, 0, 0] }; K('T', Math.max(lastF.T + 2, FR.charge + 5), round, 'smooth', 'his blade carries round');
    const fC = FR.cut, tC = tf(fC), fL = fC + KNOCK;
    { // (his chest at the end of his own missed cut is lower than a standing man's: her cut is made at ITS height)
      place(tao, round, { ...st.T, yaw: S.facing(-dk.line[0], -dk.line[1]) }); tao.updateMatrixWorld(true); const y = tao.chest.localToWorld(v(0, .38, 0)).y - GY;
      const chest = { tall: +clamp(y / W.Y.H, .4, .72).toFixed(2) };
      // (THE ONE BLADE THAT THROWS A BODY: the user, 2026-12-19, on HS 1:09.4-1:10.9. A hero in armour, struck across the breastplate, is lifted off his feet and thrown back; cineSwordFight's rule for a blade in a body, "down where he stands", is for a regular soldier and is kept everywhere else.)
      const fin0 = cut(41, fC, 'Y', 'level', { on: 'body', wind: 1, short: true, opts: chest, taking: round, extra: { finisher: true, hero: true, hurt: 29, armour: true, throws: FLY, smearFrom: 1.4, smearStrength: .8 }, weight: 3, name: 'her cut across his breastplate: he is thrown back', ref: 'HS 1:09.40' });
      const l = fin0.line; // from her to him: the way the blow throws him
      // she: the cut goes on through and carries her a quarter turn and more round, off the line, into a deep lunge, her blade low and trailing toward him (HS 1:10.03-1:10.57: the attacker in a deep lunge at the lens, the struck man in the air beyond him); then she rises, comes round to him, and levels her blade at him across the yard
      const lunge = along(st.Y, l, -.3, -.5), yawL = S.facing(l[0], l[1]);
      yawAfter.turnY = (near(S.facing(l[1], -l[0]), yawL) - yawL) * 1.25; // (from facing him to facing the side she lunges to, and a quarter of that again)
      const lunged = S.grip(yue, { ...lib(W.Y, 'deepLunge'), armR: [-.6, .5], elbowR: .15, armL: [.8, -.5], elbowL: .6, headYaw: 0, headPitch: .12 }, { side: 'R', blade: [.1, .02, .99], flat: [0, 1, 0] }); // (the deep lunge of the sword references, her blade low and trailing behind her, toward him)
      K('Y', fC + 3, lunged, 'out', 'the cut goes on through and carries her round, into a deep lunge, her blade trailing'); K('Y', fC + 24, add(lunged, { hips: [0, 0, .02] })); K('Y', fC + 36, KY.guard, 'smooth', 'she rises, and comes round to him'); K('Y', fC + 50, S.armed(yue, KY.guard, { toward: [.08, .1, 1], extend: .96, blade: 'arm' }), 'smooth', 'her point on him');
      K('Y', FR.lowers + 6, lastP.Y); K('Y', FR.lowers + 20, KY.low, 'smooth', 'she lowers it'); K('Y', FR.bow + 4, live(KY, 41, KY.low)); K('Y', FR.bow + 14, add(KY.low, { headPitch: .18, lean: .05 }), 'smooth', 'she nods'); K('Y', FR.bow + 26, KY.low, 'smooth'); K('Y', FR.end, live(KY, 45, KY.low));
      MK('Y', fC, st.Y); MK('Y', fC + 4, lunge, { ease: 'out' }); MK('Y', FR.end, lunge); st.Y = lunge;
      // he: the blow lifts him off his feet and throws him back, arched, his legs ahead of him, his arms flung wide (HS 1:10.00-1:10.65); he lands in a wide crouch that faces her, his weight back, and skids on his heels; he is hurt; he stands again, and lowers his blade. Never forward.
      const to = along(st.T, l, FLY), end = along(st.T, l, FLY + SKID);
      const flung = q0 => ({ ...q0, crouch: 0, legL: 1.75, kneeL: 1.2, legLz: -.2, legR: 1.4, kneeR: 1.55, legRz: .22, lean: -.48, spine: -.26, twist: 0, tilt: 0, headPitch: -.3, headYaw: 0, ...armed(W.T, [2.8, .5], .1), armR: [.2, 1.45], elbowR: .2 }); // (HS 1:10.03-1:10.57: the trunk thrown back, the legs ahead of it and bent, both arms flung wide. His sword arm is thrown up and back, in the line of his arched body: out to his side it pointed at the lens and lay over his head)
      acro('T', fC, fL, round, braced(W.T, { hips: [0, -.06, .6], lean: .4, headPitch: -.38 }), to, m => AC.flip({ ...m, air: m.dur, apex: .8, turns: 0, tuck: flung(m.q0), fold: [.24, .7] }), { name: 'thrown back by the blow on his breastplate', ease: 'even' });
      const wd = A.wounded(tao, { side: 'R', base: KT.guard, into: KT.guard, held: 20 }), hurt = add(wd.pose, { lean: -.16, hips: [0, -.06, .16] }); // (hunched over the wound with his weight back on his heels)
      K('T', fL + SLIDE, braced(W.T, { hips: [0, -.14, .46], lean: .2 }), 'out', 'skids back on his heels, a long way, his eyes on her'); K('T', fL + SLIDE + 9, hurt, 'smooth', 'hurt: his free hand to the breastplate'); K('T', FR.stands - 14, add(hurt, { headPitch: -.12 }), 'smooth', 'he looks up at her'); K('T', FR.stands, KT.guard, 'smooth', 'he stands again');
      K('T', FR.lowers, KT.guard); K('T', FR.lowers + 12, KT.low, 'smooth', 'he lowers his blade'); K('T', FR.bow - 14, live(KT, 43, KT.low)); const bowed = add(KT.low, { headPitch: .2, lean: .2, hips: [0, .02, .02] }); K('T', FR.bow, bowed, 'smooth', 'he bows his head'); K('T', FR.end, bowed);
      MK('T', fL + SLIDE, end, { ease: 'out' }); MK('T', FR.end, end); st.T = end; skids.push({ who: 'T', from: fL, to: fL + SLIDE + 1 });
      events.push({ f: fL, kind: 'land', who: 'T', strength: 1.3 }, { f: fL + 2, kind: 'skid', who: 'T', strength: .9 }, { f: fL + 4, kind: 'skid', who: 'T', strength: .8 }, { f: fL + 6, kind: 'skid', who: 'T', strength: .6 }, { f: fL + 8, kind: 'skid', who: 'T', strength: .4 });
      Object.assign(yawAfter, { at: tC, knock: [fC, fL] });
    }

    // ---------------------------------------------------------------- marks that face each other; the played bodies
    const rawM = { Y: S.markPath(mk.Y), T: S.markPath(mk.T) };
    const posOf = k => t => { const o = over[k].find(o => t > o.from && t < o.to); const p = o ? o.place(t) : rawM[k](t); return [p.x, p.z]; };
    const faceM = { Y: S.markPath(mk.Y, { face: posOf('T') }), T: S.markPath(mk.T, { face: posOf('Y') }) };
    // after the cut that decides: her own cut carries her round (a quarter turn and more, toward the side she lunges to, in 3 frames), and she comes back round to him as she rises; he is thrown straight back and faces her throughout
    const spinY = t => yawAfter.turnY * (smooth(tC, tC + 3.5 * F, t) - smooth(tC + 26 * F, tC + 38 * F, t));
    // (a body that goes over the other's head: the one underneath keeps the heading it had until it is past, then turns to it the way that is given)
    const heldYaw = (k, m, t) => { for (const h of holds[k]) if (t > h.from && t < h.to + h.turn) { const y0 = faceM[k](h.from).yaw; return { ...m, yaw: t <= h.to ? y0 : lerp(y0, turned(y0, m.yaw, h.way), smooth(h.to, h.to + h.turn, t)) }; } return m; };
    const mark = {
      Y: t => { const m = heldYaw('Y', faceM.Y(t), t); return t <= tC ? m : { ...m, yaw: m.yaw + spinY(t) }; },
      T: t => heldYaw('T', faceM.T(t), t),
    };
    const base = { Y: sc.Y.perf(mark.Y), T: sc.T.perf(mark.T) };
    // the moves that turn a body over: the move's own pose from its take-off to its landing (its headings read from the marks, once)
    const moveOf = (k, o) => (o.fn ??= (() => { const y0 = mark[k](o.from).yaw; return o.make(y0, turned(y0, mark[k](o.to).yaw, o.way)); })());
    const perf = Object.fromEntries(['Y', 'T'].map(k => [k, t => { const o = over[k].find(o => t > o.from && t < o.to); return o ? moveOf(k, o).pose(t) : base[k](t); }]));
    const upOf = k => t => { const f = t / F; let u = 0; for (const a of airs[k]) if (f > a.f0 && f < a.f1) { const x = (f - a.f0) / (a.f1 - a.f0); u = Math.max(u, 4 * a.apex * x * (1 - x)); } const o = over[k].find(o => t > o.from && t < o.to); return o ? Math.max(u, o.dry.up(t)) : u; };
    const where = Object.fromEntries(['Y', 'T'].map(k => [k, t => { const p = posOf(k)(t); return { ...mark[k](t), x: p[0], z: p[1], up: upOf(k)(t) }; }]));
    return { keys: { Y: sc.Y.keys, T: sc.T.keys }, Y: perf.Y, T: perf.T, mark, where, stands, blows, events, skids, steps: { yue: base.Y.steps, tao: base.T.steps }, over, mk, airs };
  }
  let ST = stage(null); for (let i = 0; i < 2; i++) ST = stage(ST);
  const { blows, where } = ST, both = [yue, tao];

  /** The scene at scene time s (seconds): both bodies. */
  function scene(s) {
    yue.visible = tao.visible = true;
    for (const [fig, k] of [[yue, 'Y'], [tao, 'T']]) { const p = ST[k](s), sk = p.skid || p.rolling || ST.skids.some(q => q.who === k && s > tf(q.from) && s < tf(q.to));
      play(fig, p, s, p.lie ? { lie: p.lie } : sk ? { skid: true } : undefined); if (p.airborne) fig.userData.airborne = true; }
  }
  // where each blow meets what it meets (for sparks, the lens and the sound)
  for (const b of blows) {
    scene(b.at); for (const a of both) a.updateMatrixWorld(true);
    if (b.kind === 'cut' && b.on !== 'air') { const c = S.contact(b.by, b.to, b.on === 'body' ? { hands: false } : { on: b.on }); b.point = (c.point ?? b.to.chest.getWorldPosition(v(0, 0, 0))).toArray(); b.along = c.along ?? null; b.depth = c.depth ?? null; }
    else if (b.kind === 'cut') { const w = b.by.props.weapon; b.point = w.localToWorld(v(0, b.by.props.tip.position.y * .55, 0)).toArray(); }
    else if (b.kind === 'kick') b.point = A.soleOf(b.by, 'R').toArray();
    else b.point = b.to.chest.getWorldPosition(v(0, 0, 0)).toArray();
  }
  const film = s => warp.film(s);
  /** What the lens feels, in FILM time: no stop on steel (cineCamera.fightTier); the body blows shake it. */
  const impacts = blows.map(b => ({ t: film(b.at), weight: b.weight ?? 2, by: b.by.name, to: b.to.name, at: b.point, dir: b.dir, on: b.on, stop: 0, felt: true, ...(b.on === 'air' ? { shake: .015, punch: 0, roll: 0 } : b.on === 'blade' ? (b.weight >= 3 ? { shake: .11, punch: .035 } : { shake: .045, punch: .012, roll: .006 }) : { shake: .2, punch: .06 }) }));
  // dust: every landing and skid (scene time; the film reads the scene clock for them)
  const events = ST.events.map(e => { if (e.raw) return { t: e.t, kind: e.kind, at: e.at, dir: e.dir, strength: e.strength, n: e.kind === 'land' ? 14 : 5, low: .35, size: .55 };
    const t = tf(e.f), m = where[e.who](t), o = where[e.who === 'Y' ? 'T' : 'Y'](t), l = lineOf(o, m); return { t, kind: e.kind, at: [m.x, GY, m.z], dir: l, strength: e.strength, n: e.kind === 'land' ? 10 : 6, low: .3, back: .2, size: .5 }; });
  const direct = { duel: t => scene(warp(t)) };

  // ================================================================ the cameras (film time)
  const HY = W.Y.H, HT = W.T.H;
  const at = (k, t) => where[k](warp(t));
  /** A fighter's place for the lens, the jolt of a dash taken out of it (the mean over a tenth of a second either way). */
  const soft = (k, t, span = .1) => { let x = 0, z = 0, up = 0; for (let i = -2; i <= 2; i++) { const m = at(k, t + i * span / 2); x += m.x; z += m.z; up += m.up; } return { x: x / 5, z: z / 5, up: up / 5 }; };
  const mixK = (a, b, u) => { const o = {}; for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) { const x = a[key] ?? b[key], y = b[key] ?? a[key]; o[key] = typeof x === 'number' ? lerp(x, y, u) : u < .5 ? x : y; } return o; };
  /**
   * The lens, from keys: rig(f0, f1, [{ u, az, d, h, c, aim, up, fov, roll, lift }]) -> (t) => { pos, look, fov, roll }.
   *   az    degrees round from the line Yue -> Tao: 0 beyond Tao looking back, 180 behind Yue, 90 the side both sword hands are on
   *   c     where it turns about: 0 Yue, 1 Tao, .5 between; d: how far from there; h: the lens above the ground (m)
   *   aim   what it looks at (0 Yue, 1 Tao), `up` that high (m); lift: how much of a leap the look follows (0-1)
   *   roll  the Dutch tilt, degrees; abs: a scene frame: az is read from the pair's line as it was THEN (a shot through which they pass each other)
   */
  function rig(f0, f1, keys, { abs = null, span = .1, focus = null } = {}) {
    const t0 = filmOf(f0), t1 = filmOf(f1), K = keys.map((k, i) => ({ u: keys.length > 1 ? i / (keys.length - 1) : 0, ...k })), D0 = { az: 90, d: 5, h: .5, c: .5, aim: .5, up: 1.2, fov: 40, roll: 0, lift: .6 };
    const thAbs = abs === null ? null : (() => { const a = where.Y(tf(abs)), b = where.T(tf(abs)); return Math.atan2(b.z - a.z, b.x - a.x); })(); // (abs: the scene frame at which the pair's line is read, and kept)
    return t => {
      const u = clamp((t - t0) / (t1 - t0)); let a = K[0], b = K[0], k = 0;
      if (u >= K.at(-1).u) a = b = K.at(-1); else for (let i = 1; i < K.length; i++) if (u < K[i].u) { a = K[i - 1]; b = K[i]; k = ease((u - a.u) / (b.u - a.u)); break; }
      const p = { ...D0, ...mixK({ ...D0, ...a }, { ...D0, ...b }, k) }, Yp = soft('Y', t, span), Tp = soft('T', t, span);
      const th = thAbs ?? Math.atan2(Tp.z - Yp.z, Tp.x - Yp.x);
      const ang = th + p.az * D2R, cx = lerp(Yp.x, Tp.x, p.c), cz = lerp(Yp.z, Tp.z, p.c), lift = lerp(Yp.up, Tp.up, p.aim) * p.lift;
      return { pos: v(cx + Math.cos(ang) * p.d, GY + Math.max(.12, p.h), cz + Math.sin(ang) * p.d), look: v(lerp(Yp.x, Tp.x, p.aim), GY + p.up + lift, lerp(Yp.z, Tp.z, p.aim)), fov: p.fov, roll: p.roll * D2R, ...(focus ? { lens: { fstop: 4, focus: v(...focus) } } : {}) };
    };
  }
  /** Close on a point of the fight (the crossing of two blades): from `az` degrees round it, `d` off, drifting. */
  const onPoint = (f0, f1, pt, { az = 60, d = 1.5, h = 0, fov = 30, roll = 10, turn = 20, push = .2, fstop = 4, look = null, focus = null } = {}) => { const t0 = filmOf(f0), t1 = filmOf(f1), P = v(...pt), Lk = look ? v(...look) : P, Fc = focus ? v(...focus) : P; return t => { const u = clamp((t - t0) / (t1 - t0)), a = (az + turn * u) * D2R, dd = d * (1 - push * u); return { pos: v(P.x + Math.cos(a) * dd, P.y + h, P.z + Math.sin(a) * dd), look: Lk.clone(), fov, roll: roll * D2R * (1 - .5 * u), lens: { fstop, focus: Fc.clone() } }; }; };
  /**
   * Over a shoulder: the lens behind `near` ('Y' | 'T') at his head's height, looking at the other, and off to the side by as
   * much as leaves the near head `show` of the picture's width at its edge (a block head is a third of a body wide: stood
   * straight behind it, it is half the picture). side: +1 the side the sword hands are on, -1 the clear one.
   */
  const over = (f0, f1, near, { back = [3, 2.7], show = .15, side = -1, fov = [24, 22], roll = [5, 8], up = .62, h = .82 } = {}) => {
    const t0 = filmOf(f0), t1 = filmOf(f1), far = near === 'Y' ? 'T' : 'Y', HN = W[near].H, HF = W[far].H, half = .157 * HN;
    return t => {
      const u = ease(clamp((t - t0) / (t1 - t0))), N = soft(near, t), Q = soft(far, t), bk = lerp(back[0], back[1], u), fv = lerp(fov[0], fov[1], u);
      const L = Math.hypot(Q.x - N.x, Q.z - N.z) || 1, ux = (N.x - Q.x) / L, uz = (N.z - Q.z) / L, sg = side * (near === 'T' ? 1 : -1);
      const want = Math.atan(Math.tan(fv * D2R / 2) * 16 / 9) * (1 - 2 * show) + Math.atan(half / bk), g = s => Math.atan(s / bk) - Math.atan(s / (L + bk));
      let lo = 0, hi = Math.sqrt(bk * (L + bk)); if (g(hi) < want) lo = hi; else for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (g(m) < want) lo = m; else hi = m; }
      return { pos: v(N.x + ux * bk - uz * lo * sg, GY + h * HN, N.z + uz * bk + ux * lo * sg), look: v(Q.x, GY + up * HF + Q.up * .6, Q.z), fov: fv, roll: lerp(roll[0], roll[1], u) * D2R };
    };
  };
  /** A lens that stands in the WORLD (the references' slow beats: nearly still): from pos0 to pos1 ([x, metres over the ground, z]), looking at look(t) -> [x, metres over the ground, z]. */
  const worldCam = (f0, f1, pos0, pos1, look, { fov = 44, roll = [0, 0] } = {}) => { const t0 = filmOf(f0), t1 = filmOf(f1); return t => { const u = ease(clamp((t - t0) / (t1 - t0))), L = look(t); return { pos: v(lerp(pos0[0], pos1[0], u), GY + lerp(pos0[1], pos1[1], u), lerp(pos0[2], pos1[2], u)), look: v(L[0], GY + L[1], L[2]), fov, roll: lerp(roll[0], roll[1], u) * D2R }; }; };
  /** The pair's line (Yue -> Tao) at a scene frame, in degrees; a fighter's head then. */
  const thOf = f => { const a = where.Y(tf(f)), b = where.T(tf(f)); return Math.atan2(b.z - a.z, b.x - a.x) / D2R; };
  const headAt = (fig, f) => { scene(tf(f)); fig.updateMatrixWorld(true); return fig.head.getWorldPosition(v(0, 0, 0)).add(v(0, .3 * (fig.baseScale ?? 1), 0)).toArray(); };
  const shots = [], cams = {};
  const felt = cam => impactCam(cam, impacts, { tier: fightTier });
  /** A shot from scene frame f0 to the next one's: shot(name, f0, cam, { subject, face, two, whip, smear }). */
  const shot = (name, f0, cam, o = {}) => { let c = cam; if (o.two) c = twoSharp(c, yue, tao, { soft: 1.2 }); if (o.whip) c = fightWhip(c, { at: filmOf(f0), pan: o.whip, up: o.whipUp ?? 0 }); c = o.calm ? c : felt(c); cams[name] = c;
    shots.push({ at: filmOf(f0), f0, scene: 'duel', name, cam: c, look: 'natural', subject: o.subject ?? ['yue', 'tao'], ...(o.face ? { side: 'face' } : {}), ...(o.whip ? { smear: whipSmear(c) } : {}) }); };
  const bl = n => blows.find(b => b.n === n);

  // ---- the opening (HS 1:01.2: a slow push-in on the face over the blade, low, tilted; RH 11.85: over a shoulder)
  // (az for a face: 180 is straight in front of Tao, 0 of Yue; the clear side, away from both sword hands, is the far side of 180 for him and below 0 for her)
  shot('the yard before the gate: he bars it', FR.open, rig(FR.open, FR.wide, [{ az: 208, d: 6.0, c: 0, aim: .85, h: .45, up: 1.5, fov: 44, roll: 5 }, { az: 203, d: 4.5, c: 0, aim: .85, h: .5, up: 1.5, fov: 44, roll: 10 }]), { two: true, calm: true });
  shot('his face, the blade high', FR.wide, rig(FR.wide, FR.raise - 2, [{ az: 158, d: 3.4, c: 1, aim: 1, h: 1.2, up: .8 * HT, fov: 30, roll: -12 }, { az: 164, d: 2.8, c: 1, aim: 1, h: 1.1, up: .8 * HT, fov: 30, roll: -16 }]), { subject: ['tao'], face: true, calm: true });
  shot('over his shoulder: she brings her blade up', FR.raise - 2, over(FR.raise - 2, FR.go - 8, 'T', { back: [3.2, 2.9], show: .15, fov: [22, 20], roll: [5, 8], up: .6 }), { subject: ['yue'], calm: true });
  shot('her face, low', FR.go - 8, rig(FR.go - 8, FR.go + 4, [{ az: -28, d: 2.6, c: 0, aim: 0, h: .9, up: .78 * HY, fov: 30, roll: 14 }, { az: -22, d: 2.2, c: 0, aim: 0, h: .8, up: .79 * HY, fov: 30, roll: 18 }]), { subject: ['yue'], face: true, calm: true });
  // ---- I: one take (RH 1.23-4.18; HS 1:02.3-5.2): wide and low as she runs, swooping in for the lunge, round the pair through four contacts, close on the bind
  shot('I: the lunge and the first run, one take', FR.go + 4, rig(FR.go + 4, FR.off1 + 4, [
    { u: 0, az: 76, d: 8.2, h: .5, c: .5, up: 1.2, fov: 44, roll: 4 }, { u: .2, az: 70, d: 5.8, h: .35, c: .6, up: 1.25, fov: 44, roll: 10 }, { u: .42, az: 58, d: 5.0, h: .42, up: 1.3, fov: 42, roll: 14 },
    { u: .7, az: 108, d: 4.6, h: .55, up: 1.35, fov: 40, roll: -8 }, { u: 1, az: 132, d: 3.8, h: .9, up: 1.5, fov: 38, roll: -14 }]), { two: true });
  // (RH 2.87-3.20: his sweep from a crouch and her turn over it, seen low from his side: the whole turn of her body in profile against the sky)
  shot('I: low beside him: his sweep from a crouch; she turns over backwards, over it', FR.off1 + 4, rig(FR.off1 + 4, FR.hop + 7, [{ az: -58, d: 4.0, c: .8, aim: .4, h: .3, up: 1.15, fov: 46, roll: 10, lift: .5 }, { az: -68, d: 4.4, c: .7, aim: .3, h: .26, up: 1.2, fov: 46, roll: 16, lift: .5 }], { abs: FR.hop }), {});
  shot('over his shoulder: she lands, far off', FR.hop + 7, over(FR.hop + 7, FR.dash2 - 8, 'T', { back: [3.4, 3.1], show: .14, fov: [26, 24], roll: [-5, -8], up: .56 }), { subject: ['yue'], calm: true });
  // ---- II (HS 1:04.5-1:08.7): the dash in a whip, low side-on and tilted; then over her as he drives her at the lens; then round as she drives him
  shot('II: his dash, her duck, three contacts', FR.dash2 - 8, rig(FR.dash2 - 8, FR.r2[2] + 2, [{ az: 62, d: 5.8, h: .3, c: .4, up: 1.15, fov: 44, roll: -12 }, { u: .45, az: 78, d: 4.4, h: .32, up: 1.2, fov: 42, roll: -18 }, { az: 104, d: 4.1, h: .5, up: 1.3, fov: 42, roll: -10 }]), { two: true, whip: -40 });
  shot('II: past her shoulder as he drives her back', FR.r2[2] + 2, rig(FR.r2[2] + 2, FR.r2[5] + 5, [{ az: 232, d: 4.0, c: .3, aim: .6, h: 1.25, up: 1.3, fov: 42, roll: 8 }, { az: 246, d: 4.4, c: .3, aim: .58, h: 1.0, up: 1.25, fov: 42, roll: 14 }]), { two: true });
  shot('II: round them as she drives him', FR.r2[5] + 5, rig(FR.r2[5] + 5, FR.r2b[3] - 7, [{ az: -66, d: 4.4, h: 2.9, up: .9, fov: 42, roll: 12 }, { u: .6, az: -92, d: 3.9, h: 3.1, up: .9, fov: 42, roll: 4 }, { az: -118, d: 4.2, h: 3.3, up: .9, fov: 42, roll: -8 }]), { two: true });
  // ---- III (RH 7.77-11.83, 13.08-14.63): from the ground beside her up at his leap, slow at its top; the blow; the blades close, slow; she is thrown at the lens
  shot('III: from the ground beside her: her level cut; he leaps over it', FR.r2b[3] - 7, rig(FR.r2b[3] - 7, FR.leap - 2, [{ az: 116, d: 5.6, c: .42, aim: .55, h: .24, up: .6 * HT, fov: 46, roll: -14, lift: .7 }, { az: 121, d: 5.3, c: .42, aim: .58, h: .22, up: .62 * HT, fov: 46, roll: -18, lift: .7 }]), { two: true }); // (the swing his leap answers is in the shot before he leaves the ground; through the slow stretch the lens only drifts)
  shot('III: the blow lands', FR.leap - 2, rig(FR.leap - 2, FR.leap + 3.3, [{ az: 82, d: 4.4, h: .3, up: 1.6, fov: 40, roll: 14 }, { az: 90, d: 4.0, h: .32, up: 1.65, fov: 40, roll: 10 }]), { two: true });
  shot('III: the blades locked', FR.leap + 3.3, onPoint(FR.leap + 3.3, FR.leap + 6, bl(18).point, { az: thOf(FR.leap + 4) - 78, d: 3.0, h: -.75, fov: 34, roll: -12, turn: -5, push: .1, look: [bl(18).point[0] + Math.cos(thOf(FR.leap + 4) * D2R) * .4, bl(18).point[1] - .32, bl(18).point[2] + Math.sin(thOf(FR.leap + 4) * D2R) * .4], fstop: 5.6 }), { calm: true });
  shot('III: the shove: she is thrown back', FR.leap + 6, rig(FR.leap + 6, FR.shove + 19, [{ az: 140, d: 4.6, c: .2, aim: .2, h: .3, up: 1.1, fov: 44, roll: -6 }, { u: .5, az: 148, d: 4.4, c: 0, aim: 0, h: .28, up: 1.0, fov: 44, roll: -14 }, { az: 152, d: 3.4, c: 0, aim: 0, h: .3, up: .8, fov: 42, roll: -18 }], { span: .16 }), { subject: ['yue'] });
  shot('over her crouch: he whirls his blade', FR.shove + 19, over(FR.shove + 19, FR.dash3 - 14, 'Y', { back: [2.7, 2.4], show: .15, fov: [30, 28], roll: [8, 5], h: .52, up: .6 }), { subject: ['tao'], calm: true });
  shot('her face: she rises', FR.dash3 - 14, rig(FR.dash3 - 14, FR.dash3 - 5, [{ az: -26, d: 3.0, c: 0, aim: 0, h: .6, up: .58 * HY, fov: 30, roll: -16 }, { az: -20, d: 2.7, c: 0, aim: 0, h: .7, up: .66 * HY, fov: 30, roll: -20 }], { span: .04 }), { subject: ['yue'], face: true, calm: true });
  // ---- IV (RH 12.48-13.63, 15.02-17.33)
  shot('IV: her dash, two contacts', FR.dash3 - 5, rig(FR.dash3 - 5, FR.r3[0] + 3, [{ az: 112, d: 5.2, h: .3, c: .55, up: 1.15, fov: 44, roll: 14 }, { az: 96, d: 4.2, h: .36, up: 1.25, fov: 42, roll: 20 }]), { two: true, whip: 36 });
  shot('IV: from over them: she ducks under and spins', FR.r3[0] + 3, rig(FR.r3[0] + 3, FR.r3[2] + 3, [{ az: 96, d: 2.3, h: 5.6, up: .7, fov: 46, roll: 16 }, { az: 80, d: 1.9, h: 5.2, up: .7, fov: 44, roll: 44 }]), { two: true });
  shot('IV: low and round: her overhead, his answer, the bind', FR.r3[2] + 3, rig(FR.r3[2] + 3, FR.kick - 3, [{ az: 148, d: 4.2, h: .3, up: 1.3, fov: 42, roll: 10 }, { az: 126, d: 3.8, h: .36, up: 1.35, fov: 40, roll: 16 }]), { two: true });
  shot('IV: the kick', FR.kick - 3, rig(FR.kick - 3, FR.kick + 2, [{ az: 86, d: 4.3, h: .7, up: 1.1, fov: 40, roll: -15 }, { az: 92, d: 4.1, h: .68, up: 1.1, fov: 39, roll: -19 }]), { two: true });
  shot('IV: he is thrown at the lens', FR.kick + 2, rig(FR.kick + 2, FR.kick + 21, [{ az: 14, d: 6.2, c: 1, aim: 1, h: .25, up: .8, fov: 44, roll: 8 }, { u: .5, az: 10, d: 3.4, c: 1, aim: 1, h: .24, up: .5, fov: 44, roll: 14 }, { az: 8, d: 3.0, c: 1, aim: .8, h: .3, up: .9, fov: 42, roll: 10 }], { span: .16 }), { subject: ['tao'] });
  // ---- V: one take (HS 1:07.0-1:08.7): round the pair through seven blows, close at the bind
  shot('V: seven blows, one take', FR.kick + 21, rig(FR.kick + 21, FR.r4[6] + 2, [
    { u: 0, az: 150, d: 5.2, c: .3, h: .34, up: 1.1, fov: 44, roll: -8 }, { u: .22, az: 118, d: 4.6, h: .32, up: 1.25, fov: 43, roll: -14 }, { u: .5, az: 84, d: 4.4, h: .36, up: 1.4, fov: 42, roll: 6, lift: .7 },
    { u: .78, az: 58, d: 4.0, h: .46, up: 1.35, fov: 41, roll: 14 }, { u: 1, az: 40, d: 3.6, h: .7, up: 1.45, fov: 40, roll: 10 }]), { two: true });
  const xH = headAt(tao, FR.r4[6] + 4);
  shot('his face behind the crossed blades', FR.r4[6] + 2, onPoint(FR.r4[6] + 2, FR.off4 + 4, bl(33).point, { az: thOf(FR.r4[6] + 4) + 136, d: 1.9, h: -.1, fov: 30, roll: -12, turn: -8, push: .15, look: [lerp(bl(33).point[0], xH[0], .6), lerp(bl(33).point[1], xH[1], .6), lerp(bl(33).point[2], xH[2], .6)], focus: xH, fstop: 5.6 }), { subject: ['tao'], face: true });
  // ---- the slow stretches: the lens nearly still, as HS 1:09.4-1:10.6 has it (a slow drift, no orbit, no whip: the user, 2026-12-19)
  const closeFrom = FR.cut - 1.4, midSlow = FR.cut + .9, fLand = FR.cut + KNOCK - 1, LINE = { abs: FR.cut }; // (the slow motion begins on her low wind-up, in the shot of his charge: HS 1:09.20; the close shot has the blade's last hand's-breadth and its way across him)
  // ---- VI (RH 10.43-11.63, the user's first picture): thrown off, her level cut and his take-off, side-on and low; from the ground beside her as he goes over her blade and over her, flat and turning (slow motion); he lands on three points at the lens, and she comes up behind him
  const OVERL = { abs: FR.barrel };
  shot('VI: thrown off, her level cut at his body; he is off the ground before it arrives', FR.off4 + 4, rig(FR.off4 + 4, FR.barrel + 2.5, [{ az: 100, d: 4.8, c: .5, h: .3, up: 1.1, fov: 44, roll: 8 }, { az: 94, d: 4.4, c: .45, h: .28, up: 1.15, fov: 44, roll: 5 }], OVERL), { two: true });
  shot('VI: from the ground beside her: he goes over her blade and over her, flat in the air, turning', FR.barrel + 2.5, rig(FR.barrel + 2.5, FR.barrel + 10, [{ az: 198, d: 4.8, c: 0, aim: 0, h: .6, up: 1.54, fov: 50, roll: -7, lift: 0 }, { az: 204, d: 4.65, c: 0, aim: 0, h: .5, up: 1.58, fov: 50, roll: -4, lift: 0 }], OVERL), {});
  shot('VI: he lands on three points and skids; she comes up behind him', FR.barrel + 10, rig(FR.barrel + 10, FR.roll - 11, [{ az: 148, d: 4.9, c: 1, aim: .8, h: .28, up: .85, fov: 42, roll: 10, lift: .3 }, { u: .45, az: 152, d: 4.0, c: 1, aim: .7, h: .26, up: .8, fov: 42, roll: 14, lift: 0 }, { az: 155, d: 3.8, c: 1, aim: .65, h: .3, up: .95, fov: 42, roll: 12, lift: 0 }], OVERL), {});
  // ---- VII (RH 17.53-18.67, the user's third picture): close beside him as he whirls and his blade comes round low at her (RH 17.53-17.93); then the lens on the ground where she will come up: she dives at it, head first, a hand down, his blade reaching behind her; over a shoulder, and up on a hand and a knee (RH 17.97-18.67)
  shot('VII: beside him: he whirls, and his blade comes round low at her', FR.roll - 11, rig(FR.roll - 11, FR.roll - 2.5, [{ az: 64, d: 5.2, c: 1, aim: .6, h: .5, up: 1.0, fov: 44, roll: 9 }, { az: 56, d: 4.8, c: 1, aim: .5, h: .38, up: .85, fov: 44, roll: 13 }], { abs: FR.roll - 11 }), { two: true });
  { const y0 = where.Y(tf(FR.roll - 6)), y1 = where.Y(tf(FR.roll + 13)), l = lineOf(y0, y1), p0 = along(y1, l, .5, .6), p1 = along(y1, l, 1.9, .5); // (the lens draws back before her as she comes: 2.6 m from her as she leaves the ground, 1.9 m as she comes up)
    shot('VII: on the ground before her: she dives at the lens, his blade reaching behind her; over a shoulder, and up', FR.roll - 2.5, worldCam(FR.roll - 2.5, FR.roll + 14, [p0.x, .2, p0.z], [p1.x, .22, p1.z], t => { const a = at('Y', t), b = at('T', t); return [lerp(a.x, b.x, .2), .7, lerp(a.z, b.z, .2)]; }, { fov: 52, roll: [8, 3] }), {}); }
  // ---- VIII (RH 8.03-9.40): side-on and low as he comes on, his level cut at her, and she springs; from the ground as she goes over his blade and his head (slow motion at the top); she lands behind him
  const VAULTL = { abs: FR.vault };
  shot('VIII: low behind him: his blade goes out wide and comes round level at her as she kneels; she springs as it starts', FR.roll + 14, rig(FR.roll + 14, FR.vault + 1, [{ az: -46, d: 5.0, c: 1, aim: .45, h: .5, up: 1.05, fov: 46, roll: -6, lift: .3 }, { az: -38, d: 4.3, c: 1, aim: .5, h: .45, up: 1.25, fov: 46, roll: -10, lift: .3 }], VAULTL), { two: true }); // (from behind the man who cuts, on the side away from the evening sun: his blade is wound out beside him in the picture before she leaves the ground. Side-on from here his own body hid it)
  shot('VIII: from the ground: she goes over his blade and over his head', FR.vault + 1, rig(FR.vault + 1, FR.vault + 12, [{ az: 266, d: 5.3, c: 1, aim: 1, h: .22, up: 1.9, fov: 50, roll: -10, lift: 0 }, { az: 272, d: 5.1, c: 1, aim: 1, h: .22, up: 2.0, fov: 50, roll: -7, lift: 0 }], VAULTL), {}); // (from the side away from the evening sun: from the other, the sky behind her is its pale glow, a wash over the picture)
  shot('VIII: she lands behind him; he comes round', FR.vault + 12, rig(FR.vault + 12, FR.chop - 8, [{ az: 44, d: 5.8, c: 1, aim: .5, h: .32, up: 1.9, fov: 44, roll: -8, lift: .5 }, { u: .5, az: 38, d: 5.3, c: 1, aim: .5, h: .32, up: 1.2, fov: 44, roll: -11, lift: .3 }, { az: 32, d: 5.0, c: 1, aim: .5, h: .34, up: 1.15, fov: 44, roll: -12, lift: 0 }], VAULTL), { two: true });
  // ---- IX (RH 16.83-17.33): low, from the side she will dive to: his overhead off a long step, the blade coming down where she stood, her dive at the lens; then closer as she rolls and is up, him beyond her
  const CHOPL = { abs: FR.chop - 8 };
  shot('IX: low, from her side: his overhead off a long step; the blade comes down where she stood', FR.chop - 8, rig(FR.chop - 8, FR.chop + 3, [{ az: 252, d: 5.8, c: .3, aim: .5, h: .3, up: 1.5, fov: 44, roll: -10, lift: .5 }, { az: 244, d: 5.4, c: .3, aim: .45, h: .28, up: 1.1, fov: 44, roll: -16, lift: .3 }], CHOPL), {});
  shot('IX: she rolls over a shoulder and is up', FR.chop + 3, rig(FR.chop + 3, FR.chop + 14, [{ az: 264, d: 3.5, c: 0, aim: .3, h: .26, up: .7, fov: 42, roll: 12, lift: 0 }, { az: 256, d: 3.1, c: 0, aim: .32, h: .28, up: 1.0, fov: 42, roll: 6, lift: 0 }], CHOPL), {});
  shot('IX: his cut; she spins away', FR.chop + 14, rig(FR.chop + 14, FR.stare, [{ az: 104, d: 4.6, h: .34, c: .4, up: 1.2, fov: 44, roll: -8 }, { az: 86, d: 5.6, h: .4, c: .5, up: 1.2, fov: 44, roll: -3 }]), { two: true });
  shot('the yard, from high: they stand apart', FR.stare, rig(FR.stare, FR.stare + 18, [{ az: 94, d: 3.4, c: .5, aim: .5, h: 6.2, up: .6, fov: 40, roll: -5 }, { az: 86, d: 3.0, c: .5, aim: .5, h: 5.7, up: .6, fov: 40, roll: -10 }]), { two: true, calm: true });
  shot('his face: he will not let her by', FR.stare + 18, rig(FR.stare + 18, FR.stare + 32, [{ az: 160, d: 2.7, c: 1, aim: 1, h: 1.3, up: .8 * HT, fov: 28, roll: 10 }, { az: 164, d: 2.4, c: 1, aim: 1, h: 1.25, up: .8 * HT, fov: 28, roll: 13 }]), { subject: ['tao'], face: true, calm: true });
  shot('her face: still, her blade low', FR.stare + 32, rig(FR.stare + 32, FR.charge - 10, [{ az: -24, d: 2.4, c: 0, aim: 0, h: .75, up: .68 * HY, fov: 28, roll: -8 }, { az: -20, d: 2.1, c: 0, aim: 0, h: .75, up: .68 * HY, fov: 28, roll: -11 }]), { subject: ['yue'], face: true, calm: true });
  // ---- X (HS 1:09.0-1:10.98, the user's fourth picture): the charge wide at full speed; the cut close on his breastplate, slowed, the lens drifting; then low and wide and nearly still, slowed: she lunges at the lens, and behind her he is in the air, thrown back; he lands far back, crouched, and skids; across the yard he stands again
  shot('X: his charge; she ducks under it', FR.charge - 10, rig(FR.charge - 10, closeFrom, [{ az: 128, d: 5.0, c: .3, aim: .5, h: .3, up: 1.1, fov: 44, roll: -10 }, { u: .68, az: 109, d: 3.85, c: .4, aim: .45, h: .28, up: 1.0, fov: 42, roll: -17 }, { az: 107, d: 3.75, c: .4, aim: .45, h: .28, up: 1.0, fov: 42, roll: -18 }]), { two: true, whip: -36 }); // (its move is made by the frame the slow motion begins, on her low wind-up: in the last quarter second the lens all but stands)
  { const P = bl(41).point, th = thOf(FR.cut), c = Math.cos(th * D2R), s = Math.sin(th * D2R); // (HS 1:09.43-1:09.98: from over the attacker's sword shoulder, down onto the blade and the armour; the lens drifts a few degrees and closes a hand's breadth: it does not orbit. From her sword side: his own blade has gone round to the other)
    shot('X: over her sword shoulder: the blade across his breastplate', closeFrom, onPoint(closeFrom, midSlow, P, { az: th + 140, d: 2.25, h: .95, fov: 36, roll: 10, turn: -5, push: .08, look: [P[0] + c * .12, P[1] + .05, P[2] + s * .12], fstop: 5.6 }), { calm: true }); }
  { const y0 = where.Y(tf(FR.cut)), t0 = where.T(tf(FR.cut)), tE = where.T(tf(fLand + 12)), l = lineOf(y0, t0), p0 = along(y0, l, 1.75, 6.3), p1 = along(y0, l, 1.9, 6.15), aim = along(y0, l, 2.5, 0); // (across the line the blow throws him along, from the side away from the evening sun (build 13 looked into it from the other side: its pale glow was a wash over the whole picture): she is low on the left, her back to the lens, lunging away; he is in the air beyond her, going right, against the blue of the sky)
    shot('X: low and wide, across the line: her deep lunge, and he is in the air beyond her, thrown back', midSlow, worldCam(midSlow, fLand, [p0.x, .24, p0.z], [p1.x, .25, p1.z], () => [aim.x, 1.3, aim.z], { fov: 50, roll: [5, 7] }), {});
    const q0 = along(tE, l, -4.6, 2.0), q1 = along(tE, l, -4.4, 1.9); // (before him, on her side of him, low: he comes down facing the lens and slides away from it (HS 1:10.63-1:11.07). Builds 13-14 had this lens behind him: a back bent over, which read as a fall forward. It stands on the side of the wide before it and looks toward the wall, away from the pale sky.)
    shot('X: low, before him: he lands far back in a wide crouch and skids away on his heels', fLand, worldCam(fLand, FR.cut + 27, [q0.x, .3, q0.z], [q1.x, .34, q1.z], t => { const b = at('T', t); return [b.x, .95, b.z]; }, { fov: 44, roll: [6, 4] }), { subject: ['tao'] }); }
  shot('his face: hurt', FR.cut + 27, rig(FR.cut + 27, FR.cut + 42, [{ az: 172, d: 2.7, c: 1, aim: 1, h: 1.0, up: 1.32, fov: 30, roll: 8 }, { az: 168, d: 2.4, c: 1, aim: 1, h: 1.0, up: 1.36, fov: 30, roll: 10 }], LINE), { subject: ['tao'], face: true, calm: true });
  shot('over her shoulder: across the yard, he stands again', FR.cut + 42, over(FR.cut + 42, FR.lowers + 2, 'Y', { back: [3.0, 2.7], show: .15, fov: [27, 25], roll: [4, 2], up: .55 }), { subject: ['tao'], calm: true });
  shot('he lowers his blade', FR.lowers + 2, rig(FR.lowers + 2, FR.lowers + 24, [{ az: 200, d: 2.7, c: 1, aim: 1, h: 1.5, up: .72 * HT, fov: 36, roll: 4 }, { az: 196, d: 2.4, c: 1, aim: 1, h: 1.5, up: .72 * HT, fov: 34, roll: 2 }]), { subject: ['tao'], face: true, calm: true });
  shot('her face: she lowers hers', FR.lowers + 24, rig(FR.lowers + 24, FR.bow - 8, [{ az: -26, d: 2.6, c: 0, aim: 0, h: 1.4, up: .78 * HY, fov: 30, roll: -6 }, { az: -20, d: 2.2, c: 0, aim: 0, h: 1.4, up: .79 * HY, fov: 30, roll: -3 }]), { subject: ['yue'], face: true, calm: true });
  shot('before the gate he bows his head: the way is hers', FR.bow - 8, rig(FR.bow - 8, FR.end, [{ az: 214, d: 4.2, c: 0, aim: .6, h: 1.9, up: 1.1, fov: 38, roll: 3 }, { az: 208, d: 5.4, c: 0, aim: .6, h: 3.2, up: 1.0, fov: 38, roll: 0 }]), { two: true, calm: true });
  shots.sort((a, b) => a.at - b.at);

  const times = { T_END: DURATION, ...Object.fromEntries(Object.entries(FR).filter(([, x]) => typeof x === 'number').map(([k, x]) => ['T_' + k, filmOf(x)])), slow: SLOW.map(s => ({ name: s.name, from: s.t0, to: s.t1, rate: s.rate })) };
  return { direct, scene, shots, cams, blows, impacts, events, fighters: both, cuts: shots.map(s => s.at), warp, kits: { yue: KY, tao: KT }, times,
    marks: { where, at, stands: ST.stands, mark: ST.mark }, parts: { steps: ST.steps, skids: ST.skids, over: ST.over, airs: ST.airs, perf: { Y: ST.Y, T: ST.T }, keys: ST.keys } };
}
