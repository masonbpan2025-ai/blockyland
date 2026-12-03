// R11 · plan `saddleCut` · 45 frames · a rider cuts a man of the rear rank down; the men beside him (BENCH_ANNOTATED.md, R11).
import { SS, dirOf, keyedCam, cutArm } from '../crew3-kit.js';

const TC11 = 43.6333;                      // the cut: f16
// gate G3: the look back down from 1.5 (cycle 3) toward cycle 2's 0.9; at 0.9 the rider's head top was 0.81 on f16 (impactCam's
// punch-in), over the gate's 0.78; one step up, 1.0, puts it at 0.77 and every frame f12-f22 under 0.78
const LOOK_Y = 1.0;
const ROWS = [
  [0, 15.46, 2.6, 31.81, 11.13, LOOK_Y, 26.56],
  [44, 15.21, 2.6, 31.20, 11.13, LOOK_Y, 26.56],
];
const CUT = {
  hit: { body: { lean: .2, twist: .3, tilt: -.35 }, toward: [.55, -.5, -.1], extend: 1, blade: 'arm' },
  // a lower wind-up than the kit's, so the raised blade stays inside the frame
  wind: { body: { lean: -.04, twist: -.38, tilt: .06 }, toward: [.6, .55, -.4], extend: .78, blade: [.3, .4, -.85] },
  thru: { body: { lean: .23, twist: .55, tilt: -.21 }, toward: [.3, -.78, -.7], extend: .96, blade: 'arm' },
};
const TURNER_MARK = { x: 11.37, z: 26.35, yaw: 185 };
const RF2_MARK = { x: 12.28, z: 25.48, yaw: 200 };
const RF1_MARK = { x: 13.49, z: 25.01, yaw: 175 };

/** TURNER's mark, moved along the rider's right (bearing 68) by dm: the contact fit. */
const markAt = (ctx, dm) => { const [x, z] = dirOf(68); return { x: TURNER_MARK.x + x * dm, z: TURNER_MARK.z + z * dm, yaw: ctx.yawOf(TURNER_MARK.yaw) }; };

/** TURNER's collapse: he folds where he stands, along the rider's way. */
function turnerFall(ctx, st, dm) {
  const P = ctx.A.posesFor(ctx.cast.TURNER);
  const braceQ = { ...P.shieldBrace, lean: .04 };
  const mark = markAt(ctx, dm);
  return { mark, braceQ, fn: ctx.A.collapse(ctx.cast.TURNER, { at: TC11, kind: 'fold', from: braceQ, mark: { ...mark, y: ctx.GY }, dir: [-.375, -.927], ground: ctx.GY }) };
}

/**
 * SETUP: the cut's frame (f16) as the shot's own lens sees it (its pos, look, fov and roll; the harness's projection):
 * the blade's middle against the top of TURNER's helmet in the picture (the middle must be level with the top or above
 * it: seen on the helmet, not behind it); eleven points from the hilt to the tip, each tested with a ray from the lens
 * against TURNER (# hidden by him, - seen); and the angle between his head's forward and the way to the lens, as posed
 * and with the face script's turn (half way to his f8 look). Logged; returns { face } (the larger of the two angles).
 */
