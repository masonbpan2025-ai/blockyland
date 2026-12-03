// R10 · S37 `f3b` + S38 `f3c` · 36 frames · the cut across his chest; slow: he goes down where he stands
// (model: SWORD_FIGHT S10 cut5, slow5). The closed test's act V; the harness's own slow motion runs s at a fifth from f8,
// his sword leaves his hand about f13, and he is flat on his back about f33.
import { createMoves } from '../../../swordFightMoves.js';

const TH = 1.04370, X0 = 4.72, Z0 = 42.46, T0 = 17.0333;

export default {
  id: 'R10',
  figs: ['D3q', 'D3r'],
  focus: { behind: 4 },
  hide() { return ['qiSkirm:3', 'rdSkirm:1']; },
  setup(ctx) {
    const field = w => ({ ...w, x: X0 + w.x * Math.cos(TH) + w.z * Math.sin(TH), z: Z0 - w.x * Math.sin(TH) + w.z * Math.cos(TH), yaw: w.yaw + TH });
    const st = { solving: true, field, clone: null, path: null, dropAt: null };
    const q = ctx.cast.D3q, r = ctx.cast.D3r;
    q.props.shield.visible = false;
    const poseCb = (fig, w, t, k) => { const name = fig === q ? 'D3q' : 'D3r'; ctx.act(name, st.solving ? w : field(w), t, k); };
    const MV = createMoves({ balin: q, raider: r }, { GY: ctx.GY, pose: poseCb, act5Step: true });
    st.solving = false; st.MV = MV;
    const d = MV.drops[0];
    st.dropAt = d.at + T0;
    st.dropDir = [d.dir[0] * Math.cos(TH) + d.dir[1] * Math.sin(TH), -d.dir[0] * Math.sin(TH) + d.dir[1] * Math.cos(TH)];
    ctx.log('R10 slow5 lens (f8-f35) turned +40 deg about its look: facesLens true on 5 of 6 script frames (f12-f28), f8 60 deg');
    return st;
  },
  cam(ctx, f, t, st) {
    const c = f <= 7 ? st.MV.cams.cut5(t - T0) : st.MV.cams.slow5(t - T0);
    const mv = p => ctx.v(X0 + p.x * Math.cos(TH) + p.z * Math.sin(TH), p.y, Z0 - p.x * Math.sin(TH) + p.z * Math.cos(TH));
    const pos = mv(c.pos), look = mv(c.look);
    // review-2: turn the slow5 lens about its own look, so the struck man's face is toward the lens as he goes back. The
    // script's search (-40..40) gives 5 of 6 checks at +40 (f12-f28 faces 52-56 degrees, both head boxes inside and apart).
    if (f < 8) return { pos, look, fov: c.fov ?? 40, roll: c.roll ?? 0 };
    const a = 40 * Math.PI / 180, dx = pos.x - look.x, dz = pos.z - look.z;
    return {
      pos: ctx.v(look.x + dx * Math.cos(a) - dz * Math.sin(a), pos.y, look.z + dx * Math.sin(a) + dz * Math.cos(a)),
      look, fov: c.fov ?? 40, roll: c.roll ?? 0,
    };
  },
  pose(ctx, f, s, st) {
    st.MV.direct.down(st.MV.warp.film(s - T0));
    ctx.cast.D3q.props.shield.visible = false;
    const w = ctx.cast.D3r.props.weapon;
    if (!st.path && w.visible && s >= st.dropAt) {
      w.updateMatrixWorld(true);
      const pos = w.getWorldPosition(ctx.v(0, 0, 0)), quat = w.getWorldQuaternion(new ctx.T.Quaternion());
      st.path = ctx.A.dropPath({ from: { pos, quat }, at: s, ground: ctx.GY, dir: st.dropDir, frames: 8, far: .45 });
      w.visible = false;
      st.clone = w.clone(true); st.clone.traverse(o => { o.userData.compact = false; }); st.clone.visible = false;
      ctx.cast.D3r.parent.add(st.clone);
    }
    if (st.path && st.clone) { const p = st.path(s); if (p) { st.clone.visible = true; st.clone.position.copy(p.pos); st.clone.quaternion.copy(p.quat); } }
  },
  faces: [
    { f: 0, who: 'D3q', emotion: 'alarm', snap: true, look: 'D3r' },
    { f: 3, who: 'D3q', emotion: 'shout', blink: false },
    { f: 0, who: 'D3r', emotion: 'fury', snap: true, look: 'D3q' },
    { f: 7, who: 'D3r', emotion: 'surprise', look: 'D3q', blink: false },
    { f: 12, who: 'D3r', emotion: 'pain', blink: false },
    { f: 27, who: 'D3r', emotion: 'pain', blink: false },
    { f: 34, who: 'D3r', emotion: 'asleep' },
  ],
};
