// "Iron Golem vs Warden": 24 s native 1080x1920 vertical Short built around the BODY_FIGHT skill.
// Single source of truth for shot boundaries, hit-stop clock (STOPS / warp / unwarp / frameAt / filmOf),
// force grades (WEIGHT / HITS / blastsOf), and Shorts safe-zone captions.
import { RATE, gradeOf } from '../cineBodyFightOpus.js';
import { SHOTS as LENSES, TAKES } from './wardenGolemMoves.js';

export const FPS = 30;
let T0 = 0;
export const SHOTS = LENSES.map(s => {
  const t0 = T0;
  T0 += (s.to - s.from) / RATE;
  return { ...s, at: t0, t0, t1: T0, end: T0 };
});
export const DURATION = +T0.toFixed(3);
export const shotBy = id => SHOTS.find(s => s.id === id);

/** Force grading table matched to bodyFightOpusStory.js (scaled slightly larger for towering 2.6-2.9 m titans). */
export const WEIGHT = Object.freeze({
  stop:  [0, 0, 0, 2 / 24, 3 / 24],
  ring:  [0, 0, 0.85, 1.65, 2.5],
  air:   [0, 0, 0.48, 0.85, 1.0],
  life:  [0, 0, 0.16, 0.22, 0.28],
  dust:  [0, 0, 6, 16, 28],
  shake: [0, 0, 0.04, 0.13, 0.22],
  punch: [0, 0, 0.01, 0.035, 0.06],
  roll:  [0, 0, 0.004, 0.014, 0.024],
});

export const CATCH_UP = 0.13, BETWEEN = 0.34;
const shotOfHit = (id, q) => SHOTS.find(s => s.take === id && q.f >= s.from - 0.6 && q.f < s.to);

export const STOPS = [];
for (const [id, take] of Object.entries(TAKES)) {
  for (const by of ['N', 'S']) {
    for (const q of take[by].hits) {
      const g = gradeOf(q), d = q.stop ?? WEIGHT.stop[g], shot = d && shotOfHit(id, q);
      if (!shot || q.f < shot.from) continue;
      STOPS.push({
        t: shot.t0 + (q.f - shot.from) / RATE,
        d, f: q.f, shot: shot.id, grade: g, take: id, by,
        struck: q.pow > 0 ? (by === 'N' ? 'S' : 'N') : by,
      });
    }
  }
}
STOPS.sort((a, b) => b.grade - a.grade || a.t - b.t);
for (let i = 0; i < STOPS.length; i++) {
  const s = STOPS[i], end = SHOTS.find(o => o.id === s.shot).t1;
  if (s.t + s.d + CATCH_UP > end - 0.02 || STOPS.slice(0, i).some(o => Math.abs(o.t - s.t) < BETWEEN)) {
    STOPS.splice(i--, 1);
  }
}
STOPS.sort((a, b) => a.t - b.t);

export function warp(t) {
  for (const { t: c, d } of STOPS) {
    if (t <= c) return t;
    if (t < c + d - 1e-6) return c;
    if (t < c + d + CATCH_UP) return c + (t - c - d) * (d + CATCH_UP) / CATCH_UP;
  }
  return t;
}
export function unwarp(u) {
  for (const { t: c, d } of STOPS) {
    if (u <= c) return u;
    if (u < c + d + CATCH_UP) return c + d + (u - c) * CATCH_UP / (d + CATCH_UP);
  }
  return u;
}
export const heldAt = t => STOPS.find(s => t > s.t + 1e-6 && t < s.t + s.d) ?? null;

export function frameAt(t) {
  const shot = SHOTS[Math.max(0, SHOTS.findLastIndex(s => t >= s.t0 - 1e-6))];
  return { shot, f: Math.min(shot.to, Math.max(shot.from, shot.from + (warp(t) - shot.t0) * RATE)) };
}
export const shotOf = f => SHOTS.find(s => f >= s.from - 1e-6 && f < s.to) ?? null;
export function filmOf(f, takeId = null) {
  const s = (takeId ? SHOTS.find(x => x.take === takeId && f >= x.from - 1e-6 && f <= x.to + 1e-6) : null) ?? shotOf(f) ?? SHOTS[SHOTS.length - 1];
  return unwarp(s.t0 + (f - s.from) / RATE);
}

export const HITS = [];
for (const [id, take] of Object.entries(TAKES)) {
  for (const by of ['N', 'S']) {
    for (const q of take[by].hits) {
      const shot = shotOfHit(id, q);
      if (!shot || HITS.some(o => o.by === by && Math.abs(o.f - q.f) < (o.take === id ? 0.3 : 3.2) && o.limb === q.limb)) continue;
      HITS.push({ ...q, by, take: id, shot: shot.id, grade: gradeOf(q), t: unwarp(shot.t0 + Math.max(0, q.f - shot.from) / RATE) });
    }
  }
}
HITS.sort((a, b) => a.t - b.t);

export function placeHits() {
  for (const h of HITS) {
    const q = TAKES[h.take][h.by].hits.find(o => o.f === h.f && o.limb === h.limb);
    Object.assign(h, { at: q.at?.clone(), on: q.on?.clone(), way: q.way?.clone(), gap: q.gap });
  }
  return HITS;
}

export function blastsOf() {
  const out = [];
  for (const s of SHOTS) {
    for (const by of ['N', 'S']) {
      for (const q of TAKES[s.take][by].hits) {
        const grade = gradeOf(q);
        if (grade < 2 || !q.at || q.f >= s.to || q.f < s.from - 4) continue;
        out.push({
          t: q.f < s.from ? s.t0 - (s.from - q.f) / RATE : filmOf(q.f, s.take),
          shot: s.id, t1: s.t1, f: q.f, grade,
          at: q.at.toArray(), way: q.way ? q.way.toArray() : [0, 0, 1],
          by, limb: q.limb, to: q.to, kind: q.kind, sound: q.sound, pow: q.pow,
        });
      }
    }
  }
  return out.sort((a, b) => a.t - b.t);
}

// Safe-zone vertical captions (keep center unobstructed for towering titan silhouettes)
export const CAPTION_BOX = { x: 540, topY: 225, bottomY: 1455, maxWidth: 860 };
export const CAPTIONS = [
  { from: 0.05, to: 1.75, text: 'WARDEN vs IRON GOLEM', sub: '500 HP  vs  100 HP', pos: 'top' },
  { from: 5.55, to: 7.40, text: 'HE DODGED?!', pos: 'top' },
  { from: 10.60, to: 13.45, text: '500 HP vs PURE IRON', pos: 'top' },
  { from: 16.05, to: 18.00, text: 'WAIT FOR IT...', pos: 'top' },
  { from: 21.15, to: DURATION, text: 'WHO WINS? 👇', sub: 'COMMENT BELOW', pos: 'top' },
];

export const WARDEN_GOLEM_STORY = {
  id: 'short-warden-golem',
  title: 'Iron Golem vs Warden',
  englishTitle: 'Iron Golem vs Warden #Shorts',
  tagline: '100 HP village defender vs 500 HP Deep Dark titan — unarmed BODY_FIGHT brawl in the Ancient City.',
  brand: 'Blocky Studio',
  duration: DURATION,
  fps: FPS,
  posterTime: 6.45,
  noTitle: true,
  noEndCard: true,
  audioDir: null,
  lines: [],
};
