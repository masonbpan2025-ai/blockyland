// R05 · S15 `champPass` · 18 frames · the Qi champion's blade ridden into the raider's board (model: HORSE_RIDING S10 pass6,
// CAMERA_SHOTS S18). The board lens: the riders pass on their own right, QC's cut laid across RC's board on f7, and the
// raider goes back out of his saddle.
const TC = 19.3333;

export default {
  id: 'R05',
  figs: ['QC', 'RC'],
  focus: { behind: 6 },
  look: { expose: true },
  hide() { return ['qiChamp:0', 'rdChamp:0']; },
  setup(ctx) {
    const A = ctx.A, R = ctx.R, qc = ctx.cast.QC, rc = ctx.cast.RC;
    const PQ = R.ridePath(ctx.track('qiChamp:0', 14.93, 21.93), { horse: ctx.horse.QC, groundAt: () => ctx.GY });
    const raw = ctx.track('rdChamp:0', 14.93, 21.93);
    const mk = (xo, zo) => R.ridePath(raw.map(([t, x, z]) => [t, x + xo, z + zo]), { horse: ctx.horse.RC, groundAt: () => ctx.GY });
    let PR = mk(.55, -.18), fall = null;
    const cutBody = (body, o) => ({ ...body, ...A.reach(qc, body, { side: 'R', ...o }) });
    const CARRY = cutBody({ lean: 0 }, { toward: [.6, -.22, .55], extend: .55, blade: [.42, .82, .38] });
    const WIND = cutBody({ lean: -.04, twist: -.38, tilt: .06 }, { toward: [.55, .8, -.3], extend: .78, blade: [.2, .55, -.8] });
    const HIT = cutBody({ lean: .142, twist: .12, tilt: -.32 }, { toward: [1.0, -.467, 0], extend: 1, blade: 'arm' });
    const THRU = cutBody({ lean: .172, twist: .37, tilt: -.192 }, { toward: [.3, .62, .15], extend: .96, blade: 'arm' });
    const hits = {}; for (const hy of [-.65, -.50, -.35, -.20, -.05, .10, .25, .40]) hits[hy] = cutBody({ lean: .142, twist: .12, tilt: -.32 }, { toward: [1.0, hy, 0], extend: 1, blade: 'arm' });
    const st = { PQ, PR, fall: null, HIT, cut: null, BRACE: null, TC };
    st.cut = s => {
      const g = (s - TC) * 30;
      if (g < -13) return CARRY;
      if (g < -4) return A.blendPose(CARRY, WIND, ctx.smooth(-13, -4, g), qc, true);
      if (g < -3) return WIND;
      if (g < 0) return A.blendPose(WIND, st.HIT, ((g + 3) / 3) ** 1.4, qc, true);
      if (g < 5) return A.blendPose(st.HIT, THRU, 1 - (1 - g / 5) ** 2, qc, true);
      if (g < 9) return THRU;
      if (g < 25) return A.blendPose(THRU, CARRY, ctx.smooth(9, 25, g), qc, true);
      return CARRY;
    };
    // twist -.75 then the arm down to 1.2 (review-2's fallbacks), and his face turned to his left to look along his lane
    // (headYaw .45): the board covers 24-30 % of his head box f4-f7 and his pose's face is 48-50 degrees from the lens, not 68.
    const BRACE = { armL: [1.2, -.2], elbowL: 1.2, wristL: [-.72, .22, -.28], twist: -.75, lean: .12, headYaw: .45 };
    st.BRACE = BRACE;
    const makeFall = (path) => R.unseat(ctx.horse.RC, rc, path, { at: TC + 1 / 30, kind: 'back', side: -1, groundAt: () => ctx.GY, seat: { hands: 'none', extra: BRACE } });
    // The contact, settled on the cast in setup (the block's check): the blade's middle 0-3 cm into the board, 0.3-0.7 of
    // its length. A search over the raider's track and the cut's downward angle, coarse then fine.
    const scoreOf = (c) => {
      const B = ctx.S.boardOf ? ctx.S.boardOf(rc.props.shield) : { half: [.31, .47] };
      const dep = c.depth ?? -9, al = c.along ?? 0, q = c.point ? rc.props.shield.worldToLocal(c.point.clone()) : null;
      const mid = !!q && Math.abs(q.x) <= .6 * B.half[0] && Math.abs(q.z) <= .6 * B.half[1];
      const ok = dep >= 0 && dep <= .03 && al >= .4 && al <= .6 && mid;
      return ok ? 0 : Math.abs(dep - .015) * 2 + Math.abs(al - .5) + (mid ? 0 : .5);
    };
    let best = null;
    const tryAt = (xo, zo, hy) => {
      const path = mk(xo, zo); st.PR = path; st.HIT = hits[hy];
      ctx.posedAt(7, st);
      const c = ctx.S.contact(qc, rc, { on: 'board' }), score = scoreOf(c);
      const q = c.point ? rc.props.shield.worldToLocal(c.point.clone()) : null;
      if (!best || score < best.score) best = { xo, zo, hy, score, depth: c.depth, along: c.along, q, path };
      return score === 0;
    };
    let done = false;
    const HY = [-.65, -.50, -.35, -.20, -.05, .10, .25, .40];
    for (const hy of HY) { for (let xo = .30; xo <= .70 + 1e-6 && !done; xo += .10) for (let zo = -.35; zo <= .35 + 1e-6 && !done; zo += .10) done = tryAt(+xo.toFixed(3), +zo.toFixed(3), hy); if (done) break; }
    if (!done) { const b = best; for (const hy of HY.filter(h => Math.abs(h - b.hy) <= .15).sort((p, q) => Math.abs(p - b.hy) - Math.abs(q - b.hy))) { for (let xo = b.xo - .03; xo <= b.xo + .03 + 1e-6 && !done; xo += .01) for (let zo = b.zo - .075; zo <= b.zo + .075 + 1e-6 && !done; zo += .025) done = tryAt(+xo.toFixed(3), +zo.toFixed(3), hy); if (done) break; } }
    st.PR = best.path; st.HIT = hits[best.hy]; st.fall = makeFall(best.path);
    ctx.log(`R05 contact x${best.xo} z${best.zo} hy${best.hy}: depth ${best.depth?.toFixed(3)} along ${best.along?.toFixed(3)} q(${best.q?.x?.toFixed(3)}, ${best.q?.z?.toFixed(3)})${done ? ' (in range)' : ' (best of the search)'}`);
    return st;
  },
  cam(ctx, f, t, st) {
    const key = (a, b, k) => ({ pos: a.pos.clone().lerp(b.pos, k), look: a.look.clone().lerp(b.look, k) });
    const K = [
      { f: 0, pos: ctx.v(5.49, ctx.GY + 2.67, 55.93), look: ctx.v(8.46, ctx.GY + 2.45, 53.37) },
      { f: 4, pos: ctx.v(4.40, ctx.GY + 2.67, 55.95), look: ctx.v(6.94, ctx.GY + 2.45, 53.40) },
      { f: 7, pos: ctx.v(3.38, ctx.GY + 2.67, 55.96), look: ctx.v(5.92, ctx.GY + 2.45, 53.41) },
      { f: 17, pos: ctx.v(3.34, ctx.GY + 2.67, 55.96), look: ctx.v(5.92, ctx.GY + 2.45, 53.41) },
    ];
    let c = K[K.length - 1];
    if (f <= K[0].f) c = K[0];
    else for (let i = 1; i < K.length; i++) if (f <= K[i].f) { const k = (f - K[i - 1].f) / (K[i].f - K[i - 1].f); c = key(K[i - 1], K[i], k); break; }
    const base = () => ({ pos: c.pos, look: c.look, fov: 46, roll: 0 });
    return ctx.CAM.impactCam(base, [{ t: TC, weight: 3, at: [5.92, ctx.GY + 2.17, 53.35], dir: [1, 0, .3], res: 'block' }])(t);
  },
  pose(ctx, f, s, st) {
    ctx.ride('QC', st.PQ.at(s), { path: st.PQ, hands: 'left', extra: st.cut(s), t: s });
    if (s < TC + 1 / 30) ctx.ride('RC', st.PR.at(s), { path: st.PR, hands: 'none', extra: st.BRACE, t: s });
    else {
      ctx.horse.RC.pose(st.PR.at(s)); ctx.horse.RC.visible = true;
      // thrown out of the saddle, he loses the board (the harness's let-go comes only once he is down; before that the
      // board would swing through his horse's rump)
      ctx.cast.RC.props.shield.visible = false;
      const q = st.fall(s); if (q) { ctx.poser('RC')(q); ctx.R.finishFall(ctx.cast.RC, q); }
    }
  },
  faces: [
    { f: 0, who: 'RC', emotion: 'alarm', snap: true, look: 'QC' },
    { f: 4, who: 'RC', emotion: 'alarm', look: [-1, 3 + 2.9, 58.5] },
    { f: 7, who: 'RC', emotion: 'fear' },
    { f: 8, who: 'RC', emotion: 'surprise', blink: false },
    { f: 11, who: 'RC', emotion: 'pain', look: null },
    { f: 15, who: 'RC', emotion: 'pain' },
    { f: 0, who: 'QC', emotion: 'shout', snap: true, look: 'RC', blink: false },
  ],
};
