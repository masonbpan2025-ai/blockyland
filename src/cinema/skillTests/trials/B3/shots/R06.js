// R06 · plan `champFall` · 30 frames · back over the croup; his horse runs on (BENCH_ANNOTATED.md, R06).
import * as T from 'three';
import { keyedCam, fitChampions, SS } from '../crew3-kit.js';

const DROP_S = 19.80;                                   // the board leaves his fist as he goes over (f3)

const ROWS = [
  [0, 7.36, .73, 60.54, 7.38, 1.10, 53.77],
  [9, 7.48, .73, 60.54, 7.38, 1.10, 53.77],
  [22, 7.65, .70, 59.69, 7.55, .94, 53.77],
  [29, 7.75, .65, 58.65, 7.77, .74, 53.77],
];

export default {
  id: 'R06',
  figs: ['RC', 'QC'],
  focus: { behind: 20 },
  look: { expose: true },
  hide() { return ['qiChamp:0', 'rdChamp:0']; },
  setup(ctx) {
    const J = fitChampions(ctx, 'R06');
    const lens = keyedCam(ctx, ROWS);
    const base = t => ({ ...lens((t - ctx.shot.planAt) * 30), fov: 42, roll: 0 });
    const st = { J, cam: ctx.CAM.impactCam(base, [{ t: 20.025, weight: 2, at: [7.98, ctx.GY, 53.77], dir: [-1, -1, 0], res: 'hit' }]) };
    // his board lets go of his fist at s = 19.80 and falls to the snow on his far (north) side, face up, a twin of it (as R10's sword)
    ctx.posedAt(3, st);
    const sh = ctx.cast.RC.props.shield; sh.updateMatrixWorld(true);
    const pos = sh.getWorldPosition(new T.Vector3()), quat = sh.getWorldQuaternion(new T.Quaternion()), scale = sh.getWorldScale(new T.Vector3());
    const twin = sh.clone(); twin.scale.copy(scale); twin.visible = false; ctx.scene.add(twin);
    const n0 = new T.Vector3(0, -1, 0).applyQuaternion(quat), up = new T.Vector3(0, 1, 0);
    const quat1 = new T.Quaternion().setFromUnitVectors(n0, up).multiply(quat);                 // the face up
    const p1 = new T.Vector3(pos.x, 0, pos.z - .9);
    twin.position.copy(p1); twin.quaternion.copy(quat1); twin.updateMatrixWorld(true);
    const lowest = new T.Box3().setFromObject(twin).min.y;                                       // rests on the snow, not in it
    p1.y = ctx.GY + .01 - lowest;
    twin.position.copy(pos); twin.quaternion.copy(quat); twin.updateMatrixWorld(true);
    const FR = 10;
    st.twin = twin; st.shield = sh;
    st.drop = s => { if (s < DROP_S) return null; const u = Math.min(1, (s - DROP_S) * 30 / FR), uu = u * u * (3 - 2 * u);
      const p = pos.clone().lerp(p1, u); p.y = pos.y + (p1.y - pos.y) * u * u; return { pos: p, quat: quat.clone().slerp(quat1, uu) }; };
    ctx.log('R06 board: from y ' + pos.y.toFixed(2) + ' to y ' + p1.y.toFixed(2) + ' at (' + p1.x.toFixed(2) + ', ' + p1.z.toFixed(2) + ')');
    return st;
  },
  cam(ctx, f, t, st) { return st.cam(t, f); },
  pose(ctx, f, s, st) {
    const J = st.J;
    // RC's horse runs on at the gallop, its saddle empty; RC falls off it (the unseat); QC rides on along his path
    ctx.horse.RC.visible = true; ctx.horse.RC.pose(J.PR.at(s));
    // the board arm flung out to his left as he goes over (gate G1, R06-1): his face shows beside the board, not behind it
    const q = J.fall(s);
    const out = { ...q, ...ctx.A.reach(ctx.cast.RC, q, { side: 'L', toward: [-.9, .3, .35], extend: .95 }) };
    const q2 = ctx.A.blendPose(q, out, SS(19.80, 20.00, s), ctx.cast.RC, true);
    ctx.poser('RC')(q2); ctx.R.finishFall(ctx.cast.RC, q2);
    ctx.ride('QC', J.PQ.at(s), { path: J.PQ, hands: 'left', t: s });
    const dp = st.drop && st.drop(s);
    if (dp) { st.shield.visible = false; st.twin.visible = true; st.twin.position.copy(dp.pos); st.twin.quaternion.copy(dp.quat); }
    else { if (st.shield) st.shield.visible = true; if (st.twin) st.twin.visible = false; }
  },
  faces(ctx) {
    return [
      { f: 0, who: 'RC', emotion: 'pain', snap: true, look: [7.4, ctx.GY + 1.2, 60.5], blink: false },
      { f: 10, who: 'RC', emotion: 'pain', look: [7.5, ctx.GY + .6, 60.5], blink: true },
      { f: 20, who: 'RC', emotion: 'pain', blink: false },
      { f: 24, who: 'RC', emotion: 'asleep' },
    ];
  },
};
