import { E, END, S } from './timeline.js';

// Clip 33's sound (the speed process, 2026-12-20): Earthmound's palace court on a golden afternoon. The bed is the plaza's great hush (sfx-e4-plazahush, new: banners, leather, the ranks standing still), it does not count.
// Story sounds: imperial trumpets as the palace is first seen (sfx-e22-trumpets), the lords' horses (sfx-e4-hoovesrank, sfx-e4-reinin), the dismount (sfx-e4-saddle, sfx-e4-snort), the column on the stone steps (sfx-e4-stonesteps, new),
// robes and armour as each face passes, the Emperor's fanfare as he steps out (sfx-e4-fanfare, new), his steps (sfx-e4-hallsteps), the kneel (sfx-e3a-kneel), the bow lifted off the silver tray (sfx-e4-trayclink, new), the voice ep4-crown, the fanfare again on the name.
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len: Math.min(len, END - at), gain, what, meaningful: true, ...extra });
export function makeSound({ off = E.OFF, arr = E.ARR } = {}) {
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-e4-plazahush', gain: -16, lp: 8000, what: 'Earthmound\u2019s plaza: banners, leather, ranks standing still (sfx-e4-plazahush)' },
    fx(0, 'sfx-e22-trumpets', 6.0, -8, 'Imperial trumpets as the palace is first seen (sfx-e22-trumpets)', { offset: .2 }),
    fx(.2, 'sfx-e4-hoovesrank', 4.4, -9, 'The lords\u2019 horses riding in along the terrace\u2019s foot (sfx-e4-hoovesrank)', { offset: .6 }),
    fx(arr[0] - .2, 'sfx-e4-reinin', 3.0, -8, 'The horses reined in (sfx-e4-reinin)', { offset: 0 }),
    fx(off[0] - .1, 'sfx-e4-saddle', 3.0, -7, 'The saddles creaking, boots landing (sfx-e4-saddle)', { offset: 0 }),
    fx(off[2] + .3, 'sfx-e4-snort', 1.8, -9, 'A horse blowing (sfx-e4-snort)', { offset: .3 }),
    fx(S.climb1 - .15, 'sfx-e4-stonesteps', 6.0, -6, 'The column of lords climbing the wide stone steps (sfx-e4-stonesteps)', { offset: 0 }),
    fx(S.climb2 + 3.0, 'sfx-e4-stonesteps', 3.7, -7, 'Boots crossing the plaza to the line (sfx-e4-stonesteps)', { offset: 1.5 }),
    fx(S.faceA + .2, 'sfx-ls15-cloth', 2.2, -10, 'A robe settling as the lens passes (sfx-ls15-cloth)', { offset: .2 }),
    fx(S.faceA + 2.2, 'sfx-e4-helmet', 2.4, -11, 'Armour shifting in the line (sfx-e4-helmet)', { offset: .6 }),
    fx(S.faceB + .1, 'sfx-ls15-cloth', 2.2, -10, 'Cloth stirring (sfx-ls15-cloth)', { offset: .5 }),
    fx(S.faceB + 2.1, 'sfx-e4-helmet', 2.2, -11, 'A buckle, a scabbard (sfx-e4-helmet)', { offset: 1.5 }),
    fx(S.hall - .2, 'sfx-e4-fanfare', 4.8, -7, 'The Emperor steps out: a fanfare of bronze trumpets (sfx-e4-fanfare)', { offset: 0 }),
    fx(S.ilian + .3, 'sfx-e4-hallsteps', 3.0, -8, 'His steps along the aisle between the lords (sfx-e4-hallsteps)', { offset: 1.0 }),
    fx(S.capClimb, 'sfx-e4-stonesteps', 3.0, -7, 'Caspian climbing the upper steps (sfx-e4-stonesteps)', { offset: 2.4 }),
    fx(E.KNEEL0 - .05, 'sfx-e3a-kneel', 1.6, -6, 'He sinks to one knee (sfx-e3a-kneel)', { offset: 0 }),
    fx(S.kneel + 1.6, 'sfx-ls15-cloth', 1.6, -11, 'His robe settling on the stone (sfx-ls15-cloth)', { offset: 1.0 }),
    fx(E.PICK + .1, 'sfx-e4-trayclink', 1.8, -5, 'The red bow lifted off the silver tray (sfx-e4-trayclink)', { offset: 0 }),
    fx(E.GIVE + .1, 'sfx-ls15-cloth', 1.6, -9, 'The bow held out, cloth (sfx-ls15-cloth)', { offset: .3 }),
    fx(S.f1 - .05, 'sfx-c19-wind', .45, -9, 'FLASH: a rush of wind (sfx-c19-wind)', { offset: 2.0 }),
    fx(S.f2 - .05, 'sfx-c19-wind', .45, -9, 'FLASH: a rush of wind (sfx-c19-wind)', { offset: 3.0 }),
    fx(S.f3 - .05, 'sfx-c19-wind', .45, -9, 'FLASH: a rush of wind (sfx-c19-wind)', { offset: 4.0 }),
    fx(S.c3 + .2, 'sfx-ls15-cloth', 2.0, -12, 'The lords stand, cloth stirring (sfx-ls15-cloth)', { offset: 1.0 }),
    fx(S.c4 + .4, 'sfx-e4-helmet', 2.0, -12, 'A single armour clink in the hush (sfx-e4-helmet)', { offset: 2.0 }),
    fx(S.c5 + 2.3, 'sfx-e4-fanfare', 5.0, -7, 'The fanfare on the name: Leader of all Lords (sfx-e4-fanfare)', { offset: 0 }),
    { kind: 'MUSIC', recipe: 'strings', gain: -22, attack: 1.8, release: 2.2, bright: .3,
      chords: [[0, S.hall, ['D2', 'A2', 'F#3']], [S.hall - .2, END - S.hall + .2, ['G2', 'D3', 'G3', 'B3']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -12, master: -1.2 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
