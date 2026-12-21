import { sequence } from '../../../../cineShots.js';

export const FPS = 30;
export const E = {
  PLAN: .34, POINT: 6.36, BEACON: 6.17, BRAM: 15.18, HALT: 21.37, ORDER: 21.80,
  RISE: 21.98, SPEAK: 23.60, LIGHT_IT: 27.55, BOW: 28.07, END: 29.2,
};

export const LINES = [
  { id: 'g-plan', face: 'vesper', start: E.PLAN, en: 'Majesty... I have a deliciously theatrical idea.', zh: '陛下……臣有一个极富戏剧性的妙计。' },
  { id: 'g-light', face: 'vesper', start: E.BEACON, en: 'Light the Great Beacon. Five mighty warlords sprinting here in their nightshirts—now THAT is comedy.', zh: '点燃大烽火台。五位威风凛凛的领主穿着睡衣一路狂奔而来——这才是喜剧啊。' },
  { id: 'b-no', face: 'bram', start: E.BRAM, en: 'No! The beacon is a sacred oath. Break it once, and it stays broken!', zh: '不行！烽火是神圣的誓言。破一次，就再也补不回来了！' },
  { id: 'k-light-2', face: 'emperor', start: E.SPEAK, en: 'I am the High Emperor! My beacon, my rules. Light it!', zh: '我是天子！我的烽火，我说了算。点火！' },
];

const cuts = [
  ['slump', 0], ['whisper', 60], ['points', 183], ['beacon', 232], ['scheme', 272], ['temptation', 394],
  ['bramEnters', 455], ['bramOath', 519], ['rises', 654], ['order', 735], ['seleneLooks', 817], ['bows', 843], ['reaction', 862],
];
export const SHOTS = sequence(0, cuts.map(([name, frame], i) => ({
  name, scene: 'hall', frames: (cuts[i + 1]?.[1] ?? E.END * FPS) - frame,
})), { fps: FPS });
