// Bram's fights at the gate (The Age of Broken Blocks, episode 1, the siege: brokenFilmGemini4.js), blow by blow on the
// sword-fight kit (film/guides/SWORD_FIGHT.md sections 3-5; src/cinema/cineSwordFight.js on cineActing.js). The guards'
// own pairs stay on the film's battle table (brokenBattle.js: "createBattle is for the many"); these are the duels that
// matter, and the lens is on them: Bram against the End-Walker who comes through the gate at him, against a second who
// finished his man, and against Vex-Ahl.
//
// The rules (the user's review of 2026-11-27, SWORD_FIGHT.md): swings, not thrusts; every cut meets with the MIDDLE of
// its blade, edge-first, and is stood by standCut (nobody types a mark); most land on a blade or the board, each parry
// of its kind; a dodge starts with the strike; a blade that reaches a regular body puts it down where it stands
// (goDown); only a heavy blow on the board, a bash or a kick moves a man; the hero (Bram) is thrown by a kick and rises.
// Everything here is a pure function of time: the film poses the four figures with direct(t) while it owns them.
//
//   createGateDuel({ bram, e4, e1, vl }, { GY, pose, times: { B_, M_, N_, BRAM_DOWN }, GX, look }) ->
//     { direct(t), owns(fig, t), blows, impacts, events, times, shieldGone(t), marks }
//   pose(fig, w, t, q): how the film poses a figure (the director's act); look: Bram looks at it during his "Run!"
// The fight runs along z: the gate at +z (z about 78), the courtyard at -z; Bram faces +z.
import * as T from 'three';
import * as A from '../../cineActing.js';
import * as S from '../../cineSwordFight.js';
import { route } from '../../cineGait.js';

const F = 1 / 30;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const ease = k => { k = clamp(k); return k * k * (3 - 2 * k); }, smooth = (a, b, x) => ease((x - a) / (b - a));
const v = (x, y, z) => new T.Vector3(x, y, z);

// (build-critic round 02, N-15) The duel's heads were levelled here twice (levelHeadWorld after each pose, relevelHeads
// after the faces: the eye line's roll only). The film now holds every acting figure's head upright in the world as the
// last step of its frame (brokenFilmGemini4.js headsLast, body-acting's uprightHead: the nod and the roll); play() below
// calls the same uprightHead after each pose, so a study of these fights without the film's frame sees the same heads.

/**
 * The helpers a duel on the kit is written with (swordFightMoves.js script(), facingMarks, settle, inAt, stood), lifted
 * out of createGateDuel so that the gate's other pairs (brokenGatePairs.js) are written the same way (REVIEW-13-16, the
 * melee plan). duelTools({ GY, pose }) -> { play, live, script, facingMarks, settle, mk, inAt, stood, stands, place, L,
 * wide, share, tallAt, given, levelHead }.
 */
export function duelTools({ GY, pose }) {
  const add = A.addPose;
  // a fighter keeps his eyes level and on his man: the body-acting poses tip the head to one side (headRoll up to 0.26)
  // on top of the body's own tilt, which read in a fight as a cocked head (the user, 2026-11-28, of Bram in "The last
  // charge": "why is the commander's head tilted in a weird way"). The head takes out the body's tilt and keeps a fifth of
  // the pose's own roll; then it is held upright in the world (body-acting's uprightHead: the roll and the nod a swing's lean and twist give it).
  const levelHead = q => ({ ...q, headRoll: Math.max(-.06, Math.min(.06, (q.headRoll ?? 0) * .2)) - (q.tilt ?? 0) });
  const play = (fig, p, t, extra, { level = true } = {}) => {
    const r = A.resolve(fig, { y: GY }, p), q = levelHead(extra ? { ...r.q, ...extra } : r.q);
    pose(fig, r, t, q);
    if (level && !q.lie && !p.lie && !p.airborne && !q.fly && !p.fly) A.uprightHead(fig);
    return r;
  };
  const live = (kit, seed, base = kit.guard) => A.idle(seed, { base, kinds: ['shiftFoot', 'adjust'], energy: .7, alive: 1.5, rate: .6, period: 1.0, arms: .3, carry: kit.hand });
  /** One fighter's keys through an act: a phrase with the blade kept to its plane between every two keys, on feet that step (swordFightMoves.js script()). */
  function script(fig, t0, to, seed = 1, leads = A.SWING_LEAD) {
    const keys = []; let played = null;
    const body = () => {
      if (played) return played;
      const ph = S.phrase(fig, keys, { t0, life: S.breath(seed, .6), leads });
      const K = [...keys].sort((a, b) => a.f - b.f), all = []; for (let i = 1; i < K.length; i++) if (K[i].f > K[i - 1].f && K[i].pose !== K[i - 1].pose) all.push({ from: t0 + K[i - 1].f * F, to: t0 + K[i].f * F, ease: K[i].ease ?? 'smooth' });
      return (played = S.keepBlade(fig, ph, all));
    };
    const api = {
      key(f, p, e, name) { keys.push({ f, pose: p, ease: e, name }); return api; },
      keys(list, f0 = 0) { for (const k of list) keys.push({ ...k, f: f0 + k.f }); return api; },
      cut(c, f, { from, then = from, stopped = false, hold = 2, settle = 4, wind, top, strike, rebound = false } = {}) {
        const fr = { ...(wind !== undefined ? { wind } : {}), ...(top !== undefined ? { top } : {}), ...(strike !== undefined ? { strike } : {}) };
        if (!rebound) keys.push(...S.blowKeys(c, f, { from, then, stopped, hold, press: stopped ? 0 : .03, frames: { settle, ...fr } }));
        else keys.push(...S.blowKeys(c, f, { from, then: c.hit, stopped: true, hold, press: 0, frames: { settle: 0, ...fr } }).slice(0, -1), { f: f + hold + 5, pose: add(c.hit, { hips: [0, -.06, -.04], lean: -.1, spine: -.04 }), ease: 'out', name: 'rebound' }, { f: f + hold + 5 + settle, pose: then, ease: 'smooth', name: 'end' });
        return api;
      },
      blow(b, f, o) { keys.push(...S.blowKeys(b, f, o)); return api; },
      pose: t => body()(t),
      /** the keys as written, sorted (for a study: two keys on one frame, or out of order, are a mistake) */
      list: () => [...keys].sort((a, b) => a.f - b.f),
      perf(mark, { slack } = {}) { const fw = S.footwork(fig, body(), mark, { from: t0, to, ...(slack ? { slack } : {}) }); const fn = t => { const p = fw(t); if (p.x !== undefined) return p; const m = mark(t); return { ...p, x: m.x, z: m.z, yaw: m.yaw }; }; fn.steps = fw.steps; return fn; },
    };
    return api;
  }
  const facingMarks = (keysA, keysB, t0) => { const pa = S.markPath(keysA, { t0 }), pb = S.markPath(keysB, { t0 }); return [S.markPath(keysA, { t0, face: t => { const p = pb(t); return [p.x, p.z]; } }), S.markPath(keysB, { t0, face: t => { const p = pa(t); return [p.x, p.z]; } })]; };
  const settle = build => { let m = build(null); for (let i = 0; i < 2; i++) m = build(m); return m; };
  const mk = (f, m, o = {}) => ({ f, x: m.x, z: m.z, ...(m.turn !== undefined ? { yaw: m.turn } : {}), ...o });
  const inAt = (f, m) => [mk(f - 5, m, { ease: 'smooth' }), mk(f, m)];
  const stands = {}, stood = (name, st) => { stands[name] = { lands: st.lands, depth: st.depth == null ? null : +st.depth.toFixed(3), along: st.along ?? null, part: st.part, apart: +st.apart.toFixed(2), miss: st.taking?.miss ?? null }; return st; };
  const place = (fig, p, mark, t = 0) => play(fig, { ...p, x: mark.x, z: mark.z, yaw: mark.yaw }, t, undefined, { level: false });
  const L = { ground: GY, show: place };
  /** A swing for a giant: its middle key two frames before the contact instead of one (the audit's jump: an arm over 1.2 m in one frame is in two places). */
  const wide = c => ({ ...c, midAt: 2 });
  /** The height of a part of a figure posed at a mark, as a share of another figure's height (what kit.cut's `tall` is). */
  const share = (y, fig) => +(y / (fig.height * (fig.baseScale ?? 1))).toFixed(2);
  const tallAt = (target, p, mark, part, attacker, up = .38) => { place(target, p, mark); target.updateMatrixWorld(true); return +((target[part].localToWorld(v(0, up, 0)).y - GY) / (attacker.height * (attacker.baseScale ?? 1))).toFixed(2); };
  const given = (p, k = .07) => add(p, { hips: [0, -.04, k], lean: -.15, spine: -.08, headPitch: .1 });
  return { play, live, script, facingMarks, settle, mk, inAt, stood, stands, place, L, wide, share, tallAt, given, levelHead };
}

