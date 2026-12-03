// R10 · plan `f3b` + `f3c` · 36 frames · the cut across his chest; slow: he goes down where he stands (BENCH_ANNOTATED.md
// R10; model: SWORD_FIGHT S10 cut5 and slow5). The closed test's act V, moved to the field by duel.js. The clock is
// s = t outside the slow motion; the harness runs s at a fifth from f8 (ctx.shot.slow). The lens is on t, never on s.
import { makeDuel } from '../duel.js';

const OFF = 17.0333, TH = 1.04370;

export default {
  id: 'R10',
  figs: ['D3q', 'D3r'],
  focus: { behind: 4 },
  setup(ctx) {
    const D = makeDuel(ctx, { q: 'D3q', r: 'D3r', x0: 4.72, z0: 42.46, th: TH, off: OFF, act5Step: true });
    const r3 = v => [v.x, v.y, v.z].map(a => +a.toFixed(2));
    const a = D.camOf(D.MV.cams.cut5, ctx.shot.planAt - OFF), b = D.camOf(D.MV.cams.slow5, ctx.shot.planAt + 35 / 30 - OFF);
    ctx.log('lens f0 pos', r3(a.pos), 'f35 pos', r3(b.pos));
    // his sword leaves his hand: the test's own drop, on the field
    const d = D.MV.drops[0], sDrop = d.at + OFF, W = ctx.cast.D3r.props.weapon;
    const dir = [d.dir[0] * Math.cos(TH) + d.dir[1] * Math.sin(TH), -d.dir[0] * Math.sin(TH) + d.dir[1] * Math.cos(TH)];
    D.MV.direct.down(D.MV.warp.film(sDrop - OFF));                                  // pose the pair at the let-go, on the field
    ctx.cast.D3r.updateMatrixWorld(true);
    const pos = W.getWorldPosition(new ctx.T.Vector3()), quat = W.getWorldQuaternion(new ctx.T.Quaternion()), scale = W.getWorldScale(new ctx.T.Vector3());
    const drop = ctx.A.dropPath({ from: { pos, quat }, at: sDrop, ground: ctx.GY, dir, frames: 8, far: .45 });
    const clone = W.clone(); clone.scale.copy(scale); clone.visible = false; ctx.cast.D3r.parent.add(clone);
    ctx.log('let-go sDrop', +sDrop.toFixed(3), 'at shot frame', +((sDrop - ctx.shot.planAt) * 30).toFixed(1));
    return { D, drop, clone, sDrop };
  },
  hide: () => ['qiSkirm:3', 'rdSkirm:1'],
  cam(ctx, f, t, st) {
    return f < 8 ? st.D.camOf(st.D.MV.cams.cut5, t - OFF) : st.D.camOf(st.D.MV.cams.slow5, t - OFF);
  },
  pose(ctx, f, s, st) {
    st.D.MV.direct.down(st.D.MV.warp.film(s - OFF));
    ctx.cast.D3q.props.shield.visible = false;
    const W = ctx.cast.D3r.props.weapon, p = s >= st.sDrop ? st.drop(s) : null;
    W.visible = !p; st.clone.visible = !!p;
    if (p) { st.clone.position.copy(p.pos); st.clone.quaternion.copy(p.quat); }
  },
  faces: [
    { f: 0, who: 'D3q', emotion: 'alarm', look: 'D3r', snap: true },
    { f: 3, who: 'D3q', emotion: 'shout', blink: false },
    { f: 0, who: 'D3r', emotion: 'fury', look: 'D3q', snap: true },
    { f: 7, who: 'D3r', emotion: 'surprise', look: null, blink: false },
    { f: 27, who: 'D3r', emotion: 'pain', blink: false },
    { f: 34, who: 'D3r', emotion: 'asleep' },
  ],
};
