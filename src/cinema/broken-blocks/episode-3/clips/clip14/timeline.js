import { sequence } from '../../../../cineShots.js';

// Clip 14 (III.2 Chu Strikes First; the full order, 2026-12-19): the magic-vfx test's Act I on Reedford: S3 the volley's arc, S4 the glowing arrows into the boards, S5 the witch's staff,
// S6 the bolt among the archers, S7 the fire thrown, S8 the lens with it, S9 one face in slow motion, S10 the landing (those six are the camera-shots test's attack act, cameraShotsAttack.js, played
// as the magic-vfx test plays it: ATTACK_FRAMES 44 72 24 30 62 68), S9 of the story ("behind the boards") last. Every length is in frames.
//   ep3-reed-hold 4.54 s, from E.BORS: "Hold the center!" 0-1.15; "Lock shields!" 1.51-2.60; "Do not give them the ridge!" 2.90-4.54
export const FPS = 30;
const ATK = [['staff', 44], ['strike', 72], ['throw', 24], ['follow', 30], ['slow', 62], ['land', 68]];
export const ATTACK_LEN = Object.fromEntries(ATK);
export const parts = [['loose', 42], ['arc', 30], ['glowhit', 54], ['bors', 42], ...ATK, ['behind', 66]];
export const SHOTS = sequence(0, parts.map(([name, frames]) => ({ name, scene: 'battle', frames })), { fps: FPS });
export const CUT = SHOTS.map(s => ({ ...s, id: s.name }));
export const END = SHOTS.end, FRAMES = Math.round(END * FPS);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
export const E = {
  BORS: .9,                           // ep3-reed-hold begins: "Hold the center!" over the shamans' loosing
  BOARDS: .9 + 1.51 - .05,            // "Lock shields!": the boards go up on the word
  FIRST_REL: .7,                      // the first glowing arrow leaves a bow
  REL1: [.7, .83, .96, 1.08],          // the four shamans' releases, each on a frame of his own
  REL2: [13.6, 13.75, 13.9],           // the second volley (three of the shamans, off screen), landing in `behind`
  FLIGHT: 3.0, GRAVITY: 26,                        // a glowing arrow's flight to the shield line
  ACT: S.staff,                       // the attack act begins (the staff shot)
};
const phr = (at, en, zh) => ({ at, en, zh });
export const LINES = [
  { id: 'ep3-reed-hold', who: 'bors', face: 'bors', start: E.BORS, en: 'Hold the center! Lock shields! Do not give them the ridge!', zh: '守住中军！锁紧盾墙！绝不让楚军冲上高坡！',
    parts: [phr(0, 'Hold the center!', '守住中军！'), phr(1.51, 'Lock shields!', '锁紧盾墙！'), phr(2.9, 'Do not give them the ridge!', '绝不让楚军冲上高坡！')] },
];
