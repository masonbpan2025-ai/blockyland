// R08 · S29 `f1a` · 16 frames · a diagonal on an upright blade.
// The closed sword-fight test's act II (SWORD_FIGHT S3 clashA) by its own moves, moved onto the field (c3-field.js):
// the raider's diagonal on Balin's upright parry at 34.900 s, edges meeting mid-blade, no board on Balin's arm.
import { fieldMoves } from '../c3-field.js';

const T0 = 28.2333;   // the test's time = the battle's s - T0

export default {
  id: 'R08',
  figs: ['D1q', 'D1r'],
  focus: { behind: 4 },
  hide: () => ['qiSkirm:1', 'rdSkirm:3'],
  setup(ctx) {
    const st = {};
    st.mv = fieldMoves(ctx, { q: 'D1q', r: 'D1r', X0: -0.76, Z0: 46.9, th: 0.17628 });
    // the block's measured keys: the lens on the pair at the cut (the harness gives the few's own)
    const c0 = st.mv.camOf(st.mv.MV.cams.clashA(34.5 - T0));
    ctx.log('clashA f0', `pos ${c0.pos.x.toFixed(2)}, ${(c0.pos.y - ctx.GY).toFixed(2)}, ${c0.pos.z.toFixed(2)}`,
      `look ${c0.look.x.toFixed(2)}, ${(c0.look.y - ctx.GY).toFixed(2)}, ${c0.look.z.toFixed(2)}`, `fov ${c0.fov.toFixed(1)}`);
    const c15 = st.mv.camOf(st.mv.MV.cams.clashA(35.0 - T0));
    ctx.log('clashA f15', `pos ${c15.pos.x.toFixed(2)}, ${(c15.pos.y - ctx.GY).toFixed(2)}, ${c15.pos.z.toFixed(2)}`, `fov ${c15.fov.toFixed(1)}`);
    ctx.log('cut at plan', st.mv.MV.blows[0].at + T0, '= f', ((st.mv.MV.blows[0].at + T0 - 34.5) * 30).toFixed(1));
    return st;
  },
  pose(ctx, f, s, st) {
    ctx.cast.D1q.props.shield.visible = false;
    st.mv.MV.direct.duel(st.mv.MV.warp.film(s - T0));
  },
  cam(ctx, f, t, st) { return st.mv.camOf(st.mv.MV.cams.clashA(t - T0)); },
  faces: [
    { f: 0, who: 'D1q', emotion: 'fury', look: 'D1r', snap: true, blink: false },
    { f: 0, who: 'D1r', emotion: 'fury', look: 'D1q', snap: true },
    { f: 8, who: 'D1r', emotion: 'shout', blink: false },
  ],
};
