// R06 · S16 `champFall` · back over the croup; his horse runs on (BENCH_ANNOTATED.md R06).
import { keyed } from '../util.js';
import { buildJoust, poseJoust, makeBoardDrop } from '../joust.js';
const KEYS = [
  [0, [7.36, .73, 60.54], [7.38, 1.10, 53.77]],
  [9, [7.48, .73, 60.54], [7.38, 1.10, 53.77]],
  [22, [7.65, .70, 59.69], [7.55, .94, 53.77]],
  [29, [7.75, .65, 58.65], [7.77, .74, 53.77]],
];
export default {
  id: 'R06', figs: ['RC', 'QC'], focus: { behind: 20 }, look: { expose: true },
  setup(ctx) {
    const st = { J: buildJoust(ctx) };   // R05's lane and blow (SHARED), the same fall
    st.drop = makeBoardDrop(ctx, st.J, (st.J.fall.land - ctx.shot.planAt) * 30);
    ctx.log(`fall: land ${st.J.fall.land.toFixed(3)} rest ${st.J.fall.rest.toFixed(3)} spot ${st.J.fall.spot.map(x => x.toFixed(2)).join(',')}`);
    const lens = keyed(ctx, KEYS);
    st.cam = ctx.CAM.impactCam(t => ({ ...lens((t - ctx.shot.planAt) * 30), fov: 42, roll: 0 }), [{ t: st.J.fall.land, weight: 2, at: [st.J.fall.spot[0], ctx.GY, st.J.fall.spot[2]], dir: [-1, -1, 0], res: 'hit' }]);
    return st;
  },
  hide() { return ['qiChamp:0', 'rdChamp:0']; },
  cam(ctx, f, t, st) { return st.cam(t); },
  pose(ctx, f, s, st) { poseJoust(ctx, s, st.J); st.drop?.pose(s); },
  faces: [
    { f: 0, who: 'RC', emotion: 'pain', snap: true, look: null, blink: false }, { f: 13, who: 'RC', emotion: 'pain' }, { f: 24, who: 'RC', emotion: 'asleep' },
    { f: 0, who: 'QC', emotion: 'fury', snap: true },
  ],
};
