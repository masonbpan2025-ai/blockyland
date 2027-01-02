// The body-fight skill test, tag opus: its clock (film/guides/tests/BODY_FIGHT/opus/PLAN.md). The moves and the lenses are
// written in the reference's own frame numbers (23.976 a second, frame 0 at its 1:00.00); this file lays the shots end to
// end and says when each one plays. The film is drawn at 60 frames a second, in real time throughout: no slow motion. A heavy
// blow holds its contact for two or three film frames (a hit-stop) and the fight makes the time up at once, inside the shot.
//   SHOTS     the lenses, each with t0, t1 (film seconds)
//   frameAt(t) -> { shot, f }       the shot on screen and the reference frame it is at
//   filmOf(f)                       the film time of a reference frame (its first showing: two cuts show the blow twice)
//   HITS      every blow on the film's clock: { t, f, shot, by, limb, to, kind, pow, grade, sound, big, wall, elbow }
//   STOPS     the contacts that are held: { t, d, f, shot, grade }
//   WEIGHT    what each grade of blow (cineBodyFightOpus.js, gradeOf) gives the film
import { RATE, gradeOf } from '../cineBodyFightOpus.js';
import { SHOTS as LENSES, TAKES } from './bodyFightOpusMoves.js';

export const FPS = 60;
let T0 = 0;
export const SHOTS = LENSES.map(s => { const t0 = T0; T0 += (s.to - s.from) / RATE; return { ...s, t0, t1: T0 }; });
export const DURATION = +T0.toFixed(3);

/**
 * By grade (0 nothing, 1 a tap of a flurry, 2 a blow, 3 a heavy one, 4 one that throws a man or ends something): the hold at
 * the contact (seconds), the shock wave's width when it is spent (metres), its strength and life, the dust beaten out, the
 * lens's jolt. The bodies' own shudder and knock-back are the engine's (FORCE), the sound's weight bodyFightOpusSound.js.
 */
export const WEIGHT = Object.freeze({
  stop: [0, 0, 0, 2 / 24, 3 / 24], ring: [0, 0, .62, 1.25, 1.9], air: [0, 0, .42, .8, 1], life: [0, 0, .15, .2, .25], dust: [0, 0, 4, 12, 22],
  shake: [0, 0, .035, .11, .19], punch: [0, 0, .008, .03, .055], roll: [0, 0, .003, .012, .02],
});
/** How long the fight takes to make up a hold, and the least time between two holds. */
export const CATCH_UP = .13, BETWEEN = .34;
const shotOfHit = (id, q) => SHOTS.find(s => s.take === id && q.f >= s.from - .6 && q.f < s.to);
export const STOPS = [];
for (const [id, take] of Object.entries(TAKES)) for (const by of ['N', 'S']) for (const q of take[by].hits) {
  const g = gradeOf(q), d = q.stop ?? WEIGHT.stop[g], shot = d && shotOfHit(id, q); if (!shot || q.f < shot.from) continue;
  STOPS.push({ t: shot.t0 + (q.f - shot.from) / RATE, d, f: q.f, shot: shot.id, grade: g, take: id, by, struck: q.pow > 0 ? (by === 'N' ? 'S' : 'N') : by });
}
STOPS.sort((a, b) => b.grade - a.grade || a.t - b.t); // (where two are too near each other the heavier one is held)
for (let i = 0; i < STOPS.length; i++) { const s = STOPS[i], end = SHOTS.find(o => o.id === s.shot).t1; if (s.t + s.d + CATCH_UP > end - .02 || STOPS.slice(0, i).some(o => Math.abs(o.t - s.t) < BETWEEN)) STOPS.splice(i--, 1); }
STOPS.sort((a, b) => a.t - b.t);
/** The fight's own clock at a film time: it stands at a hold, then runs on until it has caught up. */
export function warp(t) { for (const { t: c, d } of STOPS) { if (t <= c) return t; if (t < c + d - 1e-6) return c; if (t < c + d + CATCH_UP) return c + (t - c - d) * (d + CATCH_UP) / CATCH_UP; } return t; }
/** And back: when the film first shows a moment of the fight's clock. */
export function unwarp(u) { for (const { t: c, d } of STOPS) { if (u <= c) return u; if (u < c + d + CATCH_UP) return c + d + (u - c) * CATCH_UP / (d + CATCH_UP); } return u; }
/** Is the picture held at a contact at this moment? The hold, or null. */
export const heldAt = t => STOPS.find(s => t > s.t + 1e-6 && t < s.t + s.d) ?? null;

