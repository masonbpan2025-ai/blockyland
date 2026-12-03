// R05 · S15 `champPass` · the Qi champion's blade ridden into the raider's board (BENCH_ANNOTATED.md R05).
import { champSetup, champPose, TC } from '../champ.js';
import { keyed } from '../lib.js';
const KEYS = [[0, [5.49, 2.67, 55.93], [8.46, 2.17, 53.37]], [4, [4.40, 2.67, 55.95], [6.94, 2.17, 53.40]], [7, [3.38, 2.67, 55.96], [5.92, 2.17, 53.41]], [17, [3.34, 2.67, 55.96], [5.92, 2.17, 53.41]]];
export default {
  id: 'R05', figs: ['QC', 'RC'], focus: { behind: 6 }, look: { expose: true },
  hide: () => ['qiChamp:0', 'rdChamp:0'],
  setup(ctx) {
    const st = champSetup(ctx, { check: true });
    // the lens keys ride with the raider: moved by the offset his track took in the blow's check
    const base = t => { const k = keyed(ctx, KEYS, (t - ctx.shot.planAt) * 30); k.pos.x += st.dx; k.pos.z += st.dz; k.look.x += st.dx; k.look.z += st.dz; return { ...k, fov: 40, roll: 0 }; };
    st.cam = ctx.CAM.impactCam(base, [{ t: TC, weight: 3, at: [5.92 + st.dx, ctx.GY + 2.17, 53.35 + st.dz], dir: [1, 0, .3], res: 'block' }]);
    st.fewR = ctx.fewLens(st.cam, ['RC'], { behind: 6 }); st.fewB = ctx.fewLens(st.cam, ['QC', 'RC'], { behind: 6 });
    return st;
  },
  // (the few's lens on the raider alone until QC rides into the picture: on cycle 1 QC's head beside the lens, out of the picture, stopped it to f/11 and the raider was soft)
  cam(ctx, f, t, st) { return (f < 5 ? st.fewR : st.fewB)(t); },
  pose(ctx, f, s, st) { champPose(ctx, s, st); },
  faces(ctx) {
    return [
      { f: 0, who: 'RC', emotion: 'alarm', snap: true, look: 'QC' }, { f: 4, who: 'RC', emotion: 'alarm', look: [-1, ctx.GY + 2.9, 53.6] },
      { f: 8, who: 'RC', emotion: 'surprise', blink: false }, { f: 11, who: 'RC', emotion: 'pain', look: null },
      { f: 0, who: 'QC', emotion: 'shout', snap: true, look: 'RC', blink: false }, { f: 12, who: 'QC', emotion: 'shout' },
    ];
  },
};
