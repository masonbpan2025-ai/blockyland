// R09 · S31 `f2a` · 20 frames · his cut laid across the board (BENCH_ANNOTATED.md R09).
// The closed test's act III: the raider's diagonal is laid across Balin's braced board on f12, chips fly, Balin is driven
// back a step. Filmed from the board's face side, a whip of six frames into the new pair.
import { createMoves } from '../../../swordFightMoves.js';

const TH = -0.031416, OX = 10.06, OZ = 40.04, OFF = 24.3;
const C = Math.cos(TH), S = Math.sin(TH);

export default {
  id: 'R09',
  figs: ['D2q', 'D2r'],
  focus: { behind: 4 },

  hide() { return ['qiSkirm:2', 'rdSkirm:2']; },

  setup(ctx) {
    const NAMES = new Map([[ctx.cast.D2q, 'D2q'], [ctx.cast.D2r, 'D2r']]);
    let solving = true;
    const pose = (fig, w, t, k) => {
      const name = NAMES.get(fig);
      if (solving) { ctx.act(name, w, t, k); return; }
      const x = OX + w.x * C + w.z * S, z = OZ - w.x * S + w.z * C;
      ctx.act(name, { ...w, x, z, yaw: w.yaw + TH }, t, k);
    };
    const MV = createMoves({ balin: ctx.cast.D2q, raider: ctx.cast.D2r }, { GY: ctx.GY, pose });
    solving = false;
    const st = { MV, chips: ctx.A.createDustInstanced(ctx.scene, { color: 0x9a6636, max: 70, life: 1.1, size: .6, opacity: .95 }) };
    ctx.posedAt(12, st);
    const a = ctx.cast.D2q, b = ctx.cast.D2r, sh = a.props.shield;
    ctx.log('field', { q: [a.position.x, a.position.z].map(x => +x.toFixed(2)), r: [b.position.x, b.position.z].map(x => +x.toFixed(2)), board: sh ? sh.getWorldPosition(ctx.v(0, 0, 0)).toArray().map(x => +x.toFixed(2)) : null });
    if (sh) { const p = sh.getWorldPosition(ctx.v(0, 0, 0)); st.chips.burst({ t: ctx.shot.planAt + 12 / 30, at: [p.x, p.y, p.z], dir: [0, 0], strength: 1.2, n: 16, low: 0, size: .45, life: 1.1 }); }
    return st;
  },

  cam(ctx, f, t, st) {
    const f0 = ctx.shot.planAt;
    const F = (t - f0) * 30;
    const K = [
      { f: 0, pos: [13.41, ctx.GY + 1.78, 35.40] },
      { f: 10, pos: [13.47, ctx.GY + 1.78, 35.51] },
      { f: 19, pos: [13.53, ctx.GY + 1.78, 35.61] },
    ];
    let i = 0; while (i < K.length - 2 && F > K[i + 1].f) i++;
    const a = K[i], b = K[i + 1], u = ctx.clamp((F - a.f) / (b.f - a.f));
    const base = () => ({ pos: ctx.v(ctx.lerp(a.pos[0], b.pos[0], u), ctx.lerp(a.pos[1], b.pos[1], u), ctx.lerp(a.pos[2], b.pos[2], u)),
      look: ctx.v(9.99, ctx.GY + 1.55, 40.08), fov: 40, roll: 0 });
    return ctx.SH.fightWhip(base, { at: f0 - 2 / 30, pan: 28 })(t);
  },

  pose(ctx, f, s, st) {
    if (f === 12) ctx.log('clock', { s: +s.toFixed(4), act: +st.MV.warp.film(s - OFF).toFixed(4), block: +(st.MV.times?.T_BLOCK ?? -1).toFixed(4) });
    st.MV.direct.shield(st.MV.warp.film(s - OFF));
    st.chips.update(s);
  },

  faces: [
    { f: 0, who: 'D2q', emotion: 'fury', snap: true, look: 'D2r' },
    { f: 12, who: 'D2q', emotion: 'pain', blink: false },
    { f: 18, who: 'D2q', emotion: 'fury' },
    { f: 0, who: 'D2r', emotion: 'fury', snap: true, look: 'D2q' },
    { f: 8, who: 'D2r', emotion: 'shout', blink: false },
  ],
};
