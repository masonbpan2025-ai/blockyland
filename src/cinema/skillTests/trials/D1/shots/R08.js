// R08 · S29 `f1a` · 16 frames · a diagonal on an upright blade (BENCH_ANNOTATED.md R08).
// The closed sword-fight test's act II, moved to the field and to the battle's clock: the raider's diagonal meets Balin's
// upright parry with the middles of the blades on f12, edge first, and the cut goes on through.
import { createMoves } from '../../../swordFightMoves.js';

const TH = 0.17628, OX = -0.76, OZ = 46.9, OFF = 28.2333;
const C = Math.cos(TH), S = Math.sin(TH);

export default {
  id: 'R08',
  figs: ['D1q', 'D1r'],
  focus: { behind: 4 },

  hide() { return ['qiSkirm:1', 'rdSkirm:3']; },

  setup(ctx) {
    const NAMES = new Map([[ctx.cast.D1q, 'D1q'], [ctx.cast.D1r, 'D1r']]);
    let solving = true;
    const pose = (fig, w, t, k) => {
      const name = NAMES.get(fig);
      if (solving) { ctx.act(name, w, t, k); return; }
      const x = OX + w.x * C + w.z * S, z = OZ - w.x * S + w.z * C;
      ctx.act(name, { ...w, x, z, yaw: w.yaw + TH }, t, k);
    };
    const MV = createMoves({ balin: ctx.cast.D1q, raider: ctx.cast.D1r }, { GY: ctx.GY, pose });
    solving = false;
    const st = { MV, spark: ctx.A.createDustInstanced(ctx.scene, { color: 0xffe08a, max: 90, life: .42, size: 1.0, opacity: .95 }) };
    // sparks where the blades meet on f12: the middles of the two blades, taken on the contact pose
    ctx.posedAt(12, st);
    const mid = f => { const w = f.props.weapon, len = f.props.tip.position.y; return w.localToWorld(ctx.v(0, len * .5, 0)); };
    const a = mid(ctx.cast.D1q), b = mid(ctx.cast.D1r), at = a.clone().add(b).multiplyScalar(.5);
    st.spark.burst({ t: ctx.shot.planAt + 12 / 30, at: [at.x, at.y, at.z], dir: [0, 0], strength: 1.5, n: 28, low: 0, size: .8, life: .42 });
    return st;
  },

  cam(ctx, f, t, st) {
    const c = st.MV.cams.clashA(t - OFF);
    const x = OX + c.pos.x * C + c.pos.z * S, z = OZ - c.pos.x * S + c.pos.z * C;
    const lx = OX + c.look.x * C + c.look.z * S, lz = OZ - c.look.x * S + c.look.z * C;
    return { pos: ctx.v(x, c.pos.y, z), look: ctx.v(lx, c.look.y, lz), fov: c.fov, roll: c.roll ?? 0 };
  },

  pose(ctx, f, s, st) {
    ctx.cast.D1q.props.shield.visible = false;
    st.MV.direct.duel(st.MV.warp.film(s - OFF));
    st.spark.update(s);
  },

  faces: [
    { f: 0, who: 'D1q', emotion: 'fury', snap: true, look: 'D1r', blink: false },
    { f: 0, who: 'D1r', emotion: 'fury', snap: true, look: 'D1q' },
    { f: 8, who: 'D1r', emotion: 'shout', blink: false },
  ],
};
