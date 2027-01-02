// What happens when, read from the takes of the "opus" spear fight: where steel meets the shaft, where a foot or a body
// comes down, how fast each weapon is going and when a swing is at its fastest. The sound, the sparks, the chips, the dust
// and the lens's shake all come from this one list, so none of them can be out of step with the picture. No browser.
import { shots, T0, TABLE, CUTS } from './spearFightOpusMoves.js';
import { readState } from '../cineSpearFightOpus.js';

const f = t => t - T0;
/** Moments no key names as a block: [the reference's second, what, who, how hard (0-1)]. */
const MARKS = [
  [91.17, 'take', 'P', .4], [114.90, 'kick', 'P', .9], [115.30, 'onTable', 'W', .8], [117.62, 'slide', 'W', .5], [118.43, 'break', 'P', 1], [118.86, 'fall', 'W', .8], [119.21, 'knee', 'W', .4],
  [122.17, 'grab', 'W', .4], [123.06, 'cut', 'W', .9], [123.19, 'cut', 'W', .8],
];
/** A breath, a shout, a grunt: [the reference's second, who, vowel, length, how loud]. */
export const VOICES = [
  [96.44, 'P', 'a', .12, .5], [97.05, 'P', 'o', .12, .45], [97.42, 'W', 'e', .12, .4], [98.14, 'P', 'a', .16, .6], [98.62, 'W', 'e', .2, .35], [99.68, 'P', 'a', .16, .6], [100.10, 'W', 'o', .16, .4], [100.82, 'P', 'a', .14, .55], [101.17, 'P', 'a', .14, .5],
  [101.72, 'P', 'a', .22, .6], [101.88, 'W', 'e', .22, .6], [102.42, 'W', 'o', .14, .4], [103.09, 'P', 'a', .16, .55], [103.92, 'P', 'e', .2, .5], [104.70, 'P', 'a', .26, .8], [104.82, 'W', 'o', .16, .5],
  [105.66, 'W', 'o', .16, .45], [106.70, 'P', 'a', .12, .4], [107.28, 'P', 'a', .16, .5], [107.88, 'P', 'a', .12, .45], [108.68, 'P', 'a', .14, .45], [109.25, 'P', 'a', .16, .6], [109.32, 'W', 'e', .2, .5],
  [109.70, 'P', 'a', .16, .6], [110.55, 'P', 'e', .16, .45], [110.80, 'P', 'a', .24, .8], [110.86, 'W', 'o', .2, .5], [112.48, 'P', 'a', .14, .5], [113.08, 'P', 'a', .18, .65], [113.38, 'P', 'a', .16, .6], [113.66, 'P', 'a', .16, .65], [113.72, 'W', 'e', .14, .45], [114.32, 'P', 'a', .14, .5],
  [114.88, 'P', 'a', .2, .8], [114.98, 'W', 'o', .24, .8], [115.24, 'W', 'e', .5, .55], [115.95, 'P', 'e', .5, .45], [116.45, 'W', 'e', .6, .6], [117.05, 'W', 'a', .45, .55], [117.60, 'W', 'a', .22, .7],
  [118.36, 'P', 'a', .34, 1], [118.88, 'W', 'o', .24, .7], [119.20, 'P', 'a', .14, .5], [120.24, 'P', 'a', .14, .55], [120.76, 'P', 'a', .22, .8], [120.84, 'W', 'e', .2, .6], [121.12, 'P', 'a', .16, .6], [121.92, 'P', 'a', .22, .75], [122.06, 'W', 'e', .3, .6],
  [122.55, 'W', 'e', .5, .55], [123.02, 'W', 'a', .26, .9], [123.24, 'P', 'o', .18, .55], [123.80, 'P', 'a', .16, .65], [124.18, 'P', 'a', .12, .6], [124.35, 'P', 'a', .12, .6], [124.40, 'W', 'e', .16, .55], [124.62, 'P', 'a', .16, .7],
];

