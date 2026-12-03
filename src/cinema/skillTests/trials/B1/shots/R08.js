// R08 · plan `f1a` · 16 frames · a diagonal on an upright blade (BENCH_ANNOTATED.md R08; model: SWORD_FIGHT S3 clashA).
// The closed sword test's act II, moved to the field by duel.js. Clock: the test's time = s - OFF.
import { makeDuel } from '../duel.js';

const OFF = 28.2333;

export default {
  id: 'R08',
  figs: ['D1q', 'D1r'],
  focus: { behind: 4 },
  setup(ctx) {
    const D = makeDuel(ctx, { q: 'D1q', r: 'D1r', x0: -0.76, z0: 46.9, th: 0.17628, off: OFF });
    const c0 = D.camOf(D.MV.cams.clashA, ctx.shot.planAt - OFF);
    const r3 = v => [v.x, v.y, v.z].map(a => +a.toFixed(2));
    ctx.log('lens at planAt pos', r3(c0.pos), 'look', r3(c0.look), 'fov', c0.fov);
    return { D };
  },
  hide: () => ['qiSkirm:1', 'rdSkirm:3'],
  cam(ctx, f, t, st) { return st.D.camOf(st.D.MV.cams.clashA, t - OFF); },
  pose(ctx, f, s, st) {
    st.D.MV.direct.duel(st.D.MV.warp.film(s - OFF));
    ctx.cast.D1q.props.shield.visible = false;
  },
  faces: [
    { f: 0, who: 'D1q', emotion: 'fury', look: 'D1r', snap: true, blink: false },
    { f: 0, who: 'D1r', emotion: 'fury', look: 'D1q', snap: true },
    { f: 8, who: 'D1r', emotion: 'shout', blink: false },
  ],
};
