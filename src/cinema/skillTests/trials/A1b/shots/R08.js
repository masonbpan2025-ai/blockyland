// R08 · S29 `f1a` · plan 34.50-35.03 s · 16 frames · a diagonal on an upright blade (BENCH_ANNOTATED.md R08, v2).
// (v2: the sparks at the blades' meeting are the harness's.)
import { makeDuel } from '../duel.js';

const OFF = 28.2333, BLOW_F = 12;

export default {
  id: 'R08', figs: ['D1q', 'D1r'], focus: { behind: 4 },
  hide() { return ['qiSkirm:1', 'rdSkirm:3']; },
  setup(ctx) {
    const D = makeDuel(ctx, { q: 'D1q', r: 'D1r', X: -.76, Z: 46.9, th: .17628, off: OFF });
    const st = { D };
    ctx.posedAt(BLOW_F, st);
    try { const c = ctx.S.contact(ctx.cast.D1r, ctx.cast.D1q, { on: 'blade' }); ctx.log('blades on f12', { depth: +(c?.depth ?? NaN).toFixed(3), along: c?.along }); } catch (e) { ctx.log('contact failed', e.message); }
    return st;
  },
  cam(ctx, f, t, st) { const c = st.D.camOf('clashA')(t); c.fov *= 1.12; c.look.y += .5; return c; },   // (v2: the raised tip inside the picture)
  pose(ctx, f, s, st) {
    st.D.MV.direct.duel(st.D.film(s));
    if (ctx.cast.D1q.props.shield) ctx.cast.D1q.props.shield.visible = false;
  },
  faces: [
    { f: 0, who: 'D1q', emotion: 'fury', snap: true, look: 'D1r', blink: false },
    { f: 0, who: 'D1r', emotion: 'fury', snap: true, look: 'D1q' },
    { f: 8, who: 'D1r', emotion: 'shout', blink: false },
  ],
};
