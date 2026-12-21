import { E, END, S } from './timeline.js';

// Clip 3's sound (I.2, B-07, 2026-12-18): `ep3-qi-sfx` is the horn out of the storm on the cut, the horns answering, the raider host turning in the snow, the storm
// dying as the light comes (the sunrise), Qi's host on the field (horses pawing the snow, harness, banners), the PING on the buckle, the centre's swords going up
// on the order, the raiders' boards coming up. New takes sfx-e3b-* (clip03/sfxTakes.mjs, a prompt each, nothing else sent); the wind is the library's.
// Never more than 3 s without a meaningful sound (round 02: the ambience is not counted, guideline 13); no fade at a seam; no cue runs past the end.
const room = (at, len) => Math.min(len, +(END - at - .03).toFixed(2));
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len: room(at, len), gain, what, meaningful: true, ...extra });
export function makeSound() {
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-summit-wind', gain: -21, lp: 3000, what: 'The wind over the keep and the snowfield' },
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: E.DAWN1, take: 'sfx-c19-wind', gain: -25, lp: 2400, what: 'The blizzard\'s gusts, until the light comes' },
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: S.plan, to: END, take: 'sfx-e3b-host2', gain: -24, lp: 5000, what: 'Qi\'s host on the field: horses snorting and pawing the snow, harness, banners in the wind' },
    fx(E.HORN, 'sfx-e3b-horn', 8.6, -3, 'One war-horn out of the storm, on the cut (ep3-qi-sfx)', { offset: .55 }),
    fx(1.35, 'sfx-e3b-horns', 8.0, -7, 'A second horn answers; then a dozen (ep3-qi-sfx)', { offset: .7 }),
    fx(E.TURN0 - .2, 'sfx-e3b-turn', 3.3, -9, 'The raider host turns about in the snow: boots, mail, boards knocking', { offset: 1.0 }),
    fx(S.dawn - .2, 'sfx-e3b-sunrise2', 6.5, -7, 'The storm dies as the light breaks through (the sunrise swell, ep3-qi-sfx)', { offset: .7 }),
    fx(S.plan + .2, 'sfx-c12-horses', 2.6, -15, 'Hooves pawing the snow on the right wing', { offset: 1.0 }),
    fx(S.aaronShade + .05, 'sfx-cloth-squeaks', 1.3, -19, 'The guards\' mail and boards shift in the breach', { offset: 2.0 }),
    fx(S.heroLow + .1, 'sfx-c12-horses', 1.8, -10, 'Haldor\'s warhorse stamps and blows', { offset: 5.0 }),
    fx(S.heroLow + .3, 'sfx-c26-neigh', 1.4, -9, 'The warhorse tosses its head and blows (round 02: the story\'s sounds under Haldor\'s shots)', { offset: 0 }),
    fx(S.heroLow + 1.05, 'sfx-e3d-banner', 1.6, -8, 'The Emperor\'s standard and Qi\'s banner snap in the wind over him', { offset: 0 }),
    fx(S.haldorFace + .1, 'sfx-e3d-saddle', 1.4, -8, 'Haldor shifts in the saddle: leather, mail, the horse blowing', { offset: 0 }),
    fx(E.PING - .02, 'sfx-e3b-ping', 2.4, -3, 'PING! on Haldor\'s gold buckle (ep3-qi-sfx)', { offset: 0 }),
    fx(E.ORDER + .05, 'sfx-e3b-swords', 2.6, -3, 'The centre\'s swords go up on the order, a short roar', { offset: .4 }),
    fx(S.chief + .9, 'sfx-e3b-boards', 1.6, -7, 'The raiders\' boards come up in a ripple behind the Chief', { offset: 0 }),
    fx(S.axeWall + .05, 'sfx-e3b-boards', 1.3, -10, 'Boards up along the whole raider line', { offset: 2.0 }),
    { kind: 'MUSIC', recipe: 'strings', gain: -8,   /* (round 02, B-08: +14 dB, the strings heard under the wind; the mix's music level +4 below) */ attack: 1.2, release: 1.4, bright: .3,
      chords: [[.1, S.dawn - .2, ['D2', 'A2', 'C3']], [S.dawn + .3, S.chiefShock - S.dawn - .4, ['D2', 'A2', 'D3', 'F#3', 'A3']], [S.chiefShock - .05, END - S.chiefShock - .1, ['C2', 'G2', 'Eb3', 'G3']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -10, master: -2.5 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
