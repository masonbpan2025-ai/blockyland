// The Alliance Rush, Acts III and IV (ANNOTATED_STORY-alliance-rush.md section 4): the meeting at knee height, blade on
// blade; the dragon's breath on the alliance's second line; and the single fights of the south wing with the beasts
// among them.
// The sword fights are the sword-fight test's own acts by its own moves (swordFightMoves.createMoves: one call a pair,
// solved at the test's origin and put on the field in a group), each filmed by the test's own lens for that moment,
// moved with the pair and NOT turned (round 02: the three places are side by side, so that no lens of one pair stands in
// another). A pair's clock runs on through the cut (segments: an act, from a film second, at a rate), so nobody waits
// between his shots. The blades' smears, the sparks, the sword that leaves a hand and the board that goes to planks are
// the sword-fight test's own effects (swordFightFilm.js), made here for each pair. The men a hoglin throws are
// cineBeastCharge's (beastToss, shoulderBowl on cineSwordFight.knockdown).
import * as T from 'three';
import * as A from '../cineActing.js';
import * as R from '../cineRide.js';
import * as SF from '../cineSwordFight.js';
import * as CS from '../cineCrowdShots.js';
import { fightWhip, whipSmear, impactCam } from '../cineCamera.js';
import { createBreakable } from '../cineMelee.js';
import { tuskToss, tuskTime, beastToss, shoulderBowl, laneGaps } from '../cineBeastCharge.js';
import { createMoves as swordMoves } from './swordFightMoves.js';
import { T as ST } from './swordFightStory.js';
import { v, F, clamp, lerp, smooth, yawOfBearing, headOf, few, cam, stander, runner, dropProp } from './hammerAnvilOpusKit.js';
import { HOG_RUN, HOG_SIZE } from './allianceRushPlan.js';
import { hasBoard } from './allianceRushCast.js';
import { S0 } from './allianceRushStory.js';
import { AL_WING, CHU_WING, HIT7 } from './allianceRushActsA.js';
import * as AB from '../cineArmyBattle.js';

const EAST = yawOfBearing(90), WEST = yawOfBearing(270);
const pulse = (t, a, b, c, d) => smooth(a, b, t) * (1 - smooth(c, d, t));
/** Where the three fights are (the middle of each pair), side by side from west to east, and where the alliance's second line falls back to after the breath. */
export const FIGHT_AT = { down: [.8, 48.8], shield: [6.6, 49.8], one: [17.5, 48.4] };
export const REGROUP = { LU2: [-16.0, 37.2], LU1: [-15.4, 38.6], Q2: [-16.2, 40.0], Q3: [-16.6, 41.6] };   // (2026-12-16, the scout's INTO: Q3 at [-16.5, 41.2], his board up over his head 10 cm in Q2's: 0.4 m further on)   // (5 m west of the line the dragon comes in on, 10 m and more from where it stands: under its wing as it lands, clear of its body, and of its tail when it rears)
const SPARK = [0xfff2a8, 0xffca66, 0xffffff], CLOTH = [0x5a4a3a, 0x6e5a46, 0x3a2e24], WOOD = [0x6a4424, 0x8a5b32, 0x1f5a62, 0x4a2e16];
const LO = { duel: ST.duel, shield: ST.shield, oneShot: ST.oneShot, down: ST.down }, HI = { duel: ST.shield, shield: ST.oneShot, oneShot: ST.down, down: ST.end };
const ACT_OF = tt => (tt < ST.duel ? 'swing' : tt < ST.shield ? 'duel' : tt < ST.oneShot ? 'shield' : tt < ST.down ? 'oneShot' : 'down');

