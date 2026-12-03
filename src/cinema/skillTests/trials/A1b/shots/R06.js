// R06 · S16 `champFall` · plan 19.70-20.70 s · 30 frames · back over the croup; his horse runs on (BENCH_ANNOTATED.md R06).
import { makeJoust, poseRC } from '../joust.js';

const KEYS = [
  [0, [7.36, .73, 60.54], [7.38, 1.10, 53.77]],
  [9, [7.48, .73, 60.54], [7.38, 1.10, 53.77]],
  [22, [7.65, .70, 59.69], [7.55, .94, 53.77]],
  [29, [7.75, .65, 58.65], [7.77, .74, 53.77]],
];

export default {
  id: 'R06', figs: ['RC', 'QC'], focus: { behind: 20 }, look: { expose: true },
  hide() { return ['qiChamp:0', 'rdChamp:0']; },
  setup(ctx) {
    const J = makeJoust(ctx);
    // his sword leaves his hand as he lands (optional in the plan): the drop is solved on the first frame drawn after 20.00 s
    const w = ctx.cast.RC.props.weapon, twin = w ? w.clone() : null;
    if (twin) { twin.visible = false; twin.userData.compact = false; ctx.cast.RC.parent.add(twin); }
    return { J, twin, drop: null };
  },
  cam(ctx, f, t) {
    const G = ctx.GY, base = tt => {
      const ff = (tt - ctx.shot.planAt) * 30; let i = 0; while (i < KEYS.length - 2 && ff > KEYS[i + 1][0]) i++;
      const [f0, p0, l0] = KEYS[i], [f1, p1, l1] = KEYS[i + 1], k = ctx.clamp((ff - f0) / (f1 - f0));
      const L = (a, b) => ctx.v(a[0] + (b[0] - a[0]) * k, G + a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k);
      return { pos: L(p0, p1), look: L(l0, l1), fov: 42, roll: 0 };
    };
    return ctx.CAM.impactCam(base, [{ t: 20.025, weight: 2, at: [7.98, G, 53.77], dir: [-1, -1, 0], res: 'hit' }])(t);
  },
  pose(ctx, f, s, st) {
    const J = st.J;
    ctx.ride('QC', J.PQ.at(s), { path: J.PQ, hands: 'left', t: s });
    poseRC(ctx, s, J);
    const w = ctx.cast.RC.props.weapon;
    if (!w || !st.twin) return;
    if (s < 20.0) { w.visible = true; st.twin.visible = false; return; }
    if (!st.drop) { w.updateMatrixWorld(true); const pos = w.getWorldPosition(ctx.v(0, 0, 0)), quat = w.getWorldQuaternion(new ctx.T.Quaternion());
      st.twin.scale.copy(w.getWorldScale(ctx.v(1, 1, 1)));
      st.drop = ctx.A.dropPath({ from: { pos, quat }, at: 20.0, ground: ctx.GY, dir: [-1, 0], frames: 8, far: .45 }); }
    const d = st.drop(s);
    if (d) { w.visible = false; st.twin.visible = true; st.twin.position.copy(d.pos); st.twin.quaternion.copy(d.quat); }
  },
  faces: [
    { f: 0, who: 'RC', emotion: 'pain', snap: true, look: null, blink: false },
    { f: 24, who: 'RC', emotion: 'asleep' },
    { f: 0, who: 'QC', emotion: 'fury', snap: true },
  ],
};
