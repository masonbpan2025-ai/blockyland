// R11 · S41 `saddleCut` · plan 43.10-44.60 s · 45 frames · a rider cuts a man of the rear rank down; the men beside him.
// Model: HORSE_RIDING S12 `cut5`. Marks, lens, the cut and the answers: BENCH_ANNOTATED.md's R11 block.
const GY = 3, F = 1 / 30;
const smooth = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const L = (a, b, k) => a + (b - a) * k;

export default {
  id: 'R11',
  figs: ['TURNER', 'RF2', 'RF1', 'QR1', 'QR2', 'QR3', 'QR4', 'QR5'],
  focus: { behind: 5, keepBehind: 4 },
  look: { expose: true },
  hide: () => ['rdInf3:60', 'rdInf3:61', 'rdInf3:62', 'rdInf3:63', 'rdInf3:64'],
  setup(ctx) {
    const A = ctx.A, R = ctx.R, S = ctx.S, GY = ctx.GY, tc = 43.6333;
    // the three on foot
    const foot = {};
    for (const [name, x, z, facing, kind] of [['TURNER', 11.37, 26.35, 185, 'brace'], ['RF2', 12.28, 25.48, 200, 'brace'], ['RF1', 13.49, 25.01, 175, 'lift']]) {
      const f1 = ctx.cast[name], P = A.posesFor(f1);
      const base = name === 'TURNER' ? A.addPose(P.shieldBrace, { lean: .04 }) : P.shieldBrace;
      const lifted = { ...P.ready, ...A.reach(f1, P.ready, { side: 'R', toward: [.15, .7, .7], extend: .9, blade: [.1, .8, .55] }) };
      foot[name] = { f1, P, base, lifted, x, z, facing, kind };
    }
    // the rider and the cut
    const a = ctx.assign({ id: 'qiCav1:0', side: 'qi', from: 43.1, to: 44.6, hands: 'left', extra: null });
    if (!a) throw new Error('R11: no mount for qiCav1:0');
    const fig = a.rider;
    const CARRY = A.reach(fig, { lean: 0 }, { side: 'R', toward: [.6, -.22, .55], extend: .55, blade: [.42, .82, .38] });
    const WIND = A.reach(fig, { lean: -.04, twist: -.38, tilt: .06 }, { side: 'R', toward: [.55, .8, -.3], extend: .78, blade: [.2, .55, -.8] });
    let hitY = -.5, HIT = null;
    const setHit = y => { hitY = y; HIT = A.reach(fig, { lean: .2, twist: .3, tilt: -.35 }, { side: 'R', toward: [.55, y, -.1], extend: 1, blade: 'arm' }); };
    setHit(hitY);
    const THRU = A.reach(fig, { lean: .23, twist: .55, tilt: -.21 }, { side: 'R', toward: [.30, -.78, -.7], extend: .96, blade: 'arm' });
    const cut = s => {
      const g = (s - tc) * 30;
      if (g < -13) return CARRY;
      if (g < -4) return A.blendPose(CARRY, WIND, smooth(-13, -4, g), fig, true);
      if (g < -3) return WIND;
      if (g < 0) return A.blendPose(WIND, HIT, (1 + g / 3) ** 1.4, fig, true);
      if (g < 5) return A.blendPose(HIT, THRU, 1 - (1 - g / 5) ** 2, fig, true);
      if (g < 9) return THRU;
      if (g < 25) return A.blendPose(THRU, CARRY, smooth(9, 25, g), fig, true);
      return CARRY;
    };
    a.carry = false; a.extra = cut;
    // TURNER's mark: set for the blade's middle on him (checked on box figures; corrected here on the cast)
    const T = foot.TURNER;
    const fall = A.collapse(T.f1, { at: tc, kind: 'fold', from: T.base, mark: { x: T.x, z: T.z, yaw: ctx.yawOf(185), y: GY }, dir: [-.375, -.927], ground: GY });
    const st = { a, foot, fall, cut, T, tc, impacts: [{ t: tc, weight: 3, at: [11.46, GY + 1.83, 26.43], dir: [-.37, -.6, -.7], res: 'hit' }] };
    /* the gap is along the rider's way, not across it: his mark is searched along bearing 338, where the block's own collapse
       sends him (dir [-.375, -.927]) */
    const dirb = [-.375, -.927];
    let best = null;
    const score = (depth, along) => Math.abs((depth ?? 9) - .05) + (along !== null ? Math.max(0, .4 - along) * 2 + Math.max(0, along - .62) * 2 : 2);
    const tryd = d => {
      T.x = 11.37 + dirb[0] * d; T.z = 26.35 + dirb[1] * d;
      st.fall = A.collapse(T.f1, { at: tc, kind: 'fold', from: T.base, mark: { x: T.x, z: T.z, yaw: ctx.yawOf(185), y: GY }, dir: [-.375, -.927], ground: GY });
      ctx.posedAt(16, st);
      const c = S.contact(a.rider, ctx.cast.TURNER, { hands: false });
      const depth = c?.depth ?? null, along = c?.along ?? null, sc = score(depth, along);
      if (!best || sc < best.sc) best = { d, depth, along, sc, hitY, point: c?.point ? [c.point.x, c.point.y, c.point.z] : null };
    };
    // first the blade's height (on the cast it came down almost a metre above his helmet), then his mark along the rider's way
    for (const y of [-.5, -.8, -1.05, -1.25]) { setHit(y); tryd(.26); }
    setHit(best.hitY);
    for (let d = 1.4; d >= -1.4; d -= .1) tryd(+d.toFixed(2));
    { const centre = best.d; for (let d = centre - .09; d <= centre + .09; d += .03) tryd(+d.toFixed(2)); }
    T.x = 11.37 + dirb[0] * best.d; T.z = 26.35 + dirb[1] * best.d;
    st.fall = A.collapse(T.f1, { at: tc, kind: 'fold', from: T.base, mark: { x: T.x, z: T.z, yaw: ctx.yawOf(185), y: GY }, dir: [-.375, -.927], ground: GY });
    if (best.point) st.impacts[0].at = best.point;
    ctx.posedAt(16, st);
    { const h = ctx.cast.TURNER.head.getWorldPosition(ctx.v(0, 0, 0)), t = a.rider.props.tip.getWorldPosition(ctx.v(0, 0, 0));
      ctx.log(`TURNER head y ${h.y.toFixed(2)} (x ${h.x.toFixed(2)} z ${h.z.toFixed(2)}), rider tip y ${t.y.toFixed(2)} (x ${t.x.toFixed(2)} z ${t.z.toFixed(2)})`); }
    ctx.log(`R11 contact depth ${best.depth?.toFixed?.(3) ?? best.depth}, along ${best.along?.toFixed?.(2) ?? best.along}, mark moved ${best.d.toFixed(2)} m`);
    return st;
    function fallShim(stt, c2) { // pose the pair at f16 for the check
      c2.posedAt(16, stt);
    }
  },
  cam(ctx, f, t, st) {
    const k = f / 44;
    const lens = () => ({
      pos: ctx.v(L(15.46, 15.21, k), ctx.GY + 1.15, L(31.81, 31.20, k)),
      look: ctx.v(11.13, ctx.GY + 1.35, 26.56), fov: 40, roll: .02,
    });
    const base = ctx.CAM.impactCam(lens, st.impacts);
    const names = ['TURNER', 'RF2', 'RF1'];
    if (f >= 12 && f <= 22) names.push(st.a.name);
    return ctx.fewLens(base, names, { behind: 5 })(t);
  },
  pose(ctx, f, s, st) {
    const A = ctx.A, { foot, T } = st;
    const draw = (name, q, x, z, yaw) => { const { x: qx, z: qz, yaw: qy, ...rest } = q; ctx.act(name, { x: qx ?? x, z: qz ?? z, yaw: qy ?? yaw, phase: 0, stride: 0 }, s, rest); };
    // TURNER: braced, struck on f16, folded where he stood
    if (f < 16) ctx.stand('TURNER', { x: T.x, z: T.z, yaw: ctx.yawOf(185) }, T.base, s);
    else draw('TURNER', st.fall(s), T.x, T.z, ctx.yawOf(185));
    // RF2: braced, a start back, then 0.8 m behind his board
    {
      const k = smooth(18, 20, f) * (1 - smooth(20, 22, f));
      const back = smooth(24, 44, f) * .8;
      const x = 12.28 - .342 * back, z = 25.48 - .940 * back;
      const q = A.addPose(foot.RF2.base, { lean: -.16 * k, headPitch: .12 * k });
      ctx.stand('RF2', { x, z, yaw: ctx.yawOf(200) }, q, s);
    }
    // RF1: his sword up at the next rider, down, then up again as he gives ground
    {
      const amt = f < 6 ? smooth(0, 6, f) : f < 14 ? 1 : f < 19 ? 1 - smooth(14, 19, f) : f < 22 ? 0 : smooth(22, 28, f);
      const back = smooth(22, 44, f) * .7;
      const x = 13.49 - .342 * back, z = 25.01 - .940 * back;
      const q = A.blendPose(foot.RF1.base, foot.RF1.lifted, amt, foot.RF1.f1, true);
      ctx.stand('RF1', { x, z, yaw: ctx.yawOf(175) }, q, s);
    }
  },
  faces(ctx, st) {
    return [
      { f: 0, who: 'TURNER', emotion: 'fear', snap: true, look: st.a.name },
      { f: 17, who: 'TURNER', emotion: 'surprise', look: null, blink: false },
      { f: 19, who: 'TURNER', emotion: 'pain' },
      { f: 35, who: 'TURNER', emotion: 'asleep' },
      { f: 0, who: 'RF2', emotion: 'resolve', snap: true },
      { f: 20, who: 'RF2', emotion: 'alarm', look: 'TURNER' },
      { f: 30, who: 'RF2', emotion: 'fear' },
      { f: 0, who: 'RF1', emotion: 'fury', snap: true, look: [16, 3 + 2.8, 36] },
      { f: 22, who: 'RF1', emotion: 'fear' },
    ];
  },
};
