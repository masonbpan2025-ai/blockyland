import { sequence } from '../../../../cineShots.js';

// Clip 3 (I.2's opening on Chu's deck, B-06; I.2a, the Redwater: Chu's column wades the river, ep4-milo1, Sorin's book, the CLONK, ep4-so1), 2026-12-18 (B-06,
// 2026-12-19: the deck opens the clip, the Redwater's holds trimmed to fit 59 s, every line kept): the shots, the times of what happens, the lines. The
// battle's own clock (redwater/battle.js rw) runs with the film's on the Redwater: rw = t + RW0, the column's head at the north shelf on the last frame
// (rw 51.6, where clip 4 starts); the march (still under Cyrus's line) is the same column days before on the south bank's approach, on its own clock (MARCH).
export const FPS = 30;
const fr = t => Math.round(t * FPS);
// the takes' lengths (public/cinema-broken-e4/audio/manifest.json): ep4-cy-laugh 2.47 ("Ha!" 0.2-0.6, "ha" 1.4-1.5, "ha ha" 2.0-2.4); ep4-cy-north 10.43
// ("Haldor is dead," 0-1.45, "and Sorrel's little duke wants his crown?" 1.7-4.45 ("Sorrel's little" about 1.85-2.8), a scoff 4.7-4.95, "Let him read his
// book." 5.55-6.85, "The whole north is Chu's for the taking!" 7.4-10.3); ep4-zo-north2 4.83 ("Then we march north" 0.5-1.8, "and Sorrel stands first in
// our road." 2.2-4.4; the brisk retake: the first, ep4-zo-north, ran 5.24, and Cyrus's brisk retake ep4-cy-north2 ran longer, 10.95, so the first is used);
// ep4-milo1 8.36 ("My lord!" 0-0.8, "Chu outnumbers us three to one," 1.23-3.13, "and they're stuck waist-deep in the river!" 3.42-5.33, "Sound the drums -
// strike them now!" 6.13-8.36); ep4-so1 8.69 (the gasp and "Uncivilized!" 0-1.17, "Page forty-two:" 1.73-2.50, the rule 3.29-6.63, "Wait until they reach
// dry land!" 7.23-8.69)
export const TAKE = { laugh: 2.47, cyrus: 10.43, zoltan: 4.83, milo: 8.36, so: 8.69 };
const L_CY = 2.6, FLASH_IN = 2.75;                // (Cyrus's line 0.12 s after the laugh's take, the director's least gap between two lines; the flash on "duke" in "Sorrel's little duke" in his take)
const parts = [
  ['deck', 2.6, 'deck'],                          // CAM a wide with a move on the hold: Chu's stilt fortress over the mangrove swamp by day, the two small on its deck; the laugh on the first frame (caption: the place)
  ['cyrus', L_CY + FLASH_IN - 2.6, 'deck'],       // FACE S6: ruler and marshal, a court gap; Cyrus amused: "Haldor is dead, and Sorrel's little duke ..." (captions: Cyrus)
  ['flash', 9 / FPS, 'yard'],                     // CAM S12: 9 frames of clip 2's HERO shot, Sorin holding the book up to the sky (clip02/year.js's lens and pose)
  ['cyrus2', 4.1, 'deck'],                        // FACE S6: back on Cyrus: "... wants his crown? Let him read his book."
  ['staff', 1.8, 'deck'],                         // ARM G3: turned north, he levels Vira's staff at it, the teal gem glowing; low hero lens: "The whole north is Chu's ..."
  ['march', 1.5, 'march'],                        // CROWD S10: "... for the taking!": the column marching north on the Redwater's south approach, a long lens
  ['zoltan0', 5.0, 'deck'],                         // FACE S6: Zoltan: "Then we march north - and Sorrel stands first in our road." A cold smile (captions: Zoltan)
  ['open', 3.6],                                  // CROWD S10: Chu's host from low on the north bank, a long lens: the column wading, its waiting host wide across the far bank into the haze (caption: the place)
  ['line', 2.9],                                  // CAM S2 / A's rollCall: along Sorrel's front rank at the shins, the lens travelling past the three in its middle
  ['knoll', 3.0],                                 // FACE S6: Sorin and Milo on the knoll, the book clutched, the sword drawn (caption: Milo)
  ['crane', 5.2],                                 // CROWD S10-S11: high over the column in the water, the crane down into the few at its head, boards over their heads
  ['peek', 2.7],                                  // ARCH S4 `peek`: one looks out from under his board at the north bank
  ['zoltan', 3.0],                                // Zoltan on his black horse on the far bank, the banner and its bearer; the column going in past him
  ['milo', 3.8],                                  // ep4-milo1: "My lord!", the point at the river (ARM G3)
  ['river', 2.2],                                 // what he tells: the waders close, waist-deep, boards over their heads, the water breaking round them, the column back behind them
  ['plead', 3.0],                                 // "Sound the drums - strike them now!"
  ['gasp', 2.0],                                  // ep4-so1: the two whole: the gasp, the book up and flipped open (I-2), "Uncivilized!"; the point at the page goes out (ARM G4)
  ['page', 2.5],                                  // his own view of the open book on his palm (clip03.js povLens: the lens at his eyes, the pages the right way up), his finger stopped short over page 42
  ['read', 2.0],                                  // his face as he reads the rule out, the head bent to the page
  ['bonk', 2.7],                                  // HERO ARM G14: the book shut, the jab on Milo's helmet, CLONK, the flinch; "Wait until they reach dry land!"
  ['end', 2.3],                                   // the column wades on, its head at the north shelf
];
export const SHOTS = sequence(0, parts.map(([name, len, scene = 'redwater']) => ({ name, scene, frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
export const RW0 = 51.6 - END;                    // (the battle's clock on the Redwater: rw 51.6 on the last frame, clip 4's first; the opening's length is taken off it)
export const MARCH = { rw0: -60, rate: 2.4 };     // (the march's clock: the column's head 30 m short of the water at the shot's start, at 1.2 m/s, a marching pace)

// what happens, in film time (arm-acting's frame counts: a point is out 10 frames after it starts; the jab's contact 11 frames after the book shuts)
export const E = {
  LAUGH: 0,                                       // ep4-cy-laugh (2.47 s): on the first frame (the cut from clip 2's cheer)
  LINE_CY: L_CY,                                  // ep4-cy-north (10.43 s)
  FLASH: L_CY + FLASH_IN,                         // (the flash's 9 frames on "Sorrel's little")
  STAFF: L_CY + 7.2,                              // his staff levelled north (G3): out 10 frames later, on "The whole north" (take 7.4)
  LINE_ZO: L_CY + TAKE.cyrus + .13,               // ep4-zo-north2 (4.83 s; its first 0.4 s a breath), as Cyrus's take ends (no line runs into the next)
  LINE_MILO: S.milo + .4,                         // ep4-milo1 (8.36 s)
  LINE_SO: S.gasp + .2,                           // ep4-so1 (8.69 s)
  PEEK: S.peek + 14 / FPS,                        // the head comes up from under the board (archery S4's T_PEEK: the shot's start + 14 frames)
};
E.POINT = E.LINE_MILO + .95;                      // Milo's point (G3): the straight arm out 10 frames later, on "Chu outnumbers"
E.POINT_BACK = E.LINE_MILO + 5.0;                 // ... held to "in the river!", the arm at rest again before the cut to the plea (35.0)
E.OPEN = E.LINE_SO + .12;                         // the book from his chest to his hands' reading place (10 frames) ...
E.OPENED = E.OPEN + 11 / FPS;                     // ... and flipped open there (I-2)
E.PAGE = E.LINE_SO + 1.3;                         // his left hand's point at the page (G4, a near thing on a bent arm): out on "Page forty-two"
E.PAGE_BACK = E.LINE_SO + 5.7;                    // ... held through the rule (back, and the body free, before the jab)
E.JAB = E.LINE_SO + 6.5;                          // the book snaps shut and comes up into the guard; the jab (G14) ...
E.CLONK = E.JAB + 11 / FPS;                       // ... lands on Milo's helmet 11 frames later (the guard 6, the cock 2, the strike 3: punch's jab): CLONK; Milo flinches
const phr = (at, en, zh) => ({ at, en, zh });   // (a line's part: its time from the line's start, as episode 3's clip 2)
export const LINES = [
  { id: 'ep4-cy-laugh', who: 'cyrus', face: 'cyrus', start: E.LAUGH, en: 'Ha! Ha ha ha!', zh: '哈！哈哈哈！' },
  { id: 'ep4-cy-north', who: 'cyrus', face: 'cyrus', start: E.LINE_CY, en: 'Haldor is dead, and Sorrel\u2019s little duke wants his crown? Let him read his book. The whole north is Chu\u2019s for the taking!', zh: '齐桓公一死，宋国那个小公爵就想当盟主？让他捧着书念去吧。整个北方，都是楚国的囊中之物！',
    parts: [phr(0, 'Haldor is dead, and Sorrel\u2019s little duke wants his crown?', '齐桓公一死，宋国那个小公爵就想当盟主？'), phr(4.6, 'Let him read his book.', '让他捧着书念去吧。'), phr(7.3, 'The whole north is Chu\u2019s for the taking!', '整个北方，都是楚国的囊中之物！')] },
  { id: 'ep4-zo-north2', who: 'zoltan', face: 'zoltan', start: E.LINE_ZO, en: 'Then we march north\u2014and Sorrel stands first in our road.', zh: '那就挥师北上——第一个挡路的，就是宋国。',
    parts: [phr(0, 'Then we march north\u2014', '那就挥师北上——'), phr(2.1, 'and Sorrel stands first in our road.', '第一个挡路的，就是宋国。')] },
  { id: 'ep4-milo1', who: 'milo', face: 'milo', start: E.LINE_MILO, en: 'My lord! Chu outnumbers us three to one, and they\u2019re stuck waist-deep in the river! Sound the drums\u2014strike them now!', zh: '君上！楚军人多势众，此刻正半渡河水、首尾难顾！快擂鼓——趁现在半渡而击！',
    parts: [phr(0, 'My lord! Chu outnumbers us three to one,', '君上！楚军人多势众，'), phr(3.42, 'and they\u2019re stuck waist-deep in the river!', '此刻正半渡河水、首尾难顾！'), phr(6.13, 'Sound the drums\u2014strike them now!', '快擂鼓——趁现在半渡而击！')] },
  { id: 'ep4-so1', who: 'sorin', face: 'sorin', start: E.LINE_SO, en: 'Uncivilized! Page forty-two: \u201cA true gentleman never attacks a foe with wet boots!\u201d Wait until they reach dry land!', zh: '太粗鲁了！礼法第四十二页：\u201c君子不趁人之危，不击半渡！\u201d等他们全上了岸再说！',
    parts: [phr(0, 'Uncivilized! Page forty-two:', '太粗鲁了！礼法第四十二页：'), phr(3.29, '\u201cA true gentleman never attacks a foe with wet boots!\u201d', '\u201c君子不趁人之危，不击半渡！\u201d'), phr(7.23, 'Wait until they reach dry land!', '等他们全上了岸再说！')] },
];
