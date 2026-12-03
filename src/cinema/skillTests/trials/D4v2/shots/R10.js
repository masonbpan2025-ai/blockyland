// R10 · plan `f3b`+`f3c` · 36 frames · the cut across his chest; slow: he goes down where he stands (BENCH_ANNOTATED.md R10).
// SWORD_FIGHT S10: the long broadside cut at 39.433 s (f7), 15 frames at a fifth from f8 (the harness's slow clock), his
// sword out of his hand about f13, flat on his back about f33; the test's own cut5 and slow5 lenses moved to the field.
import { createMoves } from '../../../swordFightMoves.js';
const TH = 1.04370, C = Math.cos(TH), S = Math.sin(TH);

export default {
  id: 'R10', figs: ['D3q', 'D3r'], focus: { behind: 4 },
  look: { expose: true, fill: { intensity: 3.2, az: 65, el: 12 }, ambient: { sky: '#c6d2f0', ground: '#d2ccd4', intensity: 1.15 } },
  letGo: false,
  hide() { return ['qiSkirm:3', 'rdSkirm:1']; },

  setup(ctx) {
    let solving = true;
    const pose = (fig, w, t, q) => {
      const name = fig === ctx.cast.D3q ? 'D3q' : 'D3r';
      if (solving) { ctx.act(name, w, t, q); return; }
      const x = 4.72 + w.x * C + w.z * S, z = 42.46 - w.x * S + w.z * C;
      ctx.act(name, { x, z, yaw: w.yaw + TH, phase: w.phase ?? 0, stride: w.stride ?? 0, run: w.run, y: w.y }, t, q);
    };
    const MV = createMoves({ balin: ctx.cast.D3q, raider: ctx.cast.D3r }, { GY: ctx.GY, pose, act5Step: true });
    solving = false;
    const st = { MV, drop: null };
    // his sword out of his hand: the test's own drop, on the field
    const d = MV.drops[0], dropS = d.at + 17.0333;
    const fDrop = Math.round((dropS - ctx.shot.planAt) * 30);
    ctx.posedAt(fDrop, st);
    const w = ctx.cast.D3r.props.weapon; w.updateMatrixWorld(true);
    const pos = w.getWorldPosition(ctx.v(0, 0, 0)), quat = w.getWorldQuaternion(new ctx.T.Quaternion());
    const dir = [d.dir[0] * C + d.dir[1] * S, -d.dir[0] * S + d.dir[1] * C];
    const path = ctx.A.dropPath({ from: { pos, quat }, at: dropS, ground: ctx.GY, dir, frames: 8, far: .45 });
    const clone = w.clone(true);
    clone.traverse(o => { o.userData.compact = false; });
    clone.visible = false; ctx.cast.D3r.parent.add(clone);
    st.drop = { at: dropS, path, clone };
    ctx.log(`R10 drop at ${dropS.toFixed(3)} f${fDrop} dir ${dir.map(x => x.toFixed(2))}`);
    return st;
  },

  cam(ctx, f, t, st) {
    const c = f <= 7 ? st.MV.cams.cut5(t - 17.0333) : st.MV.cams.slow5(t - 17.0333);
    // the test's lens orbited a few degrees toward the winner's side, so both faces open to it
    const ox = c.pos.x - c.look.x, oz = c.pos.z - c.look.z;
    const a = (f <= 7 ? 10 : 6) * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a);
    const rx = c.look.x + ox * ca - oz * sa, rz = c.look.z + ox * sa + oz * ca;
    const px = 4.72 + rx * C + rz * S, pz = 42.46 - rx * S + rz * C;
    const lx = 4.72 + c.look.x * C + c.look.z * S, lz = 42.46 - c.look.x * S + c.look.z * C;
    return { pos: ctx.v(px, c.pos.y, pz), look: ctx.v(lx, c.look.y + .22, lz), fov: c.fov * 1.10, roll: c.roll };
  },

  pose(ctx, f, s, st) {
    ctx.cast.D3q.props.shield.visible = false;
    st.MV.direct.down(st.MV.warp.film(s - 17.0333));
    if (st.drop) {
      const p = st.drop.path(s);
      if (p) { ctx.cast.D3r.props.weapon.visible = false; st.drop.clone.visible = true; st.drop.clone.position.copy(p.pos); st.drop.clone.quaternion.copy(p.quat); st.drop.clone.updateMatrixWorld(true); }
      else { st.drop.clone.visible = false; }
    }
  },

  faces(ctx) {
    const L = 3 + 1.4;
    return [
      { f: 0, who: 'D3q', emotion: 'alarm', snap: true, look: 'D3r' },
      { f: 3, who: 'D3q', emotion: 'shout', blink: false, look: 'D3r' },
      { f: 0, who: 'D3r', emotion: 'fury', snap: true, look: 'D3q' },
      { f: 7, who: 'D3r', emotion: 'surprise', blink: false, look: [8.0, L, 44.8] },
      { f: 12, who: 'D3r', emotion: 'pain', blink: false, look: [8.0, L, 44.8] },
      { f: 27, who: 'D3r', emotion: 'pain', blink: false, look: [8.5, L - .2, 44.8] },
    ];
  },
};



