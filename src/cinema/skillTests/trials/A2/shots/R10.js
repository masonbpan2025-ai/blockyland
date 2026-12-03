// R10 · S37 + S38 f3b + f3c · the cut across his chest; slow: he goes down where he stands (BENCH_ANNOTATED R10): act V of the closed test, on the field.
import { duel } from '../duel.js';
const OFF = 17.0333, TH = 1.04370;
export default {
  id: 'R10', figs: ['D3q', 'D3r'], focus: { behind: 4 }, look: { expose: true },
  hide: () => ['qiSkirm:3', 'rdSkirm:1'],
  setup(ctx) {
    const D = duel(ctx, { q: 'D3q', r: 'D3r', ox: 4.72, oz: 42.46, th: TH, offset: OFF, act5Step: true });
    const { MV } = D, st = { D };
    // his sword leaves his hand (the test's own drop): a twin of it falls where the held one is hidden
    const d = MV.drops[0], sDrop = d.at + OFF, w = ctx.cast.D3r.props.weapon;
    ctx.cast.D3q.props.shield.visible = false;
    MV.direct.down(MV.warp.film(sDrop - OFF)); w.parent.updateWorldMatrix(true, false); w.updateWorldMatrix(true, false);
    const pos = w.getWorldPosition(new ctx.T.Vector3()), quat = w.getWorldQuaternion(new ctx.T.Quaternion());
    const c = Math.cos(TH), s_ = Math.sin(TH), dir = [d.dir[0] * c + d.dir[1] * s_, -d.dir[0] * s_ + d.dir[1] * c];
    st.path = ctx.A.dropPath({ from: { pos, quat }, at: sDrop, ground: ctx.GY, dir, frames: 8, far: .45 });
    st.twin = w.clone(true); st.twin.visible = false; st.twin.userData.compact = false; ctx.cast.D3r.parent.add(st.twin);
    st.w = w;
    return st;
  },
  cam(ctx, f, t, st) { return st.D.cam(f < 8 ? 'cut5' : 'slow5', t); },
  pose(ctx, f, s, st) {
    ctx.cast.D3q.props.shield.visible = false;
    st.D.MV.direct.down(st.D.clock(s));
    ctx.cast.D3q.props.shield.visible = false;
    const p = st.path(s);
    if (p) {
      st.w.visible = false; const tw = st.twin; tw.visible = true;
      tw.matrixAutoUpdate = false; tw.parent.updateWorldMatrix(true, false);
      tw.matrix.compose(p.pos, p.quat, tw.scale); tw.matrixWorld.copy(tw.matrix); tw.updateMatrixWorld(true);
    } else { st.twin.visible = false; st.w.visible = true; }
  },
  faces: [
    { f: 0, who: 'D3q', emotion: 'alarm', snap: true, look: 'D3r' }, { f: 3, who: 'D3q', emotion: 'shout', blink: false },
    { f: 0, who: 'D3r', emotion: 'fury', snap: true, look: 'D3q' }, { f: 7, who: 'D3r', emotion: 'surprise', look: null, blink: false },
    { f: 27, who: 'D3r', emotion: 'pain', blink: false }, { f: 34, who: 'D3r', emotion: 'asleep' },
  ],
};
