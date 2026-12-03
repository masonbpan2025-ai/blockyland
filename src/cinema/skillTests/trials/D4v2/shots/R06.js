// R06 · plan `champFall` · 30 frames · back over the croup; his horse runs on (BENCH_ANNOTATED.md R06).
// HORSE_RIDING S10 `fall6`/`on6`: RC comes off over the croup on f8 (19.3667 s), lands on his back about f10, lies still
// from about f23; his horse runs on west at the gallop, the saddle empty; QC rides on east.
const TC = 19.3333;
const DROP_S = 19.90;

export default {
  id: 'R06', figs: ['RC', 'QC'], focus: { behind: 20 }, look: { expose: true },
  letGo: false,
  hide() { return ['qiChamp:0', 'rdChamp:0']; },

  setup(ctx) {
    const R = ctx.R, A = ctx.A;
    // (R05's settled paths: the same pair, so the cut from R05 f17 to R06 f0 is seamless)
    const PQ = R.ridePath(ctx.track('qiChamp:0', 14.93, 21.93), { horse: ctx.horse.QC, groundAt: () => ctx.GY });
    const PR = R.ridePath(ctx.track('rdChamp:0', 14.93, 21.93).map(([t, x, z]) => [t, x + .96, z + .28]),
      { horse: ctx.horse.RC, groundAt: () => ctx.GY });
    const braceBase = { ...A.reach(ctx.cast.RC, { twist: -.32, lean: .08, headYaw: -.22 }, { side: 'L', toward: [.75, .05, .70], extend: .90, blade: null }), twist: -.32, lean: .08, headYaw: -.22 };
    const BRACE = ctx.S.aimBoard(ctx.cast.RC, braceBase, { side: 'L', normal: [-.18, .08, .98], up: [0, 1, 0] });
    const fall = R.unseat(ctx.horse.RC, ctx.cast.RC, PR, { at: TC + 1 / 30, kind: 'back', side: -1, groundAt: () => ctx.GY,
      seat: { hands: 'none', extra: BRACE } });
    const st = { PQ, PR, fall, drop: null };
    // his sword and his board leave his hands at the landing: sampled on the frame before they go
    ctx.posedAt(6, st);
    const props = [['sword', ctx.cast.RC.props.weapon, [-.2, 1.0], .75, .06], ['shield', ctx.cast.RC.props.shield, [-.8, .9], .85, .10]];
    const drops = [];
    for (const [kind, prop, dir, far, lift] of props) {
      prop.updateMatrixWorld(true);
      const pos = prop.getWorldPosition(ctx.v(0, 0, 0)), quat = prop.getWorldQuaternion(new ctx.T.Quaternion());
      const path = A.dropPath({ from: { pos, quat }, at: DROP_S, ground: ctx.GY + lift, dir, frames: 6, far });
      let flat = null;
      if (kind === 'shield') {
        // A.shield's face is its local -Y: turn that face up so the board lies flat on the snow, not on its edge
        const face = new ctx.T.Vector3(0, -1, 0).applyQuaternion(quat);
        flat = new ctx.T.Quaternion().setFromUnitVectors(face, new ctx.T.Vector3(0, 1, 0)).multiply(quat);
      }
      const clone = prop.clone(true);
      clone.traverse(o => { o.userData.compact = false; });
      clone.visible = false; ctx.scene.add(clone);
      drops.push({ kind, prop, path, clone, q0: quat, flat });
    }
    st.drop = drops;
    return st;
  },

  cam(ctx, f, t, st) {
    const key = [[0, [5.20, .85, 62.60], [5.10, 1.15, 53.77], 50], [9, [7.05, .75, 60.80], [7.25, 1.05, 53.77], 44],
      [22, [7.65, .70, 59.65], [7.65, .90, 53.77], 42], [29, [7.75, .65, 58.65], [7.77, .74, 53.77], 42]];
    let a = key[0], b = key[key.length - 1];
    for (let i = 0; i < key.length - 1; i++) if (f >= key[i][0] && f <= key[i + 1][0]) { a = key[i]; b = key[i + 1]; break; }
    const k = a === b ? 0 : (f - a[0]) / (b[0] - a[0]);
    const pos = ctx.v(ctx.lerp(a[1][0], b[1][0], k), ctx.GY + ctx.lerp(a[1][1], b[1][1], k), ctx.lerp(a[1][2], b[1][2], k));
    const look = ctx.v(ctx.lerp(a[2][0], b[2][0], k), ctx.GY + ctx.lerp(a[2][1], b[2][1], k), ctx.lerp(a[2][2], b[2][2], k));
    const raw = { pos, look, fov: ctx.lerp(a[3], b[3], k), roll: 0 };
    let c = ctx.CAM.impactCam(() => raw, [{ t: 20.025, weight: 2, at: [7.98, ctx.GY, 53.77], dir: [-1, -1, 0], res: 'hit' }])(t);
    if (f >= 9) c = ctx.fewLens(c, ['RC'], { behind: 20 })(t);
    return c;
  },

  pose(ctx, f, s, st) {
    ctx.horse.RC.visible = true; ctx.horse.RC.pose(st.PR.at(s));
    const q = st.fall(s);
    if (q) {
      // his right arm comes off his face as he lands
      const open = ctx.smooth(5, 10, f);
      const q2 = open > 0 ? { ...q,
        armR: [ctx.lerp(q.armR?.[0] ?? 0, -.35, open), ctx.lerp(q.armR?.[1] ?? 0, 1.25, open)],
        elbowR: ctx.lerp(q.elbowR ?? .5, .25, open) } : q;
      ctx.poser('RC')(q2); ctx.R.finishFall(ctx.cast.RC, q2);
    }
    ctx.ride('QC', st.PQ.at(s), { path: st.PQ, hands: 'left', t: s });
    if (st.drop) for (const d of st.drop) {
      const p = d.path(s);
      if (p) {
        d.prop.visible = false; d.clone.visible = true; d.clone.position.copy(p.pos);
        if (d.flat) {
          const u = ctx.clamp((s - DROP_S) * 30 / 6);
          d.clone.quaternion.copy(d.q0).slerp(d.flat, u * u * (3 - 2 * u));
          d.clone.position.y = Math.max(d.clone.position.y, ctx.GY + .08);
        } else d.clone.quaternion.copy(p.quat);
        d.clone.updateMatrixWorld(true);
      } else { d.clone.visible = false; }
    }
  },

  faces: [
    { f: 0, who: 'RC', emotion: 'pain', snap: true, look: null, blink: false },
    { f: 12, who: 'RC', emotion: 'pain', blink: false, look: null },
    { f: 24, who: 'RC', emotion: 'pain', blink: false, look: null },
    { f: 0, who: 'QC', emotion: 'shout', snap: true, look: null },
  ],
};
