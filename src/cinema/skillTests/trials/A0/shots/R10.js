// R10 · S37 + S38 `f3b`, `f3c` · the cut across his chest; slow: he goes down where he stands (BENCH_ANNOTATED.md R10).
import { makeDuel } from '../duel.js';
import { dropProp } from '../util.js';
const OFF = 17.0333, TH = 1.04370;
export default {
  id: 'R10', figs: ['D3q', 'D3r'], focus: { behind: 4 },
  setup(ctx) {
    const st = { D: makeDuel(ctx, { q: 'D3q', r: 'D3r', X0: 4.72, Z0: 42.46, th: TH, act5Step: true, warm: { scene: 'down', from: ctx.shot.planAt - OFF, to: ctx.shot.planEnd - OFF } }) };
    // his sword leaves his hand (the test's own drop), at s = d.at + OFF
    const d = st.D.MV.drops?.[0], w = ctx.cast.D3r.props.weapon;
    if (d && w) {
      const sAt = d.at + OFF, sl = ctx.shot.slow, a = sl?.at ?? ctx.shot.planAt, L = (sl?.frames ?? 0) / 30, r = sl?.rate ?? 1;
      const f0 = (a - ctx.shot.planAt) * 30, fAt = sAt < a ? (sAt - ctx.shot.planAt) * 30 : sAt < a + L * r ? f0 + (sAt - a) / r * 30 : f0 + (sl?.frames ?? 0) + (sAt - a - L * r) * 30;
      st.drop = dropProp(ctx, st, w, fAt, sAt, st.D.dir(d.dir), .45);
      ctx.log(`drop at s ${sAt.toFixed(3)} frame ${fAt.toFixed(2)}`);
    }
    return st;
  },
  hide() { return ['qiSkirm:3', 'rdSkirm:1']; },
  cam(ctx, f, t, st) { const MV = st.D.MV; return st.D.lens(f < 8 ? MV.cams.cut5 : MV.cams.slow5, t - OFF); },
  pose(ctx, f, s, st) {
    const MV = st.D.MV; MV.direct.down(MV.warp.film(s - OFF));
    if (ctx.cast.D3q.props.shield) ctx.cast.D3q.props.shield.visible = false;
    if (st.drop) st.drop(s);
  },
  faces: [
    { f: 0, who: 'D3q', emotion: 'alarm', snap: true, look: 'D3r' }, { f: 3, who: 'D3q', emotion: 'shout', blink: false }, { f: 20, who: 'D3q', emotion: 'fury' },
    { f: 0, who: 'D3r', emotion: 'fury', snap: true, look: 'D3q' }, { f: 7, who: 'D3r', emotion: 'surprise', look: null, blink: false },
    { f: 27, who: 'D3r', emotion: 'pain', blink: false }, { f: 34, who: 'D3r', emotion: 'asleep' },
  ],
};
