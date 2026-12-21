import { sequence } from '../../../../cineShots.js';

// Clip 2 (I.2, "Florin steps down"), the speed process, 2026-12-09: the shots, the times of what happens, the lines.
export const FPS = 30;
const fr = t => Math.round(t * FPS);
// the takes' lengths (public/cinema-broken-e2/audio/manifest.json): cl-levy 8.28, fl-retire 15.14
export const TAKE = { levy: 8.28, retire: 15.14 };
const parts = [
  ['quay', 3.3],                                   // noon on the quay: the clerk sprints along it to Florin; porters carry chests behind
  ['levy1', 3.6], ['levy2', 4.0],                  // cl-levy: the clerk, panting; the two of them, the scroll handed over
  ['read', 2.3],                                   // Florin reads, and snorts
  ['retire1', 1.4], ['beacon', .3], ['retireB', 1.0], // fl-retire: his face; under 'beacons?' a 9-frame flash of a beacon blazing at midnight (B-28, 2026-12-14: CAMERA S12; clip02/flash.js)
  ['pig', .3], ['pigFace', .3], ['retire2', 2.9],  //   under 'Pig-rides in pajamas?!' two 9-frame flashes of his pig ride (episode 1); then him turned toward the city
  ['toss', 2.6], ['steps', 3.3],                   // the crown tossed; it lands on the palace steps at Xander's feet
  ['porters', 3.2], ['gate', 2.4], ['slam', 1.8],  // the porters along the quay; the villa gate, the chests set down; the iron door slammed, side-on (the skills-fix round, 2026-12-14)
];
export const SHOTS = sequence(0, parts.map(([name, len]) => ({ name, scene: 'keep', frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));

// what happens, in film time (the line's own words: cl-levy 0-.85 "Lord Florin!", 1-1.9 "another imperial levy", 3-4 "from East-Hollow", 5.75-7.45 "calling for troops!";
// fl-retire 0-2 "Fake midnight beacons?", 2.5-4.5 "Pig-rides in pajamas?!", 4.85-5.85 "No thank you!", 6.35-8 "Let Duke Xander keep", 8.25-9.4 "Goldport's crown", 10.15-15 "I am retiring ... forever!")
export const E = {
  RUN: 0,                            // the clerk runs from the pier
  ARRIVE: 3.3,                       // he is in front of Florin
  LEVY: 3.3,                         // cl-levy (8.28 s)
  GIVE: 6.85,                        // the scroll held out (out 11 frames later, taken 8 after)
  RETIRE: 13.2,                      // fl-retire (15.14 s)
  LET_GO: 18.3,                      // "No thank you!": the scroll lets go of his hand and falls
  TURN: 17.8,                        // he squares up toward the city
  TOSS: 20.7,                        // the toss starts (the crown leaves the hand 14 frames later, on "Goldport's crown")
  LAND: 23.2,                        // the crown lands on the step at Xander's feet
  DOWN: [29.3, 30.1, 30.8],          // the three porters set their chests on the stacks inside the gate (putDown's `down`)
  SLAM: 31.3,                        // Florin's fist on the iron door (the punch's `hit`): the leaf swings shut
};
// the captions (rule 16; CONTINUITY.md 7, 2026-12-15): each important person and place on the first clear shot, 2.5-4 s, never across a subtitle change
export const LABELS = [
  { from: 0.1, to: 3.25, text: "Qi · Goldport harbour  /  齐国 · 临淄港" },
  { from: 6.95, to: 10.85, text: "Florin, Goldport's old harbour lord  /  弗罗林" },
  { from: 22.55, to: 25.25, text: "Xander, Duke of Qi  /  齐襄公" },
];
export const LINES = [
  { id: 'cl-levy', who: 'clerk', face: 'clerk', start: E.LEVY, en: 'Lord Florin! Another imperial levy from East-Hollow—and the capital is calling for troops!', zh: '弗罗林大人！洛邑又发来天子征召——还催着要粮要兵！' },
  { id: 'fl-retire', who: 'florin', face: 'florin', start: E.RETIRE, en: "Fake midnight beacons? Pig-rides in pajamas?! No thank you! Let Duke Xander keep Goldport's crown—I am retiring to my villa with fifty chests of emeralds forever!", zh: '半夜戏弄人的假烽火？穿睡衣骑猪狂奔？！免谈！临淄的王冠留给齐襄公吧——本领主带着五十箱绿宝石永远归隐养老去！', parts: [{ at: 0, en: "Fake midnight beacons? Pig-rides in pajamas?! No thank you!", zh: "半夜戏弄人的假烽火？穿睡衣骑猪狂奔？！免谈！" }, { at: 5.6, en: "Let Duke Xander keep Goldport's crown—", zh: "临淄的王冠留给齐襄公吧——" }, { at: 9.3, en: "I am retiring to my villa with fifty chests of emeralds forever!", zh: "本领主带着五十箱绿宝石永远归隐养老去！" }] },
];
