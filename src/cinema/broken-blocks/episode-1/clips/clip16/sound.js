import { BURST, E, END, S } from './timeline.js';

// Clip 16's sound (round 01): every story sound a new take (sfx-c16-*, CLIP16_SFX), the sergeant's two new orders
// (c16-brace, c16-hold), the recorded lines of VII.12-VII.13; never more than 3 s without a meaningful sound.
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len, gain, what, ...extra });
const bed = (from, to, take, gain, what, extra = {}) => ({ kind: 'AMBIENCE', recipe: 'takeLoopTone', from, to, take, gain, what, ...extra });
const M = { meaningful: true };
const [B1, B2, B3, B4] = E.B, GRAB = E.DRINK + 19 / 30, TIPPED = E.DRINK + 43 / 30;
export const SOUND = [
  // VII.12 the five realms
  bed(0, S.qiDoor, 'sfx-c16-qin', -15, 'Qin: the wind on the wall, the lava below'),
  fx(.05, 'sfx-c16-qin', 2.2, -8, 'A gust on Ignis’s wall, lava popping far below', M),
  fx(E.TURN + .05, 'sfx-c16-boots', 2.3, -6, 'His boots: he turns on his heel and strides off along the stone', M),
  bed(S.qiDoor, S.yanBack, 'sfx-c16-qin', -26, 'Qi: a quiet room (the night air)', { lp: 900 }),
  fx(S.qiDoor + .05, 'sfx-c16-snore', 1.3, -6, 'A snore breaks off as Florin half wakes', M),
  fx(E.COWER + .12, 'sfx-c16-quilt', 1.3, -8, 'His palms clap onto his head; the pillow rustles', M),
  bed(S.yanBack, S.jinBack, 'sfx-c16-snow', -13, 'Yan: wind and snow on the rampart'),
  fx(S.yanBack + .02, 'sfx-c16-snow', 3.0, -6, 'A gust of wind and snow across the rampart', M),
  bed(S.jinBack, S.chuBack, 'sfx-c16-brazier', -12, 'Jin: the braziers burning'),
  fx(S.jinBack + .02, 'sfx-c16-brazier', 1.6, -7, 'The braziers crackle by the gate (round 04, G16-09: the bed’s own crackle, not a story sound)', { offset: 2 }),
  bed(S.chuBack, S.city, 'sfx-c16-swamp', -13, 'Chu: frogs, water at the stilts', { offset: 6.5 }),
  fx(S.chuBack + .05, 'sfx-c16-swamp', 1.5, -9, 'Frogs croak in the swamp', { offset: 7.0, ...M }),
  fx(GRAB - .05, 'sfx-c16-cup', .6, 0, 'Her cup lifted from the little table (the take’s knock at 0.65 s; cup2 was footsteps)', { offset: .65, ...M }),
  fx(TIPPED, 'sfx-c16-sip', 1.1, -8, 'A slow sip of tea', M),
  // VII.13 the siege goes on
  bed(S.city, END, 'sfx-c16-siege', -15, 'The siege: the horde at the walls, fires, steel'),
  fx(S.city + .05, 'sfx-c16-siege', 2.6, -7, 'The roar of the siege as we come back to the Citadel', M),
  fx(E.BLOCK - .02, 'sfx-c16-board', .9, -4, 'The End-Walker’s blade bites the Praetorian’s board', M),
  fx(E.LEAN - .02, 'sfx-c16-steel', 1.1, -6, 'The level cut whooshes past as he leans out of it', M),
  // VII.14-VII.15 the ram and the gate
  fx(S.ramIn + .05, 'sfx-c16-wheels', 1.6, -6, 'The ram’s wheels rumble onto the bridge', M),
  fx(E.TOUCH - .02, 'sfx-c16-blow2', .9, -10, 'Its head meets the oak', M),
  fx(E.BOARDS + .08, 'sfx-c16-boards', 1.3, -6, 'Five boards set against the oak', M),
  ...[E.TOUCH, B1, B2, B3].map(prev => fx(prev + .45, 'sfx-c16-wheels', 1.1, -10, 'The ram hauled back on its wheels', { offset: 1.5 })),
  ...E.B.map(b => fx(b - 1.0, 'sfx-c16-grunt2', 1.1, -1, 'The cultists’ rasping grunt as they run it at the gate', M)),
  ...[B1, B2, B3].map(b => fx(b - .02, 'sfx-c16-blow2', 1.6, -2, 'The ram strikes the gate: a heavy wooden crack', M)),
  fx(B1 + .02, 'sfx-c16-bar', 1.4, -5, 'The iron-bound bar jumps in its brackets', M),
  fx(B2 + .03, 'sfx-c16-crack', 2.0, -5, 'The oak cracks and splinters', M),
  fx(B3 + .02, 'sfx-c16-split', 1.8, -3, 'The bar splits', M),
  fx(B4 - .02, 'sfx-c16-burst', END - B4, -1, 'The gate gives way: the bar snaps, planks split, iron tears, the leaves slam back on stone, chips patter', M),
  fx(BURST.film(B4 + .12), 'sfx-c16-thrown', Math.min(2.6, END - BURST.film(B4 + .12) - .02), -4, 'The men thrown back cry out and crash on the stone', M),
  fx(BURST.film(B4 + 1.6), 'sfx-c16-groan', END - BURST.film(B4 + 1.6) - .02, -9, 'Groans; debris settling', M),
  // the score: the realms in a cold, sparse hush; the siege's strings return with the narrator and drive the blows
  { kind: 'MUSIC', recipe: 'strings', gain: -13, attack: .8, release: 1.4, bright: .35,
    chords: [[.2, 5.0, ['D2', 'A2', 'F3']], [5.3, 4.3, ['Bb1', 'F2', 'D3']], [9.7, 3.6, ['G1', 'D2', 'Bb2']], [13.4, 7.7, ['D2', 'A2', 'F3']],
      [21.2, 4.5, ['A1', 'E2', 'C3']], [S.city + .1, S.ramIn - S.city, ['D2', 'A2', 'D3', 'F3']], [S.ramIn, B4 - S.ramIn, ['Bb1', 'F2', 'D3', 'F3']],
      [B4 + .1, END - B4 - .3, ['D2', 'A2', 'F3', 'A3']]] },
  { kind: 'MUSIC', recipe: 'pulse', gain: -13, plucks: E.B.flatMap(b => [[b - 1.0, 'D2'], [b - .5, 'D2'], [b, 'A1']]) },
];
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -12, master: -1.2 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
