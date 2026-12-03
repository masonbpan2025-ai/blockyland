// R10 · S37 `f3b` + S38 `f3c` · plan 39.20-40.40 s · 36 frames · the cut across his chest; slow: he goes down (BENCH_ANNOTATED.md, R10).
// The closed sword-fight test's act V (createMoves, act5Step) on this field; its cut5 lens to frame 7, slow5 from 8; his
// sword let go and dropped as a twin (dropPath) from the battle time of the drop.
import * as T from 'three';
import { setupPair, framePair, fieldCam } from '../crew2-pair.js';

const CFG = { q: 'D3q', r: 'D3r', th: 1.04370, ox: 4.72, oz: 42.46, off: 17.0333, scene: 'down', board: false, act5Step: true };

export default {
  id: 'R10',
  figs: ['D3q', 'D3r'],
  focus: { behind: 4 },
  hide: () => ['qiSkirm:3', 'rdSkirm:1'],
  setup(ctx) {
    const st = setupPair(ctx, CFG);
    const d = st.MV.drops[0], sd = d.at + CFG.off;                          // the drop, in the battle's time s
    framePair(ctx, st, sd);                                                // the sword where it leaves the hand
    const w = ctx.cast.D3r.props.weapon; ctx.cast.D3r.updateMatrixWorld(true);
    const pos = w.getWorldPosition(new T.Vector3()), quat = w.getWorldQuaternion(new T.Quaternion()), scale = w.getWorldScale(new T.Vector3());
    const c = Math.cos(CFG.th), s = Math.sin(CFG.th), dir = [d.dir[0] * c + d.dir[1] * s, -d.dir[0] * s + d.dir[1] * c];
    const twin = w.clone(); twin.scale.copy(scale); twin.visible = false; ctx.scene.add(twin);
    st.twin = twin; st.weapon = w;
    st.drop = ctx.A.dropPath({ from: { pos, quat }, at: sd, ground: ctx.GY, dir, frames: 8, far: .45 });
    return st;
  },
  cam(ctx, f, t, st) {
    const c = f < 8 ? st.MV.cams.cut5(t - CFG.off) : st.MV.cams.slow5(t - CFG.off);
    return fieldCam(ctx, st, c);
  },
  pose(ctx, f, s, st) {
    framePair(ctx, st, s);
    const dp = st.drop(s);
    if (dp) { st.weapon.visible = false; st.twin.visible = true; st.twin.position.copy(dp.pos); st.twin.quaternion.copy(dp.quat); }
    else { st.weapon.visible = true; st.twin.visible = false; }
  },
  faces: [
    { f: 0, who: 'D3q', emotion: 'alarm', look: 'D3r', snap: true, blink: false },
    { f: 3, who: 'D3q', emotion: 'shout', look: 'D3r', blink: false },
    { f: 0, who: 'D3r', emotion: 'fury', look: 'D3q', snap: true, blink: false },
    { f: 7, who: 'D3r', emotion: 'surprise', look: null, blink: false },
    { f: 27, who: 'D3r', emotion: 'pain', look: 'D3q', blink: false },
    { f: 34, who: 'D3r', emotion: 'asleep', look: 'D3q' },
  ],
};
