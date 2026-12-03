// R08 · S29 `f1a` · a diagonal on an upright blade (BENCH_ANNOTATED.md R08): the closed sword-fight test's act II on the field.
import { swordSetup } from '../sword.js';
const OFF = 28.2333;
export default {
  id: 'R08', figs: ['D1q', 'D1r'], focus: { behind: 4 },
  hide: () => ['qiSkirm:1', 'rdSkirm:3'],
  setup(ctx) { return swordSetup(ctx, { q: 'D1q', r: 'D1r', X0: -.76, Z0: 46.9, th: .17628 }); },
  cam(ctx, f, t, st) { return st.cam('clashA', t - OFF); },
  pose(ctx, f, s, st) {
    ctx.cast.D1q.props.shield.visible = false;
    st.MV.direct.duel(st.MV.warp.film(s - OFF));
  },
  faces: [
    { f: 0, who: 'D1q', emotion: 'fury', snap: true, look: 'D1r', blink: false },
    { f: 0, who: 'D1r', emotion: 'fury', snap: true, look: 'D1q' },
    { f: 8, who: 'D1r', emotion: 'shout', blink: false },
  ],
};
