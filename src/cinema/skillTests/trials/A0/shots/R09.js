// R09 · S31 `f2a` · his cut laid across the board (BENCH_ANNOTATED.md R09; the sword-fight test's act III, block).
import { makeDuel } from '../duel.js';
import { line } from '../util.js';
const OFF = 24.3;
const ROT = -20 * Math.PI / 180;   // the plan's lens turned about the board's middle (heads apart)
export default {
  id: 'R09', figs: ['D2q', 'D2r'], focus: { behind: 4 },
  setup(ctx) {
    const st = { D: makeDuel(ctx, { q: 'D2q', r: 'D2r', X0: 10.06, Z0: 40.04, th: -.031416, warm: { scene: 'shield', from: ctx.shot.planAt - 24.3, to: ctx.shot.planEnd - 24.3 } }) };
    const C = [9.68, 39.92], turn = c => { const r = p => { const dx = p.x - C[0], dz = p.z - C[1], co = Math.cos(ROT), si = Math.sin(ROT); return ctx.v(C[0] + dx * co - dz * si, p.y, C[1] + dx * si + dz * co); }; return { ...c, pos: r(c.pos), look: r(c.look) }; };
    const raw = t => { const f = (t - ctx.shot.planAt) * 30;
      const pos = f < 10 ? line(ctx, [13.41, 1.78, 36.89], [13.47, 1.78, 37.00], 10, f) : line(ctx, [13.47, 1.78, 37.00], [13.53, 1.78, 37.10], 9, f - 10);
      return turn({ pos, look: ctx.v(9.99, ctx.GY + 1.55, 40.08), fov: 40, roll: 0 }); };
    st.cam = ctx.SH.fightWhip(raw, { at: 35.5667, pan: 28 });
    // (on the cast the test's stands put the cutter's POINT on the board, 0.015 m at 1.00 of the blade: the cutter is moved
    //  along the line to Balin, the same offset on every frame of the shot, until the blade's middle is on the board's face)
    ctx.posedAt(12, st);
    const pq = ctx.cast.D2q.position.clone(), pr = ctx.cast.D2r.position.clone(), L = Math.hypot(pq.x - pr.x, pq.z - pr.z) || 1, u = [(pq.x - pr.x) / L, (pq.z - pr.z) / L];
    let best = null;
    for (let m = -.1; m <= .601; m += .05) {
      st.D.off.D2r = [u[0] * m, u[1] * m]; ctx.posedAt(12, st);
      const c = ctx.S.contact(ctx.cast.D2r, ctx.cast.D2q, { on: 'board' }), v = Math.abs((c.u ?? 1) - .55) + 4 * Math.max(0, c.depth - .03) + 4 * Math.max(0, -c.depth);
      if (!best || v < best.v) best = { v, m, c };
    }
    st.D.off.D2r = [u[0] * best.m, u[1] * best.m];
    ctx.log(`cutter moved ${best.m.toFixed(2)} m to Balin: depth ${best.c.depth.toFixed(3)} along ${best.c.u?.toFixed(2)}`);
    return st;
  },
  hide() { return ['qiSkirm:2', 'rdSkirm:2']; },
  cam(ctx, f, t, st) { return st.cam(t); },
  pose(ctx, f, s, st) {
    const MV = st.D.MV; MV.direct.shield(MV.warp.film(s - OFF));
    if (ctx.cast.D2q.props.shield) ctx.cast.D2q.props.shield.visible = true;
  },
  faces: [
    { f: 0, who: 'D2q', emotion: 'fury', snap: true, look: 'D2r' }, { f: 12, who: 'D2q', emotion: 'pain', blink: false }, { f: 18, who: 'D2q', emotion: 'fury' },
    { f: 0, who: 'D2r', emotion: 'fury', snap: true, look: 'D2q' }, { f: 8, who: 'D2r', emotion: 'shout', blink: false },
  ],
};
