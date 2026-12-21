import { E, END, S } from './timeline.js';

// Clip 21's sound (the speed process, 2026-12-17): Reedford's bank after the battle: the river lapping on the mud and the reeds (a new take, sfx-e3-river-bank), the wind, the host's murmur and the banners' cloth, the oars of the boat (sfx-e3-oars),
// the three flashes (Chu's line breaking, the board in planks, the masons' hammers), the hulls slapping in the silence, the book on the ground, the swords on the boards (the new take sfx-e3-vi-yield-sfx under them: vi-yield-sfx), the lines
// (vi-wall-2, ga-wall-2, vi-yield-2) and a thin low score. Never more than 3 s without a meaningful sound, and no fade at a seam; no cue runs past the end.
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len, gain, what, ...extra });
const M = { meaningful: true };
export function makeSound() {
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-e3-river-bank', gain: -17, lp: 2600, what: 'The Heron lapping on the mud and the reeds, a light wind' },
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-c19-wind', gain: -26, lp: 1200, what: 'A cold wind over the open bank' },
    fx(0, 'sfx-e3-host', S.river, -12, 'The host standing in its ranks along the bank: murmur and shifting, the cloth of the banners', { offset: 0, lp: 3000, ...M }),
    fx(S.river - .2, 'sfx-e3-oars', S.vira1 - S.river + 1.4, -11, 'The oars of Vira\'s battered boat, far out on the river', { offset: 2, lp: 2500, ...M }),
    fx(S.vira1, 'sfx-e3-oars', S.galenA - S.vira1, -17, 'The boat holding against the current while she calls', { offset: 9, lp: 2200, ...M }),
    fx(S.cliffs, 'sfx-e3-host', S.vira2 - S.cliffs, -15, 'Over the cliffs of Fenwall: the far bank, a distant horn-less hush and the water', { offset: 1, lp: 1800, ...M }),
    fx(S.galenA, 'sfx-e3-host', S.water - S.galenA, -17, 'The bank is quiet; the host listens to the Prime Minister', { offset: 3, lp: 2400, ...M }),
    // the three flashes (9 frames each): Chu's line breaking, the board in planks, the masons with their timber
    fx(S.flashC - .05, 'sfx-c15-shield', .5, -7, 'Chu\'s line breaking: boards and shields', { offset: 1, ...M }),
    fx(S.flashP - .03, 'sfx-c20-crunch', .5, -6, 'The board in planks', { offset: 0, ...M }),
    fx(S.flashM - .03, 'sfx-e3-rebuild', .5, -8, 'The masons\' hammers and the timber (Stonehill)', { offset: 2, ...M }),
    // the silence: the hulls on the water, the boat nosing in, the book on the stones
    fx(S.water, 'sfx-e3-oars', S.throw - S.water + .6, -12, 'The hulls slapping on the water, the oars dipping as the boat noses in', { offset: 14, lp: 3000, ...M }),
    fx(S.water, 'sfx-e3-vi-yield-sfx', 3.0, -14, 'Water slapping splintered hulls (vi-yield-sfx, its opening)', { offset: 0, lp: 3500, ...M }),
    fx(E.THROW + .57, 'sfx-knee-stone', .5, -8, 'The book slaps onto the stones at Galen\'s feet', { offset: 0, rate: 1.3, lp: 2500, ...M }),
    fx(E.PICK + .8, 'sfx-cloth-squeaks', .8, -14, 'His robe as he stoops and rises with it', { rate: .85, lp: 3000, ...M }),
    // the swords on the boards: five armies, each man in his own time (vi-yield-sfx)
    fx(S.sh - .1, 'sfx-e3-vi-yield-sfx', END - S.sh + .1, -5, 'Five armies beating their swords on their boards, each man in his own time (vi-yield-sfx)', { offset: 8.5, ...M }),
    fx(S.endw + .6, 'sfx-e3-cheer', END - S.endw - .6, -16, 'The host, a low roar along the bank under the last shot', { offset: 3, lp: 2200, ...M }),
    { kind: 'MUSIC', recipe: 'strings', gain: -17, attack: 1.2, release: 2.0, bright: .35,
      chords: [[.1, S.vira1 - .1, ['D2', 'A2', 'F3']], [S.vira1, S.galenA - S.vira1, ['Bb1', 'F2', 'D3'], ['F3', 'A3']], [S.galenA, S.water - S.galenA, ['G1', 'D2', 'Bb2'], ['D3']], [S.water, S.pick - S.water, ['A1', 'E2', 'C3'], ['E3']], [S.pick, END - S.pick - .1, ['D2', 'A2', 'F3', 'D4']]] },
  ];
}
export const MIX = { levels: { voice: 3, story: 0, amb: -10, music: -12, master: 1.6 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
