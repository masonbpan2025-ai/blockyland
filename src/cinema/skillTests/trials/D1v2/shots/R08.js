// R08 · S29 `f1a` · plan 34.50-35.03 s · 16 frames · a diagonal on an upright blade.
// The closed sword-fight test's act II, by its own moves: createMoves solves the pair at its origin, then every pose and
// both lens points are moved onto the field (a turn of 10.1 degrees about the field point).
import { createMoves } from '../../../swordFightMoves.js';

const TH = 0.17628, FX = -0.76, FZ = 46.9, C = Math.cos(TH), S = Math.sin(TH);
const place = (x, z) => ({ x: FX + x * C + z * S, z: FZ - x * S + z * C });
const CLOCK = s => s - 28.2333;

export default {
  id: 'R08',
  figs: ['D1q', 'D1r'],
  focus: { behind: 4 },
  hide() { return ['qiSkirm:1', 'rdSkirm:3']; },

  setup(ctx) {
    let solving = true;
    const pose = (fig, w, t, q) => {
      const name = fig === ctx.cast.D1q ? 'D1q' : 'D1r';
      const at = solving ? w : { ...w, ...place(w.x, w.z), yaw: w.yaw + TH };
      ctx.act(name, at, t, q);
    };
    const MV = createMoves({ balin: ctx.cast.D1q, raider: ctx.cast.D1r }, { GY: ctx.GY, pose });
    solving = false;
    return { MV };
  },

  cam(ctx, f, t, st) {
    const c = st.MV.cams.clashA(t - 28.2333);
    const p = place(c.pos.x, c.pos.z), l = place(c.look.x, c.look.z);
    return { pos: ctx.v(p.x, c.pos.y, p.z), look: ctx.v(l.x, c.look.y + .5, l.z), fov: c.fov * 1.12, roll: c.roll ?? 0 };
  },

  pose(ctx, f, s, st) {
    ctx.cast.D1q.props.shield.visible = false;
    st.MV.direct.duel(st.MV.warp.film(CLOCK(s)));
  },

  faces: [
    { f: 0, who: 'D1q', emotion: 'fury', snap: true, look: 'D1r', blink: false },
    { f: 0, who: 'D1r', emotion: 'fury', snap: true, look: 'D1q' },
    { f: 8, who: 'D1r', emotion: 'shout', blink: false },
  ],
};
