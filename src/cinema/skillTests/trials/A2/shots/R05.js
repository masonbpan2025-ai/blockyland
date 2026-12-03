// R05 · S15 champPass · the Qi champion's blade ridden into the raider's board (BENCH_ANNOTATED R05).
import { joust, lerpKeys } from '../joust.js';
const POS = [[0, [5.49, 2.67, 55.93]], [4, [4.40, 2.67, 55.95]], [7, [3.38, 2.67, 55.96]], [17, [3.34, 2.67, 55.96]]];
const LOOK = [[0, [8.46, 2.17, 53.37]], [4, [6.94, 2.17, 53.40]], [7, [5.92, 2.17, 53.41]], [17, [5.92, 2.17, 53.41]]];
export default {
  id: 'R05', figs: ['QC', 'RC'], focus: { behind: 6 }, look: { expose: true },
  hide: () => ['qiChamp:0', 'rdChamp:0'],
  setup(ctx) {
    const j = joust(ctx), at = ctx.shot.planAt;
    const base = t => { const f = (t - at) * 30, p = lerpKeys(POS, f), l = lerpKeys(LOOK, f); return { pos: ctx.v(p[0], ctx.GY + p[1], p[2]), look: ctx.v(l[0], ctx.GY + l[1], l[2]), fov: 40, roll: 0 }; };
    return { j, camFn: ctx.CAM.impactCam(base, [{ t: 19.3333, weight: 3, at: [5.92, ctx.GY + 2.17, 53.35], dir: [1, 0, .3], res: 'block' }]) };
  },
  cam(ctx, f, t, st) { return st.camFn(t); },
  pose(ctx, f, s, st) {
    const j = st.j;
    ctx.ride('QC', j.PQ.at(s), { path: j.PQ, hands: 'left', extra: j.cut(s), t: s });
    if (s < j.TC + 1 / 30) ctx.ride('RC', j.PR.at(s), { path: j.PR, hands: 'none', extra: j.BRACE, t: s });
    else {
      ctx.horse.RC.visible = true; ctx.horse.RC.pose(j.PR.at(s));
      const q = j.fall(s); ctx.poser('RC')(q); ctx.R.finishFall(ctx.cast.RC, q);
    }
  },
  faces(ctx) {
    return [
      { f: 0, who: 'RC', emotion: 'alarm', snap: true, look: 'QC' }, { f: 4, who: 'RC', emotion: 'alarm', look: [-1, ctx.GY + 2.9, 53.6] },
      { f: 8, who: 'RC', emotion: 'surprise', blink: false }, { f: 11, who: 'RC', emotion: 'pain', look: null },
      { f: 0, who: 'QC', emotion: 'shout', snap: true, look: 'RC', blink: false }, { f: 12, who: 'QC', emotion: 'fury' },
    ];
  },
};
