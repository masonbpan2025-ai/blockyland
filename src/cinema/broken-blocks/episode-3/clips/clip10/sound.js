import { E, END, S, T2 } from './timeline.js';

// Clip 10's sound (II.2, B-12, 2026-12-19): `ba-charge` (Bors, 7.07 s) and `ep3-westmarch-win` (Haldor, 5.14 s) are the lines' own takes; the rest is the story's `ba-charge-sfx`, made of takes the library has:
// war-horns (sfx-e3b-horn, -horns), hooves (sfx-ls13/ls16-gallop, sfx-c12-horses), neighs (sfx-c26-neigh), boards and steel (sfx-e3f-*), a body falling (sfx-e3-fall), the torch in the water (sfx-e3-hiss),
// the Horde (sfx-e3h-pour, -host), the rout (sfx-e3g-rout), the families' cries and breath (sfx-e3h-cry, sfx-e3-breath). Recorded for it (clip10/sfxTakes.mjs): sfx-e3j-fallgrass, -horngrass, -routgrass (outdoor, grass), COMMON.md "A take is used only where its prompt fits". Each blow of Bors's fight has its cue on the frame the
// fight-scenes test's code puts it (f2(n)); never more than 3 s without a meaningful sound (the ambience is not counted); no fade at a seam; no cue runs past the end.
const room = (at, len) => Math.min(len, +(END - at - .03).toFixed(2));
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len: room(at, len), gain, what, meaningful: true, ...extra });
const f2 = n => T2 + n / 30;
// Bors's fight (SWORD_FIGHT blows, bors.js): the first foe's axe on his board, his cut that ends him, the second's axe swept aside (a void), the bash, the third's axe turned on the blade, the cut that ends him
const BLOWS = [[f2(22), 'board'], [f2(64), 'down'], [f2(78 + 16), 'void'], [f2(78 + 46), 'bash'], [f2(138 + 16), 'parry'], [f2(138 + 52), 'down']];
const TAKE = { board: ['sfx-e3j-axeboard', 1.3, -7], bash: ['sfx-e3j-bashwood', 1.2, -7], parry: ['sfx-e3j-steelblock', 1.3, -8], down: ['sfx-e3j-bashwood', 1.2, -8], void: ['sfx-e3j-steelblock', .9, -15] };   // (round 03: outdoor takes whose prompts are these blows: an axe on a board, a board bashed, steel on steel)
const TP = S.wall - .8;                                   // the wall's pairs begin (bors.js `tWall`): the axe on the board at frame 30, again at 78
export function makeSound() {
  const blows = BLOWS.map(([t, k], i) => fx(t - .04, TAKE[k][0], TAKE[k][1], TAKE[k][2], `A blow of Bors's fight (${k})`, { offset: .12 * (i % 3) }));
  const falls = [f2(64), f2(78 + 46), f2(138 + 52)].map((t, i) => fx(t + .25, 'sfx-e3j-fallgrass', 2.2, -8, 'A raider goes down where he stood', { offset: .12 * i }));
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-e3h-host', gain: -27, lp: 4200, what: 'The Horde: a low murmur and growling, far then near' },
    fx(0.05, 'sfx-e3h-pour', 4.2, -8, 'The Horde at the families\u2019 heels: boots, howls, axes (ba-charge-sfx)', { offset: 3.0 }),
    fx(0.1, 'sfx-e3h-cry', 5.4, -11, 'The families\u2019 cries and breath as they run', { offset: 1.0 }),
    fx(S.turn + .25, 'sfx-e3h-pour', 3.4, -10, 'The pursuit slows, a murmur of men', { offset: 6.0 }),
    fx(E.HORNS, 'sfx-e3j-horngrass', 3.4, -4, 'A war-horn from the eastern road (ba-charge-sfx)', { offset: .2 }),
    fx(S.horns + .1, 'sfx-e3j-horngrass', 3.6, -6, 'The horns answer', { offset: .6 }),
    fx(S.horns + .15, 'sfx-ls13-gallop', 5.6, -6, 'Qi\u2019s cavalry gallops in along the road', { offset: 1.5 }),
    fx(S.cut - .1, 'sfx-ls16-gallop', 5.0, -9, 'The file of horses: hooves on the road', { offset: 5.0 }),
    fx(E.CUT - .05, 'sfx-e3j-bashwood', 1.4, -6, 'The rider\u2019s blade lands on the raider', { offset: .1 }),
    fx(E.BOWL - .1, 'sfx-e3j-bashwood', 1.3, -6, 'A horse\u2019s shoulder takes a raider off his feet', { offset: .1 }),
    fx(E.BOWL + .3, 'sfx-e3j-fallgrass', 2.2, -8, 'He goes down', { offset: .3 }),
    fx(S.bowl + 1.0, 'sfx-ls16-gallop', 3.4, -8, 'The troop thunders on along the Horde\u2019s front', { offset: .3 }),
    fx(S.order + .6, 'sfx-e3h-pour', 3.0, -12, 'The Horde falters and shouts', { offset: 2.0 }),
    fx(S.order + 2.7, 'sfx-e3j-axeboard', 1.2, -7, 'The first boards slam down on the road', { offset: 0 }),
    fx(S.order + 3.2, 'sfx-e3j-axeboard', 1.2, -7, 'More boards, shoulder to shoulder', { offset: .6 }),
    fx(S.order + 3.7, 'sfx-e3j-axeboard', 1.3, -7, 'The line closes', { offset: 1.2 }),
    fx(TP + 1.0 - .04, 'sfx-e3j-axeboard', 1.4, -5, 'An axe on a board (the wall)', { offset: 0 }),
    fx(TP + 78 / 30 - .04, 'sfx-e3j-axeboard', 1.4, -5, 'The axe again, the board holds', { offset: .5 }),
    fx(S.wall + 1.8, 'sfx-e3h-host', 3.0, -9, 'The Horde roars at the wall', { offset: 3.0 }),
    ...blows, ...falls,
    fx(f2(110), 'sfx-e3h-pour', 3.2, -10, 'The Horde, shaken, shouts as its men go down', { offset: 6.0 }),
    fx(S.charge - .3, 'sfx-ls13-gallop', 3.4, -5, 'Haldor gallops along the Horde\u2019s front', { offset: 4.0 }),
    fx(S.rear - .15, 'sfx-c26-neigh', 3.0, -7, 'His horse rears and screams', { offset: 2.5 }),
    fx(S.rear + .9, 'sfx-e3j-horsesnort', 3.4, -9, 'One horse blowing, tack, a hoof on the road', { offset: .2 }),
    fx(E.KNOCK - .04, 'sfx-e3j-steelblock', 1.3, -5, 'The golden sword meets the torch', { offset: 0 }),
    fx(E.HISS - .05, 'sfx-e3-hiss', 3.4, -5, 'The torch in the water: a hiss', { offset: 0 }),
    fx(E.BREAK - .1, 'sfx-e3j-routgrass', 4.4, -4, 'The Horde breaks: howls, boots, axes dropped', { offset: .1 }),
    fx(E.BREAK + 1.0, 'sfx-e3h-pour', 5.0, -8, 'The rout runs on, the back ranks first', { offset: 4.0 }),
    fx(S.break - .2, 'sfx-ls16-gallop', 3.8, -6, 'Qi\u2019s riders ride the rout down', { offset: .3 }),
    fx(S.last - .2, 'sfx-e3j-menhowl', 3.8, -7, 'Three raiders run, howling in fear, at us', { offset: .1 }),
    fx(S.last + 2.8, 'sfx-e3j-windgrass', 3.8, -10, 'The meadow after them: wind in the grass, far off a last howl', { offset: 1.0 }),
    fx(S.safe + .1, 'sfx-e3j-windgrass', 5.0, -10, 'The families stop at last: the quiet of the meadow, wind in the grass', { offset: .3 }),
    fx(S.safe + 2.4, 'sfx-e3h-cry', 4.0, -14, 'A child sobs; the mother\u2019s shaking breath', { offset: 5.0 }),
    fx(S.safe + 5.6, 'sfx-e3j-windgrass', 4.0, -11, 'The hush of the road', { offset: 2.0 }),
    fx(S.hand + .1, 'sfx-e3j-windgrass', 5.0, -12, 'A hand on a shoulder: the meadow\u2019s wind, the sobbing eases', { offset: .6 }),
    fx(S.hand + 4.4, 'sfx-e3j-horngrass', 1.5, -22, 'Far off, the horns of Qi', { offset: 1.2 }),
    { kind: 'MUSIC', recipe: 'strings', gain: -8, attack: 1.2, release: 1.4, bright: .3,
      chords: [[.1, S.order - .2, ['C2', 'G2', 'Eb3', 'G3']], [S.order, S.charge - S.order - .1, ['G2', 'D3', 'B3', 'D4']], [S.charge, S.safe - S.charge - .1, ['D2', 'A2', 'D3', 'F#3']], [S.safe, END - S.safe - .1, ['G2', 'D3', 'G3', 'B3']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -10, master: -2.5 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
