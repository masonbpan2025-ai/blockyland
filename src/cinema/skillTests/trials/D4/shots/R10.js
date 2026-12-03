// R10 · plan `f3b` + `f3c` · 36 frames · the cut across his chest; slow: he goes down where he stands (BENCH_ANNOTATED.md R10).
// Model: SWORD_FIGHT S10 cut5 (the long broadside cut across his chest at 22.400 s, 3 cm deep, 0.44 of the blade)
// and slow5 (15 frames at a fifth; his sword leaves his hand; one grounded step back; flat on his back).
import { createMoves } from '../../../swordFightMoves.js';
const TH = 1.04370, FX = 4.72, FZ = 42.46, CO = Math.cos(TH), SI = Math.sin(TH);
const FXW = (x, z) => [FX + x * CO + z * SI, FZ - x * SI + z * CO];
export default {
  id: 'R10',
  figs: ['D3q', 'D3r'],
  focus: { behind: 4 },
  look: { expose: true, bounce: { color: '#f2d8c0', intensity: 1.35, az: 12, el: 8 }, key: { ramp: 0.25 } },
  hide() { return ['qiSkirm:3', 'rdSkirm:1']; },
  setup(ctx) {
    let ready = false;
    const pose = (fig, w, t, q) => {
      const name = fig === ctx.cast.D3q ? 'D3q' : 'D3r';
      if (!ready) { ctx.act(name, w, t, q); return; }
      const [x, z] = FXW(w.x, w.z);
      const q2 = name === 'D3r' ? { ...q, headYaw: (q.headYaw ?? 0) + 0.45 } : { ...q, headYaw: (q.headYaw ?? 0) - 0.18 };
      ctx.act(name, { ...w, x, z, yaw: w.yaw + TH }, t, q2);
    };
    const MV = createMoves({ balin: ctx.cast.D3q, raider: ctx.cast.D3r }, { GY: ctx.GY, pose, act5Step: true });
    ready = true;
    const st = { MV, cam(t) {
      const s = t - 17.0333, f = (t - 39.20) * 30;
      const c = f < 8 ? MV.cams.cut5(s) : MV.cams.slow5(s);
      const off = c.pos.clone().sub(c.look); off.applyAxisAngle(new ctx.T.Vector3(0, 1, 0), -0.25);
      const pos = c.look.clone().add(off); pos.y += 0.35 - 0.15 * ctx.smooth(4, 12, f); 
      const [x, z] = FXW(pos.x, pos.z), [lx, lz] = FXW(c.look.x, c.look.z);
      return { pos: ctx.v(x, pos.y, z), look: ctx.v(lx, c.look.y, lz), fov: c.fov, roll: c.roll };
    } };
    // his sword leaves his hand: the fall's own drop, its way turned by the field's rotation
    const d = MV.drops[0];
    st.dropS = d.at + 17.0333;
    const sl = ctx.shot.slow;
    const sOf = t => (t < sl.at ? t : t < sl.at + sl.frames / 30 ? sl.at + (t - sl.at) * sl.rate : sl.at + sl.frames / 30 * sl.rate + (t - sl.at - sl.frames / 30));
    let fDrop = 0;
    for (let f = 0; f < ctx.shot.frames; f++) { if (sOf(39.20 + f / 30) >= st.dropS - 1e-6) { fDrop = f; break; } }
    const realDrop = st.dropS; st.dropS = Infinity;
    ctx.posedAt(fDrop, st);
    const wp = ctx.cast.D3r.props.weapon; wp.updateMatrixWorld(true);
    const from = { pos: wp.getWorldPosition(ctx.v(0, 0, 0)), quat: wp.getWorldQuaternion(new ctx.T.Quaternion()) };
    const dir = [d.dir[0] * CO + d.dir[1] * SI, -d.dir[0] * SI + d.dir[1] * CO];
    st.dropS = realDrop;
    st.drop = ctx.A.dropPath({ from, at: st.dropS, ground: ctx.GY, dir, frames: 8, far: .45 });
    st.sweep = ctx.S.createSweep(ctx.scene, { color: 0xdfefff });
    st.clone = wp.clone(); st.clone.userData.compact = false; st.clone.visible = false; ctx.scene.add(st.clone);
    ctx.log('R10 drop', st.dropS.toFixed(3), 'f' + fDrop);
    return st;
  },
  cam(ctx, f, t, st) { return st.cam(t); },
  pose(ctx, f, s, st) {
    ctx.cast.D3q.props.shield.visible = false;
    st.MV.direct.down(st.MV.warp.film(s - 17.0333));
    // the cut's own smear: the surface the edge swept in the last two frames (f5-f11)
    if (f >= 5 && f <= 11) {
      const edgeOf = fig => { const w = fig.props.weapon, len = fig.props.tip.position.y; return [w.localToWorld(ctx.v(0, len * .22, 0)), w.localToWorld(ctx.v(0, len, 0))]; };
      const samples = [];
      for (let i = 8; i >= 1; i--) {
        const si = s - (i / 8) * (2 / 30);
        st.MV.direct.down(st.MV.warp.film(si - 17.0333));
        ctx.cast.D3q.updateMatrixWorld(true);
        samples.push(edgeOf(ctx.cast.D3q));
      }
      st.MV.direct.down(st.MV.warp.film(s - 17.0333));
      st.sweep.show(samples, { strength: 1.25 });
    } else st.sweep?.hide();
    const e = s >= st.dropS ? st.drop(s) : null;
    if (e) { st.clone.visible = true; st.clone.position.copy(e.pos); st.clone.quaternion.copy(e.quat); ctx.cast.D3r.props.weapon.visible = false; }
    else { if (st.clone) st.clone.visible = false; ctx.cast.D3r.props.weapon.visible = true; }
  },
  faces: [
    { f: 0, who: 'D3q', emotion: 'alarm', look: 'D3r', snap: true, blink: false },
    { f: 3, who: 'D3q', emotion: 'shout', blink: false },
    { f: 0, who: 'D3r', emotion: 'fury', look: 'D3q', snap: true, blink: false },
    { f: 7, who: 'D3r', emotion: 'surprise', snap: true, look: null, blink: false },
    { f: 18, who: 'D3r', emotion: 'pain', blink: false },
    { f: 34, who: 'D3r', emotion: 'asleep', blink: false },
  ],
};
