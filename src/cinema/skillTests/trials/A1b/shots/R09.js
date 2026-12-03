// R09 · S31 `f2a` · plan 35.57-36.23 s · 20 frames · his cut laid across the board (BENCH_ANNOTATED.md R09).
import { makeDuel } from '../duel.js';   // (v2: the chips off the board are the harness's)

const OFF = 24.3, BLOW_F = 12, ROT = -8;   // (the plan's lens turned 8 degrees toward the board's face: there the cutter's head overlapped Balin's on f12-f13)

export default {
  id: 'R09', figs: ['D2q', 'D2r'], focus: { behind: 4 },
  hide() { return ['qiSkirm:2', 'rdSkirm:2']; },
  setup(ctx) {
    const D = makeDuel(ctx, { q: 'D2q', r: 'D2r', X: 10.06, Z: 40.04, th: -.031416, off: OFF });
    const st = { D };
    ctx.posedAt(BLOW_F, st);
    let p = null; try { const c = ctx.S.contact(ctx.cast.D2r, ctx.cast.D2q, { on: 'board' }); p = c?.point ?? null; ctx.log('blade on the board, f12', { depth: c?.depth, along: c?.along }); } catch (e) { p = null; }
    return st;
  },
  cam(ctx, f, t) {
    const G = ctx.GY, base = tt => { const ff = (tt - ctx.shot.planAt) * 30, k = ctx.clamp(ff / 19);
      const px = 13.41 + .12 * k, pz = 36.89 + .21 * k, a = ROT * Math.PI / 180, dx = px - 9.68, dz = pz - 39.92;
      return { pos: ctx.v(9.68 + dx * Math.cos(a) - dz * Math.sin(a), G + 1.78, 39.92 + dx * Math.sin(a) + dz * Math.cos(a)), look: ctx.v(9.99, G + 1.55, 40.08), fov: 40, roll: 0 }; };
    return ctx.SH.fightWhip(base, { at: 35.5667, pan: 28 })(t);
  },
  pose(ctx, f, s, st) {
    st.D.MV.direct.shield(st.D.film(s));
    if (ctx.cast.D2q.props.shield) ctx.cast.D2q.props.shield.visible = true;
  },
  faces: [
    { f: 0, who: 'D2q', emotion: 'fury', snap: true, look: 'D2r' },
    { f: 12, who: 'D2q', emotion: 'pain', blink: false },
    { f: 18, who: 'D2q', emotion: 'fury' },
    { f: 0, who: 'D2r', emotion: 'fury', snap: true, look: 'D2q' },
    { f: 8, who: 'D2r', emotion: 'shout', blink: false },
  ],
};
