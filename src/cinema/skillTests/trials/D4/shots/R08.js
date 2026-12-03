// R08 · plan `f1a` · 16 frames · a diagonal on an upright blade (BENCH_ANNOTATED.md R08).
// Model: SWORD_FIGHT S3 clashA: the raider's diagonal on Balin's upright parry at 6.667 s, the blades meeting at
// their middles, edge first; no hit-stop.
import { createMoves } from '../../../swordFightMoves.js';
const TH = 0.17628, FX = -0.76, FZ = 46.9, CO = Math.cos(TH), SI = Math.sin(TH);
const FXW = (x, z) => [FX + x * CO + z * SI, FZ - x * SI + z * CO];

export default {
  id: 'R08',
  figs: ['D1q', 'D1r'],
  focus: { behind: 4 },
  look: { expose: true, bounce: { color: '#f2dcc4', intensity: 1.25, az: 12, el: 8 }, key: { ramp: 0.25 } },
  hide() { return ['qiSkirm:1', 'rdSkirm:3']; },
  setup(ctx) {
    const names = { balin: 'D1q', raider: 'D1r' };
    let ready = false;
    const pose = (fig, w, t, q) => {
      const name = fig === ctx.cast.D1q ? 'D1q' : 'D1r';
      if (!ready) { ctx.act(name, w, t, q); return; }
      const [x, z] = FXW(w.x, w.z);
      const q2 = (!ready || name !== 'D1r') ? q : { ...q, headYaw: (q.headYaw ?? 0) + 0.35 };
      ctx.act(name, { ...w, x, z, yaw: w.yaw + TH }, t, q2);
    };
    const MV = createMoves({ balin: ctx.cast.D1q, raider: ctx.cast.D1r }, { GY: ctx.GY, pose });
    ready = true;
    const cam = MV.cams.clashA;
    // sparks where the two blades cross on f12 (the clash: 34.900 s)
    const b = MV.blows.find(x => x.on === 'blade' && x.parry === 'upright');
    const [cx, cz] = FXW(b.point[0], b.point[2]), cy = b.point[1];
    const T = ctx.T;
    const seed = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
    const sparks = new T.Group(); sparks.name = 'R08 sparks'; sparks.visible = false; ctx.scene.add(sparks);
    const bits = [];
    for (let i = 0; i < 16; i++) {
      const m = new T.Mesh(new T.BoxGeometry(.028, .028, .055), new T.MeshBasicMaterial({ color: 0xffe484 }));
      m.userData.compact = false;
      m.userData.p0 = new T.Vector3(cx + (seed(i + 1) - .5) * .18, cy + (seed(i + 11) - .5) * .14, cz + (seed(i + 21) - .5) * .18);
      const a = seed(i + 31) * Math.PI * 2, sp = 2.2 + seed(i + 41) * 2.8;
      m.userData.v = new T.Vector3(Math.cos(a) * sp, .6 + seed(i + 51) * 2.2, Math.sin(a) * sp);
      m.position.copy(m.userData.p0); sparks.add(m); bits.push(m);
    }
    return {
      MV, sparks, bits,
      cam(t) {
        const c = cam(t - 28.2333);
        const off = c.pos.clone().sub(c.look);
        off.applyAxisAngle(new ctx.T.Vector3(0, 1, 0), -0.45);
        off.multiplyScalar(1.12);
        const look = c.look.clone(); look.y += .12;
        const pos = look.clone().add(off); pos.y += .10;
        const [x, z] = FXW(pos.x, pos.z), [lx, lz] = FXW(look.x, look.z);
        return { pos: ctx.v(x, pos.y, z), look: ctx.v(lx, look.y, lz), fov: c.fov, roll: c.roll };
      },
    };
  },
  cam(ctx, f, t, st) { return st.cam(t); },
  pose(ctx, f, s, st) {
    ctx.cast.D1q.props.shield.visible = false;
    st.MV.direct.duel(st.MV.warp.film(s - 28.2333));
    const on = f >= 12 && f <= 15;
    st.sparks.visible = on;
    if (on) {
      const dt = Math.max(.018, s - 34.900);
      for (const m of st.bits) {
        const u = m.userData;
        m.position.set(u.p0.x + u.v.x * dt, u.p0.y + u.v.y * dt - 4.9 * dt * dt, u.p0.z + u.v.z * dt);
        m.scale.setScalar(Math.max(0, 1 - dt / .16));
      }
    }
  },
  faces: [
    { f: 0, who: 'D1q', emotion: 'fury', look: 'D1r', snap: true, blink: false },
    { f: 0, who: 'D1r', emotion: 'fury', look: 'D1q', snap: true, blink: false },
    { f: 8, who: 'D1r', emotion: 'shout', blink: false },
  ],
};
