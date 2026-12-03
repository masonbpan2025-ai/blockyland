// R11 · plan `saddleCut` · 45 frames · a rider cuts a man of the rear rank down (BENCH_ANNOTATED.md R11).
// HORSE_RIDING S12 `cut5`: the battle's first blade from a saddle into the rear ranks (qiCav1:0 on rdInf3:62 at 43.633 s,
// f16); TURNER 1.24 m to the rider's right of his line, RF2 and RF1 beside him on the same band; the rider leans out into
// the cut; the rank 3-7 m beyond them is the soft band.
const TC = 43.6333;

export default {
  id: 'R11', figs: ['TURNER', 'RF2', 'RF1', 'QR1', 'QR2', 'QR3', 'QR4', 'QR5'], focus: { behind: 5, keepBehind: 4 },
  look: { expose: true },
  hide(ctx, st) { return ['rdInf3:60', 'rdInf3:61', 'rdInf3:62', 'rdInf3:63', 'rdInf3:64', ...(st.strays ?? [])]; },

  setup(ctx) {
    const A = ctx.A;
    let uy = -.62;   // the vertical aim of the cut, settled by the contact check below
    // the rider: the battle's own blade from a saddle, played by a full mount of the pool
    const arm = (fig, s) => {
      const g = (s - TC) * 30, blend = (x, y, k) => A.blendPose(x, y, k, fig, true);
      const CARRY = { lean: 0, ...A.reach(fig, { lean: 0 }, { side: 'R', toward: [.6, -.22, .55], extend: .55, blade: [.42, .82, .38] }) };
      const WIND = { lean: -.04, twist: -.38, tilt: .06, ...A.reach(fig, { lean: -.04, twist: -.38, tilt: .06 }, { side: 'R', toward: [.55, .60, -.28], extend: .74, blade: [.2, .30, -.93] }) };
      const HIT = { lean: .2, twist: .3, tilt: -.35, ...A.reach(fig, { lean: .2, twist: .3, tilt: -.35 }, { side: 'R', toward: [.72, uy, .12], extend: 1, blade: 'arm' }) };
      const THRU = { lean: .23, twist: .55, tilt: -.21, ...A.reach(fig, { lean: .23, twist: .55, tilt: -.21 }, { side: 'R', toward: [.38, -.88, -.65], extend: .96, blade: 'arm' }) };
      if (g < -8) return CARRY;
      if (g < -4) return blend(CARRY, WIND, ctx.smooth(-8, -4, g));
      if (g < -3) return WIND;
      if (g < 0) return blend(WIND, HIT, Math.pow((g + 3) / 3, 1.4));
      if (g < 5) return blend(HIT, THRU, 1 - Math.pow(1 - g / 5, 2));
      if (g < 9) return THRU;
      if (g < 25) return blend(THRU, CARRY, ctx.smooth(9, 25, g));
      return CARRY;
    };
    const a = ctx.assign({ id: 'qiCav1:0', side: 'qi', from: 43.1, to: 44.6, hands: 'left', extra: s => arm(a.rider, s) });
    // the three on foot
    const P = { TURNER: A.posesFor(ctx.cast.TURNER), RF2: A.posesFor(ctx.cast.RF2), RF1: A.posesFor(ctx.cast.RF1) };
    const braced = { ...P.TURNER.shieldBrace, lean: .04 };
    const idleT = A.idle(94, { base: braced, kinds: ['hitch', 'glance'], energy: .5, alive: 1, carry: { L: 'board', R: 'rest' } });
    const idle2 = A.idle(72, { base: P.RF2.shieldBrace, kinds: ['shiftFoot', 'hitch'], energy: .6, alive: 1.1, carry: { L: 'board', R: 'rest' } });
    const idle1 = A.idle(83, { base: P.RF1.ready, kinds: ['glance', 'adjust'], energy: .7, alive: 1.2, carry: 'R' });
    const lift1 = { ...P.RF1.ready, ...A.reach(ctx.cast.RF1, P.RF1.ready, { side: 'R', toward: [.15, .7, .7], extend: .9, blade: [.1, .8, .55] }) };
    const T = { x: 10.99, z: 26.20, yaw: ctx.yawOf(155) }, T2 = { x: 12.28, z: 25.48, yaw: ctx.yawOf(200) }, T1 = { x: 13.49, z: 25.01, yaw: ctx.yawOf(175) };
    const turnerAt = (f, s) => A.blendPose(idleT(s), braced, 0);
    const st = { a, P, braced, idleT, idle2, idle1, lift1, T, T2, T1 };
    // settle the cut on the cast before the fall is built: pose the blow frame and search the keeper's line and the aim
    const along68 = [Math.sin(68 * Math.PI / 180), -Math.cos(68 * Math.PI / 180)];
    let c = null, best = null, near = null;
    for (const vy of [-.46, -.52, -.58, -.64, -.70, -.76]) {
      uy = vy;
      for (let o = -0.5; o <= 0.51; o += 0.1) for (let p = -0.5; p <= 0.51; p += 0.1) {
        const bx = 10.99 + along68[0] * o + along68[1] * p, bz = 26.20 + along68[1] * o - along68[0] * p;
        T.x = bx; T.z = bz;
        ctx.posedAt(16, st);
        ctx.cast.TURNER.updateMatrixWorld(true);
        c = ctx.S.contact(a.rider, ctx.cast.TURNER, { hands: false });
        const cost = Math.abs(c.depth - .045) + Math.abs(c.along - .46) * .4 + (c.point && c.point.y >= ctx.GY + 1.50 ? 0 : .5);
        if (!near || cost < near.cost) near = { x: bx, z: bz, uy: vy, depth: c.depth, along: c.along, y: c.point?.y, cost };
        if (!(c.depth >= .015 && c.depth <= .07) || c.along < .30 || c.along > .66) continue;
        if (!(c.point && c.point.y >= ctx.GY + 1.45)) continue;
        if (!best || cost < best.cost) best = { x: bx, z: bz, uy: vy, depth: c.depth, along: c.along, y: c.point?.y, cost };
      }
    }
    ctx.log(`R11 nearest ${JSON.stringify(near)}`);
    if (best) { T.x = best.x; T.z = best.z; uy = best.uy; ctx.posedAt(16, st); ctx.cast.TURNER.updateMatrixWorld(true); c = ctx.S.contact(a.rider, ctx.cast.TURNER, { hands: false }); }
    ctx.log(`R11 contact depth ${c?.depth?.toFixed(3)} along ${c?.along?.toFixed(2)} T ${T.x.toFixed(2)},${T.z.toFixed(2)} uy ${uy}`);
    // the fall is built on the settled mark
    const col = A.collapse(ctx.cast.TURNER, { at: TC, kind: 'fold', from: () => turnerAt(15, 43.6),
      mark: { x: T.x, z: T.z, yaw: T.yaw, y: ctx.GY }, dir: [-.375, -.927], ground: ctx.GY });
    st.col = col;
    // a stray horse of the rider's rank must not poke into the corner as he rides on
    st.strays = [];
    for (const m of ctx.battle.men) {
      if (!String(m.id).startsWith('qiCav1:') || m.id === 'qiCav1:0') continue;
      const h = ctx.battle.horseOf(m.id, 44.5);
      if (h && Math.hypot(h.x - 14.1, h.z - 32.1) < 9) st.strays.push(m.id);
    }
    return st;
  },

  cam(ctx, f, t, st) {
    const k = f / 44;
    const pos = ctx.v(ctx.lerp(14.30, 14.05, k), ctx.GY + 2.25, ctx.lerp(32.70, 32.10, k));
    const look = ctx.v(11.45, ctx.GY + 2.28 - 1.25 * ctx.smooth(16, 30, f), 26.25);
    const raw = { pos, look, fov: 50, roll: .02 };
    const c = ctx.CAM.impactCam(() => raw, [{ t: TC, weight: 3, at: [11.46, ctx.GY + 1.83, 26.43], dir: [-.37, -.6, -.7], res: 'hit' }])(t);
    const names = ['TURNER', 'RF2', 'RF1'];
    if (f >= 12 && f <= 22) names.push(st.a.name);
    return ctx.fewLens(c, names, { behind: 5 })(t);
  },

  pose(ctx, f, s, st) {
    const A = ctx.A;
    // TURNER: braced, struck on f16, folding where he stood, and frozen once flat
    if (!st.col || s < TC) ctx.stand('TURNER', st.T, st.idleT(s), s);
    else { const q = st.col(Math.min(s, st.col.flat)); ctx.act('TURNER', { x: q.x, z: q.z, yaw: q.yaw, y: q.y }, s, q); if (f >= 18) ctx.cast.TURNER.props.weapon.visible = false; }
    // RF2: braced; a start back on f18-f22; 0.8 m back along bearing 340 from f24
    {
      const q0 = st.idle2(s), start = ctx.smooth(18, 20, f) * (1 - ctx.smooth(22, 26, f));
      let q = A.addPose(q0, { lean: -.16 * start, headPitch: .12 * start });
      const back = .8 * ctx.smooth(24, 44, f);
      ctx.stand('RF2', { x: st.T2.x - .342 * back, z: st.T2.z - .94 * back, yaw: st.T2.yaw }, q, s);
    }
    // RF1: his sword up at the next rider, down on f14-f19, up again; two steps back from f22
    {
      const lift = f < 14 ? 1 : f < 20 ? 1 - ctx.smooth(14, 19, f) : ctx.smooth(20, 24, f);
      const q = A.blendPose(st.idle1(s), st.lift1, lift, ctx.cast.RF1, true);
      const back = .7 * ctx.smooth(22, 44, f);
      ctx.stand('RF1', { x: st.T1.x - .342 * back, z: st.T1.z - .94 * back, yaw: st.T1.yaw }, q, s);
    }
  },

  faces(ctx, st) {
    const rider = st.a.name;
    return [
      { f: 0, who: 'TURNER', emotion: 'fear', snap: true, look: rider },
      { f: 16, who: 'TURNER', emotion: 'pain', blink: false, look: null },
      { f: 19, who: 'TURNER', emotion: 'pain', blink: false, look: null },
      { f: 35, who: 'TURNER', emotion: 'pain', blink: false, look: null },
      { f: 0, who: rider, emotion: 'fury', snap: true, look: 'TURNER' },
      { f: 12, who: rider, emotion: 'shout', blink: false, look: 'TURNER' },
      { f: 0, who: 'RF2', emotion: 'fear', snap: true, look: 'TURNER' },
      { f: 17, who: 'RF2', emotion: 'alarm', blink: false, look: 'TURNER' },
      { f: 30, who: 'RF2', emotion: 'fear', blink: false, look: 'TURNER' },
      { f: 40, who: 'RF2', emotion: 'alarm', blink: false, look: 'TURNER' },
      { f: 0, who: 'RF1', emotion: 'fury', snap: true, look: [16, 3 + 2.8, 36] },
      { f: 18, who: 'RF1', emotion: 'alarm', blink: false, look: 'TURNER' },
      { f: 22, who: 'RF1', emotion: 'fear', blink: false, look: 'TURNER' },
      { f: 36, who: 'RF1', emotion: 'shout', blink: false, look: 'TURNER' },
    ];
  },
};







