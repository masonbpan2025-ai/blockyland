import { E, END, S } from './timeline.js';

// Clip 5's sound (I.3b, B-09, 2026-12-18): `ha-loose-sfx` as the test's S12-S23 make it, no line: Bors's horse under him at the hammer's head, the two champions'
// gallops, the board up, the blade ridden into it (sfx-e3e-joust), the raider into the snow and his horse running on, the hammer's thunder and the raider
// horse's, the two troops crashing through each other (sfx-e3e-clash), the rout, the horse-archer's draw and loose, the arrow in, the fall, the horse running on.
// New takes sfx-e3e-* (clip05/sfxTakes.mjs, a prompt each, nothing else sent); the rest are the episode's library and episode 2's. Never more than 3 s without a
// meaningful sound; the wind and the hosts are ambience and are not counted; no fade at a seam; no cue runs past the end.
const room = (at, len) => Math.min(len, +(END - at - .03).toFixed(2));
// (+6 dB on every effect: with no voice the first mix peaked at 0.27 against clip 4's 0.65 and clip 3's 0.71; a battle no quieter than the speech before it)
const LIFT = 6;
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len: room(at, len), gain: gain + LIFT, what, meaningful: true, ...extra });
export function makeSound() {
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-summit-wind', gain: -21, lp: 3000, what: 'The wind over the snowfield' },
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-e3b-host2', gain: -26, lp: 5000, what: 'Two hosts on the field: horses, harness, banners in the wind' },
    fx(E.READY, 'sfx-e3y-snort', 1.5, -12, 'Bors\'s horse snorts and stamps under him at the hammer\'s head', { offset: .15, meaningful: false }),   // (2026-12-19: the battle's own take; sfx-c12-snort is not in this episode's takes, so the mix played nothing here)
    fx(E.OUT, 'sfx-e3y-gallop', 3.4, -9, 'Bors spurs out: one horse at the gallop over the snow', { offset: .3, meaningful: false }),   // (2026-12-19: the battle's own take; was sfx-ls13-gallop, a massed charge on a dry plain)
    // (round 02, the critics' M-3 / M-06: the cries on the test's shout frames, as the test's sound has them; a lone gallop is not counted (guideline 13))
    fx(S.champOut + .95, 'sfx-e3e-cryq', .75, -5, 'Bors cries out as he spurs at their champion', { offset: .55 }),
    fx(E.RC, 'sfx-e3y-gallop', 2.6, -13, 'The raiders\' champion at the gallop toward him', { offset: 0, meaningful: false }),   // (2026-12-19: the battle's own take; was sfx-ls16-gallop, one horse on dry ground)
    fx(E.RC + .05, 'sfx-e3e-cryr', .9, -5, 'The raiders\' champion\'s war cry as he spurs at Bors', { offset: .6 }),
    fx(S.champsClose + .5, 'sfx-e3e-cryq', .7, -6, 'Bors cries out again as they close', { offset: .6 }),
    fx(E.BOARD, 'sfx-e3y-board', .7, -9, 'The raider\'s board comes up', { offset: .15 }),   // (2026-12-19: the battle's own take; sfx-c13-clack is not in this episode's takes, so the mix played nothing here)
    fx(E.BLOW - 1.0, 'sfx-e3e-joust', 2.4, -4, 'The champions meet: the blade ridden into the board, wood splitting', { offset: 0 }),
    fx(E.FALL, 'sfx-e3y-fall', 1.2, -4, 'The raider goes back over the croup into the snow', { offset: 0 }),   // (2026-12-19: the battle's own take; was sfx-e3-fall, a fall on a hall's carpet)
    fx(E.FALL + .2, 'sfx-e3y-gallop', 1.2, -15, 'His horse runs on without him', { offset: 1.5, meaningful: false }),   // (2026-12-19: the battle's own take; was sfx-ls16-gallop, one horse on dry ground)
    fx(E.CHARGE, 'sfx-e3y-charge', 3.4, -6, 'The hammer charges at a full gallop: the thunder of its hooves', { offset: .5 }),   // (2026-12-19: the battle's own take; was sfx-ls16-charge, an army on foot on dry ground)
    fx(S.hammerCharge + .37, 'sfx-e3e-cryh', 1.3, -7, 'The hammer\'s front rider yells and the next answers', { offset: 0 }),
    fx(E.RD, 'sfx-e3y-charge', 2.4, -7.5, 'The raider horse spurs at them', { offset: .3 }),   // (2026-12-19: the battle's own take; was sfx-ls15-cavalry, a regiment in mud)
    fx(S.rdCharge + .1, 'sfx-e3e-cryr', .8, -7, 'The raider riders cry out as they spur at the hammer', { offset: .62 }),
    fx(E.CLASH - .4, 'sfx-e3e-clash', 3.0, -4, 'The two troops crash through each other: swords on boards, horses screaming, riders down', { offset: 0 }),
    fx(E.CLASH - .1, 'sfx-e3e-cryq', .7, -8, 'The first of the hammer cries out as he cuts', { offset: .6 }),
    fx(E.BREAK, 'sfx-e3y-scatter', 2.0, -8, 'The raider horse breaks and scatters', { offset: .3 }),   // (2026-12-19: the battle's own take; was sfx-ls15-rout, an army on foot fleeing through mud)
    fx(S.chaseDraw + .1, 'sfx-e3y-charge', 3.4, -13, 'The horse-archers along the flank at the gallop', { offset: 1.6, meaningful: false }),   // (2026-12-19: the battle's own take; was sfx-ls13-gallop, a massed charge on a dry plain)
    fx(E.LOOSE - .5, 'sfx-c15-creak', .6, -10, 'He draws over the gallop', { offset: .5 }),
    fx(E.LOOSE, 'sfx-c15r3-loose', .7, -6, 'The loose', { offset: 0 }),
    fx(E.HIT, 'sfx-c15r4-thock', .5, -5, 'The arrow in the raider', { offset: 0 }),
    fx(E.HIT + .1, 'sfx-e3y-grunt', .8, -6, 'The raider struck from his saddle', { offset: .36 }),   // (2026-12-19: the battle's own take; was sfx-c16-grunt, four men hauling a ram on stone)
    fx(E.DOWN, 'sfx-e3y-fall', 1.0, -5.5, 'He lands in the snow', { offset: 0 }),   // (2026-12-19: the battle's own take; was sfx-e3-fall, a fall on a hall's carpet)
    fx(E.DOWN + .15, 'sfx-e3y-neigh', 1.0, -13.5, 'His horse runs on, neighing', { offset: .3, meaningful: false }),   // (2026-12-19: the battle's own take; was sfx-c26-neigh, horses on a stone parade square)
    { kind: 'MUSIC', recipe: 'strings', gain: -9, attack: .8, release: 1.0, bright: .4,
      chords: [[.05, S.champPass - .05, ['D2', 'A2', 'D3', 'F3']], [S.champPass - .05, S.hammerCharge - S.champPass, ['Bb1', 'F2', 'D3', 'F3']], [S.hammerCharge - .05, END - S.hammerCharge - .05, ['G2', 'D3', 'G3', 'Bb3', 'D4']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -10, master: -2.5 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
