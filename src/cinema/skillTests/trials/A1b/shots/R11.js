// R11 · S41 `saddleCut` · plan 43.10-44.60 s · 45 frames · a rider cuts a man of the rear rank down; the men beside him (BENCH_ANNOTATED.md R11).
const TC = 43.6333;
const T0 = [10.99, 26.20], RF2M = [12.28, 25.48], RF1M = [13.49, 25.01];
const LEGS = ['footL', 'footR', 'legL', 'legR', 'kneeL', 'kneeR', 'crouch', 'hips', 'ankles'];
const upper = q => { const o = { ...q }; for (const k of LEGS) delete o[k]; return o; };

export default {
  id: 'R11', figs: ['TURNER', 'RF2', 'RF1', 'QR1', 'QR2', 'QR3', 'QR4', 'QR5'], focus: { behind: 5, keepBehind: 4 },
  look: { expose: true },
  hide() { return ['rdInf3:60', 'rdInf3:61', 'rdInf3:62', 'rdInf3:63', 'rdInf3:64']; },
  setup(ctx) {
    const A = ctx.A, GY = ctx.GY, at = f => ctx.shot.planAt + f / 30, st = { off: 0 };
    let C = null; const cutPoses = (fig, ty = -.9) => { const R = (body, o) => ({ ...body, ...A.reach(fig, body, { side: 'R', ...o }) });
      return { CARRY: R({ lean: 0 }, { toward: [.6, -.22, .55], extend: .55, blade: [.42, .82, .38] }),
        WIND: R({ lean: -.04, twist: -.38, tilt: .06 }, { toward: [.55, .8, -.3], extend: .78, blade: [.2, .55, -.8] }),
        HIT: R({ lean: .2, twist: .3, tilt: -.35 }, { toward: [.55, ty, -.1], extend: 1, blade: 'arm' }),
        THRU: R({ lean: .23, twist: .55, tilt: -.21 }, { toward: [.30, -1.0, -.7], extend: .96, blade: 'arm' }) }; };
    let a = null;
    st.ty = -.9; const cut = s => { if (!C || C.ty !== st.ty) { C = cutPoses(a.rider, st.ty); C.ty = st.ty; } const fig = a.rider, B = (x, y, k) => A.blendPose(x, y, ctx.clamp(k), fig, true), g = (s - TC) * 30;
      if (g < -13) return C.CARRY; if (g < -4) return B(C.CARRY, C.WIND, ctx.smooth(-13, -4, g)); if (g < -3) return C.WIND;
      if (g < 0) return B(C.WIND, C.HIT, ((g + 3) / 3) ** 1.4); if (g < 5) return B(C.HIT, C.THRU, 1 - (1 - g / 5) ** 2);
      if (g < 9) return C.THRU; if (g < 25) return B(C.THRU, C.CARRY, ctx.smooth(9, 25, g)); return C.CARRY; };
    a = ctx.assign({ id: 'qiCav1:0', side: 'qi', from: 43.1, to: 44.6, hands: 'left', extra: s => cut(s) });
    st.rider = a.name;
    // the three on foot
    const PT_ = A.posesFor(ctx.cast.TURNER), P2 = A.posesFor(ctx.cast.RF2), fig1 = ctx.cast.RF1, P1 = A.posesFor(fig1);
    const tIdle = A.idle(71, { base: A.addPose(PT_.shieldBrace, { lean: .04 }), kinds: ['glance', 'hitch'], energy: .6, alive: 1.1, carry: { L: 'board', R: 'rest' } });
    const i2 = A.idle(73, { base: P2.shieldBrace, kinds: ['shiftFoot', 'chinUp'], energy: .7, alive: 1.3, carry: { L: 'board', R: 'rest' } });
    const LIFT = { ...P1.ready, ...A.reach(fig1, P1.ready, { side: 'R', toward: [.15, .7, .7], extend: .9, blade: [.1, .8, .55] }) };
    const i1 = A.idle(79, { base: P1.ready, kinds: ['heft', 'glance'], energy: .8, alive: 1.4, carry: 'R' });
    st.turner = s => tIdle(s);
    st.rf2 = (f, s) => { const k = Math.sin(Math.PI * ctx.clamp((f - 18) / 4)) * (f >= 18 && f <= 22 ? 1 : 0), late = ctx.smooth(18, 22, f) * .35;
      return A.addPose(i2(s), { lean: -.16 * Math.max(k, late), headPitch: .12 * Math.max(k, late) }); };
    st.rf1 = (f, s) => { const up = ctx.smooth(0, 6, f) * (1 - ctx.smooth(14, 19, f)) + ctx.smooth(24, 32, f); return A.blendPose(i1(s), LIFT, ctx.clamp(up), fig1, true); };
    const yaw = b => ctx.yawOf(b), back = (m, b, d) => [m[0] + Math.sin(b * Math.PI / 180) * d, m[1] - Math.cos(b * Math.PI / 180) * d];
    const e2 = back(RF2M, 340, .8), e1 = back(RF1M, 340, .7);
    st.r2 = ctx.route([[at(24), RF2M[0], RF2M[1], { yaw: yaw(200), back: true }], [at(44), e2[0], e2[1], { yaw: yaw(200) }], [at(80), e2[0], e2[1], { yaw: yaw(200) }]], { leg: 'RF2' });
    st.r1 = ctx.route([[at(22), RF1M[0], RF1M[1], { yaw: yaw(175), back: true }], [at(40), e1[0], e1[1], { yaw: yaw(175) }], [at(80), e1[0], e1[1], { yaw: yaw(175) }]], { leg: 'RF1' });
    // the cut, checked on the figures: the man's mark moved across the rider's line until the blade's middle meets his helmet
    const markT = off => [T0[0] + Math.sin(68 * Math.PI / 180) * off, T0[1] - Math.cos(68 * Math.PI / 180) * off];
    const makeFall = () => { const m = markT(st.off); ctx.posedAt(15, st); const q15 = st.turner(at(15));
      st.fall = A.collapse(ctx.cast.TURNER, { at: TC, kind: 'fold', from: q15, mark: { x: m[0], z: m[1], yaw: yaw(185), y: GY }, dir: [-.375, -.927], ground: GY }); };
    // (v2) the plan's cut, checked on the figures; his mark nudged across the rider's line only if it misses (v1 measured: along 68 brings him under the blade)
    const tryCut = () => { st.fall = null; ctx.posedAt(16, st); let c = null; try { c = ctx.S.contact(a.rider, ctx.cast.TURNER, { hands: false }); } catch (e) { c = null; }
      return { depth: c?.depth ?? -9, along: c?.along ?? 0 }; };
    for (let i = 0; i < 7; i++) {
      const r = tryCut(); ctx.log('cut', { try: i, off: +st.off.toFixed(3), depth: +r.depth.toFixed(3), along: r.along });
      if ((r.depth >= .03 && r.depth <= .07 && r.along >= .33 && r.along <= .62) || i === 6 || r.depth < -1) break;
      st.off -= Math.max(-.15, Math.min(.15, r.depth - .05));
    }
    makeFall();
    // his sword falls out of his hand at the collapse's release
    const w = ctx.cast.TURNER.props.weapon; if (w) { st.twin = w.clone(); st.twin.visible = false; st.twin.userData.compact = false; ctx.cast.TURNER.parent.add(st.twin); }
    st.drop = null;
    return st;
  },
  cam(ctx, f, t, st) {
    const G = ctx.GY, base = tt => { const k = ctx.clamp((tt - ctx.shot.planAt) * 30 / 44);
      return { pos: ctx.v(15.46 - .25 * k, G + 1.75, 31.81 - .61 * k), look: ctx.v(11.36, G + 1.6 - .9 * ctx.smooth(16, 30, (tt - ctx.shot.planAt) * 30), 26.37), fov: 49, roll: .02 }; };
    const shaken = ctx.CAM.impactCam(base, [{ t: TC, weight: 3, at: [11.46, G + 1.83, 26.43], dir: [-.37, -.6, -.7], res: 'hit' }]);
    const names = ['TURNER', 'RF2', 'RF1', ...(f >= 12 && f <= 22 && (f < 15.5 || f > 18.5) && st?.rider ? [st.rider] : [])];
    return ctx.fewLens(shaken, names, { behind: 5 })(t);
  },
  pose(ctx, f, s, st) {
    const yaw = b => ctx.yawOf(b);
    // TURNER
    const m = [T0[0] + Math.sin(68 * Math.PI / 180) * st.off, T0[1] - Math.cos(68 * Math.PI / 180) * st.off];
    if (!st.fall || s < TC) ctx.stand('TURNER', { x: m[0], z: m[1], yaw: yaw(185) }, st.turner(s), s);
    else ctx.poser('TURNER')(st.fall(s));
    const w = ctx.cast.TURNER.props.weapon;
    if (w && st.twin && st.fall?.release && s >= st.fall.release) {
      if (!st.drop) { w.updateMatrixWorld(true); st.twin.scale.copy(w.getWorldScale(ctx.v(1, 1, 1)));
        st.drop = ctx.A.dropPath({ from: { pos: w.getWorldPosition(ctx.v(0, 0, 0)), quat: w.getWorldQuaternion(new ctx.T.Quaternion()) }, at: st.fall.release, ground: ctx.GY, dir: [-.375, -.927], frames: 8, far: .4 }); }
      const d = st.drop(s); if (d) { w.visible = false; st.twin.visible = true; st.twin.position.copy(d.pos); st.twin.quaternion.copy(d.quat); }
    } else if (st.twin) st.twin.visible = false;
    // RF2 and RF1: braced, then backing away
    const w2 = st.r2(s), w1 = st.r1(s);
    if (w2.moving) ctx.act('RF2', w2, s, upper(st.rf2(f, s))); else ctx.stand('RF2', { x: w2.x, z: w2.z, yaw: w2.yaw }, st.rf2(f, s), s);
    if (w1.moving) ctx.act('RF1', w1, s, upper(st.rf1(f, s))); else ctx.stand('RF1', { x: w1.x, z: w1.z, yaw: w1.yaw }, st.rf1(f, s), s);
  },
  faces(ctx, st) {
    const r = st?.rider, G = ctx.GY;
    return [
      ...(r ? [{ f: 0, who: r, emotion: 'fury', snap: true }, { f: 12, who: r, emotion: 'shout', blink: false }, { f: 21, who: r, emotion: 'fury' }] : []),
      { f: 0, who: 'TURNER', emotion: 'fear', snap: true, ...(r ? { look: r } : {}) },
      { f: 16, who: 'TURNER', emotion: 'pain', look: null, blink: false },
      { f: 19, who: 'TURNER', emotion: 'pain' },
      { f: 35, who: 'TURNER', emotion: 'asleep' },
      { f: 0, who: 'RF2', emotion: 'fear', snap: true },
      { f: 17, who: 'RF2', emotion: 'alarm', look: 'TURNER' },
      { f: 30, who: 'RF2', emotion: 'fear' },
      { f: 40, who: 'RF2', emotion: 'alarm' },
      { f: 0, who: 'RF1', emotion: 'fury', snap: true, look: [16, G + 2.8, 36] },
      { f: 18, who: 'RF1', emotion: 'alarm', look: 'TURNER' },
      { f: 22, who: 'RF1', emotion: 'fear' },
      { f: 36, who: 'RF1', emotion: 'shout' },
    ];
  },
};
