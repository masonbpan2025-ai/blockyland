// R05 · S15 `champPass` · the Qi champion's blade ridden into the raider's board (BENCH_ANNOTATED.md R05).
import { keyed } from '../util.js';
import { TC, SHARED, buildJoust, poseJoust } from '../joust.js';
const KEYS = [
  [0, [5.49, 2.67, 55.93], [8.46, 2.17, 53.37]],
  [4, [4.40, 2.67, 55.95], [6.94, 2.17, 53.40]],
  [7, [3.38, 2.67, 55.96], [5.92, 2.17, 53.41]],
  [17, [3.34, 2.67, 55.96], [5.92, 2.17, 53.41]],
];
export default {
  id: 'R05', figs: ['QC', 'RC'], focus: { behind: 6 }, look: { expose: true },
  setup(ctx) {
    // The plan's check: depth 0-0.03 m, along 0.3-0.7, by moving RC's lane (z). On the cast the blade passed UNDER the
    // board (the board rides higher than on the plan's box riders), so the hit's down component is searched too.
    const tryOne = (dz, hy) => { const st = { J: buildJoust(ctx, dz, hy) }; ctx.posedAt(7, st); const c = ctx.S.contact(ctx.cast.QC, ctx.cast.RC, { on: 'board' }); return { st, c }; };
    const good = c => c.depth >= 0 && c.depth <= .03 && c.u >= .3 && c.u <= .7;
    const score = c => Math.abs(c.depth - .015) + (c.u < .3 ? .3 - c.u : c.u > .7 ? c.u - .7 : 0);
    let best = null;
    outer: for (const hy of [-.467, -.38, -.3, -.22, -.14, -.06, .02, .1]) {
      let dz = 0;
      for (let n = 0; n < 5; n++) {
        const r = tryOne(dz, hy); r.score = score(r.c);
        if (!best || r.score < best.score) best = r;
        if (good(r.c)) { best = r; break outer; }
        if (r.c.depth < -.4) break;
        dz += r.c.depth - .015;
        if (Math.abs(dz) > .6) break;
      }
    }
    const st = best.st; ctx.posedAt(7, st);
    ctx.log(`blow: hy ${st.J.hy} dz ${st.J.dz.toFixed(3)} depth ${best.c.depth.toFixed(3)} along ${best.c.u?.toFixed(2)}`);
    SHARED.dz = st.J.dz; SHARED.hy = st.J.hy;
    const lens = keyed(ctx, KEYS);
    st.cam = ctx.CAM.impactCam(t => ({ ...lens((t - ctx.shot.planAt) * 30), fov: 40, roll: 0 }), [{ t: TC, weight: 3, at: [5.92, ctx.GY + 2.17, 53.35], dir: [1, 0, .3], res: 'block' }]);
    return st;
  },
  hide() { return ['qiChamp:0', 'rdChamp:0']; },
  cam(ctx, f, t, st) { return st.cam(t); },
  pose(ctx, f, s, st) { poseJoust(ctx, s, st.J); const b = ctx.cast.RC.props.shield; if (b) b.visible = true; },
  faces(ctx) {
    return [
      { f: 0, who: 'RC', emotion: 'alarm', snap: true, look: 'QC' }, { f: 4, who: 'RC', emotion: 'alarm', look: [-1, ctx.GY + 2.9, 53.6] },
      { f: 8, who: 'RC', emotion: 'surprise', blink: false }, { f: 11, who: 'RC', emotion: 'pain', look: null },
      { f: 0, who: 'QC', emotion: 'shout', snap: true, look: 'RC', blink: false }, { f: 12, who: 'QC', emotion: 'fury' },
    ];
  },
};