let _all = null;
/** readFight() -> { contacts, marks, steps, swings, speed(t) }, in film seconds, on a floor at height 0. */
export function readFight({ rate = 120 } = {}) {
  if (_all) return _all;
  const contacts = [], steps = [], swings = [], S = shots(); let prevGap = 9;
  for (const s of S) {
    const inShot = t => t >= s.from - 1e-6 && t < s.to - 1e-6, st0 = t => s.take.state(t);
    // the contacts: a run of blocks with the blade never leaving the shaft is one
    let last = null;
    for (const c of s.take.contacts) {
      const held = last !== null && c.t - last < .6 && Array.from({ length: 9 }, (_, i) => readState(st0(last + (c.t - last) * i / 8)).bladeGap).every(g => g < .2); last = c.t;
      if (held || !inShot(c.t)) continue;
      const back = Math.max(s.from, c.t - .05), dt = Math.max(1e-3, c.t - back), a = st0(back), tip0 = a.P.tip.clone(), mid0 = a.W.mid.clone(), st = st0(c.t), r = readState(st), onHead = c.stick ? false : (c.u ?? 1) < .5;
      const before = tip0.distanceTo(st.P.tip) / dt, w = mid0.distanceTo(st.W.mid) / dt;
      contacts.push({ t: c.t, shot: s.n, u: c.u, stick: c.stick, onHead, at: st.W.mid.toArray(), blade: st.W.blade.toArray(), speed: Math.max(before, w), high: st.W.mid.y, arm: r.arm });
    }
    // feet that come down
    for (const [who, side] of [['P', 'P'], ['W', 'W']]) for (const k of ['fL', 'fR']) {
      let up = 0, most = 0, was = null;
      for (let t = s.from; t < s.to; t += 1 / rate) {
        const st = st0(t)[side], q = st[k]; const h = q.up, p = q.p;
        if (h > .02) { most = Math.max(most, h); up = 1; if (!was) was = p.clone(); } else if (up) { steps.push({ t, who, foot: k[1], at: [p.x, 0, p.z], high: most, far: was ? Math.hypot(p.x - was.x, p.z - was.z) : 0, shot: s.n }); up = 0; most = 0; was = null; }
      }
    }
    // the swings: where a point's speed is at a peak
    for (const [who, tip, root] of [['P', st => (st.halved ? st.parts.mid.at.clone().addScaledVector(st.parts.mid.way, 1.42) : st.P.tip), st => st.P.M], ['W', st => st.W.point, st => st.W.hS]]) {
      const v = [], n = Math.floor((s.to - s.from) * rate), pt = i => { const st = st0(Math.min(s.to - 1e-4, s.from + i / rate)); return tip(st).clone(); };
      let p0 = pt(0); for (let i = 1; i <= n; i++) { const p1 = pt(i); v.push([p0.distanceTo(p1) * rate, p1]); p0 = p1; }
      for (let i = 0; i < v.length; i++) {
        const x = v[i][0]; if (x < 6.5 || (s.n === 17 && who === 'P' && Math.abs(v[i][0]) > 90)) continue; let peak = true; for (let j = Math.max(0, i - 9); j <= Math.min(v.length - 1, i + 9); j++) if (v[j][0] > x || (v[j][0] === x && j < i)) { peak = false; break; }
        if (peak) swings.push({ t: s.from + (i + .5) / rate, who, speed: x, at: v[i][1].toArray(), shot: s.n });
      }
    }
  }
  const marks = MARKS.map(([t, what, who, hard]) => ({ t: f(t), what, who, hard }));
  return _all = { contacts, steps, swings: swings.sort((a, b) => a.t - b.t), marks, voices: VOICES.map(([t, who, vowel, len, loud]) => ({ t: f(t), who, vowel, len, loud })), cuts: CUTS.map(f), breaks: TABLE.breaks };
}
