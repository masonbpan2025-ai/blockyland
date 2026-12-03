// R10 · S37 + S38 `f3b`, `f3c` · plan 39.20-40.40 s · 36 frames · the cut across his chest; slow: he goes down where he stands (BENCH_ANNOTATED.md R10).
import { makeDuel } from '../duel.js';

const OFF = 17.0333, TH = 1.04370;

export default {
  id: 'R10', figs: ['D3q', 'D3r'], focus: { behind: 4 },
  hide() { return ['qiSkirm:3', 'rdSkirm:1']; },
  setup(ctx) {
    const D = makeDuel(ctx, { q: 'D3q', r: 'D3r', X: 4.72, Z: 42.46, th: TH, off: OFF, act5Step: true });
    const d = D.MV.drops?.[0];
    const st = { D, dropAt: d ? d.at + OFF : null, dropDir: d ? [d.dir[0] * Math.cos(TH) + d.dir[1] * Math.sin(TH), -d.dir[0] * Math.sin(TH) + d.dir[1] * Math.cos(TH)] : [1, 0], drop: null };
    const w = ctx.cast.D3r.props.weapon;
    if (w) { st.twin = w.clone(); st.twin.visible = false; st.twin.userData.compact = false; ctx.cast.D3r.parent.add(st.twin); }
    ctx.log('sword leaves his hand at s', st.dropAt);
    return st;
  },
  cam(ctx, f, t, st) { const c = st.D.camOf(f < 8 ? 'cut5' : 'slow5')(t); if (f >= 8) { c.fov *= 1.1; c.look.y += .15; } return c; },   // (the struck man's head was cut by the top edge on f9-f27, probe-cast)
  pose(ctx, f, s, st) {
    st.D.MV.direct.down(st.D.film(s));
    if (ctx.cast.D3q.props.shield) ctx.cast.D3q.props.shield.visible = false;
    const w = ctx.cast.D3r.props.weapon;
    if (!w || !st.twin || st.dropAt === null) return;
    if (s < st.dropAt) { st.twin.visible = false; return; }
    if (!st.drop) { w.updateMatrixWorld(true); st.twin.scale.copy(w.getWorldScale(ctx.v(1, 1, 1)));
      st.drop = ctx.A.dropPath({ from: { pos: w.getWorldPosition(ctx.v(0, 0, 0)), quat: w.getWorldQuaternion(new ctx.T.Quaternion()) }, at: st.dropAt, ground: ctx.GY, dir: st.dropDir, frames: 8, far: .45 }); }
    const d = st.drop(s); if (d) { w.visible = false; st.twin.visible = true; st.twin.position.copy(d.pos); st.twin.quaternion.copy(d.quat); }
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
