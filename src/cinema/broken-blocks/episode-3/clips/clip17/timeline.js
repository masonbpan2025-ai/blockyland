import { sequence } from '../../../../cineShots.js';
import { AT as DAT } from '../../../../skillTests/drummingStory.js';

// Clip 17 (III.4 The Hammer of the Five Realms, first half; the full order, 2026-12-19; round 03, the lead's fix round): on the command ridge Galen tears the cloth off the great drum and strikes
// it three times, the drums answer, the host lifts its swords (the drumming test's S13-S16, its lenses at its own seconds); `ep3-signal`: he points his left arm north on "Left wing—" and the
// wall of Luvale walks the last steps into its place on "close the gate!" (cut-away `gate`), his mallet hand south on "Right wing—" and Qi's riders set off on "sweep the bank!" (cut-away
// `bank`: the alliance-rush test's `cavalry` lens at its riders' turn, 19.7); his mallet goes up on "Archers—" (the drumming test's S6 cheer) and comes down at the dragon at the end of the line
// (the magic-vfx test's S10); the archers draw and loose (the alliance-rush test's `archers`, its whole 1.8 s), a second volley goes into its belly, it comes down among the second line, rears,
// takes the hoglin and throws it (`dragonHit`, `dragonLands`, `dragonGround`, each its own lens, at the battle's own seconds). Every length is in frames.
//   ep3-signal 9.07 s: "They took the bait." 0-1.14; "Left wing—close the gate!" 1.87-3.52; "Right wing—sweep the bank!" 4.20-6.07; "Archers—" 6.82-7.38; "bring down the beast!" 7.74-9.05
export const FPS = 30;
//            name            frames  piece: 'drum' (the drumming test's lens), 'own', 'gate' (the left wing), or the alliance-rush test's piece   boff: the shot's own battle second at its first frame
export const parts = [
  ['rip', 81, 'drum'], ['great', 93, 'drum'], ['answer', 85, 'drum'], ['gate', 36, 'gate'], ['host', 36, 'drum'], ['bank', 45, 'cavalry', 19.7],
  ['galen', 76, 'own'],
  ['archers', 54, 'archers'], ['dragonHit', 48, 'dragonHit'], ['dragonLands', 54, 'dragonLands'], ['dragonGround', 120, 'dragonGround'],
];
export const SHOTS = sequence(0, parts.map(([name, frames]) => ({ name, scene: 'battle', frames })), { fps: FPS });
export const CUT = SHOTS.map((s, i) => ({ ...s, id: s.name, tid: parts[i][2], boff: parts[i][3] ?? null }));
export const END = SHOTS.end, FRAMES = Math.round(END * FPS);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
const AR_ARCHERS = 24.9, AR_ORDER = 25.95;                           // the alliance-rush test's S0.archers and its order (allianceRushActsC ORDER)
export const E = {
  DRUM0: DAT.rip - S.rip,             // the drumming test's second = film + DRUM0 (its S13-S16 run on, one after the other; the cut-aways in between run on that clock too)
  BOFF: AR_ARCHERS - S.archers,       // the battle's second = film + BOFF (one clock from the first frame: the archers shot is the test's whole `archers`); `bank` has its own (boff)
  GA: S.galen - 6.53,                 // ep3-signal begins, so that "Archers—" falls 0.29 s into Galen's shot, "close the gate!" on `gate` and "sweep the bank!" on `bank`
};
E.ORDER = AR_ORDER - E.BOFF;          // the test's order, in film seconds: the rank looses 0.2-0.5 s after it
E.LEFT = E.GA + 1.87;                 // "Left wing—": his left arm goes out north
E.RIGHT = E.GA + 4.2;                 // "Right wing—": his mallet hand south
E.RAISE = S.galen + .06;              // "Archers—": the cheer begins (the arm up 10 frames later, on the word)
E.DOWN = S.galen + 2.05;              // the end of "beast!": the mallet comes down at the dragon (4 frames), held to the cut
E.FREE = S.answer + .3;               // the warden's three strokes are over: from here Galen is his own (galenAt), the mallet carried at his side
const phr = (at, en, zh) => ({ at, en, zh });
export const LINES = [
  { id: 'ep3-signal', who: 'galen', face: 'galen', start: E.GA, en: 'They took the bait. Left wing\u2014close the gate! Right wing\u2014sweep the bank! Archers\u2014bring down the beast!',
    zh: '楚军上钩了。左翼鲁军——合拢铁门！右翼齐军铁骑——横扫河岸！弓手——射落那头巨兽！',
    parts: [phr(0, 'They took the bait.', '楚军上钩了。'), phr(1.87, 'Left wing\u2014close the gate!', '左翼鲁军——合拢铁门！'), phr(4.2, 'Right wing\u2014sweep the bank!', '右翼齐军铁骑——横扫河岸！'), phr(6.82, 'Archers\u2014bring down the beast!', '弓手——射落那头巨兽！')] },
];
