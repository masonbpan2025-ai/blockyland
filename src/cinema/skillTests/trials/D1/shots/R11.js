// R11 · S41 `saddleCut` · 45 frames · a rider cuts a man of the rear rank down; the men beside him answer
// (BENCH_ANNOTATED.md R11). The blade's middle comes down on TURNER's helmet at 43.633 s, he folds where he stands,
// his two neighbours answer each in his own way, and the rank behind stays a soft band.
const TC = 43.6333;
const DIR340 = [Math.sin(340 * Math.PI / 180), -Math.cos(340 * Math.PI / 180)];

export default {
  id: 'R11',
  figs: ['TURNER', 'RF2', 'RF1', 'QR1', 'QR2', 'QR3', 'QR4', 'QR5'],
  focus: { behind: 5, keepBehind: 4 },
  look: { expose: true },

  hide() { return ['rdInf3:60', 'rdInf3:61', 'rdInf3:62', 'rdInf3:63', 'rdInf3:64']; },

  setup(ctx) {
    const A = ctx.A;
    const st = { mark: { TURNER: [11.37, 26.35], RF2: [12.28, 25.48], RF1: [13.49, 25.01] }, collapse: null, riderName: '', qT: null };
    const RIDER = ctx.assign({ id: 'qiCav1:0', side: 'qi', from: 43.1, to: 44.6, hands: 'left', extra: null });
    st.riderName = RIDER.name;
    const rider = RIDER.rider, Pfig = ctx.A.posesFor(rider);
    const CARRY = { ...Pfig.heroStand, ...A.reach(rider, { lean: 0 }, { side: 'R', toward: [.6, -.22, .55], extend: .55, blade: [.42, .82, .38] }) };
    const WIND = { ...Pfig.heroStand, ...A.reach(rider, { lean: -.04, twist: -.38, tilt: .06 }, { side: 'R', toward: [.55, .8, -.3], extend: .78, blade: [.2, .55, -.8] }) };
    const HIT = { ...Pfig.heroStand, ...A.reach(rider, { lean: .2, twist: .3, tilt: -.35 }, { side: 'R', toward: [.28, -1.75, -.12], extend: 1, blade: 'arm' }) };
    const THRU = { ...Pfig.heroStand, ...A.reach(rider, { lean: .23, twist: .55, tilt: -.21 }, { side: 'R', toward: [.22, -1.7, -.55], extend: .96, blade: 'arm' }) };
    const cut = s => {
      const g = (s - TC) * 30;
      if (g < -13) return CARRY;
      if (g < -4) return A.blendPose(CARRY, WIND, ctx.smooth(-13, -4, g), rider, true);
      if (g < -3) return WIND;
      if (g < 0) return A.blendPose(WIND, HIT, Math.pow((g + 3) / 3, 1.4), rider, true);
      if (g < 5) return A.blendPose(HIT, THRU, 1 - (1 - g / 5) ** 2, rider, true);
      if (g < 9) return THRU;
      if (g < 25) return A.blendPose(THRU, CARRY, ctx.smooth(9, 25, g), rider, true);
      return CARRY;
    };
    RIDER.extra = cut;
    st.RIDER = RIDER;

    const Pf = {}, idles = {};
    for (const name of ['TURNER', 'RF2', 'RF1']) {
      const fig = ctx.cast[name], P = A.posesFor(fig);
      Pf[name] = P;
      const base = name === 'TURNER' ? A.addPose(P.shieldBrace, { lean: .04 }) : name === 'RF2' ? P.shieldBrace : P.ready;
      idles[name] = A.idle(name === 'TURNER' ? 71 : name === 'RF2' ? 72 : 73, { base, kinds: name === 'RF1' ? ['shiftFoot', 'adjust'] : ['glance', 'shiftFoot'], energy: .6, alive: 1.2, carry: name === 'RF1' ? 'R' : 'L' });
    }
    function poseT(name, f, s, st) {
      const P = Pf[name], fig = ctx.cast[name];
      let q = idles[name](s);
      if (name === 'RF2') {
        const u = ctx.smooth(18, 20, f) * (1 - ctx.smooth(20, 22, f));
        q = A.addPose(q, { lean: -.16 * u, headPitch: .12 * u });
        const k = ctx.smooth(24, 44, f);
        st.mark.RF2 = [12.28 + DIR340[0] * .8 * k, 25.48 + DIR340[1] * .8 * k];
      }
      if (name === 'RF1') {
        const sword = { ...P.ready, ...A.reach(fig, P.ready, { side: 'R', toward: [.15, .7, .7], extend: .9, blade: [.1, .8, .55] }) };
        const k = ctx.clamp((1 - ctx.smooth(14, 19, f)) * ctx.smooth(0, 6, f) + ctx.smooth(22, 28, f));
        q = A.blendPose(q, sword, k, fig);
        const back = ctx.smooth(22, 44, f);
        st.mark.RF1 = [13.49 + DIR340[0] * .7 * back, 25.01 + DIR340[1] * .7 * back];
      }
      return q;
    }
    st.poseT = poseT;
    // check the cut on f16: the blade's middle on his helmet (the cast's rider and helmet differ from the box riders,
    // so search the mark close round the plan's, then keep the best contact)
    let best = null;
    for (let ix = -5; ix <= 5; ix++) for (let iz = -5; iz <= 5; iz++) {
      st.mark.TURNER = [11.37 + ix * .1, 26.35 + iz * .1];
      ctx.posedAt(16, st);
      const c = ctx.S.contact(rider, ctx.cast.TURNER, { hands: false });
      const inSpan = c.along >= .4 && c.along <= .62 ? 0 : .5 * Math.min(Math.abs(c.along - .4), Math.abs(c.along - .62));
      const score = Math.abs(c.depth - .05) + inSpan;
      if (!best || score < best.score) best = { score, m: [...st.mark.TURNER], c };
    }
    st.mark.TURNER = best.m;
    ctx.log('cut', { depth: +best.c.depth.toFixed(3), along: best.c.along, mark: best.m.map(x => +x.toFixed(2)) });
    const m = st.mark.TURNER;
    const from = poseT('TURNER', 15, ctx.shot.planAt + 15 / 30, st);
    st.collapse = A.collapse(ctx.cast.TURNER, { at: TC, kind: 'fold', from, mark: { x: m[0], z: m[1], yaw: ctx.yawOf(185), y: ctx.GY }, dir: [-.375, -.927], ground: ctx.GY });
    return st;
  },

  cam(ctx, f, t, st) {
    const k = f / 44;
    const base = () => ({ pos: ctx.v(15.46 - .25 * k, ctx.GY + 1.75, 31.81 - .61 * k), look: ctx.v(11.13, ctx.GY + .8, 26.56), fov: 46, roll: .02 });
    const cam = ctx.CAM.impactCam(base, [{ t: TC, weight: 3, at: [11.46, ctx.GY + 1.83, 26.43], dir: [-.37, -.6, -.7], res: 'hit' }]);
    const names = ['TURNER', 'RF2', 'RF1'];
    return ctx.fewLens(cam, names, { behind: 5 })(t);
  },

  pose(ctx, f, s, st) {
    const qT = st.poseT('TURNER', f, s, st);
    if (s >= TC && st.collapse) {
      const q = st.collapse(s);
      ctx.poser('TURNER')(q);
      if (s >= (st.collapse.release ?? Infinity)) { const w = ctx.cast.TURNER.props.weapon; if (w) w.visible = false; }
    } else ctx.stand('TURNER', { x: st.mark.TURNER[0], z: st.mark.TURNER[1], yaw: ctx.yawOf(185) }, qT, s);
    for (const name of ['RF2', 'RF1']) {
      const facing = name === 'RF2' ? 200 : 175;
      ctx.stand(name, { x: st.mark[name][0], z: st.mark[name][1], yaw: ctx.yawOf(facing) }, st.poseT(name, f, s, st), s);
    }
  },

  faces(ctx, st) {
    return [
      { f: 0, who: 'TURNER', emotion: 'fear', snap: true, look: st.riderName },
      { f: 17, who: 'TURNER', emotion: 'surprise', look: null, blink: false },
      { f: 19, who: 'TURNER', emotion: 'pain' },
      { f: 35, who: 'TURNER', emotion: 'asleep' },
      { f: 0, who: 'RF2', emotion: 'resolve', snap: true },
      { f: 20, who: 'RF2', emotion: 'alarm', look: 'TURNER' },
      { f: 30, who: 'RF2', emotion: 'fear' },
      { f: 0, who: 'RF1', emotion: 'fury', snap: true, look: [16, 3 + 2.8, 36] },
      { f: 22, who: 'RF1', emotion: 'fear' },
      { f: 0, who: st.riderName, emotion: 'fury', snap: true },
      { f: 12, who: st.riderName, emotion: 'shout', blink: false },
    ];
  },
};
