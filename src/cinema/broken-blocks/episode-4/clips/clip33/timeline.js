import { sequence } from '../../../../cineShots.js';

// Clip 33 (V.1a, Earthmound, 632 BC: the lords climb, the red bow), the speed process, 2026-12-20: the shots, the times of what happens, the line. Voice (public/cinema-broken-e4/audio, the voice's own envelope):
// ep4-crown 13.47 s: "For rescuing the royal house," 0.0-1.9; "keeping your sacred word," 2.4-4.0; "and breaking Chu at Wallsford" 4.4-6.7; "by the Emperor's decree," 7.4-9.0; "Duke Caspian of Jin is named Leader of all Lords!" 9.3-13.47
export const FPS = 30;
const fr = t => Math.round(t * FPS);
export const TAKE = { crown: 13.47 };
const parts = [
  ['plain', 3.6, 'em'],       // the caption on first sight: Earthmound, the terrace, the hall; the lords ride in at the foot of the terrace (HORSE S4)
  ['off', 3.2, 'em'],         // HORSE S13: they swing down from chestnut, cream and brown horses
  ['climb1', 3.4, 'em'],      // CROWD S10-S12: the column up the wide steps (the lower flight), seen coming up toward the lens
  ['climb2', 3.0, 'em'],      // the upper flight
  ['top', 3.4, 'em'],         // they walk to the line before the hall
  ['faceA', 3.6, 'em'],       // HERO FACE S5: the lords in a line, every face its own: Magnus, Qi's young duke, Lucian with Corin
  ['faceB', 3.6, 'em'],       // Milo, Westmarch, Cairnhold (very small, very polite)
  ['hall', 2.2, 'em'],        // Emperor Ilian steps out of the hall
  ['ilian', 3.2, 'em'],       // he walks the aisle to the top of the steps, the servant with the tray behind
  ['capClimb', 3.0, 'em'],    // Caspian climbs the steps to him
  ['kneel', 2.4, 'em'],       // he kneels (kneelBeside)
  ['tray', 3.4, 'em'],        // ARM G6-G7: Ilian lifts the red bow from the tray and places it in Caspian's hands
  ['c1', 1.0, 'em'],          // ep4-crown: Ilian, "For rescuing the royal house,"
  ['f1', .3, 'em'],           // FLASH 9 frames: Ilian back on his throne (clip 22; held on his face until it is built in)
  ['c2', 1.7, 'em'],          // "keeping"
  ['f2', .3, 'em'],           // FLASH: the column marching back (clip 26)
  ['c3', 2.4, 'em'],          // the lords' faces
  ['f3', .3, 'em'],           // FLASH: Chu's rout (clip 32)
  ['c4', 3.3, 'em'],          // "by the Emperor's decree," Ilian wide
  ['c5', 4.2, 'em'],          // "Duke Caspian of Jin is named Leader of all Lords!": Caspian kneeling with the bow
  ['end', 2.0, 'em'],         // Caspian on one knee, the bow in his hands; clip 34 opens as he rises
];
export const SHOTS = sequence(0, parts.map(([name, len, scene]) => ({ name, scene, frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
export const L_C = S.c1;
export const E = {
  CAPTION: .3,                                       // "Earthmound · 632 BC" on first sight (2.9 s)
  ARR: [S.off - .75, S.off - .4, S.off - .05],       // the stops of Lucian's, Qi's, Magnus's horses
  OFF: [S.off + .3, S.off + .6, S.off + .9],         // their hands to the saddle
  PICK: S.tray + .05, GIVE: S.tray + 1.2, TAKE: S.tray + 1.75,     // ARM G6: he lifts the bow off the tray; G7: he holds it out and lets go; Caspian takes it
  KNEEL0: S.kneel + .35,                             // he sinks to the knee
  SERVE: S.hall + .0,
};
export const LINES = [
  { id: 'ep4-crown', who: 'ilian', face: 'ilian', start: L_C, en: 'For rescuing the royal house, keeping your sacred word, and breaking Chu at Wallsford\u2014by the Emperor\u2019s decree, Duke Caspian of Jin is named Leader of all Lords!', zh: '晋侯重耳勤王匡周、守信退避、城濮大破楚师——今册封为诸侯之长！赐彤弓卢矢，代天子号令四方！',
    parts: [{ at: 0, en: 'For rescuing the royal house,', zh: '晋侯重耳勤王匡周、' }, { at: 2.4, en: 'keeping your sacred word,', zh: '守信退避、' }, { at: 4.4, en: 'and breaking Chu at Wallsford\u2014', zh: '城濮大破楚师——' }, { at: 7.4, en: 'by the Emperor\u2019s decree,', zh: '今册封为诸侯之长！' }, { at: 9.3, en: 'Duke Caspian of Jin is named Leader of all Lords!', zh: '赐彤弓卢矢，代天子号令四方！' }] },
];
