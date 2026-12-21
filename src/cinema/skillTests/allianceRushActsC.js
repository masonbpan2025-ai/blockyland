// The Alliance Rush, Acts V and VI (ANNOTATED_STORY-alliance-rush.md section 4): Qi's horse through the backs of Chu's
// left wing (the horse-riding test's cut from the saddle and its bowl, as the hammer-and-anvil build stages them), Qi's
// archers at the dragon (the archery kit's rank and order), the arrows in its hide, its landing among the alliance's
// second line, the hoglin it takes in its jaws and throws (cineDragon's flung), and the men who go at it.
import * as T from 'three';
import * as A from '../cineActing.js';
import * as AR from '../cineArchery.js';
import * as R from '../cineRide.js';
import * as SF from '../cineSwordFight.js';
import * as CS from '../cineCrowdShots.js';
import { impactCam } from '../cineCamera.js';
import { shoulderBowl, tuskToss, laneGaps } from '../cineBeastCharge.js';
import { v, F, D2R, clamp, lerp, ease, smooth, yawOfBearing, lensAt, markOf, headOf, few, cam, stander, runner, straightPath, cutPoses, cutAt, dropProp } from './hammerAnvilOpusKit.js';
import { HOG_RUN, HOG_SIZE, GALLOP } from './allianceRushPlan.js';
import { flung } from '../cineDragon.js';
import { HOG_CHARGE, dragonArrows, LANDS } from './allianceRushDragon.js';
import { S0 } from './allianceRushStory.js';
import { GRIM } from './allianceRushActsA.js';
import { REGROUP, standerY } from './allianceRushActsB.js';

const EAST = yawOfBearing(90), WEST = yawOfBearing(270);
const pulse = (t, a, b, c, d) => smooth(a, b, t) * (1 - smooth(c, d, t));
const STANCE = { footL: [-.2, .03, 0], footR: [.2, -.03, 0], hips: [0, 0, .04] }, KNEEL = { footL: [-.19, .12, 0], footR: [.17, -.2, 0], hips: [0, -.03, .44] };
const sideOn = (from, to) => Math.atan2(to[1] - from[1], -(to[0] - from[0]));   // (the bow hand, the left, toward the target: archeryMoves.js sideOn for 'L')

