// R09 · S31 f2a · his cut laid across the board (BENCH_ANNOTATED R09): act III of the closed sword-fight test, on the field.
import { duel } from '../duel.js';
const POS = [[0, [12.22, 1.78, 35.85]], [10, [12.25, 1.78, 35.80]], [19, [12.28, 1.78, 35.75]]];   // (the plan's board lens turned from 41 to 58 degrees off the board's face: at 41 the cutter's head overlapped the struck man's on the blow frame)
const lerpKeys = (keys, f) => { let i = 0; while (i < keys.length - 2 && f >= keys[i + 1][0]) i++; const [f0, a] = keys[i], [f1, b] = keys[i + 1], k = Math.min(1, Math.max(0, (f - f0) / (f1 - f0))); return a.map((x, n) => x + (b[n] - x) * k); };
export default {
  id: 'R09', figs: ['D2q', 'D2r'], focus: { behind: 4 }, look: { expose: true },
  hide: () => ['qiSkirm:2', 'rdSkirm:2'],
  setup(ctx) {
    const at = ctx.shot.planAt, GY = ctx.GY;
    const base = t => { const p = lerpKeys(POS, (t - at) * 30); return { pos: ctx.v(p[0], GY + p[1], p[2]), look: ctx.v(9.99, GY + 1.55, 40.08), fov: 40, roll: 0 }; };
    return { D: duel(ctx, { q: 'D2q', r: 'D2r', ox: 10.06, oz: 40.04, th: -0.031416, offset: 24.3 }), camFn: ctx.SH.fightWhip(base, { at: 35.5667, pan: 28 }) };
  },
  cam(ctx, f, t, st) { return st.camFn(t); },
  pose(ctx, f, s, st) { st.D.MV.direct.shield(st.D.clock(s)); },
  faces: [
    { f: 0, who: 'D2q', emotion: 'fury', snap: true, look: 'D2r' }, { f: 12, who: 'D2q', emotion: 'pain', blink: false }, { f: 18, who: 'D2q', emotion: 'fury' },
    { f: 0, who: 'D2r', emotion: 'fury', snap: true, look: 'D2q' }, { f: 8, who: 'D2r', emotion: 'shout', blink: false },
  ],
};
