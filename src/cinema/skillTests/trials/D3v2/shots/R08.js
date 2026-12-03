// R08 · S29 `f1a` · 16 frames · a diagonal on an upright blade (model: SWORD_FIGHT S3 clashA).
// The closed test's act II, by its own moves: the pair is solved at the test's origin and then stood on the field, the
// raider's diagonal meeting Balin's upright parry at the middles on f12.
import { createMoves } from '../../../swordFightMoves.js';

const TH = 0.17628, X0 = -0.76, Z0 = 46.9, T0 = 28.2333;

export default {
  id: 'R08',
  figs: ['D1q', 'D1r'],
  focus: { behind: 4 },
  hide() { return ['qiSkirm:1', 'rdSkirm:3']; },
  setup(ctx) {
    const A = ctx.A, q = ctx.cast.D1q; q.props.shield.visible = false;
    const field = w => ({ ...w, x: X0 + w.x * Math.cos(TH) + w.z * Math.sin(TH), z: Z0 - w.x * Math.sin(TH) + w.z * Math.cos(TH), yaw: w.yaw + TH });
    const st = { solving: true, field };
    const poseCb = (fig, w, t, k) => {
      const name = fig === q ? 'D1q' : 'D1r';
      ctx.act(name, st.solving ? w : field(w), t, k);
    };
    const MV = createMoves({ balin: q, raider: ctx.cast.D1r }, { GY: ctx.GY, pose: poseCb });
    st.solving = false; st.MV = MV;
    return st;
  },
  cam(ctx, f, t, st) {
    const th = TH, c = st.MV.cams.clashA(t - T0);
    const mv = p => ctx.v(X0 + p.x * Math.cos(th) + p.z * Math.sin(th), p.y, Z0 - p.x * Math.sin(th) + p.z * Math.cos(th));
    return { pos: mv(c.pos), look: mv(c.look).add(ctx.v(0, .5, 0)), fov: (c.fov ?? 40) * 1.12, roll: c.roll ?? 0 };
  },
  pose(ctx, f, s, st) {
    st.MV.direct.duel(st.MV.warp.film(s - T0));
    ctx.cast.D1q.props.shield.visible = false;
  },
  faces: [
    { f: 0, who: 'D1q', emotion: 'fury', snap: true, look: 'D1r', blink: false },
    { f: 0, who: 'D1r', emotion: 'fury', snap: true, look: 'D1q' },
    { f: 8, who: 'D1r', emotion: 'shout', blink: false },
  ],
};
