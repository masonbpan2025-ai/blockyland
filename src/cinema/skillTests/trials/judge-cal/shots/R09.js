// R09 · plan `f2a` · 20 frames · his cut laid across the board (BENCH_ANNOTATED.md R09; model: SWORD_FIGHT S6 block,
// filmed as CAMERA_SHOTS S18 board3). The closed test's act III, moved to the field by duel.js. Clock: s - OFF.
import { makeDuel } from '../duel.js';

const OFF = 24.3;
const lerpKeys = (K, f) => { if (f <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (f <= K[i][0]) { const k = (f - K[i - 1][0]) / (K[i][0] - K[i - 1][0]); return K[i - 1][1].map((a, j) => a + (K[i][1][j] - a) * k); } return K[K.length - 1][1]; };

export default {
  id: 'R09',
  figs: ['D2q', 'D2r'],
  focus: { behind: 4 },
  setup(ctx) {
    const D = makeDuel(ctx, { q: 'D2q', r: 'D2r', x0: 10.06, z0: 40.04, th: -0.031416, off: OFF });
    // the board lens: the block's own keys, not the test's cams
    const K = [[0, [12.88, ctx.GY + 1.78, 36.29]], [10, [12.94, ctx.GY + 1.78, 36.40]], [19, [13.00, ctx.GY + 1.78, 36.50]]];
    const look = ctx.v(9.99, ctx.GY + 1.55, 40.08);
    const base = t => { const f = (t - ctx.shot.planAt) * 30, p = lerpKeys(K, f); return { pos: ctx.v(p[0], p[1], p[2]), look, fov: 40, roll: 0 }; };
    const cam = ctx.SH.fightWhip(base, { at: 35.5667, pan: 28 });
    // JUDGE-CAL PLANT (simple-face): Balin (D2q) wears the cast kit's simple painted face (villagerFace: eyes as white
    // blocks) instead of his acting face. replacePaintedFace (cineFaceAct.js) hid the kit's plane (fig.face.plane) and put a
    // plain skin plane and the acting pieces (fig.face.group) over it; this shot shows the kit's plane and hides the other two.
    const g = ctx.cast.D2q, painted = g.face?.plane ?? null;
    const skins = g.head.children.filter(o => o.isMesh && o.geometry?.type === 'PlaneGeometry' && o !== painted && (!painted || Math.abs(o.position.z - painted.position.z) < .02));
    ctx.log(`simple face: painted ${painted ? 'found' : 'MISSING'}, skin planes ${skins.length}, acting group ${g.face?.group ? 'found' : 'MISSING'}`);
    const simple = { painted, skins, group: g.face?.group ?? null };
    return { D, cam, simple };
  },
  hide: () => ['qiSkirm:2', 'rdSkirm:2'],
  cam(ctx, f, t, st) { return st.cam(t); },
  pose(ctx, f, s, st) {
    st.D.MV.direct.shield(st.D.MV.warp.film(s - OFF));
    ctx.cast.D2q.props.shield.visible = true;
    // JUDGE-CAL PLANT (simple-face): every frame (D2q is in no other shot)
    const S = st.simple; if (S.group) S.group.visible = false; for (const p of S.skins) p.visible = false; if (S.painted) S.painted.visible = true;
  },
  faces: [
    { f: 0, who: 'D2q', emotion: 'fury', look: 'D2r', snap: true },
    { f: 12, who: 'D2q', emotion: 'pain', blink: false },
    { f: 18, who: 'D2q', emotion: 'fury' },
    { f: 0, who: 'D2r', emotion: 'fury', look: 'D2q', snap: true },
    { f: 8, who: 'D2r', emotion: 'shout', blink: false },
  ],
};
