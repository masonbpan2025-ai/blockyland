import { sequence } from '../../../../cineShots.js';

export const FPS = 30, FRAMES = 1008;
export const E = {
  RIDE: .42, DAWN: 8.07, FLORIN: 12.72, MOAT: 14.53, NOBODY: 20.35,
  SIP: 25.84, JOKE: 28.35, STAND: 28.44, CHEERS: 30.12, END: FRAMES / FPS,
};
export const LINES = [
  { id: 'n-ride', start: E.RIDE, en: 'All night five armies thundered across lava, swamp, sea, and blizzard.', zh: '五路大军冒着熔岩、沼泽、怒海与暴雪，狂奔了一整夜。' },
  { id: 'n-dawn', start: E.DAWN, en: 'At dawn, they reached the gates of the Hallowed Citadel—', zh: '黎明时分，他们终于赶到了镐京城下——' },
  { id: 'florin-where', face: 'florin', start: E.FLORIN, en: 'Where... is the enemy?! We came... to save you!', zh: '敌人在……哪儿？！我们……来救驾了！' },
  { id: 'n-nobody', start: E.NOBODY, en: 'There was no enemy. Only Aurelian and Selene, sipping cocoa on the gatehouse.', zh: '根本没有敌人。只有幽王和褒姒，在城楼上悠闲地喝着热可可。' },
  { id: 'k-joke-2', face: 'emperor', start: E.JOKE - .2, en: 'Hahaha! Surprise! Thanks for the morning cardio, everyone!', zh: '哈哈哈！惊喜！谢谢大家早晨来跑操！' },
];
const cuts = [
  ['jinRace', 'jin', 0], ['lava', 'qin', 88], ['swamp', 'chu', 146], ['sea', 'qi', 169], ['blizzard', 'yan', 195],
  ['dawnWide', 'citadel', 241], ['tiredRanks', 'citadel', 307], ['staggers', 'citadel', 379], ['moat', 'citadel', 436],
  ['plea', 'citadel', 528], ['closedGate', 'citadel', 608], ['cocoaReveal', 'citadel', 658], ['sip', 'citadel', 752],
  ['dryLook', 'citadel', 817], ['emperorStands', 'citadel', 850], ['morningCardio', 'citadel', 934],
];
export const SHOTS = sequence(0, cuts.map(([name, scene, at], i) => ({
  name, scene, frames: (cuts[i + 1]?.[2] ?? FRAMES) - at,
})), { fps: FPS });
