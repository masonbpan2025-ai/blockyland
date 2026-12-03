// R10 · S37 + S38 `f3b`, `f3c` · the cut across his chest; slow: he goes down where he stands (BENCH_ANNOTATED.md R10):
// the closed sword-fight test's act V on the field.
import { swordSetup } from '../sword.js';
const OFF = 17.0333, TH = 1.04370;
export default {
  id: 'R10', figs: ['D3q', 'D3r'], focus: { behind: 4 },
  hide: () => ['qiSkirm:3', 'rdSkirm:1'],
  setup(ctx) {
    const st = swordSetup(ctx, { q: 'D3q', r: 'D3r', X0: 4.72, Z0: 42.46, th: TH, act5Step: true });
    // his sword leaves his hand (the test's own drop)
    st.drop = null; st.dropMesh = null;
    try {
      const d = st.MV.drops[0], sDrop = d.at + OFF, sl = ctx.shot.slow, planAt = ctx.shot.planAt;
      const sSlow = sl.at, dS = sDrop - sSlow, f = dS < 0 ? (sDrop - planAt) * 30 : dS < sl.frames / 30 * sl.rate ? (sSlow - planAt) * 30 + dS * 30 / sl.rate : (sSlow - planAt) * 30 + sl.frames + (dS - sl.frames / 30 * sl.rate) * 30;
      st.sDrop = sDrop; st.fDrop = f;
      ctx.posedAt(f, st);
      const w = ctx.cast.D3r.props.weapon; ctx.cast.D3r.updateMatrixWorld(true);
      const pos = w.getWorldPosition(ctx.v(0, 0, 0)), quat = w.getWorldQuaternion(new ctx.T.Quaternion());
      const c = Math.cos(TH), s = Math.sin(TH), dir = [d.dir[0] * c + d.dir[1] * s, -d.dir[0] * s + d.dir[1] * c];
      st.drop = ctx.A.dropPath({ from: { pos, quat }, at: sDrop, ground: ctx.GY, dir, frames: 8, far: .45 });
      const m = w.clone(true); m.visible = false; m.userData.compact = false; m.traverse(o => { o.userData.compact = false; }); ctx.cast.D3r.parent.add(m); st.dropMesh = m;
      ctx.log('drop', { s: +sDrop.toFixed(3), f: +f.toFixed(1) });
    } catch (e) { ctx.log('drop skipped', String(e?.message ?? e)); }
    return st;
  },
  cam(ctx, f, t, st) { return st.cam(f < 8 ? 'cut5' : 'slow5', t - OFF); },
  pose(ctx, f, s, st) {
    ctx.cast.D3q.props.shield.visible = false;
    st.MV.direct.down(st.MV.warp.film(s - OFF));
    const w = ctx.cast.D3r.props.weapon, d = st.drop && s >= st.sDrop ? st.drop(s) : null;
    if (st.dropMesh) { st.dropMesh.visible = !!d; if (d) { st.dropMesh.position.copy(d.pos); st.dropMesh.quaternion.copy(d.quat); } }
    w.visible = !d;
  },
  faces: [
    { f: 0, who: 'D3q', emotion: 'alarm', snap: true, look: 'D3r' }, { f: 3, who: 'D3q', emotion: 'shout', blink: false },
    { f: 0, who: 'D3r', emotion: 'fury', snap: true, look: 'D3q' }, { f: 7, who: 'D3r', emotion: 'surprise', look: null, blink: false },
    { f: 27, who: 'D3r', emotion: 'pain', blink: false }, { f: 34, who: 'D3r', emotion: 'asleep' },
  ],
};
