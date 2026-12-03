// R05 · S15 `champPass` · 18 frames · the Qi champion's blade ridden into the raider's board (BENCH_ANNOTATED.md R05).
export default {
  id: 'R05',
  figs: ['QC', 'RC'],
  focus: { behind: 6 },
  look: { expose: true },
  hide(ctx) { return ['qiChamp:0', 'rdChamp:0']; },
  setup(ctx) {
    const A = ctx.A, R = ctx.R, S = ctx.S, GY = ctx.GY, tc = 19.3333;
    const fig = ctx.cast.QC;
    const cutPose = (body, reach) => ({ ...body, ...A.reach(fig, body, { side: 'R', ...reach }) });
    const CARRY = cutPose({ lean: 0 }, { toward: [.6, -.22, .55], extend: .55, blade: [.42, .82, .38] });
    const WIND = cutPose({ lean: -.04, twist: -.38, tilt: .06 }, { toward: [.55, .8, -.3], extend: .78, blade: [.2, .55, -.8] });
    const HIT = cutPose({ lean: .142, twist: .12, tilt: -.32 }, { toward: [1.0, .16, 0], extend: 1, blade: [.03, -.5, .87] });
    const THRU = cutPose({ lean: .172, twist: .37, tilt: -.192 }, { toward: [.3, .66, .15], extend: .96, blade: 'arm' });
    const blend = (a, b, k) => A.blendPose(a, b, k, fig, true);
    const cut = s => {
      const g = (s - tc) * 30;
      if (g < -13) return CARRY;
      if (g < -4) return blend(CARRY, WIND, ctx.smooth(-13, -4, g));
      if (g < -3) return WIND;
      if (g < 0) return blend(WIND, HIT, ((g + 3) / 3) ** 1.4);
      if (g < 5) return blend(HIT, THRU, 1 - (1 - g / 5) ** 2);
      if (g < 9) return THRU;
      if (g < 25) return blend(THRU, CARRY, ctx.smooth(9, 25, g));
      return CARRY;
    };
    const BRACE = { armL: [1.0, -.2], elbowL: 1.15, wristL: [-.72, .22, -.18], twist: -.4, lean: .12, headYaw: -.25 };
    const PQ = R.ridePath(ctx.track('qiChamp:0', 14.93, 21.93), { horse: ctx.horse.QC, groundAt: () => GY, yaw0: ctx.yawOf(90) });
    const baseR = ctx.track('rdChamp:0', 14.93, 21.93);
    const st = { PQ, PR: null, fall: null, cut, BRACE };
    let res = null;
    const evalAt = (dx, dz) => {
      const keys = baseR.map(k => [k[0], k[1] + .55 + dx, k[2] - .18 + dz, ...k.slice(3)]);
      st.PR = R.ridePath(keys, { horse: ctx.horse.RC, groundAt: () => GY, yaw0: ctx.yawOf(270) });
      st.fall = R.unseat(ctx.horse.RC, ctx.cast.RC, st.PR, { at: tc + 1 / 30, kind: 'back', side: -1, groundAt: () => GY, seat: { hands: 'none', extra: BRACE } });
      ctx.posedAt(7, st);
      return S.contact(ctx.cast.QC, ctx.cast.RC, { on: 'board' });
    };
    // the board rides along x from QC, so the depth is the x offset (the order's dz step leaves the plane at 0.52 m);
    // a small search over both offsets for the blade's lower-edge contact: over the outline, 0-3 cm past the face.
    let best = null;
    for (let dxx = .26; dxx <= .4201; dxx += .01) {
      for (let dzz = -.1; dzz <= .1501; dzz += .025) {
        const r = evalAt(dxx, dzz);
        if (!Number.isFinite(r?.depth) || !r.over) continue;
        if (r.depth < 0 || r.depth > .03 || !(r.along >= .3 && r.along <= .7)) continue;
        const cost = Math.abs(r.depth - .015) + .15 * Math.abs(r.along - .5);
        if (!best || cost < best.cost) best = { cost, dx: dxx, dz: dzz };
      }
    }
    st.dx = best ? best.dx : .35; st.dz = best ? best.dz : .10;
    res = evalAt(st.dx, st.dz);
    ctx.log(`R05 contact: depth ${res?.depth?.toFixed(3)} along ${res?.along} (dx ${st.dx.toFixed(3)} dz ${st.dz.toFixed(3)} plane ${res?.plane?.depth?.toFixed(3)} over ${res?.over})`);
    return st;
  },
  cam(ctx, f, t, st) {
    const keys = [
      { f: 0, pos: [5.49, ctx.GY + 2.67, 55.93], look: [8.46, ctx.GY + 2.17, 53.37] },
      { f: 4, pos: [4.40, ctx.GY + 2.67, 55.95], look: [6.94, ctx.GY + 2.17, 53.40] },
      { f: 7, pos: [3.38, ctx.GY + 2.67, 55.96], look: [5.92, ctx.GY + 2.17, 53.41] },
      { f: 17, pos: [3.34, ctx.GY + 2.67, 55.96], look: [5.92, ctx.GY + 2.17, 53.41] },
    ];
    let a = keys[0], b = keys[keys.length - 1];
    for (let i = 0; i < keys.length - 1; i++) if (f >= keys[i].f && f <= keys[i + 1].f) { a = keys[i]; b = keys[i + 1]; break; }
    const k = b.f === a.f ? 0 : ctx.clamp((f - a.f) / (b.f - a.f));
    const L = (p, q) => ctx.v(p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k);
    const base = t2 => ({ pos: L(a.pos, b.pos), look: L(a.look, b.look), fov: 46, roll: 0 });
    return ctx.CAM.impactCam(base, [{ t: 19.3333, weight: 3, at: [5.92, ctx.GY + 2.17, 53.35], dir: [1, 0, .3], res: 'block' }])(t);
  },
  pose(ctx, f, s, st) {
    ctx.ride('QC', st.PQ.at(s), { path: st.PQ, hands: 'left', extra: st.cut(s), t: s });
    if (s < 19.3333 + 1 / 30) ctx.ride('RC', st.PR.at(s), { path: st.PR, hands: 'none', extra: st.BRACE, t: s });
    else {
      ctx.horse.RC.visible = true; ctx.horse.RC.pose(st.PR.at(s));
      const q = st.fall(s); ctx.poser('RC')(q); ctx.R.finishFall(ctx.cast.RC, q);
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
