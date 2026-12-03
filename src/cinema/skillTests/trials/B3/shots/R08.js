// R08 · S29 `f1a` · plan 34.50-35.03 s · 16 frames · a diagonal on an upright blade (BENCH_ANNOTATED.md, R08).
// The closed sword-fight test's act II (createMoves) played for D1q (Balin, no board) and D1r, placed on this field.
import { setupPair, framePair, fieldCam } from '../crew2-pair.js';
import { closestOnSegments, createSparks } from '../sparks.js';

const CFG = { q: 'D1q', r: 'D1r', th: 0.17628, ox: -0.76, oz: 46.9, off: 28.2333, scene: 'duel', board: false };
const CLASH_F = 12;                                       // the raider's diagonal on Balin's upright parry (plan 34.900 s)

/** A fighter's blade as a segment: hilt (props.weapon) to tip (props.tip), world. */
const bladeOf = (ctx, name) => { const p = ctx.cast[name].props; return [p.weapon.getWorldPosition(ctx.v(0, 0, 0)), p.tip.getWorldPosition(ctx.v(0, 0, 0))]; };

export default {
  id: 'R08',
  figs: ['D1q', 'D1r'],
  focus: { behind: 4 },
  hide: () => ['qiSkirm:1', 'rdSkirm:3'],
  setup(ctx) {
    const st = setupPair(ctx, CFG);
    // where the blades cross on the clash's frame, from the blades themselves (gate G3: the test's b.point lay behind them here)
    const s0 = ctx.shot.planAt + CLASH_F / 30;
    ctx.posedAt(CLASH_F, st);
    const [qh, qt] = bladeOf(ctx, 'D1q'), [rh, rt] = bladeOf(ctx, 'D1r');
    const X = closestOnSegments(qh, qt, rh, rt), P = X.pa.clone().add(X.pb).multiplyScalar(.5);
    const camPos = fieldCam(ctx, st, st.MV.cams.clashA(s0 - CFG.off)).pos, toCam = camPos.clone().sub(P).normalize();
    const dq = qt.clone().sub(qh).normalize(), dr = rt.clone().sub(rh).normalize();
    // the bisector of the two blades, turned up (the model frame, sword-fight test 6.767 s: the sparks spray up and out round
    // the crossing, then fall); the lens bias (0.4 toward the lens) is added to each spark's way in createSparks
    const axis = dq.clone().add(dr); if (axis.lengthSq() < 1e-6) axis.set(0, 1, 0); axis.normalize(); if (axis.y < 0) axis.negate();
    ctx.log(`R08 crossing f${CLASH_F}: gap ${(X.gap * 100).toFixed(1)} cm, at ${X.u.toFixed(2)} of Balin's blade and ${X.w.toFixed(2)} of the raider's; P (${P.x.toFixed(2)}, ${(P.y - ctx.GY).toFixed(2)} above the snow, ${P.z.toFixed(2)}), ${camPos.distanceTo(P).toFixed(2)} m from the lens; axis (${axis.x.toFixed(2)}, ${axis.y.toFixed(2)}, ${axis.z.toFixed(2)})`);
    // the test's own blow point, for the record (the dust burst that sat there is gone)
    const b = st.MV.blows.reduce((a, c) => (Math.abs(c.at + CFG.off - s0) < Math.abs(a.at + CFG.off - s0) ? c : a));
    const [bx, bz] = st.toField(b.point[0], b.point[2]);
    ctx.log(`R08 the test's blow point on this field: (${bx.toFixed(2)}, ${(b.point[1] - ctx.GY).toFixed(2)}, ${bz.toFixed(2)}), ${Math.hypot(bx - P.x, b.point[1] - P.y, bz - P.z).toFixed(2)} m from the crossing`);
    st.fx = createSparks(ctx.scene, { at: P, s0, axis, toward: toCam, n: 18, seed: 34 });
    // the check the probe cannot draw: where the flash and the sparks land in the picture on f12-f15, and how soft the
    // harness's two-shot lens (fewSharp on the two heads, behind 4) leaves them
    for (const f of [CLASH_F, CLASH_F + 1, CLASH_F + 2, CLASH_F + 3, CLASH_F + 5]) {
      const t = ctx.shot.planAt + f / 30; ctx.posedAt(f, st);
      const c0 = fieldCam(ctx, st, st.MV.cams.clashA(t - CFG.off)), c = ctx.CS.fewSharp({ fov: 40, roll: 0, ...c0 }, ['D1q', 'D1r'].map(n => ctx.headOf(n)), { behind: 4, soft: .9, share: .18, min: .25 });
      const ax = ctx.SH.camAxes(c), on = st.fx.sparks.filter(p => p.m.visible), pf = ctx.SH.toScreen(c, P, 16 / 9, ax);
      const qs = on.map(p => ctx.SH.toScreen(c, p.m.position, 16 / 9, ax)), blur = z => ctx.CS.blurAt(c.fov, c.lens.fstop, c.lens.focus, z);
      const xs = qs.map(q => q.x), ys = qs.map(q => q.y), zs = qs.map(q => q.z);
      ctx.log(`R08 f${f}: flash ${st.fx.flash.visible ? 'on' : 'off'} at (${pf.x.toFixed(2)}, ${pf.y.toFixed(2)}) ${pf.z.toFixed(2)} m, blur ${blur(pf.z).toFixed(2)} px (f/${c.lens.fstop} @${c.lens.focus.toFixed(2)}); ${on.length} sparks` +
        (on.length ? ` x ${Math.min(...xs).toFixed(2)}..${Math.max(...xs).toFixed(2)} y ${Math.min(...ys).toFixed(2)}..${Math.max(...ys).toFixed(2)} depth ${Math.min(...zs).toFixed(2)}..${Math.max(...zs).toFixed(2)} m, blur up to ${Math.max(...zs.map(blur)).toFixed(2)} px` : ''));
    }
    return st;
  },
  cam(ctx, f, t, st) { return fieldCam(ctx, st, st.MV.cams.clashA(t - CFG.off)); },
  pose(ctx, f, s, st) { framePair(ctx, st, s); st.fx?.update(s); },
  faces: [
    { f: 0, who: 'D1q', emotion: 'fury', look: 'D1r', snap: true, blink: false },
    { f: 0, who: 'D1r', emotion: 'fury', look: 'D1q', snap: true, blink: false },
    { f: 8, who: 'D1r', emotion: 'shout', look: 'D1q', blink: false },
  ],
};
