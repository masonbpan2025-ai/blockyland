// R09 · S31 `f2a` · 20 frames · his cut laid across the board.
// The closed sword-fight test's act III (SWORD_FIGHT S6 block) by its own moves, moved onto the field (c3-field.js):
// the raider's close diagonal laid across Balin's braced board at 35.967 s, chips, Balin driven back a step.
// The lens is the block's board lens (the board's face side, 40-60 degrees off it), wrapped in the 6-frame whip-cut.
import { fieldMoves } from '../c3-field.js';

const T0 = 24.3;   // the test's time = the battle's s - T0
const FSTOP = 1.0; // fix 1: the few's lens returned here, focused between the two heads, never wider than this (probe-settled)

// The lens of the few returned by the shot: the harness's few lens puts its focus on the face points, and the cutter's face
// (turned from the lens) sits on the far side of his head, so on the page he came out blurred while D2q was sharp. Focus on
// the middle of the two head bones and hold the aperture at FSTOP or narrower: both heads sharp, the battle behind soft.
function returnLens(ctx, c, fstop) {
  const a = ctx.cast.D2q.head.getWorldPosition(ctx.v(0, 0, 0)), b = ctx.cast.D2r.head.getWorldPosition(ctx.v(0, 0, 0));
  const focus = a.add(b).multiplyScalar(.5);
  return c.lens ? { ...c, lens: { ...c.lens, focus, fstop: Math.max(c.lens.fstop ?? 0, fstop) } }
    : { ...c, lens: { fstop, focus } };
}
// one head's blur as a share of its own width, for the setup's log (the page prints it in load.json)
function shareOf(ctx, c, name) {
  const p = ctx.headOf(name), fwd = c.look.clone().sub(c.pos).normalize(), z = Math.max(.2, p.clone().sub(c.pos).dot(fwd));
  const d = typeof c.lens.focus === 'number' ? Math.max(.2, c.lens.focus) : Math.max(.2, c.lens.focus.clone().sub(c.pos).dot(fwd));
  return ctx.CS.blurAt(c.fov, c.lens.fstop, d, z) / ctx.CS.headPx(c.fov, z) * 100;
}

const keyed = (keys, f) => {           // straight between keys at an even rate
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (f <= keys[i][0]) {
    const k = (f - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0]);
    return keys[i - 1][1].map((a, j) => a + (keys[i][1][j] - a) * k);
  }
  return keys[keys.length - 1][1];
};

export default {
  id: 'R09',
  figs: ['D2q', 'D2r'],
  focus: { behind: 4 },
  hide: () => ['qiSkirm:2', 'rdSkirm:2'],
  setup(ctx) {
    const st = {};
    st.mv = fieldMoves(ctx, { q: 'D2q', r: 'D2r', X0: 10.06, Z0: 40.04, th: -0.031416 });
    const keys = [[0, [13.41, 1.78, 36.89]], [10, [13.47, 1.78, 37.00]], [19, [13.53, 1.78, 37.10]]];
    const base = t => {
      const f = (t - ctx.shot.planAt) * 30, k = keyed(keys, f);
      return { pos: ctx.v(k[0], ctx.GY + k[1], k[2]), look: ctx.v(9.99, ctx.GY + 1.55, 40.08), fov: 40, roll: 0 };
    };
    st.wrapped = ctx.SH.fightWhip(base, { at: 35.5667, pan: 28 });
    // the few's lens, returned by the shot (fix 1)
    st.few = ctx.fewLens(st.wrapped, ['D2q', 'D2r'], { behind: 4 });
    ctx.log('FSTOP', FSTOP, 'focus the middle of the D2q/D2r head bones, aperture never wider');
    for (const f of [0, 8, 12, 16, 19]) {
      ctx.posedAt(f, st);
      const c = returnLens(ctx, st.few(ctx.shot.planAt + f / 30), FSTOP);
      ctx.log('blur f' + f, `D2q ${shareOf(ctx, c, 'D2q').toFixed(1)}%`, `D2r ${shareOf(ctx, c, 'D2r').toFixed(1)}%`,
        `lens y ${(c.pos.y - ctx.GY).toFixed(2)} f/${c.lens.fstop.toFixed(2)}`);
    }
    const c0 = base(35.5667), c19 = base(36.2333);
    ctx.log('lens f0', `pos ${c0.pos.x.toFixed(2)}, ${(c0.pos.y - ctx.GY).toFixed(2)}, ${c0.pos.z.toFixed(2)}`);
    ctx.log('lens f19', `pos ${c19.pos.x.toFixed(2)}, ${(c19.pos.y - ctx.GY).toFixed(2)}, ${c19.pos.z.toFixed(2)}`);
    const cut = st.mv.MV.blows.find(b => b.scene === 'shield' && b.on === 'board');
    ctx.log('cut at plan', cut.at + T0, '= f', ((cut.at + T0 - 35.5667) * 30).toFixed(1), `depth ${cut.depth} along ${cut.along}`);
    return st;
  },
  pose(ctx, f, s, st) { st.mv.MV.direct.shield(st.mv.MV.warp.film(s - T0)); },
  cam(ctx, f, t, st) {
    const raw = st.few(t);
    if (!raw.lens && !st.lensWarn) { st.lensWarn = true; ctx.log('fewLens gave no lens; cam holds', Object.keys(raw).join(', ')); }
    return returnLens(ctx, raw, FSTOP);
  },
  faces: [
    { f: 0, who: 'D2q', emotion: 'fury', look: 'D2r', snap: true },
    { f: 12, who: 'D2q', emotion: 'pain', blink: false },
    { f: 18, who: 'D2q', emotion: 'fury' },
    { f: 0, who: 'D2r', emotion: 'fury', look: 'D2q', snap: true },
    { f: 8, who: 'D2r', emotion: 'shout', blink: false },
  ],
};
