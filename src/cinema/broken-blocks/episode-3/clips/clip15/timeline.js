import { sequence } from '../../../../cineShots.js';

// Clip 15 (III.3 The Rush, part 1; the full order, 2026-12-19, round 03): Chu's vanguard comes over the levee and the coalition goes with a Qi swordsman: the alliance-rush test's Act II (its `crest`, `surge`,
// `chuRun`, `stream`, `chuDragon`, `hoglinOver`, `chuLift`) on the Reedford field, and Tusker's own beat (the story's R39) in the middle: he laughs and says "Finally!" on the hoglin (`stream`), swings down
// at the run and hands the rein to George, who takes it from the saddle (`tuskOff`, `rein`), and runs at the lens saying he will split their boards (`tuskRun`). The voice is on Tusker from the first
// word to the last. A shot is the test's piece (`tid`) at its battle second `off` after the piece's own start (`s0` is filled in by the clip, from the world's S0), at `rate`, or the clip's own.
//   ep3-tusker 9.67 s (read from the WAV): a laugh 0-1.7; "Finally!" 1.75-3.0; "Hold my hoglin, George-" 3.4-5.2; "I'm splitting their swamp-boards in half!" 5.4-9.4
export const FPS = 30;
const fr = t => Math.round(t * FPS);
//            name         len   piece (tid)  off from the piece's own battle second   rate
export const parts = [
  ['crest',      2.2, 'crest',      0,   1],   ['surge',      .7, 'surge',      0,   1],   ['chuRun',    3.2, 'chuRun',    0,   1],
  ['stream',     3.0, 'stream',   -1.0,  1],   ['tuskOff',   1.3, 'stream',   2.0,  1],   ['rein',      1.2, 'stream',   3.3,  1],   ['tuskRun',   4.3, 'stream',   4.5,  1],
  ['chuDragon',  1.1, 'chuDragon',  0,   1],   ['hoglinOver', 2.8, 'hoglinOver', 0,  1],  ['chuLift',    2.8, 'chuLift',   0,   1],
];
export const SHOTS = sequence(0, parts.map(([name, len]) => ({ name, scene: 'battle', frames: fr(len) })), { fps: FPS });
export const CUT = SHOTS.map((s, i) => { const [, , tid, off, rate] = parts[i]; return { ...s, id: s.name, mode: 'chu', tid, off, rate }; });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
export const E = {
  TU: S.stream,                       // ep3-tusker begins with the stream: its laugh and "Finally!" are on Tusker on the hoglin (the first 3 s)
  OFF: S.tuskOff + .12,               // his hands leave the hoglin's back
  TOSS: S.rein + .3,                  // the rein leaves his hand: on "George"
  CATCH: S.rein + .75,                // George has it
  ROAR: S.chuLift + .3,               // the dragon's roar as it takes wing
};
const phr = (at, en, zh) => ({ at, en, zh });
export const LINES = [
  { id: 'ep3-tusker', who: 'tusker', face: 'tusk', start: E.TU, en: 'Ha-ha-ha! Finally! Hold my hoglin, George\u2014I\u2019m splitting their swamp-boards in half!', zh: '哈哈哈！终于开打了！乔治，帮俺牵好猪兽——俺要把楚军的沼泽盾全劈成两半！',
    parts: [phr(0, 'Ha-ha-ha!', '哈哈哈！'), phr(1.75, 'Finally!', '终于开打了！'), phr(3.4, 'Hold my hoglin, George\u2014', '乔治，帮俺牵好猪兽——'), phr(5.4, 'I\u2019m splitting their swamp-boards in half!', '俺要把楚军的沼泽盾全劈成两半！')] },
];
/** ep3-tusker's loudness at 30 fps (0-9, the wav's own, widened by a frame each side): the mouth opens on it. */
export const ENV = '000111178884666637776366665666567776666666566655555532110000000000113666777666554433444333333333221111110000000000000389996554345677755554477776534455556664325555444433322211111110000004888877655544432210167777765555666777666523333333366666652000155788888853233444431144455543332111100000000';
