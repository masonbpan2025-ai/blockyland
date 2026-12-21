import { E, END, S } from './timeline.js';
import { murderSounds } from '../flashes/murderTimes.js';

// Clip 3's sound (the speed process, 2026-12-09): the hall by day (room tone), the court's nervous laughter that stops dead on the kick, then the hall's hush; the kick, the scroll on the marble half-steps, the
// whispers' room, the melon's throw, its burst on the helmet, a captain's breath; the three lines; a thin score. The takes are episode 1's library (public/cinema-broken-e2/sfx/), none newly recorded.
// The cut from clip 2 is made on a sound: the harbour's last gull and the crown's ring end clip 2 on 0, the court's laughter opens here at 0. Never more than 3 s without a meaningful sound; no fade at a seam.
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len, gain, what, ...extra });
const M = { meaningful: true };
export const HOPS = [3.55, 3.85, 4.12, 4.39, 4.69]; // the scroll lands on the dais edge and on each half-step down to the floor
export function makeSound() {
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-c20-hall', gain: -23, lp: 3000, what: 'The great hall\'s room tone' },
    fx(0, 'sfx-c07-laugh', E.KICK + .1, -9, 'The court laughs nervously, too loudly', M),
    fx(0, 'sfx-court-murmur', E.KICK + .1, -17, 'The courtiers\' murmur under the laughter', { offset: 2, ...M }),
    fx(E.KICK - .14, 'sfx-silk-swish', .6, -9, 'Xander\'s foot swings in his robe', M),
    fx(E.KICK, 'sfx-c20-parchment', 1.0, -6, 'The foot meets the scroll and it flies', M),
    fx(E.KICK + .1, 'sfx-hall-hush', 7.0, -13, 'The laughter stops dead; the hall holds its breath', M),
    ...HOPS.map((t, i) => fx(t, 'sfx-staff-marble', .5, -7 - (i ? 0 : 2), `The scroll lands on the marble (${i + 1})`, { rate: 1 + i * .04, ...M })),
    // the flashes under Bors's whisper (B-28, 2026-12-14): each its own story sounds, the hall's tone under them
    fx(S.medal, 'sfx-silk-rustle', .8, -15, 'Xander\'s sleeve as he holds out the medal', M),
    fx(E.MEDAL - .05, 'sfx-gold-tink', .7, -8, 'The gold medal passes into the knight\'s hand', M),
    fx(S.block, 'sfx-c15r10-wardrums', S.borsB - S.block + .15, -14, 'A drum rolls before the block', M),
    fx(E.LIFT - .3, 'sfx-silk-swish', .5, -9, 'The headsman\'s blade goes up', { rate: .8, ...M }),
    ...murderSounds(fx, S.murder),
    fx(S.captains + .1, 'sfx-court-whisper', 2.6, -21, 'A courtier\'s whisper across the hall', M),
    fx(S.captains + .2, 'sfx-breath-glass', 1.8, -19, 'The frostbitten captains breathe', M),
    fx(S.galen + .3, 'sfx-court-whisper-2', 3.0, -22, 'The hall whispers', M),
    fx(S.captains2 + .6, 'sfx-breath-shame', 2.2, -18, 'A captain\'s breath', M),
    fx(S.wylan2 + .15, 'sfx-c07-circlet', .9, -14, 'Wylan\'s coat stirs at his loss', M),
    fx(E.RELEASE - .15, 'sfx-c16-thrown', .8, -10, 'The melon whips through the air', M),
    fx(E.HIT - .02, 'sfx-c15r4-thock', .6, -5, 'The melon strikes the helmet', M),
    fx(E.HIT, 'sfx-c12-squash', 1.2, -5, 'It bursts', M),
    fx(E.HIT + .35, 'sfx-c17-clatter', .8, -15, 'Rind and pulp patter on the marble', M),
    fx(E.HIT + .12, 'sfx-c07-laugh', S.out + .1 - E.HIT - .12, -12, 'The court laughs at the burst melon, nervously, and stops dead on the duke\'s glare', { offset: 1.2, ...M }),   // (B-28, OPPS-clip03 row 2: the story\'s "nervous court laughter cutting to silence")
    fx(S.out + .1, 'sfx-hall-hush-2', END - S.out - .2, -16, 'The hall stays silent', M),
    fx(S.fin, 'sfx-court-whisper-3', END - S.fin - .05, -22, 'A scared murmur', M),
    { kind: 'MUSIC', recipe: 'strings', gain: -16, attack: .8, release: 1.4, bright: .45,
      chords: [[3.2, 12.0, ['D2', 'A2', 'F3']], [S.galen, 9.0, ['B1', 'F2', 'D3'], ['A3']], [S.decree1, END - S.decree1 - .1, ['G2', 'D3', 'B3']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -12, master: -1.2 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