export function createActsC(ctx, W) {
  const { GY, B, F: P, H, G, T: TT, E, beat, scene, dragon, DP } = ctx, pieces = {}, flat = () => GY;
  const snap = (t, list) => { for (const [who, emotion, o] of list) beat(t, who, emotion, { snap: true, ...(o ?? {}) }); };
  const ft = (id, s) => TT[id] + (s - S0[id]), sOf = (id, t) => S0[id] + (t - TT[id]);
  const thrown = W.thrown;

  // ================================================================== V · saddleCut, bowl: three riders through the backs of Chu's wing
  { const BEAR = 250, f = [Math.sin(BEAR * D2R), -Math.cos(BEAR * D2R)], r = [-f[1], f[0]], VV = GALLOP.v, TC = S0.saddleCut + 22 * F, TB = S0.bowl + 13 * F;
    const [Q1m, Q2m, Q3m] = W.QCP, M8 = { x: 4.0, z: 39.6 }, B9 = [1.5, 57.5], S9 = [B9[0] - f[0] * 7.4, B9[1] - f[1] * 7.4], H9 = [19.5, 59.0], T9 = TB - 3.4, FACE = Math.atan2(f[0], f[1]);   // (he faces the riders: yaw of -f)
    const C1p = [M8.x - f[0] * .9 - r[0] * 1.25, M8.z - f[1] * .9 - r[1] * 1.25];
    const QP1 = straightPath(C1p, TC, BEAR, VV, { before: 1.6, after: 2.6, horse: H.QC1, groundAt: flat, phase: .3 });
    const QP2 = straightPath([B9[0] + r[0] * .98 - f[0] * .9, B9[1] + r[1] * .98 - f[1] * .9], TB, BEAR, VV, { before: 2.8, after: 1.6, horse: H.QC2, groundAt: flat, phase: .55 });
    const QP3 = straightPath([C1p[0] - r[0] * 3.4 - f[0] * 5.5, C1p[1] - r[1] * 3.4 - f[1] * 5.5], TC, BEAR, VV, { before: 1.6, after: 2.6, horse: H.QC3, groundAt: flat, phase: .8 });
    for (const [p, a, b] of [[QP1, 21.6, 24.9], [QP2, 21.6, 24.9], [QP3, 21.6, 24.9]]) { try { ctx.events.push(...R.dustEvents(p, { from: Math.max(a, p.t0), to: Math.min(b, p.t1), amount: .9 })); } catch { /* outside its span */ } }
    // ---- C8, who has turned and braced: the cut from the saddle (the hammer-and-anvil build's S41, with this film's names)
    const Pp = A.posesFor(P.C8), BRACED = A.addPose(Pp.shieldBrace, { lean: .1 });
    const toward = (fig, st, point) => { fig.updateMatrixWorld(true); const d = point.clone().sub(fig.armR.getWorldPosition(v())), c = Math.cos(st.yaw), sn = Math.sin(st.yaw), n = d.length() || 1; return [(d.x * c - d.z * sn) / n, d.y / n, (-d.x * sn - d.z * c) / n]; };
    let CUTP = null, fall = null;
    const c8At = (s, t = s) => { if (fall && s >= TC) { thrown(P.C8, fall, s, t); return null; }
      const k = smooth(TC - 1.3, TC - .9, s), rr = A.resolve(P.C8, { x: M8.x, z: M8.z, yaw: EAST + Math.atan2(Math.sin(FACE + .25 - EAST), Math.cos(FACE + .25 - EAST)) * k, y: GY }, A.addPose(A.blendPose(Pp.ready, BRACED, k, P.C8), { lean: .04 * Math.sin(s * 3) })); ctx.pose(P.C8, rr, t, rr.q); return rr; };
    const q1At = s => { H.QC1.visible = true; return Q1m.m.ride(QP1.at(clamp(s, QP1.t0, QP1.t1 - 1e-3)), { path: QP1, hands: 'left', extra: CUTP ? cutAt(P.QC1, CUTP, TC)(s) : {} }); };
    ctx.setNow(TT.saddleCut); c8At(TC); const head = P.C8.head.localToWorld(v(0, .6, 0));
    q1At(TC); const aim = toward(P.QC1, QP1.at(TC), head), sg = Math.sign(aim[0] || 1); CUTP = cutPoses(P.QC1, aim, { lean: .2, twist: .3 * sg, tilt: -.5 * sg }, [.85 * sg, Math.min(aim[1] + .1, -.3), -.38]);   // (round 02: the blade goes on out to the sword side and back, clear of his own horse's flank; the kit's own way took it down behind his knee, into the horse)
    for (let n = 0; n < 6; n++) { q1At(TC); P.QC1.updateMatrixWorld(true); const tip = P.QC1.props.weapon.localToWorld(v(0, P.QC1.props.tip.position.y * .9, 0)); c8At(TC); const h = P.C8.head.localToWorld(v(0, .6, 0)); M8.x += (tip.x - h.x) * .8; M8.z += (tip.z - h.z) * .8; }
    let depth = null; for (let n = 0; n < 14; n++) { q1At(TC); c8At(TC); P.C8.updateMatrixWorld(true); const c = SF.contact(P.QC1, P.C8, { hands: false }); depth = c.depth; if (c.depth >= .03 && c.depth <= .07) break; const step = (.05 - clamp(c.depth, -.5, .5)) * .7; M8.x -= r[0] * step * sg; M8.z -= r[1] * step * sg; }
    fall = A.collapse(P.C8, { at: TC, kind: 'fold', from: BRACED, mark: { x: M8.x, z: M8.z, yaw: FACE + .25 }, dir: [f[0], f[1]], ground: GY });
    const drop8 = dropProp(scene, P.C8.props.weapon, s => c8At(s), TC + 4 * F, [f[0] * .5, f[1] * .5], GY); ctx.drops.push(drop8);
    ctx.impacts.push({ t: ft('saddleCut', TC), weight: 3, stop: true, at: [M8.x, GY + 1.6, M8.z], dir: [f[0], -.3, f[1]], name: 'the cut from the saddle' });
    for (const e of fall.events ?? []) ctx.events.push({ n: 8, low: .3, back: .2, size: .5, ...e });
    W.cut = { depth, mark: { ...M8 }, aim };
    // ---- C9, who runs: the shoulder of the second horse
    const run9 = runner(ctx, P.C9, [[T9 - .8, H9[0] + 4.5, H9[1] + .5], [T9, ...H9], [TB - 1.25, ...S9], [TB, B9[0], B9[1]], [TB + 1, B9[0] + f[0] * 5.6, B9[1] + f[1] * 5.6]], { carry: 'shield', extra: s => ({ headYaw: -1.2 * pulse(s, TB - .5, TB - .38, TB - .1, TB + .05) }) });
    const bowl9 = shoulderBowl(P.C9, { at: TB, from: B9, way: f, side: -1, ground: GY, yaw: Math.atan2(-f[0], -f[1]), dist: 2.3, apex: .5, air: 7 });
    ctx.impacts.push({ t: ft('bowl', TB), weight: 3, stop: true, at: [B9[0], GY + 1.1, B9[1]], dir: [f[0], .2, f[1]], name: "the horse's shoulder" });
    for (const e of bowl9.events ?? []) ctx.events.push({ n: 9, low: .3, back: .2, size: .55, ...e });
    // ---- before the riders come back nobody waits for them (round 02): C8 runs back from the line 2 s before the cut, sees the horse and braces; C9 is running from the horse when he is first seen
    { const half = [H.QC1.measure.barrelHalf + .22, H.QC1.measure.length / 2], r2 = n => +n.toFixed(2), row = (who, g) => ({ beast: who, man: g.name, gap: r2(g.gap), t: r2(g.t), side: g.side });
      W.lanes = [...(W.lanes ?? []),
        row('QC1', laneGaps(t => QP1.at(clamp(t, QP1.t0, QP1.t1 - 1e-3)), [{ name: 'C8 (cut from this saddle)', at: () => [M8.x, M8.z] }], { half, from: TC - 1, to: TC + .3 })[0]),
        row('QC3', laneGaps(t => QP3.at(clamp(t, QP3.t0, QP3.t1 - 1e-3)), [{ name: 'C8 (down)', at: () => [M8.x + f[0] * .8, M8.z + f[1] * .8], r: .9 }], { half, from: TC, to: TC + 1.6 })[0]),
        row('QC2', laneGaps(t => QP2.at(clamp(t, QP2.t0, QP2.t1 - 1e-3)), [{ name: 'C9 (until the shoulder takes him)', at: t => run9.route(t), to: TB - 2 * F }], { half, from: TB - 1.2, to: TB })[0])]; }
    const R8 = TC - 2.3, run8 = runner(ctx, P.C8, [[R8, M8.x - 5.4, M8.z + 1.5], [R8 + .9, M8.x - .5, M8.z + .1], [R8 + 1.0, M8.x, M8.z], [R8 + 1.5, M8.x + .05, M8.z]], { carry: 'shield', who: A.groupRun(3, 83)[0], weight: 1, extra: s => ({ headYaw: -.7 * pulse(s, R8 + .5, R8 + .7, R8 + .95, R8 + 1.05) }) });
    for (const id of ['leap', 'onBack']) { const a0 = S0[id], b0 = a0 + (E[id] - TT[id]); if (R8 + .6 >= a0 && R8 + .6 < b0) beat(ft(id, R8 + .6), 'C8', 'alarm', { blink: false }); }
    W.wingMore = (s, t) => { if (s < S0.saddleCut - .1) { if (s >= R8) { if (s < R8 + 1.0) run8(s, t); else c8At(s, t); } if (s >= T9 - .8) run9(s, t); } };
    const c9At = (s, t) => (s < TB ? run9(s, t) : thrown(P.C9, bowl9, s, t));
    const q2At = s => { H.QC2.visible = true; return Q2m.m.ride(QP2.at(clamp(s, QP2.t0, QP2.t1 - 1e-3)), { path: QP2, hands: 'left', extra: { armR: [1.5, .2], elbowR: .5, lean: .12 } }); };
    const q3At = s => { H.QC3.visible = true; return Q3m.m.ride(QP3.at(clamp(s, QP3.t0, QP3.t1 - 1e-3)), { path: QP3, hands: 'left', extra: { armR: [1.6, .25], elbowR: .45 } }); };
    const pose = (s, t) => { W.world(s, t, { riders: false }); W.wing(s, t); q1At(s); q2At(s); q3At(s); c8At(s, t); drop8?.(s); c9At(s, t); };
    W.wingLate = (s, t) => { if (s >= 24.8) { c8At(s, t); drop8?.(s); c9At(s, t); } };
    snap(TT.saddleCut, [['C8', 'fury'], ['C9', 'fear'], ['QC1', 'fury'], ['QC2', 'shout'], ['QC3', 'fury']]); beat(ft('saddleCut', TC - .75), 'C8', 'alarm', { look: 'QC1', blink: false }); beat(ft('saddleCut', TC - .3), 'QC1', 'shout', { blink: false }); beat(ft('saddleCut', TC - .2), 'C8', 'fear', { blink: false }); beat(ft('saddleCut', TC), 'C8', 'pain', { look: null, blink: false });
    beat(ft('bowl', TB - .45), 'C9', 'alarm', { blink: false }); beat(ft('bowl', TB), 'C9', 'pain', { look: null, blink: false }); beat(ft('bowl', TB - .2), 'QC2', 'shout', { blink: false });
    const lens1 = t => { const s = sOf('saddleCut', t), k = clamp((t - TT.saddleCut) / 1.5), h = QP1.at(clamp(s, QP1.t0, QP1.t1 - .01)); return cam([M8.x + f[0] * 3.6 + r[0] * 3.9 + .3 * k, GY + lerp(.65, .8, k), M8.z + f[1] * 3.6 + r[1] * 3.9], [lerp(h.x, M8.x, .7), GY + 1.95, lerp(h.z, M8.z, .7)], 44, -4); };   // (ahead of the horse and on its right: the sword side, C8 between the lens and the horse)
    const shake1 = impactCam(lens1, [{ t: ft('saddleCut', TC), weight: 3, at: [M8.x, GY + 1.6, M8.z], dir: [f[0], -.3, f[1]] }]);
    pieces.saddleCut = { pose, cam: t => few(shake1(t), [P.QC1, P.C8], 4), subject: [P.QC1, P.C8], behind: 9 };
    const lens2 = t => { const s = sOf('bowl', t), k = clamp((t - TT.bowl) / 1.3), h = QP2.at(clamp(s, QP2.t0, QP2.t1 - .01)), sp = bowl9.spot ?? B9, fol = smooth(TB, TB + .45, s);
      return cam([B9[0] + f[0] * 6.6 - r[0] * 2.9, GY + lerp(.5, .6, k), B9[1] + f[1] * 6.6 - r[1] * 2.9], [lerp(lerp(h.x, B9[0], .5), sp[0], fol), GY + lerp(1.95, .75, fol), lerp(lerp(h.z, B9[1], .5), sp[1], fol)], 46, 5); };   // (round 02: a metre further and wider, aimed at the rider's chest until the blow: his head was out of the frame)
    const shake2 = impactCam(lens2, [{ t: ft('bowl', TB), weight: 3, at: [B9[0], GY + 1.1, B9[1]], dir: [f[0], .2, f[1]] }]);
    pieces.bowl = { pose, cam: t => few(shake2(t), [P.C9], 4), subject: [P.C9, P.QC2], behind: 9 };
  }

  // ================================================================== VI · the arrows at the dragon: where each stands in its hide
  const ORDER = 25.95, RANKS = [[-30, -4.5], [-30, -1.5], [-30, 1.5], [-30, 4.5], [-31.5, -3], [-31.5, 0], [-31.5, 3]];
  const partOf = name => dragon.hide(name);
  const hitOf = (t1, part, local) => { dragon.pose(DP.at(t1)); dragon.updateMatrixWorld(true); const o = partOf(part); return { o, p: o.localToWorld(v(...local)) }; };
  const ARROWS = dragonArrows({ ranks: RANKS, n: 12, seed: 7 }).map(a => { const from = v(...a.from);
    if (!a.part) { const d = DP.at(a.t1), to = v(d.x + a.miss[0], d.y + d.up + a.miss[1], d.z + a.miss[2]); return { ...a, from, to, dir: to.clone().sub(from).normalize() }; }
    const { o, p } = hitOf(a.t1, a.part, a.local), dir = p.clone().sub(from).normalize(); return { ...a, from, to: p, dir, o, dl: dir.clone().transformDirection(o.matrixWorld.clone().invert()) }; });
  /** The copies' arrows in flight, and every arrow that stands in the dragon from the frame it arrived. */
  W.dragonArrows = s => { const out = [];
    for (const a of ARROWS) { if (s < a.t0) continue;
      if (s < a.t1 || !a.part) { const u = (s - a.t0) / (a.t1 - a.t0); if (u > 1.6) continue; const p = a.from.clone().lerp(a.to, u); p.y += 1.3 * 4 * u * (1 - Math.min(u, 1)); out.push({ tip: [p.x, p.y, p.z], d: [a.dir.x, a.dir.y + .25 * (1 - 2 * Math.min(u, 1)), a.dir.z], streak: 2.4, w: 3.4, len: 1.4 }); continue; }
      a.o.updateWorldMatrix(true, false); const p = a.o.localToWorld(v(...a.local)), d = a.dl.clone().transformDirection(a.o.matrixWorld); p.addScaledVector(d, .12); out.push({ tip: [p.x, p.y, p.z], d: [d.x, d.y, d.z], streak: 0, w: 3.2, len: 1.5 }); }
    return out; };
  // ---- the archers (the hammer-and-anvil build's stand, by the archery kit): the captain's arm up, held, down; four bows drawn over the second before, loosed 0.2-0.5 s after
  { const ARCH = ['AR1', 'AR2', 'AR3', 'AR4'].map(n => P[n]), kneel = [true, false, true, false], M = [-30.5, 9.6], BETA = 40, mk = markOf(M, BETA), seats = [[3.9, .6], [-3.1, .1], [-1.45, -.1], [.2, .05], [1.85, -.05]];   /* (2026-12-16, the scout's INTO: 1.2 m apart a bow arm at the full draw was 6-24 cm in the next man's head, the captain's sword 24 cm in the last's: 1.65 m, the captain 2 m beyond them) */   // (round 02: the lens stands on the bow-arm side, 58 degrees off their aim: from the string-hand side the drawing hand covered every face, and from along the aim the bow fists did. The captain stands behind them)
    const KA = ARCH.map(fig => { const k = { fig, t: 0 }; k.archer = AR.createArcher(fig, { hand: 'L', root: scene, cheek: .04, pose: q => { const { x, z, yaw, phase = 0, stride = 0, run, back, ...rest } = q; ctx.pose(fig, { x, z, yaw, phase, stride, run, back }, k.t, rest); } }); return k; });
    const AIM = [.1, 13.9], bodies = ARCH.map((fig, i) => { const [x, z] = mk(...seats[i + 1]), R0 = A.resolve(fig, { x, z, yaw: sideOn([x, z], [x + (AIM[0] - M[0]), z + (AIM[1] - M[1])]), y: GY }, kneel[i] ? KNEEL : STANCE);
      return s => ({ ...R0.q, x: R0.x, z: R0.z, yaw: R0.yaw, y: GY, lean: (kneel[i] ? .05 : 0) + .012 * Math.sin(s * 1.7 + i), tilt: .012 * Math.sin(s * 1.3 + i * 2.1), spine: -.012 * Math.sin(s * 2.3 + i * 3.3) }); });
    const ORD = AR.rankOrder(4, { order: ORDER, react: [.2, .5], seed: 11, since: 25.15 });
    const OWN = [['body', [.3, .66, -.2]], ['neck', [-.05, .28, .1]], ['body', [-.35, .6, .9]], ['wingR', [-1.4, .1, -.4]]];
    const KIT = ARCH.map((fig, i) => { const b = bodies[i](0), from = v(b.x, GY + 1.5, b.z); let t1 = ORD[i].release + .75, hit = null; for (let n = 0; n < 4; n++) { hit = hitOf(t1, ...OWN[i]); t1 = ORD[i].release + hit.p.distanceTo(from) / 50; }
      const dir = hit.p.clone().sub(from).normalize(); return { i, t1, part: OWN[i][0], local: OWN[i][1], o: hit.o, to: hit.p, dl: dir.clone().transformDirection(hit.o.matrixWorld.clone().invert()) }; });
    const seqs = KA.map((k, i) => k.archer.shots([{ release: ORD[i].release, speed: 50, arc: 'low', target: [KIT[i].to.x, KIT[i].to.y, KIT[i].to.z], beats: { ...ORD[i].beats }, bodyAt: bodies[i], sink: .1, then: 'lower', name: `${k.fig.name} at the dragon` }]));
    AR.solveShots(seqs);
    for (const k of KIT) ARROWS.push({ kit: true, t0: Infinity, t1: k.t1, part: k.part, local: k.local, o: k.o, dl: k.dl, from: v(), to: k.to, dir: v(0, 0, 1) });
    // (an arrow of the kit is the kit's until it arrives; from then it is drawn standing in the hide, with the others)
    for (const a of ARROWS) if (a.kit) a.t0 = a.t1;
    const PCAP = A.posesFor(P.CAP), CAP_UP = A.pointArm(P.CAP, A.addPose(PCAP.heroStand, { lean: -.06, headPitch: .1 }), [.22, 1, .12], { side: 'R', via: 'side' }), CAP_DOWN = A.pointArm(P.CAP, A.addPose(PCAP.commandPoint, { lean: .12 }), [.3, .55, 1], { side: 'R' });
    const up = 25.2, cap = stander(ctx, P.CAP, { mark: mk(...seats[0]), yaw: EAST + .35, base: 'heroStand', seed: 41, kinds: ['chinUp', 'glance'],
      beats: [{ name: 'draw!', at: up, wind: A.addPose(PCAP.heroStand, { lean: .1, hips: [0, 0, .04] }), hit: CAP_UP, anticipation: 5, strike: 3, hold: Math.round((ORDER - up) / F) - 10, settle: 2, give: .2, then: CAP_UP },
        { name: 'loose!', at: ORDER, wind: A.addPose(CAP_UP, { lean: -.1, spine: -.06 }), hit: CAP_DOWN, anticipation: 4, strike: 3, hold: 16, settle: 10, give: .2, then: A.addPose(PCAP.heroStand, { headPitch: .2 }) }] });
    const archers = (s, t) => { if (s < 24 || s > 29) return; cap(s, t); KA.forEach((k, i) => { k.t = t; seqs[i].at(s, bodies[i](s)); for (const sh of seqs[i].list) { const gone = s >= KIT[i].t1; if (sh.mesh && gone) sh.mesh.visible = false; if (sh.streak && gone) sh.streak.visible = false; } }); };
    W.archers = archers; W.volley = { ORD, seqs, KIT }; W.arrowsHide = () => { for (const q of seqs) for (const sh of q.list) { if (sh.mesh) sh.mesh.visible = false; if (sh.streak) sh.streak.visible = false; } };
    /** A copy's bow: drawn over the second before the order, loosed after it, each on his own beat. */
    W.drawOf = (id, s) => { const i = B.byId(id).idx, r = AB_rnd(i); return s < 24.6 || s > 27.6 ? .25 : .25 + .75 * smooth(25.2 + .5 * r, 26.0 + .5 * r, s) * (1 - smooth(ORDER + .2 + .3 * r, ORDER + .28 + .3 * r, s)); };
    const SKY = s => { const d = DP.at(s); return v(d.x, d.y + d.up, d.z); };
    snap(TT.archers, [['CAP', 'notice', { look: SKY(25.2) }], ['AR1', 'fear'], ['AR2', 'fury'], ['AR3', 'notice'], ['AR4', 'doubt']]);
    beat(ft('archers', up - .15), 'CAP', 'fury', { blink: false }); beat(ft('archers', up), 'CAP', 'shout', { blink: false }); beat(ft('archers', ORDER - .1), 'CAP', 'shout', { blink: false });
    for (const [i, n] of ['AR1', 'AR2', 'AR3', 'AR4'].entries()) { beat(ft('archers', 25.5 + .12 * i), n, [GRIM, 'fury', GRIM, 'fear'][i], { look: SKY(26.2), blink: false }); beat(ft('archers', ORD[i].release + .12), n, ['fury', 'shout', 'notice', GRIM][i], { blink: false }); }
    const figs = [P.CAP, ...ARCH], lens = t => { const k = clamp((t - TT.archers) / 1.8), p = lensAt(M, BETA, lerp(5.9, 5.3, k)); return cam([p[0], GY + lerp(1.2, 1.45, k), p[1]], [M[0], GY + lerp(1.4, 1.75, smooth(.6, 1, k)), M[1]], 38, -2); };
    pieces.archers = { pose: (s, t) => { W.world(s, t); archers(s, t); }, cam: t => few(lens(t), figs, 9), subject: figs, behind: 3, sky: true };
    // ---- dragonHit: from the ground under it: the arrows go in, it throws its head back and sinks
    const lensH = t => { const s = sOf('dragonHit', t), d = DP.at(s), k = clamp((t - TT.dragonHit) / 1.6); return cam([-15.5, GY + 1.25, 35.5], [d.x, d.y + d.up - .5, d.z], lerp(30, 36, k), lerp(-6, 4, k)); };
    pieces.dragonHit = { pose: (s, t) => { W.world(s, t); archers(s, t); }, cam: t => { const c = lensH(t); return CS.deepLens(c, c.look, 8); }, big: true, sky: true, subject: [], lensClear: 2.5 };
  }

  // ================================================================== VI · the dragon on the ground
  const FOUR = ['LU2', 'LU1', 'Q2', 'Q3'], fourFigs = FOUR.map(n => P[n]), TOUCH = DP.T.touch, REAR = DP.T.rear;
  const HEADP = s => { dragon.pose(DP.at(s)); const m = dragon.mouthWorld(); return v(m.x, m.y, m.z); };
  const over = s => { const d = DP.at(s); return v(d.x, d.y + d.up, d.z); };
  const four = FOUR.map((n, k) => { const fig = P[n], mark = REGROUP[n], Pp = A.posesFor(fig), up = { ...Pp.shieldBrace, armL: [2.2, -.25], elbowL: .5, lean: .2, spine: .08, headPitch: .12 }, see = 28.45 + .08 * ((k * 3) % 4), duck = 28.72 + .05 * k;
    // (it comes down south-south-east of them: they turn to it)
    const yawAt = s => EAST + .1 * (k - 1.5) - smooth(29.2 + .1 * k, 29.75 + .1 * k, s) * (Math.PI / 2 - .42 + .12 * (k - 1.5));
    const st = standerY(ctx, fig, { mark, yaw: yawAt, base: 'shieldBrace', seed: 110 + k, kinds: ['shiftFoot', 'glance'], carry: { L: 'board', R: 'rest' },
      beats: [{ name: 'under its wings', at: duck, wind: Pp.shieldBrace, hit: k === 2 ? A.addPose(Pp.crouchReady, { lean: .3, headPitch: .25 }) : up, anticipation: 2, strike: 4, hold: 16, settle: 8, then: Pp.shieldBrace },
        { name: 'the roar', at: REAR + .32 + .05 * k, wind: Pp.shieldBrace, hit: A.addPose(Pp.shieldBrace, { lean: -.16, hips: [0, -.06, .1], headPitch: -.1 }), anticipation: 2, strike: 4, hold: 20, settle: 10, then: Pp.shieldBrace }],
      extra: s => ({ headYaw: -1.0 * pulse(s, see, see + .12, duck - .05, duck + .1), headPitch: -.45 * pulse(s, see, see + .12, duck - .05, duck + .1), hips: [0, -.2 * pulse(s, TOUCH - .05, TOUCH + .08, TOUCH + .4, TOUCH + .8), 0] }) });
    for (const id of ['dragonLands', 'dragonGround']) { const a = S0[id], b = a + (E[id] - TT[id]), put = (s, em, o) => { if (s >= a && s < b) beat(ft(id, s), n, em, o); };
      put(see, 'notice', { look: over(see + .3), blink: false }); put(see + .2, ['fear', 'alarm', 'fear', 'surprise'][k], { look: over(see + .5), blink: false }); put(TOUCH + .1, ['alarm', 'fear', 'fury', 'fear'][k], { look: v(LANDS[0], GY + 3, LANDS[1]), blink: false }); put(REAR + .35, ['fear', 'pain', 'fear', 'shout'][k], { blink: false }); put(REAR + 1.3, [GRIM, 'fear', 'fury', GRIM][k], { look: v(LANDS[0], GY + 3, LANDS[1]) }); }
    return { n, fig, at: (s, t) => st(s, t) }; });
  const fourAt = (s, t) => { if (s >= 27.5) four.forEach(f => f.at(s, t)); };
  snap(TT.dragonLands, FOUR.map((n, k) => [n, [GRIM, 'fear', 'fury', 'doubt'][k]]));
  // ---- the hoglin that charges it: its way to the jaws, the jaws that carry it, the throw
  const SN = DP.T.snatch, TH = DP.T.throw; dragon.pose(DP.at(SN)); const J0 = dragon.jawsWorld().clone(), c0 = HOG_CHARGE.from, dJ = Math.hypot(J0.x - c0[0], J0.z - c0[1]), tGo = SN - dJ / HOG_RUN;
  const hp4c = R.ridePath([[tGo - .6, c0[0] + (c0[0] - J0.x) / dJ * 4.5, c0[1] + (c0[1] - J0.z) / dJ * 4.5], [tGo, c0[0], c0[1]], [SN, J0.x, J0.z], [SN + .5, J0.x + (J0.x - c0[0]) / dJ * 4.7, J0.z + (J0.z - c0[1]) / dJ * 4.7]], { horse: G.HG4, groundAt: flat, phase: .4 });
  /** Where the jaws hold it (round 02): its back in the teeth, the beast ahead of the muzzle and under it, clear of the neck and the chest. */
  const held = () => { dragon.updateMatrixWorld(true); const j = dragon.jawsWorld(), m = dragon.mouthWorld(), fw = v(m.x - j.x, m.y - j.y, m.z - j.z).normalize(); return v(j.x + fw.x * 1.05 * HOG_SIZE, j.y + fw.y * 1.05 * HOG_SIZE - .95 * HOG_SIZE, j.z + fw.z * 1.05 * HOG_SIZE); };
  /** Its legs go on running in the air (the gallop of its last stride, played over). */
  const kick = s => hp4c.at(SN - .5 + ((s - SN) * 1.7 % .45));
  dragon.pose(DP.at(TH)); const JT = held(), fly = flung({ from: [JT.x, JT.y, JT.z], vel: HOG_CHARGE.throwVel, at: TH, ground: GY + .45, spin: [5, 1], slide: 2, rest: [0, 0] }); W.hogFly = fly;
  for (const e of fly.events ?? []) ctx.events.push({ n: 14, low: .3, back: .2, size: .8, ...e, at: [e.at[0], GY, e.at[2]] });
  try { ctx.events.push(...R.dustEvents(hp4c, { from: tGo - .5, to: SN, amount: 1 })); } catch { /* outside its span */ }
  ctx.impacts.push({ t: ft('dragonLands', TOUCH), weight: 3, stop: false, at: [LANDS[0], GY, LANDS[1]], dir: [0, -1, 0], name: 'the dragon lands' }, { t: ft('dragonGround', SN), weight: 3, stop: true, at: [J0.x, J0.y, J0.z], dir: [0, 1, 0], name: 'the jaws close' }, { t: ft('dragonGround', fly.land), weight: 3, at: [fly.spot[0], GY, fly.spot[2]], dir: [0, -1, 0], name: 'the hoglin lands' });
  for (let i = 0; i < 10; i++) { const a = i / 10 * 2 * Math.PI; ctx.events.push({ t: TOUCH + .02 * (i % 3), kind: 'land', at: [LANDS[0] + Math.cos(a) * 2.6, GY, LANDS[1] + Math.sin(a) * 2.6], dir: [Math.cos(a), Math.sin(a)], strength: 1.5, n: 12, low: .35, back: .1, size: 1.0 }); }
  const charge4 = tuskToss({ at: SN - .02, wind: 6, strike: 3, hold: 2, back: 4 });
  const hog4c = s => { const hg = G.HG4; if (s < tGo - .6) return;
    if (s < SN) { W.hog4(s, hp4c, [charge4]); return; }
    const q0 = s < TH ? null : fly(s); hg.visible = true; hg.pose(!q0 || q0.air ? kick(s) : hp4c.at(SN - 1e-3));
    if (s < TH) { const j = held(), k = (s - SN) / (TH - SN), e = smooth(0, .25, k); hg.position.set(lerp(J0.x, j.x, e), lerp(GY, j.y, e), lerp(J0.z, j.z, e)); hg.rotation.set(.35 * k, hg.rotation.y + .6 * k, .8 * k); return; }
    const q = q0, dn = q.air ? 0 : smooth(fly.land, fly.land + .2, s); hg.position.set(q.p[0], q.p[1], q.p[2]); hg.rotation.set(.35 * (1 - dn), hg.rotation.y + .6 + q.roll, lerp(.8, Math.PI / 2, dn) + q.pitch); };
  W.hog4c = hog4c;
  // ---- the men who come to the captain's side, and go at it with him
  // (Round 02, from the final frames: LS1's lane ended at z 59.4 and ran over the man the horse bowled, who lies at (1.0, 59.8) with his
  // head to the west. It now bears for the dragon, to z 57.0, and passes his feet .9 m to the north.)
  const COME = [['Q1', [8.4, 55.4], [-4.6, 54.6]], ['LS1', [8.0, 60.2], [-5.2, 57.0]], ['PG1', [10.6, 57.4], [-3.4, 56.9]], ['PG3', [11.4, 60.4], [-3.0, 61.0]]], whoE = A.groupRun(4, 91);
  const come = COME.map(([n, m, to], k) => { const fig = P[n], go = 34.42 + .07 * k, arr = 33.2 + .12 * k, shield = !!fig.props.shield && n === 'Q1';
    const run1 = W.alRun[n]([[30.2, m[0] + 24.5 + 1.5 * k, m[1] + 1.5 - k], [go - .5, m[0] + 3.2, m[1] + .1], [go, m[0], m[1]], [go + .5, m[0] - 1.3, lerp(m[1], to[1], .1)], [go + 2.4, to[0], to[1]]]);
    for (const [id, list] of [['dragonGround', [[arr - .2, 'fear'], [arr + .4, [GRIM, 'fury', 'contempt', 'fury'][k]]]], ['end', [[34.15, [GRIM, 'fear', 'fury', 'doubt'][k]], [go - .12, ['shout', GRIM, 'shout', 'fury'][k]], [go + .5, ['fury', 'shout', 'fury', 'shout'][k]]]]]) for (const [s, em] of list) beat(ft(id, s), n, em, { look: HEADP(Math.min(s + .2, 35.5)), blink: false });
    return { n, fig, at: (s, t) => { if (s < 30.2) return; if (n === 'Q1' && fig.props.shield) fig.props.shield.visible = true; run1(s, t); } }; });
  const comeAt = (s, t) => come.forEach(c => c.at(s, t));
  beat(ft('dragonGround', 30.7), 'HALDOR', 'alarm', { look: HEADP(30.7), blink: false }); beat(ft('dragonGround', 31.9), 'HALDOR', 'fury', { look: HEADP(31.9) }); beat(ft('dragonGround', TH + .2), 'HALDOR', 'surprise', { blink: false });
  snap(TT.end, [['HALDOR', GRIM, { look: HEADP(34.1) }]]); beat(ft('end', 33.62), 'HALDOR', 'fury', { blink: false }); beat(ft('end', 34.2), 'HALDOR', 'shout', { blink: false });
  const finale = (s, t) => { W.world(s, t, { hog4: false }); W.wing(s, t); W.wingLate(s, t); fourAt(s, t); hog4c(s); comeAt(s, t); };

  // ---- dragonLands: from behind the alliance's second line; it comes over them and down
  { const T0 = TT.dragonLands, lens = t => { const s = sOf('dragonLands', t), k = clamp((t - T0) / 1.8), d = DP.at(s), fol = smooth(28.6, 29.3, s); return cam([-9.4 - .3 * k, GY + lerp(.45, .55, k), 34.6 + .4 * k], [lerp(-15.9, d.x, fol * .3), lerp(GY + 1.6, GY + 3.1, fol), lerp(40.2, d.z, fol * .3)], lerp(52, 48, k), lerp(-5, 2, k)); };   // (the four stay in the lower half: the dragon comes into the top of the frame and down behind them)
    const shake = impactCam(lens, [{ t: ft('dragonLands', TOUCH), weight: 3, at: [LANDS[0], GY, LANDS[1]], dir: [0, -1, 0] }]);
    pieces.dragonLands = { pose: finale, cam: t => few(shake(t), fourFigs, 30), subject: fourFigs, behind: 9, lensClear: 2.2 }; }
  // ---- dragonGround: it rears; the captain's horse rears; the hoglin; the throw
  { const T0 = TT.dragonGround, lens = t => { const s = sOf('dragonGround', t), k = clamp((t - T0) / 4), q = fly(s), fol = q && s > TH ? smooth(TH, TH + .5, s) * .55 : 0, hd = HEADP(s);
      return cam([11.6 - .9 * k, GY + lerp(.95, 1.15, k), 65.2 - .4 * k], [lerp(lerp(-8.5, hd.x, .3), q ? q.p[0] : 0, fol), lerp(GY + 3.3, q ? q.p[1] : 0, fol * .6), lerp(lerp(53.4, hd.z, .3), q ? q.p[2] : 0, fol)], lerp(42, 39, k), lerp(3, -2, k)); };
    const shake = impactCam(lens, [{ t: ft('dragonGround', REAR + .3), weight: 2, at: [LANDS[0], GY + 5, LANDS[1]], dir: [1, 0, 0] }, { t: ft('dragonGround', SN), weight: 3, at: [J0.x, J0.y, J0.z], dir: [0, 1, 0] }, { t: ft('dragonGround', fly.land), weight: 3, at: [fly.spot[0], GY, fly.spot[2]], dir: [0, -1, 0] }]);
    pieces.dragonGround = { pose: finale, cam: t => CS.fewSharp(shake(t), [headOf(P.HALDOR), HEADP(sOf('dragonGround', t))], { behind: 30, soft: .9, share: .18, min: .22 }), subject: [P.HALDOR], behind: 12, lensClear: 2.5 }; }
  // ---- end: the captain and the four who came; the sword up, level; they go at it
  { const T0 = TT.end, five = [P.HALDOR, ...COME.map(c => P[c[0]])], lens = t => { const k = clamp((t - T0) / 2), s = sOf('end', t), h = W.HALP.at(clamp(s, W.HALP.t0, W.HALP.t1 - .01)); return cam([-10.4 + .5 * k, GY + lerp(.7, .85, k), 61.6 + .25 * k], [lerp(6.4, h.x, .8), GY + lerp(2.0, 1.9, k), lerp(57.6, h.z, .8)], lerp(40, 44, k), lerp(-3, 3, k)); };   // (round 02: 7 m further west: the horse came past the lens and its rump filled the frame)
    pieces.end = { pose: finale, cam: t => few(lens(t), five, 5), subject: five, behind: 10, lensClear: 1.6 }; }
  W.fourAt = fourAt; W.finale = finale;
  return { pieces };
}
const AB_rnd = i => { const x = Math.sin((i + 1) * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
