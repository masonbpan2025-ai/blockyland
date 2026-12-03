// R06 · S16 `champFall` · 30 frames · back over the croup; his horse runs on
// (model: HORSE_RIDING S10 fall6, on6). The same pass as R05, from the same c2-joust.js (and the same DZ correction).
'use strict';
import { joust } from '../c2-joust.js';

const keyed = (keys, f) => {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (f <= keys[i][0]) {
    const k = (f - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0]);
    return keys[i - 1][1].map((a, j) => a + (keys[i][1][j] - a) * k);
  }
  return keys[keys.length - 1][1];
};

const POS = [[0, [7.36, .73, 60.54]], [9, [7.48, .73, 60.54]], [22, [7.65, .70, 59.69]], [29, [7.75, .65, 58.65]]];
const LOOK = [[0, [7.38, 1.10, 53.77]], [9, [7.38, 1.10, 53.77]], [22, [7.55, .94, 53.77]], [29, [7.77, .74, 53.77]]];

export default {
  id: 'R06',
  figs: ['RC', 'QC'],
  focus: { behind: 20 },
  look: { expose: true },
  hide: () => ['qiChamp:0', 'rdChamp:0'],

  setup(ctx) {
    const st = { ...joust(ctx) };
    ctx.log('fall land', +st.fall.land.toFixed(3), 'rest', +st.fall.rest.toFixed(3), 'spot', st.fall.spot.map(x => +x.toFixed(2)), 'f', +((st.fall.land - ctx.shot.planAt) * 30).toFixed(1), '/', +((st.fall.rest - ctx.shot.planAt) * 30).toFixed(1));
    const base = t => {
      const f = (t - ctx.shot.planAt) * ctx.FPS;
      const [px, py, pz] = keyed(POS, f), [lx, ly, lz] = keyed(LOOK, f);
      return { pos: ctx.v(px, ctx.GY + py, pz), look: ctx.v(lx, ctx.GY + ly, lz), fov: 42, roll: 0 };
    };
    st.cam = ctx.CAM.impactCam(base, [{ t: 20.025, weight: 2, at: [7.98, 3, 53.77], dir: [-1, -1, 0], res: 'hit' }]);
    return st;
  },

  // the few's lens on the man who hit the snow: from the landing (f10) on, the focus is his head bone, not a face point
  // 0.3 m off it (his head is thrown back, and the lens left his face soft).
  cam(ctx, f, t, st) {
    const c = ctx.fewLens(st.cam, ['RC'], { behind: 20 })(t);
    if (f >= 10) {
      const head = ctx.cast.RC.head.getWorldPosition(ctx.v(0, 0, 0));
      c.lens = c.lens ? { ...c.lens, focus: head } : { fstop: .6, focus: head };
    }
    return c;
  },

  pose(ctx, f, s, st) {
    ctx.horse.RC.pose(st.PR.at(s));
    ctx.horse.RC.visible = true;
    const q = st.fall(s);
    ctx.poser('RC')(q);
    ctx.R.finishFall(ctx.cast.RC, q);
    ctx.ride('QC', st.PQ.at(s), { path: st.PQ, hands: 'left', t: s });
  },

  faces: [
    { f: 0, who: 'RC', emotion: 'pain', look: null, snap: true, blink: false },
    { f: 12, who: 'RC', emotion: 'pain' },
    { f: 24, who: 'RC', emotion: 'asleep' },
  ],
};
