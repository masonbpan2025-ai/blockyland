// R08 · S29 f1a · a diagonal on an upright blade (BENCH_ANNOTATED R08): act II of the closed sword-fight test, on the field.
import { duel } from '../duel.js';
export default {
  id: 'R08', figs: ['D1q', 'D1r'], focus: { behind: 4 }, look: { expose: true },
  hide: () => ['qiSkirm:1', 'rdSkirm:3'],
  setup(ctx) {
    return { D: duel(ctx, { q: 'D1q', r: 'D1r', ox: -0.76, oz: 46.9, th: 0.17628, offset: 28.2333 }) };
  },
  cam(ctx, f, t, st) { return st.D.cam('clashA', t); },
  pose(ctx, f, s, st) {
    ctx.cast.D1q.props.shield.visible = false;
    st.D.MV.direct.duel(st.D.clock(s));
    ctx.cast.D1q.props.shield.visible = false;
  },
  faces: [
    { f: 0, who: 'D1q', emotion: 'fury', snap: true, look: 'D1r', blink: false },
    { f: 0, who: 'D1r', emotion: 'fury', snap: true, look: 'D1q' }, { f: 8, who: 'D1r', emotion: 'shout', blink: false },
  ],
};
