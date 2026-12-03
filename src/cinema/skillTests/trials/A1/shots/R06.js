// R06 · S16 `champFall` · back over the croup; his horse runs on (BENCH_ANNOTATED.md R06).
import { champSetup, champPose } from '../champ.js';
import { keyed } from '../lib.js';
const KEYS = [[0, [7.36, .73, 60.54], [7.38, 1.10, 53.77]], [9, [7.48, .73, 60.54], [7.38, 1.10, 53.77]], [22, [7.65, .70, 59.69], [7.55, .94, 53.77]], [29, [7.75, .65, 58.65], [7.77, .74, 53.77]]];
export default {
  id: 'R06', figs: ['RC', 'QC'], focus: { behind: 20 }, look: { expose: true },
  hide: () => ['qiChamp:0', 'rdChamp:0'],
  setup(ctx) {
    const st = champSetup(ctx, { check: true });
    const base = t => { const k = keyed(ctx, KEYS, (t - ctx.shot.planAt) * 30); k.pos.x += st.dx; k.pos.z += st.dz; k.look.x += st.dx; k.look.z += st.dz; return { ...k, fov: 42, roll: 0 }; };
    st.cam = ctx.CAM.impactCam(base, [{ t: 20.025, weight: 2, at: [7.98 + st.dx, ctx.GY, 53.77 + st.dz], dir: [-1, -1, 0], res: 'hit' }]);
    // his sword leaves his hand as he lands (optional in the plan)
    st.drop = null; st.dropMesh = null;
    try {
      champPose(ctx, 20.0, st); const w = ctx.cast.RC.props.weapon; ctx.cast.RC.updateMatrixWorld(true);
      const pos = w.getWorldPosition(ctx.v(0, 0, 0)), quat = w.getWorldQuaternion(new ctx.T.Quaternion());
      st.drop = ctx.A.dropPath({ from: { pos, quat }, at: 20.0, ground: ctx.GY, dir: [-1, 0], frames: 8, far: .45 });
      const m = w.clone(true); m.visible = false; m.userData.compact = false; ctx.cast.RC.parent.add(m); st.dropMesh = m;
    } catch (e) { ctx.log('drop skipped', String(e?.message ?? e)); }
    return st;
  },
  cam(ctx, f, t, st) { return st.cam(t); },
  pose(ctx, f, s, st) {
    champPose(ctx, s, st, { qcArm: false });
    const w = ctx.cast.RC.props.weapon, d = st.drop?.(s);
    if (st.dropMesh) { st.dropMesh.visible = !!d; if (d) { st.dropMesh.position.copy(d.pos); st.dropMesh.quaternion.copy(d.quat); } }
    w.visible = !d;
  },
  faces: [{ f: 0, who: 'RC', emotion: 'pain', snap: true, look: null, blink: false }, { f: 12, who: 'RC', emotion: 'pain' }, { f: 24, who: 'RC', emotion: 'asleep' }],
};
