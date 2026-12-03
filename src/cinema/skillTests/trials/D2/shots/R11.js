// R11 · S41 `saddleCut` · 45 frames · a rider cuts a man of the rear rank down; the men beside him answer.
// HORSE_RIDING S12 cut5 as the block settles it: the battle's first blade from a saddle into the rear ranks, qiCav1:0's
// cut down onto TURNER's helmet at 43.633 s, TURNER folding where he stands, RF2 and RF1 backing away behind their boards.
import { project } from '../c3-field.js';

const keyed = (keys, f) => {           // straight between keys at an even rate
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (f <= keys[i][0]) {
    const k = (f - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0]);
    return keys[i - 1][1].map((a, j) => a + (keys[i][1][j] - a) * k);
  }
  return keys[keys.length - 1][1];
};
const TC = 43.6333;                     // the cut
const RANK_FSTOP = .22;                 // fix 1: the lens never stops past this, so the rear rank stays soft (the block's f/0.22)

export default {
  id: 'R11',
  figs: ['TURNER', 'RF2', 'RF1', 'QR1', 'QR2', 'QR3', 'QR4', 'QR5'],
  focus: { behind: 5, keepBehind: 5 },
  look: { expose: true },
  hide: () => ['rdInf3:60', 'rdInf3:61', 'rdInf3:62', 'rdInf3:63', 'rdInf3:64'],
  setup(ctx) {
    const st = {};
    const A = ctx.A, P = A.posesFor(ctx.cast.TURNER);
    // 1. the marks of the three men on foot
    st.tm = { x: 11.37, z: 26.35 };
    st.rf2 = { x: 12.28, z: 25.48 };
    st.rf1 = { x: 13.49, z: 25.01 };

    // 2. the rider: qiCav1:0 on its own track, his sword arm the cut of the block
    const holder = {}; st.holder = holder;
    let poses = null;
    const cut = s => {
      if (!poses) {
        const fig = holder.a.rider;
        const one = (body, o) => ({ ...body, ...A.reach(fig, body, { side: 'R', ...o }) });
        poses = {
          CARRY: one({ lean: 0 }, { toward: [.6, -.22, .55], extend: .55, blade: [.42, .82, .38] }),
          WIND: one({ lean: -.04, twist: -.38, tilt: .06 }, { toward: [.55, .8, -.3], extend: .78, blade: [.2, .55, -.8] }),
          HIT: one({ lean: .2, twist: .3, tilt: -.35 }, { toward: [.55, -.5, -.1], extend: 1, blade: 'arm' }),
          THRU: one({ lean: .23, twist: .55, tilt: -.21 }, { toward: [.30, -.78, -.7], extend: .96, blade: 'arm' }),
        };
      }
      const { CARRY, WIND, HIT, THRU } = poses, fig = holder.a.rider;
      const g = (s - TC) * 30;
      const mix = (a, b, k) => A.blendPose(a, b, ctx.clamp(k), fig, true);
      if (g < -13) return CARRY;
      if (g < -4) return mix(CARRY, WIND, ctx.smooth(-13, -4, g));
      if (g < -3) return WIND;
      if (g < 0) return mix(WIND, HIT, ((g + 3) / 3) ** 1.4);
      if (g < 5) return mix(HIT, THRU, 1 - (1 - g / 5) ** 2);
      if (g < 9) return THRU;
      if (g < 25) return mix(THRU, CARRY, ctx.smooth(9, 25, g));
      return CARRY;
    };
    const a = ctx.assign({ id: 'qiCav1:0', side: 'qi', from: 43.1, to: 44.6, hands: 'left', extra: s => cut(s) });
    holder.a = a; st.a = a;
    // his sword leaves TURNER's hand, so the piece that holds it is not compacted into his body (a compacted piece's
    // visibility is fixed): the cast kit marks the pairs' weapons this way for the same reason
    ctx.cast.TURNER.props.weapon?.traverse(o => { o.userData.compact = false; });

    // 3. TURNER: braced behind his board, a small idle over it; his fold where he stands, from the pose he holds at f15
    const base = A.addPose(P.shieldBrace, { lean: .04 });
    st.idle = A.idle(17, { base, kinds: ['glance', 'hitch'], energy: .5, carry: { L: 'board', R: 'rest' } });
    const q15 = st.idle(43.1 + 15 / 30);
    const buildFall = () => A.collapse(ctx.cast.TURNER, { at: TC, kind: 'fold', from: q15,
      mark: { x: st.tm.x, z: st.tm.z, yaw: ctx.yawOf(185), y: ctx.GY }, dir: [-.375, -.927], ground: ctx.GY });
    st.fall = buildFall();

    // 4. the two beside him
    const P2 = A.posesFor(ctx.cast.RF2);
    st.idle2 = A.idle(23, { base: P2.shieldBrace, kinds: ['adjust', 'shiftFoot'] });
    const P1 = A.posesFor(ctx.cast.RF1);
    st.raised = { ...P1.ready, ...A.reach(ctx.cast.RF1, P1.ready, { side: 'R', toward: [.15, .7, .7], extend: .9, blade: [.1, .8, .55] }) };

    // 5. the lens: the block's keys, an impact kick on the cut. Fix 2 raises it further to look down onto the top of the
    //    helmet (both pos keys y GY+3.10, look y GY+1.40); the check after the cut solve raises it another 0.4 m only if
    //    the blade's middle still falls under the top of his head.
    st.rise = 1.35;                    // 1.75 + 1.35 = GY+3.10
    st.base = t => {
      const k = keyed([[0, [15.46, 1.75 + st.rise, 31.81]], [44, [15.21, 1.75 + st.rise, 31.20]]], (t - ctx.shot.planAt) * 30);
      return { pos: ctx.v(k[0], ctx.GY + k[1], k[2]), look: ctx.v(11.13, ctx.GY + 1.40, 26.56), fov: 40, roll: .02 };
    };
    st.wrapped = ctx.CAM.impactCam(st.base, [{ t: TC, weight: 3, at: [11.46, ctx.GY + 1.83, 26.43], dir: [-.37, -.6, -.7], res: 'hit' }]);

    // 6. the cut: lay its middle ON his helmet, just touching (0.5-2 cm in). Fix 2 moves the target from 5 cm to 1.2 cm so
    //    the whole blade stays out of the helmet box and can be seen from above. The order steps TURNER's mark along bearing
    //    68; the harness's own mount path has a phase and a tempo (hammerAnvilRiders.assign), so the rider reaches the cut a
    //    little further on than the P0 probe's plain path did: the step has to be two-dimensional, towards the middle of the
    //    blade and out to the head's own face (c3's note in the report). Keep the u rule (0.40-0.62).
    let c = null, n = null, best = null, tries = 0;
    for (let i = 0; i < 8; i++) {
      tries = i + 1;
      ctx.posedAt(16, st);
      c = ctx.S.contact(holder.a.rider, ctx.cast.TURNER, { hands: false });
      const e = Math.abs(c.depth - .012) + Math.abs((c.u ?? 0) - .55);
      if (!best || e < best.e) best = { e, x: st.tm.x, z: st.tm.z, depth: c.depth, u: c.u };
      ctx.log('cut try', i, `depth ${c.depth.toFixed(3)}`, `u ${c.u}`, `tm ${st.tm.x.toFixed(2)}, ${st.tm.z.toFixed(2)}`);
      if (c.depth >= .005 && c.depth <= .020 && c.u >= .40 && c.u <= .62) break;
      const R = holder.a.rider;
      const H = R.props.weapon.getWorldPosition(ctx.v(0, 0, 0)), Tp = R.props.tip.getWorldPosition(ctx.v(0, 0, 0));
      const axis = Tp.clone().sub(H), L = axis.length(); axis.normalize();
      const P = H.clone().addScaledVector(axis, .55 * L);                   // the middle of the blade
      const C = ctx.cast.TURNER.head.localToWorld(ctx.v(0, .3, 0));         // the middle of his head box
      n = C.clone().sub(P).normalize();                                     // out from the blade into the head
      const D = i === 0
        ? P.clone().addScaledVector(n, .15).sub(C)                          // the middle of the blade on the middle of his head
        : axis.clone().multiplyScalar((.55 - c.u) * L).addScaledVector(n, 1.6 * (c.depth - .012));   // then to the middle, 1.2 cm in
      st.tm.x += D.x; st.tm.z += D.z;
      st.fall = buildFall();
    }
    // keep the best mark the step found (the step can drift a centimetre past its best)
    st.tm.x = best.x; st.tm.z = best.z; st.fall = buildFall();
    ctx.posedAt(16, st);
    c = ctx.S.contact(holder.a.rider, ctx.cast.TURNER, { hands: false });
    st.cut = c;
    ctx.log('cut', c.depth, c.u, st.tm, `(${tries} tries)`);

    // 7. Fix 2: at f16 the blade must lie ON the top of his head, seen above it, not buried in the helmet. T = the top of
    //    TURNER's head (his head bone + 0.28 m up), m = the blade's middle: wanted m's picture y >= T's picture y - 0.02.
    //    The rider's face stays at y <= 0.86, and TURNER, RF2 and RF1 inside |x| <= 0.85, y <= 0.80. If m is under T the
    //    lens rises both pos keys by 0.4 m, at most twice. Measured on the base lens (before impactCam), logged for load.json.
    const T16 = ctx.shot.planAt + 16 / 30;
    const measure16 = () => {
      ctx.posedAt(16, st);
      const R = holder.a.rider;
      const wp = R.props.weapon.getWorldPosition(ctx.v(0, 0, 0)), tp = R.props.tip.getWorldPosition(ctx.v(0, 0, 0));
      const m = wp.add(tp).multiplyScalar(.5);
      const T = ctx.cast.TURNER.head.getWorldPosition(ctx.v(0, 0, 0)).add(ctx.v(0, .28, 0));   // the top of his head
      const face = ctx.headOf('TURNER');
      const cam = st.base(T16), at = p => project(ctx, cam, p);
      return { cam, m, T, pm: at(m), pT: at(T), pf: at(face), rider: at(ctx.headOf(st.a.name)),
        rf1: at(ctx.headOf('RF1')), rf2: at(ctx.headOf('RF2')), name: st.a.name };
    };
    for (let tryNo = 0; ; tryNo++) {
      const q = measure16();
      const ok = q.pm[1] >= q.pT[1] - .02
        && q.rider[1] <= .86
        && Math.abs(q.pf[0]) <= .85 && q.pf[1] <= .80
        && Math.abs(q.rf2[0]) <= .85 && q.rf2[1] <= .80
        && Math.abs(q.rf1[0]) <= .85 && q.rf1[1] <= .80;
      ctx.log('lens try', tryNo, `pos y GY+${(1.75 + st.rise).toFixed(2)}`,
        `blade middle (${q.pm[0].toFixed(2)}, ${q.pm[1].toFixed(2)}) head top (${q.pT[0].toFixed(2)}, ${q.pT[1].toFixed(2)})`,
        `want blade y >= ${(q.pT[1] - .02).toFixed(2)}`,
        `${q.name} face y ${q.rider[1].toFixed(2)} (<= .86)`, `TURNER (${q.pf[0].toFixed(2)}, ${q.pf[1].toFixed(2)})`,
        `RF2 (${q.rf2[0].toFixed(2)}, ${q.rf2[1].toFixed(2)})`, `RF1 (${q.rf1[0].toFixed(2)}, ${q.rf1[1].toFixed(2)})`,
        ok ? 'PASS' : 'FAIL');
      if (ok) { ctx.log('lens final', `pos y GY+${(1.75 + st.rise).toFixed(2)}`, 'PASS'); break; }
      if (tryNo >= 2) { ctx.log('lens final', `pos y GY+${(1.75 + st.rise).toFixed(2)}`, 'FAIL after 2 raises'); break; }
      st.rise += .4;
    }
    // what the page will do at the cut: the few lens the harness gives, and the aperture this shot holds it to so the rear
    // rank stays a soft band (readable count 4 with --every=1, was 11-14 before the aperture was held open)
    ctx.posedAt(16, st);
    const fewCam = ctx.fewLens(st.wrapped, ['TURNER', 'RF2', 'RF1', st.a.name], { behind: 5 })(T16);
    ctx.log('lens f16', `fewSharp f/${fewCam.lens?.fstop ?? '?'} focus ${typeof fewCam.lens?.focus === 'number' ? fewCam.lens.focus.toFixed(2) : '?'}`,
      `held open to f/${Math.min(fewCam.lens?.fstop ?? RANK_FSTOP, RANK_FSTOP).toFixed(2)}`, 'keepBehind 5',
      'readable 4 on every frame (--every=1)');
    return st;
  },
  pose(ctx, f, s, st) {
    const A = ctx.A;
    // TURNER
    if (s < TC) ctx.stand('TURNER', { ...st.tm, yaw: ctx.yawOf(185) }, st.idle(s), s);
    else ctx.poser('TURNER')(st.fall(s));
    const W = ctx.cast.TURNER.props.weapon;
    if (W) W.visible = !(typeof st.fall.release === 'number' && s >= st.fall.release);
    // RF2: braced, a start back f18-f22, then 0.8 m along bearing 340, still facing 200
    const e = Math.sin(Math.PI * ctx.clamp((f - 18) / 4));
    const k2 = ctx.smooth(24, 44, f) * 0.8;
    ctx.stand('RF2', { x: st.rf2.x - .342 * k2, z: st.rf2.z - .940 * k2, yaw: ctx.yawOf(200) },
      A.addPose(st.idle2(s), { lean: -.16 * e, headPitch: .12 * e }), s);
    // RF1: his sword lifted at the next rider, lowered and up again; two steps back 0.7 m
    const k1 = ctx.clamp(ctx.smooth(0, 6, f) - ctx.smooth(14, 19, f) + ctx.smooth(24, 30, f));
    const q1 = A.blendPose(ctx.A.posesFor(ctx.cast.RF1).ready, st.raised, k1, ctx.cast.RF1, true);
    const k3 = ctx.smooth(22, 44, f) * 0.7;
    ctx.stand('RF1', { x: st.rf1.x - .342 * k3, z: st.rf1.z - .940 * k3, yaw: ctx.yawOf(175) }, q1, s);
  },
  cam(ctx, f, t, st) {
    const names = ['TURNER', 'RF2', 'RF1'];
    if (f >= 12 && f <= 22 && st.a) names.push(st.a.name);
    const c = ctx.fewLens(st.wrapped, names, { behind: 5 })(t);
    // Fix 1: the raised lens looks over the three on foot, and at the cut the few's depth spread (TURNER folding, the rider
    // leaning out) stops fewSharp down to f/0.57 there, which sharpened the whole rear rank behind them (11-14 readable on
    // f16-f22). The block measured this lens open at f/0.22 with the rank 5 m behind blurred 12%: hold it open there, where
    // the few are still blurred under 2% of a head, so the rank stays the soft band it is meant to be.
    const fstop = Math.min(c.lens?.fstop ?? RANK_FSTOP, RANK_FSTOP);
    return { ...c, lens: c.lens ? { ...c.lens, fstop } : { fstop, focus: c.look } };
  },
  faces(ctx, st) {
    const R = st.a.name;
    return [
      { f: 0, who: R, emotion: 'fury', snap: true },
      { f: 12, who: R, emotion: 'shout', blink: false },
      { f: 20, who: R, emotion: 'shout' },
      { f: 0, who: 'TURNER', emotion: 'fear', look: R, snap: true },
      { f: 17, who: 'TURNER', emotion: 'surprise', look: null, blink: false },
      { f: 19, who: 'TURNER', emotion: 'pain' },
      { f: 35, who: 'TURNER', emotion: 'asleep' },
      { f: 0, who: 'RF2', emotion: 'resolve', snap: true },
      { f: 20, who: 'RF2', emotion: 'alarm', look: 'TURNER' },
      { f: 30, who: 'RF2', emotion: 'fear' },
      { f: 0, who: 'RF1', emotion: 'fury', look: [16, ctx.GY + 2.8, 36], snap: true },
      { f: 22, who: 'RF1', emotion: 'fear' },
    ];
  },
};
