// R09 · S31 `f2a` · plan 35.57-36.23 s · 20 frames · his cut laid across the board (BENCH_ANNOTATED.md, R09).
// The closed sword-fight test's act III (createMoves, the board shown on D2q) on this field, the board lens and the whip.
import { setupPair, framePair } from '../crew2-pair.js';

const CFG = { q: 'D2q', r: 'D2r', th: -0.031416, ox: 10.06, oz: 40.04, off: 24.3, scene: 'shield', board: true };
// the lens stands R m from the board's middle M on the face side, at bearing a (degrees, from M; the block's lens: about -39 to -36)
const M = [9.68, 39.92], R = 4.81, Y = 1.78, LOOK = [9.99, 1.55, 40.08];
const FSTOP_X = 2.2;
const A_KEYS = [[0, -42], [19, -39]], PAN = 14;
const lensAngle = f => (A_KEYS[0][1] + (A_KEYS[1][1] - A_KEYS[0][1]) * (f / A_KEYS[1][0])) * Math.PI / 180;

export default {
  id: 'R09',
  figs: ['D2q', 'D2r'],
  focus: { behind: 4 },
  hide: () => ['qiSkirm:2', 'rdSkirm:2'],
  setup(ctx) {
    const st = setupPair(ctx, CFG);
    const pick = want => st.MV.blows.reduce((a, c) => (Math.abs(c.at + CFG.off - want) < Math.abs(a.at + CFG.off - want) ? c : a));
    // the board's face angle to the lens on f12 (the block: 40-60 degrees)
    ctx.posedAt(12, st);
    const bd = ctx.cast.D2q.props.shield; bd.updateMatrixWorld(true);
    const p0 = bd.getWorldPosition(new ctx.T.Vector3()), p1 = bd.localToWorld(ctx.v(0, -1, 0));
    const n = p1.sub(p0).normalize(), a = lensAngle(12);
    const toLens = ctx.v(M[0] + R * Math.cos(a), ctx.GY + Y, M[1] + R * Math.sin(a)).sub(p0).normalize();
    console.log('R09 board face angle to the lens at f12 (deg):', (Math.acos(Math.min(1, Math.max(-1, n.dot(toLens)))) * 180 / Math.PI).toFixed(1));
    // the blow across the board (plan 35.967 s = test 11.667 s): chips and sparks where the blade lands
    const bl = pick(35.967), [x, z] = st.toField(bl.point[0], bl.point[2]), at = [x, bl.point[1], z];
    if (Math.abs(bl.at + CFG.off - 35.967) > .05) console.log('R09 blows (plan s):', st.MV.blows.map(c => (c.at + CFG.off).toFixed(3)).join(' '));
    st.chips = ctx.A.createDust(ctx.scene, { color: 0x8a5b32, max: 24, life: .5, size: .3 });
    st.chips.burst({ t: bl.at + CFG.off, at, dir: [1, 0], strength: 1.2 }, 12);
    st.sparks = ctx.A.createDust(ctx.scene, { color: 0xffe08a, max: 24, life: .18, size: .18 });
    st.sparks.burst({ t: bl.at + CFG.off, at, dir: [1, 0], strength: 1.4 }, 8);
    return st;
  },
  cam(ctx, f, t) {
    const base = tt => {
      const k = Math.min(Math.max((tt - ctx.shot.planAt) * ctx.FPS, 0), A_KEYS[A_KEYS.length - 1][0]);
      const a = (A_KEYS[0][1] + (A_KEYS[1][1] - A_KEYS[0][1]) * (k / A_KEYS[1][0])) * Math.PI / 180;
      return { pos: ctx.v(M[0] + R * Math.cos(a), ctx.GY + Y, M[1] + R * Math.sin(a)), look: ctx.v(LOOK[0], ctx.GY + LOOK[1], LOOK[2]), fov: 40, roll: 0 };
    };
    const whipped = ctx.SH.fightWhip(base, { at: ctx.shot.planAt, pan: PAN });
    // both men sharp: the stop the harness picks leaves the nearer man soft (the cutter, f8-f19), so open the f-number
    const c = ctx.fewLens(whipped, ['D2q', 'D2r'], { behind: 4 })(t);
    return { ...c, lens: { ...c.lens, fstop: Math.max(c.lens.fstop * FSTOP_X, .9) } };
  },
  pose(ctx, f, s, st) { framePair(ctx, st, s); st.chips?.update(s); st.sparks?.update(s); },
  faces: [
    { f: 0, who: 'D2q', emotion: 'fury', look: 'D2r', snap: true, blink: false },
    { f: 12, who: 'D2q', emotion: 'pain', look: 'D2r', blink: false },
    { f: 18, who: 'D2q', emotion: 'fury', look: 'D2r' },
    { f: 0, who: 'D2r', emotion: 'fury', look: 'D2q', snap: true, blink: false },
    { f: 8, who: 'D2r', emotion: 'shout', look: 'D2q', blink: false },
  ],
};
