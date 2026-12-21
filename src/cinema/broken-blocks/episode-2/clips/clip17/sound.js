import { RECIPES } from '../sound.js';
import { E, END, S } from './timeline.js';

// Clip 17's sound (the speed process, 2026-12-11): the voices (ha-more, ga-ruin, ha-again); the hall's doors flung open and Haldor's armoured strides, the helmet's clang and skid on the stone, the hall's hush and a whisper of the court;
// Goldport's horns for the march out, the hooves and feet of the two hosts; (B-41) Chariot Hill: Luvale's horn, the charge, the rout, the arrow's whiz and thunk; the gallop home through the gate.
// Every take is one the library has; each is cut inside the clip, no fade at a seam.
void RECIPES;
const room = (at, len) => Math.min(len, +(END - at - .03).toFixed(2));
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len: room(at, len), gain, what, meaningful: true, ...extra });
export function makeSound() {
  return [
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: E.HA - .3, take: 'sfx-hall-hush', gain: -27, lp: 2600, what: "The hall's held breath", meaningful: false },
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: E.HA - .6, to: END, take: 'sfx-summit-wind', gain: -31, lp: 1900, what: 'Wind at the gate', meaningful: true },
    fx(0, 'sfx-gate-open', 2.2, -9, "The hall's doors flung open"),
    fx(0, 'sfx-c16-boots', 3.2, -6, 'Haldor storms in: boots on the stone', { offset: .3 }),
    fx(.1, 'sfx-armor-run', 3.2, -9, 'Mud-caked armour rattling'),
    fx(E.TH + .65, 'sfx-c17-clatter', 2.3, -3, 'The helmet hits the floor, clangs and skids'),
    fx(E.TH + 1.6, 'sfx-c16-steel', 1.8, -9, 'It rings and rolls to a stop'),
    fx(4.2, 'sfx-court-murmur', 1.8, -16, 'The court dares not murmur', { offset: 1 }),
    fx(E.WIPE - .1, 'sfx-cloth-rub-fog', 1.0, -13, 'His hand drags the mud off his face'),
    fx(8.2, 'sfx-court-whisper', 3.0, -22, 'The court shrinks'),
    fx(14.1, 'sfx-court-whisper-2', 2.6, -22, 'A cough, a rustle'),
    fx(22.6, 'sfx-court-whisper-3', 2.4, -20, 'The hall, held'),
    fx(E.HA - .2, 'sfx-c15r10-warhorn', 4.2, -7, "Goldport's horn as the army marches out", { room: .6 }),
    fx(E.HA - .1, 'sfx-c20-hooves', 4.8, -9, 'His horse and the two hosts: hooves and feet out of the gate'),
    fx(E.HA + 2.3, 'sfx-c15r10-warhorn', 2.6, -5, '"Sound the horns": the second blast', { room: .4 }),
    // (B-41) Chariot Hill (乘丘) and the gallop home: Luvale's horn, the riders' charge, Sorrel's camp breaking (the crash of a routed army), the arrow's flight and thunk, the rout running away, Qi falling back; then the gate
    fx(S.hill, 'sfx-ls16-horn', 2.2, -5, "Luvale's horn over Chariot Hill"),
    fx(S.hill + .1, 'sfx-ls15-cavalry', 3.3, -6, "Luvale's riders at the gallop, falling on Sorrel's camp"),
    fx(S.hill + .7, 'sfx-ls15-rout', 4.6, -6, "Sorrel's camp breaks: shouts, feet, shields and banners thrown down"),
    fx(S.hunt - .3, 'sfx-c20-hooves', 2.1, -5, 'Haldor at the gallop, the horse-archer on his heels'),
    fx(S.hunt + .45, 'sfx-c15-whiz', 1.2, -6, "The horse-archer's arrow whizzes off the string (B-28)"),
    fx(E.OW - .17, 'sfx-c15-arrows-land', 1.4, -4, 'The arrow thunks into his shield on "Ow!" (B-28)'),
    fx(S.wait - .1, 'sfx-ls16-rout', 3.4, -10, "Sorrel's rout running away, Luvale's riders after it", { offset: 2 }),
    fx(S.wait + .3, 'sfx-c12-horses', 1.4, -10, 'His horse reined in, blowing'),
    fx(S.fall - .1, 'sfx-c15r3-feet', 1.6, -8, "Qi's host falls back: feet and armour"),
    fx(S.back, 'sfx-c20-hooves', 2.8, -4, 'Haldor at the gallop, back in through the gate'),
    fx(S.back + .5, 'sfx-c15r3-feet', 2.3, -13, 'The ragged remains trudging in behind him', { offset: 1.5 }),
    fx(S.back + 1.8, 'sfx-c12-horses', 1.0, -9, 'Horses blowing at the gate'),
    { kind: 'MUSIC', recipe: 'strings', gain: -18, attack: .8, release: 1.4, bright: .2,
      chords: [[4.6, E.GA - 4.6, ['D2', 'A2', 'F3']], [E.GA, E.HA - E.GA - .2, ['D2', 'F2', 'A2'], ['D3']], [E.HA, END - E.HA - .15, ['G2', 'D3', 'B3']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -13, master: -3.2 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
