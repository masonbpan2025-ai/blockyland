import { B4, E, END, S } from './timeline.js';

// Clip 0's sound (B-64): the Blocky Studio's own soundtrack for the logo (cineStudioLogo.js studioLogoSoundtrack, added over the first 4 s by clip00.js), then every hook brings its own clip's takes: clip 16's gate (sfx-c16-burst),
// clip 15's bow, string, arrow and fire arrows, clip 15's cry (k-help-2, young-emperor), clip 17's blade into the boards and its shield bursting; the music "already at full cry" under the hooks (the cold open's P.1) and the main
// theme alone, slow, under the title card (a solo horn over held strings: the `strings` recipe, as clip 21's theme). Never more than 3 s without a meaningful sound across the seams logo to hooks to card.
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len, gain, what, ...extra });
const M = { meaningful: true };
export function makeSound({ boy, sweepHit, shatterHit }) {
  return [
    // P.1 the gate (clip 16's own cue, its length cut to this shot)
    fx(B4 - .02, 'sfx-c16-burst', S.boyDraw - B4 + .1, -1, 'The gate gives way: the bar snaps, planks split, iron tears, the leaves slam back on stone, chips patter', M),
    fx(S.gate + .02, 'sfx-c16-blow2', 1.2, -3, 'The ram strikes the gate: a heavy wooden crack (the blow before)', { ...M, offset: .1 }),
    // P.2 the boy
    fx(boy.draw, 'sfx-c15r4-draw', .9, -5, 'The boy\'s bow creaks at full draw', M),
    fx(boy.release - .01, 'sfx-c15r4-loose', .5, -2, 'The string let go', M),
    fx(boy.hit - .03, 'sfx-c15r4-thock', 1.1, -3, 'Thock: the arrow in the End-Walker; it folds', M),
    // P.3 fire out of the sky
    fx(S.fire - .05, 'sfx-c15r4-fire', S.emperor - S.fire + .1, -6, 'Flame tearing through the air in arcs', M),
    // P.4-P.6
    fx(sweepHit - .3, 'sfx-c17-sweep', 1.3, -2, 'The giant\'s blade crashes into the boards', M),
    fx(shatterHit - .03, 'sfx-c17-shatter', 1.2, -2, 'His shield bursts: wood cracking, the iron rim ringing', M),
    // the music, already at full cry under the hooks; the main theme alone under the title
    { kind: 'MUSIC', recipe: 'strings', gain: -9, attack: .08, release: 1.2, bright: .6, chords: [[S.gate - .02, S.black - S.gate + .3, ['D2', 'A2', 'D3', 'F3'], ['A3', 'D4', 'F4']]] },
    { kind: 'MUSIC', recipe: 'strings', gain: -11, attack: .9, release: 2.0, bright: .55, chords: [[E.CARD - .1, END - E.CARD - .2, ['D2', 'A2', 'D3', 'F3', 'A3'], ['D4', 'F4']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -11, master: -1.2 }, duck: { amb: -6, music: -7 }, ceil: -1.9 };
