// R05 · plan `champPass` · 18 frames · the Qi champion's blade ridden into the raider's board (BENCH_ANNOTATED.md, R05).
import { TC, keyedCam, fitChampions, poseBlowRiders } from '../crew3-kit.js';

const ROWS = [
  [0, 5.49, 2.67, 55.93, 8.46, 2.42, 53.37],
  [4, 4.40, 2.67, 55.95, 6.94, 2.42, 53.40],
  [7, 3.38, 2.67, 55.96, 5.92, 2.42, 53.41],
  [17, 3.34, 2.67, 55.96, 5.92, 2.42, 53.41],
];

/** R06's falling twin of RC's board: a clone of the shield R06's setup adds to the scene (same name, same geometry). */
function findTwins(ctx) {
  const sh = ctx.cast.RC.props.shield; if (!sh) return [];
  const geos = new Set(); sh.traverse(o => { if (o.geometry) geos.add(o.geometry); });
  const holds = o => { let p = sh; for (; p; p = p.parent) if (p === o) return true; return false; };
  const shares = o => { let hit = false; o.traverse(m => { if (!hit && m.geometry && geos.has(m.geometry)) hit = true; }); return hit; };
  return ctx.scene.children.filter(o => o !== sh && !o.isHorse && !o.head && o.name === sh.name && !holds(o) && shares(o));
}

/** The heads (and the horses' heads) inside the picture of camera c: the points the lens keeps sharp. */
function inPicture(ctx, c) {
  const ax = ctx.SH.camAxes(c), lim = 1 - 2 * ctx.SH.LETTERBOX, out = [];
  const add = p => { const q = ctx.SH.toScreen(c, p, 16 / 9, ax); if (q.z > .3 && Math.abs(q.x) <= 1 && Math.abs(q.y) <= lim) out.push(p); };
  for (const n of ['RC', 'QC']) {
    const fig = ctx.cast[n]; if (!fig?.visible || !fig.head) continue;
    add(ctx.headOf(n));
    const h = ctx.horse[n]; if (h?.visible && h.head) { h.updateMatrixWorld(true); add(h.head.getWorldPosition(ctx.v(0, 0, 0))); }
  }
  return out;
}

export default {
  id: 'R05',
  figs: ['QC', 'RC'],
  focus: { behind: 6 },
  look: { expose: true },
  hide() { return ['qiChamp:0', 'rdChamp:0']; },
  setup(ctx) {
    const J = fitChampions(ctx, 'R05');
    const lens = keyedCam(ctx, ROWS);
    const base = t => ({ ...lens((t - ctx.shot.planAt) * 30), fov: 50, roll: 0 });
    const st = { J, cam: ctx.CAM.impactCam(base, [{ t: TC, weight: 3, at: [5.92, ctx.GY + 2.17, 53.35], dir: [1, 0, .3], res: 'block' }]), twins: findTwins(ctx), told: false };
    // (R06's setup runs after this one, so its twin is not in the scene yet: pose looks again until it is found)
    ctx.log(`R05 board twins in the scene at setup: ${st.twins.length} (looked for again in pose)`);
    return st;
  },
  cam(ctx, f, t, st) {
    const c = st.cam(t, f);
    // the shot posed at this frame first (the harness's fewLens poses it when it is not; its own result is not used)
    ctx.fewLens(c, ['RC'])(t);
    // the lens on the heads INSIDE the picture: on f0-f4 QC is beside the lens out of the frame, and a focus pulled to him
    // (1.4 m) left RC behind 3.2 x the focus, where the look's far blur takes him (gate G3, R05 wrong 2)
    const pts = inPicture(ctx, c);
    return ctx.CS.fewSharp(c, pts, { behind: 6, soft: .35, share: .18, min: .25 });
  },
  pose(ctx, f, s, st) {
    // RC's board back in his fist on every frame: R06 hides it from s 19.80 (its falling twin takes over) and nothing
    // showed it again before R05's frames (gate G3, R05 wrong 1)
    const sh = ctx.cast.RC.props.shield; if (sh) sh.visible = true;
    if (!st.twins.length) { st.twins = findTwins(ctx); if (st.twins.length && !st.told) { st.told = true; ctx.log(`R05 board twins found in pose: ${st.twins.length}`); } }
    for (const tw of st.twins) tw.visible = false;
    poseBlowRiders(ctx, st.J, s);
  },
  faces(ctx) {
    return [
      { f: 0, who: 'RC', emotion: 'alarm', snap: true, look: 'QC' },
      { f: 4, who: 'RC', emotion: 'alarm', look: [-1, ctx.GY + 2.9, 53.6] },
      { f: 8, who: 'RC', emotion: 'surprise', blink: false },
      { f: 11, who: 'RC', emotion: 'pain', look: null },
      { f: 0, who: 'QC', emotion: 'shout', snap: true, look: 'RC', blink: false },
      { f: 5, who: 'QC', emotion: 'shout', look: [3.6, ctx.GY + 2.5, 54.4], blink: false },
      { f: 12, who: 'QC', emotion: 'shout', look: 'RC', blink: true },
    ];
  },
};
