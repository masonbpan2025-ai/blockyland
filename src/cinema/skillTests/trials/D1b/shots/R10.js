// R10 · S37 `f3b` + S38 `f3c` · plan 39.20-40.40 s · 36 frames · the cut across his chest; slow: he goes down where he stands.
// Model: SWORD_FIGHT S10 `cut5` and `slow5`. The pair plays the closed test's act V (R10 block); slow from f8.
import { createMoves } from '../../../swordFightMoves.js';

const GY = 3, TH = 1.04370, OX = 4.72, OZ = 42.46, OFF = 17.0333;
const field = p => ({ x: OX + p.x * Math.cos(TH) + p.z * Math.sin(TH), z: OZ - p.x * Math.sin(TH) + p.z * Math.cos(TH), yaw: p.yaw + TH });

export default {
  id: 'R10',
  figs: ['D3q', 'D3r'],
  focus: { behind: 4 },
  hide: () => ['qiSkirm:3', 'rdSkirm:1'],
  setup(ctx) {
    ctx.cast.D3q.props.shield.visible = false;
    let MV = null;
    const pose = (fig, w, t, q) => {
      const name = fig === ctx.cast.D3q ? 'D3q' : 'D3r';
      if (!MV) ctx.act(name, w, t, q);
      else { const p = field(w); ctx.act(name, { ...w, x: p.x, z: p.z, yaw: p.yaw }, t, q); }
    };
    MV = createMoves({ balin: ctx.cast.D3q, raider: ctx.cast.D3r }, { GY: ctx.GY, pose, act5Step: true });
    // his sword leaves his hand: the test's own drop, a twin drawn from that frame
    const d = MV.drops[0], s0 = d.at + OFF, f0 = (s0 - ctx.shot.planAt) * ctx.FPS;
    const weapon = ctx.cast.D3r.props.weapon;
    const st = { MV, drop: null, twin: null };
    ctx.posedAt(f0, st);
    weapon.updateMatrixWorld(true);
    const from = { pos: weapon.getWorldPosition(ctx.v(0, 0, 0)), quat: weapon.getWorldQuaternion(new ctx.T.Quaternion()) };
    const dir = [d.dir[0] * Math.cos(TH) + d.dir[1] * Math.sin(TH), -d.dir[0] * Math.sin(TH) + d.dir[1] * Math.cos(TH)];
    const path = ctx.A.dropPath({ from, at: d.at, ground: GY, dir, frames: 8, far: .45 });
    const twin = weapon.clone();
    twin.traverse(o => { o.userData.compact = false; });
    twin.visible = false; ctx.scene.add(twin);
    const p0 = path(d.at);
    if (p0) { twin.position.copy(p0.pos); twin.quaternion.copy(p0.quat); }
    st.drop = { at: d.at, path }; st.twin = twin;
    return st;
  },
  cam(ctx, f, t, st) {
    const MV = st.MV, tt = t - OFF;
    const c = f < 8 ? MV.cams.cut5(tt) : MV.cams.slow5(tt);
    const p = field({ x: c.pos.x, z: c.pos.z, yaw: 0 }), l = field({ x: c.look.x, z: c.look.z, yaw: 0 });
    const k = 1.10, P = { x: l.x + (p.x - l.x) * k, y: c.look.y + (c.pos.y - c.look.y) * k, z: l.z + (p.z - l.z) * k };
    return { pos: ctx.v(P.x, P.y, P.z), look: ctx.v(l.x, c.look.y, l.z), fov: c.fov, roll: c.roll ?? 0, lens: undefined };
  },
  pose(ctx, f, s, st) {
    const MV = st.MV;
    ctx.cast.D3q.props.shield.visible = false;
    MV.direct.down(MV.warp.film(s - OFF));
    // the dropped sword
    const q = st.twin && st.drop.path(s);
    if (q) {
      ctx.cast.D3r.props.weapon.visible = false;
      st.twin.visible = true; st.twin.position.copy(q.pos); st.twin.quaternion.copy(q.quat);
    } else if (st.twin) st.twin.visible = false;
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
