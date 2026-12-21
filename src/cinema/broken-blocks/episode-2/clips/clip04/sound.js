import { E, END, S } from './timeline.js';

// Clip 4's sound (the speed process, 2026-12-09): the midnight plaza (wind), armour and boots hurrying south, the prince's silk and the chancellor's robe going west, the puddle's squelch and the pot's
// clink, a far wolf; the two lines; a thin score. The takes are episode 1's library (public/cinema-broken-e2/sfx/), none newly recorded. The cut from clip 3 is made on a sound: the hall's hush and the
// frozen court end clip 3 on 0, the night wind and Bors's armour open here at 0. Never more than 3 s without a meaningful sound; no fade at a seam.
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len, gain, what, ...extra });
const M = { meaningful: true };
export function makeSound() {
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-c19-wind', gain: -24, lp: 2200, what: 'Night wind over the plaza' },
    fx(0, 'sfx-c19-wind', 2.6, -16, 'A gust as the city opens on the night', M),
    fx(E.A_GO - .2, 'sfx-armor-run', 3.9, -8, 'Bors\'s armour as he hauls Haldor off', M),
    fx(E.A_GO + 3.6, 'sfx-armor-run', 3.9, -9, 'Armour and boots going on south', { offset: .1, ...M }),
    fx(E.A_GO + 7.4, 'sfx-c15r4-feet', 3.0, -11, 'Boots on stone, fading south', M),
    fx(E.B_GO, 'sfx-c07-sandals', 3.4, -10, 'Galen and Jasper\'s soft shoes setting off', M),
    fx(E.B_GO + 3.4, 'sfx-c07-robe', 4.5, -12, 'A chancellor\'s robe and a prince\'s silk, hurrying', M),
    fx(E.B_GO + 7.8, 'sfx-c07-steps', 4.0, -10, 'Footsteps on the avenue\'s bricks', M),
    fx(E.PUDDLE - .3, 'sfx-c07-squelch', 1.7, -8, 'A squelch at the mud\'s edge', M),
    fx(E.PUDDLE + .3, 'sfx-gold-tink', .45, -9, 'The pot clinks against the prince\'s buttons', M),
    fx(E.PUDDLE + .9, 'sfx-silk-swish', .95, -9, 'Silk swishes round the puddle', M),
    fx(S.galen2 + 1.2, 'sfx-wolf-howl-4', 2.35, -2, 'A far wolf over the sleeping city', M),
    // (B-28, 2026-12-14: the quick mount and the gallop start, clip04/mount.js; clip 8's takes for the same men and horses)
    fx(S.mount + .1, 'sfx-armor-run', 1.7, -9, 'Bors and Haldor running to their horses', M),
    fx(S.mount + .3, 'sfx-c12-snort', 1.0, -12, 'A horse snorting as they come', M),
    fx(E.MOUNT_B + .15, 'sfx-c15-creak', 1.0, -10, 'Leather taking Bors\'s weight: the vault', M),
    fx(E.MOUNT_H + .15, 'sfx-c15-creak', .9, -10, 'Haldor\'s vault', M),
    fx(E.MOUNT_B + .85, 'sfx-c20-hooves', END - E.MOUNT_B - .85, -7, 'Two horses away at the gallop over the stones', M),
    { kind: 'MUSIC', recipe: 'strings', gain: -17, attack: .8, release: 1.4, bright: .4,
      chords: [[.2, 9.5, ['D2', 'A2', 'F3']], [S.galen1, 7.2, ['B1', 'F2', 'D3'], ['A3']], [S.mount - 1, END - S.mount + .8, ['G2', 'D3', 'B3']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -12, master: -1.2 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
