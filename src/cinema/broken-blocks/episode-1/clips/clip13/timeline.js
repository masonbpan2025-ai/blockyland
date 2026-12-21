import { sequence } from '../../../../cineShots.js';

export const FPS = 30, FRAMES = 906, END = FRAMES / FPS;
const cuts = [
  ['summit', 0], ['pellLights', 42], ['secondBeacon', 103], ['thirdBeacon', 166],
  ['halfTheHosts', 228], ['thinSmile', 262], ['twoHosts', 299], ['onlyFlorin', 355],
  ['carrot', 448], ['pigStops', 515], ['uncertainToast', 541], ['anotherPrank', 566],
  ['pigTurns', 632], ['emptyPlain', 693], ['coldCup', 749], ['pellWaits', 798],
];
export const SHOTS = sequence(0, cuts.map(([name, at], i) => ({
  name, scene: 'citadel', frames: (cuts[i + 1]?.[1] ?? FRAMES) - at,
})), { fps: FPS });
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
export const E = {
  AGAIN: .11, CATCH: 2.48, THIRD_LIGHT: 5.89, FEWER: 7.91, STOP: 17.36,
  TOAST: 18.22, FLORIN: 18.94, SWING: 21.10, GONE: 22.71, NOBODY: 22.61, CARD: 28.92,
};
export const LINES = [
  { id: 'n-again', start: E.AGAIN, en: 'To hear Selene laugh again, Aurelian lit the beacon a second time, and a third.',
    zh: '为了再听褒姒笑一声，幽王第二次、第三次点燃了烽火。' },
  { id: 'n-fewer', start: E.FEWER, en: 'The second time, half the lords came. The third time... only Florin, riding a pig.',
    zh: '第二次，只来了一半领主。第三次……只有弗罗林骑着一头小猪赶来。' },
  { id: 'florin-done', face: 'florin', start: E.FLORIN, en: 'Another prank?! That’s it—I’m going back to bed!',
    zh: '又是恶作剧？！受够了——我回去睡觉了！' },
  { id: 'n-nobody-came', start: E.NOBODY, en: 'After that, when the beacon burned, nobody came at all.',
    zh: '从那以后，烽火再亮，再也没有人来了。' },
];
