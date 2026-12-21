import { sequence } from '../../../../cineShots.js';

// Clip 19 (III.5 The Rout Across the Heron, first half: the impact; the full order, 2026-12-19). The wedge hits Chu's thinned centre and goes through; the foot pours in after it; Bors's board fight.
//   `into`, `saddle`, `bowl`  the alliance-rush test's Act V (a cut from the saddle, a man bowled by a horse's shoulder) and the magic-vfx test's S20 `into` lens on it
//   `through`                 the magic-vfx test's S23 `through` (the lead rider hauls in, his horse rears, sword up), Chu's centre running past
//   `pour`, `runin`           the magic-vfx test's S24 `pour` (CROWD_SHOTS S4 turning wide) and S25 `runin` (the foot at the run, the lens ahead at the knee)
//   `block` ... `up3`         the sword-fight test's Act III board fight on the alliance-rush test's own pair (Q1 v CL2, Bors in Q1's place): block, lean, sweep, bash, kick, on his back
// A shot is the test's piece (`pid`) at its battle second `off` seconds after the piece's own start, or (a fight shot) the board act's frame `fr` of the sword-fight test, one frame a frame.
export const FPS = 30;
//          name       frames kind     pid          off / fr
export const parts = [
  ['into',     42, 'ar',    'saddleCut', -1.4],
  ['saddle',   45, 'ar',    'saddleCut', 0],
  ['bowl',     39, 'ar',    'bowl',      0],
  ['through',  72, 'own',   'bowl',      1.3],
  ['pour',     78, 'own',   'bowl',      3.8],
  ['runin',    48, 'own',   'bowl',      6.6],
  ['block',    24, 'fight', 'bash',      30],
  ['lean',     16, 'fight', 'bash',      54],
  ['sweep',    14, 'fight', 'bash',      70],
  ['bash',     16, 'fight', 'bash',      84],
  ['kick',     24, 'fight', 'bash',      100],
  ['up3',      40, 'fight', 'bash',      124],
];
export const SHOTS = sequence(0, parts.map(([name, frames]) => ({ name, scene: 'battle', frames })), { fps: FPS });
export const CUT = SHOTS.map((s, i) => ({ ...s, id: s.name, kind: parts[i][2], pid: parts[i][3], off: parts[i][4] }));
export const END = SHOTS.end, FRAMES = Math.round(END * FPS);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
// the battle's second on a fight shot's first frame: the board fight is told at the far battle's late seconds, after the wedge (the AR clock's 27+)
export const S_FIGHT = 27.6;
export const E = {
  CUT: S.saddle + .733,         // the cut from the saddle lands (AR saddleCut: TC = S0 + 22 frames)
  BOWL: S.bowl + .433,          // the horse's shoulder takes him (AR bowl: TB = S0 + 13 frames)
  HALT: S.through + .5,         // Haldor hauls in
  REAR: S.through + 1.27,        // and the horse goes up (the code's rear: tStop = through + 1.15, the forelegs up at +.12; round 01, F12)
  POUR: S.pour,                 // the foot at the run into the breach
  BLOCK: S.block + .47,         // his cut laid across the board
  LEAN: S.lean + .2,            // the level cut he leans out of
  SWEEP: S.sweep + .2,          // the sweep at his legs, on the board
  BASH: S.bash + .25,           // the board in his chest
  KICK: S.kick + .25,           // the sole on his belly
  FALL: S.kick + .45,           // he lands (round 01, F12: on his back by 13.57)
};
export const LINES = [];
