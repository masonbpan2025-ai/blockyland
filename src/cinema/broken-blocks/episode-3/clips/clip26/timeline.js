import { sequence } from '../../../../cineShots.js';

// Clip 26 (row 22 of PLAN.md, V.1: the soft court; file number 26), the speed process, 2026-12-15. Goldport's Gilded Throne Hall by day (hall.js): Haldor lolls on his throne among red cushions, a court in a line (FACIAL_ACTING S5, CAMERA_SHOTS S2's low dolly),
// Yorick holds out the bowl of soup (ARM G7 give; clip 25 drinks it), `ep3-joke` with a 9-frame FLASH of Jasper away on his donkey with his tea chests, Kaelen's laugh (FACE S4 `joy`, `ep3-ka1`), Bors at the door on a whip (CAMERA S6),
// `ep3-bors-urgent` with a 9-frame FLASH of Galen in his sickbed (sickroom.js, the room clips 27-28 import), FACIAL_ACTING S6 on Haldor and Bors, the cup set down hard on the throne's arm (ARM G10, `ep3-bors-urgent-sfx`). About 41 s (the PLAN's 45).
// PLAN (film seconds): 0 wide | 2.4 court | 6.0 bowl | 10.5 joke (`ep3-joke` from 10.5, to 17.28) | 12.1 flashJ (9 frames) | 12.4 haha | 14.8 laugh | 17.4 ka (`ep3-ka1` from 17.4, to 25.8) | 21.6 roar | 23.6 hall | 26.0 whip (`ep3-bors-urgent` from 26.0) | 28.7 flashG (9 frames) | 29.0 walk | 31.2 pair | 33.8 cup | 37.0 end | 41.4
export const FPS = 30;
const fr = t => Math.round(t * FPS);
export const parts = [['wide', 2.4], ['court', 3.6], ['bowl', 4.5], ['joke', 1.6], ['flashJ', 9 / FPS], ['haha', 2.4], ['laugh', 2.6], ['ka', 4.2], ['roar', 2.0], ['hall', 2.4], ['whip', 2.7], ['flashG', 9 / FPS], ['walk', 2.2], ['pair', 2.6], ['cup', 3.2], ['end', 4.4]];
export const SHOTS = sequence(0, parts.map(([name, len]) => ({ name, scene: 'goldport', frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
export const E = {
  BOWL: S.bowl + .3,            // Yorick holds the bowl out to Haldor (ARM G7 give, held a long while: nobody takes it)
  JOKE: S.joke,                 // ep3-joke (6.78 s): "...and then I told Jasper," .08-.84; "Hope your tea stays warm! Hahaha!" 1.16-6.76
  KA: S.ka,                     // ep3-ka1 (8.40 s): the whole of it, one breath of laughter and flattery
  DOOR: S.hall - .3,            // Bors steps into the doorway (the west wall, x -18) and strides down the hall
  BORS: S.whip,                 // ep3-bors-urgent (6.03 s): "My lord-" .02-.64; "stop the feast." 1.0-1.9; "Prime Minister Galen is fading." 2.72-4.34; "He's asking for you." 5.12-6.02
  CUPGO: S.cup - .6,            // Haldor's hand goes down with the cup (ARM G10), fast
  CLACK: S.cup + .3,            // the cup is down on the throne's arm (the gesture's `down` mark is tuned to it)
  FLASHJ: S.flashJ, FLASHG: S.flashG,
};
const phr = (at, en, zh) => ({ at, en, zh });
export const LINES = [
  { id: 'ep3-joke', who: 'haldorSoft', face: 'haldor', start: E.JOKE, en: '...and then I told Jasper, “Hope your tea stays warm!” Hahaha!',
    parts: [phr(.08, '...and then I told Jasper,', '……然后寡人对公子纠说：'), phr(1.16, '“Hope your tea stays warm!” Hahaha!', '“祝你茶别凉了！”哈哈哈！')], zh: '……然后寡人对公子纠说：“祝你茶别凉了！”哈哈哈！' },
  { id: 'ep3-ka1', who: 'kaelen', face: 'kaelen', start: E.KA, en: 'Genius! Pure comedic genius, my lord! Nobody in ten thousand years could match your wit!',
    parts: [phr(0, 'Genius! Pure comedic genius, my lord! Nobody in ten thousand years could match your wit!', '绝妙！千古奇才啊君上！一万年也出不了您这么幽默的霸主！')], zh: '绝妙！千古奇才啊君上！一万年也出不了您这么幽默的霸主！' },
  { id: 'ep3-bors-urgent', who: 'bors', face: 'bors', start: E.BORS, en: 'My lord—stop the feast. Prime Minister Galen is fading. He’s asking for you.',
    parts: [phr(.02, 'My lord—stop the feast.', '君上——别笑了。'), phr(2.72, 'Prime Minister Galen is fading.', '管相快不行了，'), phr(5.12, 'He’s asking for you.', '他想见您最后一面。')], zh: '君上——别笑了。管相快不行了，他想见您最后一面。' },
];
