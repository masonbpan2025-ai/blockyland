import { E, END, S } from './timeline.js';
import { arrowTimes } from './arrowTimes.js';
import * as DR from '../../../../cineDrum.js';
import { RECIPES } from '../sound.js';
import { drumStrikes } from './ways.js';
const AT7 = arrowTimes({ loose: S.loose7, hit: S.hit7 });   // (B-28: the flash of clip 7's arrow; its sounds clip 7's own takes, clip07/sound.js:23-27)

// Clip 9's sound (the speed process, 2026-12-10): the throne hall at night (room tone, the braziers' crackle), the brine bubbling all through, the vegetables plopping in, the guards' and Galen's steps with the chain's
// jingle, the silk of the polish and the gold tinks of the taps, Bors's knee on the stone, the leap down the steps, the draw, the cut and the chains snapping on stone, the chef's ladle. The takes are episode 1's library
// (public/cinema-broken-e2/sfx/), none newly recorded. Never more than 3 s without a meaningful sound; no fade at a seam.
RECIPES.c9Drums = (Mx, c) => { DR.playDrums(Mx.K.fx, drumStrikes(S).filter(s => s.t >= c.from && s.t < c.to), { gain: c.gain ?? .6, pitch: c.pitch ?? .8, p: 0 }); Mx.cues.push({ from: c.from, to: Math.min(Mx.dur, c.to), what: c.what }); };   // (B-48: Galen's own strikes on the gate drum, clip09/ways.js drumStrikes)
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len, gain, what, ...extra });
const M = { meaningful: true };
export function makeSound() {
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-c20-hall', gain: -24, lp: 2600, what: 'The great hall at night' },
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-c15-brazier', gain: -23, lp: 3200, what: 'The braziers crackle' },
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-c21-lava', gain: -19, lp: 2400, what: 'The sea brine bubbling in its cauldron', meaningful: true },
    fx(E.WALK, 'sfx-armor-run', 4.4, -13, 'The guards march Galen in, mail and chain', M),
    // (rule 15, 2026-12-15: `arrest`, at Goldport's gate)
    fx(S.arrest, 'sfx-armor-run', 1.5, -13, 'Luvale\'s shield men march him in through the gate', { offset: .5, ...M }),
    fx(S.arrest + .3, 'sfx-c16-wheels', 1.2, -18, 'His chain rattling', M),
    fx(E.WALK + .3, 'sfx-c15r3-feet', 4.2, -12, 'Boots on the marble', M),
    ...E.TOSS.map(t => fx(t + 1.9, 'sfx-c07-splash', 1.0, -9, 'A vegetable plops into the brine', M)),
    fx(S.buckle + .1, 'sfx-silk-swish', 1.8, -12, 'Haldor polishes the dent with his sleeve', M),
    fx(S.wince, 'sfx-cloth-squeaks', 1.4, -14, 'Galen shifts, wincing', M),
    fx(S.loose7, 'sfx-c15-whiz', .55, -9, 'A flash of clip 7: the arrow off Galen\'s string, one long low breath of air', { lp: 700, ...M }),
    fx(AT7.hitFilm, 'sfx-gold-tink', 1.0, -3, 'The CLANG on gold: the arrow in Haldor\'s buckle', M),
    fx(AT7.hitFilm + .03, 'sfx-c15r4-thock', .8, -10, 'The arrow standing in the buckle', M),
    fx(E.TAP + .35, 'sfx-gold-tink', .5, -7, 'He taps the dent: a gold tink', M),
    fx(E.TAP + 1.35, 'sfx-gold-tink', .5, -9, 'And again', M),
    fx(E.BP - .35, 'sfx-knee-stone', 1.0, -6, 'Bors drops to one knee on the stone', M),
    fx(S.plea2 + 1.5, 'sfx-court-whisper-2', 2.6, -17, 'The guards hold their breath', M),
    // (B-48: the five ways. Each flash its story sound: grain, the seal's thump, the crowd's murmur, paper and robes, the drum and the roar; Bors's rise)
    fx(S.way1 - .1, 'sfx-c20-crunch', 1.5, -9, 'Grain pours and rustles into the sack, handed over', M),
    fx(S.way1 + .5, 'sfx-avenue-bustle', 1.2, -17, 'The common folk crowd the cart', M),
    fx(S.way2 + .1, 'sfx-court-murmur', 2.4, -16, 'The ministers murmur over the map', M),
    fx(E.WAYS.stamp - .04, 'sfx-c18-stamp', 1.0, -4, 'The state\'s seal comes down on the map: a thump', M),
    fx(E.WAYS.stamp + .6, 'sfx-court-whisper-3', 1.4, -15, 'A murmur of assent', M),
    fx(S.way3 - .1, 'sfx-cloth-rub-fog', 1.0, -13, 'Hands clasp, cloth and calluses', M),
    fx(S.way3 + .3, 'sfx-court-murmur', 1.6, -12, 'The crowd murmurs and nods its assent', M),
    fx(S.way3 + 1.0, 'sfx-c19-cheer', 1.0, -20, 'A few voices agree', M),
    fx(S.way4 - .1, 'sfx-c20-parchment', 1.2, -8, 'A scroll is handed over', M),
    fx(S.way4 + .55, 'sfx-c18-paper', 1.0, -9, 'The second scroll', M),
    fx(S.way4 + 1.5, 'sfx-c07-robe', 1.4, -11, 'The envoys bow, robes sweeping', M),
    { kind: 'SFX', recipe: 'c9Drums', from: S.way5 - .3, to: S.way5b + 3.0, gain: .62, pitch: .8, what: 'Galen beats the war drum at the camp gate: every stroke on its sound', meaningful: true },
    fx(S.way5 + .4, 'sfx-c15r10-wardrums', 2.0, -17, 'The camp answers the drum', { offset: 1.0, ...M }),
    fx(S.way5b - .05, 'sfx-ls13-roar', 2.8, -6, 'The ranks roar', M),
    fx(S.way5b + .05, 'sfx-c20-swords', 1.6, -7, 'The swords go up', M),
    fx(S.way5b + .2, 'sfx-c19-cheer', 2.4, -9, 'The ranks cheer', M),
    fx(E.BG + .3, 'sfx-c15r3-feet', 1.4, -9, 'Bors comes up off his knees', M),
    fx(E.BG + 1.0, 'sfx-c15r4-feet', 1.6, -9, 'Bors takes his place between the throne and the cauldron', M),
    fx(S.six + .1, 'sfx-hall-hush', 2.6, -12, 'The hall holds its breath at "Six, actually."', M),
    fx(S.twitch, 'sfx-ember-pinch', 1.2, -14, 'The tension: an ember pinches', M),
    fx(E.LEAP - .4, 'sfx-c15r4-feet', 2.2, -7, 'Haldor leaps up and takes the steps in bounds', M),
    fx(E.DRAW, 'sfx-c15r3-draw-sword', 1.3, -5, 'His sword leaves its place', M),
    fx(E.CUT - .06, 'sfx-c16-steel', 1.3, -3, 'The blade meets the chain', M),
    fx(E.CUT + .08, 'sfx-c17-clatter', 1.8, -3, 'The chain snaps and clatters on the stone', M),
    fx(E.CUT + .6, 'sfx-chest-drop', 1.2, -9, 'The iron links fall on the marble', M),
    fx(S.soup, 'sfx-hall-hush-2', 2.2, -13, 'A hush after the laughter', M),
    fx(E.CS + 2.2, 'sfx-gold-tink', .5, -10, 'The ladle against the rim', M),
    { kind: 'MUSIC', recipe: 'strings', gain: -17, attack: .6, release: 1.4, bright: .4,
      chords: [[.1, 12.2, ['D2', 'A2', 'F3']], [S.pickle, S.plea - S.pickle + .3, ['B1', 'F2', 'D3'], ['A3']], [S.plea, S.six - S.plea + 5.4, ['G2', 'D3', 'B3']], [S.laugh, 10.5, ['D2', 'A2', 'F3'], ['A3']], [S.soup, END - S.soup - .1, ['D2', 'A2', 'F3']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -12, master: -1.2 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
