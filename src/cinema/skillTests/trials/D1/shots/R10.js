// R10 · S37+S38 `f3b`, `f3c` · 36 frames · the cut across his chest; slow: he goes down where he stands
// (BENCH_ANNOTATED.md R10). The closed test's act V, moved to the field and the battle's clock: the cut on f7, slow
// motion from f8 (a fifth for 15 frames), the sword out of his hand, one step back, flat on his back.
import { createMoves } from '../../../swordFightMoves.js';

const TH = 1.04370, OX = 4.72, OZ = 42.46, OFF = 17.0333;
const C = Math.cos(TH), S = Math.sin(TH);

export default {
  id: 'R10',
  figs: ['D3q', 'D3r'],
  focus: { behind: 4 },

  hide() { return ['qiSkirm:3', 'rdSkirm:1']; },

  setup(ctx) {
    const NAMES = new Map([[ctx.cast.D3q, 'D3q'], [ctx.cast.D3r, 'D3r']]);
    let solving = true;
    const pose = (fig, w, t, k) => {
      const name = NAMES.get(fig);
      if (solving) { ctx.act(name, w, t, k); return; }
      const x = OX + w.x * C + w.z * S, z = OZ - w.x * S + w.z * C;
      ctx.act(name, { ...w, x, z, yaw: w.yaw + TH }, t, k);
    };
    const MV = createMoves({ balin: ctx.cast.D3q, raider: ctx.cast.D3r }, { GY: ctx.GY, pose, act5Step: true });
    solving = false;
    const st = { MV, drop: null, clone: null, dropAt: 0 };
    const d = MV.drops[0], dropAt = d.at + OFF;
    const w = ctx.cast.D3r.props.weapon;
    st.dropAt = dropAt;
    ctx.posedAt(13, st);
    w.updateMatrixWorld(true);
    const from = { pos: w.getWorldPosition(ctx.v(0, 0, 0)), quat: w.getWorldQuaternion(new ctx.T.Quaternion()) };
    const dir = [d.dir[0] * C + d.dir[1] * S, -d.dir[0] * S + d.dir[1] * C];
    st.drop = ctx.A.dropPath({ from, at: dropAt, ground: ctx.GY, dir, frames: 8, far: .45 });
    const clone = w.clone(true);
    clone.traverse(o => { o.userData.compact = false; });
    clone.visible = false;
    ctx.scene.add(clone);
    st.clone = clone;
    ctx.log('drop', { at: +dropAt.toFixed(3), dir: dir.map(x => +x.toFixed(2)) });
    return st;
  },

  cam(ctx, f, t, st) {
    const c = f < 8 ? st.MV.cams.cut5(t - OFF) : st.MV.cams.slow5(t - OFF);
    const x = OX + c.pos.x * C + c.pos.z * S, z = OZ - c.pos.x * S + c.pos.z * C;
    const lx = OX + c.look.x * C + c.look.z * S, lz = OZ - c.look.x * S + c.look.z * C;
    return { pos: ctx.v(x, c.pos.y, z), look: ctx.v(lx, c.look.y, lz), fov: c.fov, roll: c.roll ?? 0 };
  },

  pose(ctx, f, s, st) {
    ctx.cast.D3q.props.shield.visible = false;
    st.MV.direct.down(st.MV.warp.film(s - OFF));
    const w = ctx.cast.D3r.props.weapon;
    if (s >= st.dropAt) {
      if (w) w.visible = false;
      const e = st.drop ? st.drop(s) : null;
      if (e && st.clone) { st.clone.visible = true; st.clone.position.copy(e.pos); st.clone.quaternion.copy(e.quat); }
    } else { if (w) w.visible = true; if (st.clone) st.clone.visible = false; }
  },

  faces: [
    { f: 0, who: 'D3q', emotion: 'alarm', snap: true, look: 'D3r' },
    { f: 3, who: 'D3q', emotion: 'shout', blink: false },
    { f: 0, who: 'D3r', emotion: 'fury', snap: true, look: 'D3q' },
    { f: 7, who: 'D3r', emotion: 'surprise', look: null, blink: false },
    { f: 27, who: 'D3r', emotion: 'pain', blink: false },
    { f: 34, who: 'D3r', emotion: 'asleep' },
  ],
};
