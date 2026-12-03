// R11 · plan `saddleCut` · 45 frames · a rider cuts a man of the rear rank down; the men beside him (BENCH_ANNOTATED.md R11).
// Model: HORSE_RIDING S12 cut5: past the rider's sword shoulder at the struck man's face, the rider leaning out of his
// saddle, the cut down onto his helmet; he drops where he stands with no air under him.
const TC = 43.6333;
const B340 = 340 * Math.PI / 180, B68 = 68 * Math.PI / 180;
const DIR340 = [Math.sin(B340), -Math.cos(B340)], DIR68 = [Math.sin(B68), -Math.cos(B68)];
export default {
  id: 'R11',
  figs: ['TURNER', 'RF2', 'RF1', 'QR1', 'QR2', 'QR3', 'QR4', 'QR5'],
  focus: { behind: 5, keepBehind: 4 },
  look: { expose: true },
  hide(ctx) {
    const out = ['rdInf3:60', 'rdInf3:61', 'rdInf3:62', 'rdInf3:63', 'rdInf3:64', 'rdInf3:32'];
    for (const d of ctx.battle.downs) {
      if (d.t > 44.6 || out.includes(d.id)) continue;
      const w = ctx.battle.where(d.id, 43.1);
      if (Math.hypot(w.x - 12.4, w.z - 25.6) < 4.0) out.push(d.id);
    }
    for (const m of ctx.battle.men) {
      if (m.kind !== 'horse' || m.id === 'qiCav1:0' || out.includes(m.id)) continue;
      const h = ctx.battle.horseOf(m.idx, 44.5);
      if (Math.hypot(h.x - 14.5, h.z - 25.5) < 5.0) out.push(m.id);
    }
    return out;
  },
  setup(ctx) {
    const A = ctx.A, st = {}, smooth = ctx.smooth;
    st.tmark = { x: 11.45, z: 26.75 };
    st.rf2 = { x: 12.60, z: 25.32 };
    st.rf1 = { x: 13.80, z: 24.85 };
    const T = ctx.cast.TURNER, P = A.posesFor(T);
    st.tpose = () => A.addPose(P.shieldBrace, { lean: .04 });
    const RF2 = ctx.cast.RF2, P2 = A.posesFor(RF2);
    st.brace2 = P2.shieldBrace;
    const RF1 = ctx.cast.RF1, P1 = A.posesFor(RF1);
    st.raised1 = { ...P1.ready, ...A.reach(RF1, P1.ready, { side: 'R', toward: [.15, .7, .7], extend: .9, blade: [.1, .8, .55] }) };
    st.ready1 = P1.ready;
    // the rider of the first blade from a saddle into the rear ranks
    st.a = ctx.assign({ id: 'qiCav1:0', side: 'qi', from: 43.1, to: 44.6, hands: 'left' });
    const fig = st.a.rider;
    const CARRYbody = { lean: 0 }, WINDbody = { lean: -.04, twist: -.38, tilt: .06 }, HITbody = { lean: .2, twist: .3, tilt: -.35 }, THRUbody = { lean: .23, twist: .55, tilt: -.21 };
    const CARRY = { ...CARRYbody, ...A.reach(fig, CARRYbody, { side: 'R', toward: [.6, -.22, .55], extend: .55, blade: [.42, .82, .38] }) };
    const WIND = { ...WINDbody, ...A.reach(fig, WINDbody, { side: 'R', toward: [.55, .8, -.3], extend: .78, blade: [.2, .55, -.8] }) };
    const HIT = { ...HITbody, ...A.reach(fig, HITbody, { side: 'R', toward: [.62, -.59, .18], extend: 1, blade: 'arm' }) };
    const THRU = { ...THRUbody, ...A.reach(fig, THRUbody, { side: 'R', toward: [.30, -.78, -.7], extend: .96, blade: 'arm' }) };
    st.cut = s => {
      const g = (s - TC) * 30, cl = x => Math.min(1, Math.max(0, x));
      const sm = (a, b, x) => { const u = cl((x - a) / (b - a)); return u * u * (3 - 2 * u); };
      if (g < -13) return CARRY;
      if (g < -4) return A.blendPose(CARRY, WIND, sm(-13, -4, g), fig, true);
      if (g < -3) return WIND;
      if (g < 0) return A.blendPose(WIND, HIT, ((g + 3) / 3) ** 1.4, fig, true);
      if (g < 5) return A.blendPose(HIT, THRU, 1 - (1 - g / 5) ** 2, fig, true);
      if (g < 9) return THRU;
      if (g < 25) return A.blendPose(THRU, CARRY, sm(9, 25, g), fig, true);
      return CARRY;
    };
    st.a.extra = st.cut;
    // the cut must meet the man with the middle of the blade: pose f16 and put his head under the blade's middle, then
    // let the arm's own height bite the helmet 2-6.5 cm (the report logs the solved mark)
    let got = null;
    for (let n = 0; n < 8; n++) {
      ctx.posedAt(16, st);
      got = ctx.S.contact(st.a.rider, ctx.cast.TURNER, { hands: false });
      if (got.depth >= .02 && got.depth <= .065 && got.along >= .42 && got.along <= .62) break;
      const w = st.a.rider.props.weapon, len = st.a.rider.props.tip.position.y; w.updateWorldMatrix(true, false);
      const mid = w.localToWorld(ctx.v(0, len * .5, 0));
      const head = ctx.cast.TURNER.head.getWorldPosition(ctx.v(0, 0, 0));
      const dx = mid.x - head.x, dz = mid.z - head.z;
      if (Math.hypot(dx, dz) > .012) { st.tmark.x += dx; st.tmark.z += dz; }
    }
    ctx.log('R11 final depth', got.depth.toFixed(3), 'along', got.along, 'mark', st.tmark.x.toFixed(2), st.tmark.z.toFixed(2));
    st.tfall = A.collapse(ctx.cast.TURNER, { at: TC, kind: 'fold', from: st.tpose(), mark: { x: st.tmark.x, z: st.tmark.z, yaw: ctx.yawOf(155), y: ctx.GY }, dir: [-.375, -.927], ground: ctx.GY });
    st.release = st.tfall.release;
    const base = t => {
      const f = Math.min(44, Math.max(0, (t - 43.10) * 30)), u = f / 44, L = ctx.lerp;
      return { pos: ctx.v(L(16.65, 16.25, u), ctx.GY + 1.75, L(33.25, 32.55, u)), look: ctx.v(11.45, ctx.GY + 1.48, 26.35), fov: 44, roll: .02 };
    };
    st.base = ctx.CAM.impactCam(base, [{ t: TC, weight: 3, at: [11.46, ctx.GY + 1.83, 26.43], dir: [-.37, -.6, -.7], res: 'hit' }]);
    return st;
  },
  cam(ctx, f, t, st) {
    const names = ['TURNER', 'RF2', 'RF1'];
    if (f >= 12 && f <= 22) names.push(st.a.name);
    return ctx.fewLens(st.base, names, { behind: 5 })(t);
  },
  pose(ctx, f, s, st) {
    const A = ctx.A, smooth = ctx.smooth;
    // TURNER: braced, struck on f16, folding where he stands
    ctx.cast.TURNER.props.weapon.visible = f < 20;
    if (f < 16 || !st.tfall) ctx.stand('TURNER', { x: st.tmark.x, z: st.tmark.z, yaw: ctx.yawOf(155), y: ctx.GY }, st.tpose(), s);
    else ctx.stand('TURNER', { x: st.tmark.x, z: st.tmark.z, yaw: ctx.yawOf(155), y: ctx.GY }, st.tfall(s), s);
    // RF2: braced, a start back, then away behind his board
    const k2 = smooth(24, 44, f) * .8, back2 = smooth(18, 20, f) * (1 - smooth(20, 23, f));
    const q2 = A.addPose(st.brace2, { lean: -.16 * back2, headPitch: .12 * back2 });
    ctx.stand('RF2', { x: st.rf2.x + DIR340[0] * k2, z: st.rf2.z + DIR340[1] * k2, yaw: ctx.yawOf(200), y: ctx.GY }, q2, s);
    // RF1: his sword lifted at the next rider, lowered, then up again as he backs away
    const amt = Math.max(smooth(0, 6, f) * (1 - smooth(14, 19, f)), smooth(22, 26, f));
    const q1 = A.blendPose(st.ready1, st.raised1, amt, ctx.cast.RF1);
    const k1 = smooth(22, 44, f) * .7;
    ctx.stand('RF1', { x: st.rf1.x + DIR340[0] * k1, z: st.rf1.z + DIR340[1] * k1, yaw: ctx.yawOf(175), y: ctx.GY }, q1, s);
  },
  faces(ctx, st) {
    return [
      { f: 0, who: st.a.name, emotion: 'fury', snap: true, blink: false },
      { f: 12, who: st.a.name, emotion: 'shout', blink: false },
      { f: 0, who: 'TURNER', emotion: 'fear', look: [13.5, ctx.GY + 2.4, 30.0], snap: true, blink: false },
      { f: 16, who: 'TURNER', emotion: 'surprise', look: [14.5, ctx.GY + 2.0, 31.0], snap: true, blink: false },
      { f: 18, who: 'TURNER', emotion: 'pain', look: null, blink: false },
      { f: 35, who: 'TURNER', emotion: 'asleep', blink: false },
      { f: 0, who: 'RF2', emotion: 'alarm', snap: true, blink: false },
      { f: 18, who: 'RF2', emotion: 'surprise', look: 'TURNER', blink: false },
      { f: 26, who: 'RF2', emotion: 'fear', blink: false },
      { f: 0, who: 'RF1', emotion: 'fury', look: [16, 3 + 2.8, 36], snap: true, blink: false },
      { f: 22, who: 'RF1', emotion: 'fear', blink: false },
    ];
  },
};
