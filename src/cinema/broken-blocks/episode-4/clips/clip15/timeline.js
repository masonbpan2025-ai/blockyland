import { sequence } from '../../../../cineShots.js';

// Clip 15 (II.3b, Zoltan's "seize" and Cyrus's laugh, 637 BC), the speed process, 2026-12-19: the shots, the times of what happens, the two lines. It opens on clip 14's last frame (the same lens, still pushing in) and tiles with it.
// Voices (public/cinema-broken-e4/audio/manifest.json, clip02/takeParts.mjs gap 3):
// ep4-zo-seize 3.86 s: "Seize him now, Majesty," 0.00-2.06; "before he grows teeth!" 2.16-3.86
// ep4-cyrus-laugh 6.31 s: the laugh and "An honest man is worth more than a hostage." 0.02-3.90; "Drink," 4.38-5.10; "Prince of Jin!" 5.18-6.20
export const FPS = 30;
const fr = t => Math.round(t * FPS);
export const TAKE = { seize: 3.86, laugh: 6.31 };
const parts = [
  ['zface', 2.0],     // clip 14's last frame held: Zoltan's face behind the king (FACE S2), the lens still pushing
  ['hilt', 2.0],      // his scowl, the hand going to the hilt (the face; the creak under it). (The lead, 2026-12-20, third look: the hip insert is cut; the creak plays over his face)
  ['seize', 4.2],     // he leans down to the king's ear: ep4-zo-seize; CAMERA S14, the tilted push-in
  ['cas', 2.2],       // Caspian, calm: he heard, or he did not (the face says which)
  ['laugh', 2.5],     // Cyrus laughs, the head back (FACE S4), from the side away from his cup hand
  ['casR', 1.9],      // Caspian listening, a smile coming
  ['toast', 2.7],     // "Drink, Prince of Jin!": Cyrus lifts his cup to him (ARM G8)
  ['casLift', 3.0],   // Caspian lifts his own in answer (ARM G8), a small dignified smile
  ['zEnd', 2.0],      // Zoltan's scowl held a beat behind the king
  ['wide', 3.0],      // the deck at night, the frogs
];
export const SHOTS = sequence(0, parts.map(([name, len]) => ({ name, scene: 'deck', frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
export const L_Z = S.seize + .45, L_C = S.laugh + .15;     // the two lines start
export const E = {
  HILTUP: 1.2,                                             // his right hand goes to the hilt (it is there by the cut at 2.0)
  STEP: 3.45, STEPEND: 4.5,                                 // he steps in to the king's shoulder (walked), leaning as he goes
  BACK: S.laugh + .1,                                        // and back to his mark after the line
  TOAST: L_C + 4.2,                                        // Cyrus's cup out to Caspian ("Drink"), the arm up before the word
  TOASTEND: S.casLift - .3,                                // and back to the carry
  CASLIFT: S.casLift,                                      // Caspian takes up his cup (G.pickUp: grab +.67 s, carried +1.07 s)
  L_Z, L_C,
};
export const LINES = [
  { id: 'ep4-zo-seize', who: 'zoltan', face: 'zoltan', start: L_Z, en: 'Seize him now, Majesty, before he grows teeth!', zh: '君上，趁他还没长出獠牙，现在就把他扣下！',
    parts: [{ at: 0, en: 'Seize him now, Majesty, before he grows teeth!', zh: '君上，趁他还没长出獠牙，现在就把他扣下！' }] },
  { id: 'ep4-cyrus-laugh', who: 'cyrus', face: 'cyrus', start: L_C, en: 'Ha! An honest man is worth more than a hostage. Drink, Prince of Jin!', zh: '哈！一个诚实的人，胜过十个人质。喝酒，晋国公子！',
    parts: [{ at: 0, en: 'Ha! An honest man is worth more than a hostage.', zh: '哈！一个诚实的人，胜过十个人质。' }, { at: 4.3, en: 'Drink, Prince of Jin!', zh: '喝酒，晋国公子！' }] },
];
