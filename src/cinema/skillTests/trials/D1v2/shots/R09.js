// R09 · S31 `f2a` · plan 35.57-36.23 s · 20 frames · his cut laid across the board.
// The closed test's act III, moved to the field (a turn of -1.8 degrees); the board lens stands on the board's face side,
// 41 degrees off it toward the blade's point; a whip of six frames brings the new pair in.
import { createMoves } from '../../../swordFightMoves.js';

const TH = -0.031416, FX = 10.06, FZ = 40.04, C = Math.cos(TH), S = Math.sin(TH);
const place = (x, z) => ({ x: FX + x * C + z * S, z: FZ - x * S + z * C });
const CLOCK = s => s - 24.3;

export default {
  id: 'R09',
  figs: ['D2q', 'D2r'],
  focus: { behind: 4 },
  hide() { return ['qiSkirm:2', 'rdSkirm:2']; },

  setup(ctx) {
    let solving = true;
    const pose = (fig, w, t, q) => {
      const name = fig === ctx.cast.D2q ? 'D2q' : 'D2r';
      const at = solving ? w : { ...w, ...place(w.x, w.z), yaw: w.yaw + TH };
      ctx.act(name, at, t, q);
    };
    const MV = createMoves({ balin: ctx.cast.D2q, raider: ctx.cast.D2r }, { GY: ctx.GY, pose });
    solving = false;
    return { MV };
  },

  cam(ctx, f, t, st) {
    const k = Math.min(1, Math.max(0, f / 19));
    const x = 13.41 + (13.53 - 13.41) * k, z = 36.89 + (37.10 - 36.89) * k;
    const base = () => ({ pos: ctx.v(x, ctx.GY + 1.78, z), look: ctx.v(9.99, ctx.GY + 1.55, 40.08), fov: 40, roll: 0 });
    return ctx.SH.fightWhip(base, { at: 35.5667, pan: 28 })(t);
  },

  pose(ctx, f, s, st) {
    st.MV.direct.shield(st.MV.warp.film(CLOCK(s)));
  },

  faces: [
    { f: 0, who: 'D2q', emotion: 'fury', snap: true, look: 'D2r' },
    { f: 12, who: 'D2q', emotion: 'pain', blink: false },
    { f: 18, who: 'D2q', emotion: 'fury' },
    { f: 0, who: 'D2r', emotion: 'fury', snap: true, look: 'D2q' },
    { f: 8, who: 'D2r', emotion: 'shout', blink: false },
  ],
};
