import { sequence } from '../../../../cineShots.js';

// Clip 19 (III.1b, the montage of Jin's rise, 635 BC), the speed process, 2026-12-20: the shots and the times of what happens. No voices: the montage is picture and story sounds, `ep4-reform-sfx`'s hand (the reform's work) under the music.
// Six beats, cut on action, none holding on nothing: the granary's chests on donkeys and llamas to the farmers (ARM G21), Xavier at the post (BODY S12-S13: one cut, then four chained, then the foot copying him), George's archers (ARCH S3: rank, order),
// Tusker-Khan's piglins lifting their golden axes (ARM G21), Jin's riders in a wedge (HORSE S9), the Three Armies drawn up from above (CAM S2-S3, CROWD S1).
export const FPS = 30;
const fr = t => Math.round(t * FPS);
const parts = [
  ['doors', 2.8, 'grain'],    // the granary doors open; the first chests go out on the first donkey
  ['road', 4.2, 'grain'],     // the pack train down the road, the farmers' fists going up
  ['cut', 3.4, 'drill'],      // Xavier steps in and shows one cut on the post
  ['chain', 2.4, 'drill'],    // four chained cuts, no guard between
  ['line', 3.0, 'drill'],     // the foot copy him, each at his own moment
  ['rank', 3.0, 'bow'],       // George's arm, the rank draws and looses, nobody together
  ['butts', 2.6, 'bow'],      // the arrows arriving in the butts
  ['roar', 4.2, 'pig'],       // Tusker-Khan's piglins roar and lift their golden axes
  ['gallop1', 2.6, 'ride'],   // Jin's riders gallop past in a wedge
  ['gallop2', 2.4, 'ride'],
  ['army', 6.6, 'army'],      // the Three Armies stand drawn up, seen from above
];
export const SHOTS = sequence(0, parts.map(([name, len, scene]) => ({ name, scene, frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
export const E = {
  DOOR0: S.doors + .25, DOOR1: S.doors + 1.35,                // the doors swing open
  BEAST0: S.doors - .35, BEAST_GAP: 1.1, V_BEAST: 2.6,        // the first beast leaves the doors; one every 1.2 s, 1.9 m/s
  XAV_IN: S.cut - .5, XAV_STAND: S.cut + .9,                  // Xavier walks in, stands at his mark
  CUT1: S.cut + 1.9,                                          // the first cut meets the post
  CHAIN0: S.chain + .7, EVERY: 7,                             // the four chained cuts' contact frames: CHAIN0 + k * 7 frames
  LINE: [S.line + .5, S.line + 1.05, S.line + 1.55, S.line + 2.0, S.line + 2.5],     // the five men's cuts, each his own
  ARM_UP: S.rank + .15, ORDER: S.rank + 1.75,                 // George's straight arm snaps out at the butts: "Loose!"
  ROAR: [S.roar + .35, S.roar + .85, S.roar + 1.3, S.roar + 1.8, S.roar + 2.3],     // the piglins' axes go up, no two together
  RIDE0: S.gallop1, LEAD_X: -14, LEAD_AT: S.gallop1 + 1.3,   // the wedge's lead is at x -14 at this time
};
// the three armies' shout at the crane's top (public/cinema-broken-e4/audio/ep4-jin-shout.wav: a crowd voice, no speaker's)
E.STAMP = S.army + .35; E.SHOUT = S.army + 3.5;
export const LINES = [{ id: 'ep4-jin-shout', who: 'jinHost', start: E.SHOUT, en: 'Jin! Jin!', zh: '晋！晋！' }];
