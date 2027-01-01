import { E, END, S, SHOTS } from './timeline.js';

// Clip 12c's sound (row 11c, II.5; 2026-12-28): `ep3-call-sfx`: war-horns, one realm after another, closing in one long call over the road; a blade changing hands; the villagers' shout; hundreds of boots on one road. Each place its own
// bed; a march drum runs under the whole call and grows, so the places hang together. The takes are the library's, none newly recorded.
const room = (at, len) => Math.min(len, +(END - at - .03).toFixed(2));
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len: room(at, len), gain, what, meaningful: true, ...extra });
const bed = (take, from, to, gain, lp, what, meaningful = true) => ({ kind: 'AMBIENCE', recipe: 'takeLoopTone', from, to: Math.min(to, END), take, gain, lp, what, meaningful });
const next = n => SHOTS[SHOTS.findIndex(s => s.name === n) + 1]?.at ?? END, till = (a, b) => next(b) - S[a];
export function makeSound() {
  return [
    bed('sfx-e3m-hostgrass', 0, S.chuM, -22, 3200, 'Qi\'s host on Goldport\'s square'),
    bed('sfx-e3m-bank', S.chuM, S.letter, -23, 2600, 'The southern swamp', false),
    bed('sfx-summit-wind', S.letter, END, -27, 2800, 'Wind in the banners', false),
    fx(.0, 'sfx-c15r10-warhorn', 1.5, -10, 'Qi\'s horn calls', { offset: .3 }),
    fx(S.proc2 + 1.4, 'sfx-e3b-swords', 2.0, -15, 'Qi\'s swords go up', { offset: 0 }),
    fx(0, 'sfx-c15r10-wardrums', till('proc', 'chuF'), -20, 'The march drum begins', { offset: 0 }),
    fx(S.letter, 'sfx-c15r10-wardrums', till('letter', 'tusk'), -21, 'The march drum goes on', { offset: 0 }),
    fx(S.chuM - .05, 'sfx-e3m-swords', 3.2, -11, 'Chu\'s swords go up', { offset: .4 }),
    fx(S.chuF + .1, 'sfx-e3-host', 2.8, -18, 'Chu\'s host mutters', { offset: 1.0 }),
    fx(S.letter + .05, 'sfx-c18-paper', 1.6, -12, 'Lucian reads Qi\'s letter', { offset: 0 }),
    fx(S.letter + .3, 'sfx-ls16-horn', 2.6, -17, 'Luvale\'s horn answers', { offset: 2.4 }),
    fx(E.GIVE + .35, 'sfx-e3b-swords', .7, -12, 'The blade rings as it changes hands', { offset: 1.2, rate: 1.3 }),
    fx(E.GIVE + .5, 'sfx-c07-robe', 1.0, -15, 'Corin\'s hand closes on the grip', { offset: 0 }),
    fx(S.west + .2, 'sfx-e3-boards', 2.4, -15, 'Westmarch\'s boards', { offset: 0 }),
    fx(E.CHEER - .05, 'sfx-e3-cheer', next('west') - E.CHEER + .25, -11, 'The families shout with one voice', { offset: 13.0 }),
    fx(E.SHRUG, 'sfx-cloth-squeaks', .9, -16, 'George shrugs', { offset: 1.2 }),
    fx(S.jin + .1, 'sfx-e3-pig', 1.2, -18, 'Jin\'s yard: a hoglin grunts', { offset: 0, rate: .8 }),
    fx(E.AXE - .05, 'sfx-e3d-banner', .8, -11, 'The great axe swings up', { offset: .2, rate: .8 }),
    fx(E.AXE + .15, 'sfx-e3a-roar', 1.8, -14, 'Jin\'s brutes roar', { offset: 0 }),
    fx(S.raise - .3, 'sfx-e3-horns', END - S.raise + .3, -12, 'The realms\' horns, all together', { offset: 7.0 }),
    fx(S.raise, 'sfx-c15r10-march1', END - S.raise, -8, 'Hundreds of boots on one road', { offset: 1.0 }),
    fx(S.raise, 'sfx-c15r10-wardrums', END - S.raise, -14, 'The march drum, full', { offset: 3.0 }),
    ...[0, 1, 2, 3, 4, 5].map(i => fx(E.RAISE(i) - .05, 'sfx-e3d-banner', .6, -13, 'A banner goes up', { offset: .22 * i, rate: 1 + .05 * i })),
    { kind: 'MUSIC', recipe: 'strings', gain: -19, attack: .6, release: 1.6, bright: .5,
      chords: [[.1, S.chuM - .2, ['D2', 'A2', 'D3', 'F3']], [S.chuM, S.letter - S.chuM - .1, ['A#1', 'F2', 'D3']], [S.letter, S.west - S.letter - .1, ['F2', 'C3', 'A3']], [S.west, S.jin - S.west - .1, ['G2', 'D3', 'B3', 'D4']], [S.jin, S.raise - S.jin - .1, ['A2', 'E3', 'C#4']], [S.raise, END - S.raise - .1, ['D2', 'A2', 'D3', 'F#3', 'A3', 'D4']]] },
  ];
}
export const MIX = { levels: { voice: -3, story: -1, amb: -10, music: -12, master: -2 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
