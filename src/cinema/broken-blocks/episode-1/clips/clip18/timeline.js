import { sequence } from '../../../../cineShots.js';

// Clip 18 (VII.23-VII.29, "The summit"), the speed process (2026-12-08): the shots, the times of what happens, the lines (clip18/ANNOTATED_STORY.md).
export const FPS = 30;
const fr = t => Math.round(t * FPS);
// the takes' lengths (public/cinema-broken-g4/audio/manifest.json)
export const TAKE = { peak: 7.352, why: 3.392, taught: 3.151, kingDies: 10.289, selene: 7.231 };
const parts = [
  // VII.23 the climb
  ['climb', 3.4], ['city', 2.6], ['eyes', 2.4], ['top', 2.2],
  // VII.24-25 the summit: the knees, the "why", the answer
  ['kneel', 3.2], ['why', 3.8], ['pell', 4.2],
  // VII.26 the ring, the last steps, the brave step, her stillness, the raised blade (cut to black before it falls)
  ['ring', 2.6], ['steps', 2.0], ['brave', 2.2], ['selene', 1.6], ['blade', 2.2],
  // VII.27 the black, and the crown
  ['black', 5.6], ['crown', 5.2], // (the black lasts through "In the last hour before dawn,"; the crown falls under the rest of the line)
  // VII.28 down the far side; her look back
  ['down', 4.3], ['lookBack', 3.0],
  // VII.29 Vex-Ahl passes Pell; the next picture: Pell on his bench, the chapter's card
  ['passes', 3.0], ['bench', 2.6],
];
export const SHOTS = sequence(0, parts.map(([name, len]) => ({ name, scene: 'summit', frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));

// what happens, in film time
export const E = {
  PEAK: S.climb + 1.0,               // n-peak: "about a second after the cut" (7.35 s)
  KNEEL: S.kneel + .55,              // the emperor falls to his knees (A.collapse 'knees', stays)
  WHY: S.why - .2,                   // k-why-2 (3.98 s; B-57, Achird): starts .2 s before the cut so its subtitle ends (S.why + 3.78) before the cut to 'pell' (S.why + 3.8); its speech starts at S.why + .15
  TAUGHT: S.pell + .45,              // pell-taught (3.15 s)
  BLINK: [S.ring + .2, S.ring + .65, S.ring + 1.1, S.ring + 1.55, S.steps + .55], // the End-Walkers blink in, one by one (clip 15's blink)
  STEPS: S.steps - .2,               // Vex-Ahl begins to climb the last steps
  STEP_IN: S.brave + .25,            // the emperor's step in front of Valen
  RAISE: S.blade + .15,              // Vex-Ahl's blade begins to rise
  BLACK: S.black,                    // the picture goes black
  NARR: S.black + .35,               // n-king-dies-2
  CROWN: S.crown + .3,               // the crown is dropped (the game's drop: it falls, settles and lies)
  SELENE: S.down + .15,              // n-selene-taken (7.23 s)
  LOOK: S.lookBack + .45,            // she looks back once
  OUT: S.passes + 1.75,              // the End-Walkers blink away after Vex-Ahl
  CARD: S.bench + .1,                // chapter VIII's card over Pell
};
export const LINES = [
  { id: 'n-peak', start: E.PEAK, en: 'Aurelian fled with young Valen to the Great Beacon—whose flame guided Vex-Ahl straight to them.', zh: '幽王带着伯服逃上骊山烽火台——而正是那道光柱，为犬戎王指明了方向。' },
  { id: 'k-why-2', face: 'emperor', start: E.WHY, en: 'The beacon is lit... why did no one come?', zh: '烽火明明点着了……为什么没有人来？' },
  { id: 'pell-taught', face: 'pell', start: E.TAUGHT, en: 'Because you taught them not to, Majesty.', zh: '因为是您亲手教会他们，不要来的，陛下。' },
  { id: 'n-king-dies-2', start: E.NARR, en: 'In the last hour before dawn, Vex-Ahl struck down both Emperor Aurelian and his young heir Valen.', zh: '黎明前的最后一个时辰，犬戎王挥下利刃，幽王与伯服双双殒命骊山。' },
  { id: 'n-selene-taken', start: E.SELENE, en: 'Selene, who had laughed only once, was carried off into the dark.', zh: '一生只笑过一次的褒姒，被掳进了无边的黑暗。' },
];
