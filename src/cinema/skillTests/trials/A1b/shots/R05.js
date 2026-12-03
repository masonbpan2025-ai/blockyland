// R05 · S15 `champPass` · plan 19.10-19.70 s · 18 frames · the Qi champion's blade ridden into the raider's board (BENCH_ANNOTATED.md R05).
import { TC, makeJoust, cutAt, poseRC } from '../joust.js';

const KEYS = [
  [0, [5.49, 2.67, 55.93], [8.46, 2.17, 53.37]],
  [4, [4.40, 2.67, 55.95], [6.94, 2.17, 53.40]],
  [7, [3.38, 2.67, 55.96], [5.92, 2.17, 53.41]],
  [17, [3.34, 2.67, 55.96], [5.92, 2.17, 53.41]],
];

export default {
  id: 'R05', figs: ['QC', 'RC'], focus: { behind: 6 }, look: { expose: true },
  hide() { return ['qiChamp:0', 'rdChamp:0']; },
  setup(ctx) {
    // the blow is checked on the figures as they are, and the nearest good one is searched for (HARNESS: the plan's numbers gave a 25 cm gap here)
    const t0 = Date.now(), tryOne = o => { const J = makeJoust(ctx, o), st = { J }; ctx.posedAt(7, st); let c = null; try { c = ctx.S.contact(ctx.cast.QC, ctx.cast.RC, { on: 'board' }); } catch (e) { c = null; }
      const depth = c?.depth ?? -9, along = c?.along ?? 0; return { st, depth, along, score: Math.abs(depth - .015) * 12 + Math.abs(along - .55) + (depth < 0 || depth > .03 ? 1 : 0) + (along < .35 || along > .7 ? 1 : 0) + .2 * (Math.abs(o.dx ?? 0) + Math.abs(o.dz ?? 0)) }; };
    let best = tryOne({});
    ctx.log('plan blow', { depth: +best.depth.toFixed(3), along: best.along });
    // the gap is under the board (the blade too low): raise the arm's line until the blade's middle lies on the board's face
    // (v2) round D3's page solve (dx .42, dz .125, HIT toward [1.0, .16, 0]: 1.5 cm at 0.65), on these figures
    for (const dx of [.2, .42, .6]) for (const dz of [-.15, 0, .125, .25, .4]) for (const ty of [.04, .12, .2, .28, .36, .44]) { const r = tryOne({ dx, dz, ty }); r.score -= .2 * (Math.abs(dx) + Math.abs(dz)); if (r.score < best.score) best = r; }
    const J = best.st.J;
    ctx.log('blow', { dx: J.dx, dz: J.dz, ty: J.ty, depth: +best.depth.toFixed(3), along: best.along, ms: Date.now() - t0 });
    return best.st;
  },
  cam(ctx, f, t) {
    const G = ctx.GY, base = tt => {
      const ff = (tt - ctx.shot.planAt) * 30; let i = 0; while (i < KEYS.length - 2 && ff > KEYS[i + 1][0]) i++;
      const [f0, p0, l0] = KEYS[i], [f1, p1, l1] = KEYS[i + 1], k = ctx.clamp((ff - f0) / (f1 - f0));
      const L = (a, b) => ctx.v(a[0] + (b[0] - a[0]) * k, G + a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k);
      const lk = L(l0, l1); lk.y += .25; return { pos: L(p0, p1), look: lk, fov: 44, roll: 0 };   // (v2: RC's head was cut by the top edge on f6-f12, probe-cast)
    };
    const shaken = ctx.CAM.impactCam(base, [{ t: TC, weight: 3, at: [5.92, G + 2.17, 53.35], dir: [1, 0, .3], res: 'block' }]);
    // the few's lens on RC alone until QC rides into the picture (his head beside the lens stopped it to f/11)
    return ctx.fewLens(shaken, f < 5 ? ['RC'] : ['QC', 'RC'], { behind: 6 })(t);
  },
  pose(ctx, f, s, st) {
    const J = st.J;
    ctx.ride('QC', J.PQ.at(s), { path: J.PQ, hands: 'left', extra: cutAt(ctx, J.C, s), t: s });
    poseRC(ctx, s, J);
  },
  faces(ctx) {
    return [
      { f: 0, who: 'RC', emotion: 'alarm', snap: true, look: [5.0, ctx.GY + 2.6, 56.5] },   // (cycle 2: looking at QC, off the frame's left, his face was in profile)
      { f: 4, who: 'RC', emotion: 'alarm', look: [4.0, ctx.GY + 2.6, 56.2] },   // (cycles 1-2: along his lane his face turned from the lens)
      { f: 7, who: 'RC', emotion: 'fear' },
      { f: 8, who: 'RC', emotion: 'surprise', blink: false },
      { f: 11, who: 'RC', emotion: 'pain', look: null },
      { f: 15, who: 'RC', emotion: 'pain' },
      { f: 0, who: 'QC', emotion: 'shout', snap: true, look: 'RC', blink: false },
      { f: 12, who: 'QC', emotion: 'fury' },
    ];
  },
};
