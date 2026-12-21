import { sequence } from '../../../../cineShots.js';

// Clip 1 (P.1-P.2, the cold open at Five-Deer, then the title), the speed process, 2026-12-18: the shots, the times of what happens, the lines.
export const FPS = 30;
const fr = t => Math.round(t * FPS);
// the takes' lengths (public/cinema-broken-e4/audio/manifest.json): ep4-open-ca 5.19, ep4-open-hu 5.58
export const TAKE = { ca: 5.19, hu: 5.58 };
const parts = [
  ['wide', 4.4],                                  // P.1: the exile kneels at the fence holding out the bowl, the farmer across it, Hugh behind, the rain
  ['pick', 1.6],                                  // the farmer picks the block off the rail
  ['drop', 2.4],                                  // ... and drops it SQUELCH into the bowl
  ['eyes', 3.0],                                  // Caspian's eyes on the block, then fury; the bowl set down on the rail
  ['leap', 3.0],                                  // P.2: he leaps up, fist raised; ep4-open-ca
  ['grab', 3.4],                                  // Hugh steps in and grabs his forearm
  ['kneel', 2.0],                                 // Hugh drops to one knee and takes the block out of the bowl
  ['hero', 2.8],                                  // the block raised to the sky on a straight arm (HERO, the low lens); ep4-open-hu
  ['hugh', 3.2],                                  // his grin
  ['give', 3.2],                                  // he lowers the block into Caspian's hand
  ['think', 4.0],                                 // Caspian's fury turns to thought
  ['title', 4.6],                                 // the title card over black
];
export const SHOTS = sequence(0, parts.map(([name, len]) => ({ name, scene: 'fivedeer', frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));

// what happens, in film time (arm-acting's frame counts: pickUp 32 frames, on 17, grab 20; give out 11, taken 19; putDown down 15, end 32)
export const E = {
  SNORT: 1.0,                        // the farmer's snort as he sees the bowl
  PICK: 4.5,                         // the farmer's pickUp (G6): the block lifted off the rail at +20 frames, carried at +32
  GIVE: 5.62,                        // his hand-over to the bowl (G7, I-3): out at +11 frames, the block let go at +out + .1
  PUT: 8.7,                          // Caspian's putDown of the bowl on the rail (down at +15 frames)
  FURY: 10.3,                        // the fury comes up in his face
  LEAP: 11.5,                        // he rises (kneel to stand, .6 s) and the fist goes up (ARM G14's guard)
  LINE_CA: 11.85,                    // ep4-open-ca (5.19 s): "I'll--" at 16.2-17.0
  WALK: 14.7, ARRIVE: 16.2,          // Hugh's steps in
  GRAB: 15.7,                        // his hand goes to the forearm (BODY S11): on at +10 frames, held to 17.8
  RELEASE: 17.8,                     // he lets go; Caspian's fist comes down
  KNEEL_H: 17.8,                     // Hugh drops to a knee (kneelBeside, .8 s)
  TAKE: 18.5,                        // his pickUp of the block out of the bowl (on at +17 frames)
  LINE_HU: 20.2,                     // ep4-open-hu (5.58 s)
  GIVE_H: 25.75,                     // Hugh's give (SKY to Caspian's hand), Caspian's take
  THINK: 29.2,                       // the fury turns to thought
  TITLE: S.title + .2,               // the card fades in
};
E.DROP = E.GIVE + 11 / FPS + .1;     // the block leaves the farmer's hand over the bowl
E.SQUELCH = E.DROP + .2;             // ... and lands in it
export const LINES = [
  { id: 'ep4-open-ca', who: 'caspian', face: 'caspian', start: E.LINE_CA, en: 'I asked for bread, and he gave me dirt?! I\u2019ll\u2014', zh: '寡人向他讨口干粮，他竟给我一块泥土？！我非揍他不可——' },
  { id: 'ep4-open-hu', who: 'hugh', face: 'hugh', start: E.LINE_HU, en: 'Don\u2019t strike him, my lord! Bow and thank him\u2014Heaven just handed you the land!', zh: '千万别动手，公子！快磕头谢天——这是上天把土地赐给您了！' },
];
