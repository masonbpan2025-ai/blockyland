// R05 · plan `champPass` · 18 frames · the Qi champion's blade ridden into the raider's board (BENCH_ANNOTATED.md R05).
// Model: HORSE_RIDING S10 pass6 (the blade laid ACROSS the board's face at the pass) and CAMERA_SHOTS S18 board3
// (a blade on a board is filmed from the board's face side, 40-60 degrees off the face).
const TC = 19.3333;
export default {
  id: 'R05',
  figs: ['QC', 'RC'],
  focus: { behind: 6 },
  look: { expose: true },
  hide() { return ['qiChamp:0', 'rdChamp:0']; },
  setup(ctx) {
    const A = ctx.A, R = ctx.R, st = {};
    st.PQ = R.ridePath(ctx.track('qiChamp:0', 14.93, 21.93), { horse: ctx.horse.QC, groundAt: () => ctx.GY });
    let zShift = -0.18, xShift = 0.55;
    const buildPR = () => R.ridePath(ctx.track('rdChamp:0', 14.93, 21.93).map(k => [k[0], k[1] + xShift, k[2] + zShift]), { horse: ctx.horse.RC, groundAt: () => ctx.GY });
    st.PR = buildPR();
    // QC's arm through the blow: the horse test's cut poses, the blade laid ACROSS the board at its middle
    const fig = ctx.cast.QC;
    const CARRYbody = { lean: 0 }, WINDbody = { lean: -.04, twist: -.38, tilt: .06 };
    const HITbody = { lean: .08, twist: .12, tilt: -.12, headYaw: -.55 }, THRUbody = { lean: .14, twist: .32, tilt: -.18, headYaw: -.55 };
    const CARRY = { ...CARRYbody, ...A.reach(fig, CARRYbody, { side: 'R', toward: [.6, -.22, .55], extend: .55, blade: [.42, .82, .38] }) };
    const WIND = { ...WINDbody, ...A.reach(fig, WINDbody, { side: 'R', toward: [.55, .8, -.3], extend: .78, blade: [.2, .55, -.8] }) };
    let hitY = 0.12;
    let outZ = -0.03;
    const makeHit = () => ({ ...HITbody, ...A.reach(fig, HITbody, { side: 'R', toward: [1.0, hitY, outZ], extend: 1, blade: 'arm' }) });
    let HIT = makeHit();
    const THRU = { ...THRUbody, ...A.reach(fig, THRUbody, { side: 'R', toward: [.3, .62, .15], extend: .96, blade: 'arm' }) };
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
    st.BRACE = { armL: [1.0, -.2], elbowL: 1.15, wristL: [-.72, .22, -.18], twist: -.4, lean: .12, headYaw: -.25 };
    st.fallSeat = { hands: 'none', extra: st.BRACE };
    // the blow: pose f7 and solve the blade's middle onto the middle of the board's face, then its height
    let got = null;
    for (let n = 0; n < 16; n++) {
      st.PR = buildPR();
      st.fall = R.unseat(ctx.horse.RC, ctx.cast.RC, st.PR, { at: TC + 1 / 30, kind: 'back', side: -1, groundAt: () => ctx.GY, seat: st.fallSeat });
      ctx.posedAt(7, st);
      got = ctx.S.contact(ctx.cast.QC, ctx.cast.RC, { on: 'board' });
      const qc = ctx.cast.QC, rc = ctx.cast.RC;
      const mid = qc.props.weapon.localToWorld(ctx.v(0, qc.props.tip.position.y * .55, 0));
      const target = rc.props.shield.localToWorld(ctx.v(0, -.185, 0));
      const high = target.y - mid.y;
      if (Math.abs(high) < .05 && Math.abs(mid.z - target.z) < .08 && got.depth >= .008 && got.depth <= .025 && (got.over ?? true) && got.along >= .38 && got.along <= .66) break;
      if (Math.abs(high) >= .05 && n < 8) { hitY += high / 1.5; HIT = makeHit(); continue; }
      if (got.along > .66 && n < 12) { outZ -= .035; HIT = makeHit(); }
      else if (got.along < .36 && n < 12) { outZ += .035; HIT = makeHit(); }
      zShift = Math.max(-.22, Math.min(.45, zShift + Math.max(-.18, Math.min(.18, mid.z - target.z))));
      const stepX = (got.over ?? true) && Number.isFinite(got.depth) && got.depth > -.3 ? (got.depth - .015) : (mid.x - target.x);
      xShift += Math.max(-.16, Math.min(.16, stepX));
    }
    ctx.battle._r05Shift = [xShift, zShift];
    st.PR = buildPR();
    st.fall = R.unseat(ctx.horse.RC, ctx.cast.RC, st.PR, { at: TC + 1 / 30, kind: 'back', side: -1, groundAt: () => ctx.GY, seat: st.fallSeat });
    ctx.posedAt(7, st);
    const fin = ctx.S.contact(ctx.cast.QC, ctx.cast.RC, { on: 'board' });
    ctx.log('R05 final depth', fin.depth.toFixed(3), 'along', fin.along, 'xShift', xShift.toFixed(3), 'zShift', zShift.toFixed(3), 'hitY', hitY.toFixed(3));
    const base = t => {
      const f = Math.min(17, Math.max(0, (t - 19.1) * 30));
      const K = [[0, [5.40, 56.90], [8.35, 53.45]], [4, [4.35, 56.90], [6.85, 53.45]], [7, [3.65, 56.90], [5.85, 53.45]], [17, [3.60, 56.90], [5.85, 53.45]]];
      let i = 0; while (i < K.length - 2 && f > K[i + 1][0]) i++;
      const a = K[i], b = K[i + 1], u = Math.min(1, Math.max(0, (f - a[0]) / (b[0] - a[0])));
      const L = ctx.lerp;
      return { pos: ctx.v(L(a[1][0], b[1][0], u), ctx.GY + 2.55, L(a[1][1], b[1][1], u)), look: ctx.v(L(a[2][0], b[2][0], u), ctx.GY + 2.38, L(a[2][1], b[2][1], u)), fov: 42, roll: 0 };
    };
    st.cam = ctx.CAM.impactCam(base, [{ t: TC, weight: 3, at: [5.92, ctx.GY + 2.17, 53.35], dir: [1, 0, .3], res: 'block' }]);
    return st;
  },
  cam(ctx, f, t, st) { return st.cam(t); },
  pose(ctx, f, s, st) {
    ctx.ride('QC', st.PQ.at(s), { path: st.PQ, hands: 'left', extra: st.cut(s), t: s });
    if (s < TC + 1 / 30) ctx.ride('RC', st.PR.at(s), { path: st.PR, hands: 'none', extra: st.BRACE, t: s });
    else {
      ctx.horse.RC.pose(st.PR.at(s)); ctx.horse.RC.visible = true;
      const q = st.fall(s); ctx.poser('RC')(q); ctx.R.finishFall(ctx.cast.RC, q);
    }
  },
  faces: [
    { f: 0, who: 'RC', emotion: 'fear', look: 'QC', snap: true, blink: false },
    { f: 4, who: 'RC', emotion: 'alarm', look: [-1, 3 + 2.9, 53.6], blink: false },
    { f: 7, who: 'RC', emotion: 'surprise', blink: false },
    { f: 8, who: 'RC', emotion: 'pain', look: null, snap: true, blink: false },
    { f: 0, who: 'QC', emotion: 'shout', look: 'RC', snap: true, blink: false },
  ],
};
