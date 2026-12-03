// R06 · S16 champFall · back over the croup; his horse runs on (BENCH_ANNOTATED R06).
import { joust, lerpKeys } from '../joust.js';
const POS = [[0, [7.36, .73, 60.54]], [9, [7.48, .73, 60.54]], [22, [7.65, .70, 59.69]], [29, [7.75, .65, 58.65]]];
const LOOK = [[0, [7.38, 1.10, 53.77]], [9, [7.38, 1.10, 53.77]], [22, [7.55, .94, 53.77]], [29, [7.77, .74, 53.77]]];
export default {
  id: 'R06', figs: ['RC', 'QC'], focus: { behind: 20 }, look: { expose: true },
  hide: () => ['qiChamp:0', 'rdChamp:0'],
  setup(ctx) {
    const j = joust(ctx), at = ctx.shot.planAt, GY = ctx.GY;
    const base = t => { const f = (t - at) * 30, p = lerpKeys(POS, f), l = lerpKeys(LOOK, f); return { pos: ctx.v(p[0], GY + p[1], p[2]), look: ctx.v(l[0], GY + l[1], l[2]), fov: 42, roll: 0 }; };
    return { j, camFn: ctx.CAM.impactCam(base, [{ t: 20.025, weight: 2, at: [7.98, GY, 53.77], dir: [-1, -1, 0], res: 'hit' }]) };
  },
  cam(ctx, f, t, st) { return st.camFn(t); },
  pose(ctx, f, s, st) {
    const j = st.j;
    ctx.horse.RC.visible = true; ctx.horse.RC.pose(j.PR.at(s));
    const q = j.fall(s); ctx.poser('RC')(q); ctx.R.finishFall(ctx.cast.RC, q);
    ctx.ride('QC', j.PQ.at(s), { path: j.PQ, hands: 'left', extra: j.cut(s), t: s });
  },
  faces() {
    return [{ f: 0, who: 'RC', emotion: 'pain', snap: true, look: null, blink: false }, { f: 12, who: 'RC', emotion: 'pain' }, { f: 24, who: 'RC', emotion: 'asleep' }];
  },
};