export function createActsB(ctx, W) {
  const { GY, F: P, G, T: TT, E, beat, scene, DP } = ctx, pieces = {}, flat = () => GY;
  ctx.sparks ??= []; ctx.ticks ??= [];
  const snap = (t, list) => { for (const [who, emotion, o] of list) beat(t, who, emotion, { snap: true, ...(o ?? {}) }); };
  const ft = (id, s) => TT[id] + (s - S0[id]), sOf = (id, t) => S0[id] + (t - TT[id]);
  const f2 = n => ST.duel + n * F, f3 = n => ST.shield + n * F, f5 = n => ST.down + n * F, N = n => TT.meet + n * F;
  const shotOfT = t => { let id = null; for (const sh of ctx.CUT) if (t >= sh.at - 1e-9) id = sh.id; return id; };
  const edgeOf = fig => { const w = fig.props.weapon, len = fig.props.tip.position.y; return [w.localToWorld(v(0, len * .22, 0)), w.localToWorld(v(0, len, 0))]; };

  // ================================================================== the three pairs
  const mk = (k, at, q, r) => ({ k, at, q, r, segs: [], mod: null });
  const PD = mk('down', FIGHT_AT.down, P.LS1, P.CL1), PS = mk('shield', FIGHT_AT.shield, P.Q1, P.CL2), PO = mk('one', FIGHT_AT.one, P.C3, P.PG1), PAIRS = [PS, PD, PO];
  for (const p of PAIRS) {
    p.group = new T.Group(); p.group.name = `pair ${p.k}`; scene.add(p.group);
    p.MV = swordMoves({ balin: p.q, raider: p.r }, { GY, act5Step: true, act3Back: .4, pose: (fig, w, t, q) => { if (!p.mod?.(fig, w, t, q)) ctx.poseRaw(fig, w, t, q); } });
    p.group.add(p.q, p.r); p.group.position.set(p.at[0], 0, p.at[1]); p.group.updateMatrixWorld(true);
    p.q.userData.pairAt = p.at; p.r.userData.pairAt = p.at;
    p.sweeps = [SF.createSweep(scene, { color: 0xdfefff }), SF.createSweep(scene, { color: 0xffe0b0 })];
    // a segment: the act, the film's second it is played from and to, the test's second at `from`, and the rate
    p.seg = (act, from, to, k0, rate = 1) => p.segs.push({ act, from, to, k0, rate, clock: t => k0 + (t - from) * rate, lo: LO[act], hi: HI[act] });
    p.segAt = t => p.segs.find(x => t < x.to - 1e-9) ?? p.segs.at(-1);
    /** The test's second (its film time) for the film's second t. */
    p.clock = t => { const sg = p.segAt(Math.max(t, p.segs[0].from)); return clamp(sg.clock(t), sg.lo, sg.hi - .001); };
    /** The film's second of a second of the test's film time in an act (null: this cut does not play it). */
    p.filmOf = (act, tt) => { for (const sg of p.segs) { if (sg.act !== act) continue; const t = sg.from + (tt - sg.k0) / sg.rate; if (t >= sg.from - 1e-6 && t < Math.min(sg.to, p.last) - 1e-6) return t; } return null; };
  }
  const MS = PS.MV.times, MD = PD.MV.times, MO = PO.MV.times;
  // ---- the clocks. LS1 and CL1: the duel's exchange from its 78th frame (their runs end on its marks), the first clash
  // (frame 92) 42 frames into the meeting; on through its bind and its thrust while the lens is on the breath and the
  // board; then the last act, its first 24 frames a little slowly behind the bash and the kick, and by the film's clock
  // from the cut behind his back to the end of the slow motion.
  PD.seg('duel', N(28), N(147), f2(78)); PD.seg('down', N(147), TT.back, f5(0), 24 / 40); PD.seg('down', TT.back, Infinity, f5(24)); PD.last = E.slow;
  // Q1 and CL2: the board's act. They close on guard (its first 44 frames in 56) and the cut across the board lands as the
  // fire comes down; the bash's shot begins on its 84th frame.
  PS.seg('shield', N(51), N(107), f3(0), 44 / 56); PS.seg('shield', N(107), Infinity, f3(44)); PS.last = E.kick;
  // C3 and PG1: the one shot through the blow, from 10 frames before the leap.
  PO.seg('oneShot', TT.leap, Infinity, MO.T_TK - 10 * F); PO.last = E.onBack;
  for (const p of PAIRS) p.from = p.segs[0].from;
  if (Math.abs(PS.clock(TT.bash) - f3(84)) > 1e-3 || Math.abs(PD.clock(TT.duck) - f5(46)) > 1e-3 || Math.abs(PD.clock(TT.clashB) - f2(97)) > 1e-3) throw new Error(`allianceRushActsB: the pairs' clocks do not meet the cut (bash ${PS.clock(TT.bash)}, duck ${PD.clock(TT.duck)}, clashB ${PD.clock(TT.clashB)})`);
  /** The battle's second of a film second (allianceRushFilm.js sOf, without its hit-stops). */
  const sAt = t => { const id = shotOfT(t); return id === 'slow' ? S0.slow + (PD.MV.warp(PD.clock(t)) - PD.MV.warp(PD.clock(TT.slow))) : sOf(id, t); };
  const placeOf = (p, side, t) => { const tt = p.clock(t), m = side === 'q' ? p.MV.marks.whereA(tt) : p.MV.marks.whereB(tt); return { x: m.x + p.at[0], z: m.z + p.at[1], yaw: m.yaw }; };

  // ---- the loser's sword (the down act): a twin of it falls from the frame he lets go (the kit's drops), in the world's own frame
  { const d = PD.MV.drops[0]; let fn = null; PD.dropHide = () => fn?.hide?.();
    PD.drop = tt => { const sc = PD.MV.warp(tt); if (sc < d.at) { fn?.hide?.(); return; } fn ??= dropProp(scene, d.fig.props.weapon, ss => PD.MV.direct.down(PD.MV.warp.film(ss)), d.at, [d.dir[0] * .6, d.dir[1] * .6], GY); fn(sc); }; }
  // ---- C3 under the axe: the kit's bearer gets up again (its hero does); a regular soldier of this battle stays where the blow put him.
  // PG1 over him: his axe up, the roar (the cheer of the body-acting kit, for his left hand).
  { const c3fall = A.collapse(P.C3, { at: MO.T_BLOW, kind: 'guard', from: PO.MV.parts.bearer4(MO.T_BLOW), mark: PO.MV.marks.whereA(MO.T_BLOW), dir: [1, 0], ground: GY });
    const ROAR = A.mirrorPose(A.posesFor(P.PG1).cheer), R0 = MO.T_BLOW + 13 * F;
    PO.mod = (fig, w, t) => {
      if (fig === P.C3 && t > MO.T_BLOW) { const pa = c3fall(t), r = A.resolve(fig, { y: GY }, pa); ctx.poseRaw(fig, r, t, pa.lie ? { ...r.q, lie: pa.lie } : r.q); return true; }
      if (fig === P.PG1 && t > R0) { const base = PO.MV.parts.striker4(t), k = smooth(R0, R0 + 7 * F, t), r = A.resolve(fig, { y: GY }, A.blendPose(base, { ...base, ...ROAR, headPitch: -.2 + .05 * Math.sin(t * 9) }, k, fig)); ctx.poseRaw(fig, r, t, r.q); return true; }
      return false; };
    PO.board = tt => { P.C3.props.shield.visible = tt < MO.T_BREAK; };
    for (const e of c3fall.events ?? []) { const t = PO.filmOf('oneShot', e.t); if (t !== null) ctx.events.push({ ...e, at: [e.at[0] + PO.at[0], GY + .1, (e.at[2] ?? e.at[1]) + PO.at[1]], t: sAt(t), n: 12, low: .35, size: .55 }); } }
  // ---- the board in planks: four boards of its own colours, thrown from where it is on the frame it breaks, that lie where they land (cineMelee.createBreakable)
  { const tB = PO.filmOf('oneShot', MO.T_BREAK), sh = P.C3.props.shield, bd = SF.boardOf(sh);
    PO.MV.direct.oneShot(MO.T_BREAK - F); sh.updateWorldMatrix(true, true);
    const C = sh.localToWorld(v(0, bd.face, 0)), X = sh.localToWorld(v(1, bd.face, 0)).sub(C).normalize(), L = sh.localToWorld(v(0, bd.face, 1)).sub(C).normalize(), yaw = Math.atan2(L.x, L.z), wide = bd.half[0] * 2 / 4;
    const planks = [0, 1, 2, 3].map(i => { const c = C.clone().addScaledVector(X, (i - 1.5) * wide); return { size: [wide - .012, .05, bd.half[1] * 2], at: [c.x, c.y, c.z], yaw, color: i % 2 ? 0x163f46 : 0x1f5a62 }; });
    const wreck = createBreakable(scene, { pieces: planks, breakAt: tB, hit: [C.x, C.y, C.z], dir: [1, .15], radius: Infinity, ground: GY, energy: .42, seed: 5, hidden: true, name: 'C3 board in planks' });
    ctx.ticks.push(t => wreck.update(t)); PO.wreck = wreck; PO.breakAt = tB;
    ctx.sparks.push({ t: tB, at: [C.x, C.y, C.z], dir: [1, .4, .2], count: 26, speed: [2, 5], spread: 1.1, up: .5, size: [.04, .1], colors: WOOD, life: 3, seed: 33 }); }

  // ---- the pairs' dust on the battle's clock, their blows for the sound and the shake, and the sparks where steel meets steel or a board (film time)
  for (const p of PAIRS) { const o = p.at, MV = p.MV, film = tt => p.filmOf(ACT_OF(tt), MV.warp.film(tt));
    for (const e of MV.events ?? []) { const t = film(e.t); if (t === null) continue; const a3 = e.at.length === 3 ? [e.at[0] + o[0], e.at[1], e.at[2] + o[1]] : [e.at[0] + o[0], GY + 1.1, e.at[1] + o[1]];
      if (e.kind === 'land' || e.kind === 'skid') ctx.events.push({ ...e, at: a3, t: sAt(t) });
      if (e.kind === 'break') ctx.events.push({ t: sAt(t), kind: 'land', at: a3, dir: [1, 0], strength: 1, n: 10, low: .1, back: .1, size: .26, splinter: true }); }
    for (const b of MV.blows ?? []) { const t = film(b.at); if (t === null) continue; const at = [b.point[0] + o[0], b.point[1], b.point[2] + o[1]], steel = b.on === 'blade' || b.on === 'board';
      ctx.impacts.push({ t, weight: b.on === 'air' ? 1 : b.kind === 'kick' || b.kind === 'bash' || b.on === 'body' ? 3 : (b.weight ?? 2), at, dir: [b.dir?.[0] ?? 1, 0, 0], name: `${p.k}: ${b.name ?? b.kind}`, on: b.on, kind: b.kind, pair: p.k });
      // (2026-12-16, the skill tests' own contacts: the bash and the kick are body blows: the board and the sole on him, and at the kick his guard within the kicker's reach, as the sword-fight test declares them)
      if (b.on === 'body' && (b.kind === 'bash' || b.kind === 'kick') && b.by?.name && b.to?.name) (ctx.solidsAllow ??= []).push({ a: b.by.name, b: b.to.name, from: t - (b.kind === 'kick' ? .1 : .05), to: t + .2, why: `${b.name ?? b.kind}: a body blow, the board and the sole on him` });
      if ((b.kind === 'cut' || b.kind === 'thrust') && b.on !== 'air') ctx.sparks.push({ t, at, dir: [b.dir?.[0] ?? 1, .5, 0], count: steel ? (b.weight >= 3 ? 22 : 12) : 8, speed: steel ? [2.2, 5.2] : [1.2, 2.6], spread: .8, up: .45, size: [.02, .04], colors: steel ? SPARK : CLOTH, life: .5, seed: 7 + ctx.sparks.length }); } }

  // ---- when a fight is over the man who is down stays where he fell, and the other runs on into the battle (each on the battle's clock, from where his act left him)
  const onward = (p, side, s0, d1, d2, secs = 2.4) => { const fig = side === 'q' ? p.q : p.r, m = placeOf(p, side, p.last - F), left = fig.userData.hand === 'L';
    const go = runner(ctx, fig, [[s0, m.x, m.z], [s0 + .4, m.x + d1[0], m.z + d1[1]], [s0 + secs, m.x + d2[0], m.z + d2[1]]], { carry: hasBoard(fig) ? 'shield' : 'weapon', who: A.groupRun(3, 41)[p === PS ? 0 : p === PD ? 1 : 2], weight: 1, extra: W.rushKeys(fig, A.groupRun(3, 41)[p === PS ? 0 : p === PD ? 1 : 2]) });
    void left; return (s, t) => { if (s < s0 + secs) go(s, t); else fig.visible = false; }; };
  PS.after = onward(PS, 'q', S0.back, [1.2, -1.3], [13.5, -3.6]);
  PD.after = onward(PD, 'q', S0.tossed - .45, [1.3, -.45], [12.5, -2.4], 2.85);   // (he is at the run on the first frame of the next shot: the half second the cut skips is his start)
  PO.after = onward(PO, 'r', S0.saddleCut, [1.3, -1.25], [12.5, -2.2]);
  /** The pairs as they are at film second t (battle second s): nobody before his fight; the fight; then the man who is down, and the other going on. */
  function posePairs(s, t) {
    for (const p of PAIRS) { for (const sw of p.sweeps) sw.hide(); if (t < p.from - 1e-6) continue;
      const over = t >= p.last - 1e-6, tc = Math.min(t, p.last - F), sg = p.segAt(tc), tt = clamp(sg.clock(tc), sg.lo, sg.hi - .001), MV = p.MV, act = sg.act;
      // the blades' smears: for a cut whose strike or follow-through this frame is in, the surface its edge swept over the last two frames (swordFightFilm.js smears)
      const live = over ? [] : MV.blows.filter(b => b.kind === 'cut' && b.scene === act && tt > b.at - 3.5 * F && tt < b.at + (b.on === 'body' || b.on === 'air' ? 4.5 : 1.5) * F + (b.stop ?? 0));
      const pend = live.map(b => { const out = []; for (let i = 8; i >= 1; i--) { MV.direct[act](tt - i * F / 4); b.by.updateMatrixWorld(true); out.push(edgeOf(b.by)); } return out; });
      MV.direct[act](tt); p.board?.(tt); if (act === 'down') p.drop?.(tt);
      live.forEach((b, i) => { b.by.updateMatrixWorld(true); p.sweeps[b.by === p.q ? 0 : 1].show([...pend[i], edgeOf(b.by)], { strength: b.weight >= 3 ? 1.25 : 1 }); });
      if (over) p.after?.(s, t); }
  }
  /** A lens of the test, moved to the pair's place (never turned), both heads sharp, the battle `behind` them soft. */
  const camOf = (p, id, behind = 5) => t => { const c = p.MV.cams[id](p.clock(t), 0), o = v(p.at[0], 0, p.at[1]), { lens: _l, ...rest } = c;
    return CS.fewSharp({ ...rest, pos: c.pos.clone().add(o), look: c.look.clone().add(o) }, [headOf(p.q), headOf(p.r)], { behind, soft: .9, share: .18, min: .22 }); };
  ctx.pairs = PAIRS; W.posePairs = posePairs;

  // ================================================================== the wing's other men, by the battle's clock
  const ARR = { shield: PS.from, down: PD.from }, sArr = k => sOf('meet', ARR[k]);
  // ---- the four who fight in pairs: their last metres, onto their marks in the pair's own frame
  const lastRun = (name, p, side, zRank, alliance, clear = null) => { const sA = sArr(p.k), m = placeOf(p, side, ARR[p.k]), x = m.x, z = m.z;
    // (`clear` [x from, x to, z]: the lane holds z between the two x, to pass a fight on its way with room. Round 02, from the final frames:
    // Q1's straight lane took him .45 m past the first pair as their blades met, his body in the Chu man's.)
    const L = x - 1.7 + 47.6, via = clear ? [clear[0], clear[1]].map(xx => [.6 + (sA - .9) * (xx + 47.6) / L, xx, clear[2]]) : [];
    return alliance ? W.alRun[name]([[-1, -49, zRank], [.05, -49, zRank], [.6, -47.6, zRank], ...via, [sA - .3, x - 1.7, z], [sA, x, z], [sA + .5, x + .15, z]])
      : W.chuRun[name]([[-1, W.chuMark[name][0], z], [.2, W.chuMark[name][0], z], [.7, W.chuMark[name][0] - 1.3, z], [sA - .3, x + 1.65, z], [sA, x, z], [sA + .5, x - .15, z]]); };
  const RUN4 = [[P.Q1, 'Q1', PS, 'q', AL_WING.Q1[0], true, [-4, 2.4, PD.at[1] + 1.2]], [P.CL2, 'CL2', PS, 'r', 0, false], [P.LS1, 'LS1', PD, 'q', AL_WING.LS1[0], true], [P.CL1, 'CL1', PD, 'r', 0, false]].map(([fig, name, p, side, z, al, clear]) => ({ fig, p, side, go: lastRun(name, p, side, z, al, clear) }));
  W.AL_RUN.Q1 = RUN4[0].go; W.AL_RUN.LS1 = RUN4[2].go; W.CHU_RUN.CL2 = RUN4[1].go; W.CHU_RUN.CL1 = RUN4[3].go;
  // (2026-12-16, the scout's INTO: CL2 runs on his pair's lane, 50.0, and C3's own lane was 0.6 m from it: their heads 17 cm in each other the length of the run;
  // C1 1.2 m from C6, a board 9-10 cm in an arm. Their runs as the wing's own (allianceRushActsA chuRun), each on a lane 1.6 m from the next)
  for (const [n, z] of [['C3', 51.65], ['C1', 47.45]]) { const k = Object.keys(CHU_WING).indexOf(n), x0 = W.chuMark[n][0], go = W.chuGo[n], xe = CHU_WING[n][1] ?? 2.4, r = .25 * AB.rnd(k, 9);
    W.chuMark[n] = [x0, z]; W.CHU_RUN[n] = W.chuRun[n]([[-1, x0, z], [go, x0, z], [go + .5, x0 - 1.3, z], [9.05 + r, xe + 1.2, z], [9.4 + r, xe, z], [12, xe - .05, z]]); }
  const fighters = (s, t) => { for (const r of RUN4) { if (t < ARR[r.p.k]) { if (r.side === 'q' && hasBoard(r.fig)) r.fig.props.shield.visible = true; r.go(s, t); } } posePairs(s, t); };
  const thrown = (fig, fn, s, t) => { const q = fn(s), { x, z, yaw, ...rest } = q; ctx.pose(fig, { x, z, yaw, phase: 0, stride: 0 }, t, rest); };
  // what a thrown man lets go of: a twin of his sword falls from his fist 3 frames after the blow, and lies there
  const letGo = (fig, fn, at, vel) => { const d = dropProp(scene, fig.props.weapon, ss => thrown(fig, fn, ss, ctx.now), at + 3 * F, vel, GY); ctx.drops.push(d); return d; };
  // ---- C7, whom the fifth hoglin meets head on (HIT7): tossed aside, the way the beast turns
  const c7run = W.chuRun.C7([[-1, W.chuMark.C7[0], 44.4], [.3, W.chuMark.C7[0], 44.4], [.8, W.chuMark.C7[0] - 1.3, 44.4], [HIT7.t, HIT7.at[0], HIT7.at[1]], [HIT7.t + 1, HIT7.at[0] - 5.5, HIT7.at[1]]]); W.CHU_RUN.C7 = c7run;
  const c7toss = beastToss(P.C7, { at: HIT7.t, from: HIT7.at, dir: [.75, -.66], speed: HOG_RUN + 5.5, ground: GY, yaw: WEST }), drop7 = letGo(P.C7, c7toss, HIT7.t, [2.2, -.6]);
  ctx.impacts.push({ t: ft('meet', HIT7.t), weight: 3, stop: false, at: [HIT7.at[0], GY + 1, HIT7.at[1]], dir: [1, .3, 0], name: 'the tusks: C7' });
  for (const e of c7toss.events ?? []) ctx.events.push({ n: 8, low: .3, back: .2, size: .5, ...e });
  const c7 = (s, t) => { if (s < HIT7.t) c7run(s, t); else thrown(P.C7, c7toss, s, t); drop7?.(s); };
  // ---- Jin's two who follow their beast through the gap, and run on into Chu's men; PG1 comes back at C3 later (the one-shot act's own run in)
  const pgRun = ['PG1', 'PG3'].map((n, k) => W.alRun[n]([[-1, -49, AL_WING[n][0]], [.1 + .1 * k, -49, AL_WING[n][0]], [.65 + .1 * k, -47.6, AL_WING[n][0]], [9.3 + .3 * k, .4, 43.8 - .2 * k], [10.3 + .3 * k, 5.6, 43.6 - .3 * k], [11.8 + .3 * k, 13.5, 43.5], [14.6 + .3 * k, 29.5, 44.0 + .8 * k]]));
  W.AL_RUN.PG1 = pgRun[0]; W.AL_RUN.PG3 = pgRun[1];
  const pg1in = (() => { const m = placeOf(PO, 'r', TT.leap); return runner(ctx, P.PG1, [[S0.leap - 1.7, m.x + 8.4, m.z + 1.0], [S0.leap, m.x, m.z], [S0.leap + .4, m.x - 2, m.z]], { carry: 'weapon', who: A.groupRun(3, 53)[0], weight: 1, extra: W.rushKeys(P.PG1, A.groupRun(3, 53)[0]) }); })();
  const piglins = (s, t) => { if (s < 14.5) { pgRun[0](s, t); pgRun[1](s, t); } else if (s >= S0.leap - 1.7 && t < PO.from - 1e-6) pg1in(s, t); };
  // ---- the second line under the breath: four boards and a piglin. They leave a second after the front, see the dragon as they come up to the line, and pull up under it.
  const FIVE = ['LU2', 'LU1', 'Q2', 'PG2', 'Q3'], fiveFigs = FIVE.map(n => P[n]), DRAG = s => { const d = DP.at(s); return v(d.x, d.y + d.up, d.z); };
  const burnAt = n => { const m = AL_WING[n][1]; let best = null; for (let s = DP.T.breath[0]; s <= DP.T.breath[1] + 1e-6; s += 1 / 60) { const b = ctx.BREATH_TO(s), d = Math.hypot(b[0] - m[0], b[2] - m[1]); if (!best || d < best.d) best = { s, d }; } return best.s; };
  const pg2fall = SF.knockdown(P.PG2, { at: burnAt('PG2') + .05, from: AL_WING.PG2[1], dir: [-1, .1], dist: 1.2, apex: .25, slide: .3, ground: GY, yaw: EAST, air: 7 });
  for (const e of pg2fall.events ?? []) ctx.events.push({ n: 8, low: .3, back: .2, size: .5, ...e });
  const five = FIVE.map((n, k) => { const fig = P[n], mark = AL_WING[n][1], z0 = AL_WING[n][0], tb = burnAt(n), Pp = A.posesFor(fig), arr = 10.1 + .07 * ((k * 2) % 5), see = arr + .12 + .06 * (k % 3), lift = tb - .5 - .06 * (k % 3), back = REGROUP[n];
    // (the board over his head, its face up to the fire and a little toward it: cineSwordFight.aimBoard on the kit's high guard)
    const up = n === 'PG2' ? null : SF.aimBoard(fig, A.addPose(Pp.shieldHigh ?? Pp.shieldBrace, { twist: .1 * (k - 2), headYaw: .1 * (k - 2), headPitch: .1, lean: .12 }), { normal: [0, .94, .34], up: [0, .34, -.94] });
    const flinch = A.addPose(Pp.ready, { lean: -.22, armL: [1.9, .5], elbowL: 1.5, headPitch: .3, twist: -.3 });
    const run = W.alRun[n]([[-1, -49, z0], [.9 + .1 * k, -49, z0], [1.45 + .1 * k, -47.6, z0], [arr - .35, mark[0] - 1.6, mark[1]], [arr, mark[0], mark[1]], [arr + 2, mark[0] + .05, mark[1]]]); W.AL_RUN[n] = run;
    const st = stander(ctx, fig, { mark, yaw: EAST + .1 * (k - 2), base: 'ready', seed: 60 + k, kinds: ['shiftFoot'], carry: fig.props.shield ? { L: 'board', R: 'rest' } : 'R',
      beats: up ? [{ name: 'the board over his head', at: lift, wind: Pp.shieldBrace, hit: up, anticipation: 2, strike: 5, hold: Math.round((tb + .75 - lift) * 30), settle: 8, then: Pp.shieldBrace }]
        : [{ name: 'his arm over his face', at: tb - .25, wind: Pp.ready, hit: flinch, anticipation: 2, strike: 4, hold: 12, settle: 4, then: flinch }],
      extra: s => ({ headPitch: -.5 * pulse(s, see, see + .13, lift - .05, lift + .15), headYaw: -.5 * pulse(s, see - .05, see + .1, lift, lift + .2) + .9 * smooth(tb + 1.0, tb + 1.3, s) * (1 - smooth(tb + 1.9, tb + 2.4, s)),
        hips: [0, 0, -.12 * pulse(s, see + .1, see + .4, lift, lift + .3)], lean: -.1 * pulse(s, see + .1, see + .35, lift - .1, lift + .1) + .12 * pulse(s, tb - .1, tb + .1, tb + .6, tb + 1) }) });
    const tBack = back ? tb + 1.3 + Math.max(.4, (Math.hypot(back[0] + .6 - mark[0] + .5, back[1] - mark[1]) - .2) / 5.7) : 0;
    const away = back ? runner(ctx, fig, [[tb + 1.05, mark[0], mark[1]], [tb + 1.3, mark[0] - .5, mark[1]], [tBack, back[0] + .6, back[1]], [tBack + .2, back[0], back[1]]], { carry: 'shield', who: A.groupRun(5, 71)[k], weight: 1 }) : null;
    const hold = back ? stander(ctx, fig, { mark: back, yaw: EAST + .08 * (k - 2), base: 'shieldBrace', seed: 90 + k, kinds: ['shiftFoot', 'glance'], carry: { L: 'board', R: 'rest' } }) : null;
    for (const id of ['meet', 'clashB', 'apart', 'bind', 'breath']) { const a = S0[id], b = a + (E[id] - TT[id]), put = (s, em, o) => { if (s >= a && s < b) beat(ft(id, s), n, em, o); };
      put(see, 'notice', { look: DRAG(see + .3), blink: false }); put(see + .22, ['fear', 'alarm', 'fear', 'surprise', 'alarm'][k], { look: DRAG(see + .5), blink: false }); put(lift, ['shout', 'fear', 'fury', 'shout', 'fear'][k], { blink: false }); put(tb, ['pain', 'fear', 'fury', 'pain', 'alarm'][k], { blink: false }); put(tb + .9, ['fear', 'fury', 'alarm', 'pain', 'fear'][k], { look: n === 'Q2' || n === 'LU1' ? 'PG2' : DRAG(tb + 1.6) }); }
    return { n, fig, mark, tb, st, run, arr, away, hold, back, tBack }; });
  const fiveAt = (s, t) => { for (const f of five) {
    if (f.n === 'PG2' && s >= f.tb + .05) { thrown(f.fig, pg2fall, s, t); continue; }
    if (s < f.arr) { f.run(s, t); continue; }
    // (after the fire the four fall back to where the alliance re-forms, out of every lens of the wing: Act VI finds them there)
    if (f.back && s >= f.tb + 1.05) { if (s < f.tBack + .2) f.away(s, t); else if (s < f.tBack + 1.2) f.hold(s, t); continue; }
    f.st(s, t); } };
  // (the fire: copies it passes over answer it, each his own way, and the film puts down the ones it falls on: allianceRushFilm.js)
  // ---- the fifth hoglin's way back through Chu's men from behind, and the three it finds: they run at the alliance, the beast faster behind them
  const T6 = S0.tossed + .62, HIT6 = { at: [1.0, 44.6], t: T6 }, REACH = 1.5 * HOG_SIZE;
  const hp4b = R.ridePath([[T6 - 1.4, HIT6.at[0] + REACH + HOG_RUN * 1.4, 45.1], [T6, HIT6.at[0] + REACH, HIT6.at[1]], [T6 + 1.25, -9.6, 43.2], [T6 + 2.45, -18, 42], [T6 + 3.65, -25, 41]], { horse: G.HG4, groundAt: flat, phase: .1 }), tk4b = [tuskToss({ at: T6 })];
  const hit = tuskTime(tt => hp4b.at(tt), HIT6.at, { reach: REACH, from: T6 - .55, to: T6 + .45 }); W.hit6 = hit;
  const whoT = A.groupRun(3, 37), RUN0 = T6 - 2.5;
  // (2026-12-16, the scout's INTO: C1, at the beast's shoulder 1 m beside C6, had his board in C6's head as they ran: C6 runs 0.3 m further out, on the far tusk)
  const C6AT = [HIT6.at[0], HIT6.at[1] + .3];
  const c6run = runner(ctx, P.C6, [[RUN0, HIT6.at[0] + 14.4, 44.6], [T6, C6AT[0], C6AT[1]], [T6 + 1, C6AT[0] - 5.6, C6AT[1]]], { carry: 'shield', who: whoT[0], weight: 1, extra: s => ({ headYaw: 1.0 * pulse(s, T6 - .5, T6 - .36, T6 - .12, T6) }) });
  const c6toss = beastToss(P.C6, { at: T6, from: C6AT, dir: [-.62, .78], speed: HOG_RUN, ground: GY, yaw: WEST }), drop6 = letGo(P.C6, c6toss, T6, [-2.2, .4]);
  // (2026-12-16, the scout's INTO: C1 0.8 m behind C6 and 1 m beside him, his board hand 12 cm in C6's chest as they ran: 0.5 m further behind, the beast's shoulder
  // on him as much earlier; C2 0.6 m further out, his arm 11 cm in C6's, and where he dives clear 0.5 m on, C6 fallen with his head 23 cm in C2's chest)
  const TB1 = T6 - .08 - .5 / HOG_RUN, c1at = [HIT6.at[0] + 1.3, HIT6.at[1] - 1.0], c1run = runner(ctx, P.C1, [[RUN0 + .1, c1at[0] + 14.2, c1at[1] - .1], [TB1, c1at[0], c1at[1]], [TB1 + 1, c1at[0] - 5.6, c1at[1]]], { carry: 'shield', who: whoT[1], weight: 1, extra: s => ({ headYaw: 1.1 * pulse(s, TB1 - .3, TB1 - .18, TB1 - .02, TB1 + .1) }) });
  const c1bowl = shoulderBowl(P.C1, { at: TB1, from: c1at, way: [-1, 0], side: 1, ground: GY, yaw: WEST }), drop1 = letGo(P.C1, c1bowl, TB1, [-1.6, -1.4]);
  const c2dodge = [HIT6.at[0] + 1.0, HIT6.at[1] + 2.7], TD = T6 + .05, c2run = runner(ctx, P.C2, [[RUN0 - .1, HIT6.at[0] + 14.6, HIT6.at[1] + 1.8], [TD - .25, HIT6.at[0] + 1.2, HIT6.at[1] + 1.7], [TD, c2dodge[0], c2dodge[1]], [TD + .25, c2dodge[0] - .2, c2dodge[1] + .2]], { carry: 'shield', who: whoT[2], weight: 1, extra: s => ({ headYaw: -1.2 * pulse(s, TD - .4, TD - .28, TD - .05, TD + .1), lean: .25 * pulse(s, TD - .2, TD - .05, TD + .1, TD + .25), tilt: -.3 * pulse(s, TD - .22, TD - .08, TD + .05, TD + .25) }) });
  const c2after = stander(ctx, P.C2, { mark: [c2dodge[0] - .2, c2dodge[1] + .2], yaw: yawOfBearing(300), base: 'crouchReady', seed: 77, kinds: ['shiftFoot', 'glance'], carry: { L: 'board', R: 'rest' }, extra: s => ({ headYaw: .5 * smooth(TD + .3, TD + .6, s) }) });
  // (alone among the alliance's men, his two comrades down: he runs back the way he came)
  const TF = TD + 1.1, c2flee = runner(ctx, P.C2, [[TF, c2dodge[0] - .2, c2dodge[1] + .2], [TF + .4, c2dodge[0] + .7, c2dodge[1] - .3], [TF + 2.6, 13.5, 46.3], [TF + 3.9, 21.5, 46.0]], { carry: 'shield', who: whoT[2], weight: 1 });
  for (const fn of [c6toss, c1bowl]) for (const e of fn.events ?? []) ctx.events.push({ n: 9, low: .3, back: .2, size: .55, ...e });
  try { ctx.events.push(...R.dustEvents(hp4b, { from: T6 - 1.2, to: T6 + 1.4, amount: .9 })); ctx.events.push(...R.dustEvents(W.hp4a, { from: 6.5, to: 10, amount: .9 })); } catch { /* outside its span */ }
  ctx.impacts.push({ t: ft('tossed', T6), weight: 3, stop: true, at: [HIT6.at[0], GY + 1, HIT6.at[1]], dir: [-1, .4, .5], name: 'the tusks: C6' }, { t: ft('tossed', TB1), weight: 2, at: [c1at[0], GY + 1, c1at[1]], dir: [-.7, 0, -.7], name: 'the shoulder: C1' });
  const three = (s, t) => { if (s < RUN0 + .1) return;
    if (s < T6) c6run(s, t); else thrown(P.C6, c6toss, s, t); drop6?.(s);
    if (s < TB1) c1run(s, t); else thrown(P.C1, c1bowl, s, t); drop1?.(s);
    if (s < TD + .25) c2run(s, t); else if (s < TF) c2after(s, t); else if (s < TF + 3.9) c2flee(s, t); };
  // ---- C3, who runs back after the piglins that broke through, and pulls up with his board to the one who comes at him: the one-shot act is his
  const c3mark = placeOf(PO, 'q', TT.leap), C3IN = S0.leap - .75, c3run = runner(ctx, P.C3, [[C3IN - 1.9, c3mark.x - 10.9, c3mark.z - 1.7], [C3IN - .2, c3mark.x - 1.0, c3mark.z - .15], [C3IN, c3mark.x, c3mark.z], [C3IN + .5, c3mark.x + .05, c3mark.z]], { carry: 'shield', who: A.groupRun(3, 61)[1], weight: 1 });
  const PC3 = A.posesFor(P.C3), c3hold = stander(ctx, P.C3, { mark: [c3mark.x, c3mark.z], yaw: c3mark.yaw ?? EAST, base: 'shieldBrace', seed: 151, kinds: ['shiftFoot'], carry: { L: 'board', R: 'rest' },
    beats: [{ name: 'his board to the piglin', at: C3IN + .05, wind: PC3.ready, hit: A.addPose(PC3.shieldBrace, { lean: .1 }), anticipation: 2, strike: 4, hold: 30, settle: 8, then: PC3.shieldBrace }] });
  const c3 = (s, t) => { if (t >= PO.from - 1e-6 || s < Math.max(C3IN - 1.9, S0.tossed)) return; /* (he comes into the film on a cut, at the run) */ P.C3.props.shield.visible = true; if (s < C3IN) c3run(s, t); else c3hold(s, t); };
  // the room beside the hoglin's way (measured, for the report): the two who run beside the man it throws
  { const half = [.55 * HOG_SIZE, 1.5 * HOG_SIZE], r2 = n => +n.toFixed(2);
    W.lanes = [...(W.lanes ?? []), ...laneGaps(tt => hp4b.at(clamp(tt, hp4b.t0, hp4b.t1 - 1e-3)), [{ name: 'C1 (until its shoulder takes him)', at: tt => c1run.route(tt), to: TB1 - 2 * F }, { name: 'C2 (who dives clear)', at: tt => c2run.route(Math.min(tt, TD + .25)) }], { half, from: T6 - 1.2, to: T6 + .6 }).map(g => ({ beast: 'HG4', man: g.name, gap: r2(g.gap), t: r2(g.t), side: g.side }))]; }
  const hog4b = s => { if (s >= T6 - 1.4 && s < T6 + 3.6) W.hog4(s, hp4b, tk4b); };
  /** The south wing as it is at battle second s (film second t): everyone who is in it then, whatever the lens is on. */
  W.wing = (s, t) => { fighters(s, t); c7(s, t); c3(s, t); piglins(s, t); fiveAt(s, t); three(s, t); hog4b(s); W.wingMore?.(s, t); };
  W.three = three; W.fiveAt = fiveAt; W.pg2fall = pg2fall; W.c7 = c7; W.thrown = thrown; W.bodies = { C6: c6toss, C1: c1bowl, C7: c7toss, PG2: pg2fall }; W.FIVE = FIVE; W.letGo = letGo;
  W.runIn = (n, mark) => { const [x0, z0] = W.chuMark[n], go = W.chuGo[n], ta = go + .5 + (x0 - 1.3 - mark[0] - 1.9) / 5.5 + .4;
    const run = W.chuRun[n]([[-1, x0, z0], [go, x0, z0], [go + .5, x0 - 1.3, z0], [ta - .4, mark[0] + 1.9, mark[1]], [ta, mark[0], mark[1]], [ta + .5, mark[0] - .08, mark[1]]]); W.CHU_RUN[n] = run; return { run, ta }; };
  ctx.gone.push(...['wingLu', 'wingQi', 'wingJin'].flatMap(u => [0, 1, 2].map(i => [`${u}:${i}`, TT.meet])), ...Array.from({ length: 10 }, (_, i) => [`chuWing:${i}`, TT.meet]));
  const wingPose = (s, t) => { W.world(s, t); W.wing(s, t); };

  // ================================================================== III · meet: at knee height; LS1 and CL1 on their marks 28 frames in, the blades cross 42 frames in; the tusks behind them; Q1 and CL2 come on beside them
  { const T0 = TT.meet, four = [P.LS1, P.CL1, P.Q1, P.CL2], BLOW = PD.filmOf('duel', MD.T_A1);
    snap(T0, [['Q1', 'fury'], ['CL2', 'fury'], ['LS1', 'fury'], ['CL1', 'fury'], ['C7', 'shout'], ['PG1', 'fury'], ['PG3', 'shout'], ['PG2', 'fury']]);
    beat(BLOW - .45, 'LS1', 'shout', { blink: false }); beat(BLOW - .4, 'CL1', 'shout', { blink: false }); beat(BLOW + .1, 'LS1', 'fury', { blink: false }); beat(BLOW + .12, 'CL1', 'fury', { blink: false });
    beat(ft('meet', HIT7.t) - .2, 'C7', 'fear', { blink: false }); beat(ft('meet', HIT7.t), 'C7', 'pain', { blink: false }); beat(ARR.shield - .4, 'Q1', 'shout', { blink: false }); beat(ARR.shield - .3, 'CL2', 'shout', { blink: false });
    const lens = t => { const k = clamp((t - T0) / 1.57); return cam([1.9 - .5 * k, GY + lerp(.42, .6, k), 55.4 - .5 * k], [.5, GY + lerp(1.05, 1.2, k), 48.8], lerp(47, 44, k), lerp(-3, 0, k)); };
    const shake = impactCam(lens, [{ t: BLOW, weight: 2, at: [FIGHT_AT.down[0], GY + 1.3, FIGHT_AT.down[1]], dir: [1, 0, 0] }, { t: ft('meet', HIT7.t), weight: 3, at: [HIT7.at[0], GY + 1, HIT7.at[1]], dir: [1, .3, 0] }]);
    W.BLOW = BLOW; pieces.meet = { pose: wingPose, cam: t => few(shake(t), [P.LS1, P.CL1], 6), subject: four, behind: 4 }; }
  // ================================================================== III · clashB, apart, bind: the duel's own exchange in the sword test's own lenses (S3, S4)
  { const q = 'LS1', r = 'CL1', at = tt => PD.filmOf('duel', tt) ?? -1;
    for (const [tt, a, b] of [[MD.T_A2, 'shout', 'fury'], [MD.T_A3, 'fury', 'shout'], [MD.T_OVER - .15, 'fury', 'shout'], [MD.T_OVER + .1, 'shout', 'fury'], [MD.T_OFF, 'shout', 'alarm'], [MD.T_THRUST - .1, 'fury', 'shout']]) { beat(at(tt), q, a, { look: r, blink: false }); beat(at(tt) + .03, r, b, { look: q, blink: false }); }
    for (const [id, name] of [['clashB', 'clashB'], ['apart', 'apart'], ['bind', 'bind']]) pieces[id] = { pose: wingPose, cam: camOf(PD, name, 4), subject: [P.LS1, P.CL1], fight: true, behind: 3.5, duel: PD }; }

  // ================================================================== IV · breath: under the fire, boards up, from the south-west of the five (the fire's last ground 5 m from the lens)
  { const T0 = TT.breath, [b0, b1] = DP.T.breath, lens = t => { const s = sOf('breath', t), k = clamp((t - T0) / 1.8), up = smooth(b0 - .1, b0 + .5, s) * (1 - smooth(b1 - .5, b1 - .1, s));
      return cam([-7.6 - .3 * k, GY + lerp(.42, .55, k), 51.6 - .3 * k], [-5.2, GY + lerp(1.3, 1.2, k) + 1.9 * up, 44.0], lerp(46, 43, k), lerp(4, -2, k)); };
    const shake = impactCam(lens, five.map(f => ({ t: ft('breath', f.tb), weight: 2, at: [f.mark[0], GY + 1.5, f.mark[1]], dir: [0, -1, .5] })));
    pieces.breath = { pose: wingPose, cam: t => few(shake(t), fiveFigs, 12), subject: fiveFigs, behind: 6 }; }

  // ================================================================== IV · bash, kick: the board's act in its own lenses (S7)
  { const q = 'Q1', r = 'CL2', at = tt => PS.filmOf('shield', tt) ?? -1;
    beat(at(MS.T_BLOCK) - .1, r, 'shout', { blink: false }); beat(at(MS.T_BLOCK), q, 'fury', { blink: false });
    snap(TT.bash, [[q, 'fury', { look: r }], [r, 'fury', { look: q }]]); beat(at(MS.T_BASH - .12), q, 'shout', { blink: false }); beat(at(MS.T_BASH), r, 'alarm', { blink: false }); beat(at(MS.T_KICK - .1), q, 'shout', { blink: false }); beat(at(MS.T_KICK), r, 'pain', { look: null, blink: false });
    for (const [id, name, whip] of [['bash', 'bash', 24], ['kick', 'kick', 0]]) { const base = camOf(PS, name, 4), c = whip ? fightWhip(base, { at: TT[id], pan: whip }) : base;
      pieces[id] = { pose: wingPose, cam: c, subject: [P.Q1, P.CL2], fight: true, behind: 3.5, ...(whip ? { smear: whipSmear(c) } : {}), duel: PS }; } }

  // ================================================================== IV · back: behind a Chu man's back; LS1 comes at him
  { const T0 = TT.back, lens = t => { const a = placeOf(PD, 'q', t), b = placeOf(PD, 'r', t), k = clamp((t - T0) / .73);
      return cam([b.x + lerp(1.75, 1.5, k), GY + 1.58, b.z + 1.12], [a.x, GY + 1.4, a.z + .3], 40, 3); };
    snap(T0, [['LS1', 'fury', { look: 'CL1' }], ['CL1', 'fury', { look: 'LS1' }]]); beat(T0 + .45, 'LS1', 'shout', { blink: false });
    pieces.back = { pose: wingPose, cam: t => CS.fewSharp(lens(t), [headOf(P.LS1)], { behind: 6, soft: .9, share: .18, min: .22 }), subject: [P.LS1, P.CL1], behind: 5 }; }
  // ---- duck, cut, slow: the last act in its own lenses (S9, S10), the pair where the test has it and the lens where the test has it
  { const q = 'LS1', r = 'CL1', at = tt => PD.filmOf('down', PD.MV.warp.film(tt)) ?? -1;
    snap(TT.duck, [[q, 'fury', { look: r }], [r, 'fury', { look: q }]]); beat(at(MD.T_DUCK - .3), r, 'shout', { blink: false }); beat(at(MD.T_DUCK - .1), q, 'alarm', { blink: false }); beat(at(MD.T_CUT - .15), q, 'shout', { blink: false });
    beat(at(MD.T_CUT), r, 'surprise', { look: null, blink: false }); beat(E.slow - .5, r, 'pain', { blink: false }); beat(E.slow - .3, q, 'fury', { blink: false });
    for (const [id, name] of [['duck', 'duck5'], ['cut', 'cut5'], ['slow', 'slow5']]) pieces[id] = { pose: wingPose, cam: camOf(PD, name, 4), subject: [P.LS1, P.CL1], fight: true, behind: 3.5, duel: PD }; }

  // ================================================================== IV · tossed: a hoglin through Chu's men from behind; one thrown across the lens, one bowled, one dives clear
  { const T0 = TT.tossed, three3 = [P.C6, P.C1, P.C2], tH = ft('tossed', T6), sp = c6toss.spot ?? [HIT6.at[0] - 3, HIT6.at[1] - 1];
    snap(T0, [['C6', 'fury'], ['C1', 'shout'], ['C2', 'fury']]); beat(ft('tossed', TD - .4), 'C2', 'alarm', { look: 'C6', blink: false }); beat(ft('tossed', T6 - .45), 'C6', 'alarm', { blink: false }); beat(ft('tossed', TB1 - .28), 'C1', 'fear', { blink: false }); beat(tH - .05, 'C6', 'surprise', { look: null, blink: false }); beat(tH + .12, 'C6', 'pain', { blink: false }); beat(ft('tossed', TB1), 'C1', 'pain', { blink: false }); beat(tH + .3, 'C2', 'fear', { blink: false });
    const lens = t => { const k = clamp((t - T0) / 1.3), s = sOf('tossed', t), fol = smooth(T6 - .05, T6 + .5, s); return cam([-4.6, GY + lerp(.4, .5, k), 49.6], [lerp(HIT6.at[0] + 2.6, sp[0], fol), GY + lerp(1.15, .7, fol), lerp(HIT6.at[1] + .3, sp[1], fol)], lerp(46, 42, k), lerp(-4, 2, k)); };
    const shake = impactCam(lens, [{ t: tH, weight: 3, at: [HIT6.at[0], GY + 1, HIT6.at[1]], dir: [-1, .4, .5] }, { t: tH + (c6toss.land - T6), weight: 2, at: [sp[0], GY, sp[1]], dir: [0, -1, 0] }]);
    pieces.tossed = { pose: wingPose, cam: t => few(shake(t), three3, 12), subject: three3, behind: 6 }; }
  // ================================================================== IV · tossedDown: where he fell; the lens stays on the man on the ground, his sword beside him
  { const T0 = TT.tossedDown, sp = c6toss.spot ?? [HIT6.at[0] - 3, HIT6.at[1] - 1];
    snap(T0, [['C6', 'pain', { look: null }], ['C1', 'pain', { look: null }], ['C2', 'fear']]); beat(T0 + .25, 'C2', 'alarm', { look: 'C6', blink: false });
    const lens = t => { const k = clamp((t - T0) / .6); return cam([sp[0] - 1.3 + .25 * k, GY + lerp(.34, .42, k), sp[1] + 2.6], [sp[0] + .4, GY + .42, sp[1] - .2], 40, 5); };
    pieces.tossedDown = { pose: wingPose, cam: t => few(lens(t), [P.C6, P.C2], 9), subject: [P.C6, P.C2, P.C1], behind: 6 }; }

  // ================================================================== IV · leap, onBack: a piglin leaps, his axe on the board; the board in planks, the man on his back, the piglin over him (the one-shot act's own lenses: S8)
  { const q = 'C3', r = 'PG1', at = tt => PO.filmOf('oneShot', tt) ?? -1;
    snap(TT.leap, [[q, 'fury', { look: r }], [r, 'fury', { look: q }]]); beat(at(MO.T_TK), r, 'shout', { blink: false }); beat(at(MO.T_TK + .1), q, 'alarm', { blink: false }); beat(at(MO.T_BLOW - .1), q, 'fear', { blink: false }); beat(at(MO.T_BLOW - .2), r, 'shout', { blink: false }); beat(at(MO.T_BREAK ?? MO.T_BLOW), q, 'pain', { look: null, blink: false }); beat(at(MO.T_BLOW + .2), r, 'fury'); beat(at(MO.T_BLOW + 13 * F), r, 'shout', { blink: false });
    for (const [id, name] of [['leap', 'oneShot'], ['onBack', 'over4']]) pieces[id] = { pose: wingPose, cam: camOf(PO, name, 4), subject: [P.C3, P.PG1], fight: true, behind: 3.5, duel: PO }; }

  return { pieces };
}
/** hammerAnvilOpusKit's stander, with a yaw that may change (yaw: s => rad). */
export function standerY(ctx, fig, { mark, yaw, base, seed = 1, kinds = ['shiftFoot', 'glance'], carry = 'R', beats = [], extra = null }) {
  const Pp = A.posesFor(fig), b = typeof base === 'string' ? Pp[base] : base ?? Pp.heroStand;
  const fn = A.act(fig, { base: A.idle(seed, { base: b, kinds, carry, arms: 1, period: 1.2 + .15 * (seed % 5) }), beats: beats.map(x => ({ show: false, ...x })) });
  return (s, t = s) => { const p = fn(s), add = extra ? extra(s) : {}; const r = A.resolve(fig, { x: mark[0], z: mark[1], yaw: yaw(s), y: ctx.GY }, Object.keys(add).length ? A.addPose(p, add) : p); ctx.pose(fig, r, t, r.q); return r; };
}
