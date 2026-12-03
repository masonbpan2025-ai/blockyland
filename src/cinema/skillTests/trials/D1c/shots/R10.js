// R10 · S37 `f3b` + S38 `f3c` · 39.20-40.40 s · 36 frames · the cut across his chest; slow: he goes down where he stands.
// Model: SWORD_FIGHT S10 `cut5` and `slow5` (15 frames at a fifth; his sword leaves his hand; flat on his back).
import { createMoves } from '../../../swordFightMoves.js';
import { sparks } from '../fx.js';
const TH = 1.04370, C = Math.cos(TH), S = Math.sin(TH), OX = 4.72, OZ = 42.46, OFF = 17.0333;
const move = w => ({ ...w, x: OX + w.x * C + w.z * S, z: OZ - w.x * S + w.z * C, yaw: w.yaw + TH });
export default {
  id: 'R10',
  figs: ['D3q', 'D3r'],
  focus: { behind: 4 },
  hide() { return ['qiSkirm:3', 'rdSkirm:1']; },
  setup(ctx) {
    let field = false;
    const pose = (fig, w, t, q) => ctx.act(fig === ctx.cast.D3q ? 'D3q' : 'D3r', field ? move(w) : w, t, q);
    const MV = createMoves({ balin: ctx.cast.D3q, raider: ctx.cast.D3r }, { GY: ctx.GY, pose, act5Step: true });
    field = true;
    const st = { MV };
    const d = MV.drops[0], at = d.at + OFF;
    const w0 = ctx.cast.D3r.props.weapon;
    const twin = w0.clone(true); twin.visible = false; twin.traverse(o => { o.userData.compact = false; }); ctx.scene.add(twin);
    st.twin = twin; st.dropAt = at;
    const bl = MV.blows.find(b => b.name === 'the cut across his chest');
    const bp = bl ? move({ x: bl.point[0], z: bl.point[2] }) : { x: 0, z: 0 };
    st.fx = bl ? sparks(ctx, { at: { x: bp.x, y: bl.point[1], z: bp.z }, t0: bl.at + OFF, n: 18 }) : () => {};
    const slow = ctx.shot.slow;
    const sceneAt = f => { const t = ctx.shot.planAt + f / 30;
      if (!slow) return t;
      return t < slow.from ? t : t < slow.to ? slow.from + (t - slow.from) * slow.rate : slow.from + (slow.to - slow.from) * slow.rate + (t - slow.to); };
    let df = 0; while (df < 35 && sceneAt(df) < at - 1e-6) df++;
    // the sword's place on the frame it leaves his hand
    ctx.posedAt(df, st);
    const w = ctx.cast.D3r.props.weapon, p = new ctx.T.Vector3(), q = new ctx.T.Quaternion();
    w.getWorldPosition(p); w.getWorldQuaternion(q);
    const dir = [d.dir[0] * Math.cos(TH) + d.dir[1] * Math.sin(TH), -d.dir[0] * Math.sin(TH) + d.dir[1] * Math.cos(TH)];
    st.drop = ctx.A.dropPath({ from: { pos: p.clone(), quat: q.clone() }, at, ground: ctx.GY, dir, frames: 8, far: .45 });
    w.visible = true;
    return st;
  },
  cam(ctx, f, t, st) {
    const c = f <= 7 ? st.MV.cams.cut5(t - OFF) : st.MV.cams.slow5(t - OFF);
    const p = move({ x: c.pos.x, z: c.pos.z }), l = move({ x: c.look.x, z: c.look.z });
    const dx = p.x - l.x, dz = p.z - l.z, n = Math.hypot(dx, dz) || 1;
    return { pos: ctx.v(p.x + dx / n * .7, c.pos.y + .1, p.z + dz / n * .7), look: ctx.v(l.x, c.look.y + .1, l.z), fov: c.fov + 4, roll: c.roll };
  },
  pose(ctx, f, s, st) {
    ctx.cast.D3q.props.shield.visible = false;
    st.MV.direct.down(st.MV.warp.film(s - OFF));
    st.fx(s);
    const w = ctx.cast.D3r.props.weapon;
    if (s >= st.dropAt) {
      w.visible = false;
      const q = st.drop ? st.drop(s) : null;
      if (q) { st.twin.visible = true; st.twin.position.copy(q.pos); st.twin.quaternion.copy(q.quat); }
    } else { w.visible = true; st.twin.visible = false; }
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








