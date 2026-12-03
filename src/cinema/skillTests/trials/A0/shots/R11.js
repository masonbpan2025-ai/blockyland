// R11 · S41 `saddleCut` · a rider cuts a man of the rear rank down; the men beside him (BENCH_ANNOTATED.md R11).
import { line, stepped, dirOf, dropProp } from '../util.js';
const TC = 43.6333;
const M = { TURNER: [11.37, 26.35, 185], RF2: [12.28, 25.48, 200], RF1: [13.49, 25.01, 175] };
export default {
  id: 'R11', figs: ['TURNER', 'RF2', 'RF1', 'QR1', 'QR2', 'QR3', 'QR4', 'QR5'], focus: { behind: 5, keepBehind: 4 }, look: { expose: true },
  setup(ctx) {
    const { A, GY } = ctx, sOf = f => ctx.shot.planAt + f / 30;
    // the rider and his cut
    let fig = null, CUT = null;
    const a = ctx.assign({ id: 'qiCav1:0', side: 'qi', from: 43.1, to: 44.6, hands: 'left', extra: s => (CUT ? CUT(s) : null) });
    fig = a.rider;
    const arm = (body, o) => ({ ...body, ...A.reach(fig, body, { side: 'R', ...o }) });
    const CARRY = arm({ lean: 0 }, { toward: [.6, -.22, .55], extend: .55, blade: [.42, .82, .38] });
    const WIND = arm({ lean: -.04, twist: -.38, tilt: .06 }, { toward: [.55, .8, -.3], extend: .78, blade: [.2, .55, -.8] });
    let HIT = null; const hitOf = hy => arm({ lean: .2, twist: .3, tilt: -.35 }, { toward: [.55, hy, -.1], extend: 1, blade: 'arm' }); HIT = hitOf(-.5);
    const THRU = arm({ lean: .23, twist: .55, tilt: -.21 }, { toward: [.30, -.78, -.7], extend: .96, blade: 'arm' });
    const bl = (x, y, k) => A.blendPose(x, y, k, fig, true);
    CUT = s => {
      const g = (s - TC) * 30;
      if (g < -13) return CARRY; if (g < -4) return bl(CARRY, WIND, ctx.smooth(-13, -4, g)); if (g < -3) return WIND;
      if (g < 0) return bl(WIND, HIT, ((g + 3) / 3) ** 1.4); if (g < 5) return bl(HIT, THRU, 1 - (1 - g / 5) ** 2);
      if (g < 9) return THRU; if (g < 25) return bl(THRU, CARRY, ctx.smooth(9, 25, g)); return CARRY;
    };
    // the three on foot
    const P = {}; for (const n of ['TURNER', 'RF2', 'RF1']) P[n] = A.posesFor(ctx.cast[n]);
    const braced = { ...P.TURNER.shieldBrace, lean: (P.TURNER.shieldBrace.lean ?? 0) + .04 };
    const tIdle = A.idle(71, { base: braced, kinds: ['chinUp', 'shiftFoot'], energy: .6, alive: 1.1, carry: { L: 'board', R: 'rest' } });
    const r2Idle = A.idle(77, { base: P.RF2.shieldBrace, kinds: ['glance', 'hitch'], energy: .7, alive: 1.2, carry: { L: 'board', R: 'rest' } });
    const f1 = ctx.cast.RF1, LIFT = { ...P.RF1.ready, ...A.reach(f1, P.RF1.ready, { side: 'R', toward: [.15, .7, .7], extend: .9, blade: [.1, .8, .55] }) };
    const r1Idle = A.idle(83, { base: P.RF1.ready, kinds: ['glance', 'shiftFoot'], energy: .7, alive: 1.2, carry: 'R' });
    const st = { a, tIdle, r2Idle, r1Idle, LIFT, tm: { x: M.TURNER[0], z: M.TURNER[1] } };
    const build = () => { st.fall = A.collapse(ctx.cast.TURNER, { at: TC, kind: 'side', drop: true, from: tIdle(sOf(15)), mark: { x: st.tm.x, z: st.tm.z, yaw: ctx.yawOf(185), y: GY }, dir: [-.375, -.927], ground: GY }); };
    build();
    // the check: the blade on his helmet, 3-7 cm deep, at 0.40-0.62 of it
    // (the plan's 1-D correction diverged on the cast: the step's sign is not the depth's. A scan along the line instead.)
    const away = dirOf(68), m0 = { ...st.tm }, sc = c => Math.abs(c.depth - .05) + (c.u < .4 ? .4 - c.u : c.u > .62 ? c.u - .62 : 0);
    let best = null;
    const along = dirOf(338), at = (d1, d2) => ({ x: m0.x + away[0] * d1 + along[0] * d2, z: m0.z + away[1] * d1 + along[1] * d2 });
    const one = (hy, d1, d2) => { HIT = hitOf(hy); st.tm = at(d1, d2); build(); ctx.posedAt(16, st); const c = ctx.S.contact(fig, ctx.cast.TURNER, { hands: false }); return { v: sc(c), c, d: d1, d2, tm: st.tm, hy }; };
    for (const hy of [-.5, -.62, -.74]) for (let d1 = -.3; d1 <= .301; d1 += .1) for (let d2 = -.5; d2 <= .501; d2 += .1) { const r = one(hy, d1, d2); if (!best || r.v < best.v) best = r; }
    if (best.v > .01) { const b0 = best; for (let d1 = b0.d - .06; d1 <= b0.d + .061; d1 += .03) for (let d2 = b0.d2 - .06; d2 <= b0.d2 + .061; d2 += .03) { const r = one(b0.hy, d1, d2); if (r.v < best.v) best = r; } }
    HIT = hitOf(best.hy); st.tm = best.tm; build();
    { ctx.posedAt(16, st); const W = o => { const w = o.getWorldPosition(ctx.v(0,0,0)); return [w.x.toFixed(2), w.y.toFixed(2), w.z.toFixed(2)].join(','); }; ctx.log('DBG f16 hand', W(fig.handR), 'tip', W(fig.props.tip), 'riderHips', W(fig.hips), 'Thead', W(ctx.cast.TURNER.head), 'Tpos', W(ctx.cast.TURNER)); }
    ctx.log(`cut: hy ${best.hy} off ${best.d.toFixed(2)} m along 68, ${best.d2.toFixed(2)} along 338, depth ${best.c.depth.toFixed(3)} along ${best.c.u?.toFixed(2)}`);
    // his sword leaves his fist
    const w = ctx.cast.TURNER.props.weapon, rel = st.fall.release;
    if (w && rel) st.drop = dropProp(ctx, st, w, (rel - ctx.shot.planAt) * 30, rel, [-.375, -.927], .4);
    // the lens
    const raw = t => { const f = (t - ctx.shot.planAt) * 30; return { pos: line(ctx, [15.46, 1.75, 31.81], [15.21, 1.75, 31.20], 44, f), look: ctx.v(11.13, GY + 1.6, 26.56), fov: 40, roll: .02 }; };
    const base = ctx.CAM.impactCam(raw, [{ t: TC, weight: 3, at: [11.46, GY + 1.83, 26.43], dir: [-.37, -.6, -.7], res: 'hit' }]);
    st.lens3 = ctx.fewLens(base, ['TURNER', 'RF2', 'RF1'], { behind: 5 });
    st.lens4 = ctx.fewLens(base, ['TURNER', 'RF2', 'RF1', a.name], { behind: 5 });
    return st;
  },
  hide() { return ['rdInf3:60', 'rdInf3:61', 'rdInf3:62', 'rdInf3:63', 'rdInf3:64']; },
  cam(ctx, f, t, st) { return (f >= 12 && f <= 22 ? st.lens4 : st.lens3)(t); },
  pose(ctx, f, s, st) {
    const { A } = ctx;
    // TURNER
    if (s < TC) ctx.stand('TURNER', { x: st.tm.x, z: st.tm.z, yaw: ctx.yawOf(185) }, st.tIdle(s), s);
    else ctx.poser('TURNER')(st.fall(s));
    if (st.drop) st.drop(s); else if (ctx.cast.TURNER.props.weapon) ctx.cast.TURNER.props.weapon.visible = true;
    // RF2: braced; a start back; backs away behind his board
    {
      const fig = ctx.cast.RF2, k = ctx.smooth(18, 20, f) - .5 * ctx.smooth(20, 25, f);
      let q = st.r2Idle(s); if (k > 0) q = A.addPose(q, { lean: -.16 * k, headPitch: .12 * k });
      const r = stepped(ctx, fig, q, { x: M.RF2[0], z: M.RF2[1], yaw: ctx.yawOf(M.RF2[2]) }, dirOf(340).map(x => x * .8), ctx.smooth(24, 44, f), 2);
      ctx.stand('RF2', r.mark, r.q, s);
    }
    // RF1: lifts his sword at the next rider, lowers it, two steps back with it up again
    {
      const fig = ctx.cast.RF1, up = ctx.smooth(0, 6, f) - ctx.smooth(14, 19, f) + ctx.smooth(24, 32, f);
      const q0 = st.r1Idle(s), q = A.blendPose(q0, { ...q0, ...Object.fromEntries(Object.entries(st.LIFT).filter(([k]) => /R$|^(lean|twist)$/.test(k))) }, ctx.clamp(up), fig, true);
      const r = stepped(ctx, fig, q, { x: M.RF1[0], z: M.RF1[1], yaw: ctx.yawOf(M.RF1[2]) }, dirOf(340).map(x => x * .7), ctx.smooth(22, 40, f), 2);
      ctx.stand('RF1', r.mark, r.q, s);
    }
  },
  faces(ctx, st) {
    const R = st.a?.name;
    return [
      ...(R ? [{ f: 0, who: R, emotion: 'fury', snap: true, look: 'TURNER' }, { f: 12, who: R, emotion: 'shout', blink: false }, { f: 21, who: R, emotion: 'fury' }] : []),
      { f: 0, who: 'TURNER', emotion: 'fear', snap: true, ...(R ? { look: R } : {}) }, { f: 17, who: 'TURNER', emotion: 'surprise', look: null, blink: false },
      { f: 19, who: 'TURNER', emotion: 'pain' }, { f: 35, who: 'TURNER', emotion: 'asleep' },
      { f: 0, who: 'RF2', emotion: 'resolve', snap: true }, { f: 20, who: 'RF2', emotion: 'alarm', look: 'TURNER' }, { f: 30, who: 'RF2', emotion: 'fear' },
      { f: 0, who: 'RF1', emotion: 'fury', snap: true, look: [16, ctx.GY + 2.8, 36] }, { f: 22, who: 'RF1', emotion: 'fear' },
    ];
  },
};
