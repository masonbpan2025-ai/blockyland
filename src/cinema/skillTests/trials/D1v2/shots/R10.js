// R10 · S37 `f3b` + S38 `f3c` · plan 39.20-40.40 s · 36 frames · the cut across his chest; slow: he goes down.
// The closed test's act V moved to the field (a turn of 59.8 degrees). The harness runs the scene clock at a fifth from
// f8 for 15 frames; the lens is the test's cut5 up to the cut and its slow5 after it. His sword leaves his hand.
import { createMoves } from '../../../swordFightMoves.js';

const TH = 1.04370, FX = 4.72, FZ = 42.46, C = Math.cos(TH), S = Math.sin(TH);
const place = (x, z) => ({ x: FX + x * C + z * S, z: FZ - x * S + z * C });

export default {
  id: 'R10',
  figs: ['D3q', 'D3r'],
  focus: { behind: 4 },
  hide() { return ['qiSkirm:3', 'rdSkirm:1']; },

  setup(ctx) {
    let solving = true;
    const pose = (fig, w, t, q) => {
      const name = fig === ctx.cast.D3q ? 'D3q' : 'D3r';
      const at = solving ? w : { ...w, ...place(w.x, w.z), yaw: w.yaw + TH };
      ctx.act(name, at, t, q);
    };
    const MV = createMoves({ balin: ctx.cast.D3q, raider: ctx.cast.D3r }, { GY: ctx.GY, pose, act5Step: true });
    solving = false;
    const d = MV.drops[0], dropS = d.at + 17.0333;
    const st = { MV, dropS, dropF: (dropS - 39.2) * 30, path: null, clone: null };
    // the weapon's place on the frame before it is let go
    ctx.posedAt(Math.max(0, Math.floor(st.dropF) - 1), st);
    const w = ctx.cast.D3r.props.weapon;
    w.updateMatrixWorld(true);
    const from = { pos: w.getWorldPosition(new ctx.T.Vector3()), quat: w.getWorldQuaternion(new ctx.T.Quaternion()) };
    const dir = [d.dir[0] * C + d.dir[1] * S, -d.dir[0] * S + d.dir[1] * C];
    st.path = ctx.A.dropPath({ from, at: dropS, ground: ctx.GY, dir, frames: 8, far: .45 });
    st.clone = w.clone(true);
    st.clone.traverse(o => { o.userData.compact = false; });
    st.clone.visible = false;
    ctx.cast.D3r.parent.add(st.clone);
    ctx.log('R10 drop', { at: +dropS.toFixed(3), f: +st.dropF.toFixed(1), dir });
    return st;
  },

  cam(ctx, f, t, st) {
    const c = f < 8 ? st.MV.cams.cut5(t - 17.0333) : st.MV.cams.slow5(t - 17.0333);
    const p = place(c.pos.x, c.pos.z), l = place(c.look.x, c.look.z);
    return { pos: ctx.v(p.x, c.pos.y, p.z), look: ctx.v(l.x, c.look.y, l.z), fov: c.fov, roll: c.roll ?? 0 };
  },

  pose(ctx, f, s, st) {
    ctx.cast.D3q.props.shield.visible = false;
    st.MV.direct.down(st.MV.warp.film(s - 17.0333));
    if (s >= st.dropS) {
      ctx.cast.D3r.props.weapon.visible = false;
      const p = st.path(s);
      if (p) { st.clone.visible = true; st.clone.position.copy(p.pos); st.clone.quaternion.copy(p.quat); }
    }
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
