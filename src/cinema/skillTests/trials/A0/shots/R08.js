// R08 · S29 `f1a` · a diagonal on an upright blade (BENCH_ANNOTATED.md R08; the sword-fight test's act II, clashA).
import { makeDuel } from '../duel.js';
const OFF = 28.2333;
export default {
  id: 'R08', figs: ['D1q', 'D1r'], focus: { behind: 4 },
  setup(ctx) { return { D: makeDuel(ctx, { q: 'D1q', r: 'D1r', X0: -.76, Z0: 46.9, th: .17628, warm: { scene: 'duel', from: ctx.shot.planAt - 28.2333, to: ctx.shot.planEnd - 28.2333 } }) }; },
  hide() { return ['qiSkirm:1', 'rdSkirm:3']; },
  cam(ctx, f, t, st) { return st.D.lens(st.D.MV.cams.clashA, t - OFF); },
  pose(ctx, f, s, st) {
    const MV = st.D.MV; MV.direct.duel(MV.warp.film(s - OFF));
    if (ctx.cast.D1q.props.shield) ctx.cast.D1q.props.shield.visible = false;
  },
  faces: [
    { f: 0, who: 'D1q', emotion: 'fury', snap: true, look: 'D1r', blink: false },
    { f: 0, who: 'D1r', emotion: 'fury', snap: true, look: 'D1q' }, { f: 8, who: 'D1r', emotion: 'shout', blink: false },
  ],
};
