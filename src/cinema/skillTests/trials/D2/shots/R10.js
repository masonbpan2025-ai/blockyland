// R10 · S37 `f3b` + S38 `f3c` · 36 frames · the cut across his chest; slow: he goes down where he stands.
// The closed sword-fight test's act V (SWORD_FIGHT S10 cut5 + slow5) by its own moves, moved onto the field (c3-field.js):
// the long level cut across the raider's chest at 39.433 s, then 15 frames at a fifth; his sword leaves his hand (4 frames
// after the blow), he steps back and folds where he stands. Bodies on s, the lens on t: the harness's own slow motion.
import { fieldMoves } from '../c3-field.js';

const T0 = 17.0333;   // the test's time = the battle's s - T0

export default {
  id: 'R10',
  figs: ['D3q', 'D3r'],
  focus: { behind: 4 },
  hide: () => ['qiSkirm:3', 'rdSkirm:1'],
  setup(ctx) {
    const st = {};
    st.mv = fieldMoves(ctx, { q: 'D3q', r: 'D3r', X0: 4.72, Z0: 42.46, th: 1.04370, act5Step: true });
    const d = st.mv.MV.drops[0];
    st.sDrop = d.at + T0;   // the frame he lets go of his sword (the test's own drop)
    ctx.log('drop', st.sDrop);
    st.sNow = -Infinity;
    // step to the frame the sword leaves his hand: pose this shot forward a quarter frame at a time and read the weapon there
    for (let f = 8; f < 36; f += .25) { ctx.posedAt(f, st); if (st.sNow >= st.sDrop) break; }
    const W = ctx.cast.D3r.props.weapon;
    W.updateMatrixWorld(true);
    const pos = W.getWorldPosition(ctx.v(0, 0, 0));
    const quat = W.getWorldQuaternion(new ctx.T.Quaternion());
    const clone = W.clone();
    clone.visible = false;
    clone.userData.compact = false;
    clone.scale.copy(W.getWorldScale(ctx.v(0, 0, 0)));
    ctx.cast.D3r.parent.add(clone);
    st.W = W; st.clone = clone;
    st.drop = ctx.A.dropPath({ from: { pos, quat }, at: st.sDrop, ground: ctx.GY, dir: st.mv.dirOf(d.dir), frames: 8, far: .45 });
    ctx.log('drop from', `pos ${pos.x.toFixed(2)}, ${(pos.y - ctx.GY).toFixed(2)}, ${pos.z.toFixed(2)}`, 'dir', st.mv.dirOf(d.dir).map(x => x.toFixed(2)).join(','));
    const cut = st.mv.MV.blows.find(b => b.finisher);
    ctx.log('cut', cut.at + T0, '= f', ((cut.at + T0 - 39.2) * 30).toFixed(1), `depth ${cut.depth} along ${cut.along}`);
    const c0 = st.mv.camOf(st.mv.MV.cams.cut5(39.2 - T0));
    const c8 = st.mv.camOf(st.mv.MV.cams.slow5(39.4667 - T0));
    ctx.log('lens f0', `pos ${c0.pos.x.toFixed(2)}, ${(c0.pos.y - ctx.GY).toFixed(2)}, ${c0.pos.z.toFixed(2)}`, `fov ${c0.fov.toFixed(1)}`);
    ctx.log('lens f8', `pos ${c8.pos.x.toFixed(2)}, ${(c8.pos.y - ctx.GY).toFixed(2)}, ${c8.pos.z.toFixed(2)}`, `fov ${c8.fov.toFixed(1)}`);
    return st;
  },
  pose(ctx, f, s, st) {
    ctx.cast.D3q.props.shield.visible = false;
    st.mv.MV.direct.down(st.mv.MV.warp.film(s - T0));
    st.sNow = s;
    const { W, clone } = st;
    if (!W) return;   // (the setup's own step: the weapon is read before the twin exists)
    if (s >= st.sDrop) {
      W.visible = false;
      const p = st.drop(s);
      if (p) { clone.visible = true; clone.position.copy(p.pos); clone.quaternion.copy(p.quat); }
      else clone.visible = false;
    } else { W.visible = true; clone.visible = false; }
  },
  cam(ctx, f, t, st) {
    const tt = t - T0;
    return st.mv.camOf(f < 8 ? st.mv.MV.cams.cut5(tt) : st.mv.MV.cams.slow5(tt));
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
