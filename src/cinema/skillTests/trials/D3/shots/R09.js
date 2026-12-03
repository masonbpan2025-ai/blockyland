// R09 · S31 `f2a` · 20 frames · his cut laid across the board (BENCH_ANNOTATED.md R09).
import { createMoves } from '../../../swordFightMoves.js';
export default {
  id: 'R09',
  figs: ['D2q', 'D2r'],
  focus: { behind: 4 },
  hide(ctx) { return ['qiSkirm:2', 'rdSkirm:2']; },
  setup(ctx) {
    const th = -0.031416, cs = Math.cos(th), sn = Math.sin(th);
    const field = (x, z) => [10.06 + x * cs + z * sn, 40.04 - x * sn + z * cs];
    let moved = false;
    const pose = (fig, w, t, k) => {
      const name = fig === ctx.cast.D2q ? 'D2q' : 'D2r';
      if (!moved) return ctx.act(name, w, t, k);
      const [x, z] = field(w.x, w.z);
      ctx.act(name, { ...w, x, z, yaw: w.yaw + th }, t, k);
    };
    const MV = createMoves({ balin: ctx.cast.D2q, raider: ctx.cast.D2r }, { GY: ctx.GY, pose });
    moved = true;
    return { MV, th };
  },
  cam(ctx, f, t, st) {
    const a = [12.41, ctx.GY + 1.78, 35.99], b = [12.47, ctx.GY + 1.78, 36.10], c = [12.53, ctx.GY + 1.78, 36.20];
    const p = f <= 10 ? [0, a, b] : [10, b, c], k = ctx.clamp((f - p[0]) / (p[0] === 0 ? 10 : 9));
    const L = (u, v) => ctx.v(u[0] + (v[0] - u[0]) * k, u[1] + (v[1] - u[1]) * k, u[2] + (v[2] - u[2]) * k);
    const base = () => ({ pos: L(p[1], p[2]), look: ctx.v(9.99, ctx.GY + 1.55, 40.08), fov: 40, roll: 0 });
    return ctx.fewLens(ctx.SH.fightWhip(base, { at: 35.5667, pan: 28 }), ['D2q', 'D2r'], { behind: 4, soft: .45, pad: .45 })(t);
  },
  pose(ctx, f, s, st) {
    st.MV.direct.shield(st.MV.warp.film(s - 24.3));
  },
  faces: [
    { f: 0, who: 'D2q', emotion: 'fury', snap: true, look: 'D2r' },
    { f: 12, who: 'D2q', emotion: 'pain', blink: false },
    { f: 18, who: 'D2q', emotion: 'fury' },
    { f: 0, who: 'D2r', emotion: 'fury', snap: true, look: 'D2q' },
    { f: 8, who: 'D2r', emotion: 'shout', blink: false },
  ],
};
