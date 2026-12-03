// R07 · plan `hammerCharge` · 27 frames · four of the hammer at the gallop, at the lens (BENCH_ANNOTATED.md, R07).
// Four full mounts from the pool, read 0.7 s ahead on their own tracks; the lens rides with the nearest one's horse.
import { SS } from '../crew3-kit.js';

const ORDER = ['qiCav2:4', 'qiCav2:3', 'qiCav2:2', 'qiCav2:1'];   // nearest the lens first

/** The rider's arm for each of the four (BENCH_ANNOTATED.md, R07: "The riders' arms"). fig is the mount's rider. */
function armFor(ctx, id, fig) {
  const A = ctx.A;
  const CARRY = { lean: 0, ...A.reach(fig, { lean: 0 }, { side: 'R', toward: [.6, -.22, .55], extend: .55, blade: [.42, .82, .38] }) };
  if (id === 'qiCav2:4') {
    const STRAIGHT = { ...CARRY, lean: .14, ...A.reach(fig, { lean: .14 }, { side: 'R', toward: [.25, .1, 1], extend: 1, blade: 'arm' }) };
    return s => A.blendPose(CARRY, STRAIGHT, SS(12, 16, (s - 20.7) * 30), fig, true);
  }
  if (id === 'qiCav2:3') return () => ({ ...CARRY, ...ctx.R.duckKeys(.7, -1), twist: 0, headRoll: 0, headPitch: .6 });
  if (id === 'qiCav2:2') {
    const SHOULDER = { ...CARRY, ...A.reach(fig, {}, { side: 'R', toward: [.55, .45, .25], extend: .62, blade: [.25, .9, -.2] }) };
    return () => SHOULDER;
  }
  // the fourth rider's own carry: the blade out to his right, clear of his face
  const CARRY1 = { lean: 0, ...A.reach(fig, { lean: 0 }, { side: 'R', toward: [.85, -.25, .25], extend: .6, blade: [.75, .6, -.2] }) };
  return s => { const f = (s - 20.7) * 30; return { ...CARRY1, headYaw: .65 * (SS(3, 6, f) - SS(9, 12, f)) }; };
}

export default {
  id: 'R07',
  figs: ['QR1', 'QR2', 'QR3', 'QR4', 'QR5'],
  focus: { behind: 8 },
  hide() { return ['qiCav2:0']; },
  setup(ctx) {
    const st = { a: [] };
    for (const id of ORDER) {
      // the copy's track read 0.7 s ahead: on the shot's own clock the rank's near end canters, a gallop 0.7 s on
      const keys = ctx.track(id, 20.2, 23.1).map(([s, x, z]) => [+(s - .7).toFixed(3), x, z]);
      const holder = {};
      const a = ctx.assign({ id, side: 'qi', from: 20.7, to: 21.6, hands: 'left', keys, extra: s => holder.arm(s) });
      holder.arm = armFor(ctx, id, a.rider);
      st.a.push(a);
    }
    ctx.log(`R07 riders ${st.a.map(a => `${a.name}<-${a.id}`).join(' ')}`);
    return st;
  },
  cam(ctx, f, t, st) {
    // the lens travels with the nearest horse, 4.0 heights ahead of it (less 0.35 per second), low, and gives ground slower
    const h = ctx.battle.horseOf('qiCav2:4', t + .7), p = ctx.battle.horseOf('qiCav2:4', t + .3), q = ctx.battle.horseOf('qiCav2:4', t + 1.1);
    let ux = q.x - p.x, uz = q.z - p.z; const n = Math.hypot(ux, uz) || 1; ux /= n; uz /= n;
    const rx = -uz, rz = ux, k = f / 30, H = ctx.MEASURE(1.42).head, ahead = 4.0 - .35 * k;
    return {
      pos: ctx.v(h.x + ux * ahead * H + rx * .22 * H, ctx.GY + .8, h.z + uz * ahead * H + rz * .22 * H),
      look: ctx.v(h.x - rx * 1.9 * H, ctx.GY + 1.68, h.z - rz * 1.9 * H),
      fov: 50, roll: 0,
    };
  },
  pose() {},   // the pool's riders are drawn by the harness: the four assigned, nobody else
  faces(ctx, st) {
    const [n0, n1, n2, n3] = st.a.map(a => a.name);
    return [
      { f: 0, who: n0, emotion: 'fury', snap: true, look: null },
      { f: 11, who: n0, emotion: 'shout' },
      { f: 0, who: n1, emotion: 'fury', snap: true, look: null },
      { f: 0, who: n2, emotion: 'resolve', snap: true, look: null },
      { f: 15, who: n2, emotion: 'shout' },
      { f: 0, who: n3, emotion: 'notice', snap: true, look: null },
      { f: 9, who: n3, emotion: 'fury' },
    ];
  },
};
