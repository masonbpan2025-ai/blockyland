// R09 · plan `f2a` · 20 frames · his cut laid across the board (BENCH_ANNOTATED.md R09).
// SWORD_FIGHT S6 `block`: the raider's diagonal across Balin's braced board at 35.967 s (f12), chips, Balin skids back;
// the board lens 41 degrees off the board's face, wrapped in a 6-frame whip into the new pair.
import { createMoves } from '../../../swordFightMoves.js';
const TH = -0.031416, C = Math.cos(TH), S = Math.sin(TH);

export default {
  id: 'R09', figs: ['D2q', 'D2r'], focus: { behind: 4 },
  hide() { return ['qiSkirm:2', 'rdSkirm:2']; },

  setup(ctx) {
    let solving = true;
    const pose = (fig, w, t, q) => {
      const name = fig === ctx.cast.D2q ? 'D2q' : 'D2r';
      if (solving) { ctx.act(name, w, t, q); return; }
      const x = 10.06 + w.x * C + w.z * S, z = 40.04 - w.x * S + w.z * C;
      ctx.act(name, { x, z, yaw: w.yaw + TH, phase: w.phase ?? 0, stride: w.stride ?? 0, run: w.run, y: w.y }, t, q);
    };
    const MV = createMoves({ balin: ctx.cast.D2q, raider: ctx.cast.D2r }, { GY: ctx.GY, pose });
    solving = false;
    return { MV };
  },

  cam(ctx, f, t) {
    const k = f / 19;
    const pos = ctx.v(ctx.lerp(10.70, 10.95, k), ctx.GY + 1.20, ctx.lerp(45.25, 44.95, k));
    const base = { pos, look: ctx.v(9.35, ctx.GY + 1.65, 40.05), fov: 43, roll: 0.03 };
    return ctx.SH.fightWhip(() => base, { at: 35.5667, pan: 12 })(t);
  },

  pose(ctx, f, s, st) { st.MV.direct.shield(st.MV.warp.film(s - 24.3)); },

  faces: [
    { f: 0, who: 'D2q', emotion: 'fury', snap: true, look: 'D2r' },
    { f: 12, who: 'D2q', emotion: 'pain', blink: false, look: null },
    { f: 18, who: 'D2q', emotion: 'fury', blink: false, look: 'D2r' },
    { f: 0, who: 'D2r', emotion: 'fury', snap: true, look: [8.6, 3 + 1.5, 41.8] },
    { f: 8, who: 'D2r', emotion: 'shout', blink: false, look: [8.6, 3 + 1.5, 41.8] },
  ],
};


