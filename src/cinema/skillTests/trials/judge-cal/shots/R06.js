// R06 · plan `champFall` · 30 frames · back over the croup; his horse runs on (block lines 348-394).
// The joust (saddle.js) is shared with R05: the same paths, the same contact, the same fall. Model: HORSE_RIDING S10 fall6, on6.
import { joust, lerpKeys } from '../saddle.js';

// the low lens, keyed in frames: [f, [px, py above the snow, pz, lx, ly above the snow, lz]]
const LENS = [
  [0, [7.36, 0.73, 60.54, 7.38, 1.10, 53.77]],
  [9, [7.48, 0.73, 60.54, 7.38, 1.10, 53.77]],
  [22, [7.65, 0.70, 59.69, 7.55, 0.94, 53.77]],
  [29, [7.75, 0.65, 58.65, 7.77, 0.74, 53.77]],
];

export default {
  id: 'R06',
  figs: ['RC', 'QC'],
  focus: { behind: 20 },
  look: { expose: true },
  hide() { return ['qiChamp:0', 'rdChamp:0']; },
  setup(ctx) {
    const J = joust(ctx), G = ctx.GY;
    // he lands where the joust put him: the lens follows his rest spot (fall.spot), not the plan's spot
    const ox = J.fall.spot[0] - 7.98, oz = J.fall.spot[2] - 53.77;
    ctx.log(`fall spot ${J.fall.spot.map(x => +x.toFixed(2))}: lens shifted by ${ox.toFixed(2)} x, ${oz.toFixed(2)} z`);
    const base = t => {
      const k = lerpKeys(LENS, (t - ctx.shot.planAt) * 30);
      return { pos: ctx.v(k[0] + ox, G + k[1], k[2] + oz), look: ctx.v(k[3] + ox, G + k[4], k[5] + oz), fov: 42, roll: 0 };
    };
    const cam = ctx.CAM.impactCam(base, [{ t: 20.025, weight: 2, at: [7.98 + ox, G, 53.77 + oz], dir: [-1, -1, 0], res: 'hit' }]);
    for (const f of [10, 23]) { const q = J.fall(ctx.shot.planAt + f / 30); ctx.log(`fall f${f}`, q ? { x: +q.x.toFixed(2), y: +q.y.toFixed(2), z: +q.z.toFixed(2) } : 'null'); }
    const few = ctx.fewLens(cam, ['RC'], { behind: 20 });
    return { J, cam, few };
  },
  cam(ctx, f, t, st) { return st.few(t); },
  pose(ctx, f, s, st) {
    const J = st.J;
    ctx.horse.RC.pose(J.PR.at(s)); ctx.horse.RC.visible = true;
    const q = J.fall(s); ctx.poser('RC')(q); ctx.R.finishFall(ctx.cast.RC, q);
    ctx.ride('QC', J.PQ.at(s), { path: J.PQ, hands: 'left', extra: J.cut(s), t: s });
  },
  faces: [
    { f: 0, who: 'RC', emotion: 'pain', snap: true, look: null, blink: false },
    { f: 12, who: 'RC', emotion: 'pain', look: null },
    { f: 24, who: 'RC', emotion: 'asleep', look: null },
    { f: 0, who: 'QC', emotion: 'shout', snap: true, look: null },
  ],
};
