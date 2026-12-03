// R11 · S41 `saddleCut` · plan 43.10-44.60 s · 45 frames · a rider cuts a man of the rear rank down; the men beside him.
// The battle's first blade from a saddle (qiCav1:0 on rdInf3:62) at 43.633 s. A right-hand sword cuts to the right, so the
// man stands to the rider's right; the contact is checked on the cast at setup and his mark is nudged along the rider's
// line until the blade's middle meets him, 3-7 cm in.
const PI = Math.PI;

export default {
  id: 'R11',
  figs: ['TURNER', 'RF2', 'RF1', 'QR1', 'QR2', 'QR3', 'QR4', 'QR5'],
  focus: { behind: 5, keepBehind: 4 },
  look: { expose: true },
  hide() { return ['rdInf3:60', 'rdInf3:61', 'rdInf3:62', 'rdInf3:63', 'rdInf3:64']; },

  setup(ctx) {
    const tc = 43.6333;
    let rider = null;
    let poses = null;
    const cutPoses = () => {
      const fig = rider.rider;
      const reach = (body, o) => ({ ...body, ...ctx.A.reach(fig, body, o) });
      return {
        CARRY: reach({ lean: 0 }, { side: 'R', toward: [.6, -.22, .55], extend: .55, blade: [.42, .82, .38] }),
        WIND: reach({ lean: -.04, twist: -.38, tilt: .06 }, { side: 'R', toward: [.55, .8, -.3], extend: .78, blade: [.2, .55, -.8] }),
        HIT: reach({ lean: .2, twist: .3, tilt: -.35 }, { side: 'R', toward: [.55, -.9, -.1], extend: 1, blade: 'arm' }),
        THRU: reach({ lean: .23, twist: .55, tilt: -.21 }, { side: 'R', toward: [.30, -1.0, -.7], extend: .96, blade: 'arm' }),
      };
    };
    const K = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
    const C = s => {
      const { CARRY, WIND, HIT, THRU } = (poses ??= cutPoses());
      const g = (s - tc) * 30;
      if (g < -13) return CARRY;
      if (g < -4) return ctx.A.blendPose(CARRY, WIND, K(-13, -4, g), rider.rider, true);
      if (g < -3) return WIND;
      if (g < 0) return ctx.A.blendPose(WIND, HIT, ((g + 3) / 3) ** 1.4, rider.rider, true);
      if (g < 5) return ctx.A.blendPose(HIT, THRU, 1 - (1 - g / 5) ** 2, rider.rider, true);
      if (g < 9) return THRU;
      if (g < 25) return ctx.A.blendPose(THRU, CARRY, K(9, 25, g), rider.rider, true);
      return CARRY;
    };
    const a = ctx.assign({ id: 'qiCav1:0', side: 'qi', from: 43.1, to: 44.6, hands: 'left', extra: s => C(s) });
    rider = a;
    const st = { tc, cut: C, rider: a, turner: { x: 10.99, z: 26.20, yaw: ctx.yawOf(185) }, rf2: { x: 12.28, z: 25.48, yaw: ctx.yawOf(200) }, rf1: { x: 13.49, z: 25.01, yaw: ctx.yawOf(175) }, fall: null };

    // his pose at f15 (the frame before the cut), for the fold to start from
    const P = ctx.A.posesFor(ctx.cast.TURNER);
    st.idleT = ctx.A.idle(77, { base: ctx.A.addPose(P.shieldBrace, { lean: (P.shieldBrace.lean ?? 0) + .04 }), kinds: ['shiftFoot', 'glance'], energy: .6, carry: { L: 'board' } });
    const P2 = ctx.A.posesFor(ctx.cast.RF2), P1 = ctx.A.posesFor(ctx.cast.RF1);
    st.idle2 = ctx.A.idle(85, { base: P2.shieldBrace, kinds: ['hitch', 'glance'], energy: .6, carry: { L: 'board' } });
    st.idle1 = ctx.A.idle(91, { base: P1.heroStand, kinds: ['glance', 'shiftFoot'], energy: .6, carry: 'R' });
    let last = null;
    if (!!ctx.cast.TURNER?.userData?.skin) for (let i = 0; i < 8; i++) {
      ctx.posedAt(16, st);
      const c = ctx.S.contact(a.rider, ctx.cast.TURNER, { hands: false });
      last = c;
      if (c.depth >= .03 && c.depth <= .07 && c.along >= .33 && c.along <= .62) break;
      if (i === 7) break;
      const d = Math.max(-.45, Math.min(.45, .05 - c.depth));
      st.turner.x += .927 * d; st.turner.z += -.375 * d;
    }
    const fig = ctx.cast.TURNER;
    st.fall = ctx.A.collapse(fig, { at: tc, kind: 'fold', from: st.idleT(ctx.shot.planAt + 15 / 30), mark: { x: st.turner.x, z: st.turner.z, yaw: ctx.yawOf(185), y: ctx.GY }, dir: [-.375, -.927], ground: ctx.GY });
    ctx.log('R11 contact', { depth: last?.depth, along: last?.along, turner: [+st.turner.x.toFixed(2), +st.turner.z.toFixed(2)] });
    return st;
  },

  cam(ctx, f, t, st) {
    const k = Math.min(1, Math.max(0, f / 44));
    const base = () => {
      const down = .9 * (() => { const u = Math.min(1, Math.max(0, (f - 16) / 14)); return u * u * (3 - 2 * u); })();
      return {
        pos: ctx.v(15.46 + (15.21 - 15.46) * k, ctx.GY + 1.75, 31.81 + (31.20 - 31.81) * k),
        look: ctx.v(11.36, ctx.GY + 1.6 - down, 26.37), fov: 49, roll: .02,
      };
    };
    const cam = ctx.CAM.impactCam(base, [{ t: 43.6333, weight: 3, at: [11.46, ctx.GY + 1.83, 26.43], dir: [-.37, -.6, -.7], res: 'hit' }]);
    const names = ['TURNER', 'RF2', 'RF1'];
    if (f >= 12 && f <= 22 && st.rider.name) names.push(st.rider.name);
    return ctx.fewLens(cam, names, { behind: 5 })(t);
  },

  pose(ctx, f, s, st) {
    const P = n => ctx.A.posesFor(ctx.cast[n]);
    // TURNER: braced, then folds where he stands
    if (f < 16 || !st.fall) ctx.stand('TURNER', st.turner, st.idleT(s), s);
    else { const q = st.fall(s); ctx.act('TURNER', q, s, q); }

    // RF2
    let q2 = st.idle2(s);
    const startle = f >= 17 && f <= 23 ? Math.sin(PI * (f - 17) / 6) : 0;
    q2 = ctx.A.addPose(q2, { lean: -.16 * startle, headPitch: .12 * startle });
    const back2 = .8 * (() => { const u = Math.min(1, Math.max(0, (f - 24) / 20)); return u * u * (3 - 2 * u); })();
    ctx.stand('RF2', { x: st.rf2.x - .342 * back2, z: st.rf2.z - .940 * back2, yaw: st.rf2.yaw }, q2, s);

    // RF1: his sword lifted at the next rider, lowered, then up again as he backs off
    const p1 = ctx.A.posesFor(ctx.cast.RF1);
    const lift = { ...p1.ready, ...ctx.A.reach(ctx.cast.RF1, p1.ready, { side: 'R', toward: [.15, .7, .7], extend: .9, blade: [.1, .8, .55] }) };
    const K = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
    const live1 = st.idle1(s);
    let q1 = f <= 14 ? lift : f < 19 ? ctx.A.blendPose(lift, live1, K(14, 19, f), ctx.cast.RF1) : f < 22 ? live1 : ctx.A.blendPose(live1, lift, K(22, 26, f), ctx.cast.RF1);
    const back1 = .7 * K(22, 44, f);
    ctx.stand('RF1', { x: st.rf1.x - .342 * back1, z: st.rf1.z - .940 * back1, yaw: st.rf1.yaw }, q1, s);
  },

  faces(ctx, st) {
    const r = st.rider.name;
    return [
      { f: 0, who: 'TURNER', emotion: 'fear', snap: true, look: r },
      { f: 16, who: 'TURNER', emotion: 'pain', look: null, blink: false },
      { f: 19, who: 'TURNER', emotion: 'pain' },
      { f: 35, who: 'TURNER', emotion: 'asleep' },
      { f: 0, who: 'RF2', emotion: 'fear', snap: true },
      { f: 17, who: 'RF2', emotion: 'alarm', look: 'TURNER' },
      { f: 30, who: 'RF2', emotion: 'fear' },
      { f: 40, who: 'RF2', emotion: 'alarm' },
      { f: 0, who: 'RF1', emotion: 'fury', snap: true, look: [16, 3 + 2.8, 36] },
      { f: 18, who: 'RF1', emotion: 'alarm', look: 'TURNER' },
      { f: 22, who: 'RF1', emotion: 'fear' },
      { f: 36, who: 'RF1', emotion: 'shout' },
      { f: 0, who: r, emotion: 'fury', snap: true },
      { f: 12, who: r, emotion: 'shout', blink: false },
    ];
  },
};