export function createGateDuel({ bram, e4, e1, vl }, { GY, pose, times, GX, look = null }) {
  const { B_, M_, N_, BRAM_DOWN } = times;
  const snapF = t => Math.round(t / F) * F;
  const KB = S.swordKit(bram, { hand: 'R', shield: true }), KB2 = S.swordKit(bram, { hand: 'R' }); // with the board (until it breaks) and without
  const K4 = S.swordKit(e4, { hand: 'R' }), K1 = S.swordKit(e1, { hand: 'R' }), KV = S.swordKit(vl, { hand: 'R' });
  const add = A.addPose, HB = bram.height * (bram.baseScale ?? 1);
  const { play, live, script, facingMarks, settle, mk, inAt, stood, stands, place, L, wide, share, tallAt, given } = duelTools({ GY, pose });
  /** How high Bram's board is in a pose (m above the ground): where a cut laid on it meets. */
  const boardY = (p, mark) => { place(bram, p, { ...mark, yaw: mark.yaw ?? Math.PI }); bram.updateMatrixWorld(true); return bram.props.shield.getWorldPosition(v(0, 0, 0)).y - GY; };
  const events = [], blows = [], impacts = [];
  const blow = o => { blows.push({ stop: 0, ...o }); impacts.push({ t: o.at, weight: o.weight ?? 2, by: o.by.name, to: o.to?.name, at: o.point, on: o.on, finisher: o.finisher, res: o.res, felt: true }); };
  const pointOf = st => (st?.point ? [st.point.x, st.point.y, st.point.z] : null);

  // ================================================================ Act A: Bram against the End-Walker who comes at him (E4)
  // He is braced behind the gate with the rank; it bursts; he steps up; E4 comes through and brings his blade down on the
  // board turned up to it (Bram driven back); Bram's diagonal on E4's high blade out of that block; the bash drives E4 a
  // metre; E4 circles while Bram shouts to the emperor, and comes again, his cut laid across the board; E4's cut at the
  // head, which Bram ducks; out of the duck Bram's rising cut goes through him (HS 1:09.100-1:10.567), and the End-Walker
  // goes down on his knees where he stands.
  // (13-17, build-critic round 01) in EXCHANGES, not a blow a second (SWORD_FIGHT.md R9: contacts 4-16 frames apart inside
  // an exchange, each cut out of the last parry, no return to a guard between them): the overhead, the diagonal 14 frames
  // later, the bash 12 after it; then the cut across the board, the head cut 10 frames later and the rising cut 9 after it.
  const TA = snapF(BRAM_DOWN), fA = n => TA + n * F, nA = t => Math.round((t - TA) / F);
  const FA0 = nA(B_ + .9), FE4 = nA(B_ + 1.2), FA1 = nA(B_ + 2.1333), FA2 = FA1 + 14, FA3 = FA2 + 12, FA4 = nA(B_ + 7.3333), FA5 = FA4 + 10, FA6 = FA5 + 9, FAEND = FA6 + 24;
  const braced = A.idle(11, { base: KB.takes.braced, kinds: ['shiftFoot'], energy: .5, alive: 1.4, arms: .3, carry: { L: 'board', R: 'rest' } });
  const pressed = A.blendPose(KB.takes.braced, KB.takes.crushed, .4);
  const boardUpFor = (attacker, cut, mark) => { place(attacker, cut.hit, mark); attacker.updateMatrixWorld(true); const e = Math.asin(clamp(S.heldDir(attacker, 'R').y, -.9, .9)); return S.aimBoard(bram, add(KB.P.shieldHigh, { hips: [0, -.02, .06] }), { normal: [0, Math.cos(e), Math.sin(e)], up: [0, Math.sin(e), -Math.cos(e)] }); };
  // (the End-Walkers stand 2.9 m and Vex-Ahl 3.4 m to Bram's 2.2: a cut at a share of their own height passes over his board; each is made at the board's height)
  const HIGH = add(KB.P.shieldHigh, { hips: [0, -.02, .06] });
  const c4 = { great: wide(K4.cut('overhead', { tall: share(boardY(HIGH, { x: GX, z: 72.4 }) + .05, e4), step: .3 })), across: K4.cut('diagonal', { close: true, tall: share(boardY(KB.takes.braced, { x: GX, z: 72.4 }), e4), across: 3 }) }; // (a close cut is laid a frame early and driven in: its middle key stays one frame out)
  const cA = { diag: KB.cuts.diagonal };
  const duck = A.dodge(bram, { kind: 'duck', base: KB.guard, then: false });
  const B0 = { x: GX, z: 71.0 }, B1 = { x: GX, z: 72.4 };
  const UP4 = boardUpFor(e4, c4.great, { x: GX, z: 74, yaw: 0 });
  // (build-critic round 02, 13-A/13-R: "Majesty, run!" was said with his body squared to E4 and filmed 60 degrees round, the
  //  side of his head and its cheek guard) for the line he turns his body to the emperor on the wall (38 degrees from E4,
  //  a turn offset on his mark, stepped by the footwork) and back to E4 after it; the face script lifts his head to him
  const G0f = nA(times.B_GO0 ?? -1), G1f = nA(times.B_GO1 ?? -1);
  const RUN_TURN = m => (G0f > FA3 + 8 && G1f + 12 < FA4 ? [mk(G0f, m), mk(G0f + 8, { ...m, turn: -.66 }, { ease: "smooth" }), mk(G1f, { ...m, turn: -.66 }), mk(G1f + 12, m, { ease: "smooth" })] : []);
  const stageA = prev => {
    const pB = (f, p) => (prev ? prev.B(fA(f)) : p), pE = (f, p) => (prev ? prev.E(fA(f)) : p);
    // (1) E4's overhead onto the board turned up to it; Bram stays at B1, E4 is stood
    const st1 = stood('A overhead on the board', S.standCut(e4, c4.great, bram, { on: 'board', pose: pE(FA1, c4.great.hit), taking: pB(FA1, UP4), mark: B1, line: [0, -1], at: fA(FA1), ...L }));
    const E1m = st1.attacker, BD = { x: B1.x, z: B1.z - .3 };
    // (2) Bram's diagonal on E4's high blade, out of the block (E4 stays; Bram steps in)
    const st2 = stood('A diagonal on the high blade', S.standCut(bram, cA.diag, e4, { on: 'blade', parry: 'high', gap: .48, pose: pB(FA2, cA.diag.hit), mark: E1m, line: [0, 1], at: fA(FA2), ...L }));
    const B2 = st2.attacker;
    // (3) the bash: the board's face on him; he is driven a metre
    const st3 = stood('A bash', S.standFor(bram, pB(FA3, KB.blows.bash.hit), e4, { taking: pE(FA3, K4.drawn), with: 'board', bite: -.005, stay: 'target', mark: E1m, line: [0, 1], aim: false, ...L, at: fA(FA3) }));
    const B3 = st3.attacker, E3m = { x: E1m.x, z: E1m.z + 1.0 };
    // (4) E4 comes again: his diagonal laid across the board (Bram stays where the bash left him)
    const st4 = stood('A diagonal across the board', S.standCut(e4, c4.across, bram, { on: 'board', pose: pE(FA4, c4.across.hit), taking: pB(FA4, KB.takes.braced), mark: B3, line: [0, -1], at: fA(FA4), ...L }));
    const E4m = st4.attacker;
    // (5) E4's level cut at Bram's head, stood for his head as he stands; made from a quarter metre further (a blade that passes 8 cm from a head is on it from the side)
    const head = wide(K4.cut('level', { tall: tallAt(bram, KB.guard, { ...B3, yaw: Math.PI }, 'head', e4, .25) }));
    const st5 = stood('A head cut he ducks', S.standCut(e4, head, bram, { on: 'body', parts: ['head'], taking: KB.guard, mark: B3, line: [0, -1], at: fA(FA5), ...L }));
    const E5m = { x: st5.attacker.x, z: st5.attacker.z + .25 };
    // (6) out of the duck, Bram's rising cut through his body, E4 as he is at the end of his own missed cut
    const st6 = stood('A rising cut through him', S.standCut(bram, KB.cuts.rising, e4, { on: 'body', parts: ['hips', 'chest'], pose: pB(FA6, KB.cuts.rising.hit), taking: pE(FA6, head.through), mark: E5m, line: [0, 1], at: fA(FA6), ...L }));
    const B6 = st6.attacker, TT = (m, st) => ({ ...m, turn: st.target.turn });
    // (while Bram shouts to the emperor, E4 circles: a step to one side and back, facing him)
    // (build-critic round 02, 13-A/13-R: in front of Bram E4 stood in the line from his face to every lens that could see
    //  it, so "Run!" was filmed 60 degrees round, the side of his head; tools/run-lens.mjs) E4 circles out to Bram's left
    //  through the line and back to his place for the cut across the board
    const E3a = { x: E3m.x + 1.4, z: E3m.z + .1 }, E3b = { x: E3m.x + 1.0, z: E3m.z + .25 };
    const [mB, mE] = facingMarks(
      [mk(0, B0), mk(FA0, B0), mk(FA0 + 24, B1, { ease: 'smooth' }), mk(FA1, TT(B1, st1)), mk(FA1 + 1, TT(B1, st1)), mk(FA1 + 5, BD, { ease: 'out' }), ...inAt(FA2, B2), mk(FA2 + 2, B2), ...inAt(FA3, B3), mk(FA3 + 6, B3), ...RUN_TURN(B3), mk(FA4, TT(B3, st4)), mk(FA5 + duck.start, B3), mk(FA6 - 3, B3), mk(FA6, B6, { ease: 'in' }), mk(FA6 + 8, B6), mk(FAEND, B6)],
      [mk(FE4, E1m), ...inAt(FA1, E1m), mk(FA2, TT(E1m, st2)), mk(FA3, E1m), mk(FA3 + 8, E3m, { ease: 'out' }), mk(FA3 + 44, E3a, { ease: 'smooth' }), mk(FA3 + 88, E3b, { ease: 'smooth' }), mk(FA4 - 14, E3m, { ease: 'smooth' }), ...inAt(FA4, E4m), ...inAt(FA5, E5m), mk(FA6, E5m)], TA);
    const up = UP4, under = add(KB.takes.crushed, { lean: .1, headPitch: -.2 }), driven = add(under, { lean: .04 }), heldLow = add(duck.pose, { hips: [0, 0, .02], twist: -.08 });
    const reb = add(c4.across.hit, { hips: [0, -.06, -.04], lean: -.1, spine: -.04 }); // (off the board his blade comes back with the body that struck: the head cut is made out of it)
    const sB = script(bram, TA, fA(FAEND), 3)
      .key(0, braced).key(FA0, braced).key(FA0 + 20, KB.takes.braced, 'smooth')
      .key(FA1 - 6, up, 'smooth', 'board up').key(FA1, add(up, { hips: [0, 0, .02] }), 'even').key(FA1 + 3, driven, 'out', 'driven')
      .cut(cA.diag, FA2, { from: driven, then: cA.diag.hit, stopped: true, hold: 2, settle: 0, wind: 4 })
      .blow(KB.blows.bash, FA3, { from: cA.diag.hit, then: KB.takes.braced, hold: 4, frames: { settle: 5 } })
      .key(FA3 + 16, braced, 'smooth').key(FA4 - 4, braced)
      .key(FA4 - 3, KB.takes.braced).key(FA4, add(KB.takes.braced, { lean: -.05 }), 'in').key(FA4 + 2, pressed, 'out', 'felt')
      .key(FA5 + duck.start, KB.guard, 'smooth').keys(duck.keys.slice(1), FA5)
      .cut({ ...KB.cuts.rising, wind: heldLow }, FA6, { from: heldLow, then: KB.cuts.rising.through, hold: 3, settle: 0, wind: 2, strike: 4 })
      .key(FA6 + 16, KB.guard, 'smooth', 'he stops').key(FAEND, live(KB, 7, KB.takes.braced));
    const sE = script(e4, TA, fA(FAEND), 4)
      .key(FE4, live(K4, 8))
      .cut(c4.great, FA1, { from: K4.guard, then: st2.taking, rebound: true, hold: 2, settle: 4, wind: 5, top: 3, strike: 5 })
      .key(FA2 - 1, st2.taking, 'out', 'high parry').key(FA2, st2.taking).key(FA2 + 2, given(st2.taking, .05), 'out')
      .key(FA3 - 4, K4.drawn, 'smooth').key(FA3 + 1, K4.drawn).key(FA3 + 3, K4.takes.bash, 'out', 'bashed').key(FA3 + 8, add(K4.takes.bash, { lean: .1, headPitch: -.4 }), 'out')
      .key(FA3 + 24, live(K4, 8), 'smooth', 'up again').key(FA4 - 12, live(K4, 8))
      .cut(c4.across, FA4, { from: K4.guard, then: reb, stopped: true, hold: 2, settle: 1, wind: 4, top: 2, strike: 4 })
      .cut(head, FA5, { from: reb, then: head.through, hold: 8, settle: 0, wind: 2, strike: 4 }).key(FA6 + 2, head.through);
    const B = sB.perf(mB), E = sE.perf(mE);
    return { mB, mE, B, E, st1, st2, st3, st4, st6, B6, E5m, sB, sE };
  };
  const SA = settle(stageA);
  const T_A6 = fA(FA6);
  const fallE4 = S.goDown(e4, { kind: 'cut', on: 'body', weight: 3 }, { kind: 'knees', stay: true, at: T_A6, from: SA.E(T_A6), mark: SA.mE(T_A6), dir: [0, 1], ground: GY });
  const e4At = t => (t <= T_A6 ? SA.E(t) : fallE4(t));
  blow({ at: fA(FA1), by: e4, to: bram, kind: 'cut', plane: 'overhead', on: 'board', res: 'block', stopped: true, weight: 3, point: pointOf(SA.st1), name: 'E4 overhead on the board' });
  blow({ at: fA(FA2), by: bram, to: e4, kind: 'cut', plane: 'diagonal', on: 'blade', parry: 'high', res: 'parry', stopped: true, weight: 2, point: pointOf(SA.st2), name: 'Bram diagonal on the high blade' });
  blow({ at: fA(FA3), by: bram, to: e4, kind: 'bash', on: 'body', res: 'hit', weight: 2, drives: 1.0, point: pointOf(SA.st3), name: 'Bram bash' });
  blow({ at: fA(FA4), by: e4, to: bram, kind: 'cut', plane: 'diagonal', close: true, on: 'board', res: 'block', stopped: true, weight: 2, point: pointOf(SA.st4), name: 'E4 diagonal across the board' });
  blow({ at: fA(FA5), by: e4, to: bram, kind: 'cut', plane: 'level', on: 'air', dodge: { who: bram, kind: 'duck' }, res: 'dodge', unfelt: true, weight: 1, name: 'E4 head cut, ducked' });
  blow({ at: T_A6, by: bram, to: e4, kind: 'cut', plane: 'rising', on: 'body', res: 'kill', weight: 3, point: pointOf(SA.st6), downs: 'knees', name: 'Bram rising cut through E4' });
  for (const e of fallE4.events ?? []) events.push({ ...e, n: 10, low: .3, size: .5 });
  events.push({ t: fA(FA1 + 1), kind: 'skid', at: [B1.x, GY, B1.z - .25], dir: [0, -1], strength: .7, n: 8, low: .3, back: .3, size: .5 }, { t: fA(FA3 + 2), kind: 'skid', at: [SA.st3.attacker.x, GY, SA.st3.attacker.z + 1.2], dir: [0, 1], strength: .6, n: 6, low: .3, back: .3, size: .45 });

  // ================================================================ Act B: the second End-Walker (E1), who has cut down his man and comes at Bram
  // His diagonal on Bram's hanging blade; Bram's overhead from that parry into his head and shoulder: he folds where he stands.
  const TB = snapF(B_ + 6.4), TBb = fA(FAEND), fB = n => TB + n * F, nB = t => Math.round((t - TB) / F); // (E1's act starts as he leaves his man; Bram's when he has finished E4)
  // (13-17) an exchange: his cut on Bram's blade and Bram's overhead out of that parry 12 frames later (it was 27)
  const FB1 = nB(M_ + 2.0333), FB2 = FB1 + 12, FBEND = nB(M_ + 6.2);
  // (build-critic round 02, 13-O / G13-02: the overhead's wind-up out of his high parry carried his blade back over his
  //  head and through his helmet, 0.12 m at 549.9, check-film-bodies) he cuts out of the parry on the diagonal from his
  //  sword shoulder instead: its wind-up is up beside the head, never over it (SWORD_FIGHT.md section 3, kit.cut planes)
  const c1 = { diag: wide(K1.cut('diagonal', { tall: .72 })) }, over = KB.cut('diagonal', { tall: .84 });
  const stageB = prev => {
    const pB = (f, p) => (prev ? prev.B(fB(f)) : p), pE = (f, p) => (prev ? prev.E(fB(f)) : p);
    const Bm = SA.B6;
    // E1's diagonal on Bram's hanging blade (Bram stays where he finished E4)
    const st1 = stood('B diagonal on the high blade', S.standCut(e1, c1.diag, bram, { on: 'blade', parry: 'high', gap: .25, pose: pE(FB1, c1.diag.hit), mark: Bm, line: [.2, -1], at: fB(FB1), ...L }));
    const Em = st1.attacker;
    // Bram's overhead into his head and shoulder (E1 stays at the end of his parried cut)
    const st2 = stood('B diagonal into him', S.standCut(bram, over, e1, { on: 'body', parts: ['chest', 'head'], pose: pB(FB2, over.hit), taking: pE(FB2, c1.diag.hit), mark: Em, line: [-.2, 1], at: fB(FB2), ...L }));
    const B2 = st2.attacker, TT = (m, st) => ({ ...m, turn: st.target.turn });
    const start = { x: GX - 2.4, z: 76.2 }; // (round 01, check-film-motion: at GX-0.9, 75.6 he stood 0.93 m from E4 through E4's last exchange, 547.3-548.3; now 2.5 m off, in the gate's passage) // (he has cut down his man behind the line and blinks back to the gate to come at Bram: build-critic round 01 moved the battle table's pairs back out of the two-shots)
    const [mB, mE] = facingMarks(
      [mk(0, Bm), mk(FB1, TT(Bm, st1)), mk(FB1 + 2, TT(Bm, st1)), ...inAt(FB2, B2), mk(FB2 + 10, B2), mk(FB2 + 30, { x: GX, z: B2.z }, { ease: 'smooth' }), mk(FBEND, { x: GX, z: B2.z })],
      [mk(0, start), mk(FB1 - 14, { x: Em.x - .5, z: Em.z + .3 }, { ease: 'smooth' }), ...inAt(FB1, Em), mk(FB2, Em), mk(FBEND, Em)], TB);
    const hang = st1.taking;
    const sB = script(bram, TB, fB(FBEND), 5)
      .key(0, live(KB, 7, KB.takes.braced)).key(FB1 - 6, KB.guard, 'smooth')
      .key(FB1 - 1, hang, 'out', 'high parry').key(FB1, hang).key(FB1 + 2, given(hang), 'out')
      .cut(over, FB2, { from: given(hang), then: over.through, hold: 3, settle: 0, wind: 4, top: 2 })
      .key(FB2 + 18, KB.takes.braced, 'smooth', 'back to the gate').key(FBEND, live(KB, 9, KB.takes.braced));
    const sE = script(e1, TB, fB(FBEND), 6)
      .key(0, K1.guard).key(FB1 - 12, live(K1, 10))
      .cut(c1.diag, FB1, { from: K1.guard, then: c1.diag.hit, stopped: true, hold: 3, settle: 0, wind: 4, strike: 5 }).key(FB2 + 1, c1.diag.hit);
    const B = sB.perf(mB), E = sE.perf(mE);
    return { mB, mE, B, E, st1, st2, B2 };
  };
  const SB = settle(stageB);
  const T_B2 = fB(FB2);
  const fallE1 = S.goDown(e1, { kind: 'cut', on: 'body', weight: 3 }, { kind: 'fold', at: T_B2, from: SB.E(T_B2), mark: SB.mE(T_B2), dir: [-.2, 1], ground: GY });
  const e1At = t => (t <= T_B2 ? SB.E(t) : fallE1(t));
  blow({ at: fB(FB1), by: e1, to: bram, kind: 'cut', plane: 'diagonal', on: 'blade', parry: 'high', res: 'parry', stopped: true, weight: 2, point: pointOf(SB.st1), name: 'E1 diagonal on the high blade' });
  blow({ at: T_B2, by: bram, to: e1, kind: 'cut', plane: 'diagonal', on: 'body', res: 'kill', weight: 3, point: pointOf(SB.st2), downs: 'fold', name: 'Bram diagonal into E1' });
  for (const e of fallE1.events ?? []) events.push({ ...e, n: 10, low: .3, size: .5 });

  // ================================================================ Act C: Vex-Ahl
  // He comes out of the dark at the gate; one great level sweep at the two guards who run at him (the film's battle table
  // throws g0 off his board and drops g5); Bram runs at him; the great overhead on the board turned up breaks it and
  // drives him back; his diagonal is caught on Vex-Ahl's upright blade; the kick throws him 1.3 body heights; he gets up
  // (the hero: the story has set him up for it), runs in again; his overhead on the high blade, a bind; his level cut on
  // the low blade, a bind; and the thrust that ends it, in slow motion (the film's clock): he folds where he stands.
  const TC = snapF(M_ + 4.4), fC = n => TC + n * F, nC = t => Math.round((t - TC) / F);
  const FSW = nC(M_ + 6.0), FRUN = nC(M_ + 6.3), FC1 = nC(M_ + 7.6), FC2 = nC(M_ + 8.9), FK = nC(M_ + 9.9), FRUN2 = nC(N_ + 1.2), FC3 = nC(N_ + 3.4), FC4 = nC(N_ + 4.5), FC5 = nC(N_ + 5.8), FCEND = nC(N_ + 12);
  const V0 = { x: GX, z: 78.6 }, V1 = { x: GX, z: 76.4 };
  const sweep = wide(KV.cut('level', { tall: .44 })), greatV = KV.cut('diagonal', { close: true, tall: share(boardY(KB.takes.braced, { x: GX, z: 74.8 }), vl), across: 3 }), cB2 = { diag: KB2.cut('diagonal', { tall: .85 }), over: KB2.cut('overhead', { tall: .95 }) };
  const THRUST = KV.aimed('thrust', [0, -.35, 1]); // (the kit's thrust is level at the giant's own shoulder, at Bram's head: aimed down, into his chest)
  const kickV = A.kick(vl, { side: 'R', tall: .45 }), kickKeys = kickV.keys.slice(1, -1).map(k => ({ ...k, pose: (({ y, airborne, ...q }) => ({ ...q, crouch: -.02, armR: KV.guard.armR, elbowR: KV.guard.elbowR, wristR: KV.guard.wristR }))(k.pose) }));
  const KICK = { kind: 'kick', on: 'body', weight: 3 };
  const UPV = KB.takes.braced; // (the great blow comes across the braced board)
  const stageC = prev => {
    const pB = (f, p) => (prev ? prev.B(fC(f)) : p), pV = (f, p) => (prev ? prev.V(fC(f)) : p);
    // the great overhead on the board turned up: Vex-Ahl stays at V1 (he waited there for Bram), Bram is stood
    const st1 = stood('C great diagonal across the board', S.standCut(vl, greatV, bram, { on: 'board', pose: pV(FC1, greatV.hit), taking: pB(FC1, UPV), stay: 'attacker', mark: V1, line: [0, -1], at: fC(FC1), ...L }));
    const BC1 = st1.target, BD = { x: BC1.x, z: BC1.z - .5 };
    // Bram's diagonal on Vex-Ahl's upright blade (Vex-Ahl stays; Bram steps in)
    const st2 = stood('C diagonal on the high blade', S.standCut(bram, cB2.diag, vl, { on: 'blade', parry: 'high', gap: .8, parryAlong: .32, pose: pB(FC2, cB2.diag.hit), mark: V1, line: [0, 1], at: fC(FC2), ...L }));
    const BC2 = st2.attacker;
    // the kick: Vex-Ahl's sole on Bram's chest (Bram stays where his cut was stopped)
    const VK = { x: BC2.x, z: BC2.z + .14 + kickV.sole.ahead };
    // Bram up again and in: his overhead on the high blade, then his level cut on the low blade (Vex-Ahl stays at V2)
    const V2 = { x: GX + .1, z: 76.2 };
    // (build-critic round 02, 13-B / G13-04: on his low parry the overhead's middle, at the height a 2.2 m man brings it down,
    //  could not be reached: the stand failed by 9.8 cm and as played 12-19 cm short) on his upright blade, 2.4 m apart: it
    //  lands at 0.5 of the blade (tools/study.mjs --stands; as played 1.9 cm off, his own blade clear of his body)
    const st3 = stood('C overhead on the upright blade', S.standCut(bram, cB2.over, vl, { on: 'blade', parry: 'upright', gap: 1.1, parryAlong: .32, pose: cB2.over.hit, mark: V2, line: [0, 1], at: fC(FC3), ...L }));
    const BC3 = st3.attacker;
    const lvl = KB2.cut('level', { tall: .7 });
    const st4 = stood('C level cut on the rising blade', S.standCut(bram, lvl, vl, { on: 'blade', parry: 'rising', gap: .4, parryAlong: .32, pose: lvl.hit, mark: V2, line: [0, 1], at: fC(FC4), ...L }));
    const BC4 = st4.attacker;
    // the thrust (the one of the act): Vex-Ahl's point into his body, Bram as he is at the end of his parried cut
    const st5 = stood('C thrust into him', S.standFor(vl, pV(FC5, THRUST.hit), bram, { taking: lvl.hit, stay: 'target', mark: BC4, line: [0, -1], aim: true, ...L, at: fC(FC5) }));
    const V5 = st5.attacker, TT = (m, st) => ({ ...m, turn: st.target.turn });
    const run0 = SB.B2 ? { x: GX, z: SB.B2.z } : { x: GX, z: 73 };
    const [mB, mV] = facingMarks(
      [mk(0, run0), mk(FRUN, run0), mk(FC1 - 10, BC1, { ease: 'smooth' }), mk(FC1, TT(BC1, st1)), mk(FC1 + 8, BD, { ease: 'out' }), ...inAt(FC2, BC2), mk(FK, BC2)],
      [mk(0, V0), mk(26, V1, { ease: 'smooth' }), mk(FC1, V1), mk(FC2, TT(V1, st2)), mk(FK - 6, VK, { ease: 'smooth' }), mk(FK + 6, VK), mk(FRUN2, V2, { ease: 'smooth' }), mk(FC3, TT(V2, st3)), mk(FC4, TT(V2, st4)), mk(FC5 - 6, V2), mk(FC5, V5, { ease: 'in' }), mk(FCEND, V5)], TC);
    const under = add(KB.takes.crushed, { lean: .1, headPitch: -.2 }), noBoard = KB2.guard;
    const sB = script(bram, TC, fC(FK + 1), 11)
      .key(0, live(KB, 9, KB.takes.braced)).key(FRUN, KB.takes.braced)
      .key(FC1 - 6, UPV, 'smooth', 'board up').key(FC1, add(UPV, { hips: [0, 0, .02] }), 'even').key(FC1 + 3, under, 'out', 'driven, the board broken').key(FC1 + 12, noBoard, 'smooth')
      .cut(cB2.diag, FC2, { from: noBoard, then: cB2.diag.hit, stopped: true, hold: 3, settle: 0, wind: 4 })
      .key(FK - 4, cB2.diag.hit).key(FK, add(KB2.guard, { lean: -.04 }), 'smooth');
    const sV = script(vl, TC, fC(FCEND), 12)
      .key(0, live(KV, 13))
      .cut(sweep, FSW, { from: KV.guard, then: sweep.through, hold: 4, settle: 8, wind: 6, top: 2, strike: 5 })
      .key(FC1 - 22, KV.guard, 'smooth')
      .cut(greatV, FC1, { from: KV.guard, then: KV.guard, rebound: true, hold: 2, settle: 6, wind: 6, top: 3, strike: 4 })
      .key(FC2 - 1, st2.taking, 'out', 'high parry').key(FC2, st2.taking).key(FC2 + 3, KV.guard, 'smooth')
      .key(FK - 4, KV.guard).keys(kickKeys, FK).key(FK + 10, live(KV, 14, KV.low), 'smooth') // (round 01, check-film-bodies: on his guard his own blade stood 0.12 m in his head while Bram got up and charged, 560.5-563.5; he waits with it low)
      .key(FC3 - 12, live(KV, 14, KV.low)).key(FC3 - 1, st3.taking, 'out', 'low parry').key(FC3, st3.taking).key(FC3 + 13, given(st3.taking, .05), 'out', 'the bind') // (round 01: the low wait held until 12 frames before the parry, and from the bind straight into the next parry: through the guard between, his blade crossed his own head)
      .key(FC4 - 1, st4.taking, 'out', 'rising parry').key(FC4, st4.taking).key(FC4 + 14, given(st4.taking, .04), 'out', 'the bind').key(FC4 + 18, KV.guard, 'smooth')
      .blow(THRUST, FC5, { from: KV.guard, then: KV.guard, hold: 10, frames: { wind: 5, strike: 4, settle: 8 } })
      .key(FCEND, live(KV, 15), 'smooth');
    const B = sB.perf(mB), V = sV.perf(mV);
    return { mB, mV, B, V, st1, st2, st3, st4, st5, BC2, BC4, VK };
  };
  const SC = settle(stageC);
  // the kick throws him back toward the courtyard; he gets up (he is the story's hero) and runs in again
  const T_K = fC(FK);
  const thrown = S.throwDown(bram, KICK, { at: T_K, from: [SC.BC2.x, SC.BC2.z], dir: [0, -1], dist: 2.6, apex: .4, slide: .5, ground: GY, yaw: Math.PI, lie: 40, from0: SC.B(T_K), rise: {} });
  // ... and up, and in: from where he lies to the place of his overhead, then the two cuts and the thrust (a second phrase)
  const TD = snapF(N_ + .2), fD = n => TD + n * F, nD = t => Math.round((t - TD) / F);
  const F3 = nD(N_ + 3.4), F4 = nD(N_ + 4.5), F5 = nD(N_ + 5.8), FDEND = nD(N_ + 12), RUN_F = 30;
  const lvl = KB2.cut('level', { tall: .7 });
  const stageD = prev => {
    const pB = (f, p) => (prev ? prev.B(fD(f)) : p);
    const st3 = SC.st3, st4 = SC.st4;
    const up = thrown.spot ? { x: thrown.spot[0], z: thrown.spot[1] } : { x: SC.BC2.x, z: SC.BC2.z - 2.6 };
    const B3 = st3.attacker, B4 = st4.attacker;
    const mB = S.markPath([mk(0, up), mk(nD(N_ + 1.2), up), mk(F3 - RUN_F, up), mk(F3 - 10, B3, { ease: 'smooth' }), mk(F3, B3), mk(F3 + 14, B3), ...inAt(F4, B4), mk(F5, B4), mk(FDEND, B4)], { t0: TD, face: t => { const p = SC.mV(t); return [p.x, p.z]; } });
    const sB = script(bram, TD, fD(FDEND), 16)
      .key(0, KB2.guard).key(nD(N_ + 1.2), KB2.guard)
      .cut(cB2.over, F3, { from: KB2.guard, then: cB2.over.hit, stopped: true, hold: 13, settle: 0, wind: 5, top: 2 })
      .key(F3 + 17, KB2.guard, 'smooth')
      .cut(lvl, F4, { from: KB2.guard, then: lvl.hit, stopped: true, hold: 14, settle: 0, wind: 4 })
      .key(F5 - 2, lvl.hit).key(F5, add(lvl.hit, { lean: -.02 }));
    const B = sB.perf(mB);
    return { mB, B };
  };
  const SD = settle(stageD);
  // (build-critic round 02, 13-D / G13-12: "The last charge" was 3 m at 1.3 m/s on stepping feet, a stroll) he stands up,
  // glares, and runs the last metres at his man (BODY_ACTING S4, a run from a route: cineGait route + runStyle, as the sword
  // test's act IV runs in, SWORD_FIGHT S8), and on the last stride his wind-up begins (R8: on his mark before the contact)
  const RUN_A = fD(F3 - RUN_F), RUN_B = fD(F3 - 10), RA = SD.mB(RUN_A), RB = SD.mB(RUN_B);
  const runIn = route([[RUN_A, RA.x, RA.z], [RUN_B, RB.x, RB.z, { yaw: RB.yaw }]], { leg: bram, accel: .18 });
  const T_C5 = fD(F5);
  const fallB = S.goDown(bram, { kind: 'thrust', on: 'body', weight: 3 }, { hero: false, kind: 'fold', at: T_C5, from: SD.B(T_C5), mark: SD.mB(T_C5), dir: [0, -1], ground: GY });
  const T_RISE = N_ + .2;
  const bramAt = t => {
    if (t < TBb) return SA.B(t);
    if (t < TC) return SB.B(t);
    if (t <= T_K) return SC.B(t);
    if (t < T_RISE) return thrown(t);
    if (t <= T_C5) return SD.B(t);
    return fallB(t);
  };
  const shieldGone = t => t > fC(FC1);
  blow({ at: fC(FSW), by: vl, to: null, kind: 'cut', plane: 'level', on: 'body', res: 'kill', weight: 3, name: 'Vex-Ahl sweep (g5 and g0: the battle table)' });
  blow({ at: fC(FC1), by: vl, to: bram, kind: 'cut', plane: 'diagonal', close: true, on: 'board', res: 'shatter', stopped: true, weight: 3, point: pointOf(SC.st1), name: 'Vex-Ahl great diagonal breaks the board' });
  blow({ at: fC(FC2), by: bram, to: vl, kind: 'cut', plane: 'diagonal', on: 'blade', parry: 'high', res: 'parry', stopped: true, weight: 2, point: pointOf(SC.st2), name: 'Bram diagonal on the high blade' });
  blow({ at: T_K, by: vl, to: bram, kind: 'kick', on: 'body', res: 'launch', weight: 3, throws: 2.6, hero: true, name: 'Vex-Ahl kick throws Bram' });
  blow({ at: fD(F3), by: bram, to: vl, kind: 'cut', plane: 'overhead', on: 'blade', parry: 'upright', res: 'parry', bind: 13, stopped: true, weight: 3, point: pointOf(SC.st3), name: 'Bram overhead on the upright blade' });
  blow({ at: fD(F4), by: bram, to: vl, kind: 'cut', plane: 'level', on: 'blade', parry: 'rising', res: 'parry', bind: 14, stopped: true, weight: 2, point: pointOf(SC.st4), name: 'Bram level cut on the rising blade' });
  blow({ at: T_C5, by: vl, to: bram, kind: 'thrust', on: 'body', res: 'kill', weight: 3, finisher: true, point: pointOf(SC.st5), downs: 'fold', name: 'Vex-Ahl thrust: Bram falls' });
  for (const e of [...(thrown.events ?? []), ...(fallB.events ?? [])]) events.push({ ...e, n: 12, low: .35, size: .55 });
  const vlAt = t => SC.V(t);

  // ================================================================ who the duel poses, and when
  const OWN = new Map([[bram, [TA, Infinity]], [e4, [fA(FE4), T_A6 + 1.45]], [e1, [TB, T_B2 + 1.45]], [vl, [TC, Infinity]]]);
  const owns = (fig, t) => { const w = OWN.get(fig); return !!w && t >= w[0] && t < w[1]; };
  const RUN_LINE = [times.B_GO0 ?? -1, times.B_GO1 ?? -1]; // Bram's "Majesty, run!": he looks up at the emperor
  // (build-critic round 02, G13-07: lying face down after the thrust his head, a cube wider than his chest is deep, sank
  //  into the carpet: his body is set 14 cm up and his head turned on its side)
  function direct(t) {
    if (owns(bram, t) && t >= RUN_A && t < RUN_B) { const w = runIn(t); pose(bram, w, t, { ...A.runStyle(w, { carry: 'weapon' }), y: GY }); A.uprightHead(bram); bram.userData.airborne = false; }
    else if (owns(bram, t)) { const p = bramAt(t), extra = {}; if (p.lie) extra.lie = p.lie; if (p.lie === 'front') Object.assign(extra, { y: GY + .14, headYaw: 1.1 }); if (look && t > RUN_LINE[0] && t < RUN_LINE[1]) Object.assign(extra, { look, lookAmt: .55 }); play(bram, p, t, Object.keys(extra).length ? extra : undefined); bram.userData.airborne = !!p.airborne; }
    if (owns(e4, t)) { const p = e4At(t); play(e4, p, t, p.lie ? { lie: p.lie } : undefined); if (t - fA(FE4) < .2) e4.userData.poof = true; if (t > T_A6 + 1.25) e4.userData.poof = true; }
    if (owns(e1, t)) { const p = e1At(t); play(e1, p, t, p.lie ? { lie: p.lie } : undefined); if (t - TB < .2 || t > T_B2 + 1.25) e1.userData.poof = true; }
    if (owns(vl, t)) { const p = vlAt(t); play(vl, p, t); if (t - TC < .2) vl.userData.poof = true; }
  }
  const timesOut = { TA, TB, TC, TD, T_A6, T_B2, T_K, T_C5, FIRST: fA(FA1), SWEEP: fC(FSW), SHATTER: fC(FC1), RISE: T_RISE, BRAM_FLAT: fallB.flat, BRAM_RELEASE: fallB.release };
  return { direct, owns, blows, impacts, events, stands, times: timesOut, shieldGone, marks: { bram: t => (t < TBb ? SA.mB(t) : t < TC ? SB.mB(t) : t <= T_K ? SC.mB(t) : t < T_RISE ? thrown(t) : SD.mB(t)), vl: t => SC.mV(t), e4: t => SA.mE(t), e1: t => SB.mE(t) } };
}
