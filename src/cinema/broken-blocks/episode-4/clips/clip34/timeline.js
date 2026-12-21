import { sequence } from '../../../../cineShots.js';

// Clip 34 (V.1b, Earthmound, 632 BC: the red bow raised, "Hail the Leader of all Lords", the great drum), the speed process, 2026-12-20: the shots, the times of what happens, the line.
// Voice (public/cinema-broken-e4/audio, its own envelope): ep4-hail 5.81 s: "HAIL DUKE CASPIAN!" 0.2-2.2; "HAIL THE LEADER OF ALL LORDS!" 2.9-5.6
export const FPS = 30;
const fr = t => Math.round(t * FPS);
export const TAKE = { hail: 5.81 };
const parts = [
  ['rise', 2.0, 'em'],        // Caspian rises from his knee, the bow across his hands (clip 33's last lens)
  ['hero', 4.2, 'em'],        // HERO (BODY S7, CAM S4): he turns to the host and raises the red bow high into the golden sun, the lens looking up from below
  ['xav', 3.2, 'em'],         // Xavier beats his sword on his board; the thunder of swords on boards rolls from man to man, no two together (clip 26 `sh`)
  ['wide', 3.6, 'em'],        // the thunder runs round the plaza: the host below, the leader aloft (copies far, full figures near)
  ['roar', 3.0, 'em'],        // CROWD: the near faces roaring the hail (the cheer's second half)
  ['hero2', 1.0, 'em'],       // the bow still aloft against the sky
  ['hugh', 3.9, 'em'],        // DRUM S14: Hugh steps up to the great war-drum, the mallet in his fist; the first stroke
  ['lordsA', 3.1, 'em'],      // ARM G20: at the first stroke the lords bow their heads, hands together, no two together
  ['hugh2', 2.0, 'em'],       // the great drum again, one stroke an oath
  ['up', 2.8, 'em'],          // BODY S7: at the last stroke the lords lift their swords to the sky
  ['end', 6.0, 'em'],         // the swords up against the golden sky, held
];
export const SHOTS = sequence(0, parts.map(([name, len, scene]) => ({ name, scene, frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
export const E = {
  KNEEL0: .3, STAND: 1.5,                           // he rises (kneel -> standing)
  TURN: S.hero + .0, TURNED: S.hero + 1.0,          // he turns to the host
  RAISE: S.hero + 1.3,                              // the arm goes up with the bow
  BEAT0: S.xav + .4,                                // Xavier's first blow; the others follow round the plaza
  BEAT1: 18.9,                                      // the last blows (they ebb out as Hugh walks to the drum)
  HAIL: 11.0,                                       // the cheer
  WALK: S.hugh + .0, ARRIVE: 19.7,                  // Hugh steps up to the drum
  STROKES: [20.3, 21.9, 23.5, 25.1, 26.7],          // one stroke for each oath
};
export const LINES = [
  { id: 'ep4-hail', who: 'realmsHost', start: E.HAIL, en: 'HAIL DUKE CASPIAN! HAIL THE LEADER OF ALL LORDS!', zh: '拜见晋文公！拜见诸侯之长！',
    parts: [{ at: 0, en: 'HAIL DUKE CASPIAN!', zh: '拜见晋文公！' }, { at: 2.7, en: 'HAIL THE LEADER OF ALL LORDS!', zh: '拜见诸侯之长！' }] },
];
