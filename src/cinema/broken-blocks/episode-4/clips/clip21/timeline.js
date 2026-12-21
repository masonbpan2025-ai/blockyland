import { sequence } from '../../../../cineShots.js';

// Clip 21 (III.2a, the courier in Copper Keep's yard and Hugh's "Honor the Emperor", 635 BC), the speed process, 2026-12-20: the shots, the times of what happens, the two lines. Voices (public/cinema-broken-e4/audio/manifest.json,
// clip02/takeParts.mjs gap 3, and the voice's own envelope for where the sentences split):
// ep4-courier 7.21 s: the gasp 0.04-1.04, "Prince Dorian has brought the Dire Horde into East-Hollow!" 1.12-4.7 ("into East-Hollow" from 3.7); "The Emperor has fled!" 5.1-7.0
// ep4-king 15.37 s: "Remember how Qi rose, my lord?" 0.00-2.5; "First, win the people's hearts;" 3.1-5.0, "next," 5.6-6.2, "Honor the Emperor." 6.6-7.7; "Put Emperor Ilian back on his throne," 8.9-10.9; "and every realm under heaven will look to Jin!" 11.5-15.0
export const FPS = 30;
const fr = t => Math.round(t * FPS);
export const TAKE = { courier: 7.21, king: 15.37 };
const parts = [
  ['gallop', 3.3],     // he gallops up the road to Copper Keep, beside him, the hooves (HORSE S4)
  ['slide', 2.0],      // the horse slides to a stop in the yard (HERO: HORSE S5 start to stop), the dust
  ['off', 2.2],        // he swings down (HORSE S13, the quick dismount) with the book, and runs to the two at the bench
  ['courier', 3.8],    // "Prince Dorian has brought the Dire Horde into East-Hollow!": breathless, the book held out
  ['flashA', .3],      // FLASH (CAM S12), 9 frames, on "into East-Hollow": the Dire Horde's raiders and the empty throne
  ['take', 2.9],       // "The Emperor has fled!": Hugh takes the book (ARM G6-G7), side-on
  ['casRise', 2.8],    // Caspian stands at once (FACE S6)
  ['tap', 3.0],        // Hugh holds the book open to him and taps the page (ARM G4), eyes gleaming; "Remember how Qi rose, my lord?"
  ['casL', 2.3],       // Caspian listens, standing
  ['hughF', 1.8],      // "First, win the people's hearts; next,"
  ['book', 2.6],       // "Honor the Emperor.": the book sharp and lit, the finger on the page again
  ['hughC', 3.0],      // "Put Emperor Ilian back on his throne,"
  ['casL2', 3.9],      // "and every realm under heaven will look to Jin!": Caspian's face setting
  ['decision', 4.2],   // END on Caspian's decision: the nod, set and resolved
];
export const SHOTS = sequence(0, parts.map(([name, len]) => ({ name, scene: name === 'flashA' ? 'flash' : 'jin', frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
export const L_C = S.courier + .25, L_K = S.tap + 1.2;           // the two lines start
export const E = {
  STOP: 3.95,                                                      // the horse is still (the path's last key); the slide is the 0.85 s before
  OFF: 4.35,                                                       // his hands to the saddle: the quick dismount
  LAND: 5.45,                                                      // his feet on the ground (read from the dismount; sound only)
  GIVE: S.take + .3,                                               // the book held out
  TAKE: S.take + .6,                                               // Hugh's hand on it
  TURN0: S.take + 2.2,                                             // Hugh turns to Caspian
  RISE: S.casRise + .5,                                            // Caspian stands (the courier's line has just ended)
  TAP1: S.tap + .5, TAP2: L_K + 6.55,                              // the finger on the page, then on "Honor the Emperor" (Hugh says it at L_K + 6.6)
  NOD: S.decision + 1.6,
  FLASH: S.flashA, L_C, L_K,
};
export const LINES = [
  { id: 'ep4-courier', who: 'courier', face: 'courier', start: L_C, en: 'Prince Dorian has brought the Dire Horde into East-Hollow! The Emperor has fled!', zh: '王子带勾结狄人攻入洛邑！天子出奔了！',
    parts: [{ at: 0, en: 'Prince Dorian has brought the Dire Horde into East-Hollow!', zh: '王子带勾结狄人攻入洛邑！' }, { at: 5.1, en: 'The Emperor has fled!', zh: '天子出奔了！' }] },
  { id: 'ep4-king', who: 'hugh', face: 'hugh', start: L_K, en: 'Remember how Qi rose, my lord? First, win the people\u2019s hearts; next, Honor the Emperor. Put Emperor Ilian back on his throne, and every realm under heaven will look to Jin!',
    zh: '还记得齐国是怎么崛起的吗，君上？内修政理，外行尊王。护送天子重回洛邑，天下诸侯必心向晋国！',
    parts: [{ at: 0, en: 'Remember how Qi rose, my lord?', zh: '还记得齐国是怎么崛起的吗，君上？' }, { at: 3.1, en: 'First, win the people\u2019s hearts; next, Honor the Emperor.', zh: '内修政理，外行尊王。' }, { at: 8.5, en: 'Put Emperor Ilian back on his throne, and every realm under heaven will look to Jin!', zh: '护送天子重回洛邑，天下诸侯必心向晋国！' }] },
];
