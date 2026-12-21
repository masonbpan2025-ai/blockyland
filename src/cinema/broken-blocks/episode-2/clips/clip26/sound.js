import * as DR from '../../../../cineDrum.js';
import { RECIPES } from '../sound.js';
import { E, END, S, BEATS, corpsBeat, TAKE } from './timeline.js';

// Clip 26's sound (the speed process, 2026-12-12): clip 25's room holding its breath, a slow grin, the boots and plates round the table, the golden helmet taken up and set on (a gold tink); the cut to the parade square is the
// host's murmur, the banners snapping, the horses neighing and stamping, Haldor's boots on the stone; the sword drawn (library draw) and raised; then the war drums: the drumming skill's corps, each of five drummers his own list,
// each stroke placed at its own time (cineDrum.playDrums), the swordsmen's swords beating on their shields on the drums' beat (the library's shield strike, three copies a beat, a hair apart), a roll of them beneath; the roar is the line's
// first take and three more real takes layered (the crowdVoices recipe, each pitched a little and spread across the field, their last words together) over a new roar bed and the library's cheers; the drums carry into the card.
// New takes (clip26/sfxTakes.mjs, OpenRouter, a prompt each): neigh, roll, roarbed. Never more than 3 s without a meaningful sound; no fade at a seam.
// (B-43, 2026-12-16: the end titles as episode 1's (its clip21/sound.js): the square's sounds and the drums run on under the Goldport card and hand over, half a second into the lesson card,
//  to the main theme, full, under the two cards: episode 1's own end-titles cue, copied (the strings, D minor, then B-flat with D and F above), not imported)
RECIPES.drumStrikes = (M, c) => { const strikes = corpsBeat(c.corps ?? 0).filter(s => s.t >= c.from && s.t < c.to); DR.playDrums(M.K.fx, strikes, { gain: c.gain ?? .5, pitch: c.pitch ?? 1, p: c.pan ?? 0 }); M.cues.push({ from: c.from, to: Math.min(M.dur, c.to), what: c.what }); };
const room = (at, len) => Math.min(len, +(END - at - .03).toFixed(2));
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len: room(at, len), gain, what, meaningful: true, ...extra });
const loop = (from, to, take, gain, what, lp = 3600) => ({ kind: 'AMBIENCE', recipe: 'takeLoopTone', from, to, take, gain, lp, what, meaningful: true });
const M = { meaningful: true };
const R = E.ROAR, onset = [0, .25, 0, .5], march = [4.25, 4.55, 4.2, 4.2];            // each roar take's first loud sample and its last word (MARCH): the takes' last words land together
export function makeSound() {
  const beats = BEATS.filter((t, k) => k >= 1 && t < S.card1 + .5);
  return [
    // ---- the war room (0-6.4)
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: S.pw, take: 'sfx-c20-hall', gain: -26, lp: 2600, what: 'A stone room by morning', meaningful: false },
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: S.pw, take: 'sfx-c19-wind', gain: -27, lp: 1800, what: 'Cold wind through the open north door', meaningful: true },
    fx(0, 'sfx-hall-hush', 2.4, -17, 'The quiet of the war room', { offset: .3 }),
    // (B-28 fix: sfx-c15-breath and sfx-shield-strike never were in this episode's library (public/cinema-broken-e2/sfx/; they are episode 1's and 3's): the cues were silent. The library's breaths and
    //  clip 14's board blow, sfx-c15r4-thock, instead)
    fx(0, 'sfx-breath-glass', 1.0, -15, 'Haldor breathes in, a slow grin', { offset: 0 }),
    fx(.02, 'sfx-armor-run', 1.4, -19, 'His plates as the grin spreads', { offset: .3 }),
    fx(E.WALK - .1, 'sfx-c16-boots', 3.2, -14, 'Haldor steps round Galen to the table', { offset: .6 }),   // (B-39: 1.9 -> 3.2 s, his longer way to the table's west end, the same take)
    fx(E.WALK + .1, 'sfx-armor-run', 3.0, -20, 'His plates as he steps', { offset: .2 }),
    fx(E.GRAB - .1, 'sfx-gold-tink', .5, -12, 'His hands close on the golden helmet', { offset: 0 }),
    fx(E.GRAB + .35, 'sfx-armor-run', 1.0, -22, 'The helmet lifted to his head', { offset: .6 }),
    fx(E.CROWN - .03, 'sfx-gold-tink', .5, -8, 'The helmet set on his head', { offset: .05 }),
    fx(E.CROWN + .15, 'sfx-gold-tink', .5, -16, 'The helmet settles', { offset: .3 }),
    fx(5.6, 'sfx-breath-shame', .88, -22, 'His breath under the helmet', { offset: 0 }),
    // ---- the parade square (6.4-end)
    loop(S.pw, S.card1 + .5, 'sfx-court-murmur', -25, 'The host murmuring, drawn up'),
    loop(S.pw, S.card1 + .5, 'sfx-banners', -24, 'The standards and banners snapping'),
    fx(S.pw - .05, 'sfx-c12-horses', 3.4, -9, 'The heavy horses stamp and blow', M),
    fx(S.pw + .15, 'sfx-banners', 3.0, -9, 'Both standards snap over the host', { ...M, offset: 2.0 }),
    fx(S.pw + .25, 'sfx-c16-boots', 2.8, -15, 'Haldor strides out across the stone', { ...M, offset: 1.0 }),
    fx(S.pw + .4, 'sfx-armor-run', 2.4, -21, 'His plates and the cape', { ...M, offset: .2 }),
    fx(S.pw + 1.3, 'sfx-c26-neigh', 3.2, -10, 'A cavalry horse neighs', { ...M, offset: 1.0 }),
    fx(E.DRAW - .05, 'sfx-c15r3-draw-sword', .9, -7, 'He draws his sword', { ...M, offset: .4 }),
    fx(E.DRAW + .55, 'sfx-gold-tink', .5, -14, 'The blade stands up before him', M),
    fx(S.dr + 1.4, 'sfx-c12-snort', 2.2, -14, 'A horse blows', M),
    fx(S.hh + .1, 'sfx-banners', 2.6, -12, 'The standards snap', { ...M, offset: 4.0 }),
    fx(S.hh + .3, 'sfx-c26-neigh', 3.0, -12, 'Horses toss their heads and neigh', { ...M, offset: 5.0 }),
    fx(E.RAISE - .12, 'sfx-armor-run', 1.2, -13, 'His arm goes up', { ...M, offset: .3 }),
    fx(E.RAISE + .35, 'sfx-gold-tink', .6, -11, 'The sword at the top of its rise', M),
    fx(S.lh + .2, 'sfx-banners', 3.0, -11, 'The banners snap behind him', { ...M, offset: 6.0 }),
    fx(S.lh + 1.6, 'sfx-c12-horses', 2.2, -12, 'The host stamps', { ...M, offset: 3.0 }),
    // ---- the war drums: the corps, a list each (each stroke its own sound), then the shields
    ...[[0, .74, -.8, .46], [1, .86, -.4, .5], [2, .8, 0, .55], [3, .92, .4, .5], [4, .78, .8, .46]].map(([corps, pitch, pan, gain]) => ({ kind: 'SFX', recipe: 'drumStrikes', corps, from: S.pw, to: S.card1 + .5, gain, pitch, pan, what: `Qi's war drums: drum ${corps + 1} of the corps`, meaningful: true })),
    { kind: 'SFX', recipe: 'takeHits', at: beats.flatMap(t => [t - .025, t + .01, t + .05]), take: 'sfx-c15r4-thock', offset: 0, len: .55, fade: .1, gain: -14, stem: 'story', what: 'Swords beating on shields, on the drums\' beat', meaningful: true },
    loop(E.SHIELD0, S.card1 + .5, 'sfx-c26-roll', -20, 'A roll of swords on shields beneath', 6000),
    fx(S.dm + .2, 'sfx-c12-horses', 2.0, -13, 'The host stamps to the drums', { ...M, offset: 5.0 }),
    fx(S.sh + .3, 'sfx-c26-neigh', 3.0, -12, 'Horses neigh at the beat', { ...M, offset: 7.0 }),
    // ---- the roar: four real takes layered over a bed and the library's cheers
    fx(R - .3, 'sfx-c26-roarbed', 6.2, -9, 'A wall of voices under the roar', { ...M, offset: 0 }),
    fx(R + .2, 'sfx-c19-cheer', 4.3, -14, 'The library\'s crowd under the roar', M),
    fx(R + 2.4, 'sfx-c15r3-cheer', 2.4, -17, 'The crowd, louder', M),
    { kind: 'SFX', recipe: 'crowdVoices', ids: ['cr-roar2', 'cr-roar3', 'cr-roar4'], times: [R - .05, R + .05, R + .55], copies: 2, spread: .05, gain: -4, room: .4, width: .8, what: 'The host roars: HONOR THE EMPEROR! REPEL THE RAIDERS! MARCH! (three more takes)', meaningful: true },
    fx(R + 4.6, 'sfx-c26-neigh', 3.4, -11, 'The horses answer', { ...M, offset: 2.0 }),
    fx(R + 2.0, 'sfx-c15r10-wardrums', S.card1 + .5 - R - 2.0, -16, 'Drums thunder on over the roar and into the card', M),
    { kind: 'MUSIC', recipe: 'strings', gain: -17, attack: .8, release: 1.6, bright: .3,
      chords: [[.2, 6.2, ['D2', 'A2', 'F3']], [S.pw - .2, 9.0, ['D2', 'A2', 'F3'], ['D4']], [E.RAISE - .3, 9.5, ['G2', 'D3', 'B3'], ['D4']], [R - .4, S.card1 - R + .6, ['D2', 'A2', 'D3', 'F3'], ['A4']]] },
    // the end titles (B-43): episode 1's cue under its two cards (its clip21/sound.js), on this clip's two
    // (gain -3, episode 1's -10 less this mix's 3 dB lower music and 4.3 dB lower master: at -10 the cards' theme measured -45 dB mean, episode 1's -37.5; the cards' only sound, so meaningful)
    { kind: 'MUSIC', recipe: 'strings', gain: -3, attack: .9, release: 2.0, bright: .55, meaningful: true,
      chords: [[S.card1, S.card2 - S.card1 - .1, ['D2', 'A2', 'D3', 'F3', 'A3']], [S.card2, END - S.card2 - .1, ['Bb1', 'F2', 'Bb2', 'D3', 'F3', 'Bb3'], ['D4', 'F4']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -14, master: -5.5 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
