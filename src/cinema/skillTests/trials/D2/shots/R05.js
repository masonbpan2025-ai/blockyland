// R05 · S15 `champPass` · 18 frames · the Qi champion's blade ridden into the raider's board
// (model: HORSE_RIDING S10 pass6; CAMERA_SHOTS S18 board3). The pass is in c2-joust.js, the same paths R06 rides.
'use strict';
import { joust, setDZ } from '../c2-joust.js';

// straight between keys at an even rate on the shot's frame (the block's lens)
const keyed = (keys, f) => {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (f <= keys[i][0]) {
    const k = (f - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0]);
    return keys[i - 1][1].map((a, j) => a + (keys[i][1][j] - a) * k);
  }
  return keys[keys.length - 1][1];
};

const POS = [[0, [5.49, 2.67, 55.93]], [4, [4.40, 2.67, 55.95]], [7, [3.38, 2.67, 55.96]], [17, [3.34, 2.67, 55.96]]];
const LOOK = [[0, [8.46, 2.17, 53.37]], [4, [6.94, 2.17, 53.40]], [7, [5.92, 2.17, 53.41]]];

export default {
  id: 'R05',
  figs: ['QC', 'RC'],
  focus: { behind: 6 },
  look: { expose: true },
  hide: () => ['qiChamp:0', 'rdChamp:0'],

  setup(ctx) {
    const J = joust(ctx);
    const st = { ...J };
    const BODY = { on: 'body', parts: ['chest', 'hips', 'head'], hands: false };
    // The HIT arm's aim against the board it has to lie on: seat both riders at the blow (no copies, fast) and measure. The
    // block's -0.467 passes under the board's lower edge on the harness's box figures; re-solve the aim for depth 0.015 on
    // whatever figures the page (the real cast) gives.
    const ride = () => {
      ctx.ride('QC', st.PQ.at(st.tc), { path: st.PQ, hands: 'left', extra: st.cut(st.tc), t: st.tc });
      ctx.ride('RC', st.PR.at(st.tc), { path: st.PR, hands: 'none', extra: st.BRACE, t: st.tc });
      ctx.cast.QC.updateMatrixWorld(true); ctx.cast.RC.updateMatrixWorld(true);
    };
    const rebuild = dz => { setDZ(dz); const { PR, fall } = J.buildRC(dz); st.PR = PR; st.fall = fall; };
    const aimFor = () => {
      let lo = -.7, hi = .4;
      for (let i = 0; i < 12; i++) {
        const mid = (lo + hi) / 2;
        st.cut = J.buildCut(mid); ride();
        if (ctx.S.contact(ctx.cast.QC, ctx.cast.RC, { on: 'board' }).depth < .015) lo = mid; else hi = mid;
      }
      const aim = (lo + hi) / 2;
      st.cut = J.buildCut(aim); ride();
      return { aim, c: ctx.S.contact(ctx.cast.QC, ctx.cast.RC, { on: 'board' }) };
    };
    // The lane: a scan, not steps. The old `DZ += 0.7 * (0.5 - u) * L` jumped over the band on the cast (u 0.22, 0.22,
    // 0.30, then 1.0 with the blade's POINT on the board, rule `point-cut`). DZ 0.30 to 0.56 in steps of 0.02, each with
    // its own aim bisection for depth 0.015, each measured at f7 only: the board contact (depth, u) and the body contact
    // (`parts: ['chest','hips','head'], hands: false`). The old f8 body number was the head AFTER the blow, as he falls
    // back; it is logged for the kept lane only and is not steered on.
    const scan = [];
    for (let i = 0; i <= 13; i++) {
      const dz = +(0.30 + 0.02 * i).toFixed(2);
      rebuild(dz);
      const aim = aimFor().aim;
      ctx.posedAt(7, st);
      const c = ctx.S.contact(ctx.cast.QC, ctx.cast.RC, { on: 'board' });
      const b7 = ctx.S.contact(ctx.cast.QC, ctx.cast.RC, BODY).depth;
      ctx.log('scan', i, 'DZ', +dz.toFixed(2), 'a', +aim.toFixed(3), 'depth', +c.depth.toFixed(4), 'u', +c.u.toFixed(3), 'along', +c.along.toFixed(3), 'body7', +b7.toFixed(3));
      scan.push({ dz, aim, depth: c.depth, u: c.u, along: c.along, body7: b7 });
    }
    // keep the DZ whose u is nearest 0.50 among those with u in 0.30-0.65, depth 0-3 cm and the f7 body clear; if none,
    // the one with the largest u under 0.65. DZ is module-level: R06 rides the same corrected path.
    const band = scan.filter(r => r.u >= .30 && r.u <= .65 && r.depth >= 0 && r.depth <= .03 && r.body7 < 0);
    let keep = null;
    if (band.length) keep = band.reduce((a, b) => Math.abs(b.u - .5) < Math.abs(a.u - .5) ? b : a);
    else {
      const under = scan.filter(r => r.u < .65);
      if (under.length) keep = under.reduce((a, b) => b.u > a.u ? b : a);
      else keep = scan.reduce((a, b) => Math.abs(b.u - .65) < Math.abs(a.u - .65) ? b : a);
      ctx.log('scan: no line in band (u 0.30-0.65, depth 0-0.03, body7 < 0); kept the fallback');
    }
    rebuild(keep.dz); st.cut = J.buildCut(keep.aim);
    ctx.log('scan kept', 'DZ', +keep.dz.toFixed(2), 'a', +keep.aim.toFixed(3), 'depth', +keep.depth.toFixed(4), 'u', +keep.u.toFixed(3), 'along', +keep.along.toFixed(3), 'body7', +keep.body7.toFixed(3));
    ctx.posedAt(8, st);
    const kept8 = ctx.S.contact(ctx.cast.QC, ctx.cast.RC, BODY);
    ctx.log('scan kept f8 body', +kept8.depth.toFixed(3), kept8.part, '(logged only, not steered on)');
    // the board lens: rides with the raider's horse to the blow, 3.4 m from the board on its face side, and stops on it
    const base = t => {
      const f = (t - ctx.shot.planAt) * ctx.FPS;
      const [px, py, pz] = keyed(POS, f), [lx, ly, lz] = keyed(LOOK, f);
      return { pos: ctx.v(px, ctx.GY + py, pz), look: ctx.v(lx, ctx.GY + ly, lz), fov: 40, roll: 0 };
    };
    st.cam = ctx.CAM.impactCam(base, [{ t: 19.3333, weight: 3, at: [5.92, 5.17, 53.35], dir: [1, 0, .3], res: 'block' }]);
    return st;
  },

  cam(ctx, f, t, st) { return st.cam(t); },

  pose(ctx, f, s, st) {
    ctx.ride('QC', st.PQ.at(s), { path: st.PQ, hands: 'left', extra: st.cut(s), t: s });
    if (s < st.tc + 1 / 30) {
      ctx.ride('RC', st.PR.at(s), { path: st.PR, hands: 'none', extra: st.BRACE, t: s });
    } else {
      ctx.horse.RC.pose(st.PR.at(s));
      ctx.horse.RC.visible = true;
      const q = st.fall(s);
      ctx.poser('RC')(q);
      ctx.R.finishFall(ctx.cast.RC, q);
    }
  },

  // the raider's face is in the shade of a south sun: the look along his lane keeps it readable (the block's note)
  faces: [
    { f: 0, who: 'RC', emotion: 'alarm', look: 'QC', snap: true },
    { f: 4, who: 'RC', emotion: 'alarm', look: [-1, 5.9, 53.6] },
    { f: 8, who: 'RC', emotion: 'surprise', blink: false },
    { f: 11, who: 'RC', emotion: 'pain', look: null },
    { f: 0, who: 'QC', emotion: 'shout', look: 'RC', snap: true, blink: false },
    { f: 12, who: 'QC', emotion: 'shout' },
  ],
};
