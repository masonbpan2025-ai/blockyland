// R09 · plan `f2a` · 20 frames · his cut laid across the board (BENCH_ANNOTATED.md R09).
// Model: SWORD_FIGHT S6 block: the raider's diagonal laid across Balin's braced board at 11.667 s, chips, Balin
// skids 0.35 m back; filmed as CAMERA_SHOTS S18 board3 (the board's face side, 40-60 degrees off it).
import { createMoves } from '../../../swordFightMoves.js';
const TH = -0.031416, FX = 10.06, FZ = 40.04, CO = Math.cos(TH), SI = Math.sin(TH);
const FXW = (x, z) => [FX + x * CO + z * SI, FZ - x * SI + z * CO];

export default {
  id: 'R09',
  figs: ['D2q', 'D2r'],
  focus: { behind: 4 },
  look: { expose: true, bounce: { color: '#f2dcc4', intensity: 1.25, az: 15, el: 8 }, key: { ramp: 0.30 } },
  hide() { return ['qiSkirm:2', 'rdSkirm:2']; },
  setup(ctx) {
    let ready = false;
    const pose = (fig, w, t, q) => {
      const name = fig === ctx.cast.D2q ? 'D2q' : 'D2r';
      if (!ready) { ctx.act(name, w, t, q); return; }
      const [x, z] = FXW(w.x, w.z);
      const q2 = (!ready || name !== 'D2r') ? q : { ...q, headYaw: (q.headYaw ?? 0) + 0.50 };
      ctx.act(name, { ...w, x, z, yaw: w.yaw + TH }, t, q2);
    };
    const MV = createMoves({ balin: ctx.cast.D2q, raider: ctx.cast.D2r }, { GY: ctx.GY, pose });
    ready = true;
    const K = [[0, 11.15, 44.55], [10, 11.05, 44.35], [19, 10.95, 44.15]];
    const base = t => {
      const f = Math.min(19, Math.max(0, (t - 35.5667) * 30));
      let i = 0; while (i < K.length - 2 && f > K[i + 1][0]) i++;
      const a = K[i], b = K[i + 1], u = Math.min(1, Math.max(0, (f - a[0]) / (b[0] - a[0]))), L = ctx.lerp;
      return { pos: ctx.v(L(a[1], b[1], u), ctx.GY + 1.48, L(a[2], b[2], u)), look: ctx.v(9.45, ctx.GY + 1.38, 40.04), fov: 42, roll: 0 };
    };
    // wood chips and sparks off the board's face at the cut (f12)
    const b = MV.blows.find(x => x.on === 'board' && x.plane === 'diagonal');
    const [cx, cz] = FXW(b.point[0], b.point[2]), cy = b.point[1];
    const T = ctx.T;
    const seed = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
    const chips = new T.Group(); chips.name = 'R09 wood chips'; chips.visible = false; ctx.scene.add(chips);
    const sparks = new T.Group(); sparks.name = 'R09 sparks'; sparks.visible = false; ctx.scene.add(sparks);
    const WOOD = [0x6a4424, 0x8a5b32, 0xb8c0cc, 0x4a2e16];
    const chipBits = [], sparkBits = [];
    for (let i = 0; i < 12; i++) {
      const s = .04 + .03 * seed(i + 1), m = new T.Mesh(new T.BoxGeometry(s, s, s * 1.6), new T.MeshStandardMaterial({ color: WOOD[i % 4], roughness: .9 }));
      m.userData.compact = false; m.userData.p0 = new T.Vector3(cx + (seed(i + 11) - .5) * .22, cy + (seed(i + 21) - .5) * .18, cz + (seed(i + 31) - .5) * .22);
      m.userData.v = new T.Vector3((seed(i + 41) - .3) * 3.2, .8 + seed(i + 51) * 2.2, (seed(i + 61) - .2) * 2.8);
      m.userData.spin = new T.Vector3(seed(i + 71) * 9, seed(i + 81) * 9, seed(i + 91) * 9);
      m.position.copy(m.userData.p0); chips.add(m); chipBits.push(m);
    }
    for (let i = 0; i < 8; i++) {
      const s = .025 + .015 * seed(i + 101), m = new T.Mesh(new T.BoxGeometry(s, s, s * 1.8), new T.MeshBasicMaterial({ color: 0xffe484 }));
      m.userData.compact = false; m.userData.p0 = new T.Vector3(cx + (seed(i + 111) - .5) * .14, cy + (seed(i + 121) - .5) * .12, cz + (seed(i + 131) - .5) * .14);
      m.userData.v = new T.Vector3((seed(i + 141) - .3) * 3.2, .8 + seed(i + 151) * 2.0, (seed(i + 161) - .2) * 2.8);
      m.position.copy(m.userData.p0); sparks.add(m); sparkBits.push(m);
    }
    return { MV, cam: ctx.SH.fightWhip(base, { at: 35.5667, pan: 28 }), chips, sparks, chipBits, sparkBits };
  },
  cam(ctx, f, t, st) { return st.cam(t); },
  pose(ctx, f, s, st) {
    ctx.cast.D2q.props.shield.visible = true;
    st.MV.direct.shield(st.MV.warp.film(s - 24.3));
    const on = f >= 12;
    st.chips.visible = on; st.sparks.visible = on && s - 35.9667 <= .14;
    if (on) {
      const dt = Math.max(.02, s - 35.9667);
      for (const m of st.chipBits) {
        const u = m.userData, y = u.p0.y + u.v.y * dt - 4.9 * dt * dt;
        m.position.set(u.p0.x + u.v.x * dt, Math.max(ctx.GY + .015, y), u.p0.z + u.v.z * dt);
        m.rotation.set(u.spin.x * dt, u.spin.y * dt, u.spin.z * dt);
        m.visible = dt < .55;
      }
      const ds = Math.max(.018, s - 35.9667);
      for (const m of st.sparkBits) {
        const u = m.userData, y = u.p0.y + u.v.y * ds - 4.9 * ds * ds;
        m.position.set(u.p0.x + u.v.x * ds, Math.max(ctx.GY + .01, y), u.p0.z + u.v.z * ds);
        const k = Math.max(0, 1 - ds / .16); m.scale.setScalar(k);
      }
    }
  },
  faces: [
    { f: 0, who: 'D2q', emotion: 'fury', look: 'D2r', snap: true, blink: false },
    { f: 12, who: 'D2q', emotion: 'pain', blink: false },
    { f: 18, who: 'D2q', emotion: 'fury', blink: false },
    { f: 0, who: 'D2r', emotion: 'fury', look: 'D2q', snap: true, blink: false },
    { f: 8, who: 'D2r', emotion: 'shout', look: [10.8, 4.5, 43.5], blink: false },
  ],
};
