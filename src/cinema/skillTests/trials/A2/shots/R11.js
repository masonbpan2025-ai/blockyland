// R11 · S41 saddleCut · a rider cuts a man of the rear rank down; the men beside him (BENCH_ANNOTATED R11).
const D2R = Math.PI / 180;
const bearingVec = b => [Math.sin(b * D2R), -Math.cos(b * D2R)];
const TC = 43.6333;
export default {
  id: 'R11', figs: ['TURNER', 'RF2', 'RF1', 'QR1', 'QR2', 'QR3', 'QR4', 'QR5'], focus: { behind: 5, keepBehind: 4 }, look: { expose: true },
  hide: () => ['rdInf3:60', 'rdInf3:61', 'rdInf3:62', 'rdInf3:63', 'rdInf3:64', 'rdInf3:34', 'qiInf3:48'],
  setup(ctx) {
    const { A, S, GY, cast } = ctx, at = ctx.shot.planAt, F = 1 / 30, sm = ctx.smooth, bp = A.blendPose;
    const st = { turner: { x: 11.37, z: 26.35 }, col: null, hold: { a: null }, up: -.5, tilt: -.35, lean: .2 };
    // the rider
    const hold = st.hold;
    const mkArm = (body, o) => ({ ...body, ...A.reach(hold.a.rider, body, { side: 'R', ...o }) });
    const cache = {};
    const arms = () => cache.arms ??= {
      CARRY: mkArm({ lean: 0 }, { toward: [.6, -.22, .55], extend: .55, blade: [.42, .82, .38] }),
      WIND: mkArm({ lean: -.04, twist: -.38, tilt: .06 }, { toward: [.55, .8, -.3], extend: .78, blade: [.2, .55, -.8] }),
      HIT: mkArm({ lean: st.lean, twist: .3, tilt: st.tilt }, { toward: [.55, st.up, -.1], extend: 1, blade: 'arm' }),
      THRU: mkArm({ lean: .23, twist: .55, tilt: -.21 }, { toward: [.30, -.78, -.7], extend: .96, blade: 'arm' }),
    };
    const cut = s => {
      const { CARRY, WIND, HIT, THRU } = arms(), fig = hold.a.rider, g = (s - TC) * 30, bl = (a, b, k) => bp(a, b, k, fig, true);
      if (g < -13) return CARRY;
      if (g < -4) return bl(CARRY, WIND, sm(-13, -4, g));
      if (g < -3) return WIND;
      if (g < 0) return bl(WIND, HIT, ((g + 3) / 3) ** 1.4);
      if (g < 5) return bl(HIT, THRU, 1 - (1 - g / 5) ** 2);
      if (g < 9) return THRU;
      if (g < 25) return bl(THRU, CARRY, sm(9, 25, g));
      return CARRY;
    };
    const a = ctx.assign({ id: 'qiCav1:0', side: 'qi', from: 43.1, to: 44.6, hands: 'left', extra: s => cut(s) });
    hold.a = a; st.a = a;
    // the men
    const PT = A.posesFor(cast.TURNER), P2 = A.posesFor(cast.RF2), P1 = A.posesFor(cast.RF1);
    const turnerBase = { ...PT.shieldBrace, lean: .04 };
    const idleT = A.idle(81, { base: turnerBase, kinds: ['glance', 'shiftFoot'], energy: .6, alive: 1.1, carry: { L: 'board', R: 'rest' } });
    const idle2 = A.idle(87, { base: P2.shieldBrace, kinds: ['hitch', 'shiftFoot'], energy: .7, alive: 1.1, carry: { L: 'board', R: 'rest' } });
    const lifted = { ...P1.ready, ...A.reach(cast.RF1, P1.ready, { side: 'R', toward: [.15, .7, .7], extend: .9, blade: [.1, .8, .55] }) };
    const lowered = P1.ready;
    const idle1 = A.idle(93, { base: P1.ready, kinds: ['glance', 'heft'], energy: .7, alive: 1.1, carry: { L: 'board', R: 'rest' } });
    st.qT = s => idleT(s);
    st.q2 = (f, s) => { const b = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - 18) / 8))); return A.addPose(idle2(s), { lean: -.16 * b, headPitch: .12 * b }); };
    st.q1 = (f, s) => { const up1 = 1 - sm(14, 19, f) + sm(22, 34, f), base = idle1(s); return bp(base, lifted, Math.min(1, Math.max(0, up1)), cast.RF1); };
    const dir340 = bearingVec(340);
    const rt2 = ctx.route([[at + 24 * F, 12.28, 25.48, { yaw: ctx.yawOf(200) }], [at + 44 * F, 12.28 + .8 * dir340[0], 25.48 + .8 * dir340[1], { yaw: ctx.yawOf(200), back: false }]], { leg: 'RF2' });
    const rt1 = ctx.route([[at + 22 * F, 13.49, 25.01, { yaw: ctx.yawOf(175) }], [at + 38 * F, 13.49 + .7 * dir340[0], 25.01 + .7 * dir340[1], { yaw: ctx.yawOf(175) }]], { leg: 'RF1' });
    st.rt2 = rt2; st.rt1 = rt1;
    // the cut: the man stands where the blade meets him with its middle (the plan's check, along the rider's right: bearing 68)
    const along = bearingVec(68), base0 = { ...st.turner };
    // the plan's check, widened: the blade must meet him with its middle AND lie across the picture (not straight down beside the horse, where the horse hides it)
    const W = new ctx.T.Vector3(), Tp = new ctx.T.Vector3();
    const shape = () => { const w = a.rider.props.weapon, t = a.rider.props.tip; w.updateWorldMatrix(true, false); t.updateWorldMatrix(true, false); w.getWorldPosition(W); t.getWorldPosition(Tp); const d = Tp.clone().sub(W).normalize(); return { steep: -d.y, low: Math.min(W.y, Tp.y) - GY }; };
    const cost = (c, sh) => Math.max(0, .03 - c.depth) * 4 + Math.max(0, c.depth - .07) * 4 + Math.max(0, .4 - (c.along ?? .5), (c.along ?? .5) - .62) + Math.max(0, sh.steep - .7) * 2 + Math.max(0, 1.5 - sh.low) * 1.5;
    const probe = p => { Object.assign(st, { up: p.up, tilt: p.tilt, lean: p.lean }); cache.arms = null; st.turner = { x: base0.x + along[0] * p.off, z: base0.z + along[1] * p.off }; ctx.posedAt(16, st); const c = S.contact(a.rider, cast.TURNER, { hands: false }); return { c, sh: shape() }; };
    let best = null;
    const tryAt = p => { const { c, sh } = probe(p), k = cost(c, sh); if (!best || k < best.cost) best = { ...p, c, sh, cost: k }; };
    tryAt({ off: 0, up: -.5, tilt: -.35, lean: .2 });
    for (const tilt of [-.25, -.4, -.55]) for (const lean of [.15, .25]) for (const up of [-.7, -.55, -.4, -.25, -.1]) for (const off of [-.6, -.45, -.3, -.15, 0, .15]) tryAt({ off, up, tilt, lean });
    if (best.cost > .02) { const b0 = { ...best }; for (let du = -.08; du <= .081; du += .04) for (let dt = -.06; dt <= .061; dt += .03) for (let d2 = -.08; d2 <= .081; d2 += .04) tryAt({ off: +(b0.off + d2).toFixed(3), up: +(b0.up + du).toFixed(2), tilt: +(b0.tilt + dt).toFixed(2), lean: b0.lean }); }
    probe(best);
    st.turner = { x: base0.x + along[0] * best.off, z: base0.z + along[1] * best.off };
    ctx.log('cut contact depth', +best.c.depth.toFixed(3), 'along', best.c.along, 'moved', best.off, 'up', best.up, 'tilt', best.tilt, 'lean', best.lean, 'steep', +best.sh.steep.toFixed(2), 'low', +best.sh.low.toFixed(2));
    // the fall
    ctx.posedAt(15, st);
    const from = st.qT(at + 15 * F);
    st.col = A.collapse(cast.TURNER, { at: TC, kind: 'fold', from: A.addPose(from, {}), mark: { x: st.turner.x, z: st.turner.z, yaw: ctx.yawOf(185), y: GY }, dir: [-.375, -.927], ground: GY });
    st.rel = st.col.release;
    return st;
  },
  cam(ctx, f, t, st) {
    const { GY, v } = ctx, k = Math.min(1, f / 44), L = (x, y) => x + (y - x) * k;
    const base = tt => { const kk = Math.min(1, Math.max(0, (tt - ctx.shot.planAt) * 30 / 44)), Q = (x, y) => x + (y - x) * kk; const dn = ctx.smooth(18, 32, (tt - ctx.shot.planAt) * 30); return { pos: v(Q(15.46, 15.21), GY + 1.3 - .1 * dn, Q(31.81, 31.20)), look: v(11.13, GY + 1.6 - 1.05 * dn, 26.56), fov: 40, roll: .02 }; };   // (from f18 the lens tilts down so the man who fell stays in the picture)
    const imp = ctx.CAM.impactCam(base, [{ t: TC, weight: 3, at: [11.46, GY + 1.83, 26.43], dir: [-.37, -.6, -.7], res: 'hit' }]);
    const names = ['TURNER', 'RF2', 'RF1']; if (f >= 12 && f <= 22) names.push(st.a.name);
    return ctx.fewLens(imp, names, { behind: 5 })(t);
  },
  pose(ctx, f, s, st) {
    const { cast } = ctx, yaw = n => ctx.yawOf(n);
    // TURNER: braced, then struck on f16
    if (st.col && s > TC + 1e-9) { ctx.poser('TURNER')(st.col(s)); if (st.rel != null) { /* his sword leaves his hand with the fold */ } }
    else ctx.stand('TURNER', { x: st.turner.x, z: st.turner.z, yaw: yaw(185) }, st.qT(s), s);
    if (st.col && st.rel != null && cast.TURNER.props.weapon) cast.TURNER.props.weapon.visible = !(s >= st.rel);
    // RF2: braced, a start back, then backs away behind his board
    const w2 = st.rt2(s), q2 = st.q2(f, s);
    if (f >= 24 && (w2.stride ?? 0) > .02) ctx.act('RF2', { ...w2, yaw: yaw(200) }, s, q2);
    else ctx.stand('RF2', { x: w2.x, z: w2.z, yaw: yaw(200) }, q2, s);
    // RF1: his sword lifted at the next rider, lowered, two steps back with it up again
    const w1 = st.rt1(s), q1 = st.q1(f, s);
    if (f >= 22 && (w1.stride ?? 0) > .02) ctx.act('RF1', { ...w1, yaw: yaw(175) }, s, q1);
    else ctx.stand('RF1', { x: w1.x, z: w1.z, yaw: yaw(175) }, q1, s);
  },
  faces(ctx, st) {
    const G = ctx.GY, r = st.a.name;
    return [
      { f: 0, who: r, emotion: 'fury', snap: true }, { f: 12, who: r, emotion: 'shout', blink: false }, { f: 21, who: r, emotion: 'fury' },
      { f: 0, who: 'TURNER', emotion: 'fear', snap: true, look: r }, { f: 17, who: 'TURNER', emotion: 'surprise', look: null, blink: false }, { f: 19, who: 'TURNER', emotion: 'pain' }, { f: 35, who: 'TURNER', emotion: 'asleep' },
      { f: 0, who: 'RF2', emotion: 'resolve', snap: true }, { f: 20, who: 'RF2', emotion: 'alarm', look: 'TURNER' }, { f: 30, who: 'RF2', emotion: 'fear' },
      { f: 0, who: 'RF1', emotion: 'fury', snap: true, look: [16, G + 2.8, 36] }, { f: 22, who: 'RF1', emotion: 'fear' },
    ];
  },
};
