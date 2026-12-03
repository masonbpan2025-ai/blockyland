// R09 · S31 `f2a` · his cut laid across the board (BENCH_ANNOTATED.md R09): the closed sword-fight test's act III on the field.
import { swordSetup } from '../sword.js';
const OFF = 24.3;
export default {
  id: 'R09', figs: ['D2q', 'D2r'], focus: { behind: 4 },
  hide: () => ['qiSkirm:2', 'rdSkirm:2'],
  setup(ctx) {
    const st = swordSetup(ctx, { q: 'D2q', r: 'D2r', X0: 10.06, Z0: 40.04, th: -.031416 });
    const planAt = ctx.shot.planAt;
    const base = t => { const f = (t - planAt) * 30, k = Math.min(1, Math.max(0, f / 19));
      const px = 13.41 + .12 * k - 9.68, pz = 36.89 + .21 * k - 39.92, c = Math.cos(st.rot), sn = Math.sin(st.rot);
      return { pos: ctx.v(9.68 + st.sx + px * c - pz * sn, ctx.GY + 1.78, 39.92 + st.sz + px * sn + pz * c), look: ctx.v(9.99 + st.sx, ctx.GY + 1.55, 40.08 + st.sz), fov: 40, roll: 0 }; };
    // the plan's keys are measured from the board's middle at (9.68, 39.92) on the blow; on this harness it stands elsewhere: the lens is moved with it
    st.sx = 0; st.sz = 0; st.rot = -16 * Math.PI / 180;   // (turned 16 degrees about the board, to 55 off its face: at the plan's 40 the two heads overlapped on the blow) ctx.posedAt(12, st); { const b = ctx.cast.D2q.props.shield.getWorldPosition(ctx.v(0, 0, 0)); st.sx = b.x - 9.68; st.sz = b.z - 39.92; ctx.log('board on the blow', [b.x, b.y, b.z].map(x => +x.toFixed(2)), 'lens moved', [+st.sx.toFixed(2), +st.sz.toFixed(2)]); const sh = ctx.cast.D2q.props.shield, n = sh.localToWorld(ctx.v(0, -1, 0)).sub(sh.getWorldPosition(ctx.v(0, 0, 0))).normalize(), L = base(ctx.shot.planAt + 12 / 30).pos.clone().sub(b).normalize(); st.offFace = +(Math.acos(n.dot(L)) * 180 / Math.PI).toFixed(1); ctx.log('lens off the face (deg)', st.offFace, 'normal', [n.x, n.y, n.z].map(x => +x.toFixed(2))); }
    st.lens = ctx.SH.fightWhip(base, { at: 35.5667, pan: 28 });
    return st;
  },
  cam(ctx, f, t, st) { return st.lens(t); },
  pose(ctx, f, s, st) {
    ctx.cast.D2q.props.shield.visible = true;
    st.MV.direct.shield(st.MV.warp.film(s - OFF));
  },
  faces: [
    { f: 0, who: 'D2q', emotion: 'fury', snap: true, look: 'D2r' }, { f: 12, who: 'D2q', emotion: 'pain', blink: false }, { f: 18, who: 'D2q', emotion: 'fury' },
    { f: 0, who: 'D2r', emotion: 'fury', snap: true, look: 'D2q' }, { f: 8, who: 'D2r', emotion: 'shout', blink: false },
  ],
};
