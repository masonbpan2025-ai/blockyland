// R08 · plan `f1a` · 16 frames · a diagonal on an upright blade (BENCH_ANNOTATED.md R08).
// SWORD_FIGHT S3 `clashA`: the raider's diagonal meets Balin's upright parry at 34.900 s (f12), at the middles of both
// blades; the closed test's own moves (createMoves), its stand moved to the field by th = 0.17628.
import { createMoves } from '../../../swordFightMoves.js';
const TH = 0.17628, C = Math.cos(TH), S = Math.sin(TH);

export default {
  id: 'R08', figs: ['D1q', 'D1r'], focus: { behind: 4 },
  hide() { return ['qiSkirm:1', 'rdSkirm:3']; },

  setup(ctx) {
    let solving = true;
    const pose = (fig, w, t, q) => {
      const name = fig === ctx.cast.D1q ? 'D1q' : 'D1r';
      if (solving) { ctx.act(name, w, t, q); return; }
      const x = -0.76 + w.x * C + w.z * S, z = 46.9 - w.x * S + w.z * C;
      ctx.act(name, { x, z, yaw: w.yaw + TH, phase: w.phase ?? 0, stride: w.stride ?? 0, run: w.run, y: w.y }, t, q);
    };
    const MV = createMoves({ balin: ctx.cast.D1q, raider: ctx.cast.D1r }, { GY: ctx.GY, pose });
    solving = false;
    return { MV };
  },

  cam(ctx, f, t, st) {
    const c = st.MV.cams.clashA(t - 28.2333);
    const px = -0.76 + c.pos.x * C + c.pos.z * S, pz = 46.9 - c.pos.x * S + c.pos.z * C;
    const lx = -0.76 + c.look.x * C + c.look.z * S, lz = 46.9 - c.look.x * S + c.look.z * C;
    return { pos: ctx.v(px, c.pos.y, pz), look: ctx.v(lx, c.look.y + .5, lz), fov: c.fov * 1.12, roll: c.roll };
  },

  pose(ctx, f, s, st) {
    ctx.cast.D1q.props.shield.visible = false;
    st.MV.direct.duel(st.MV.warp.film(s - 28.2333));
  },

  faces: [
    { f: 0, who: 'D1q', emotion: 'fury', snap: true, look: 'D1r', blink: false },
    { f: 0, who: 'D1r', emotion: 'fury', snap: true, look: 'D1q' },
    { f: 8, who: 'D1r', emotion: 'shout', blink: false, look: 'D1q' },
  ],
};
