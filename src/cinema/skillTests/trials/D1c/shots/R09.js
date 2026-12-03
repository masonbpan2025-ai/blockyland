// R09 · S31 `f2a` · 35.57-36.23 s · 20 frames · his cut laid across the board.
// Model: SWORD_FIGHT S6 `block` and CAMERA_SHOTS S18 `board3` (the board's face side, 40-60 degrees off it).
import { createMoves } from '../../../swordFightMoves.js';
import { sparks } from '../fx.js';
const TH = -0.031416, C = Math.cos(TH), S = Math.sin(TH), OX = 10.06, OZ = 40.04, OFF = 24.3;
const move = w => ({ ...w, x: OX + w.x * C + w.z * S, z: OZ - w.x * S + w.z * C, yaw: w.yaw + TH });
export default {
  id: 'R09',
  figs: ['D2q', 'D2r'],
  focus: { behind: 4 },
  hide() { return ['qiSkirm:2', 'rdSkirm:2']; },
  setup(ctx) {
    let field = false;
    const pose = (fig, w, t, q) => ctx.act(fig === ctx.cast.D2q ? 'D2q' : 'D2r', field ? move(w) : w, t, q);
    const MV = createMoves({ balin: ctx.cast.D2q, raider: ctx.cast.D2r }, { GY: ctx.GY, pose });
    field = true;
    const bl = MV.blows.find(b => b.name === 'his diagonal across the board');
    const pt = bl ? move({ x: bl.point[0], z: bl.point[2] }) : { x: 0, z: 0 };
    const fx = bl ? sparks(ctx, { at: { x: pt.x, y: bl.point[1], z: pt.z }, t0: bl.at + OFF, n: 14 }) : () => {};
    return { MV, fx };
  },
  cam(ctx, f, t) {
    const pos = [[0, [13.41, 36.89]], [10, [13.47, 37.00]], [19, [13.53, 37.10]]];
    let a = pos[0], b = pos[2];
    for (let i = 0; i < pos.length - 1; i++) if (f >= pos[i][0] && f <= pos[i + 1][0]) { a = pos[i]; b = pos[i + 1]; break; }
    const k = b[0] === a[0] ? 0 : (f - a[0]) / (b[0] - a[0]);
    const base = () => ({ pos: ctx.v(ctx.lerp(a[1][0], b[1][0], k), ctx.GY + 1.78, ctx.lerp(a[1][1], b[1][1], k)),
      look: ctx.v(9.99, ctx.GY + 1.55, 40.08), fov: 40, roll: 0 });
    return ctx.SH.fightWhip(base, { at: 35.5667, pan: 28 })(t);
  },
  pose(ctx, f, s, st) {
    ctx.cast.D2q.props.shield.visible = true;
    st.MV.direct.shield(st.MV.warp.film(s - OFF));
    st.fx(s);
  },
  faces: [
    { f: 0, who: 'D2q', emotion: 'fury', snap: true, look: 'D2r' },
    { f: 12, who: 'D2q', emotion: 'pain', blink: false },
    { f: 18, who: 'D2q', emotion: 'fury' },
    { f: 0, who: 'D2r', emotion: 'fury', snap: true, look: 'D2q' },
    { f: 8, who: 'D2r', emotion: 'shout', blink: false },
  ],
};