export function frameAt(t) {
  const shot = SHOTS[Math.max(0, SHOTS.findLastIndex(s => t >= s.t0 - 1e-6))];
  return { shot, f: Math.min(shot.to, Math.max(shot.from, shot.from + (warp(t) - shot.t0) * RATE)) };
}
export const shotOf = f => SHOTS.find(s => f >= s.from - 1e-6 && f < s.to) ?? null;
export function filmOf(f) { const s = shotOf(f) ?? SHOTS[SHOTS.length - 1]; return unwarp(s.t0 + (f - s.from) / RATE); }
/** Is this frame of the reference in the film at all (the stand-off is shorter here, and one cutaway is left out)? */
export const shown = f => !!shotOf(f);

export const HITS = [];
for (const [id, take] of Object.entries(TAKES)) for (const by of ['N', 'S']) for (const q of take[by].hits) {
  const shot = shotOfHit(id, q); if (!shot || HITS.some(o => o.by === by && Math.abs(o.f - q.f) < (o.take === id ? .3 : 3.2) && o.limb === q.limb)) continue;
  HITS.push({ ...q, by, take: id, shot: shot.id, grade: gradeOf(q), t: unwarp(shot.t0 + Math.max(0, q.f - shot.from) / RATE) });
}
HITS.sort((a, b) => a.t - b.t);
/** Once the takes are solved: where every blow landed (at, on: world points; way: the way it goes). Before that HITS has only the times. */
export function placeHits() { for (const h of HITS) { const q = TAKES[h.take][h.by].hits.find(o => o.f === h.f && o.limb === h.limb); Object.assign(h, { at: q.at?.clone(), on: q.on?.clone(), way: q.way?.clone(), gap: q.gap }); } return HITS; }
/**
 * What a blow does to the air and the lens, shot by shot: a contact just before a cut is felt on both sides of it, where that
 * shot has it (a take can be set down in two places). { t, shot, t1, f, grade, at, way, by, limb, to, sound }
 */
export function blastsOf() {
  const out = [];
  for (const s of SHOTS) for (const by of ['N', 'S']) for (const q of TAKES[s.take][by].hits) {
    const grade = gradeOf(q); if (grade < 2 || !q.at || q.f >= s.to || q.f < s.from - 5) continue;
    out.push({ t: q.f < s.from ? s.t0 - (s.from - q.f) / RATE : filmOf(q.f), shot: s.id, t1: s.t1, f: q.f, grade, at: q.at.toArray(), way: q.way ? q.way.toArray() : [0, 0, 1], by, limb: q.limb, to: q.to, kind: q.kind, sound: q.sound, pow: q.pow });
  }
  return out.sort((a, b) => a.t - b.t);
}

const L = (a, b, text) => ({ from: SHOTS.find(s => s.id === a).t0, to: SHOTS.find(s => s.id === b).t1, text });
export const BODY_FIGHT_OPUS_STORY = {
  id: 'skilltest-body-fight-opus',
  title: '空手 · BARE HANDS', englishTitle: 'BODY FIGHT SKILL TEST · OPUS',
  tagline: 'Tao and the Maiden of Yue, without a blade between them, under the city: a contact every fifth of a second, in real time.',
  brand: 'Blockyland Studios',
  duration: DURATION, fps: FPS, posterTime: filmOf(275),
  noTitle: true, noEndCard: true, audioDir: null,
  lens: { fstop: 3.2 },
  lines: [],
  labels: [
    L('1', '2', 'rows 1-2 · ref 60.0-62.8 · she sets herself; he takes his guard and goes'),
    L('3', '3', 'row 3 · ref 62.8-66.5 · the opening flurry'),
    L('4', '5', 'rows 4-5 · ref 66.5-68.8 · her fists and the wall'),
    L('6', '7', 'rows 6-7 · ref 68.8-70.8 · his knee; the low exchange'),
    L('8', '10', 'rows 8-10 · ref 70.8-73.3 · the vertical kick, its other side, the turning kick'),
    L('11', '14', 'rows 11-14 · ref 73.3-85.0 (shorter here) · faces'),
    L('15', '18', 'rows 15-18 · ref 85.0-88.5 · the backfist, his turn over her sweep, his knee taken away and the punch that throws him'),
    L('19', '24', 'rows 19-24 · ref 88.5-94.0 · into the wall; he gets up and gives it back'),
    L('25', '27', 'rows 25-27 · ref 94.0-103.0 · one long take, the clinch, the palm'),
    L('28', '29', 'rows 28-31 · ref 103.0-109.3 · her face; the mill, the elbow, the hook'),
    L('32', '34', 'rows 32-35 · ref 109.3-116.8 · her high kick; the body blows; she drives him back'),
    L('36', '38', 'rows 36-38 · ref 116.8-118.5 · the fist held, the fist torn free, the last punch'),
    L('39', '42', 'rows 39-42 · ref 118.5-125.0 · down the hall'),
  ],
  moral: 'What throws a man is the whole of another.',
};
