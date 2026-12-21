import { E, END, S, STRIKES } from './timeline.js';

// banners snapping on the ridge, soul lanterns and oars on the river, the dragon wading (steps in the water, then the roar on the order), Chu's men forming on the levee
// (clip13/sfxTakes.mjs: new takes sfx-e3m-*, a prompt each, nothing else sent), the staff set down, the swords brandished. The voices are ga-reed-2 and vi-scoff-2 (voices.js).
// Never more than 3 s without a meaningful sound (the ambience is not counted); no fade at a seam; no cue runs past the end.
const room = (at, len) => Math.min(len, +(END - at - .03).toFixed(2));
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len: room(at, len), gain, what, meaningful: true, ...extra });
export function makeSound() {
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-e3-mist', gain: -19, lp: 4200, what: 'Mist over the river: water lapping, a low wind, far lanterns' },
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: END, take: 'sfx-e3m-bank', gain: -24, lp: 3600, what: 'The river bank: reeds, water on mud' },
    // Chu's war-drums, DOOM, from the cut (clip 12 ends on them), the boats' drummer on his strokes, under everything after
    // the drummer's DOOM is on every stroke of the picture (clip13/timeline.js STRIKES): the war-drum of the sound kit on each stroke's second, never a typed take
    { kind: 'SFX', recipe: 'pulse', gain: 9, drums: STRIKES.map(x => +x.t.toFixed(3)).filter(x => x > .1 && x < END - .1), what: 'Chu\'s war-drum, a DOOM on every stroke of the drummer in the lead boat', meaningful: true },
    fx(S.ridge + .2, 'sfx-e3d-banner', 2.0, -7, 'Five realms\' banners and the Emperor\'s standard snap on the ridge', { offset: 0 }),
    fx(S.ridge + 1.6, 'sfx-e3d-banner', 1.6, -9, 'The cloth cracks again in the gust', { offset: .2 }),
    fx(S.host + .1, 'sfx-e3m-hostgrass', 3.2, -13, 'The coalition drawn up: harness, shields, hooves on the grass', { offset: 1.0 }),
    fx(S.boats + .0, 'sfx-e3m-oars', 6.4, -9, 'Oars creaking in the thole-pins, hulls pushing the water', { offset: 2.0 }),
    fx(S.boats + .3, 'sfx-e3m-boatcreak', 5.0, -11, 'Soul lanterns ticking on their poles, hulls creaking', { offset: 1.0 }),
    fx(S.dragon - .2, 'sfx-e3m-wade', 3.2, -6, 'The dragon wades: heavy steps in the river, water pouring off its hide', { offset: 0 }),
    fx(S.chuHost - .6, 'sfx-e3m-forming', 8.0, -6, 'Chu\'s men splash through the shallows and form on the levee', { offset: 0 }),
    fx(S.levee + .0, 'sfx-e3m-hostgrass', 4.0, -12, 'The three who lead stand fast, the coalition host behind them: mail, shields, boots', { offset: 4.0 }),
    fx(S.heroFace + .0, 'sfx-e3d-banner', 1.5, -10, 'Haldor\'s horse shifts; a banner snaps', { offset: .3 }),
    fx(S.galen2 + .5, 'sfx-e3d-banner', 1.6, -9, 'The banners behind Galen', { offset: 0 }),
    fx(S.staff + .35, 'sfx-e3m-staff', 3.0, -5, 'The staff\'s butt set down on the mud, on the twirl; the host goes still', { offset: 0 }),
    fx(E.LOOSE[0] - .08, 'sfx-e3m-bowloose', 2.0, -6, 'Four bowstrings snap one after another, the arrows hissing away', { offset: 0 }),
    fx(E.LOOSE[0] - .1, 'sfx-e3m-arrowglow', 2.6, -9, 'The glowing arrows climb with a rising magical whine', { offset: 0 }),
    fx(S.vanguard + .05, 'sfx-e3m-rush', 1.8, -8, 'Chu\'s vanguard breaks into a run along the lip: boots on wet earth, mail, a shout', { offset: 0 }),
    fx(E.ROAR - .05, 'sfx-e3m-dragonroar', 3.0, -4, 'THE DRAGON ROARS on the order', { offset: 0 }),
    fx(E.ROAR + 1.4, 'sfx-e3m-swords', 4.0, -5, 'Chu\'s swords brandished along the levee, the dragon bellowing behind them', { offset: 0 }),
    { kind: 'MUSIC', recipe: 'strings', gain: -9, attack: 1.6, release: 1.4, bright: .25,
      chords: [[.1, S.chuHost - .2, ['D2', 'A2', 'C3']], [S.chuHost, E.GA - S.chuHost - .1, ['D2', 'A2', 'D3', 'F3']], [E.GA, E.VI - E.GA - .1, ['C2', 'G2', 'Eb3']], [E.VI, END - E.VI - .1, ['C2', 'G2', 'Eb3', 'G3', 'Bb3']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: 0, amb: -10, music: -12, master: 0 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
