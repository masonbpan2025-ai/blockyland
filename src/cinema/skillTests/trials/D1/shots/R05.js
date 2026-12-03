// R05 · S15 `champPass` · 18 frames · the Qi champion's blade ridden into the raider's board (BENCH_ANNOTATED.md R05).
// The two champions pass on their own right; QC's blade is laid across RC's board on f7, its middle on the face, and
// the raider starts back out of his saddle as the blade rebounds.
const TC = 19.3333;
const BRACE = { armL: [1.0, -.2], elbowL: 1.15, wristL: [-.72, .22, -.18], twist: -.4, lean: .12, headYaw: -.25 };

export default {
  id: 'R05',
  figs: ['QC', 'RC'],
  focus: { behind: 6 },
  look: { expose: true },

  hide() { return ['qiChamp:0', 'rdChamp:0']; },

  setup(ctx) {
    const QC = ctx.cast.QC, fig = QC, P = ctx.A.posesFor(fig);
    const CARRY = { ...P.heroStand, ...ctx.A.reach(fig, { lean: 0 }, { side: 'R', toward: [.6, -.22, .55], extend: .55, blade: [.42, .82, .38] }) };
    const WIND = { ...P.heroStand, ...ctx.A.reach(fig, { lean: -.04, twist: -.38, tilt: .06 }, { side: 'R', toward: [.55, .8, -.3], extend: .78, blade: [.2, .55, -.8] }) };
    const HIT = { ...P.heroStand, ...ctx.A.reach(fig, { lean: .142, twist: .12, tilt: -.32 }, { side: 'R', toward: [1.0, -.467, 0], extend: 1, blade: 'arm' }) };
    const THRU = { ...P.heroStand, ...ctx.A.reach(fig, { lean: .172, twist: .37, tilt: -.192 }, { side: 'R', toward: [.3, .62, .15], extend: .96, blade: 'arm' }) };
    const cut = s => {
      const g = (s - TC) * 30;
      if (g < -13) return CARRY;
      if (g < -4) return ctx.A.blendPose(CARRY, WIND, ctx.smooth(-13, -4, g), fig, true);
      if (g < -3) return WIND;
      if (g < 0) return ctx.A.blendPose(WIND, HIT, Math.pow((g + 3) / 3, 1.4), fig, true);
      if (g < 5) return ctx.A.blendPose(HIT, THRU, 1 - (1 - g / 5) ** 2, fig, true);
      if (g < 9) return THRU;
      if (g < 25) return ctx.A.blendPose(THRU, CARRY, ctx.smooth(9, 25, g), fig, true);
      return CARRY;
    };
    const QC_KEYS = ctx.track('qiChamp:0', 14.93, 21.93);
    const PQ = ctx.R.ridePath(QC_KEYS, { horse: ctx.horse.QC, groundAt: () => ctx.GY });
    let rcKeys = ctx.track('rdChamp:0', 14.93, 21.93).map(([t, x, z, ...r]) => [t, x + .55, z - .18, ...r]);
    const mkPR = () => ctx.R.ridePath(rcKeys, { horse: ctx.horse.RC, groundAt: () => ctx.GY });
    let PR = mkPR();
    const st = { PQ, PR, cut, TC, fall: null, brace: BRACE };
    // the raider's fall from the blow (the horse runs on)
    st.fall = ctx.R.unseat(ctx.horse.RC, ctx.cast.RC, PR, { at: TC + 1 / 30, kind: 'back', side: -1, groundAt: () => ctx.GY, seat: { hands: 'none', extra: BRACE } });
    // check the blow on f7, then correct RC's lane once per try
    for (let n = 0; n < 6; n++) {
      ctx.posedAt(7, st);
      const c = ctx.S.contact(QC, ctx.cast.RC, { on: 'board' });
      ctx.log('contact', n, { depth: +c.depth.toFixed(3), along: c.along });
      if (c.depth >= 0 && c.depth <= .03 && c.along >= .3 && c.along <= .7) break;
      // how much deeper than the plan's 1.5 cm: move the raider's lane along the board's own normal (its local +Y in contact)
      const sh = ctx.cast.RC.props.shield, o = sh.localToWorld(ctx.v(0, 0, 0)), nn = sh.localToWorld(ctx.v(0, 1, 0)).sub(o).setY(0);
      const nrm = nn.lengthSq() > 1e-6 ? nn.normalize() : ctx.v(0, 0, 1);
      const delta = c.depth - .015;
      let best = null;
      for (const sgn of [1, -1]) {
        const ks = rcKeys.map(([t, x, z, ...r]) => [t, x + nrm.x * delta * sgn, z + nrm.z * delta * sgn, ...r]);
        const P2 = ctx.R.ridePath(ks, { horse: ctx.horse.RC, groundAt: () => ctx.GY });
        const st2 = { ...st, PR: P2, fall: ctx.R.unseat(ctx.horse.RC, ctx.cast.RC, P2, { at: TC + 1 / 30, kind: 'back', side: -1, groundAt: () => ctx.GY, seat: { hands: 'none', extra: BRACE } }) };
        ctx.posedAt(7, st2);
        const c2 = ctx.S.contact(QC, ctx.cast.RC, { on: 'board' });
        const miss = Math.abs(c2.depth - .015);
        if (!best || miss < best.miss) best = { miss, ks, c: c2 };
      }
      rcKeys = best.ks; PR = mkPR(); st.PR = PR;
      st.fall = ctx.R.unseat(ctx.horse.RC, ctx.cast.RC, PR, { at: TC + 1 / 30, kind: 'back', side: -1, groundAt: () => ctx.GY, seat: { hands: 'none', extra: BRACE } });
      ctx.log('shift', n, { depth: +best.c.depth.toFixed(3), along: best.c.along });
    }
    return st;
  },

  cam(ctx, f, t) {
    const K = [
      { f: 0, pos: [5.49, ctx.GY + 2.67, 55.93], look: [8.46, ctx.GY + 2.17, 53.37] },
      { f: 4, pos: [4.40, ctx.GY + 2.67, 55.95], look: [6.94, ctx.GY + 2.17, 53.40] },
      { f: 7, pos: [3.38, ctx.GY + 2.67, 55.96], look: [5.92, ctx.GY + 2.17, 53.41] },
      { f: 17, pos: [3.34, ctx.GY + 2.67, 55.96], look: [5.92, ctx.GY + 2.17, 53.41] },
    ];
    let i = 0; while (i < K.length - 2 && f > K[i + 1].f) i++;
    const a = K[i], b = K[i + 1], u = ctx.clamp((f - a.f) / (b.f - a.f));
    const look = ctx.v(ctx.lerp(a.look[0], b.look[0], u), ctx.lerp(a.look[1], b.look[1], u), ctx.lerp(a.look[2], b.look[2], u));
    const raw = ctx.v(ctx.lerp(a.pos[0], b.pos[0], u), ctx.lerp(a.pos[1], b.pos[1], u), ctx.lerp(a.pos[2], b.pos[2], u));
    const pos = look.clone().add(raw.sub(look).multiplyScalar(1.2));   // (the plan's measured heads 155-177 px: back the lens off to match)
    const base = () => ({ pos, look, fov: 40, roll: 0 });
    return ctx.CAM.impactCam(base, [{ t: TC, weight: 3, at: [5.92, ctx.GY + 2.17, 53.35], dir: [1, 0, .3], res: 'block' }])(t);
  },

  pose(ctx, f, s, st) {
    ctx.ride('QC', st.PQ.at(s), { path: st.PQ, hands: 'left', extra: st.cut(s), t: s });
    if (s < TC + 1 / 30) ctx.ride('RC', st.PR.at(s), { path: st.PR, hands: 'none', extra: BRACE, t: s });
    else {
      ctx.horse.RC.pose(st.PR.at(s)); ctx.horse.RC.visible = true;
      const q = st.fall(s);
      ctx.poser('RC')(q);
      ctx.R.finishFall(ctx.cast.RC, q);
    }
  },

  faces: [
    { f: 0, who: 'RC', emotion: 'alarm', snap: true, look: 'QC' },
    { f: 4, who: 'RC', emotion: 'alarm', look: [-1, 3 + 2.9, 53.6] },
    { f: 8, who: 'RC', emotion: 'surprise', blink: false },
    { f: 11, who: 'RC', emotion: 'pain', look: null },
    { f: 0, who: 'QC', emotion: 'shout', snap: true, look: 'RC', blink: false },
  ],
};
