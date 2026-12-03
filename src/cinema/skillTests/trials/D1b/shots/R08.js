// R08 · S29 `f1a` · plan 34.50-35.03 s · 16 frames · a diagonal on an upright blade.
// Model: SWORD_FIGHT S3 `clashA`. The pair plays the closed test's act II by its own moves, moved onto the field (R08 block).
import { createMoves } from '../../../swordFightMoves.js';

const GY = 3, TH = 0.17628, OX = -0.76, OZ = 46.9;
const field = p => ({ x: OX + p.x * Math.cos(TH) + p.z * Math.sin(TH), z: OZ - p.x * Math.sin(TH) + p.z * Math.cos(TH), yaw: p.yaw + TH });

export default {
  id: 'R08',
  figs: ['D1q', 'D1r'],
  focus: { behind: 4 },
  hide: () => ['qiSkirm:1', 'rdSkirm:3'],
  setup(ctx) {
    ctx.cast.D1q.props.shield.visible = false;
    let MV = null;
    const pose = (fig, w, t, q) => {
      const name = fig === ctx.cast.D1q ? 'D1q' : 'D1r';
      if (!MV) ctx.act(name, w, t, q);
      else { const p = field(w); ctx.act(name, { ...w, x: p.x, z: p.z, yaw: p.yaw }, t, q); }
    };
    MV = createMoves({ balin: ctx.cast.D1q, raider: ctx.cast.D1r }, { GY: ctx.GY, pose });
    return { MV };
  },
  cam(ctx, f, t, st) {
    const c = st.MV.cams.clashA(t - 28.2333);
    const p = field({ x: c.pos.x, z: c.pos.z, yaw: 0 }), l = field({ x: c.look.x, z: c.look.z, yaw: 0 });
    // the cast's heads are ~10 % wider than the probe's: a little further back keeps both whole (the block's box probe read 137-165 px)
    const k = 1.10, P = { x: l.x + (p.x - l.x) * k, y: c.look.y + (c.pos.y - c.look.y) * k, z: l.z + (p.z - l.z) * k };
    return { pos: ctx.v(P.x, P.y, P.z), look: ctx.v(l.x, c.look.y, l.z), fov: c.fov, roll: c.roll ?? 0, lens: undefined };
  },
  pose(ctx, f, s, st) {
    const MV = st.MV, t = s - 28.2333;
    ctx.cast.D1q.props.shield.visible = false;
    for (const [name, part] of [['D1q', MV.parts.duelA], ['D1r', MV.parts.duelB]]) {
      const w = part(t);
      const p = field(w);
      ctx.stand(name, { x: p.x, z: p.z, yaw: p.yaw }, { ...w, x: p.x, z: p.z, yaw: p.yaw }, s);
    }
  },
  faces: [
    { f: 0, who: 'D1q', emotion: 'fury', snap: true, look: 'D1r', blink: false },
    { f: 0, who: 'D1r', emotion: 'fury', snap: true, look: 'D1q' },
    { f: 8, who: 'D1r', emotion: 'shout', blink: false },
  ],
};
