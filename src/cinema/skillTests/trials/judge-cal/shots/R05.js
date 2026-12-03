// R05 · plan `champPass` · 18 frames · the Qi champion's blade ridden into the raider's board (block lines 280-345).
// The joust (saddle.js) is shared with R06. Model: HORSE_RIDING S10 pass6, CAMERA_SHOTS S18 board3.
import { joust, lerpKeys } from '../saddle.js';

// the board lens, keyed in frames: [f, [px, py above the snow, pz, lx, ly above the snow, lz]]
const LENS = [
  [0, [5.49, 2.67, 55.93, 8.46, 2.17, 53.37]],
  [4, [4.40, 2.67, 55.95, 6.94, 2.17, 53.40]],
  [7, [3.38, 2.67, 55.96, 5.92, 2.17, 53.41]],
  [17, [3.34, 2.67, 55.96, 5.92, 2.17, 53.41]],
];

export default {
  id: 'R05',
  figs: ['QC', 'RC'],
  focus: { behind: 6 },
  look: { expose: true },
  hide() { return ['qiChamp:0', 'rdChamp:0']; },
  setup(ctx) {
    const J = joust(ctx), G = ctx.GY;
    const base = t => {
      const k = lerpKeys(LENS, (t - ctx.shot.planAt) * 30);
      return { pos: ctx.v(k[0], G + k[1], k[2]), look: ctx.v(k[3], G + k[4], k[5]), fov: 40, roll: 0 };
    };
    const cam = ctx.CAM.impactCam(base, [{ t: 19.3333, weight: 3, at: [5.92, G + 2.17, 53.35], dir: [1, 0, .3], res: 'block' }]);
    return { J, cam };
  },
  cam(ctx, f, t, st) { return st.cam(t); },
  pose(ctx, f, s, st) {
    const J = st.J;
    ctx.ride('QC', J.PQ.at(s), { path: J.PQ, hands: 'left', extra: J.cut(s), t: s });
    if (s < J.tc + 1 / 30) ctx.ride('RC', J.PR.at(s), { path: J.PR, hands: 'none', extra: J.BRACE, t: s });
    else {
      ctx.horse.RC.pose(J.PR.at(s)); ctx.horse.RC.visible = true;
      const q = J.fall(s); ctx.poser('RC')(q); ctx.R.finishFall(ctx.cast.RC, q);
    }
  },
  faces: [
    { f: 0, who: 'RC', emotion: 'alarm', snap: true, look: 'QC' },
    { f: 4, who: 'RC', emotion: 'alarm', look: [-1, 3 + 2.9, 53.6] },
    { f: 8, who: 'RC', emotion: 'surprise', blink: false, look: null },
    { f: 11, who: 'RC', emotion: 'pain', look: null },
    { f: 0, who: 'QC', emotion: 'shout', snap: true, look: 'RC', blink: false },
    { f: 12, who: 'QC', emotion: 'shout' },
  ],
};
