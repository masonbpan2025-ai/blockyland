// R08 · S29 `f1a` · 34.50-35.03 s · 16 frames · a diagonal on an upright blade.
// Model: SWORD_FIGHT S3 `clashA`: the raider's diagonal on Balin's upright parry, the blades meeting at their middles.
import { createMoves } from '../../../swordFightMoves.js';
import { sparks } from '../fx.js';
const TH = 0.17628, C = Math.cos(TH), S = Math.sin(TH), OX = -0.76, OZ = 46.9, OFF = 28.2333;
const move = w => ({ ...w, x: OX + w.x * C + w.z * S, z: OZ - w.x * S + w.z * C, yaw: w.yaw + TH });
export default {
  id: 'R08',
  figs: ['D1q', 'D1r'],
  focus: { behind: 4 },
  hide() { return ['qiSkirm:1', 'rdSkirm:3']; },
  setup(ctx) {
    let field = false;
    const pose = (fig, w, t, q) => ctx.act(fig === ctx.cast.D1q ? 'D1q' : 'D1r', field ? move(w) : w, t, q);
    const MV = createMoves({ balin: ctx.cast.D1q, raider: ctx.cast.D1r }, { GY: ctx.GY, pose });
    field = true;
    const bl = MV.blows.find(b => b.at === MV.times.T_A1);
    const pt = bl ? move({ x: bl.point[0], z: bl.point[2] }) : { x: 0, z: 0 };
    const fx = bl ? sparks(ctx, { at: { x: pt.x, y: bl.point[1], z: pt.z }, t0: bl.at + OFF, n: 16 }) : () => {};
    return { MV, fx };
  },
  cam(ctx, f, t, st) {
    const c = st.MV.cams.clashA(t - OFF);
    const p = move({ x: c.pos.x, z: c.pos.z }), l = move({ x: c.look.x, z: c.look.z });
    return { pos: ctx.v(p.x, c.pos.y, p.z), look: ctx.v(l.x, c.look.y, l.z), fov: c.fov, roll: c.roll };
  },
  pose(ctx, f, s, st) {
    ctx.cast.D1q.props.shield.visible = false;
    st.MV.direct.duel(st.MV.warp.film(s - OFF));
    st.fx(s);
  },
  faces: [
    { f: 0, who: 'D1q', emotion: 'fury', snap: true, look: 'D1r', blink: false },
    { f: 0, who: 'D1r', emotion: 'fury', snap: true, look: 'D1q' },
    { f: 8, who: 'D1r', emotion: 'shout', blink: false },
  ],
};



