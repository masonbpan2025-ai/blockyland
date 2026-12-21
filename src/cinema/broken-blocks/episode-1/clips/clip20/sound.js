import { E, END, S } from './timeline.js';

// Clip 20's sound (the speed process, 2026-12-09): the hall's quiet and its candles, the herald's boots, the throne's creak, the scroll handed over, the running feet and the hooves, then
// each realm: the marsh and the frog's tongue, the harbour and the barrel, Yan's snow, Tusker's crunch on the gold, the coins, the Legion's swords, the banners in the wind
// (sfx-c20-*, CLIP20_SFX; the creak, the marsh, the splash, the snow, the coins, the gulp are earlier takes); the narrator's two lines and Ilian's; a plain score.
// Never more than 3 s without a meaningful sound, and no fade at a seam; no cue runs past the end.
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len, gain, what, ...extra });
const bed = (from, to, take, gain, what, extra = {}) => ({ kind: 'AMBIENCE', recipe: 'takeLoopTone', from, to, take, gain, what, ...extra });
const M = { meaningful: true };
export function makeSound() {
  return [
    // VIII.5 the hall
    fx(.0, 'sfx-c20-hall', 3.0, -9, 'The small hall: candles, an oak beam ticking', M),
    fx(.5, 'sfx-c15r4-feet', 2.4, -9, 'The herald\'s boots on the boards, stooping in', { offset: .4, ...M }),
    fx(S.hall2 - .1, 'sfx-c20-hall', 2.8, -10, 'The hall; a candle gutters', { offset: 3.0, ...M }),
    fx(E.SETTLE, 'sfx-c15-creak', 1.4, -5, 'The wooden throne creaks as he settles', M),
    fx(S.hall3, 'sfx-c20-hall', 2.6, -10, 'The hall', { offset: 5.2, ...M }),
    // VIII.6 the summons
    fx(S.summon + .1, 'sfx-ember-pinch', .4, -15, 'A candle pops', M),
    fx(S.summon + 1.9, 'sfx-c20-hall', 2.2, -12, 'The hall holds its breath', { offset: 1.0, ...M }),
    fx(E.GIVE - .1, 'sfx-c20-parchment', 2.4, -6, 'The scroll handed over; the messenger takes it', M),
    fx(E.RUN, 'sfx-c15r4-feet', 1.6, -6, 'The messengers run out across the boards', { offset: 1.5, ...M }),
    fx(S.ride + .6, 'sfx-c20-hooves', 2.2, -5, 'They vault on; hooves away down the road', M),
    // VIII.7 the realms
    bed(S.chu, S.qi, 'sfx-marsh-dawn', -11, 'Chu: the marsh, frogs', { lp: 3000 }),
    fx(S.chu + .1, 'sfx-marsh-drips', 1.0, -11, 'Water drips from the deck', M),
    fx(E.TOSS - .05, 'sfx-c20-tongue', 1.0, -5, 'The tongue flicks out; the gulp', M),
    fx(S.qi, 'sfx-c07-splash', 1.3, -12, 'The harbour: water against the quay', { offset: 1.5, ...M }),
    fx(E.FLORIN + .45, 'sfx-gulp-3', .7, -8, 'The scroll lands among the fish', M),
    fx(S.yan, 'sfx-c16-snow', 1.0, -9, 'Snow: a gust over the rampart', M),
    fx(E.DROP + .3, 'sfx-c16-snow', .9, -8, 'The scroll lands in the snow; his boots go on', { offset: 3.0, ...M }),
    fx(S.jin, 'sfx-c19-wind', 1.3, -12, 'Jin: wind in the yard', { offset: 3.0, ...M }),
    fx(E.BITE, 'sfx-c20-crunch', 1.4, -5, 'Tusker\'s crunch on the gold seal', M),
    fx(E.COUNT - .05, 'sfx-coins-jingle', 1.2, -6, 'Gold counted into the ledger', M),
    fx(S.gold + 1.2, 'sfx-gold-tink', .5, -9, 'A coin tinks', M),
    fx(S.gold + 1.6, 'sfx-coins-jingle', .7, -8, 'More gold', { offset: .5, ...M }),
    fx(E.ORDER - .1, 'sfx-c20-swords', 2.6, -4, 'The Legion raises its swords, no two together', M),
    fx(S.banners, 'sfx-c19-wind', 2.0, -9, 'The banners in the wind', { offset: 1.0, ...M }),
    { kind: 'MUSIC', recipe: 'strings', gain: -14, attack: .8, release: 1.4, bright: .4,
      chords: [[.1, 7.6, ['G2', 'D3', 'Bb3']], [S.summon, 7.6, ['Eb2', 'Bb2', 'G3'], ['Bb3', 'D4']], [S.chu, 5.4, ['C2', 'G2', 'Eb3']], [S.gold, END - S.gold - .1, ['G2', 'D3', 'Bb3']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -12, master: -1.2 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
