// R08 · S29 `f1a` · 16 frames · a diagonal on an upright blade (BENCH_ANNOTATED.md R08).
import { createMoves } from '../../../swordFightMoves.js';
export default {
  id: 'R08',
  figs: ['D1q', 'D1r'],
  focus: { behind: 4 },
  hide(ctx) { return ['qiSkirm:1', 'rdSkirm:3']; },
  setup(ctx) {
    const th = 0.17628, cs = Math.cos(th), sn = Math.sin(th);
    const field = (x, z) => [-0.76 + x * cs + z * sn, 46.9 - x * sn + z * cs];
    let moved = false;
    const pose = (fig, w, t, k) => {
      const name = fig === ctx.cast.D1q ? 'D1q' : 'D1r';
      if (!moved) return ctx.act(name, w, t, k);
      const [x, z] = field(w.x, w.z);
      ctx.act(name, { ...w, x, z, yaw: w.yaw + th }, t, k);
    };
    const MV = createMoves({ balin: ctx.cast.D1q, raider: ctx.cast.D1r }, { GY: ctx.GY, pose });
    moved = true;
    return { MV, field, th, cs, sn };
  },
  cam(ctx, f, t, st) {
    const A = 0.30;   // the orbit, radians; see the sign rule below
    const c0 = st.MV.cams.clashA(t - 28.2333), dx = c0.pos.x - c0.look.x, dz = c0.pos.z - c0.look.z;
    const c = { ...c0, pos: { x: c0.look.x + dx * Math.cos(A) - dz * Math.sin(A), y: c0.pos.y, z: c0.look.z + dx * Math.sin(A) + dz * Math.cos(A) } };
    const [px, pz] = st.field(c.pos.x, c.pos.z), [lx, lz] = st.field(c.look.x, c.look.z);
    return { pos: ctx.v(px, c.pos.y, pz), look: ctx.v(lx, c.look.y, lz), fov: c.fov ?? 38, roll: c.roll ?? 0 };
  },
  pose(ctx, f, s, st) {
    ctx.cast.D1q.props.shield.visible = false;
    st.MV.direct.duel(st.MV.warp.film(s - 28.2333));
  },
  faces: [
    { f: 0, who: 'D1q', emotion: 'fury', snap: true, look: 'D1r', blink: false },
    { f: 0, who: 'D1r', emotion: 'fury', snap: true, look: 'D1q' },
    { f: 8, who: 'D1r', emotion: 'shout', blink: false },
  ],
};
