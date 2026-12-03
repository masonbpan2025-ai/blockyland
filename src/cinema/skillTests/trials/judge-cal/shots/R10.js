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
    // JUDGE-CAL PLANT (blade-throw): the way the cut throws him: from the winner to him, on the cut's frame (f7)
    D.MV.direct.down(D.MV.warp.film(ctx.shot.planAt + 7 / 30 - OFF));
    const qp = ctx.cast.D3q.position, rp = ctx.cast.D3r.position; let ux = rp.x - qp.x, uz = rp.z - qp.z; const n = Math.hypot(ux, uz) || 1;
    const throwDir = [ux / n, uz / n];
    ctx.log('throw way', throwDir.map(x => +x.toFixed(3)));
    return { D, drop, clone, sDrop, throwDir };
  },
  hide: () => ['qiSkirm:3', 'rdSkirm:1'],
  cam(ctx, f, t, st) {
    if (f < 8) return st.D.camOf(st.D.MV.cams.cut5, t - OFF);
    const c = st.D.camOf(st.D.MV.cams.slow5, t - OFF);
    const [ux, uz] = st.throwDir;
    return { ...c, fov: c.fov * 1.3, look: ctx.v(c.look.x + ux * .8, c.look.y + .25, c.look.z + uz * .8) };   // (JUDGE-CAL: a wider lens from f8, turned a little after him, keeps the thrown man in the picture)
  },
  pose(ctx, f, s, st) {
    st.D.MV.direct.down(st.D.MV.warp.film(s - OFF));
    // JUDGE-CAL PLANT (blade-throw): from the frame after the cut he is thrown back through the air (up to 0.85 m off the
    // snow, 0.7 m back, tipped back 30 degrees), on the film's frames so the slow motion shows him in the air; down at f29
    if (f > 7) {
      const g = ctx.cast.D3r, [ux, uz] = st.throwDir, k = Math.min(1, (f - 7) / 22);
      const lift = .85 * Math.sin(Math.PI * k), back = .7 * (1 - (1 - k) ** 1.5), tilt = .52 * Math.sin(Math.PI * Math.min(1, k * 1.1));
      g.position.x += ux * back; g.position.z += uz * back; g.position.y += lift;
      g.quaternion.premultiply(new ctx.T.Quaternion().setFromAxisAngle(new ctx.T.Vector3(-uz, 0, ux), -tilt));
    }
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