function seenAtCut(ctx, st) {
  const T3 = ctx.T, f = 16, t = ctx.shot.planAt + f / 30;
  ctx.posedAt(f, st);
  const c = { fov: 40, roll: 0, ...st.impact(t) }, ax = ctx.SH.camAxes(c), scr = p => ctx.SH.toScreen(c, p, 16 / 9, ax);
  const R = st.a.rider.props, hilt = R.weapon.getWorldPosition(ctx.v(0, 0, 0)), tip = R.tip.getWorldPosition(ctx.v(0, 0, 0)), mid = hilt.clone().lerp(tip, .5);
  const face = ctx.headOf('TURNER'), top = face.clone().add(ctx.v(0, .25, 0));
  const qm = scr(mid), qt = scr(top), qf = scr(face), qh = scr(hilt), qp = scr(tip);
  const TURNER = ctx.cast.TURNER; TURNER.updateMatrixWorld(true);
  const rc = new T3.Raycaster(); let marks = '';
  for (let i = 0; i <= 10; i++) {
    const p = hilt.clone().lerp(tip, i / 10), d = p.clone().sub(c.pos), L = d.length(); rc.set(c.pos, d.normalize()); rc.near = 0; rc.far = L + 1;
    const hit = rc.intersectObject(TURNER, true).find(h => h.object.visible !== false && h.distance < L - .012);
    marks += hit ? '#' : '-';
  }
  const q = TURNER.head.getWorldQuaternion(new T3.Quaternion()), fwd = ctx.v(0, 0, -1).applyQuaternion(q).normalize();
  const toLens = c.pos.clone().sub(face).normalize(), toLook = ctx.v(...st.turnerLook).sub(face).normalize();
  const deg = r => r * 180 / Math.PI, posed = deg(fwd.angleTo(toLens)), turned = deg(fwd.clone().lerp(toLook, .5).normalize().angleTo(toLens));
  const flat = v3 => ctx.v(v3.x, 0, v3.z).normalize(), yawOff = deg(flat(fwd).angleTo(flat(toLens)));
  ctx.log(`R11 f16 seen: blade hilt (${qh.x.toFixed(2)}, ${qh.y.toFixed(2)}) middle (${qm.x.toFixed(2)}, ${qm.y.toFixed(2)}) tip (${qp.x.toFixed(2)}, ${qp.y.toFixed(2)}); helmet top (${qt.x.toFixed(2)}, ${qt.y.toFixed(2)}), face (${qf.x.toFixed(2)}, ${qf.y.toFixed(2)}); middle ${qm.y >= qt.y - .005 ? 'level with or above' : 'BELOW'} the helmet top by ${(qm.y - qt.y).toFixed(3)}`);
  ctx.log(`R11 f16 blade hilt->tip against TURNER from the lens: ${marks} (- seen, # behind him); his face from the lens: ${posed.toFixed(0)} deg as posed (${yawOff.toFixed(0)} deg in yaw), ${turned.toFixed(0)} deg with the face script's half turn to his f8 look [${st.turnerLook.map(x => x.toFixed(2)).join(', ')}]`);
  return { face: Math.max(posed, turned), mid: qm, top: qt, marks };
}

