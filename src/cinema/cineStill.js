// FROZEN: a person in the picture whose whole pose stands still (the user on Broken Blocks episode 2, clip 24's `fin`,
// 2026-12-16: "a bunch of raiders on the ladder not moving. Just don't show them"; NOTES B-42): about six of the crowd's
// copies stood frozen on the ladders, readable in the picture. A living man breathes, shifts, turns his head: a body none
// of whose joints turns by 0.2 degrees, nor its place by 5 mm, for a second reads as a statue.
//
// stillFound(track, o) judges the still runs film/scripts/lensPass.mjs lensTrackInPage reads (track.still: [{ who, from,
// to, frames, size, lying, at }]: a cast figure by its name, a crowd copy as 'copies' at its place) against the shots
// (track.shots) and the page's declared stills (track.stillAllow: [{ who, from, to, why }]: a corpse, a statue, a
// sleeper; who 'copies' for the crowd's):
//   - a run counts inside one shot, for `last` (1 s) or more of it, on the film's clock and on the scene's (track.clock,
//     pilot.sceneTime: through slow motion a man held a second of film may stand a fifth of a second of his own time);
//   - the person stands `size` (8%) of the picture's height or more (less than INTO's fifth: a frozen man reads small);
//   - not a body lying (a fallen man settled: the lens pass reads his hips tipped over 60 degrees, or he lies by his gait);
//   - not one the set hides (the pass's rays from the lens stopped short of him at the run's first, middle and last frames);
//   - not a declared still (its who, or 'copies' for the crowd, or '*', over the run's time).
// The crowd's copies come one man each (his place); pieces of one man the pass split are joined again when within
// `merge` (1.2 m) across and `mergeUp` (1.3 m) up of each other and still together. Returns { shots: [{ i, name, at, end, frozen: [{ who, from, to, seconds, size, at, men }] }],
// found: the shots with any }. A crowd copy that is a horse, no person, is listed in the shot's `horses` (a note), not
// found: one the crowd itself calls a beast (run.beast: cineCrowd.js modelCrowd marks a crowd without arms so, and the lens
// pass never joins a man's pieces to a horse's); on a page without that word, one whose pieces spread over `horseWide`
// (1.05 m: a horse's body, legs and head; a man's spread under 0.8 m) and stand no higher than `riderTall` (2.2 m) or
// than they spread (`horseUp` 1: the riding kit's horse of 1.68 the game's size spreads 3.2 m and stands 2.7-3.05 m).
// Taller, it is a rider on his horse (one index of his army): a person.
export const FROZEN = { size: .08, last: 1, merge: 1.2, mergeUp: 1.3, horseWide: 1.05, riderTall: 2.2, horseUp: 1 };
const isHorse = (r, L) => r.who === 'copies' && (r.beast !== undefined ? r.beast === true : r.wide > L.horseWide && !(r.tall > Math.max(L.riderTall, L.horseUp * r.wide)));

export function stillFound(track, o = {}) {
  const L = { ...FROZEN, ...o }, fps = track?.fps ?? 30, F = 1 / fps, shots = track?.shots ?? [], allow = track?.stillAllow ?? [];
  const declared = (who, a, b) => allow.some(x => (x.who === who || x.who === '*' || (who === 'copies' && x.who === 'copies')) && x.from <= a + 1e-6 && (x.to ?? Infinity) >= b - 1e-6);
  const out = shots.map((s, i) => ({ i, name: s.name, at: s.at, end: s.end, frozen: [], horses: [] }));
  const pieces = [];
  // a stillness's length on the scene's clock when the page gives one (track.clock, pilot.sceneTime: a man held through
  // slow motion at a fifth stands 0.2 s of his own time for a second of film), else on the film's
  const T = track?.t ?? [], C = track?.clock?.length === T.length ? track.clock : null;
  const at = x => { let k = Math.round(x * fps) - Math.round((T[0] ?? 0) * fps); k = Math.max(0, Math.min(T.length - 1, k)); return k; };
  const lasts = (a, b) => C ? C[at(b)] - C[at(a)] + (C[Math.min(C.length - 1, at(b) + 1)] - C[at(b)] || F) : b - a + F;
  for (const r of track?.still ?? []) {
    if (r.lying || r.hidden || r.size < L.size) continue;
    for (const sh of out) {
      const a = Math.max(r.from, sh.at), b = Math.min(r.to, sh.end - F / 2);
      if (b + F - a < L.last - 1e-6 || lasts(a, b) < L.last - 1e-6 || declared(r.who, a, b)) continue;
      if (isHorse(r, L)) { sh.horses.push({ from: +a.toFixed(2), to: +b.toFixed(2), seconds: +(b - a + F).toFixed(2), size: +r.size.toFixed(3), at: r.at }); continue; }
      pieces.push({ shot: sh, who: r.who, from: a, to: b, size: r.size, at: r.at });
    }
  }
  for (const sh of out) {
    const mine = pieces.filter(p => p.shot === sh);
    for (const p of mine.filter(p => p.who !== 'copies')) sh.frozen.push({ who: p.who, from: +p.from.toFixed(2), to: +p.to.toFixed(2), seconds: +(p.to - p.from + F).toFixed(2), size: +p.size.toFixed(3), at: p.at });
    // the crowd's cells, joined into men: cells still at once and near each other
    const cells = mine.filter(p => p.who === 'copies'), seen = new Set();
    for (const c of cells) {
      if (seen.has(c)) continue;
      const man = [c]; seen.add(c);
      for (let k = 0; k < man.length; k++) for (const d of cells) if (!seen.has(d) && Math.hypot(d.at[0] - man[k].at[0], d.at[2] - man[k].at[2]) <= L.merge && Math.abs(d.at[1] - man[k].at[1]) <= L.mergeUp && d.from <= man[k].to && d.to >= man[k].from) { seen.add(d); man.push(d); }
      const from = Math.min(...man.map(m => m.from)), to = Math.max(...man.map(m => m.to)), n = man.length;
      sh.frozen.push({ who: 'copies', from: +from.toFixed(2), to: +to.toFixed(2), seconds: +(to - from + F).toFixed(2), size: +Math.max(...man.map(m => m.size)).toFixed(3), at: man[0].at, men: 1, cells: n });
    }
    // one line for the crowd: its men still at once
    const copies = sh.frozen.filter(f => f.who === 'copies');
    if (copies.length > 1) {
      sh.frozen = sh.frozen.filter(f => f.who !== 'copies');
      sh.frozen.push({ who: 'copies', from: Math.min(...copies.map(f => f.from)), to: Math.max(...copies.map(f => f.to)), seconds: +Math.max(...copies.map(f => f.seconds)).toFixed(2), size: Math.max(...copies.map(f => f.size)), at: copies[0].at, men: copies.length, places: copies.map(f => f.at) });
    }
  }
  return { shots: out, found: out.filter(s => s.frozen.length) };
}
