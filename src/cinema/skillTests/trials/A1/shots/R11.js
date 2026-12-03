// R11 · S41 `saddleCut` · a rider cuts a man of the rear rank down; the men beside him (BENCH_ANNOTATED.md R11).
const TC = 43.6333;
const D2R = Math.PI / 180;
const along = (p, brg, d) => [p[0] + Math.sin(brg * D2R) * d, p[1] - Math.cos(brg * D2R) * d];
export default {
  id: 'R11', figs: ['TURNER', 'RF2', 'RF1', 'QR1', 'QR2', 'QR3', 'QR4', 'QR5'], focus: { behind: 5, keepBehind: 4 }, look: { expose: true },
  hide: () => ['rdInf3:60', 'rdInf3:61', 'rdInf3:62', 'rdInf3:63', 'rdInf3:64'],
  setup(ctx) {
    const { A, GY } = ctx, planAt = ctx.shot.planAt, sOf = f => planAt + f / 30, fOf = s => (s - planAt) * 30;
    const st = { turner: [11.37, 26.35], arm: null, hd: .5 };
    const armOf = fig => {
      const arm = (body, o) => ({ ...body, ...A.reach(fig, body, { side: 'R', ...o }) });
      const CARRY = arm({ lean: 0 }, { toward: [.6, -.22, .55], extend: .55, blade: [.42, .82, .38] });
      const WIND = arm({ lean: -.04, twist: -.38, tilt: .06 }, { toward: [.55, .8, -.3], extend: .78, blade: [.2, .55, -.8] });
      const HIT = arm({ lean: .2, twist: .3, tilt: -.35 }, { toward: [.55, -st.hd, -.1], extend: 1, blade: 'arm' });
      const THRU = arm({ lean: .23, twist: .55, tilt: -.21 }, { toward: [.30, -.78, -.7], extend: .96, blade: 'arm' });
      const bl = (a, b, k) => A.blendPose(a, b, k, fig, true), sm = x => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };
      return s => { const g = (s - TC) * 30;
        if (g < -13) return CARRY; if (g < -4) return bl(CARRY, WIND, sm((g + 13) / 9)); if (g < -3) return WIND;
        if (g < 0) return bl(WIND, HIT, Math.pow((g + 3) / 3, 1.4)); if (g < 5) return bl(HIT, THRU, 1 - (1 - g / 5) ** 2);
        if (g < 9) return THRU; if (g < 25) return bl(THRU, CARRY, sm((g - 9) / 16)); return CARRY; };
    };
    const a = ctx.assign({ id: 'qiCav1:0', side: 'qi', from: 43.1, to: 44.6, hands: 'left', extra: s => (st.arm ??= armOf(a.rider))(s) });
    st.rider = a.name;
    // the men on foot
    const P = n => A.posesFor(ctx.cast[n]);
    const PT_ = P('TURNER'), P2 = P('RF2'), P1 = P('RF1'), f1 = ctx.cast.RF1;
    st.turnerQ = { ...A.addPose(PT_.shieldBrace, { lean: .04 }) };
    st.tIdle = A.idle(71, { base: st.turnerQ, kinds: ['glance', 'shiftFoot'], energy: .5, alive: 1.1, carry: { L: 'board', R: 'rest' } });
    st.rf2Idle = A.idle(73, { base: P2.shieldBrace, kinds: ['hitch', 'adjust'], energy: .7, alive: 1.3, carry: { L: 'board', R: 'rest' } });
    const LIFT = { ...P1.ready, ...A.reach(f1, P1.ready, { side: 'R', toward: [.15, .7, .7], extend: .9, blade: [.1, .8, .55] }) };
    st.rf1 = A.act(f1, { base: A.idle(77, { base: P1.ready, kinds: ['glance', 'heft'], energy: .7, alive: 1.3, carry: 'R' }), beats: [
      { at: sOf(5), wind: P1.ready, hit: LIFT, anticipation: 3, top: 0, strike: 3, hold: 6, settle: 6, then: P1.ready, show: false },
      { at: sOf(27), wind: P1.ready, hit: LIFT, anticipation: 3, top: 0, strike: 3, hold: 30, settle: 6, show: false }] });
    const yT = ctx.yawOf(185);
    // RF2 backs away 0.8 m along 340 (f24-f44); RF1 two steps back 0.7 m along 340 (f22-f44)
    const m2 = [12.28, 25.48], m1 = [13.49, 25.01], e2 = along(m2, 340, .8), e1 = along(m1, 340, .7);
    st.r2 = ctx.route([[sOf(0), ...m2, { yaw: ctx.yawOf(200) }], [sOf(24), ...m2, { yaw: ctx.yawOf(200), back: true }], [sOf(44), ...e2, { yaw: ctx.yawOf(200) }], [sOf(60), ...e2]], { leg: 'RF2' });
    st.r1 = ctx.route([[sOf(0), ...m1, { yaw: ctx.yawOf(175) }], [sOf(22), ...m1, { yaw: ctx.yawOf(175), back: true }], [sOf(44), ...e1, { yaw: ctx.yawOf(175) }], [sOf(60), ...e1]], { leg: 'RF1' });
    // the blow's check: TURNER moved along the rider's right (bearing 68) by (depth - 0.05)
    const cutCheck = () => { st.col = A.collapse(ctx.cast.TURNER, { at: TC, kind: 'fold', from: A.addPose(st.tIdle(sOf(15)), {}), mark: { x: st.turner[0], z: st.turner[1], yaw: yT, y: GY }, dir: [-.375, -.927], ground: GY }); };
    cutCheck();
    let c = null;
    // (the plan's 1-D correction ran away on this harness: the first depth was -0.24 and each step made it worse; a scan along the rider's right instead)
    const m0 = st.turner.slice(); let best = null;
    for (const hd of [.5, .65, .8]) for (let d = -.3; d <= .301; d += .1) for (const dy of [-.3, -.15, 0, .15, .3]) {
      st.hd = hd; st.arm = null;
      st.turner = along(along(m0, 68, d), 338, dy); cutCheck(); ctx.posedAt(16, st); const cc = ctx.S.contact(a.rider, ctx.cast.TURNER, { hands: false });
      if (!cc || !Number.isFinite(cc.depth)) continue;
      const score = Math.abs(cc.depth - .05) * 10 + Math.max(0, Math.abs(cc.along - .51) - .11) * 5 + Math.abs(d) * .03 + Math.abs(dy) * .03 + Math.abs(hd - .5) * .05;
      if (!best || score < best.score) best = { score, d, dy, hd, c: cc };
    }
    st.turner = best ? along(along(m0, 68, best.d), 338, best.dy) : m0; st.hd = best?.hd ?? .5; st.arm = null; cutCheck(); c = best?.c ?? null;
    ctx.log('cut check', { depth: c && +(+c.depth).toFixed(3), along: c?.along, part: c?.part, turner: st.turner.map(x => +x.toFixed(2)), hd: st.hd });
    st.fOf = fOf;
    const base = t => { const f = (t - planAt) * 30, k = Math.min(1, Math.max(0, f / 44));
      return { pos: ctx.v(15.46 - .25 * k, GY + 1.75, 31.81 - .61 * k), look: ctx.v(11.13, GY + 1.6 - .4 * ctx.smooth(17, 32, f), 26.56), fov: 40, roll: .02 }; };
    st.cam = ctx.CAM.impactCam(base, [{ t: TC, weight: 3, at: [11.46, GY + 1.83, 26.43], dir: [-.37, -.6, -.7], res: 'hit' }]);
    st.fewA = ctx.fewLens(st.cam, ['TURNER', 'RF2', 'RF1'], { behind: 5 });
    st.fewB = ctx.fewLens(st.cam, ['TURNER', 'RF2', 'RF1', a.name], { behind: 5 });
    return st;
  },
  // (the rider stays sharp on the three alone: 3-5 % blur at f10-f26; with him in the few, f16 stopped to f/0.63 and 7 were readable)
  cam(ctx, f, t, st) { return st.fewA(t); },
  pose(ctx, f, s, st) {
    const { A } = ctx, yT = ctx.yawOf(185);
    // TURNER
    if (s >= TC) { ctx.poser('TURNER')(st.col(s)); ctx.cast.TURNER.props.weapon.visible = s < (st.col.release ?? Infinity); }
    else { ctx.cast.TURNER.props.weapon.visible = true; ctx.stand('TURNER', { x: st.turner[0], z: st.turner[1], yaw: yT }, st.tIdle(s), s); }
    // RF2
    { const k = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - 18) / 4))) * (f >= 18 && f <= 26 ? 1 : 0), start = f >= 18 && f <= 22 ? Math.sin(Math.PI / 2 * (f - 18) / 4) : f > 22 && f < 30 ? 1 - (f - 22) / 8 : 0;
      const q = A.addPose(st.rf2Idle(s), { lean: -.16 * start, headPitch: .12 * start }); void k;
      const w = st.r2(s); if (w.stride > .02) ctx.act('RF2', w, s, q); else ctx.stand('RF2', { x: w.x, z: w.z, yaw: w.yaw }, q, s); }
    // RF1
    { const q = st.rf1(s), w = st.r1(s); if (w.stride > .02) ctx.act('RF1', w, s, q); else ctx.stand('RF1', { x: w.x, z: w.z, yaw: w.yaw }, q, s); }
  },
  faces(ctx, st) {
    const R = st?.rider;
    return [
      ...(R ? [{ f: 0, who: R, emotion: 'fury', snap: true }, { f: 12, who: R, emotion: 'shout', blink: false }, { f: 20, who: R, emotion: 'fury' }] : []),
      { f: 0, who: 'TURNER', emotion: 'fear', snap: true, ...(R ? { look: R } : {}) }, { f: 17, who: 'TURNER', emotion: 'surprise', look: null, blink: false },
      { f: 19, who: 'TURNER', emotion: 'pain' }, { f: 35, who: 'TURNER', emotion: 'asleep' },
      { f: 0, who: 'RF2', emotion: 'resolve', snap: true }, { f: 20, who: 'RF2', emotion: 'alarm', look: 'TURNER' }, { f: 30, who: 'RF2', emotion: 'fear' },
      { f: 0, who: 'RF1', emotion: 'fury', snap: true, look: [16, ctx.GY + 2.8, 36] }, { f: 22, who: 'RF1', emotion: 'fear' },
    ];
  },
};