export default {
  id: 'R11',
  figs: ['TURNER', 'RF2', 'RF1', 'QR1', 'QR2', 'QR3', 'QR4', 'QR5'],
  focus: { behind: 5, keepBehind: 16 },
  look: { expose: true },
  hide() { return ['rdInf3:60', 'rdInf3:61', 'rdInf3:62', 'rdInf3:63', 'rdInf3:64']; },
  setup(ctx) {
    const st = { dm: 0 };
    const cut = { f: () => null };
    st.a = ctx.assign({ id: 'qiCav1:0', side: 'qi', from: 43.1, to: 44.6, hands: 'left', extra: s => cut.f(s) });
    cut.f = cutArm(ctx, st.a.rider, TC11, CUT);
    const P2 = ctx.A.posesFor(ctx.cast.RF2), P1 = ctx.A.posesFor(ctx.cast.RF1);
    st.P2brace = P2.shieldBrace; st.P1ready = P1.ready;
    st.LIFT = { ...P1.ready, ...ctx.A.reach(ctx.cast.RF1, P1.ready, { side: 'R', toward: [.15, .7, .7], extend: .9, blade: [.1, .8, .55] }) };
    // the cut's contact fit: TURNER's mark moved along bearing 68 until the blade meets his helmet 3-7 cm deep (BENCH: R11)
    // (the depth grows as he moves along bearing 68, about 0.35 m of depth per metre first; then a secant)
    let prev = null;
    for (let it = 0; it < 6; it++) {
      const T = turnerFall(ctx, st, st.dm); st.T = T;
      ctx.posedAt(16, st);
      const c = ctx.S.contact(st.a.rider, ctx.cast.TURNER, { hands: false });
      ctx.log(`R11 contact ${it}: dm ${st.dm.toFixed(3)} depth ${c.depth.toFixed(4)} along ${c.along}`);
      if (c.depth >= .03 && c.depth <= .07 && c.along >= .4 && c.along <= .62) break;
      const slope = prev && Math.abs(st.dm - prev.dm) > 1e-6 ? (c.depth - prev.depth) / (st.dm - prev.dm) : .35;
      prev = { dm: st.dm, depth: c.depth };
      st.dm += (.05 - c.depth) / (slope > .05 ? slope : .35);
    }
    st.T = turnerFall(ctx, st, st.dm);
    ctx.log(`R11 TURNER mark moved ${st.dm.toFixed(3)} m along bearing 68`);
    st.impact = ctx.CAM.impactCam(t => ({ ...keyedCam(ctx, ROWS)((t - ctx.shot.planAt) * 30), fov: 52, roll: .02 }), [{ t: TC11, weight: 3, at: [11.46, ctx.GY + 1.83, 26.43], dir: [-.37, -.6, -.7], res: 'hit' }]);
    st.cut = cut;
    st.turnerLook = [11.55, ctx.GY + 2.6, 28.6];
    // gate G3 (R11 3): what the lens sees at the cut. If his face is turned past three-quarter (45 degrees) from the lens,
    // his f8 look goes to the gate's point between the rider's blade and the lens, and the check is made again.
    // (The gate's limit is 75 degrees, measured here without the face script. With these same beats and this same lens
    // position, cycle 3's frame t013133 showed the side and back of his head while this measure gave 42-51 degrees, so the
    // margin the probe can see is not enough: three-quarter, the gate's "at worst", is the limit used.)
    const seen = seenAtCut(ctx, st);
    if (seen.face > 45) { st.turnerLook = [12.6, ctx.GY + 2.4, 28.4]; seenAtCut(ctx, st); }
    return st;
  },
  cam(ctx, f, t, st) {
    const names = ['TURNER', 'RF2', 'RF1'];
    if (f >= 12 && f <= 22) names.push(st.a.name);
    return ctx.fewLens(st.impact, names, { behind: 5 })(t);
  },
  pose(ctx, f, s, st) {
    // TURNER: braced behind his board, then folds where he stands (the collapse), his sword out of his hand from its release
    const T = st.T, q = T.fn(s);
    ctx.poser('TURNER')({ yaw: T.mark.yaw, ...q });
    ctx.cast.TURNER.props.weapon.visible = s < (T.fn.release ?? Infinity);
    // RF2: braced beside him; a start back at f18-22; backs away 0.8 m along bearing 340 from f24
    const k = f >= 18 && f <= 22 ? Math.sin(Math.PI * (f - 18) / 4) : 0;
    const b2 = st.P2brace;
    const [bx, bz] = dirOf(340), away2 = .8 * SS(24, 44, f);
    ctx.stand('RF2', { x: RF2_MARK.x + bx * away2, z: RF2_MARK.z + bz * away2, yaw: ctx.yawOf(RF2_MARK.yaw) },
      { ...b2, lean: b2.lean + (-.16 - b2.lean) * k, headPitch: (b2.headPitch ?? 0) + (.12 - (b2.headPitch ?? 0)) * k }, s);
    // RF1: lifts his sword at the next rider (f0-6), lowers it (f14-19), sword up again from f22; two steps back from f22
    const lift = Math.min(1, SS(0, 6, f) * (1 - SS(14, 19, f)) + SS(22, 26, f));
    const [ax, az] = dirOf(340), away1 = .7 * SS(22, 44, f);
    ctx.stand('RF1', { x: RF1_MARK.x + ax * away1, z: RF1_MARK.z + az * away1, yaw: ctx.yawOf(RF1_MARK.yaw) },
      ctx.A.blendPose(st.P1ready, st.LIFT, lift, ctx.cast.RF1, true), s);
  },
  faces(ctx, st) {
    const rider = st.a.name;
    return [
      { f: 0, who: rider, emotion: 'fury', snap: true },
      { f: 12, who: rider, emotion: 'shout', blink: false },
      { f: 20, who: rider, emotion: 'shout', blink: true },
      { f: 0, who: 'TURNER', emotion: 'fear', snap: true, look: rider },
      { f: 8, who: 'TURNER', emotion: 'fear', look: st.turnerLook ?? [11.55, ctx.GY + 2.6, 28.6], blink: false },
      { f: 17, who: 'TURNER', emotion: 'surprise', look: null, blink: false },
      { f: 19, who: 'TURNER', emotion: 'pain', blink: true },
      { f: 35, who: 'TURNER', emotion: 'asleep' },
      { f: 0, who: 'RF2', emotion: 'resolve', snap: true },
      { f: 20, who: 'RF2', emotion: 'alarm', look: 'TURNER' },
      { f: 30, who: 'RF2', emotion: 'fear' },
      { f: 0, who: 'RF1', emotion: 'fury', snap: true, look: [16, ctx.GY + 2.8, 36] },
      { f: 22, who: 'RF1', emotion: 'fear' },
    ];
  },
};
