// R09 · S31 `f2a` · 20 frames · his cut laid across the board (model: SWORD_FIGHT S6 block; CAMERA_SHOTS S18 board3).
// The closed test's act III, solved at its origin and stood on the field; the board lens on its face side 41 degrees off it,
// the blade laid ACROSS the face on f12.
import { createMoves } from '../../../swordFightMoves.js';

const TH = -0.031416, X0 = 10.06, Z0 = 40.04, T0 = 24.3;

export default {
  id: 'R09',
  figs: ['D2q', 'D2r'],
  focus: { behind: 4 },
  hide() { return ['qiSkirm:2', 'rdSkirm:2']; },
  setup(ctx) {
    const field = w => ({ ...w, x: X0 + w.x * Math.cos(TH) + w.z * Math.sin(TH), z: Z0 - w.x * Math.sin(TH) + w.z * Math.cos(TH), yaw: w.yaw + TH });
    const st = { solving: true, field };
    const q = ctx.cast.D2q;
    const poseCb = (fig, w, t, k) => { const name = fig === q ? 'D2q' : 'D2r'; ctx.act(name, st.solving ? w : field(w), t, k); };
    const MV = createMoves({ balin: q, raider: ctx.cast.D2r }, { GY: ctx.GY, pose: poseCb });
    st.solving = false; st.MV = MV;
    ctx.log('R09 lens: block keys turned -25 deg about the look, y GY+2.4, fov 48 (board face 68 deg off the view; heads clear; b 14 deg)');
    return st;
  },
  cam(ctx, f, t, st) {
    // The board lens turned 25 degrees to the cutter's side (the lens of the block, seen behind his back, showed his head
    // over the board's face and his face never): on f6-f19 both heads are clear of one another and of the board, part of
    // his face is open to the lens, and the blade's point is past the board's edge on f12 (see builder.md, fix-1).
    const ANG = -25 * Math.PI / 180, H = 2.4, LX = 9.99, LZ = 40.08;
    const turn = (x, z) => { const dx = x - LX, dz = z - LZ; return [LX + dx * Math.cos(ANG) - dz * Math.sin(ANG), LZ + dx * Math.sin(ANG) + dz * Math.cos(ANG)]; };
    const key = (a, b, k) => ({ pos: a.pos.clone().lerp(b.pos, k), look: a.look.clone().lerp(b.look, k) });
    const k0 = turn(13.41, 36.89), k10 = turn(13.47, 37.00), k19 = turn(13.53, 37.10);
    const K = [
      { f: 0, pos: ctx.v(k0[0], ctx.GY + H, k0[1]), look: ctx.v(LX, ctx.GY + 1.55, LZ) },
      { f: 10, pos: ctx.v(k10[0], ctx.GY + H, k10[1]), look: ctx.v(LX, ctx.GY + 1.55, LZ) },
      { f: 19, pos: ctx.v(k19[0], ctx.GY + H, k19[1]), look: ctx.v(LX, ctx.GY + 1.55, LZ) },
    ];
    let c = K[K.length - 1];
    if (f <= K[0].f) c = K[0];
    else for (let i = 1; i < K.length; i++) if (f <= K[i].f) { const k = (f - K[i - 1].f) / (K[i].f - K[i - 1].f); c = key(K[i - 1], K[i], k); break; }
    return ctx.SH.fightWhip(() => ({ pos: c.pos, look: c.look, fov: 48, roll: 0 }), { at: 35.5667, pan: 28 })(t);
  },
  pose(ctx, f, s, st) { st.MV.direct.shield(st.MV.warp.film(s - T0)); },
  faces: [
    { f: 0, who: 'D2q', emotion: 'fury', snap: true, look: 'D2r' },
    { f: 12, who: 'D2q', emotion: 'pain', blink: false },
    { f: 18, who: 'D2q', emotion: 'fury' },
    { f: 0, who: 'D2r', emotion: 'fury', snap: true, look: 'D2q' },
    { f: 8, who: 'D2r', emotion: 'shout', blink: false },
  ],
};
