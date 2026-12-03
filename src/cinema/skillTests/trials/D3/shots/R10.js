// R10 · S37 `f3b` + S38 `f3c` · 36 frames · the cut across his chest; slow: he goes down (BENCH_ANNOTATED.md R10).
import { createMoves } from '../../../swordFightMoves.js';
export default {
  id: 'R10',
  figs: ['D3q', 'D3r'],
  focus: { behind: 4 },
  hide(ctx) { return ['qiSkirm:3', 'rdSkirm:1']; },
  setup(ctx) {
    const th = 1.04370, cs = Math.cos(th), sn = Math.sin(th);
    const field = (x, z) => [4.72 + x * cs + z * sn, 42.46 - x * sn + z * cs];
    let moved = false;
    const pose = (fig, w, t, k) => {
      const name = fig === ctx.cast.D3q ? 'D3q' : 'D3r';
      if (!moved) return ctx.act(name, w, t, k);
      const [x, z] = field(w.x, w.z);
      ctx.act(name, { ...w, x, z, yaw: w.yaw + th }, t, k);
    };
    const MV = createMoves({ balin: ctx.cast.D3q, raider: ctx.cast.D3r }, { GY: ctx.GY, pose, act5Step: true });
    moved = true;
    const st = { MV, th, sDrop: 0, clone: null, drop: null };
    const d = MV.drops[0];
    st.sDrop = d.at + 17.0333;
    st.clone = ctx.cast.D3r.props.weapon.clone(true); st.clone.visible = false; ctx.scene.add(st.clone);
    ctx.posedAt(Math.round((st.sDrop - ctx.shot.planAt) * 30), st);
    const w = ctx.cast.D3r.props.weapon;
    const dir = [d.dir[0] * cs + d.dir[1] * sn, -d.dir[0] * sn + d.dir[1] * cs];
    st.drop = ctx.A.dropPath({ from: { pos: w.getWorldPosition(ctx.v(0, 0, 0)), quat: w.getWorldQuaternion(new ctx.T.Quaternion()) }, at: st.sDrop, ground: ctx.GY, dir, frames: 8, far: .45 });
    ctx.posedAt(15, st);
    const hq = ctx.headOf('D3q');
    st.lookR = [hq.x + .25 * (8.74 - hq.x), hq.y, hq.z + .25 * (45.17 - hq.z)];   // a quarter of the way from D3q's head to the lens (f15, probe)
    return st;
  },
  cam(ctx, f, t, st) {
    const A = 0.25;   // the orbit, radians; see the sign rule below
    const rot = (c, a) => { const dx = c.pos.x - c.look.x, dz = c.pos.z - c.look.z; return { ...c, pos: { x: c.look.x + dx * Math.cos(a) - dz * Math.sin(a), y: c.pos.y, z: c.look.z + dx * Math.sin(a) + dz * Math.cos(a) } }; };
    const c = f <= 7 ? st.MV.cams.cut5(t - 17.0333) : rot(st.MV.cams.slow5(t - 17.0333), A);
    const [px, pz] = [4.72 + c.pos.x * Math.cos(st.th) + c.pos.z * Math.sin(st.th), 42.46 - c.pos.x * Math.sin(st.th) + c.pos.z * Math.cos(st.th)];
    const [lx, lz] = [4.72 + c.look.x * Math.cos(st.th) + c.look.z * Math.sin(st.th), 42.46 - c.look.x * Math.sin(st.th) + c.look.z * Math.cos(st.th)];
    return { pos: ctx.v(px, c.pos.y, pz), look: ctx.v(lx, c.look.y, lz), fov: c.fov ?? 38, roll: c.roll ?? 0 };
  },
  pose(ctx, f, s, st) {
    ctx.cast.D3q.props.shield.visible = false;
    st.MV.direct.down(st.MV.warp.film(s - 17.0333));
    const go = s >= st.sDrop;
    ctx.cast.D3r.props.weapon.visible = !go;
    const dp = go && st.drop ? st.drop(s) : null;
    st.clone.visible = !!dp;
    if (dp) { st.clone.position.copy(dp.pos); st.clone.quaternion.copy(dp.quat); }
  },
  faces(ctx, st) {
    return [
      { f: 0, who: 'D3q', emotion: 'alarm', snap: true, look: 'D3r' },
      { f: 3, who: 'D3q', emotion: 'shout', blink: false },
      { f: 0, who: 'D3r', emotion: 'fury', snap: true, look: 'D3q' },
      { f: 7, who: 'D3r', emotion: 'surprise', look: st.lookR, blink: false },
      { f: 27, who: 'D3r', emotion: 'pain', look: st.lookR, blink: false },
      { f: 34, who: 'D3r', emotion: 'asleep' },
    ];
  },
};
