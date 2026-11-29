// The faces of the army-rush-battle skill test's full figures at a blow (round 05, the user's note of 2026-11-28 23:15: "this raider got shot
// by an arrow and still his facial expression is very calm ... Doesn't make sense"; FACIAL_ACTING: a change in 4-8 frames). A man struck shows
// it from the frame of the hit through his fall, and goes slack once he lies still; the man who strikes shows the effort from his wind-up through
// the blow. Every name is a key of claudeFace.EXPRESSIONS (the director draws a name it does not know as the calm face: round 04 passed 'pain'
// and 'dead', and its dying men went blank); tests/armyRushBattleFaces.test.js holds the film to it.
//
//   FACE                          the names the film uses, by what they are for
//   strikerKeys(blows, o)          a track for a man who strikes at each time of `blows`: `base`, the effort 6 frames before to 10 after
//   struckKeys(hit, still, o)      a track for a man struck at `hit` who lies still at `still`
//   mergeKeys(...tracks)           tracks of one figure merged by time (a later struck track wins from its hit on)
//   unknownFaces(tracks)           the names in [[figure, keys]] that are not keys of EXPRESSIONS
import { EXPRESSIONS } from '../claudeFace.js';

const F = 1 / 30;
export const FACE = {
  hold: 'stern',        // a man holding his ground, waiting
  ready: 'determined',  // a man about to act (the champion riding at, the archer at the draw)
  fight: 'fierce',      // a man in a fight or a charge
  effort: 'strain',     // the blow itself: the jaw set, the mouth open
  fear: 'dread',        // a man who sees it coming and cannot stop it
  alarm: 'shock',       // the start, the eyes wide
  struck: 'pained',     // the hit, held through the fall
  slack: 'sleepy',      // a man who lies still: the eyes nearly shut, the face let go
};
/** The fade (s) the film gives these tracks: a change in 3 frames, inside FACIAL_ACTING's 4-8 with the head's own move. */
export const FACE_FADE = .1;

export const strikerKeys = (blows, { base = FACE.fight, from = 0, wind = 6, after = 10 } = {}) => {
  const keys = [[from, base]];
  for (const t of [...blows].sort((a, b) => a - b)) keys.push([t - wind * F, FACE.effort], [t + after * F, base]);
  return keys.sort((a, b) => a[0] - b[0]);
};
export const struckKeys = (hit, still, { before = FACE.hold, from = 0 } = {}) => [[from, before], [hit + F, FACE.struck], [Math.max(still, hit + .4), FACE.slack]];
export const mergeKeys = (...tracks) => {
  const all = tracks.flat().sort((a, b) => a[0] - b[0]);
  // a struck track ends the man's acting: nothing after his hit but the struck and the slack faces
  const hit = all.find(k => k[1] === FACE.struck)?.[0];
  return hit === undefined ? all : all.filter(k => k[0] < hit || k[1] === FACE.struck || k[1] === FACE.slack);
};
export const unknownFaces = tracks => [...new Set(tracks.flatMap(([, keys]) => keys.map(k => k[1])).filter(n => !(n in EXPRESSIONS)))];
