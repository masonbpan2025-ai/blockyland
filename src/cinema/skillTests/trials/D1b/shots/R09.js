// R09 · S31 `f2a` · plan 35.57-36.23 s · 20 frames · his cut laid across the board.
// Model: SWORD_FIGHT S6 `block`; the board lens (CAMERA_SHOTS S18) stands on the board's face side (R09 block).
import { createMoves } from '../../../swordFightMoves.js';

const GY = 3, TH = -0.031416, OX = 10.06, OZ = 40.04;
const field = p => ({ x: OX + p.x * Math.cos(TH) + p.z * Math.sin(TH), z: OZ - p.x * Math.sin(TH) + p.z * Math.cos(TH), yaw: p.yaw + TH });

export default {
  id: 'R09',
  figs: ['D2q', 'D2r'],
  focus: { behind: 4 },
  hide: () => ['qiSkirm:2', 'rdSkirm:2'],
  setup(ctx) {
    let MV = null;
    const pose = (fig, w, t, q) => {
      const name = fig === ctx.cast.D2q ? 'D2q' : 'D2r';
      if (!MV) ctx.act(name, w, t, q);
      else { const p = field(w); ctx.act(name, { ...w, x: p.x, z: p.z, yaw: p.yaw }, t, q); }
    };
    MV = createMoves({ balin: ctx.cast.D2q, raider: ctx.cast.D2r }, { GY: ctx.GY, pose });
    return { MV };
  },
  cam(ctx, f, t) {
    const k = f / 19;
    const base = () => ({
      pos: ctx.v(13.41 + (13.53 - 13.41) * k, GY + 1.78, 36.89 + (37.10 - 36.89) * k),
      look: ctx.v(9.99, GY + 1.55, 40.08), fov: 40, roll: 0,
    });
    const pulled = t0 => {
      const c = base(), k2 = 1.10, l = c.look;
      return { ...c, pos: ctx.v(l.x + (c.pos.x - l.x) * k2, l.y + (c.pos.y - l.y) * k2, l.z + (c.pos.z - l.z) * k2) };
    };
    return ctx.SH.fightWhip(pulled, { at: 35.5667, pan: 28 })(t);
  },
  pose(ctx, f, s, st) {
    const MV = st.MV, t = s - 24.3;
    for (const [name, part] of [['D2q', MV.parts.shieldA], ['D2r', MV.parts.shieldB]]) {
      const w = part(t);
      const p = field(w);
      ctx.stand(name, { x: p.x, z: p.z, yaw: p.yaw }, { ...w, x: p.x, z: p.z, yaw: p.yaw }, s);
    }
  },
  faces: [
    { f: 0, who: 'D2q', emotion: 'fury', snap: true, look: 'D2r' },
    { f: 12, who: 'D2q', emotion: 'pain', blink: false },
    { f: 18, who: 'D2q', emotion: 'fury' },
    { f: 0, who: 'D2r', emotion: 'fury', snap: true, look: 'D2q' },
    { f: 8, who: 'D2r', emotion: 'shout', blink: false },
  ],
};
